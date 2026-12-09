import { NextResponse } from "next/server";
import { getCurrentUser, getProfileByUserId } from "@/lib/data";
import { SUPPORT_EMAIL } from "@/content/site";

const TOPICS = ["account", "premium", "report", "bug", "other"] as const;
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < 3600_000);
  list.push(now);
  hits.set(key, list);
  return list.length > 5;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  const name = String(b.name ?? "").trim().slice(0, 60);
  const email = String(b.email ?? "").trim().slice(0, 120);
  const topic = TOPICS.includes(b.topic as (typeof TOPICS)[number]) ? (b.topic as string) : "other";
  const link = String(b.link ?? "").trim().slice(0, 200);
  const message = String(b.message ?? "").trim().slice(0, 4000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, reason: "email" }, { status: 400 });
  if (message.length < 20) return NextResponse.json({ ok: false, reason: "short" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "0";
  if (rateLimited(ip)) return NextResponse.json({ ok: false, reason: "rate" }, { status: 429 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ ok: false, reason: "config" }, { status: 503 });

  const user = await getCurrentUser().catch(() => null);
  const profile = user ? await getProfileByUserId(user.id).catch(() => null) : null;
  const meta = [
    ["Temat", topic],
    ["Imię/nick", name || "—"],
    ["E-mail", email],
    ["Discord", user ? `@${user.username} (${user.id})` : "niezalogowany"],
    ["Strona", profile ? `fedline.pl/${profile.slug}` : "—"],
    ["Premium", user?.premiumSince ? "tak" : "nie"],
    ["Zgłaszany link", link || "—"],
  ];
  const subject = `[FedLine ${topic}] ${name || email}`.slice(0, 120);
  const text = `${meta.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:14px;color:#111">
<table style="border-collapse:collapse;margin-bottom:16px">${meta
    .map(([k, v]) => `<tr><td style="padding:3px 12px 3px 0;color:#666">${esc(k)}</td><td style="padding:3px 0"><b>${esc(v)}</b></td></tr>`)
    .join("")}</table>
<div style="white-space:pre-wrap;line-height:1.55;padding:14px;border-left:3px solid #ff2340;background:#faf5f5">${esc(message)}</div></div>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.SUPPORT_FROM || `FedLine <noreply@fedline.pl>`,
        to: [SUPPORT_EMAIL],
        reply_to: email,
        subject,
        text,
        html,
      }),
    });
    if (!r.ok) {
      console.error("[support] resend failed", r.status, await r.text().catch(() => ""));
      return NextResponse.json({ ok: false, reason: "failed" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[support] send failed", e);
    return NextResponse.json({ ok: false, reason: "failed" }, { status: 502 });
  }
}
