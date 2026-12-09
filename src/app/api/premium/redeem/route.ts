import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { redeemCode } from "@/lib/codes";

export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ ok: false, reason: "auth" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { code?: string };
  // small delay makes guessing codes impractical
  await new Promise((r) => setTimeout(r, 400));
  const result = await redeemCode(userId, String(body.code ?? "").slice(0, 40));
  return NextResponse.json({ ok: result === "ok", reason: result }, { status: result === "ok" ? 200 : 400 });
}
