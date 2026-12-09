import en, { type Dict } from "./en";
import pl from "./pl";
import uk from "./uk";

export const LOCALES = ["pl", "en", "uk"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "pl";
export const LOCALE_COOKIE = "fl_lang";

export const dictionaries: Record<Locale, Dict> = { pl, en, uk };
export const localeLabels: Record<Locale, string> = { pl: "PL", en: "EN", uk: "UA" };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

export function fmt(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export type { Dict };
