import { sanitizeGames, type GameEntry } from "./games";
import { LINK_COLORS, LINK_POSITIONS, sanitizeLinks, type LinkColor, type LinkEntry, type LinkPosition } from "./platforms";

export const BG_EFFECTS = ["none", "embers", "particles", "snow", "rain", "stars", "matrix"] as const;
export const NAME_EFFECTS = ["none", "glow", "glitch", "rainbow", "shine", "typewriter", "sparkle"] as const;
export const LAYOUTS = ["card", "minimal", "split", "stack"] as const;
export const FONTS = ["onest", "unbounded", "mono", "serif"] as const;
export const NAME_FONTS = ["inherit", "onest", "unbounded", "mono", "serif", "russo", "pixel", "script", "glitch"] as const;
export const ALIGNS = ["center", "left"] as const;
export const PLAY_MODES = ["order", "shuffle"] as const;
export const TAB_ANIMATIONS = ["none", "scroll", "type", "blink"] as const;
// premium
export const AVATAR_SHAPES = ["circle", "rounded", "square"] as const;
export const AVATAR_FRAMES = ["none", "ring", "spin", "pulse", "orbit", "sparks"] as const;
export const CURSOR_TRAILS = ["none", "trail", "glow", "dots"] as const;
export const CLICK_EFFECTS = ["none", "sparks", "ripple"] as const;
export const ENTRY_ANIMATIONS = ["fade", "zoom", "slide", "flip", "glitch"] as const;

export type BgEffect = (typeof BG_EFFECTS)[number];
export type NameEffect = (typeof NAME_EFFECTS)[number];
export type Layout = (typeof LAYOUTS)[number];
export type FontChoice = (typeof FONTS)[number];
export type NameFont = (typeof NAME_FONTS)[number];
export type Align = (typeof ALIGNS)[number];
export type PlayMode = (typeof PLAY_MODES)[number];
export type TabAnimation = (typeof TAB_ANIMATIONS)[number];
export type AvatarShape = (typeof AVATAR_SHAPES)[number];
export type AvatarFrame = (typeof AVATAR_FRAMES)[number];
export type CursorTrail = (typeof CURSOR_TRAILS)[number];
export type ClickEffect = (typeof CLICK_EFFECTS)[number];
export type EntryAnimation = (typeof ENTRY_ANIMATIONS)[number];

export type Track = { url: string; title: string; coverUrl: string | null; /** kept in the playlist but not played on the page */ hidden?: boolean };
export type AboutItem = { id: string; label: string; text: string };
export const MAX_ABOUT = 8;
export const ABOUT_LIMITS = { title: 40, label: 40, text: 400 };

export const MAX_TRACKS = 5;
export const MAX_QUOTES = 5;

export type BioSettings = {
  displayName: string;
  description: string;
  location: string;
  typewriterDescription: boolean;

  avatarUrl: string | null;
  backgroundUrl: string | null;
  backgroundType: "image" | "video" | null;
  bannerUrl: string | null;
  discordBanner: boolean;
  cursorUrl: string | null;

  // music
  tracks: Track[];
  playMode: PlayMode;
  audioReactive: boolean;
  visualizer: boolean;

  bgEffect: BgEffect;
  bgDim: number; // 0-90 %
  bgBlur: number; // 0-20 px
  nameEffect: NameEffect;
  nameGradient: boolean;
  nameColors: string[]; // 2-3 hex colors
  nameFont: NameFont;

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
  nowPlaying: boolean; // small "now playing" corner widget on the profile screen
  showViews: boolean;
  showJoinDate: boolean;
  showBadges: boolean;
  discordPresence: boolean;
  hiddenBadges: string[];

  tabTitle: string;
  tabAnimation: TabAnimation;
  tabAvatar: boolean;

  // crew & gaming
  showCrew: boolean;
  games: GameEntry[];

  // second screen: "about me"
  aboutTitle: string;
  aboutItems: AboutItem[];
  aboutClock: boolean;

  // links
  links: LinkEntry[];
  linksPosition: LinkPosition;
  linksColor: LinkColor;
  linksOpacity: number; // 20-100 %

  // ---- premium ----
  avatarShape: AvatarShape;
  avatarFrame: AvatarFrame;
  cursorTrail: CursorTrail;
  clickEffect: ClickEffect;
  entryAnimation: EntryAnimation;
  parallax: boolean;
  inviteCode: string;
  showClock: boolean;
  widgetBorder: WidgetBorder;
  widgetBorderColor: string; // "" = accent colour
  widgetBorderWidth: number; // 1-4 px
  widgetRadius: number; // -1 = follow the card, else 0-32 px
  timezone: string;
  countdownLabel: string;
  countdownDate: string; // YYYY-MM-DDTHH:mm or ""
  quotes: string[];
};

