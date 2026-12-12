"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { AboutItem, Track } from "@/lib/settings";
import RichLine from "./RichLine";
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
  time: number;
  duration: number;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  select: (i: number) => void;
  seek: (f: number) => void;
};

const rise = {
  hidden: { opacity: 0, y: 26, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.75, ease } },
};

const mmss = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  return `${m}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
};

const NOTE = "M20 3v12.5a3.5 3.5 0 1 1-2-3.2V7.2L9 9v8.5a3.5 3.5 0 1 1-2-3.2V5l13-2Z";

/** Second screen: the song, as a record on a turntable. */
export function MusicSection({
  engine,
  tracks,
  volume,
  onVolume,
  live,
  active,
  simulated,
  children,
}: {
  engine: Engine;
  tracks: Track[];
  volume: number;
  onVolume: (v: number) => void;
  live: boolean;
  active: boolean;
  simulated: boolean;
  children?: React.ReactNode;
}) {
  const { t } = useI18n();
  const b = t.bio;
  const cur = engine.current;
  const on = engine.playing || simulated;
  const progress = simulated ? 0.38 : engine.progress;
  const duration = simulated ? 194 : engine.duration;
  const time = simulated ? duration * progress : engine.time;
  return (
    <motion.div className={`bio-music ${on ? "is-on" : ""}`} initial="hidden" animate={active ? "shown" : "hidden"} variants={{ shown: { transition: { staggerChildren: 0.08 } } }}>
      <motion.div className="mu-deck" variants={{ hidden: { opacity: 0, scale: 0.9, rotate: -12 }, shown: { opacity: 1, scale: 1, rotate: 0, transition: { duration: 1, ease } } }}>
        <span className="mu-halo" aria-hidden />
        <div className="mu-disc" aria-hidden>
          <span className="mu-grooves" />
          <span className="mu-label">
            {cur?.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cur.coverUrl} alt="" />
            ) : (
              <svg viewBox="0 0 24 24">
                <path d={NOTE} />
              </svg>
            )}
          </span>
          <i className="mu-hole" />
        </div>
        <span className="mu-arm" aria-hidden>
          <i />
        </span>
      </motion.div>

      <div className="mu-main">
        <motion.small className="mu-state" variants={rise}>
          <span className={`bio-bars ${on ? "on" : ""}`} aria-hidden>
            <i /><i /><i /><i />
          </span>
          {on ? b.nowPlaying : b.paused}
          {engine.count > 1 && <em>{fmt(b.trackOf, { n: engine.index + 1, total: engine.count })}</em>}
        </motion.small>
        <motion.div variants={rise}>
          <AnimatePresence mode="wait">
            <motion.h2 key={engine.index} className="mu-title" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
              {cur?.title || b.untitled}
            </motion.h2>
          </AnimatePresence>
        </motion.div>
        <motion.div className="mu-seek" variants={rise}>
          <span>{mmss(time)}</span>
          <div
            className="mu-progress"
            role="slider"
            aria-label={b.seek}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            tabIndex={live ? 0 : -1}
            onClick={(e) => {
              if (!live) return;
              const r = e.currentTarget.getBoundingClientRect();
              engine.seek((e.clientX - r.left) / r.width);
            }}
            onKeyDown={(e) => {
              if (!live) return;
              if (e.key === "ArrowRight") engine.seek(progress + 0.05);
              if (e.key === "ArrowLeft") engine.seek(progress - 0.05);
            }}
          >
            <b style={{ width: `${progress * 100}%` }} />
          </div>
          <span>{duration ? mmss(duration) : "–:––"}</span>
        </motion.div>
        <motion.div className="mu-controls" variants={rise}>
          <button type="button" onClick={engine.prev} disabled={!live || engine.count < 2} aria-label={b.prev} data-tip={b.prev}>
            <svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM9.5 12 19 5v14z" /></svg>
          </button>
          <button type="button" className="mu-play" onClick={engine.toggle} disabled={!live} aria-label={engine.playing ? b.pause : b.play}>
            {engine.playing ? <svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg> : <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>}
          </button>
          <button type="button" onClick={engine.next} disabled={!live || engine.count < 2} aria-label={b.next} data-tip={b.next}>
            <svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM14.5 12 5 19V5z" /></svg>
          </button>
          <label className="mu-vol" data-tip={`${b.volume}: ${volume}%`}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M4 9h4l5-4v14l-5-4H4V9Zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4Z" /></svg>
            <input type="range" min={0} max={100} value={volume} onChange={(e) => onVolume(Number(e.target.value))} aria-label={b.volume} style={{ "--v": `${volume}%` } as CSSProperties} />
          </label>
        </motion.div>
        {tracks.length > 1 && (
          <motion.ol className="mu-list" variants={rise}>
            {tracks.map((tr, i) => (
              <li key={tr.url + i}>
                <button type="button" className={i === engine.index ? "on" : ""} onClick={() => engine.select(i)} disabled={!live}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <strong>{tr.title || b.untitled}</strong>
                  {i === engine.index && on && (
                    <span className="bio-bars on" aria-hidden>
                      <i /><i /><i /><i />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </motion.ol>
        )}
      </div>
      {children && <div className="mu-viz">{children}</div>}
    </motion.div>
  );
}

const ROLE_ORDER = { owner: 0, officer: 1, member: 2 } as const;

/** Third screen: the crew, as a big poster. */
export function CrewSection({ crew, active, mode }: { crew: CrewCard; active: boolean; mode: "page" | "preview" | "demo" }) {
  const { t, locale } = useI18n();
  const b = t.bio;
  const members = [...(crew.members ?? [])].sort((x, y) => ROLE_ORDER[x.role ?? "member"] - ROLE_ORDER[y.role ?? "member"]);
  const total = crew.memberCount ?? members.length;
  const extra = total - members.length;
  const target = mode === "page" ? undefined : "_blank";
  return (
    <motion.div
      className={`bio-crewpage ${crew.bannerUrl ? "has-banner" : ""}`}
      style={{ "--crew": crew.color, "--crew-rgb": hexToRgb(crew.color) } as CSSProperties}
      initial="hidden"
      animate={active ? "shown" : "hidden"}
      variants={{ shown: { transition: { staggerChildren: 0.08 } } }}
    >
      <motion.div className="cr-banner" aria-hidden variants={{ hidden: { opacity: 0, scale: 1.04 }, shown: { opacity: 1, scale: 1, transition: { duration: 1.1, ease } } }}>
        {crew.bannerUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={crew.bannerUrl} alt="" />
        )}
      </motion.div>

      <motion.div className="cr-logo-wrap" variants={{ hidden: { opacity: 0, y: 30, scale: 0.85 }, shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.9, ease } } }}>
        {crew.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="cr-logo" src={crew.logoUrl} alt="" />
        ) : (
          <span className="cr-logo is-empty">{crew.tag.slice(0, 3)}</span>
        )}
      </motion.div>

      <motion.div className="cr-kicker" variants={rise}>
        <span className="cr-tag">{crew.tag}</span>
        <span>{b.crewLabel}</span>
      </motion.div>
      <motion.h2 className="cr-name" variants={rise}>
        {crew.name}
      </motion.h2>
      {crew.description && (
        <motion.p className="cr-desc" variants={rise}>
          {crew.description}
        </motion.p>
      )}

      {members.length > 0 && (
        <motion.div className="cr-members" variants={rise}>
          <small>
            {b.crewMembers} <b>{total.toLocaleString(locale)}</b>
          </small>
          <ul>
            {members.map((m, i) => {
              const inner = (
                <>
                  <span className="cr-av">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.avatar} alt="" />
                    {m.role === "owner" && (
                      <i className="cr-crown" data-tip={t.crew.roles.owner}>
                        <svg viewBox="0 0 24 24" aria-hidden><path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7Z" /></svg>
                      </i>
                    )}
                  </span>
                  <span className="cr-mname">{m.name}</span>
                </>
              );
              return (
                <li key={i}>
                  {m.slug ? (
                    <a href={`/${m.slug}`} target={target} rel="noopener" data-tip={m.role ? t.crew.roles[m.role] : undefined}>
                      {inner}
                    </a>
                  ) : (
                    <div>{inner}</div>
                  )}
                </li>
              );
            })}
            {extra > 0 && (
              <li>
                <div>
                  <span className="cr-av cr-more">{fmt(b.crewMore, { n: extra })}</span>
                </div>
              </li>
            )}
          </ul>
        </motion.div>
      )}

      <motion.div className="cr-actions" variants={rise}>
        <a className="cr-open" href={`/e/${crew.slug}`} target={target} rel="noopener">
          {b.openCrew}
          <svg viewBox="0 0 24 24" aria-hidden><path d="M13.2 5.3 19.9 12l-6.7 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3 1.4-1.4Z" /></svg>
        </a>
        {crew.discordInvite && (
          <a className="cr-discord" href={`https://discord.gg/${crew.discordInvite}`} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M19.6 5.3A17 17 0 0 0 15.4 4l-.5 1a15.8 15.8 0 0 0-5.8 0l-.5-1a17 17 0 0 0-4.2 1.3C1.7 9.3 1 13.2 1.4 17a17 17 0 0 0 5.1 2.6l1.1-1.8a11 11 0 0 1-1.7-.8l.4-.3a12.2 12.2 0 0 0 11.4 0l.4.3-1.7.8 1.1 1.8a17 17 0 0 0 5.1-2.6c.5-4.4-.8-8.3-3-11.7ZM8.5 14.7c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Zm7 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Z" /></svg>
            {b.crewDiscord}
          </a>
        )}
      </motion.div>
    </motion.div>
  );
}

