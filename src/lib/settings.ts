export const BG_EFFECTS = ["none", "embers", "particles", "snow", "rain", "stars", "matrix"] as const;
export const NAME_EFFECTS = ["none", "glow", "glitch", "rainbow", "shine", "typewriter", "sparkle"] as const;
export const LAYOUTS = ["card", "minimal", "split", "stack"] as const;
export const FONTS = ["onest", "unbounded", "mono", "serif"] as const;
export const ALIGNS = ["center", "left"] as const;

export type BgEffect = (typeof BG_EFFECTS)[number];
export type NameEffect = (typeof NAME_EFFECTS)[number];
export type Layout = (typeof LAYOUTS)[number];
export type FontChoice = (typeof FONTS)[number];
export type Align = (typeof ALIGNS)[number];

export type BioSettings = {
  displayName: string;
  description: string;
  location: string;
  typewriterDescription: boolean;

  avatarUrl: string | null;
  backgroundUrl: string | null;
  backgroundType: "image" | "video" | null;
  audioUrl: string | null;
  audioTitle: string;
  cursorUrl: string | null;

  bgEffect: BgEffect;
  bgDim: number; // 0-90 %
  bgBlur: number; // 0-20 px
  nameEffect: NameEffect;

  accent: string;
  text: string;
  cardColor: string;
  cardOpacity: number; // 0-100
  pageColor: string;

  layout: Layout;
  align: Align;
  font: FontChoice;
  cardRadius: number; // 0-40
  cardBlur: number; // 0-30
  tilt: boolean;
  glowBorder: boolean;

  enterScreen: boolean;
  enterText: string;
  volume: number; // 0-100
  showPlayer: boolean;
  showViews: boolean;
  showJoinDate: boolean;
  showBadges: boolean;
  discordPresence: boolean;
  hiddenBadges: string[];
};

export const DEFAULT_SETTINGS: BioSettings = {
  displayName: "",
  description: "",
  location: "",
  typewriterDescription: false,

  avatarUrl: null,
  backgroundUrl: null,
  backgroundType: null,
  audioUrl: null,
  audioTitle: "",
  cursorUrl: null,

  bgEffect: "embers",
  bgDim: 35,
  bgBlur: 0,
  nameEffect: "glow",

  accent: "#ff2340",
  text: "#f3eceb",
  cardColor: "#120406",
  cardOpacity: 55,
  pageColor: "#000000",

  layout: "card",
  align: "center",
  font: "onest",
  cardRadius: 18,
  cardBlur: 14,
  tilt: true,
  glowBorder: true,

  enterScreen: true,
  enterText: "",
  volume: 45,
  showPlayer: true,
  showViews: true,
  showJoinDate: true,
  showBadges: true,
  discordPresence: true,
  hiddenBadges: [],
};

export const COLOR_PRESETS: { id: string; accent: string; text: string; cardColor: string; pageColor: string }[] = [
  { id: "crimson", accent: "#ff2340", text: "#f3eceb", cardColor: "#120406", pageColor: "#000000" },
  { id: "oxblood", accent: "#b3121f", text: "#e9d8d6", cardColor: "#1a0204", pageColor: "#070001" },
  { id: "ash", accent: "#d9d4d2", text: "#ffffff", cardColor: "#0c0c0c", pageColor: "#000000" },
  { id: "ice", accent: "#7cc7ff", text: "#eef7ff", cardColor: "#06101a", pageColor: "#01050a" },
  { id: "toxic", accent: "#a6ff3b", text: "#f2ffe6", cardColor: "#081003", pageColor: "#020500" },
  { id: "sakura", accent: "#ff8fc2", text: "#fff0f6", cardColor: "#16070e", pageColor: "#050103" },
  { id: "gold", accent: "#f5b942", text: "#fff6e3", cardColor: "#140d02", pageColor: "#040200" },
  { id: "violet", accent: "#a77bff", text: "#f3eeff", cardColor: "#0d0618", pageColor: "#030107" },
];

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = typeof n === "number" && Number.isFinite(n) ? n : fallback;
  return Math.min(max, Math.max(min, Math.round(v)));
};
const str = (v: unknown, max: number, fallback: string) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, (c) => (c === "\n" ? c : "")).slice(0, max) : fallback;
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const pick = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;
const color = (v: unknown, fallback: string) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : fallback);

/** Only files uploaded to this project's Vercel Blob store may be used as assets. */
export function isAllowedAssetUrl(v: unknown): v is string {
  if (typeof v !== "string") return false;
  try {
    const u = new URL(v);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}
const asset = (v: unknown, fallback: string | null) => (v === null ? null : isAllowedAssetUrl(v) ? v : fallback);

/** Merge stored/partial settings with defaults, validating every field. */
export function resolveSettings(raw: Partial<BioSettings> | null | undefined, base: BioSettings = DEFAULT_SETTINGS): BioSettings {
  const r = (raw ?? {}) as Record<string, unknown>;
  const d = base;
  const backgroundUrl = asset(r.backgroundUrl, d.backgroundUrl);
  return {
    displayName: str(r.displayName, 32, d.displayName).replace(/\n/g, ""),
    description: str(r.description, 240, d.description),
    location: str(r.location, 40, d.location).replace(/\n/g, ""),
    typewriterDescription: bool(r.typewriterDescription, d.typewriterDescription),

    avatarUrl: asset(r.avatarUrl, d.avatarUrl),
    backgroundUrl,
    backgroundType: backgroundUrl ? pick(r.backgroundType, ["image", "video"] as const, d.backgroundType ?? "image") : null,
    audioUrl: asset(r.audioUrl, d.audioUrl),
    audioTitle: str(r.audioTitle, 60, d.audioTitle).replace(/\n/g, ""),
    cursorUrl: asset(r.cursorUrl, d.cursorUrl),

    bgEffect: pick(r.bgEffect, BG_EFFECTS, d.bgEffect),
    bgDim: clamp(r.bgDim, 0, 90, d.bgDim),
    bgBlur: clamp(r.bgBlur, 0, 20, d.bgBlur),
    nameEffect: pick(r.nameEffect, NAME_EFFECTS, d.nameEffect),

    accent: color(r.accent, d.accent),
    text: color(r.text, d.text),
    cardColor: color(r.cardColor, d.cardColor),
    cardOpacity: clamp(r.cardOpacity, 0, 100, d.cardOpacity),
    pageColor: color(r.pageColor, d.pageColor),

    layout: pick(r.layout, LAYOUTS, d.layout),
    align: pick(r.align, ALIGNS, d.align),
    font: pick(r.font, FONTS, d.font),
    cardRadius: clamp(r.cardRadius, 0, 40, d.cardRadius),
    cardBlur: clamp(r.cardBlur, 0, 30, d.cardBlur),
    tilt: bool(r.tilt, d.tilt),
    glowBorder: bool(r.glowBorder, d.glowBorder),

    enterScreen: bool(r.enterScreen, d.enterScreen),
    enterText: str(r.enterText, 40, d.enterText).replace(/\n/g, ""),
    volume: clamp(r.volume, 0, 100, d.volume),
    showPlayer: bool(r.showPlayer, d.showPlayer),
    showViews: bool(r.showViews, d.showViews),
    showJoinDate: bool(r.showJoinDate, d.showJoinDate),
    showBadges: bool(r.showBadges, d.showBadges),
    discordPresence: bool(r.discordPresence, d.discordPresence),
    hiddenBadges: Array.isArray(r.hiddenBadges)
      ? r.hiddenBadges.filter((x): x is string => typeof x === "string").slice(0, 30)
      : d.hiddenBadges,
  };
}

export function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}
