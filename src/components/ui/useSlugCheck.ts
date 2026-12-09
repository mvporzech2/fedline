"use client";
import { useEffect, useState } from "react";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";

export type SlugState = "idle" | "checking" | "available" | "taken" | "invalid" | "reserved" | "empty" | "same";

/** Debounced live availability check against the database. */
export function useSlugCheck(raw: string, current?: string) {
  const [state, setState] = useState<SlugState>("idle");
  useEffect(() => {
    const s = normalizeSlug(raw);
    if (!s) return setState("idle");
    if (current && s === current) return setState("same");
    const f = validateSlugFormat(s);
    if (!f.ok) return setState(f.reason);
    setState("checking");
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/slug?s=${encodeURIComponent(s)}`, { signal: ctrl.signal });
        const j = (await r.json()) as { available: boolean; reason?: SlugState };
        setState(j.available ? "available" : (j.reason ?? "taken"));
      } catch (e) {
        if ((e as Error).name !== "AbortError") setState("idle");
      }
    }, 320);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [raw, current]);
  return state;
}

/** Keep only characters allowed in a slug, lowercase, max 10. */
export function cleanSlugInput(v: string) {
  return v.toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 10);
}
