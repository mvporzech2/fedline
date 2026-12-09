import { NextResponse } from "next/server";
import { getProfileBySlug } from "@/lib/data";
import { getSessionUserId } from "@/lib/session";
import { queryGame } from "@/lib/game-status";
import { GAME_IDS, sanitizeGames, type GameId } from "@/lib/games";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";

export const dynamic = "force-dynamic";

/** Public: GET ?slug=nick&i=0 → live status of the server pinned on that page. */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const slug = normalizeSlug(sp.get("slug") ?? "");
  const i = Number(sp.get("i"));
  if (!validateSlugFormat(slug).ok || !Number.isInteger(i) || i < 0 || i > 5) return NextResponse.json({ ok: false, reason: "address" }, { status: 400 });
  const row = await getProfileBySlug(slug).catch(() => null);
  if (!row || row.profile.suspendedAt) return NextResponse.json({ ok: false, reason: "address" }, { status: 404 });
  const entry = sanitizeGames((row.profile.settings as { games?: unknown }).games)[i];
  if (!entry || !entry.showPlayers || !entry.address) return NextResponse.json({ ok: false, reason: "address" }, { status: 404 });
  const status = await queryGame(entry.game, entry.address);
  return NextResponse.json(status, { headers: { "Cache-Control": "public, s-maxage=45, stale-while-revalidate=90" } });
}

const hits = new Map<string, number[]>();

/** Panel: POST { game, address } → test an address before saving (logged-in users only). */
export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ ok: false, reason: "auth" }, { status: 401 });
  const now = Date.now();
  const list = (hits.get(userId) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= 20) return NextResponse.json({ ok: false, reason: "limit" }, { status: 429 });
  list.push(now);
  hits.set(userId, list);
  if (hits.size > 5000) hits.clear();

  const b = (await req.json().catch(() => ({}))) as { game?: string; address?: string };
  if (!GAME_IDS.includes(b.game as GameId) || typeof b.address !== "string" || !b.address.trim() || b.address.length > 100) {
    return NextResponse.json({ ok: false, reason: "address" }, { status: 400 });
  }
  return NextResponse.json(await queryGame(b.game as GameId, b.address), { headers: { "Cache-Control": "no-store" } });
}
