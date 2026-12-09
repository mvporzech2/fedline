import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { del } from "@vercel/blob";
import { db, profiles } from "@/db";
import { getSessionUserId } from "@/lib/session";
import { getProfileByUserId } from "@/lib/data";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";
import { isAllowedAssetUrl, resolveSettings, type BioSettings } from "@/lib/settings";

/** Every uploaded file a page references. */
function assetUrls(s: BioSettings): string[] {
  const list = [s.avatarUrl, s.backgroundUrl, s.bannerUrl, s.cursorUrl, ...s.tracks.flatMap((t) => [t.url, t.coverUrl])];
  return list.filter((u): u is string => !!u);
}

function bad(reason: string, status = 400) {
  return NextResponse.json({ ok: false, reason }, { status });
}

function isUniqueViolation(e: unknown): boolean {
  if (typeof e !== "object" || e === null) return false;
  if ((e as { code?: string }).code === "23505") return true;
  return isUniqueViolation((e as { cause?: unknown }).cause);
}

async function deleteBlobs(urls: (string | null)[]) {
  const list = urls.filter(isAllowedAssetUrl);
  if (!list.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(list);
  } catch (e) {
    console.warn("blob cleanup failed", e);
  }
}

/** Create the user's page. */
export async function POST(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return bad("auth", 401);
  const body = (await req.json().catch(() => ({}))) as { slug?: string };
  const slug = normalizeSlug(body.slug ?? "");
  const check = validateSlugFormat(slug);
  if (!check.ok) return bad(check.reason);
  if (await getProfileByUserId(userId)) return bad("exists", 409);
  try {
    const [p] = await db().insert(profiles).values({ userId, slug, settings: {} }).returning();
    return NextResponse.json({ ok: true, slug: p.slug });
  } catch (e) {
    if (isUniqueViolation(e)) return bad("taken", 409);
    throw e;
  }
}

/** Update settings and/or the slug. */
export async function PATCH(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return bad("auth", 401);
  const profile = await getProfileByUserId(userId);
  if (!profile) return bad("missing", 404);
  const body = (await req.json().catch(() => ({}))) as { settings?: Partial<BioSettings>; slug?: string };

  const update: Partial<typeof profiles.$inferInsert> = { updatedAt: new Date() };
  let nextSettings: BioSettings | null = null;

  if (body.slug !== undefined) {
    const slug = normalizeSlug(body.slug);
    if (slug !== profile.slug) {
      const check = validateSlugFormat(slug);
      if (!check.ok) return bad(check.reason);
      update.slug = slug;
    }
  }

  if (body.settings && typeof body.settings === "object") {
    const current = resolveSettings(profile.settings);
    nextSettings = resolveSettings(body.settings, current);
    update.settings = nextSettings;
    // remove replaced uploads from storage
    const keep = new Set(assetUrls(nextSettings));
    void deleteBlobs(assetUrls(current).filter((u) => !keep.has(u)));
  }

  try {
    const [p] = await db().update(profiles).set(update).where(eq(profiles.id, profile.id)).returning();
    return NextResponse.json({ ok: true, slug: p.slug, settings: resolveSettings(p.settings) });
  } catch (e) {
    if (isUniqueViolation(e)) return bad("taken", 409);
    throw e;
  }
}

/** Delete the user's page. */
export async function DELETE(req: Request) {
  const userId = await getSessionUserId();
  if (!userId) return bad("auth", 401);
  const profile = await getProfileByUserId(userId);
  if (!profile) return bad("missing", 404);
  const body = (await req.json().catch(() => ({}))) as { confirm?: string };
  if (normalizeSlug(body.confirm ?? "") !== profile.slug) return bad("confirm");
  const s = resolveSettings(profile.settings);
  await db().delete(profiles).where(eq(profiles.id, profile.id));
  await deleteBlobs(assetUrls(s));
  return NextResponse.json({ ok: true });
}
