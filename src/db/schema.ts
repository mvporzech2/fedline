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

export type User = typeof users.$inferSelect;
export type PremiumCode = typeof premiumCodes.$inferSelect;
export type AdminLogEntry = typeof adminLog.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
