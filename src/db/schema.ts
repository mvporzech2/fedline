import { pgTable, text, serial, integer, timestamp, jsonb, date, uniqueIndex, index, boolean, primaryKey } from "drizzle-orm/pg-core";
import type { BioSettings } from "@/lib/settings";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // Discord user id
  username: text("username").notNull(),
  globalName: text("global_name"),
  avatar: text("avatar"),
  locale: text("locale"),
  banner: text("banner"), // Discord banner hash
  premiumSince: timestamp("premium_since", { withTimezone: true }),
  premiumPaymentId: text("premium_payment_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }).defaultNow().notNull(),
});

export const profiles = pgTable(
  "profiles",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    settings: jsonb("settings").$type<Partial<BioSettings>>().notNull().default({}),
    grantedBadges: text("granted_badges").array().notNull().default([]),
    viewCount: integer("view_count").notNull().default(0),
    suspendedAt: timestamp("suspended_at", { withTimezone: true }),
    suspendedReason: text("suspended_reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("profiles_slug_idx").on(t.slug), uniqueIndex("profiles_user_idx").on(t.userId)],
);

export const views = pgTable(
  "views",
  {
    id: serial("id").primaryKey(),
    profileId: integer("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    day: date("day").notNull(),
    visitorHash: text("visitor_hash").notNull(),
    country: text("country"),
    referrer: text("referrer"),
    device: text("device"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("views_unique_visit").on(t.profileId, t.day, t.visitorHash),
    index("views_profile_day").on(t.profileId, t.day),
  ],
);

export const premiumCodes = pgTable("premium_codes", {
  code: text("code").primaryKey(),
  note: text("note"),
  maxUses: integer("max_uses").notNull().default(1),
  uses: integer("uses").notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  disabled: boolean("disabled").notNull().default(false),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const codeRedemptions = pgTable(
  "code_redemptions",
  {
    code: text("code")
      .notNull()
      .references(() => premiumCodes.code, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    redeemedAt: timestamp("redeemed_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.code, t.userId] })],
);

export const adminLog = pgTable("admin_log", {
  id: serial("id").primaryKey(),
  adminId: text("admin_id").notNull(),
  action: text("action").notNull(),
  target: text("target"),
  details: jsonb("details").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const crews = pgTable(
  "crews",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    tag: text("tag").notNull(),
    description: text("description").notNull().default(""),
    logoUrl: text("logo_url"),
    bannerUrl: text("banner_url"),
    color: text("color").notNull().default("#ff2340"),
    discordInvite: text("discord_invite").notNull().default(""),
    ownerId: text("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    inviteCode: text("invite_code"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("crews_slug_idx").on(t.slug), uniqueIndex("crews_invite_idx").on(t.inviteCode)],
);

export const crewMembers = pgTable(
  "crew_members",
  {
    crewId: integer("crew_id")
      .notNull()
      .references(() => crews.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").$type<"owner" | "officer" | "member">().notNull().default("member"),
    title: text("title").notNull().default(""),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  // one crew per account
  (t) => [uniqueIndex("crew_members_user_idx").on(t.userId), index("crew_members_crew_idx").on(t.crewId)],
);

export const crewInvites = pgTable(
  "crew_invites",
  {
    crewId: integer("crew_id")
      .notNull()
      .references(() => crews.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    invitedBy: text("invited_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.crewId, t.userId] }), index("crew_invites_user_idx").on(t.userId)],
);

export type Crew = typeof crews.$inferSelect;
export type CrewMember = typeof crewMembers.$inferSelect;
export type User = typeof users.$inferSelect;
export type PremiumCode = typeof premiumCodes.$inferSelect;
export type AdminLogEntry = typeof adminLog.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
