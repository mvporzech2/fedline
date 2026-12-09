"use client";
import { type CSSProperties, type RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Track } from "@/lib/settings";
import { hexToRgb } from "@/lib/settings";
import type { CrewCard } from "@/lib/crew-shared";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n";

const ease = [0.16, 1, 0.3, 1] as const;

type Engine = {
  current: Track | null;
  index: number;
  playing: boolean;
  count: number;
  progress: number;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  select: (i: number) => void;
  seek: (f: number) => void;
};

const reveal = (root: RefObject<HTMLElement | null>) => ({
  initial: { opacity: 0, y: 50, scale: 0.97, filter: "blur(6px)" },
  whileInView: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  viewport: { root, amount: 0.35, once: true },
  transition: { duration: 0.8, ease },
});

/** Second screen: the song (scroll down to see it). */
export function MusicSection({
  engine,
  tracks,
  volume,
  onVolume,
  live,
  root,
  simulated,
  children,
}: {
  engine: Engine;
  tracks: Track[];
  volume: number;
  onVolume: (v: number) => void;
  live: boolean;
  root: RefObject<HTMLElement | null>;
  simulated: boolean;
  children?: React.ReactNode;
}) {
  const { t } = useI18n();
  const b = t.bio;
  const cur = engine.current;
  const on = engine.playing || simulated;
  return (
    <motion.div className="bio-music" {...reveal(root)}>
      <div className={`bm-cover ${on ? "is-on" : ""}`}>
        {cur?.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cur.coverUrl} alt="" />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M20 3v12.5a3.5 3.5 0 1 1-2-3.2V7.2L9 9v8.5a3.5 3.5 0 1 1-2-3.2V5l13-2Z" />
          </svg>
        )}
      </div>
      <div className="bm-main">
        <small className="bm-label">
          <span className={`bio-bars ${on ? "on" : ""}`} aria-hidden>
            <i /><i /><i /><i />
          </span>
          {on ? b.nowPlaying : b.paused}
          {engine.count > 1 && <em>{fmt(b.trackOf, { n: engine.index + 1, total: engine.count })}</em>}
        </small>
        <AnimatePresence mode="wait">
          <motion.strong key={engine.index} className="bm-title" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            {cur?.title || b.untitled}
          </motion.strong>
        </AnimatePresence>
        <div
          className="bm-progress"
          role="slider"
          aria-label={b.seek}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(engine.progress * 100)}
          tabIndex={live ? 0 : -1}
          onClick={(e) => {
            if (!live) return;
            const r = e.currentTarget.getBoundingClientRect();
            engine.seek((e.clientX - r.left) / r.width);
          }}
        >
          <b style={{ width: `${(simulated ? 0.38 : engine.progress) * 100}%` }} />
        </div>
        <div className="bm-controls">
          <button type="button" onClick={engine.prev} disabled={!live || engine.count < 2} aria-label={b.prev} data-tip={b.prev}>
            <svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM9.5 12 19 5v14z" /></svg>
          </button>
          <button type="button" className="bm-play" onClick={engine.toggle} disabled={!live} aria-label={engine.playing ? b.pause : b.play}>
            {engine.playing ? <svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>}
          </button>
          <button type="button" onClick={engine.next} disabled={!live || engine.count < 2} aria-label={b.next} data-tip={b.next}>
            <svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM14.5 12 5 19V5z" /></svg>
          </button>
          <label className="bm-vol" data-tip={`${b.volume}: ${volume}%`}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9h4l5-4v14l-5-4H4V9Zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4Z" /></svg>
            <input type="range" min={0} max={100} value={volume} onChange={(e) => onVolume(Number(e.target.value))} aria-label={b.volume} style={{ "--v": `${volume}%` } as CSSProperties} />
          </label>
        </div>
      </div>
      {children && <div className="bm-viz">{children}</div>}
      {tracks.length > 1 && (
        <ol className="bm-list">
          {tracks.map((tr, i) => (
            <li key={tr.url + i}>
              <button type="button" className={i === engine.index ? "on" : ""} onClick={() => engine.select(i)} disabled={!live}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <strong>{tr.title || b.untitled}</strong>
                {i === engine.index && engine.playing && (
                  <span className="bio-bars on" aria-hidden>
                    <i /><i /><i /><i />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      )}
    </motion.div>
  );
}

/** Third screen: the crew. */
export function CrewSection({ crew, root, mode }: { crew: CrewCard; root: RefObject<HTMLElement | null>; mode: "page" | "preview" | "demo" }) {
  const { t, locale } = useI18n();
  const c = t.crew;
  const members = crew.members ?? [];
  return (
    <motion.div className="bio-crewcard" style={{ "--crew": crew.color, "--crew-rgb": hexToRgb(crew.color) } as CSSProperties} {...reveal(root)}>
      <small className="bc-label">{t.bio.crewLabel}</small>
      <div className="bc-head">
        {crew.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="bc-logo" src={crew.logoUrl} alt="" />
        ) : (
          <span className="bc-logo is-empty">{crew.tag.slice(0, 3)}</span>
        )}
        <div>
          <span className="bc-tag">{crew.tag}</span>
          <strong>{crew.name}</strong>
        </div>
      </div>
      {crew.description && <p className="bc-desc">{crew.description}</p>}
      {members.length > 0 && (
        <div className="bc-members">
          <div className="bc-stack">
            {members.map((m, i) => (
              <span key={i} data-tip={m.name} style={{ zIndex: members.length - i }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.avatar} alt="" />
              </span>
            ))}
          </div>
          <span>
            {c.members} <b>{(crew.memberCount ?? members.length).toLocaleString(locale)}</b>
          </span>
        </div>
      )}
      <a className="bc-open" href={`/e/${crew.slug}`} target={mode === "page" ? undefined : "_blank"} rel="noopener">
        {t.bio.openCrew}
        <svg viewBox="0 0 24 24" aria-hidden><path d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3 1.4-1.4Z" /></svg>
      </a>
    </motion.div>
  );
}

/** Bouncing hint at the bottom of the first screen. */
export function ScrollHint({ label, onClick, show }: { label: string; onClick: () => void; show: boolean }) {
  return (
    <motion.button
      type="button"
      className="bio-scroll-hint"
      onClick={onClick}
      initial={{ opacity: 0, y: 10 }}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
      transition={{ delay: show ? 1.2 : 0, duration: 0.6, ease }}
    >
      <span>{label}</span>
      <svg viewBox="0 0 24 24" aria-hidden><path d="m12 16-6-6 1.4-1.4 4.6 4.6 4.6-4.6L18 10l-6 6Z" /></svg>
    </motion.button>
  );
}
