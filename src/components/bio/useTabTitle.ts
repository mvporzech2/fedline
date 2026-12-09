"use client";
import { useEffect } from "react";
import type { TabAnimation } from "@/lib/settings";

/** Animated browser-tab title and avatar favicon for the public page. */
export function useTabTitle(enabled: boolean, title: string, anim: TabAnimation, favicon: string | null) {
  useEffect(() => {
    if (!enabled || !favicon) return;
    const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));
    const prev = links.map((l) => l.href);
    links.forEach((l) => (l.href = favicon));
    if (!links.length) {
      const l = document.createElement("link");
      l.rel = "icon";
      l.href = favicon;
      document.head.appendChild(l);
      return () => l.remove();
    }
    return () => links.forEach((l, i) => (l.href = prev[i]));
  }, [enabled, favicon]);

  useEffect(() => {
    if (!enabled || !title) return;
    const original = document.title;
    document.title = title;
    if (anim === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => void (document.title = original);
    let i = 0;
    let dir = 1;
    const id = setInterval(() => {
      if (anim === "scroll") {
        const s = `${title}   ·   `;
        i = (i + 1) % s.length;
        document.title = s.slice(i) + s.slice(0, i);
      } else if (anim === "type") {
        i += dir;
        if (i >= title.length + 6) dir = -1;
        if (i <= 1) dir = 1;
        document.title = title.slice(0, Math.max(1, Math.min(title.length, i))) + (i <= title.length ? "_" : "");
      } else {
        i++;
        document.title = i % 2 ? title : `✦ ${title} ✦`;
      }
    }, anim === "type" ? 180 : anim === "blink" ? 900 : 300);
    return () => {
      clearInterval(id);
      document.title = original;
    };
  }, [enabled, title, anim]);
}
