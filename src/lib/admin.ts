import "server-only";
import { and, count, desc, eq, gte, ilike, isNotNull, or, sql, type SQL } from "drizzle-orm";
import { adminLog, codeRedemptions, db, ensureSchema, premiumCodes, profiles, users, views, type User } from "@/db";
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
  const n = async (q: Promise<{ n: number }[]>) => (await q)[0]?.n ?? 0;
  const [usersN, pagesN, premiumN, paidN, codeN, suspendedN, viewsToday, views7, codesActive] = await Promise.all([
    n(d.select({ n: count() }).from(users)),
    n(d.select({ n: count() }).from(profiles)),
    n(d.select({ n: count() }).from(users).where(isNotNull(users.premiumSince))),
    n(d.select({ n: count() }).from(users).where(ilike(users.premiumPaymentId, "cs_%"))),
    n(d.select({ n: count() }).from(codeRedemptions)),
    n(d.select({ n: count() }).from(profiles).where(isNotNull(profiles.suspendedAt))),
    n(d.select({ n: count() }).from(views).where(eq(views.day, day()))),
    n(d.select({ n: count() }).from(views).where(gte(views.day, day(6)))),
    n(
      d
        .select({ n: count() })
        .from(premiumCodes)
        .where(and(eq(premiumCodes.disabled, false), sql`${premiumCodes.uses} < ${premiumCodes.maxUses}`, sql`(${premiumCodes.expiresAt} is null or ${premiumCodes.expiresAt} > now())`)),
    ),
  ]);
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
  const [recent, top] = await Promise.all([pageRows({ limit: 6, order: "new" }), pageRows({ limit: 6, order: "views" })]);
  return {
    usersN,
    pagesN,
    premiumN,
    paidN,
    codeN,
    revenue: Math.round(paidN * 1999) / 100,
    suspendedN,
    viewsToday,
    views7,
    codesActive,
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
