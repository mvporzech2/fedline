import "server-only";
import { and, count, desc, eq, gte, ilike, isNotNull, or, sql, type SQL } from "drizzle-orm";
import { adminLog, db, ensureSchema, premiumCodes, profiles, users, type User } from "@/db";
import { getCurrentUser } from "./data";
import { isAdminId } from "./admins";
import { discordAvatarUrl } from "./discord";

export async function requireAdmin(): Promise<User | null> {
  const u = await getCurrentUser();
  return u && isAdminId(u.id) ? u : null;
}

export async function logAdmin(adminId: string, action: string, target: string | null, details: Record<string, unknown> = {}) {
  try {
    await db().insert(adminLog).values({ adminId, action, target, details });
  } catch (e) {
    console.error("[admin] log failed", e);
  }
}

const day = (offset = 0) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);

export async function adminStats() {
  await ensureSchema();
  const d = db();
  // One round trip for all counters (many parallel queries can stall behind a connection pooler).
  const rows = await d.execute<{
    users_n: number; pages_n: number; premium_n: number; paid_n: number; code_n: number;
    suspended_n: number; views_today: number; views_7: number; codes_active: number;
  }>(sql`
    select
      (select count(*)::int from users) as users_n,
      (select count(*)::int from profiles) as pages_n,
      (select count(*)::int from users where premium_since is not null) as premium_n,
      (select count(*)::int from users where premium_payment_id like 'cs\_%') as paid_n,
      (select count(*)::int from code_redemptions) as code_n,
      (select count(*)::int from profiles where suspended_at is not null) as suspended_n,
      (select count(*)::int from views where day = ${day()}::date) as views_today,
      (select count(*)::int from views where day >= ${day(6)}::date) as views_7,
      (select count(*)::int from premium_codes
        where not disabled and uses < max_uses and (expires_at is null or expires_at > now())) as codes_active`);
  const c = rows[0];
  const since = new Date(Date.now() - 13 * 86400000);
  const perDay = await d
    .select({ day: sql<string>`to_char(${profiles.createdAt} at time zone 'Europe/Warsaw', 'YYYY-MM-DD')`, n: count() })
    .from(profiles)
    .where(gte(profiles.createdAt, since))
    .groupBy(sql`1`);
  const map = new Map(perDay.map((r) => [r.day, r.n]));
  const signups = Array.from({ length: 14 }, (_, i) => {
    const k = day(13 - i);
    return { day: k, n: map.get(k) ?? 0 };
  });
  const recent = await pageRows({ limit: 6, order: "new" });
  const top = await pageRows({ limit: 6, order: "views" });
  return {
    usersN: c.users_n,
    pagesN: c.pages_n,
    premiumN: c.premium_n,
    paidN: c.paid_n,
    codeN: c.code_n,
    revenue: Math.round(c.paid_n * 1999) / 100,
    suspendedN: c.suspended_n,
    viewsToday: c.views_today,
    views7: c.views_7,
    codesActive: c.codes_active,
    signups,
    recent,
    top,
  };
}

export type AdminPageRow = {
  profileId: number;
  slug: string;
  views: number;
  createdAt: string;
  suspendedAt: string | null;
  suspendedReason: string | null;
  badges: string[];
  user: { id: string; name: string; username: string; avatar: string; premiumSince: string | null; premiumSource: string | null; lastLoginAt: string };
};

async function pageRows(opts: { q?: string; filter?: string; limit: number; offset?: number; order?: "new" | "views" }) {
  await ensureSchema();
  const conds: SQL[] = [];
  const q = opts.q?.trim();
  if (q) {
    const like = `%${q.replace(/[%_]/g, "")}%`;
    conds.push(or(ilike(profiles.slug, like), ilike(users.username, like), ilike(users.globalName, like), eq(users.id, q))!);
  }
  if (opts.filter === "suspended") conds.push(isNotNull(profiles.suspendedAt));
  if (opts.filter === "premium") conds.push(isNotNull(users.premiumSince));
  const where = conds.length ? and(...conds) : undefined;
  const rows = await db()
    .select({ p: profiles, u: users })
    .from(profiles)
    .innerJoin(users, eq(users.id, profiles.userId))
    .where(where)
    .orderBy(opts.order === "views" ? desc(profiles.viewCount) : desc(profiles.createdAt))
    .limit(opts.limit)
    .offset(opts.offset ?? 0);
  return rows.map(
    ({ p, u }): AdminPageRow => ({
      profileId: p.id,
      slug: p.slug,
      views: p.viewCount,
      createdAt: p.createdAt.toISOString(),
      suspendedAt: p.suspendedAt?.toISOString() ?? null,
      suspendedReason: p.suspendedReason,
      badges: p.grantedBadges,
      user: {
        id: u.id,
        name: u.globalName || u.username,
        username: u.username,
        avatar: discordAvatarUrl(u.id, u.avatar, 64),
        premiumSince: u.premiumSince?.toISOString() ?? null,
        premiumSource: u.premiumPaymentId,
        lastLoginAt: u.lastLoginAt.toISOString(),
      },
    }),
  );
}

export const PAGE_SIZE = 20;

export async function adminPages(q: string, filter: string, page: number) {
  await ensureSchema();
  const conds: SQL[] = [];
  if (q.trim()) {
    const like = `%${q.trim().replace(/[%_]/g, "")}%`;
    conds.push(or(ilike(profiles.slug, like), ilike(users.username, like), ilike(users.globalName, like), eq(users.id, q.trim()))!);
  }
  if (filter === "suspended") conds.push(isNotNull(profiles.suspendedAt));
  if (filter === "premium") conds.push(isNotNull(users.premiumSince));
  const [{ n }] = await db()
    .select({ n: count() })
    .from(profiles)
    .innerJoin(users, eq(users.id, profiles.userId))
    .where(conds.length ? and(...conds) : undefined);
  const rows = await pageRows({ q, filter, limit: PAGE_SIZE, offset: page * PAGE_SIZE });
  return { total: n, rows };
}

export async function adminCodes() {
  await ensureSchema();
  const rows = await db().select().from(premiumCodes).orderBy(desc(premiumCodes.createdAt)).limit(200);
  return rows.map((c) => ({
    code: c.code,
    note: c.note,
    maxUses: c.maxUses,
    uses: c.uses,
    expiresAt: c.expiresAt?.toISOString() ?? null,
    disabled: c.disabled,
    createdAt: c.createdAt.toISOString(),
  }));
}
export type AdminCode = Awaited<ReturnType<typeof adminCodes>>[number];

export async function adminLogEntries() {
  await ensureSchema();
  const rows = await db()
    .select({ l: adminLog, name: users.globalName, username: users.username })
    .from(adminLog)
    .leftJoin(users, eq(users.id, adminLog.adminId))
    .orderBy(desc(adminLog.createdAt))
    .limit(150);
  return rows.map(({ l, name, username }) => ({
    id: l.id,
    admin: name || username || l.adminId,
    action: l.action,
    target: l.target,
    details: l.details ?? {},
    createdAt: l.createdAt.toISOString(),
  }));
}
export type AdminLogRow = Awaited<ReturnType<typeof adminLogEntries>>[number];
export type AdminStats = Awaited<ReturnType<typeof adminStats>>;

/** Rejects if the promise takes longer than `ms`, so a stuck query shows an error instead of loading forever. */
export function withTimeout<T>(p: Promise<T>, ms = 15000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`Timeout after ${ms / 1000}s`)), ms))]);
}
