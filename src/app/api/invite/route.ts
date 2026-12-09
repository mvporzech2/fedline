import { NextResponse } from "next/server";
import { parseInviteCode } from "@/lib/settings";

type Invite = {
  code: string;
  guild?: { id: string; name: string; icon: string | null };
  approximate_member_count?: number;
  approximate_presence_count?: number;
};

/** Public Discord server info for the invite widget (cached for 10 minutes). */
export async function GET(req: Request) {
  const code = parseInviteCode(new URL(req.url).searchParams.get("code") ?? "");
  if (!code) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const r = await fetch(`https://discord.com/api/v10/invites/${code}?with_counts=true`, { next: { revalidate: 600 } });
    if (!r.ok) return NextResponse.json({ ok: false }, { status: 404, headers: { "Cache-Control": "public, s-maxage=300" } });
    const j = (await r.json()) as Invite;
    if (!j.guild) return NextResponse.json({ ok: false }, { status: 404 });
    return NextResponse.json(
      {
        ok: true,
        code: j.code,
        name: j.guild.name,
        icon: j.guild.icon ? `https://cdn.discordapp.com/icons/${j.guild.id}/${j.guild.icon}.${j.guild.icon.startsWith("a_") ? "gif" : "png"}?size=128` : null,
        members: j.approximate_member_count ?? null,
        online: j.approximate_presence_count ?? null,
      },
      { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } },
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
