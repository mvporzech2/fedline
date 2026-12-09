"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { BioSettings } from "@/lib/settings";
import { hexToRgb } from "@/lib/settings";
import type { BadgeId } from "@/lib/badges";
import { useI18n } from "@/lib/i18n/client";
import BgEffects from "./BgEffects";
import NameText from "./NameText";
import Typewriter from "./Typewriter";
import BadgeIcon from "./BadgeIcon";
import { activityImage, useLanyard, type LanyardData } from "./useLanyard";

export type BioViewData = {
  slug: string;
  settings: BioSettings;
  user: { id: string; name: string; avatar: string };
  badges: BadgeId[];
  viewCount: number;
  createdAt: string;
};

type Mode = "page" | "preview" | "demo";

const FONT_MAP = {
  onest: "var(--f-body)",
  unbounded: "var(--f-display)",
  mono: "var(--f-mono)",
  serif: '"Iowan Old Style", "Palatino Linotype", Georgia, "Times New Roman", serif',
};

export default function BioView({ data, mode, presence: presenceOverride }: { data: BioViewData; mode: Mode; presence?: LanyardData | null }) {
  const { t, locale } = useI18n();
  const s = data.settings;
  const lanyard = useLanyard(mode === "demo" ? null : data.user.id, s.discordPresence && mode !== "demo");
  const presence = presenceOverride !== undefined ? presenceOverride : s.discordPresence ? lanyard : null;

  const [entered, setEntered] = useState(mode !== "page" || !s.enterScreen);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(s.volume);
  const counted = useRef(false);

  useEffect(() => setVolume(s.volume), [s.volume]);
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  const countView = useCallback(() => {
    if (mode !== "page" || counted.current) return;
    counted.current = true;
    const key = `fl_v_${data.slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {}
    fetch("/api/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: data.slug, ref: document.referrer || undefined }),
      keepalive: true,
    }).catch(() => {});
  }, [mode, data.slug]);

  useEffect(() => {
    if (mode === "page" && !s.enterScreen) {
      countView();
      // Without an enter screen, try to autoplay (browsers may block this until a click).
      audioRef.current?.play().then(() => setPlaying(true)).catch(() => {});
    }
  }, [mode, s.enterScreen, countView]);

  const enter = () => {
    setEntered(true);
    countView();
    const a = audioRef.current;
    if (a) {
      a.volume = volume / 100;
      a.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else {
      a.pause();
      setPlaying(false);
    }
  };

  // 3D tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 160, damping: 18 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!s.tilt || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const style = {
    "--accent": s.accent,
    "--accent-rgb": hexToRgb(s.accent),
    "--txt": s.text,
    "--txt-rgb": hexToRgb(s.text),
    "--card": `rgba(${hexToRgb(s.cardColor)}, ${s.cardOpacity / 100})`,
    "--radius": `${s.cardRadius}px`,
    "--glass": `${s.cardBlur}px`,
    "--page": s.pageColor,
    "--bio-font": FONT_MAP[s.font],
    cursor: s.cursorUrl ? `url("${s.cursorUrl}") 4 4, auto` : undefined,
  } as CSSProperties;

  const name = s.displayName || data.user.name;
  const avatar = s.avatarUrl || data.user.avatar;
  const shownBadges = s.showBadges ? data.badges.filter((b) => !s.hiddenBadges.includes(b)) : [];
  const joined = new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : locale === "pl" ? "pl-PL" : "en-GB", { month: "short", year: "numeric" }).format(new Date(data.createdAt));
  const status = presence?.discord_status;
  const custom = presence?.activities.find((a) => a.type === 4)?.state;

  const card = (
    <div className={`bio-card layout-${s.layout} align-${s.align} ${s.glowBorder ? "glow" : ""}`}>
      <div className="bio-head">
        <div className="bio-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatar} alt="" draggable={false} />
          {status && <span className={`bio-status st-${status}`} title={t.bio.status[status]} />}
        </div>
        <div className="bio-id">
          <NameText name={name} effect={s.nameEffect} />
          {custom && <p className="bio-custom">{custom}</p>}
          {shownBadges.length > 0 && (
            <ul className="bio-badges">
              {shownBadges.map((b, i) => (
                <motion.li key={b} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06 }}>
                  <BadgeIcon id={b} title={t.panel.badges.names[b]} />
                </motion.li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {s.description && (
        <p className="bio-desc">{s.typewriterDescription && entered ? <Typewriter text={s.description} speed={35} /> : s.description}</p>
      )}

      {(s.location || s.showViews || s.showJoinDate) && (
        <div className="bio-meta">
          {s.location && (
            <span>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
              {s.location}
            </span>
          )}
          {s.showViews && (
            <span>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M12 5C6.5 5 2.7 9.6 1.5 12c1.2 2.4 5 7 10.5 7s9.3-4.6 10.5-7C21.3 9.6 17.5 5 12 5Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z" /></svg>
              {data.viewCount.toLocaleString(locale)} {t.bio.views}
            </span>
          )}
          {s.showJoinDate && (
            <span>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 7h14v10H5V9Z" /></svg>
              {t.bio.joined} {joined}
            </span>
          )}
        </div>
      )}

      {presence && <Presence p={presence} labels={t.bio} />}
    </div>
  );

  return (
    <div
      className={`bio-root mode-${mode} ${entered ? "is-in" : ""}`}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="bio-bg" style={{ filter: s.bgBlur ? `blur(${s.bgBlur}px)` : undefined }}>
        {s.backgroundUrl && s.backgroundType === "video" ? (
          <video key={s.backgroundUrl} src={s.backgroundUrl} autoPlay muted loop playsInline />
        ) : s.backgroundUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.backgroundUrl} alt="" />
        ) : (
          <div className="bio-bg-fallback" />
        )}
      </div>
      <div className="bio-dim" style={{ opacity: s.bgDim / 100 }} />
      <BgEffects effect={s.bgEffect} accent={s.accent} />

      <div className="bio-stage">
        <motion.div
          className="bio-tilt"
          style={s.tilt ? { rotateX: rx, rotateY: ry } : undefined}
          initial={false}
          animate={entered ? { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" } : { opacity: 0, y: 24, scale: 0.97, filter: "blur(8px)" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          {card}
        </motion.div>
      </div>

      {s.audioUrl && mode === "page" && (
        <audio ref={audioRef} src={s.audioUrl} loop preload="auto" onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
      )}

      {s.audioUrl && s.showPlayer && mode !== "demo" && (
        <motion.div
          className="bio-player"
          initial={{ opacity: 0, y: 20 }}
          animate={entered ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="bio-play" disabled={mode !== "page"}>
            {playing ? (
              <svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
            ) : (
              <svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" /></svg>
            )}
          </button>
          <span className={`bio-bars ${playing ? "on" : ""}`} aria-hidden>
            <i /><i /><i /><i />
          </span>
          <span className="bio-track">{s.audioTitle || "♪"}</span>
          <input
            type="range" min={0} max={100} value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume" className="bio-vol"
            style={{ "--v": `${volume}%` } as CSSProperties}
          />
        </motion.div>
      )}

      {mode === "page" && (
        <a className="bio-made" href="/" target="_blank" rel="noopener">
          {t.bio.madeWith}
        </a>
      )}

      <AnimatePresence>
        {!entered && (
          <motion.button
            type="button"
            className="bio-enter"
            onClick={enter}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.span
              initial={{ opacity: 0, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, letterSpacing: "0.08em" }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            >
              {s.enterText || t.bio.enter}
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function Presence({ p, labels }: { p: LanyardData; labels: ReturnType<typeof useI18n>["t"]["bio"] }) {
  if (p.listening_to_spotify && p.spotify) {
    const sp = p.spotify;
    return (
      <div className="bio-presence">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sp.album_art_url} alt="" />
        <div>
          <small>{labels.listening}</small>
          <strong>{sp.song}</strong>
          <span>{sp.artist}</span>
          {sp.timestamps && <Progress start={sp.timestamps.start} end={sp.timestamps.end} />}
        </div>
      </div>
    );
  }
  const a = p.activities.find((x) => x.type === 0);
  if (!a) return null;
  const img = activityImage(a);
  return (
    <div className="bio-presence">
      {img ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={img} alt="" />
      ) : (
        <span className="bio-presence-ph" aria-hidden>
          <svg viewBox="0 0 24 24"><path d="M7 7h10a5 5 0 0 1 0 10c-1.4 0-2.2-.7-3-1.5h-4C9.2 16.3 8.4 17 7 17A5 5 0 0 1 7 7Zm0 3v1.2H5.8v1.6H7V14h1.6v-1.2h1.2v-1.6H8.6V10H7Zm9 .5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm1.5 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" /></svg>
        </span>
      )}
      <div>
        <small>{labels.playing}</small>
        <strong>{a.name}</strong>
        {(a.details || a.state) && <span>{[a.details, a.state].filter(Boolean).join(" — ")}</span>}
      </div>
    </div>
  );
}

function Progress({ start, end }: { start: number; end: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const pct = Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  return (
    <i className="bio-progress">
      <b style={{ width: `${pct}%` }} />
    </i>
  );
}
