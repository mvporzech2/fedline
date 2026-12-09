import type { BioSettings } from "./settings";
import { discordCreatedAt } from "./discord";

export type BadgeId =
  | "staff"
  | "verified"
  | "premium"
  | "early"
  | "og"
  | "customizer"
  | "rising"
  | "popular"
  | "dj";

export type BadgeDef = {
  id: BadgeId;
  color: string;
  /** SVG path(s) drawn in a 24x24 viewBox */
  icon: string;
  /** Granted by an admin instead of earned automatically */
  manual?: boolean;
};

export const BADGES: BadgeDef[] = [
  { id: "staff", color: "#ff2340", manual: true, icon: "M12 2 3 6v6c0 5 3.8 9.4 9 10 5.2-.6 9-5 9-10V6l-9-4Zm0 5 1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 15.2 8.8 17l.6-3.6-2.6-2.5 3.6-.5L12 7Z" },
  { id: "verified", color: "#4aa8ff", manual: true, icon: "m12 1.5 2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3 3.2.1L12 1.5Zm-1.3 13.3-2.6-2.6-1.4 1.4 4 4 7-7-1.4-1.4-5.6 5.6Z" },
  { id: "premium", color: "#f5b942", manual: true, icon: "M5 16 3 5l5.5 4L12 3l3.5 6L21 5l-2 11H5Zm0 2h14v3H5v-3Z" },
  { id: "early", color: "#ff7a45", icon: "M12 2c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.7 1.5-3.6C9.6 9 10.6 9.8 11 11c.8-2.8-.4-6.2 1-9ZM6 13.5c0 3.6 2.7 6.5 6 6.5s6-2.9 6-6.5c0-.6-.1-1.2-.2-1.7.2 4-2.4 6.2-5.8 6.2s-6-2.2-5.8-6.2c-.1.5-.2 1.1-.2 1.7Z" },
  { id: "og", color: "#c9b8ff", icon: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 5v4.6l3.7 2.2-1 1.7L11 12.7V7h2Z" },
  { id: "customizer", color: "#ff4fa3", icon: "M19.4 3.6a2 2 0 0 1 0 2.8L11 14.8 9.2 13l8.4-8.4 1.8-1Zm-11.6 11c1.4 0 2.6 1.2 2.6 2.6C10.4 19.8 8.3 21 5 21c1-1 1-2.3 1-3.6 0-1.6.8-2.8 1.8-2.8Z" },
  { id: "rising", color: "#3ee6a8", icon: "M3 17.6 9.3 11l4 4L19 9.3V13h2V6h-7v2h3.6L13.3 12.3l-4-4L1.6 16.2 3 17.6Z" },
  { id: "popular", color: "#ffd23f", icon: "M12 2.5 14.9 8.6l6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.4l6.6-.8L12 2.5Z" },
  { id: "dj", color: "#33d1ff", icon: "M20 3v12.5a3.5 3.5 0 1 1-2-3.2V7.2L9 9v8.5a3.5 3.5 0 1 1-2-3.2V5l13-2Z" },
];

export const BADGE_MAP = Object.fromEntries(BADGES.map((b) => [b.id, b])) as Record<BadgeId, BadgeDef>;

export function computeBadges(ctx: {
  profileId: number;
  userId: string;
  viewCount: number;
  settings: BioSettings;
  granted: string[];
}): BadgeId[] {
  const earned = new Set<BadgeId>();
  const staff = (process.env.STAFF_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (staff.includes(ctx.userId)) earned.add("staff");
  for (const g of ctx.granted) if (g in BADGE_MAP) earned.add(g as BadgeId);
  if (ctx.profileId <= 100) earned.add("early");
  const created = discordCreatedAt(ctx.userId);
  if (created && Date.now() - created.getTime() > 5 * 365 * 24 * 3600 * 1000) earned.add("og");
  const s = ctx.settings;
  if (s.backgroundUrl && s.audioUrl && (s.avatarUrl || s.cursorUrl)) earned.add("customizer");
  if (s.audioUrl) earned.add("dj");
  if (ctx.viewCount >= 100) earned.add("rising");
  if (ctx.viewCount >= 1000) earned.add("popular");
  return BADGES.filter((b) => earned.has(b.id)).map((b) => b.id);
}
