/** Games a user can pin to their page (Panel → Inne → Gaming). Shared by client and server. */

export const GAME_IDS = ["fivem", "redm", "minecraft", "cs2", "rust", "gmod"] as const;
export type GameId = (typeof GAME_IDS)[number];

/** How the live player count is read. */
export type QueryKind = "cfx" | "minecraft" | "source";

export type GameDef = {
  id: GameId;
  name: string;
  query: QueryKind;
  defaultPort: number;
  /** RP games get the optional character card */
  character: boolean;
  /** what the address field accepts, shown as placeholder */
  placeholder: string;
  color: string;
  /** 24×24 SVG path, a generic pictogram (not the game's logo) */
  icon: string;
};

export const GAMES: Record<GameId, GameDef> = {
  fivem: {
    id: "fivem",
    name: "FiveM",
    query: "cfx",
    defaultPort: 30120,
    character: true,
    placeholder: "cfx.re/join/abc123, 51.38.1.2:30120",
    color: "#ff8a1f",
    // car
    icon: "M5.5 10.5 7.2 6.4A2 2 0 0 1 9 5.2h6a2 2 0 0 1 1.8 1.2l1.7 4.1A2.5 2.5 0 0 1 20 12.8V17a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H7v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-4.2a2.5 2.5 0 0 1 1.5-2.3Zm2.3-.3h8.4l-1.2-3H9l-1.2 3ZM7 14a1.2 1.2 0 1 0 0-2.4A1.2 1.2 0 0 0 7 14Zm10 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z",
  },
  redm: {
    id: "redm",
    name: "RedM",
    query: "cfx",
    defaultPort: 30120,
    character: true,
    placeholder: "cfx.re/join/abc123, 51.38.1.2:30120",
    color: "#d23a2b",
    // cowboy hat
    icon: "M8.4 6.2c.6-1 1.6-1.2 2.4-.6l1.2.8 1.2-.8c.8-.6 1.8-.4 2.4.6.7 1.2 1.1 3 1.2 5.1 1.8-.6 3.3-1.6 4.2-2.8.4 2.6-2 6-6.6 6.9-1.6.3-3.2.3-4.8 0C5 14.5 2.6 11.1 3 8.5c.9 1.2 2.4 2.2 4.2 2.8.1-2.1.5-3.9 1.2-5.1Z",
  },
  minecraft: {
    id: "minecraft",
    name: "Minecraft",
    query: "minecraft",
    defaultPort: 25565,
    character: false,
    placeholder: "play.serwer.pl, 51.38.1.2:25565",
    color: "#5fae3c",
    // block / cube
    icon: "M12 2.5 20.5 7v10L12 21.5 3.5 17V7L12 2.5Zm0 2.3L6.2 7.9 12 11l5.8-3.1L12 4.8ZM5.5 9.6v6.2l5.5 3v-6.2l-5.5-3Zm13 0-5.5 3v6.2l5.5-3V9.6Z",
  },
  cs2: {
    id: "cs2",
    name: "Counter-Strike 2",
    query: "source",
    defaultPort: 27015,
    character: false,
    placeholder: "51.38.1.2:27015",
    color: "#f2a900",
    // crosshair
    icon: "M11 2h2v3.1A7 7 0 0 1 18.9 11H22v2h-3.1A7 7 0 0 1 13 18.9V22h-2v-3.1A7 7 0 0 1 5.1 13H2v-2h3.1A7 7 0 0 1 11 5.1V2Zm1 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 3.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z",
  },
  rust: {
    id: "rust",
    name: "Rust",
    query: "source",
    defaultPort: 28015,
    character: false,
    placeholder: "51.38.1.2:28015",
    color: "#cd412b",
    // cog
    icon: "m13.7 2 .5 2.4c.6.2 1.2.5 1.7.9l2.3-.8 1.7 2.9-1.8 1.6c.1.6.1 1.4 0 2l1.8 1.6-1.7 2.9-2.3-.8c-.5.4-1.1.7-1.7.9l-.5 2.4h-3.4l-.5-2.4c-.6-.2-1.2-.5-1.7-.9l-2.3.8-1.7-2.9 1.8-1.6a6 6 0 0 1 0-2L2.1 7.4l1.7-2.9 2.3.8c.5-.4 1.1-.7 1.7-.9L8.3 2h5.4ZM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z",
  },
  gmod: {
    id: "gmod",
    name: "Garry's Mod",
    query: "source",
    defaultPort: 27015,
    character: false,
    placeholder: "51.38.1.2:27015",
    color: "#2f8fff",
    // wrench
    icon: "M21.7 6.3a6 6 0 0 1-7.9 7.3L6.3 21a2.1 2.1 0 1 1-3-3l7.4-7.5A6 6 0 0 1 17.7 2.3l-3.4 3.4.7 3.3 3.3.7 3.4-3.4Z",
  },
};

