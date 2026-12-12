"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type TargetAndTransition } from "motion/react";
import type { BioSettings, EntryAnimation, NameFont } from "@/lib/settings";
import { hexToRgb } from "@/lib/settings";
import type { BadgeId } from "@/lib/badges";
import { useI18n } from "@/lib/i18n/client";
import BgEffects from "./BgEffects";
import NameText from "./NameText";
import Typewriter from "./Typewriter";
import BadgeIcon from "./BadgeIcon";
import AvatarFrame from "./AvatarFrame";
import CursorFX from "./CursorFX";
import Widgets from "./Widgets";
import Visualizer from "./Visualizer";
import NowPlaying from "./NowPlaying";
import { useAudioEngine } from "./useAudioEngine";
import { useTabTitle } from "./useTabTitle";
import { activityImage, useLanyard, type LanyardData } from "./useLanyard";
import GameCards from "./GameCards";
import LinkIcons from "./LinkIcons";
import { AboutSection, CrewSection, MusicSection, ScrollHint } from "./BioSections";
import { PAGE_MS, usePager } from "./usePager";
import type { CrewCard } from "@/lib/crew-shared";

export type BioViewData = {
  slug: string;
  settings: BioSettings;
  user: { id: string; name: string; avatar: string; banner?: string | null };
  badges: BadgeId[];
  viewCount: number;
  createdAt: string;
  crew?: CrewCard | null;
};

type Mode = "page" | "preview" | "demo";

const FONT_MAP: Record<Exclude<NameFont, "inherit">, string> = {
  onest: "var(--f-body)",
  unbounded: "var(--f-display)",
  mono: "var(--f-mono)",
  serif: '"Iowan Old Style", "Palatino Linotype", Georgia, "Times New Roman", serif',
  russo: '"Russo One", var(--f-display)',
  pixel: '"Press Start 2P", var(--f-mono)',
  script: '"Pacifico", cursive',
  glitch: '"Rubik Glitch", var(--f-display)',
};

const ease = [0.16, 1, 0.3, 1] as const;

export const ENTRY: Record<EntryAnimation, { hidden: TargetAndTransition; shown: TargetAndTransition }> = {
  fade: {
    hidden: { opacity: 0, y: 24, scale: 0.97, filter: "blur(8px)" },
    shown: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transition: { duration: 0.9, ease } },
  },
  zoom: {
    hidden: { opacity: 0, scale: 0.55, filter: "blur(14px)" },
    shown: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { type: "spring", stiffness: 140, damping: 16 } },
  },
  slide: {
    hidden: { opacity: 0, y: 160 },
    shown: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 110, damping: 17 } },
  },
  flip: {
    hidden: { opacity: 0, rotateX: -85, y: 40, transformPerspective: 900 },
    shown: { opacity: 1, rotateX: 0, y: 0, transformPerspective: 900, transition: { duration: 1.1, ease } },
  },
  glitch: {
    hidden: { opacity: 0, x: 0, skewX: 0 },
    shown: {
      opacity: [0, 1, 0.2, 1, 0.5, 1],
      x: [0, -18, 14, -8, 4, 0],
      skewX: [0, 18, -12, 6, -2, 0],
      filter: ["hue-rotate(0deg)", "hue-rotate(90deg)", "hue-rotate(-60deg)", "hue-rotate(30deg)", "hue-rotate(0deg)", "hue-rotate(0deg)"],
      transition: { duration: 0.7, times: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    },
  },
};

