export const SLUG_MAX = 10;
export const SLUG_RE = /^[a-z0-9_.-]{1,10}$/;

export const RESERVED_SLUGS = new Set([
  "panel", "api", "login", "logout", "auth", "admin", "dashboard", "settings", "account", "help",
  "support", "about", "terms", "privacy", "tos", "faq", "docs", "blog", "news", "status", "static",
  "assets", "public", "_next", "fedline", "discord", "favicon.ico", "robots.txt", "sitemap.xml",
  "home", "index", "www", "regulamin", "changelog", "pomoc", "kontakt", "domeny", "e", "ekipa", "ekipy", "mail", "root", "staff", "null", "undefined",
]);

export type SlugCheck = { ok: true } | { ok: false; reason: "invalid" | "reserved" | "taken" | "empty" };

export function normalizeSlug(s: string) {
  return s.trim().toLowerCase();
}

export function validateSlugFormat(s: string): SlugCheck {
  if (!s) return { ok: false, reason: "empty" };
  if (!SLUG_RE.test(s) || /^[.-]|[.-]$/.test(s) || s.includes("..")) return { ok: false, reason: "invalid" };
  if (RESERVED_SLUGS.has(s)) return { ok: false, reason: "reserved" };
  return { ok: true };
}