export const WIDGET_BORDERS = ["subtle", "none", "solid", "glow", "gradient", "dashed"] as const;
export type WidgetBorder = (typeof WIDGET_BORDERS)[number];

export const DEFAULT_SETTINGS: BioSettings = {
  displayName: "",
  description: "",
  location: "",
  typewriterDescription: false,

  avatarUrl: null,
  backgroundUrl: null,
  backgroundType: null,
  bannerUrl: null,
  discordBanner: false,
  cursorUrl: null,

  tracks: [],
  playMode: "order",
  audioReactive: true,
  visualizer: false,

  bgEffect: "embers",
  bgDim: 35,
  bgBlur: 0,
  nameEffect: "glow",
  nameGradient: false,
  nameColors: ["#ff2340", "#ff9a3d"],
  nameFont: "inherit",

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
  nowPlaying: true,
  showViews: true,
  showJoinDate: true,
  showBadges: true,
  discordPresence: true,
  hiddenBadges: [],

  tabTitle: "",
  tabAnimation: "none",
  tabAvatar: true,

  showCrew: true,
  games: [],

  aboutTitle: "",
  aboutItems: [],
  aboutClock: false,

  links: [],
  linksPosition: "card",
  linksColor: "brand",
  linksOpacity: 100,

  avatarShape: "circle",
  avatarFrame: "none",
  cursorTrail: "none",
  clickEffect: "none",
  entryAnimation: "fade",
  parallax: false,
  inviteCode: "",
  showClock: false,
  widgetBorder: "subtle",
  widgetBorderColor: "",
  widgetBorderWidth: 1,
  widgetRadius: -1,
  timezone: "Europe/Warsaw",
  countdownLabel: "",
  countdownDate: "",
  quotes: [],
};

/** Settings that only take effect on the public page with Premium. */
export const PREMIUM_KEYS = [
  "avatarShape",
  "avatarFrame",
  "cursorTrail",
  "clickEffect",
  "entryAnimation",
  "parallax",
  "inviteCode",
  "showClock",
  "widgetBorder",
  "widgetBorderColor",
  "widgetBorderWidth",
  "widgetRadius",
  "countdownDate",
  "quotes",
] as const satisfies readonly (keyof BioSettings)[];

export function usesPremium(s: BioSettings) {
  return PREMIUM_KEYS.some((k) => JSON.stringify(s[k]) !== JSON.stringify(DEFAULT_SETTINGS[k]));
}

/** Strip premium-only options for accounts without Premium. */
export function applyPremium(s: BioSettings, premium: boolean): BioSettings {
  if (premium) return s;
  const out = { ...s } as Record<string, unknown>;
  for (const k of PREMIUM_KEYS) out[k] = DEFAULT_SETTINGS[k];
  return out as BioSettings;
}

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

