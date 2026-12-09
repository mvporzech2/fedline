import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db, ensureSchema, profiles, views } from "@/db";

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

const BOT = /bot|crawl|spider|slurp|preview|discordbot|facebookexternalhit|embedly|whatsapp|telegram/i;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { slug?: string; ref?: string };
  if (!body.slug) return NextResponse.json({ ok: false }, { status: 400 });
  const ua = req.headers.get("user-agent") ?? "";
  if (BOT.test(ua)) return NextResponse.json({ ok: true, counted: false });

  await ensureSchema();
  const d = db();
  const [p] = await d.select({ id: profiles.id, suspendedAt: profiles.suspendedAt }).from(profiles).where(eq(profiles.slug, body.slug)).limit(1);
  if (!p || p.suspendedAt) return NextResponse.json({ ok: false }, { status: 404 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "0";
  const day = new Date().toISOString().slice(0, 10);
  const visitorHash = await sha256(`${ip}|${ua}|${day}|${process.env.AUTH_SECRET ?? ""}`);
  const country = req.headers.get("x-vercel-ip-country")?.slice(0, 2).toUpperCase() || null;
  let referrer: string | null = null;
  try {
    if (body.ref) referrer = new URL(body.ref).hostname.replace(/^www\./, "").slice(0, 60);
  } catch {}
  const device = /mobi|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop";

  const inserted = await d
    .insert(views)
    .values({ profileId: p.id, day, visitorHash, country, referrer, device })
    .onConflictDoNothing()
    .returning({ id: views.id });

  if (inserted.length) {
    await d.update(profiles).set({ viewCount: sql`${profiles.viewCount} + 1` }).where(eq(profiles.id, p.id));
  }
  return NextResponse.json({ ok: true, counted: inserted.length > 0 });
}
