import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, ensureSchema, profiles } from "@/db";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";

export async function GET(req: Request) {
  const s = normalizeSlug(new URL(req.url).searchParams.get("s") ?? "");
  const fmtCheck = validateSlugFormat(s);
  if (!fmtCheck.ok) return NextResponse.json({ available: false, reason: fmtCheck.reason });
  await ensureSchema();
  const [hit] = await db().select({ id: profiles.id }).from(profiles).where(eq(profiles.slug, s)).limit(1);
  return NextResponse.json(hit ? { available: false, reason: "taken" } : { available: true });
}