/** Full looks applied with one click (no files, no texts). */
export const THEMES: { id: string; preview: [string, string]; settings: Partial<BioSettings> }[] = [
  {
    id: "blood",
    preview: ["#ff2340", "#120406"],
    settings: { accent: "#ff2340", text: "#f3eceb", cardColor: "#120406", pageColor: "#000000", cardOpacity: 55, bgEffect: "embers", nameEffect: "glow", nameGradient: false, layout: "card", font: "onest", nameFont: "inherit", cardRadius: 18, cardBlur: 14, glowBorder: true, tilt: true },
  },
  {
    id: "neon",
    preview: ["#2bf0ff", "#ff2bd6"],
    settings: { accent: "#2bf0ff", text: "#effeff", cardColor: "#05040f", pageColor: "#020108", cardOpacity: 70, bgEffect: "particles", nameEffect: "glow", nameGradient: true, nameColors: ["#2bf0ff", "#ff2bd6"], layout: "card", font: "unbounded", nameFont: "unbounded", cardRadius: 8, cardBlur: 10, glowBorder: true, tilt: true },
  },
  {
    id: "minimal",
    preview: ["#ffffff", "#000000"],
    settings: { accent: "#ffffff", text: "#ffffff", cardColor: "#000000", pageColor: "#000000", cardOpacity: 0, bgEffect: "none", nameEffect: "none", nameGradient: false, layout: "minimal", font: "onest", nameFont: "inherit", cardRadius: 0, cardBlur: 0, glowBorder: false, tilt: false },
  },
  {
    id: "vaporwave",
    preview: ["#ff71ce", "#01cdfe"],
    settings: { accent: "#ff71ce", text: "#fff5fd", cardColor: "#1a0b2e", pageColor: "#0d0221", cardOpacity: 60, bgEffect: "stars", nameEffect: "shine", nameGradient: true, nameColors: ["#ff71ce", "#b967ff", "#01cdfe"], layout: "stack", font: "onest", nameFont: "script", cardRadius: 28, cardBlur: 18, glowBorder: true, tilt: true },
  },
  {
    id: "frost",
    preview: ["#7cc7ff", "#eef7ff"],
    settings: { accent: "#7cc7ff", text: "#eef7ff", cardColor: "#06101a", pageColor: "#01050a", cardOpacity: 45, bgEffect: "snow", nameEffect: "none", nameGradient: true, nameColors: ["#ffffff", "#7cc7ff"], layout: "split", font: "onest", nameFont: "russo", cardRadius: 22, cardBlur: 24, glowBorder: false, tilt: true },
  },
  {
    id: "hacker",
    preview: ["#3dff6e", "#000000"],
    settings: { accent: "#3dff6e", text: "#d7ffe0", cardColor: "#000000", pageColor: "#000000", cardOpacity: 75, bgEffect: "matrix", nameEffect: "glitch", nameGradient: false, layout: "card", font: "mono", nameFont: "mono", cardRadius: 2, cardBlur: 4, glowBorder: true, tilt: false },
  },
  {
    id: "arcade",
    preview: ["#ffd23f", "#ff2340"],
    settings: { accent: "#ffd23f", text: "#fff8e1", cardColor: "#14070a", pageColor: "#050103", cardOpacity: 65, bgEffect: "stars", nameEffect: "none", nameGradient: true, nameColors: ["#ffd23f", "#ff2340"], layout: "card", font: "mono", nameFont: "pixel", cardRadius: 0, cardBlur: 6, glowBorder: true, tilt: true },
  },
];

/** Keys included when a look is exported/imported (no files, no personal texts). */
export const THEME_KEYS = [
  "bgEffect", "bgDim", "bgBlur", "nameEffect", "nameGradient", "nameColors", "nameFont",
  "accent", "text", "cardColor", "cardOpacity", "pageColor", "layout", "align", "font",
  "cardRadius", "cardBlur", "tilt", "glowBorder", "audioReactive", "visualizer",
  "avatarShape", "avatarFrame", "cursorTrail", "clickEffect", "entryAnimation", "parallax",
  "linksPosition", "linksColor", "linksOpacity",
] as const satisfies readonly (keyof BioSettings)[];

const THEME_PREFIX = "FLT1.";

export function exportTheme(s: BioSettings) {
  const picked: Record<string, unknown> = {};
  for (const k of THEME_KEYS) picked[k] = s[k];
  return THEME_PREFIX + btoa(JSON.stringify(picked)).replace(/=+$/, "");
}

export function importTheme(code: string, current: BioSettings): BioSettings | null {
  const c = code.trim();
  if (!c.startsWith(THEME_PREFIX)) return null;
  try {
    const raw = JSON.parse(atob(c.slice(THEME_PREFIX.length))) as Record<string, unknown>;
    const picked: Record<string, unknown> = {};
    for (const k of THEME_KEYS) if (k in raw) picked[k] = raw[k];
    return resolveSettings(picked as Partial<BioSettings>, current);
  } catch {
    return null;
  }
}

const HEX = /^#[0-9a-f]{6}$/i;
const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = typeof n === "number" && Number.isFinite(n) ? n : fallback;
  return Math.min(max, Math.max(min, Math.round(v)));
};
const str = (v: unknown, max: number, fallback: string) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, (c) => (c === "\n" ? c : "")).slice(0, max) : fallback;
const line = (v: unknown, max: number, fallback: string) => str(v, max, fallback).replace(/\n/g, "");
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
const pick = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;
const color = (v: unknown, fallback: string) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : fallback);

