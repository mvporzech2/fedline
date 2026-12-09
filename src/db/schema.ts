import { pgTable, text, serial, integer, timestamp, jsonb, date, uniqueIndex, index } from "drizzle-orm/pg-core";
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

export type User = typeof users.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
