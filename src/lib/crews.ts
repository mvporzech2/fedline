import "server-only";
import { randomBytes } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import { del } from "@vercel/blob";
import { db, ensureSchema, crews, crewMembers, crewInvites, users, profiles, type Crew } from "@/db";
import { discordAvatarUrl } from "./discord";
import { isAllowedAssetUrl, parseInviteCode } from "./settings";
import {
  CREW_COLORS,
  CREW_LIMITS,
  CREW_TAG_RE,
  EMPTY_CREW_STATE,
  ROLE_ORDER,
  canManage,
  crewSlugProblem,
  normalizeCrewSlug,
  normalizeTag,
  type CrewBadge,
  type CrewCard,
  type CrewMemberView,
  type CrewPanelState,
  type CrewPublic,
  type CrewRole,
} from "./crew-shared";

export class CrewError extends Error {
  constructor(public reason: string, public status = 400) {
    super(reason);
  }
}

const HEX = /^#[0-9a-f]{6}$/i;

function oneLine(v: unknown, max: number) {
  return typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";
}
function multiLine(v: unknown, max: number) {
  return typeof v === "string"
    ? v.replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max)
    : "";
}

function isUniqueViolation(e: unknown): boolean {
  if (typeof e !== "object" || e === null) return false;
  if ((e as { code?: string }).code === "23505") return true;
  return isUniqueViolation((e as { cause?: unknown }).cause);
}