/** Only files uploaded to this project's Vercel Blob store may be used as assets. */
/** Public address of our file bucket (Cloudflare R2 etc.), without a trailing slash. Set at build time. */
export const FILES_URL = (process.env.NEXT_PUBLIC_FILES_URL ?? "").trim().replace(/\/+$/, "");

export function isAllowedAssetUrl(v: unknown): v is string {
  if (typeof v !== "string" || v.length > 600) return false;
  try {
    const u = new URL(v);
    // plain http only when the bucket itself is local (development)
    if (u.protocol !== "https:" && !(u.protocol === "http:" && FILES_URL.startsWith("http://"))) return false;
    if (u.hostname.endsWith(".public.blob.vercel-storage.com")) return true; // files uploaded before the move to R2
    return !!FILES_URL && v.startsWith(`${FILES_URL}/`) && !u.pathname.includes("..");
  } catch {
    return false;
  }
}
const asset = (v: unknown, fallback: string | null) => (v === null ? null : isAllowedAssetUrl(v) ? v : fallback);

/** Accepts "abc123", "discord.gg/abc123" or "https://discord.com/invite/abc123". */
export function parseInviteCode(v: unknown): string {
  if (typeof v !== "string") return "";
  const m = v.trim().match(/(?:discord(?:app)?\.(?:gg|com\/invite)\/)?([a-zA-Z0-9-]{2,32})\/?$/);
  return m ? m[1] : "";
}

function validTimezone(v: unknown, fallback: string) {
  if (typeof v !== "string" || v.length > 60) return fallback;
  try {
    new Intl.DateTimeFormat("en", { timeZone: v });
    return v;
  } catch {
    return fallback;
  }
}

function tracks(v: unknown, fallback: Track[]): Track[] {
  if (!Array.isArray(v)) return fallback;
  return v
    .filter((t): t is Record<string, unknown> => typeof t === "object" && t !== null && isAllowedAssetUrl((t as Track).url))
    .slice(0, MAX_TRACKS)
    .map((t) => ({ url: t.url as string, title: line(t.title, 60, ""), coverUrl: asset(t.coverUrl ?? null, null), ...(t.hidden === true ? { hidden: true } : {}) }));
}

