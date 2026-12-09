import "server-only";
import { and, eq, gte, sql, desc } from "drizzle-orm";
import { db, users, profiles, views, type Profile, type User } from "@/db";
import { getSessionUserId } from "./session";
import { applyPremium, resolveSettings, type BioSettings } from "./settings";
import { computeBadges, type BadgeId } from "./badges";
import { discordAvatarUrl, discordBannerUrl } from "./discord";

export type PublicUser = {
  id: string;
  name: string;
  username: string;
  avatar: string;
  banner: string | null;
  premium: boolean;
  premiumSince: string | null;
};

export function toPublicUser(u: User): PublicUser {
  return {
    id: u.id,
    name: u.globalName || u.username,
    username: u.username,
    avatar: discordAvatarUrl(u.id, u.avatar),
    banner: discordBannerUrl(u.id, u.banner),
    premium: !!u.premiumSince,
    premiumSince: u.premiumSince ? u.premiumSince.toISOString() : null,
  };
}

export async function getCurrentUser(): Promise<User | null> {
  const id = await getSessionUserId();
  if (!id) return null;
  try {
    const [u] = await db().select().from(users).where(eq(users.id, id)).limit(1);
    return u ?? null;
  } catch (e) {
    console.error("getCurrentUser failed", e);
    return null;
  }
}

export async function getProfileByUserId(userId: string): Promise<Profile | null> {
  const [p] = await db().select().from(profiles).where(eq(profiles.userId, userId)).limit(1);
  return p ?? null;
}

export async function getProfileBySlug(slug: string) {
  const [row] = await db()
    .select({ profile: profiles, user: users })
    .from(profiles)
    .innerJoin(users, eq(users.id, profiles.userId))
    .where(eq(profiles.slug, slug))
    .limit(1);
  return row ?? null;
}

export type BioData = {
  slug: string;
  premium: boolean;
  settings: BioSettings;
  user: PublicUser;
  badges: BadgeId[];
  viewCount: number;
  createdAt: string;
};

/**
 * @param raw keep premium-only options even without Premium (used by the panel editor so
 * people can try them in the live preview). The public page always strips them.
 */
export function buildBioData(profile: Profile, user: User, opts: { raw?: boolean } = {}): BioData {
  const premium = !!user.premiumSince;
  const stored = resolveSettings(profile.settings);
  const settings = opts.raw ? stored : applyPremium(stored, premium);
  return {
    slug: profile.slug,
    premium,
    settings,
    user: toPublicUser(user),
    badges: computeBadges({
      profileId: profile.id,
      userId: user.id,
      viewCount: profile.viewCount,
      granted: profile.grantedBadges,
      premium,
    }),
    viewCount: profile.viewCount,
    createdAt: profile.createdAt.toISOString(),
  };
}

/** Grant Premium (idempotent). Returns true when the account now has Premium. */
export async function grantPremium(userId: string, paymentId: string) {
  const [u] = await db()
    .update(users)
    .set({ premiumSince: sql`coalesce(${users.premiumSince}, now())`, premiumPaymentId: sql`coalesce(${users.premiumPaymentId}, ${paymentId})` })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  return !!u;
}

export type Analytics = {
  total: number;
  today: number;
  week: number;
  series: { day: string; count: number }[];
  countries: { key: string; count: number }[];
  referrers: { key: string; count: number }[];
  devices: { key: string; count: number }[];
};

function dayStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function getAnalytics(profileId: number, total: number): Promise<Analytics> {
  const since = new Date(Date.now() - 29 * 86400000);
  const sinceStr = dayStr(since);
  const where = and(eq(views.profileId, profileId), gte(views.day, sinceStr));
  const d = db();
  const [perDay, countries, referrers, devices] = await Promise.all([
    d.select({ day: views.day, count: sql<number>`count(*)::int` }).from(views).where(where).groupBy(views.day),
    d.select({ key: sql<string>`coalesce(${views.country}, '??')`, count: sql<number>`count(*)::int` })
      .from(views).where(where).groupBy(sql`1`).orderBy(desc(sql`2`)).limit(6),
    d.select({ key: sql<string>`coalesce(${views.referrer}, '')`, count: sql<number>`count(*)::int` })
      .from(views).where(where).groupBy(sql`1`).orderBy(desc(sql`2`)).limit(6),
    d.select({ key: sql<string>`coalesce(${views.device}, 'desktop')`, count: sql<number>`count(*)::int` })
      .from(views).where(where).groupBy(sql`1`).orderBy(desc(sql`2`)),
  ]);
  const map = new Map(perDay.map((r) => [String(r.day), r.count]));
  const series: Analytics["series"] = [];
  for (let i = 29; i >= 0; i--) {
    const key = dayStr(new Date(Date.now() - i * 86400000));
    series.push({ day: key, count: map.get(key) ?? 0 });
  }
  return {
    total,
    today: series[series.length - 1].count,
    week: series.slice(-7).reduce((a, b) => a + b.count, 0),
    series,
    countries,
    referrers,
    devices,
  };
}
