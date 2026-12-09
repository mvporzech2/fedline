"use client";
import { useEffect, useState } from "react";

export type LanyardActivity = {
  type: number;
  name: string;
  state?: string;
  details?: string;
  application_id?: string;
  assets?: { large_image?: string; large_text?: string };
  timestamps?: { start?: number; end?: number };
};
export type LanyardData = {
  discord_status: "online" | "idle" | "dnd" | "offline";
  activities: LanyardActivity[];
  listening_to_spotify: boolean;
  spotify: null | { song: string; artist: string; album: string; album_art_url: string; timestamps?: { start: number; end: number } };
};

export function activityImage(a: LanyardActivity): string | null {
  const img = a.assets?.large_image;
  if (!img) return null;
  if (img.startsWith("mp:external/")) return `https://media.discordapp.net/external/${img.slice("mp:external/".length)}`;
  if (img.startsWith("mp:")) return `https://media.discordapp.net/${img.slice(3)}`;
  if (a.application_id) return `https://cdn.discordapp.com/app-assets/${a.application_id}/${img}.png`;
  return null;
}

/** Live Discord presence through the public Lanyard API (user must be in discord.gg/lanyard). */
export function useLanyard(userId: string | null, enabled: boolean) {
  const [data, setData] = useState<LanyardData | null>(null);
  useEffect(() => {
    if (!enabled || !userId || !/^\d{15,22}$/.test(userId)) {
      setData(null);
      return;
    }
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch(`https://api.lanyard.rest/v1/users/${userId}`);
        const j = await r.json();
        if (alive) setData(j?.success ? (j.data as LanyardData) : null);
      } catch {
        if (alive) setData(null);
      }
    };
    load();
    const id = setInterval(load, 20000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [userId, enabled]);
  return data;
}