export default function BioView({
  data,
  mode,
  presence: presenceOverride,
  startPage,
}: {
  data: BioViewData;
  mode: Mode;
  presence?: LanyardData | null;
  /** preview only: open this screen ("about", "music", "crew") */
  startPage?: string;
}) {
  const { t, locale } = useI18n();
  const s = data.settings;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lanyard = useLanyard(mode === "demo" ? null : data.user.id, s.discordPresence && mode !== "demo");
  const presence = presenceOverride !== undefined ? presenceOverride : s.discordPresence ? lanyard : null;

  const [entered, setEntered] = useState(mode !== "page" || !s.enterScreen);
  const [volume, setVolume] = useState(s.volume);
  const counted = useRef(false);
  useEffect(() => setVolume(s.volume), [s.volume]);

  // songs switched off in the panel stay in the playlist but are not played here
  const tracks = useMemo(() => s.tracks.filter((x) => !x.hidden), [s.tracks]);

  const engine = useAudioEngine({
    tracks,
    playMode: s.playMode,
    volume,
    live: mode === "page",
    reactive: s.audioReactive,
    simulate: mode === "preview" && tracks.length > 0,
    analyse: s.nowPlaying && tracks.length > 0 && mode !== "demo",
    rootRef,
  });

  const avatar = s.avatarUrl || data.user.avatar;
  useTabTitle(mode === "page", s.tabTitle, s.tabAnimation, s.tabAvatar ? avatar : null);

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
      engine.play(); // browsers may block this until the first click
    }
  }, [mode, s.enterScreen]); // eslint-disable-line react-hooks/exhaustive-deps

  const enter = () => {
    setEntered(true);
    countView();
    engine.play();
  };

  // tilt + parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 160, damping: 18 });
  const bgx = useSpring(useTransform(mx, [-0.5, 0.5], [26, -26]), { stiffness: 60, damping: 20 });
  const bgy = useSpring(useTransform(my, [-0.5, 0.5], [20, -20]), { stiffness: 60, damping: 20 });
  const cx = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 80, damping: 20 });
  const cy = useSpring(useTransform(my, [-0.5, 0.5], [-8, 8]), { stiffness: 80, damping: 20 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if ((!s.tilt && !s.parallax) || e.pointerType === "touch") return;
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
  const banner = s.bannerUrl || (s.discordBanner ? data.user.banner : null) || null;
  const shownBadges = s.showBadges ? data.badges.filter((b) => !s.hiddenBadges.includes(b)) : [];
  const joined = new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : locale === "pl" ? "pl-PL" : "en-GB", { month: "short", year: "numeric" }).format(new Date(data.createdAt));
  const status = presence?.discord_status;
  const custom = presence?.activities.find((a) => a.type === 4)?.state;
  const gradientName = s.nameGradient && s.nameEffect !== "rainbow" && s.nameEffect !== "shine";
  const nameStyle = {
    fontFamily: s.nameFont === "inherit" ? undefined : FONT_MAP[s.nameFont],
    ...(gradientName ? { backgroundImage: `linear-gradient(90deg, ${s.nameColors.join(", ")})` } : {}),
  } as CSSProperties;
  const reactive = s.audioReactive && tracks.length > 0 && mode !== "demo";
  const musicSection = tracks.length > 0 && s.showPlayer && mode !== "demo";
  const crewSection = !!data.crew && s.showCrew && mode !== "demo";
  const aboutSection = mode !== "demo" && (s.aboutClock || s.aboutItems.some((x) => x.label || x.text));
  const pages = [
    { key: "main", label: t.bio.pages.profile },
    ...(aboutSection ? [{ key: "about", label: s.aboutTitle || t.bio.about.defaultTitle }] : []),
    ...(musicSection ? [{ key: "music", label: engine.current?.title || t.bio.music }] : []),
    ...(crewSection ? [{ key: "crew", label: data.crew!.name }] : []),
  ];
  const pager = usePager({ count: pages.length, enabled: entered && mode !== "demo", stageRef: rootRef, keyboard: mode === "page" });
  const pageOf = (k: string) => pages.findIndex((p) => p.key === k);
  const miniPlayer = s.nowPlaying && tracks.length > 0 && mode !== "demo";

  // a card taller than the window: the "next screen" hint goes under it instead of over it
  const mainRef = useRef<HTMLElement>(null);
  const [mainTall, setMainTall] = useState(false);
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const check = () => setMainTall(el.scrollHeight > el.clientHeight + 8);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    for (const c of Array.from(el.children)) ro.observe(c);
    check();
    return () => ro.disconnect();
  }, [entered, pages.length]);
  const startIndex = startPage ? pageOf(startPage) : -1;
  useEffect(() => {
    if (startIndex >= 0) pager.go(startIndex);
  }, [startIndex]); // eslint-disable-line react-hooks/exhaustive-deps
  const entry = ENTRY[s.entryAnimation];

  const card = (
    <div className={`bio-card layout-${s.layout} align-${s.align} ${s.glowBorder ? "glow" : ""} ${banner ? "has-banner" : ""}`}>
      {banner && (
        <div className="bio-banner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={banner} alt="" draggable={false} />
        </div>
      )}
      <div className="bio-head">
        <AvatarFrame src={avatar} frame={s.avatarFrame} shape={s.avatarShape}>
          {status && <span className={`bio-status st-${status}`} data-tip={t.bio.status[status]} />}
        </AvatarFrame>
        <div className="bio-id">
          <NameText
            name={name}
            effect={s.nameEffect}
            style={nameStyle}
            className={`${gradientName ? "name-grad" : ""} ${s.nameFont === "pixel" ? "name-pixel" : ""}`}
          />
          {custom && <p className="bio-custom">{custom}</p>}
          {shownBadges.length > 0 && (
            <ul className="bio-badges">
              {shownBadges.map((b, i) => (
                <motion.li key={b} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.06 }} data-tip={t.panel.badges.names[b]} tabIndex={0}>
                  <BadgeIcon id={b} />
                </motion.li>
              ))}
            </ul>
          )}
          {data.crew && s.showCrew && (
            <motion.a
              className="bio-crew"
              href={`/e/${data.crew.slug}`}
              target={mode === "page" ? undefined : "_blank"}
              rel="noopener"
              style={{ "--crew": data.crew.color, "--crew-rgb": hexToRgb(data.crew.color) } as CSSProperties}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              data-tip={t.bio.tips.crew}
              onClick={(e) => {
                if (!crewSection) return;
                e.preventDefault();
                pager.go(pageOf("crew"));
              }}
            >
              {data.crew.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={data.crew.logoUrl} alt="" />
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" /></svg>
              )}
              <b>{data.crew.tag}</b>
              <span>{data.crew.name}</span>
            </motion.a>
          )}
        </div>
      </div>

      {s.description && (
        <p className="bio-desc">{s.typewriterDescription && entered ? <Typewriter text={s.description} speed={35} /> : s.description}</p>
      )}

      {s.linksPosition === "card" && <LinkIcons links={s.links} position="card" color={s.linksColor} opacity={s.linksOpacity} mode={mode} show={entered} />}

      {(s.location || s.showViews || s.showJoinDate) && (
        <div className="bio-meta">
          {s.location && (
            <span data-tip={t.bio.tips.location}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" /></svg>
              {s.location}
            </span>
          )}
          {s.showViews && (
            <span data-tip={t.bio.tips.views}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M12 5C6.5 5 2.7 9.6 1.5 12c1.2 2.4 5 7 10.5 7s9.3-4.6 10.5-7C21.3 9.6 17.5 5 12 5Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z" /></svg>
              {data.viewCount.toLocaleString(locale)} {t.bio.views}
            </span>
          )}
          {s.showJoinDate && (
            <span data-tip={t.bio.tips.joined}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M7 2v2H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7Zm-2 7h14v10H5V9Z" /></svg>
              {t.bio.joined} {joined}
            </span>
          )}
        </div>
      )}

      {presence && <Presence p={presence} labels={t.bio} />}
      {s.games.length > 0 && <GameCards games={s.games} slug={data.slug} mode={mode} />}
      {mode !== "demo" && <Widgets s={s} />}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`bio-root mode-${mode} ${entered ? "is-in" : ""} ${reactive ? "reactive" : ""} ${miniPlayer ? "has-np" : ""} ${pager.index === pages.length - 1 ? "on-last" : ""}`}
      style={style}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.div
        className="bio-bg"
        style={{ filter: s.bgBlur ? `blur(${s.bgBlur}px)` : undefined, ...(s.parallax ? { x: bgx, y: bgy, scale: 1.06 } : {}) }}
      >
        {s.backgroundUrl && s.backgroundType === "video" ? (
          <video key={s.backgroundUrl} src={s.backgroundUrl} autoPlay muted loop playsInline />
        ) : s.backgroundUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.backgroundUrl} alt="" />
        ) : (
          <div className="bio-bg-fallback" />
        )}
      </motion.div>
      <div className="bio-dim" style={{ opacity: s.bgDim / 100 }} />
      <BgEffects effect={s.bgEffect} accent={s.accent} energy={reactive ? engine.energy : undefined} />

      <div className="bio-stage" ref={stageRef}>
        <motion.div className="bio-pages" animate={{ y: `${-pager.index * 100}%` }} transition={{ duration: PAGE_MS / 1000, ease: [0.76, 0, 0.24, 1] }}>
          <section ref={mainRef} className="bio-sec bio-sec-main" aria-hidden={pager.index !== 0 || undefined}>
            {s.linksPosition !== "card" && mode !== "demo" && (
              <LinkIcons links={s.links} position={s.linksPosition} color={s.linksColor} opacity={s.linksOpacity} mode={mode} show={entered} className="is-inline" />
            )}
            <motion.div className="bio-parallax" style={s.parallax ? { x: cx, y: cy } : undefined}>
              <motion.div
                key={mode === "preview" ? s.entryAnimation : "entry"}
                className="bio-entry"
                initial={entry.hidden}
                animate={entered ? entry.shown : entry.hidden}
              >
                <motion.div className="bio-tilt" style={s.tilt ? { rotateX: rx, rotateY: ry } : undefined}>
                  {card}
                </motion.div>
              </motion.div>
            </motion.div>
            {pages.length > 1 && <ScrollHint show={entered && pager.index === 0} onClick={() => pager.go(1)} label={pages[1].label} inline={mainTall} />}
          </section>

          {aboutSection && (
            <section className="bio-sec" aria-hidden={pager.index !== pageOf("about") || undefined}>
              <AboutSection title={s.aboutTitle} items={s.aboutItems} clock={s.aboutClock} timezone={s.timezone} active={pager.index === pageOf("about")} />
            </section>
          )}

          {musicSection && (
            <section className="bio-sec" aria-hidden={pager.index !== pageOf("music") || undefined}>
              <div className="bio-fill">
                <MusicSection
                  engine={engine}
                  tracks={tracks}
                  volume={volume}
                  onVolume={setVolume}
                  live={mode === "page"}
                  simulated={mode === "preview"}
                  active={pager.index === pageOf("music")}
                >
                  {reactive && s.visualizer && <Visualizer freq={engine.freq} accent={s.accent} />}
                </MusicSection>
              </div>
            </section>
          )}

          {crewSection && (
            <section className="bio-sec" aria-hidden={pager.index !== pageOf("crew") || undefined}>
              <div className="bio-fill">
                <CrewSection crew={data.crew!} active={pager.index === pageOf("crew")} mode={mode} />
              </div>
            </section>
          )}
        </motion.div>
      </div>

      {pages.length > 1 && (
        <motion.nav
          className={`bio-dots ${s.linksPosition === "right" ? "on-left" : ""}`}
          aria-label={t.bio.pages.nav}
          initial={{ opacity: 0 }}
          animate={{ opacity: entered ? 1 : 0 }}
          transition={{ delay: 0.8 }}
        >
          {pages.map((p, i) => (
            <button
              key={p.key}
              type="button"
              className={pager.index === i ? "on" : ""}
              onClick={() => pager.go(i)}
              aria-label={p.label}
              aria-current={pager.index === i ? "true" : undefined}
              data-tip={p.label}
              data-tip-pos={s.linksPosition === "right" ? "right" : "left"}
            >
              <i />
            </button>
          ))}
        </motion.nav>
      )}

      {s.linksPosition !== "card" && mode !== "demo" && (
        <LinkIcons links={s.links} position={s.linksPosition} color={s.linksColor} opacity={s.linksOpacity} mode={mode} show={entered} className="is-overlay" />
      )}

      {miniPlayer && (
        <NowPlaying
          show={entered && pager.index !== pageOf("music")}
          track={engine.current}
          playing={engine.playing || mode === "preview"}
          spectrum={engine.spectrum}
          freq={engine.freq}
          onOpen={musicSection ? () => pager.go(pageOf("music")) : undefined}
        />
      )}

      {mode !== "demo" && <CursorFX trail={s.cursorTrail} click={s.clickEffect} accent={s.accent} rootRef={rootRef} />}

      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      {mode === "page" && engine.audioProps && <audio {...engine.audioProps} />}

      {mode === "page" && (
        <a className="bio-made" href="/" target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-256.png" alt="" width={16} height={16} />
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
            transition={{ duration: 0.8, ease }}
          >
            <motion.span
              initial={{ opacity: 0, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, letterSpacing: "0.08em" }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 1.1, ease }}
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
