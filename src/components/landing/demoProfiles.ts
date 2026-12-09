import { DEFAULT_SETTINGS, type BioSettings } from "@/lib/settings";
import type { BioViewData } from "@/components/bio/BioView";
import type { LanyardData } from "@/components/bio/useLanyard";

function avatar(a: string, b: string, c: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><radialGradient id='g' cx='30%' cy='25%' r='90%'><stop offset='0' stop-color='${c}'/><stop offset='.45' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></radialGradient></defs><rect width='100' height='100' fill='url(#g)'/><circle cx='50' cy='42' r='17' fill='rgba(0,0,0,.35)'/><path d='M18 100c4-22 18-32 32-32s28 10 32 32z' fill='rgba(0,0,0,.35)'/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const base = (s: Partial<BioSettings>): BioSettings => ({ ...DEFAULT_SETTINGS, enterScreen: false, ...s });

export const DEMOS: { data: BioViewData; presence: LanyardData | null }[] = [
  {
    data: {
      slug: "nyx",
      user: { id: "0", name: "nyx", avatar: avatar("#ff2340", "#2a0006", "#ffb3bd") },
      badges: ["early", "premium", "rising"],
      viewCount: 4821,
      createdAt: "2026-03-14T12:00:00Z",
      settings: base({
        displayName: "nyx",
        description: "night shifts, loud music, louder keyboards.",
        location: "Kraków",
        bgEffect: "embers",
        nameEffect: "glow",
        accent: "#ff2340",
        avatarFrame: "spin",
        nameGradient: true,
        nameColors: ["#ff2340", "#ff9a3d"],
      }),
    },
    presence: {
      discord_status: "online",
      activities: [],
      listening_to_spotify: true,
      spotify: {
        song: "Midnight Static",
        artist: "Lowlight",
        album: "Static",
        album_art_url: avatar("#1a0003", "#ff2340", "#ff8a99"),
        timestamps: { start: Date.now() - 74000, end: Date.now() + 120000 },
      },
    },
  },
  {
    data: {
      slug: "kuba",
      user: { id: "0", name: "kuba", avatar: avatar("#2c8cff", "#02101f", "#c6e6ff") },
      badges: ["verified", "og"],
      viewCount: 12904,
      createdAt: "2026-01-02T12:00:00Z",
      settings: base({
        displayName: "kuba.exe",
        description: "CS2 · ranked grind · tutoriale co wtorek",
        location: "Wrocław",
        bgEffect: "snow",
        nameEffect: "glitch",
        layout: "split",
        accent: "#7cc7ff",
        text: "#eef7ff",
        cardColor: "#06101a",
        pageColor: "#01050a",
      }),
    },
    presence: {
      discord_status: "dnd",
      activities: [{ type: 0, name: "Counter-Strike 2", details: "Competitive", state: "Mirage · 9 : 7" }],
      listening_to_spotify: false,
      spotify: null,
    },
  },
  {
    data: {
      slug: "mila",
      user: { id: "0", name: "mila", avatar: avatar("#ff8fc2", "#2b0516", "#ffe1ef") },
      badges: ["popular", "premium", "rising"],
      viewCount: 30417,
      createdAt: "2026-05-20T12:00:00Z",
      settings: base({
        displayName: "mila ♡",
        description: "малюю, стрімлю, п'ю забагато кави",
        location: "Lviv",
        bgEffect: "stars",
        nameEffect: "sparkle",
        layout: "stack",
        accent: "#ff8fc2",
        text: "#fff0f6",
        cardColor: "#16070e",
        pageColor: "#050103",
        font: "unbounded",
      }),
    },
    presence: {
      discord_status: "idle",
      activities: [{ type: 4, name: "Custom Status", state: "stream o 20:00 ✦" }],
      listening_to_spotify: false,
      spotify: null,
    },
  },
];
