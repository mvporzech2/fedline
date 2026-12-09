import { BRAND_ICONS } from "./brand-icons";

/** Link platforms for Panel → Linki. Shared by the panel, the bio page and validation. */

export type PlatformCat = "social" | "music" | "gaming" | "support" | "creative" | "other";

type Def = {
  name: string;
  cat: PlatformCat;
  /** accepted domains when a full link is pasted (empty = any https site) */
  hosts: string[];
  /** profile address built from a username; {u} = username */
  user?: string;
  /** shown before the input, e.g. "tiktok.com/@" */
  prefix?: string;
  /** the account has no public page: clicking copies the name instead */
  copy?: boolean;
  /** allowed characters for usernames (default: letters, digits . _ -) */
  userRe?: RegExp;
};

const U = /^[A-Za-z0-9._-]{1,64}$/;

const DEFS: Record<string, Def> = {
  // social
  discord: { name: "Discord", cat: "social", hosts: ["discord.gg", "discord.com", "discordapp.com"], copy: true, userRe: /^[A-Za-z0-9._]{2,32}$/ },
  tiktok: { name: "TikTok", cat: "social", hosts: ["tiktok.com"], user: "https://www.tiktok.com/@{u}", prefix: "tiktok.com/@" },
  instagram: { name: "Instagram", cat: "social", hosts: ["instagram.com"], user: "https://instagram.com/{u}", prefix: "instagram.com/" },
  youtube: { name: "YouTube", cat: "social", hosts: ["youtube.com", "youtu.be"], user: "https://youtube.com/@{u}", prefix: "youtube.com/@" },
  x: { name: "X", cat: "social", hosts: ["x.com", "twitter.com"], user: "https://x.com/{u}", prefix: "x.com/" },
  twitch: { name: "Twitch", cat: "social", hosts: ["twitch.tv"], user: "https://twitch.tv/{u}", prefix: "twitch.tv/" },
  kick: { name: "Kick", cat: "social", hosts: ["kick.com"], user: "https://kick.com/{u}", prefix: "kick.com/" },
  facebook: { name: "Facebook", cat: "social", hosts: ["facebook.com", "fb.com"], user: "https://facebook.com/{u}", prefix: "facebook.com/" },
  snapchat: { name: "Snapchat", cat: "social", hosts: ["snapchat.com"], user: "https://snapchat.com/add/{u}", prefix: "snapchat.com/add/" },
  threads: { name: "Threads", cat: "social", hosts: ["threads.net", "threads.com"], user: "https://www.threads.net/@{u}", prefix: "threads.net/@" },
  bluesky: { name: "Bluesky", cat: "social", hosts: ["bsky.app"], user: "https://bsky.app/profile/{u}", prefix: "bsky.app/profile/" },
  reddit: { name: "Reddit", cat: "social", hosts: ["reddit.com"], user: "https://reddit.com/u/{u}", prefix: "reddit.com/u/" },
  telegram: { name: "Telegram", cat: "social", hosts: ["t.me", "telegram.me"], user: "https://t.me/{u}", prefix: "t.me/" },
  whatsapp: { name: "WhatsApp", cat: "social", hosts: ["wa.me", "whatsapp.com"], user: "https://wa.me/{u}", prefix: "wa.me/", userRe: /^\d{6,15}$/ },
  pinterest: { name: "Pinterest", cat: "social", hosts: ["pinterest.com", "pin.it"], user: "https://pinterest.com/{u}", prefix: "pinterest.com/" },
  tumblr: { name: "Tumblr", cat: "social", hosts: ["tumblr.com"], user: "https://www.tumblr.com/{u}", prefix: "tumblr.com/" },
  vk: { name: "VK", cat: "social", hosts: ["vk.com"], user: "https://vk.com/{u}", prefix: "vk.com/" },
  mastodon: { name: "Mastodon", cat: "social", hosts: [] },
  // music
  spotify: { name: "Spotify", cat: "music", hosts: ["spotify.com", "spotify.link"], user: "https://open.spotify.com/user/{u}", prefix: "open.spotify.com/user/" },
  soundcloud: { name: "SoundCloud", cat: "music", hosts: ["soundcloud.com", "on.soundcloud.com"], user: "https://soundcloud.com/{u}", prefix: "soundcloud.com/" },
  applemusic: { name: "Apple Music", cat: "music", hosts: ["music.apple.com"] },
  youtubemusic: { name: "YouTube Music", cat: "music", hosts: ["music.youtube.com"] },
  deezer: { name: "Deezer", cat: "music", hosts: ["deezer.com", "deezer.page.link", "link.deezer.com"] },
  tidal: { name: "TIDAL", cat: "music", hosts: ["tidal.com"] },
  lastfm: { name: "Last.fm", cat: "music", hosts: ["last.fm"], user: "https://www.last.fm/user/{u}", prefix: "last.fm/user/" },
  bandcamp: { name: "Bandcamp", cat: "music", hosts: ["bandcamp.com"], user: "https://{u}.bandcamp.com", prefix: ".bandcamp.com", userRe: /^[A-Za-z0-9-]{1,63}$/ },
  // gaming
  steam: { name: "Steam", cat: "gaming", hosts: ["steamcommunity.com", "s.team"], user: "https://steamcommunity.com/id/{u}", prefix: "steamcommunity.com/id/" },
  roblox: { name: "Roblox", cat: "gaming", hosts: ["roblox.com"], user: "https://www.roblox.com/users/profile?username={u}", prefix: "roblox.com/" },
  epicgames: { name: "Epic Games", cat: "gaming", hosts: [], copy: true, userRe: /^.{3,32}$/ },
  playstation: { name: "PlayStation", cat: "gaming", hosts: [], copy: true, userRe: /^[A-Za-z0-9_-]{3,16}$/ },
  battlenet: { name: "Battle.net", cat: "gaming", hosts: [], copy: true, userRe: /^[^\s#]{2,32}#\d{3,6}$/ },
  riotgames: { name: "Riot Games", cat: "gaming", hosts: [], copy: true, userRe: /^.{3,16}#[A-Za-z0-9]{2,5}$/ },
  faceit: { name: "FACEIT", cat: "gaming", hosts: ["faceit.com"], user: "https://www.faceit.com/en/players/{u}", prefix: "faceit.com/players/" },
  namemc: { name: "NameMC", cat: "gaming", hosts: ["namemc.com"], user: "https://namemc.com/profile/{u}", prefix: "namemc.com/profile/" },
  osu: { name: "osu!", cat: "gaming", hosts: ["osu.ppy.sh"], user: "https://osu.ppy.sh/users/{u}", prefix: "osu.ppy.sh/users/" },
  itchio: { name: "itch.io", cat: "gaming", hosts: ["itch.io"], user: "https://{u}.itch.io", prefix: ".itch.io", userRe: /^[A-Za-z0-9-]{1,63}$/ },
  // support
  patreon: { name: "Patreon", cat: "support", hosts: ["patreon.com"], user: "https://patreon.com/{u}", prefix: "patreon.com/" },
  kofi: { name: "Ko-fi", cat: "support", hosts: ["ko-fi.com"], user: "https://ko-fi.com/{u}", prefix: "ko-fi.com/" },
  buymeacoffee: { name: "Buy Me a Coffee", cat: "support", hosts: ["buymeacoffee.com"], user: "https://buymeacoffee.com/{u}", prefix: "buymeacoffee.com/" },
  paypal: { name: "PayPal", cat: "support", hosts: ["paypal.me", "paypal.com"], user: "https://paypal.me/{u}", prefix: "paypal.me/" },
  // creative
  github: { name: "GitHub", cat: "creative", hosts: ["github.com"], user: "https://github.com/{u}", prefix: "github.com/" },
  gitlab: { name: "GitLab", cat: "creative", hosts: ["gitlab.com"], user: "https://gitlab.com/{u}", prefix: "gitlab.com/" },
  behance: { name: "Behance", cat: "creative", hosts: ["behance.net"], user: "https://behance.net/{u}", prefix: "behance.net/" },
  dribbble: { name: "Dribbble", cat: "creative", hosts: ["dribbble.com"], user: "https://dribbble.com/{u}", prefix: "dribbble.com/" },
  artstation: { name: "ArtStation", cat: "creative", hosts: ["artstation.com"], user: "https://artstation.com/{u}", prefix: "artstation.com/" },
  deviantart: { name: "DeviantArt", cat: "creative", hosts: ["deviantart.com"], user: "https://deviantart.com/{u}", prefix: "deviantart.com/" },
  letterboxd: { name: "Letterboxd", cat: "creative", hosts: ["letterboxd.com", "boxd.it"], user: "https://letterboxd.com/{u}", prefix: "letterboxd.com/" },
  myanimelist: { name: "MyAnimeList", cat: "creative", hosts: ["myanimelist.net"], user: "https://myanimelist.net/profile/{u}", prefix: "myanimelist.net/profile/" },
  anilist: { name: "AniList", cat: "creative", hosts: ["anilist.co"], user: "https://anilist.co/user/{u}", prefix: "anilist.co/user/" },
  medium: { name: "Medium", cat: "creative", hosts: ["medium.com"], user: "https://medium.com/@{u}", prefix: "medium.com/@" },
  substack: { name: "Substack", cat: "creative", hosts: ["substack.com"], user: "https://{u}.substack.com", prefix: ".substack.com", userRe: /^[A-Za-z0-9-]{1,63}$/ },
  // other (own pictograms)
  email: { name: "E-mail", cat: "other", hosts: [] },
  website: { name: "Website", cat: "other", hosts: [] },
};

/** Our own pictograms for generic links. */
const GENERIC: Record<string, { path: string; hex: string }> = {
  email: { hex: "#e8e4e3", path: "M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2.4V17h16V7.4l-8 5.3-8-5.3ZM5.6 7 12 11.2 18.4 7H5.6Z" },
  website: { hex: "#e8e4e3", path: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm6.9 6h-3a15.7 15.7 0 0 0-1.4-3.6A8 8 0 0 1 18.9 8ZM12 4c.8 1.2 1.5 2.5 1.9 4h-3.8c.4-1.5 1.1-2.8 1.9-4ZM4.3 14a8.2 8.2 0 0 1 0-4h3.4a16.5 16.5 0 0 0 0 4H4.3Zm.8 2h3a15.7 15.7 0 0 0 1.4 3.6A8 8 0 0 1 5.1 16Zm3-8h-3a8 8 0 0 1 4.4-3.6C8.9 5.5 8.4 6.7 8.1 8ZM12 20c-.8-1.2-1.5-2.5-1.9-4h3.8c-.4 1.5-1.1 2.8-1.9 4Zm2.3-6H9.7a14.7 14.7 0 0 1 0-4h4.6a14.7 14.7 0 0 1 0 4Zm.2 5.6c.6-1.1 1.1-2.3 1.4-3.6h3a8 8 0 0 1-4.4 3.6Zm1.8-5.6a16.5 16.5 0 0 0 0-4h3.4a8.2 8.2 0 0 1 0 4h-3.4Z" },
};

export type Platform = Def & { id: string; icon: { path: string; hex: string } };

export const PLATFORMS: Platform[] = Object.entries(DEFS).map(([id, d]) => ({ ...d, id, icon: BRAND_ICONS[id] ?? GENERIC[id] }));
export const PLATFORM_MAP: Record<string, Platform> = Object.fromEntries(PLATFORMS.map((p) => [p.id, p]));
export const PLATFORM_CATS: PlatformCat[] = ["social", "music", "gaming", "support", "creative", "other"];

export type LinkEntry = {
  id: string;
  platform: string;
  /** what the user typed (cleaned) */
  value: string;
  /** where the icon leads; empty = clicking copies `value` */
  url: string;
};

export const MAX_LINKS = 20;
export const LINK_POSITIONS = ["card", "left", "right", "top"] as const;
export type LinkPosition = (typeof LINK_POSITIONS)[number];
export const LINK_COLORS = ["brand", "accent", "mono"] as const;
export type LinkColor = (typeof LINK_COLORS)[number];

const EMAIL = /^[^\s@<>"]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;

function hostOk(host: string, hosts: string[]) {
  const h = host.toLowerCase().replace(/^www\./, "");
  return hosts.some((d) => h === d || h.endsWith(`.${d}`));
}

/** Turns what the user typed into a safe link. Returns null when it doesn't fit the platform. */
export function normalizeLink(platformId: string, raw: string): { value: string; url: string } | null {
  const p = PLATFORM_MAP[platformId];
  if (!p || typeof raw !== "string") return null;
  const v = raw.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 300);
  if (!v) return null;

  if (platformId === "email") {
    const e = v.replace(/^mailto:/i, "");
    return EMAIL.test(e) ? { value: e, url: `mailto:${e}` } : null;
  }

  if (platformId === "mastodon") {
    const m = v.match(/^@?([A-Za-z0-9_]{1,30})@([A-Za-z0-9.-]+\.[A-Za-z]{2,})$/);
    if (m) return { value: `@${m[1]}@${m[2]}`, url: `https://${m[2]}/@${m[1]}` };
  }

  // a pasted link
  const hostGuess = v.replace(/^https?:\/\//i, "").split(/[/?#]/)[0];
  const looksLikeUrl = /^https?:\/\//i.test(v) || (v.includes("/") && !p.copy) || (p.hosts.length > 0 && hostOk(hostGuess, p.hosts));
  if (looksLikeUrl || (p.hosts.length === 0 && !p.copy && !p.user && platformId !== "email")) {
    try {
      const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
      if (u.protocol !== "https:" && u.protocol !== "http:") return null;
      if (u.username || u.password) return null;
      if (p.hosts.length && !hostOk(u.hostname, p.hosts)) return null;
      if (!/\./.test(u.hostname)) return null;
      u.protocol = "https:";
      return { value: u.toString().replace(/^https:\/\//, "").replace(/\/$/, ""), url: u.toString() };
    } catch {
      return null;
    }
  }

  // a username
  const name = v.replace(/^@/, "");
  if (platformId === "discord") {
    if (/^\d{17,20}$/.test(name)) return { value: name, url: `https://discord.com/users/${name}` };
    return p.userRe!.test(name) ? { value: name.toLowerCase(), url: "" } : null;
  }
  if (platformId === "steam" && /^\d{17}$/.test(name)) return { value: name, url: `https://steamcommunity.com/profiles/${name}` };
  if (platformId === "whatsapp") {
    const digits = name.replace(/[\s()+-]/g, "");
    return /^\d{6,15}$/.test(digits) ? { value: `+${digits}`, url: `https://wa.me/${digits}` } : null;
  }
  const re = p.userRe ?? U;
  if (!re.test(name)) return null;
  if (p.copy) return { value: name, url: "" };
  if (!p.user) return null;
  return { value: name, url: p.user.replace("{u}", encodeURIComponent(name)) };
}

/** Short text for tooltips: the username, or the site for plain links. */
export function linkLabel(e: LinkEntry) {
  const p = PLATFORM_MAP[e.platform];
  if (!p) return e.value;
  if (e.platform === "website") {
    try {
      return new URL(e.url).hostname.replace(/^www\./, "");
    } catch {
      return e.value;
    }
  }
  if (!p.user && !p.copy && e.platform !== "email" && e.platform !== "mastodon") return p.name;
  if (e.value.includes("/")) {
    // pasted link: a single path part is the username (tiktok.com/@nyx), anything longer isn't
    const parts = e.value.split(/[?#]/)[0].split("/").slice(1).filter(Boolean);
    return parts.length === 1 && e.platform !== "discord" ? parts[0].replace(/^@/, "") : p.name;
  }
  return e.value;
}

/** Tooltip text: "TikTok: nyx" or just "Apple Music". */
export function linkTip(e: LinkEntry) {
  const p = PLATFORM_MAP[e.platform];
  const label = linkLabel(e);
  return !p || label === p.name ? label : `${p.name}: ${label}`;
}

export function sanitizeLinks(v: unknown): LinkEntry[] {
  if (!Array.isArray(v)) return [];
  const out: LinkEntry[] = [];
  for (const raw of v) {
    if (typeof raw !== "object" || raw === null) continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.platform !== "string" || typeof r.value !== "string") continue;
    const n = normalizeLink(r.platform, r.value);
    if (!n) continue;
    out.push({
      id: typeof r.id === "string" && /^[a-z0-9]{4,12}$/.test(r.id) ? r.id : Math.random().toString(36).slice(2, 10),
      platform: r.platform,
      value: n.value,
      url: n.url,
    });
    if (out.length >= MAX_LINKS) break;
  }
  return out;
}

/** Brand color that stays visible on a dark page (black logos become white). */
export function visibleHex(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.22 ? "#f3eceb" : hex;
}