function newInviteCode() {
  // 10 chars, no look-alike characters
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(10);
  return Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

async function deleteBlobs(urls: (string | null | undefined)[]) {
  const list = urls.filter(isAllowedAssetUrl);
  if (!list.length || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try {
    await del(list);
  } catch (e) {
    console.warn("[crew] blob cleanup failed", e);
  }
}

function toBadge(c: Crew): CrewBadge {
  return { slug: c.slug, name: c.name, tag: c.tag, color: c.color, logoUrl: c.logoUrl };
}

function toPublic(c: Crew, memberCount: number): CrewPublic {
  return {
    ...toBadge(c),
    id: c.id,
    description: c.description,
    bannerUrl: c.bannerUrl,
    discordInvite: c.discordInvite,
    createdAt: c.createdAt.toISOString(),
    memberCount,
  };
}

// ---------------------------------------------------------------- reads

/** The crew shown on a member's page (null when not in one). */
export async function getCrewBadgeForUser(userId: string): Promise<CrewBadge | null> {
  await ensureSchema();
  const [row] = await db()
    .select({ crew: crews })
    .from(crewMembers)
    .innerJoin(crews, eq(crews.id, crewMembers.crewId))
    .where(eq(crewMembers.userId, userId))
    .limit(1);
  return row ? toBadge(row.crew) : null;
}

/** Crew info for the third screen of a member's page. */
export async function getCrewCardForUser(userId: string): Promise<CrewCard | null> {
  await ensureSchema();
  const [row] = await db()
    .select({ crew: crews })
    .from(crewMembers)
    .innerJoin(crews, eq(crews.id, crewMembers.crewId))
    .where(eq(crewMembers.userId, userId))
    .limit(1);
  if (!row) return null;
  const members = await listMembers(row.crew.id);
  return {
    ...toBadge(row.crew),
    description: row.crew.description,
    memberCount: members.length,
    members: members.slice(0, 8).map((m) => ({ name: m.name, avatar: m.avatar })),
  };
}

async function membership(userId: string) {
  const [m] = await db().select().from(crewMembers).where(eq(crewMembers.userId, userId)).limit(1);
  return m ?? null;
}

async function memberCount(crewId: number) {
  const [r] = await db().select({ n: sql<number>`count(*)::int` }).from(crewMembers).where(eq(crewMembers.crewId, crewId));
  return r?.n ?? 0;
}

async function listMembers(crewId: number): Promise<CrewMemberView[]> {
  const rows = await db()
    .select({
      userId: crewMembers.userId,
      role: crewMembers.role,
      title: crewMembers.title,
      joinedAt: crewMembers.joinedAt,
      username: users.username,
      globalName: users.globalName,
      avatarHash: users.avatar,
      slug: profiles.slug,
      suspendedAt: profiles.suspendedAt,
      displayName: sql<string | null>`${profiles.settings}->>'displayName'`,
      avatarUrl: sql<string | null>`${profiles.settings}->>'avatarUrl'`,
    })
    .from(crewMembers)
    .innerJoin(users, eq(users.id, crewMembers.userId))
    .leftJoin(profiles, eq(profiles.userId, crewMembers.userId))
    .where(eq(crewMembers.crewId, crewId))
    .orderBy(asc(crewMembers.joinedAt));
  return rows
    .map((r) => ({
      userId: r.userId,
      name: r.displayName || r.globalName || r.username,
      avatar: isAllowedAssetUrl(r.avatarUrl) ? r.avatarUrl : discordAvatarUrl(r.userId, r.avatarHash, 128),
      slug: r.slug && !r.suspendedAt ? r.slug : null,
      role: (r.role as CrewRole) ?? "member",
      title: r.title,
      joinedAt: r.joinedAt.toISOString(),
    }))
    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
}

/** Public crew page data. */
export async function getCrewPage(slug: string): Promise<{ crew: CrewPublic; members: CrewMemberView[]; inviteCode: string | null } | null> {
  await ensureSchema();
  const [c] = await db().select().from(crews).where(eq(crews.slug, slug)).limit(1);
  if (!c) return null;
  const members = await listMembers(c.id);
  return { crew: toPublic(c, members.length), members, inviteCode: c.inviteCode };
}

/** Everything the panel's crew tab needs. */
export async function getCrewPanelState(userId: string): Promise<CrewPanelState> {
  await ensureSchema();
  const d = db();
  const m = await membership(userId);

  // invitations waiting for this user
  const inv = await d
    .select({ crew: crews, invitedBy: crewInvites.invitedBy, createdAt: crewInvites.createdAt })
    .from(crewInvites)
    .innerJoin(crews, eq(crews.id, crewInvites.crewId))
    .where(eq(crewInvites.userId, userId))
    .orderBy(asc(crewInvites.createdAt));
  const myInvites = [];
  for (const r of inv) {
    const [by] = await d.select({ username: users.username, globalName: users.globalName }).from(users).where(eq(users.id, r.invitedBy)).limit(1);
    myInvites.push({
      crewId: r.crew.id,
      crew: { ...toBadge(r.crew), memberCount: await memberCount(r.crew.id) },
      invitedBy: by ? by.globalName || by.username : "?",
      createdAt: r.createdAt.toISOString(),
    });
  }

  if (!m) return { ...EMPTY_CREW_STATE, myInvites };

  const [c] = await d.select().from(crews).where(eq(crews.id, m.crewId)).limit(1);
  if (!c) return { ...EMPTY_CREW_STATE, myInvites };
  const members = await listMembers(c.id);
  const role = m.role as CrewRole;

  let sentInvites: CrewPanelState["sentInvites"] = [];
  if (canManage(role)) {
    const rows = await d
      .select({
        userId: crewInvites.userId,
        createdAt: crewInvites.createdAt,
        username: users.username,
        globalName: users.globalName,
        avatarHash: users.avatar,
        slug: profiles.slug,
      })
      .from(crewInvites)
      .innerJoin(users, eq(users.id, crewInvites.userId))
      .leftJoin(profiles, eq(profiles.userId, crewInvites.userId))
      .where(eq(crewInvites.crewId, c.id))
      .orderBy(asc(crewInvites.createdAt));
    sentInvites = rows.map((r) => ({
      userId: r.userId,
      name: r.globalName || r.username,
      avatar: discordAvatarUrl(r.userId, r.avatarHash, 128),
      slug: r.slug,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  return {
    crew: { ...toPublic(c, members.length), inviteCode: canManage(role) ? c.inviteCode : null },
    myRole: role,
    members,
    sentInvites,
    myInvites,
  };
}

export async function isCrewSlugFree(slug: string) {
  await ensureSchema();
  const [c] = await db().select({ id: crews.id }).from(crews).where(eq(crews.slug, slug)).limit(1);
  return !c;
}

// ---------------------------------------------------------------- writes

type Body = Record<string, unknown>;

function validName(v: unknown) {
  const name = oneLine(v, CREW_LIMITS.nameMax);
  if (name.length < CREW_LIMITS.nameMin) throw new CrewError("name");
  return name;
}
function validTag(v: unknown) {
  const tag = normalizeTag(typeof v === "string" ? v : "");
  if (!CREW_TAG_RE.test(tag)) throw new CrewError("tag");
  return tag;
}
function validSlug(v: unknown) {
  const slug = normalizeCrewSlug(typeof v === "string" ? v : "");
  const p = crewSlugProblem(slug);
  if (p) throw new CrewError(`slug_${p}`);
  return slug;
}

async function requireMember(userId: string) {
  const m = await membership(userId);
  if (!m) throw new CrewError("noCrew", 404);
  return { crewId: m.crewId, role: m.role as CrewRole };
}

async function targetIn(crewId: number, userId: unknown) {
  if (typeof userId !== "string") throw new CrewError("target");
  const [t] = await db()
    .select()
    .from(crewMembers)
    .where(and(eq(crewMembers.crewId, crewId), eq(crewMembers.userId, userId)))
    .limit(1);
  if (!t) throw new CrewError("target", 404);
  return { userId: t.userId, role: t.role as CrewRole };
}

/** Adds a user to a crew (invite or link). Checks the member limit inside a transaction. */
async function addMember(crewId: number, userId: string) {
  if (await membership(userId)) throw new CrewError("inCrew", 409);
  try {
    await db().transaction(async (tx) => {
      // serialize joins to the same crew so the limit can't be exceeded
      await tx.execute(sql`select id from crews where id = ${crewId} for update`);
      const [r] = await tx.select({ n: sql<number>`count(*)::int` }).from(crewMembers).where(eq(crewMembers.crewId, crewId));
      if ((r?.n ?? 0) >= CREW_LIMITS.members) throw new CrewError("full", 409);
      await tx.insert(crewMembers).values({ crewId, userId, role: "member" });
      await tx.delete(crewInvites).where(eq(crewInvites.userId, userId));
    });
  } catch (e) {
    if (isUniqueViolation(e)) throw new CrewError("inCrew", 409);
    throw e;
  }
}

export async function crewAction(userId: string, action: string, b: Body): Promise<void> {
  await ensureSchema();
  const d = db();

  switch (action) {
    case "create": {
      const [u] = await d.select({ premiumSince: users.premiumSince }).from(users).where(eq(users.id, userId)).limit(1);
      if (!u?.premiumSince) throw new CrewError("premium", 403);
      if (await membership(userId)) throw new CrewError("inCrew", 409);
      const slug = validSlug(b.slug);
      const name = validName(b.name);
      const tag = validTag(b.tag);
      try {
        await d.transaction(async (tx) => {
          const [c] = await tx.insert(crews).values({ slug, name, tag, ownerId: userId, inviteCode: newInviteCode() }).returning();
          await tx.insert(crewMembers).values({ crewId: c.id, userId, role: "owner" });
          await tx.delete(crewInvites).where(eq(crewInvites.userId, userId));
        });
      } catch (e) {
        if (isUniqueViolation(e)) {
          throw new CrewError((await membership(userId)) ? "inCrew" : "slug_taken", 409);
        }
        throw e;
      }
      return;
    }

    case "update": {
      const me = await requireMember(userId);
      if (!canManage(me.role)) throw new CrewError("forbidden", 403);
      const [c] = await d.select().from(crews).where(eq(crews.id, me.crewId)).limit(1);
      if (!c) throw new CrewError("noCrew", 404);
      const patch: Partial<Crew> = {};
      if (b.name !== undefined) patch.name = validName(b.name);
      if (b.tag !== undefined) patch.tag = validTag(b.tag);
      if (b.description !== undefined) patch.description = multiLine(b.description, CREW_LIMITS.description);
      if (b.color !== undefined) {
        if (typeof b.color !== "string" || !HEX.test(b.color)) throw new CrewError("color");
        patch.color = b.color.toLowerCase();
      }
      if (b.discordInvite !== undefined) patch.discordInvite = parseInviteCode(b.discordInvite);
      if (b.logoUrl !== undefined) {
        if (b.logoUrl !== null && !isAllowedAssetUrl(b.logoUrl)) throw new CrewError("asset");
        patch.logoUrl = b.logoUrl as string | null;
      }
      if (b.bannerUrl !== undefined) {
        if (b.bannerUrl !== null && !isAllowedAssetUrl(b.bannerUrl)) throw new CrewError("asset");
        patch.bannerUrl = b.bannerUrl as string | null;
      }
      if (b.slug !== undefined) {
        if (me.role !== "owner") throw new CrewError("forbidden", 403);
        patch.slug = validSlug(b.slug);
      }
      if (!Object.keys(patch).length) return;
      try {
        await d.update(crews).set({ ...patch, updatedAt: new Date() }).where(eq(crews.id, c.id));
      } catch (e) {
        if (isUniqueViolation(e)) throw new CrewError("slug_taken", 409);
        throw e;
      }
      const old = [
        patch.logoUrl !== undefined && patch.logoUrl !== c.logoUrl ? c.logoUrl : null,
        patch.bannerUrl !== undefined && patch.bannerUrl !== c.bannerUrl ? c.bannerUrl : null,
      ];
      await deleteBlobs(old);
      return;
    }

    case "invite": {
      const me = await requireMember(userId);
      if (!canManage(me.role)) throw new CrewError("forbidden", 403);
      const raw = typeof b.slug === "string" ? b.slug.trim().toLowerCase().replace(/^.*fedline\.pl\//, "").replace(/^@/, "") : "";
      if (!raw) throw new CrewError("inviteTarget");
      const [p] = await d.select({ userId: profiles.userId }).from(profiles).where(eq(profiles.slug, raw)).limit(1);
      if (!p) throw new CrewError("inviteNotFound", 404);
      if (p.userId === userId) throw new CrewError("inviteSelf");
      if (await membership(p.userId)) throw new CrewError("inviteInCrew", 409);
      const [r] = await d.select({ n: sql<number>`count(*)::int` }).from(crewInvites).where(eq(crewInvites.crewId, me.crewId));
      if ((r?.n ?? 0) >= CREW_LIMITS.invites) throw new CrewError("inviteLimit", 409);
      if ((await memberCount(me.crewId)) >= CREW_LIMITS.members) throw new CrewError("full", 409);
      await d.insert(crewInvites).values({ crewId: me.crewId, userId: p.userId, invitedBy: userId }).onConflictDoNothing();
      return;
    }

    case "cancelInvite": {
      const me = await requireMember(userId);
      if (!canManage(me.role)) throw new CrewError("forbidden", 403);
      if (typeof b.userId !== "string") throw new CrewError("target");
      await d.delete(crewInvites).where(and(eq(crewInvites.crewId, me.crewId), eq(crewInvites.userId, b.userId)));
      return;
    }

    case "accept":
    case "decline": {
      const crewId = Number(b.crewId);
      if (!Number.isInteger(crewId)) throw new CrewError("target");
      const [inv] = await d
        .select()
        .from(crewInvites)
        .where(and(eq(crewInvites.crewId, crewId), eq(crewInvites.userId, userId)))
        .limit(1);
      if (!inv) throw new CrewError("inviteGone", 404);
      if (action === "decline") {
        await d.delete(crewInvites).where(and(eq(crewInvites.crewId, crewId), eq(crewInvites.userId, userId)));
        return;
      }
      await addMember(crewId, userId);
      return;
    }

    case "join": {
      const code = typeof b.code === "string" ? b.code.trim().toLowerCase().replace(/^.*[?&]join=/, "").slice(0, 20) : "";
      if (!/^[a-z0-9]{6,20}$/.test(code)) throw new CrewError("badCode");
      const [c] = await d.select({ id: crews.id }).from(crews).where(eq(crews.inviteCode, code)).limit(1);
      if (!c) throw new CrewError("badCode", 404);
      await addMember(c.id, userId);
      return;
    }

    case "link": {
      const me = await requireMember(userId);
      if (!canManage(me.role)) throw new CrewError("forbidden", 403);
      const code = b.enabled === false ? null : newInviteCode();
      await d.update(crews).set({ inviteCode: code, updatedAt: new Date() }).where(eq(crews.id, me.crewId));
      return;
    }

    case "kick": {
      const me = await requireMember(userId);
      if (!canManage(me.role)) throw new CrewError("forbidden", 403);
      const t = await targetIn(me.crewId, b.userId);
      if (t.userId === userId || t.role === "owner") throw new CrewError("forbidden", 403);
      if (me.role === "officer" && t.role !== "member") throw new CrewError("forbidden", 403);
      await d.delete(crewMembers).where(and(eq(crewMembers.crewId, me.crewId), eq(crewMembers.userId, t.userId)));
      return;
    }

    case "setRole": {
      const me = await requireMember(userId);
      if (me.role !== "owner") throw new CrewError("forbidden", 403);
      const t = await targetIn(me.crewId, b.userId);
      if (t.role === "owner") throw new CrewError("forbidden", 403);
      const role = b.role === "officer" ? "officer" : "member";
      await d.update(crewMembers).set({ role }).where(and(eq(crewMembers.crewId, me.crewId), eq(crewMembers.userId, t.userId)));
      return;
    }

    case "setTitle": {
      const me = await requireMember(userId);
      if (!canManage(me.role)) throw new CrewError("forbidden", 403);
      const t = await targetIn(me.crewId, b.userId);
      if (me.role === "officer" && t.userId !== userId && t.role !== "member") throw new CrewError("forbidden", 403);
      const title = oneLine(b.title, CREW_LIMITS.title);
      await d.update(crewMembers).set({ title }).where(and(eq(crewMembers.crewId, me.crewId), eq(crewMembers.userId, t.userId)));
      return;
    }

    case "transfer": {
      const me = await requireMember(userId);
      if (me.role !== "owner") throw new CrewError("forbidden", 403);
      const t = await targetIn(me.crewId, b.userId);
      if (t.userId === userId) throw new CrewError("target");
      await d.transaction(async (tx) => {
        await tx.update(crewMembers).set({ role: "owner" }).where(and(eq(crewMembers.crewId, me.crewId), eq(crewMembers.userId, t.userId)));
        await tx.update(crewMembers).set({ role: "officer" }).where(and(eq(crewMembers.crewId, me.crewId), eq(crewMembers.userId, userId)));
        await tx.update(crews).set({ ownerId: t.userId, updatedAt: new Date() }).where(eq(crews.id, me.crewId));
      });
      return;
    }

    case "leave": {
      const me = await requireMember(userId);
      if (me.role === "owner") throw new CrewError("ownerLeave", 409);
      await d.delete(crewMembers).where(and(eq(crewMembers.crewId, me.crewId), eq(crewMembers.userId, userId)));
      return;
    }

    case "delete": {
      const me = await requireMember(userId);
      if (me.role !== "owner") throw new CrewError("forbidden", 403);
      await deleteCrew(me.crewId);
      return;
    }

    default:
      throw new CrewError("action");
  }
}

/** Removes a crew with its members, invitations and uploaded images. */
export async function deleteCrew(crewId: number) {
  const [c] = await db().delete(crews).where(eq(crews.id, crewId)).returning();
  if (c) await deleteBlobs([c.logoUrl, c.bannerUrl]);
  return c ?? null;
}

/** Admin list. */
export async function adminCrews(q: string) {
  await ensureSchema();
  const like = `%${q.toLowerCase()}%`;
  const rows = await db()
    .select({
      id: crews.id,
      slug: crews.slug,
      name: crews.name,
      tag: crews.tag,
      color: crews.color,
      logoUrl: crews.logoUrl,
      createdAt: crews.createdAt,
      ownerId: crews.ownerId,
      ownerName: sql<string>`coalesce(${users.globalName}, ${users.username})`,
      members: sql<number>`(select count(*)::int from crew_members m where m.crew_id = ${crews.id})`,
    })
    .from(crews)
    .innerJoin(users, eq(users.id, crews.ownerId))
    .where(q ? sql`lower(${crews.slug}) like ${like} or lower(${crews.name}) like ${like} or ${crews.tag} ilike ${like}` : undefined)
    .orderBy(sql`${crews.createdAt} desc`)
    .limit(100);
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export { CREW_COLORS };
