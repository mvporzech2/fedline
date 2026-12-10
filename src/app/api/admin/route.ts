import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { del, put } from "@vercel/blob";
import { deleteAssets, putObject, s3Configured } from "@/lib/storage";
import { FILES_URL } from "@/lib/settings";
import { BLOB_TIMEOUT_MS, blobEnv, explainBlobError } from "@/lib/blob-diagnose";
import { db, premiumCodes, profiles, users } from "@/db";
import { logAdmin, requireAdmin } from "@/lib/admin";
import { generateCode, normalizeCode } from "@/lib/codes";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";
import { isAllowedAssetUrl, resolveSettings } from "@/lib/settings";
import { deleteCrew } from "@/lib/crews";

type Body = Record<string, unknown> & { action?: string };

const MANUAL_BADGES = ["verified", "staff"];

function err(reason: string, status = 400) {
  return NextResponse.json({ ok: false, reason }, { status });
}

async function getProfile(id: unknown) {
  const pid = Number(id);
  if (!Number.isInteger(pid)) return null;
  const [p] = await db().select().from(profiles).where(eq(profiles.id, pid)).limit(1);
  return p ?? null;
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return err("forbidden", 403);
  const b = (await req.json().catch(() => ({}))) as Body;
  const d = db();

  switch (b.action) {
    case "blobCheck": {
      // tries a tiny upload + delete with the server's credentials and reports what happened
      const env = blobEnv();
      const t0 = Date.now();
      if (s3Configured()) {
        // our bucket (Cloudflare R2): upload, read it back from the public address with a CORS check, delete
        const origin = req.headers.get("origin") ?? new URL(req.url).origin;
        const s3env = { ...env, provider: "s3", filesUrl: FILES_URL, endpointHost: (() => { try { return new URL(process.env.S3_ENDPOINT!).hostname; } catch { return "?"; } })() };
        try {
          const url = await putObject(`diag/check-${Date.now()}.txt`, Buffer.from("fedline upload check"), "text/plain");
          const ms = Date.now() - t0;
          let readable = false;
          let cors: string | null = null;
          try {
            const r = await fetch(url, { cache: "no-store", headers: { Origin: origin }, signal: AbortSignal.timeout(10_000) });
            readable = r.ok;
            cors = r.headers.get("access-control-allow-origin");
          } catch {}
          await deleteAssets([url]);
          return NextResponse.json({ ok: true, result: { ok: true, ms, readable, host: new URL(url).hostname, cors: cors === "*" || cors === origin, origin, env: s3env } });
        } catch (e) {
          const x = e as { name?: string; message?: string };
          const code = /AccessDenied|InvalidAccessKeyId|SignatureDoesNotMatch|Unauthorized/i.test(`${x.name} ${x.message}`) ? "s3_auth" : /NoSuchBucket/i.test(`${x.name}`) ? "s3_bucket" : "s3_failed";
          return NextResponse.json({ ok: true, result: { ok: false, ms: Date.now() - t0, code, message: `${x.name}: ${x.message}`, env: s3env } });
        }
      }
      try {
        const b = await put(`diag/check-${Date.now()}.txt`, "fedline upload check", { access: "public", addRandomSuffix: true, contentType: "text/plain", abortSignal: AbortSignal.timeout(BLOB_TIMEOUT_MS) });
        const ms = Date.now() - t0;
        let readable = false;
        try {
          readable = (await fetch(b.url, { cache: "no-store" })).ok;
        } catch {}
        await del(b.url).catch(() => {});
        return NextResponse.json({ ok: true, result: { ok: true, ms, readable, host: new URL(b.url).hostname, env } });
      } catch (e) {
        return NextResponse.json({ ok: true, result: { ok: false, ms: Date.now() - t0, ...explainBlobError(e), env } });
      }
    }
    case "deleteCrew": {
      const id = Number(b.crewId);
      if (!Number.isInteger(id)) return err("missing", 404);
      const c = await deleteCrew(id);
      if (!c) return err("missing", 404);
      await logAdmin(admin.id, "deleteCrew", c.slug, { name: c.name, owner: c.ownerId });
      return NextResponse.json({ ok: true });
    }
    case "suspend": {
      const p = await getProfile(b.profileId);
      if (!p) return err("missing", 404);
      const reason = String(b.reason ?? "").trim().slice(0, 300);
      if (!reason) return err("reason");
      await d.update(profiles).set({ suspendedAt: new Date(), suspendedReason: reason }).where(eq(profiles.id, p.id));
      await logAdmin(admin.id, "suspend", p.slug, { reason });
      return NextResponse.json({ ok: true });
    }
    case "unsuspend": {
      const p = await getProfile(b.profileId);
      if (!p) return err("missing", 404);
      await d.update(profiles).set({ suspendedAt: null, suspendedReason: null }).where(eq(profiles.id, p.id));
      await logAdmin(admin.id, "unsuspend", p.slug);
      return NextResponse.json({ ok: true });
    }
    case "deletePage": {
      const p = await getProfile(b.profileId);
      if (!p) return err("missing", 404);
      if (normalizeSlug(String(b.confirm ?? "")) !== p.slug) return err("confirm");
      const s = resolveSettings(p.settings);
      await d.delete(profiles).where(eq(profiles.id, p.id));
      const files = [s.avatarUrl, s.backgroundUrl, s.bannerUrl, s.cursorUrl, ...s.tracks.flatMap((t) => [t.url, t.coverUrl])].filter(isAllowedAssetUrl);
      await deleteAssets(files);
      await logAdmin(admin.id, "deletePage", p.slug, { userId: p.userId, reason: String(b.reason ?? "").slice(0, 300) });
      return NextResponse.json({ ok: true });
    }
    case "setSlug": {
      const p = await getProfile(b.profileId);
      if (!p) return err("missing", 404);
      const slug = normalizeSlug(String(b.slug ?? ""));
      const check = validateSlugFormat(slug);
      if (!check.ok && check.reason !== "reserved") return err(check.reason);
      try {
        await d.update(profiles).set({ slug }).where(eq(profiles.id, p.id));
      } catch {
        return err("taken", 409);
      }
      await logAdmin(admin.id, "setSlug", slug, { from: p.slug });
      return NextResponse.json({ ok: true });
    }
    case "resetLook": {
      const p = await getProfile(b.profileId);
      if (!p) return err("missing", 404);
      await d.update(profiles).set({ settings: {}, updatedAt: new Date() }).where(eq(profiles.id, p.id));
      await logAdmin(admin.id, "resetLook", p.slug);
      return NextResponse.json({ ok: true });
    }
    case "resetViews": {
      const p = await getProfile(b.profileId);
      if (!p) return err("missing", 404);
      await d.execute(sql`delete from views where profile_id = ${p.id}`);
      await d.update(profiles).set({ viewCount: 0 }).where(eq(profiles.id, p.id));
      await logAdmin(admin.id, "resetViews", p.slug);
      return NextResponse.json({ ok: true });
    }
    case "toggleBadge": {
      const p = await getProfile(b.profileId);
      const badge = String(b.badge ?? "");
      if (!p) return err("missing", 404);
      if (!MANUAL_BADGES.includes(badge)) return err("badge");
      const has = p.grantedBadges.includes(badge);
      const next = has ? p.grantedBadges.filter((x) => x !== badge) : [...p.grantedBadges, badge];
      await d.update(profiles).set({ grantedBadges: next }).where(eq(profiles.id, p.id));
      await logAdmin(admin.id, has ? "removeBadge" : "addBadge", p.slug, { badge });
      return NextResponse.json({ ok: true });
    }
    case "grantPremium":
    case "revokePremium": {
      const userId = String(b.userId ?? "");
      const grant = b.action === "grantPremium";
      const [u] = await d
        .update(users)
        .set(grant ? { premiumSince: sql`coalesce(${users.premiumSince}, now())`, premiumPaymentId: sql`coalesce(${users.premiumPaymentId}, 'admin')` } : { premiumSince: null, premiumPaymentId: null })
        .where(eq(users.id, userId))
        .returning({ id: users.id, username: users.username });
      if (!u) return err("missing", 404);
      await logAdmin(admin.id, b.action, `@${u.username}`, { userId });
      return NextResponse.json({ ok: true });
    }
    case "createCodes": {
      const n = Math.min(50, Math.max(1, Math.round(Number(b.count) || 1)));
      const maxUses = Math.min(10000, Math.max(1, Math.round(Number(b.maxUses) || 1)));
      const days = Math.round(Number(b.expiresDays) || 0);
      const expiresAt = days > 0 ? new Date(Date.now() + Math.min(days, 3650) * 86400000) : null;
      const note = String(b.note ?? "").trim().slice(0, 80) || null;
      const custom = typeof b.custom === "string" && b.custom.trim() ? normalizeCode(b.custom) : null;
      if (typeof b.custom === "string" && b.custom.trim() && !custom) return err("format");
      const codes = custom ? [custom] : Array.from({ length: n }, generateCode);
      try {
        await d.insert(premiumCodes).values(codes.map((code) => ({ code, maxUses, expiresAt, note, createdBy: admin.id })));
      } catch {
        return err("taken", 409);
      }
      await logAdmin(admin.id, "createCodes", `${codes.length}×`, { maxUses, expiresDays: days || null, note });
      return NextResponse.json({ ok: true, codes });
    }
    case "toggleCode":
    case "deleteCode": {
      const code = String(b.code ?? "");
      const [c] = await d.select().from(premiumCodes).where(eq(premiumCodes.code, code)).limit(1);
      if (!c) return err("missing", 404);
      if (b.action === "deleteCode") await d.delete(premiumCodes).where(eq(premiumCodes.code, code));
      else await d.update(premiumCodes).set({ disabled: !c.disabled }).where(eq(premiumCodes.code, code));
      await logAdmin(admin.id, b.action === "deleteCode" ? "deleteCode" : c.disabled ? "enableCode" : "disableCode", code);
      return NextResponse.json({ ok: true });
    }
    default:
      return err("action");
  }
}