/** Bouncing hint at the bottom of the first screen. */
export function ScrollHint({ label, onClick, show, inline }: { label: string; onClick: () => void; show: boolean; inline?: boolean }) {
  return (
    <motion.button
      type="button"
      className={`bio-scroll-hint ${inline ? "is-flow" : ""}`}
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

/* ------------------------------------------------------------------ about screen */

function useNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Minutes from UTC for a zone at a moment, from Intl's "GMT+5:30" style names. */
function offsetMinutes(tz: string | undefined, at: number) {
  try {
    const name = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "shortOffset" }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "GMT";
    const m = name.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
    if (!m) return 0;
    return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
  } catch {
    return 0;
  }
}

function ClockCard({ tz }: { tz: string }) {
  const { t, locale } = useI18n();
  const a = t.bio.about;
  const now = useNow();
  const loc = locale === "uk" ? "uk-UA" : locale === "pl" ? "pl-PL" : "en-GB";
  let h = 0, m = 0, sec = 0, time = "--:--:--", date = "", gmt = "", rel = "";
  if (now !== null) {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(now);
    const g = (k: string) => Number(parts.find((p) => p.type === k)?.value ?? 0);
    h = g("hour");
    m = g("minute");
    sec = g("second");
    time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    date = new Intl.DateTimeFormat(loc, { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).format(now);
    const own = offsetMinutes(tz, now);
    const mine = offsetMinutes(undefined, now);
    const sign = own >= 0 ? "+" : "-";
    const abs = Math.abs(own);
    gmt = `GMT${sign}${Math.floor(abs / 60)}${abs % 60 ? `:${String(abs % 60).padStart(2, "0")}` : ""}`;
    const diff = (own - mine) / 60;
    const hours = Math.abs(diff).toLocaleString(locale, { maximumFractionDigits: 1 });
    rel = diff === 0 ? a.sameZone : fmt(diff > 0 ? a.ahead : a.behind, { h: hours });
  }
  const city = tz.split("/").pop()?.replace(/_/g, " ");
  return (
    <div className="ab-card ab-clock">
      <svg className="ab-face" viewBox="0 0 48 48" aria-hidden>
        <circle cx="24" cy="24" r="22.5" className="ab-face-ring" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="24" y1={i % 3 === 0 ? 3.5 : 4.5} x2="24" y2={i % 3 === 0 ? 8 : 6.5} transform={`rotate(${i * 30} 24 24)`} className={i % 3 === 0 ? "ab-tick big" : "ab-tick"} />
        ))}
        <line x1="24" y1="24" x2="24" y2="13" className="ab-hand h" transform={`rotate(${(h % 12) * 30 + m * 0.5} 24 24)`} />
        <line x1="24" y1="24" x2="24" y2="8.5" className="ab-hand m" transform={`rotate(${m * 6 + sec * 0.1} 24 24)`} />
        <line x1="24" y1="27" x2="24" y2="7" className="ab-hand s" transform={`rotate(${sec * 6} 24 24)`} />
        <circle cx="24" cy="24" r="1.6" className="ab-pin" />
      </svg>
      <div className="ab-clock-txt">
        <strong>{time}</strong>
        <span>{date && `${date}, ${gmt}`}</span>
        <small>{rel}</small>
      </div>
      <em className="ab-city">{city}</em>
    </div>
  );
}

/** Second screen: "about me" in a terminal-ish style, with an optional clock. */
export function AboutSection({ title, items, clock, timezone, active }: { title: string; items: AboutItem[]; clock: boolean; timezone: string; active: boolean }) {
  const { t } = useI18n();
  const shown = items.filter((x) => x.label || x.text);
  return (
    <motion.div className="bio-about" initial="hidden" animate={active ? "shown" : "hidden"} variants={{ shown: { transition: { staggerChildren: 0.1 } } }}>
      <motion.h2 variants={item}>{title || t.bio.about.defaultTitle}</motion.h2>
      {shown.length > 0 && (
        <motion.ul className="ab-card ab-list" variants={item}>
          {shown.map((x) => (
            <li key={x.id}>
              {x.label && <strong>{x.label}:</strong>} <RichLine text={x.text} />
            </li>
          ))}
        </motion.ul>
      )}
      {clock && (
        <motion.div variants={item}>
          <ClockCard tz={timezone} />
        </motion.div>
      )}
    </motion.div>
  );
}

const item = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease } },
};
