"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { GAMES, cleanAddress, hasCharacter, joinLink, type GameEntry, type GameStatus } from "@/lib/games";
import { hexToRgb } from "@/lib/settings";
import { useI18n } from "@/lib/i18n/client";

type Mode = "page" | "preview" | "demo";

/** Game servers (and RP characters) pinned in Panel → Inne → Gaming. */
export default function GameCards({ games, slug, mode }: { games: GameEntry[]; slug: string; mode: Mode }) {
  return (
    <div className="bio-games">
      {games.map((g, i) => (
        <GameCard key={g.id} entry={g} index={i} slug={slug} mode={mode} />
      ))}
    </div>
  );
}

function useStatus(entry: GameEntry, index: number, slug: string, mode: Mode) {
  const [status, setStatus] = useState<GameStatus | null>(null);
  const want = entry.showPlayers && !!entry.address.trim() && mode !== "demo";
  useEffect(() => {
    if (!want) {
      setStatus(null);
      return;
    }
    let alive = true;
    const load = () => {
      const req =
        mode === "page"
          ? fetch(`/api/game-status?slug=${encodeURIComponent(slug)}&i=${index}`)
          : fetch("/api/game-status", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ game: entry.game, address: entry.address }),
            });
      req
        .then((r) => r.json())
        .then((j: GameStatus) => alive && setStatus(j))
        .catch(() => alive && setStatus({ ok: true, online: false }));
    };
    // in the editor wait until typing stops
    const first = setTimeout(load, mode === "preview" ? 900 : 0);
    const every = mode === "page" ? setInterval(load, 60_000) : undefined;
    return () => {
      alive = false;
      clearTimeout(first);
      if (every) clearInterval(every);
    };
  }, [want, mode, slug, index, entry.game, entry.address]);
  return want ? status : null;
}

function GameCard({ entry, index, slug, mode }: { entry: GameEntry; index: number; slug: string; mode: Mode }) {
  const { t, locale } = useI18n();
  const g = t.gaming;
  const def = GAMES[entry.game];
  const status = useStatus(entry, index, slug, mode);
  const [copied, setCopied] = useState(false);
  const address = cleanAddress(entry.address);
  const link = joinLink(entry);
  const online = status?.ok && status.online ? status : null;
  const title = entry.name || online?.hostname || address || def.name;
  const ch = hasCharacter(entry.character) ? entry.character : null;

  const copy = async () => {
    if (!address) return;
    await navigator.clipboard.writeText(address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="gc" style={{ "--game": def.color, "--game-rgb": hexToRgb(def.color) } as CSSProperties}>
      <div className="gc-main">
        <span className="gc-ico" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d={def.icon} />
          </svg>
        </span>
        <div className="gc-info">
          <small>{def.name}</small>
          <strong title={title}>{title}</strong>
          {address && entry.name !== address && <code>{address}</code>}
        </div>
        {address &&
          (link && mode === "page" ? (
            <a className="gc-act" href={link}>
              {g.connect}
            </a>
          ) : (
            <button type="button" className="gc-act" onClick={copy} disabled={mode === "demo"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={copied ? "ok" : "cp"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                  {copied ? g.copied : link ? g.connect : g.copyIp}
                </motion.span>
              </AnimatePresence>
            </button>
          ))}
      </div>

      {entry.showPlayers && address && (
        <div className={`gc-players ${status === null ? "is-loading" : online ? "is-on" : "is-off"}`}>
          <i className="gc-dot" />
          <span>
            {status === null
              ? g.checking
              : online
                ? `${online.players.toLocaleString(locale)}${online.max ? ` / ${online.max.toLocaleString(locale)}` : ""} ${g.players}`
                : g.offline}
          </span>
          {online && online.max > 0 && (
            <span className="gc-bar" aria-hidden>
              <motion.b initial={{ width: 0 }} animate={{ width: `${Math.min(100, (online.players / online.max) * 100)}%` }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
            </span>
          )}
        </div>
      )}

      {ch && (
        <div className="gc-char">
          <div className="gc-char-top">
            <span className="gc-char-label">{g.character}</span>
            {ch.status && <em className={`gc-st st-${ch.status}`}>{g.statuses[ch.status]}</em>}
          </div>
          {ch.name && <strong className="gc-char-name">{ch.name}</strong>}
          {(ch.faction || ch.rank) && (
            <div className="gc-char-meta">
              {ch.faction && <span>{ch.faction}</span>}
              {ch.rank && <span className="gc-rank">{ch.rank}</span>}
            </div>
          )}
          {ch.story && <p>{ch.story}</p>}
        </div>
      )}
    </div>
  );
}