/** Merge stored/partial settings with a base (defaults or current), validating every field. */
export function resolveSettings(raw: Partial<BioSettings> | null | undefined, base: BioSettings = DEFAULT_SETTINGS): BioSettings {
  const r = { ...(raw ?? {}) } as Record<string, unknown>;
  const d = base;

  // legacy single-song fields → playlist
  if (r.tracks === undefined && isAllowedAssetUrl(r.audioUrl)) {
    r.tracks = [{ url: r.audioUrl, title: typeof r.audioTitle === "string" ? r.audioTitle : "", coverUrl: null }];
  }

  const backgroundUrl = asset(r.backgroundUrl, d.backgroundUrl);
  const nameColors = Array.isArray(r.nameColors)
    ? r.nameColors.filter((c): c is string => typeof c === "string" && HEX.test(c)).slice(0, 3).map((c) => c.toLowerCase())
    : d.nameColors;

  return {
    displayName: line(r.displayName, 32, d.displayName),
    description: str(r.description, 240, d.description),
    location: line(r.location, 40, d.location),
    typewriterDescription: bool(r.typewriterDescription, d.typewriterDescription),

    avatarUrl: asset(r.avatarUrl, d.avatarUrl),
    backgroundUrl,
    backgroundType: backgroundUrl ? pick(r.backgroundType, ["image", "video"] as const, d.backgroundType ?? "image") : null,
    bannerUrl: asset(r.bannerUrl, d.bannerUrl),
    discordBanner: bool(r.discordBanner, d.discordBanner),
    cursorUrl: asset(r.cursorUrl, d.cursorUrl),

    tracks: tracks(r.tracks, d.tracks),
    playMode: pick(r.playMode, PLAY_MODES, d.playMode),
    audioReactive: bool(r.audioReactive, d.audioReactive),
    visualizer: bool(r.visualizer, d.visualizer),

    bgEffect: pick(r.bgEffect, BG_EFFECTS, d.bgEffect),
    bgDim: clamp(r.bgDim, 0, 90, d.bgDim),
    bgBlur: clamp(r.bgBlur, 0, 20, d.bgBlur),
    nameEffect: pick(r.nameEffect, NAME_EFFECTS, d.nameEffect),
    nameGradient: bool(r.nameGradient, d.nameGradient),
    nameColors: nameColors.length >= 2 ? nameColors : d.nameColors,
    nameFont: pick(r.nameFont, NAME_FONTS, d.nameFont),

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
    enterText: line(r.enterText, 40, d.enterText),
    volume: clamp(r.volume, 0, 100, d.volume),
    showPlayer: bool(r.showPlayer, d.showPlayer),
    nowPlaying: bool(r.nowPlaying, d.nowPlaying),
    showViews: bool(r.showViews, d.showViews),
    showJoinDate: bool(r.showJoinDate, d.showJoinDate),
    showBadges: bool(r.showBadges, d.showBadges),
    discordPresence: bool(r.discordPresence, d.discordPresence),
    hiddenBadges: Array.isArray(r.hiddenBadges)
      ? r.hiddenBadges.filter((x): x is string => typeof x === "string").slice(0, 30)
      : d.hiddenBadges,

    tabTitle: line(r.tabTitle, 50, d.tabTitle),
    tabAnimation: pick(r.tabAnimation, TAB_ANIMATIONS, d.tabAnimation),
    tabAvatar: bool(r.tabAvatar, d.tabAvatar),

    showCrew: bool(r.showCrew, d.showCrew),
    games: r.games === undefined ? d.games : sanitizeGames(r.games),

    aboutTitle: line(r.aboutTitle, ABOUT_LIMITS.title, d.aboutTitle),
    aboutItems: Array.isArray(r.aboutItems)
      ? r.aboutItems
          .filter((x): x is Record<string, unknown> => typeof x === "object" && x !== null)
          .map((x) => ({
            id: typeof x.id === "string" && /^[a-z0-9]{4,12}$/.test(x.id) ? x.id : Math.random().toString(36).slice(2, 10),
            label: line(x.label, ABOUT_LIMITS.label, ""),
            text: line(x.text, ABOUT_LIMITS.text, ""),
          }))
          .slice(0, MAX_ABOUT)
      : d.aboutItems,
    aboutClock: bool(r.aboutClock, d.aboutClock),

    links: r.links === undefined ? d.links : sanitizeLinks(r.links),
    linksPosition: pick(r.linksPosition, LINK_POSITIONS, d.linksPosition),
    linksColor: pick(r.linksColor, LINK_COLORS, d.linksColor),
    linksOpacity: clamp(r.linksOpacity, 20, 100, d.linksOpacity),

    avatarShape: pick(r.avatarShape, AVATAR_SHAPES, d.avatarShape),
    avatarFrame: pick(r.avatarFrame, AVATAR_FRAMES, d.avatarFrame),
    cursorTrail: pick(r.cursorTrail, CURSOR_TRAILS, d.cursorTrail),
    clickEffect: pick(r.clickEffect, CLICK_EFFECTS, d.clickEffect),
    entryAnimation: pick(r.entryAnimation, ENTRY_ANIMATIONS, d.entryAnimation),
    parallax: bool(r.parallax, d.parallax),
    inviteCode: r.inviteCode === undefined ? d.inviteCode : parseInviteCode(r.inviteCode),
    showClock: bool(r.showClock, d.showClock),
    widgetBorder: pick(r.widgetBorder, WIDGET_BORDERS, d.widgetBorder),
    widgetBorderColor: r.widgetBorderColor === "" ? "" : color(r.widgetBorderColor, d.widgetBorderColor),
    widgetBorderWidth: clamp(r.widgetBorderWidth, 1, 4, d.widgetBorderWidth),
    widgetRadius: clamp(r.widgetRadius, -1, 32, d.widgetRadius),
    timezone: validTimezone(r.timezone, d.timezone),
    countdownLabel: line(r.countdownLabel, 40, d.countdownLabel),
    countdownDate:
      typeof r.countdownDate === "string" && (r.countdownDate === "" || /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(r.countdownDate))
        ? r.countdownDate
        : d.countdownDate,
    quotes: Array.isArray(r.quotes)
      ? r.quotes.filter((q): q is string => typeof q === "string").map((q) => line(q, 120, "")).filter(Boolean).slice(0, MAX_QUOTES)
      : d.quotes,
  };
}

export function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}