export const CHAR_STATUSES = ["", "citizen", "onduty", "wanted", "jailed", "hospital", "missing"] as const;
export type CharStatus = (typeof CHAR_STATUSES)[number];

export type GameCharacter = {
  name: string;
  faction: string;
  rank: string;
  status: CharStatus;
  story: string;
};

export type GameEntry = {
  id: string;
  game: GameId;
  /** connect address as typed by the user */
  address: string;
  /** optional display name; when empty the server's own name is used */
  name: string;
  showPlayers: boolean;
  character: GameCharacter | null;
};

export const MAX_GAMES = 3;
export const GAME_LIMITS = { address: 100, name: 40, charName: 40, faction: 40, rank: 30, story: 200 };

export const EMPTY_CHARACTER: GameCharacter = { name: "", faction: "", rank: "", status: "", story: "" };

export type GameStatus =
  | { ok: true; online: true; players: number; max: number; hostname: string | null }
  | { ok: true; online: false }
  | { ok: false; reason: "address" | "blocked" | "limit" };

export function newGameEntry(game: GameId): GameEntry {
  return {
    id: Math.random().toString(36).slice(2, 10),
    game,
    address: "",
    name: "",
    showPlayers: true,
    character: GAMES[game].character ? { ...EMPTY_CHARACTER } : null,
  };
}

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";

/** Validate entries coming from the client or the database. */
export function sanitizeGames(v: unknown): GameEntry[] {
  if (!Array.isArray(v)) return [];
  const out: GameEntry[] = [];
  for (const raw of v) {
    if (typeof raw !== "object" || raw === null) continue;
    const r = raw as Record<string, unknown>;
    if (!GAME_IDS.includes(r.game as GameId)) continue;
    const game = r.game as GameId;
    const c = r.character as Record<string, unknown> | null | undefined;
    out.push({
      id: typeof r.id === "string" && /^[a-z0-9]{4,12}$/.test(r.id) ? r.id : Math.random().toString(36).slice(2, 10),
      game,
      address: clean(r.address, GAME_LIMITS.address),
      name: clean(r.name, GAME_LIMITS.name),
      showPlayers: typeof r.showPlayers === "boolean" ? r.showPlayers : true,
      character:
        GAMES[game].character && c && typeof c === "object"
          ? {
              name: clean(c.name, GAME_LIMITS.charName),
              faction: clean(c.faction, GAME_LIMITS.faction),
              rank: clean(c.rank, GAME_LIMITS.rank),
              status: CHAR_STATUSES.includes(c.status as CharStatus) ? (c.status as CharStatus) : "",
              story: clean(c.story, GAME_LIMITS.story),
            }
          : GAMES[game].character
            ? { ...EMPTY_CHARACTER }
            : null,
    });
    if (out.length >= MAX_GAMES) break;
  }
  return out;
}

export const hasCharacter = (c: GameCharacter | null): c is GameCharacter =>
  !!c && !!(c.name || c.faction || c.rank || c.status || c.story);

/** Address as it should be pasted into the game (strips "connect", protocols, spaces). */
export function cleanAddress(v: string) {
  return v
    .trim()
    .replace(/^connect\s+/i, "")
    .replace(/^(fivem|redm|steam):\/\/connect\//i, "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
}

/** Link that opens the game and connects, when the game supports one. */
export function joinLink(e: GameEntry): string | null {
  const a = cleanAddress(e.address);
  if (!a) return null;
  if (e.game === "fivem") return `fivem://connect/${a}`;
  if (e.game === "redm") return `redm://connect/${a}`;
  if (GAMES[e.game].query === "source") return `steam://connect/${a}`;
  return null;
}
