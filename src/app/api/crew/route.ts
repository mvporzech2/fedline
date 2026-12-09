import { NextResponse } from "next/server";
import { getSessionUserId } from "@/lib/session";
import { CrewError, crewAction, getCrewPanelState, isCrewSlugFree } from "@/lib/crews";
import { crewSlugProblem, normalizeCrewSlug } from "@/lib/crew-shared";

export const dynamic = "force-dynamic";

/** GET → the user's crew state. GET ?check=slug → is the crew address free. */
export async function GET(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ ok: false, reason: "auth" }, { status: 401 });
  const check = new URL(req.url).searchParams.get("check");
  if (check !== null) {
    const slug = normalizeCrewSlug(check);
    const problem = crewSlugProblem(slug);
    if (problem) return NextResponse.json({ ok: true, slug, available: false, reason: problem });
    const free = await isCrewSlugFree(slug);
    return NextResponse.json({ ok: true, slug, available: free, reason: free ? null : "taken" });
  }
  return NextResponse.json({ ok: true, state: await getCrewPanelState(userId) });
}

/** POST { action, ...data } → runs the action and returns the fresh state. */
export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return NextResponse.json({ ok: false, reason: "auth" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = typeof body.action === "string" ? body.action : "";
  try {
    await crewAction(userId, action, body);
  } catch (e) {
    if (e instanceof CrewError) {
      return NextResponse.json({ ok: false, reason: e.reason, state: await getCrewPanelState(userId) }, { status: e.status });
    }
    console.error("[crew]", action, e);
    return NextResponse.json({ ok: false, reason: "server" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, state: await getCrewPanelState(userId) });
}
