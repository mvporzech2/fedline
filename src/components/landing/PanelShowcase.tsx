"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { PLATFORM_MAP, visibleHex } from "@/lib/platforms";
import { useI18n } from "@/lib/i18n/client";
import BadgeIcon from "@/components/bio/BadgeIcon";
import Reveal from "./Reveal";

type Tab = "account" | "customize" | "links";
const TABS: Tab[] = ["account", "customize", "links"];
const ease = [0.16, 1, 0.3, 1] as const;

export default function PanelShowcase() {
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>("account");
  const [auto, setAuto] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });

  useEffect(() => {
    if (!auto || !inView) return;
    const id = setInterval(() => setTab((v) => TABS[(TABS.indexOf(v) + 1) % TABS.length]), 5200);
    return () => clearInterval(id);
  }, [auto, inView]);

  return (
    <section id="panel" className="showcase" ref={ref}>
      <div className="showcase-head">
        <Reveal as="h2" className="h2">{t.landing.panelTitle}</Reveal>
        <Reveal as="p" delay={0.1} className="lede">{t.landing.panelBody}</Reveal>
      </div>

      <div className="showcase-body">
        <div className="showcase-tabs" role="tablist">
          {TABS.map((k) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => {
                setTab(k);
                setAuto(false);
              }}
              className="sc-tab"
            >
              <strong>{t.landing.panelTabs[k].t}</strong>
              <span>{t.landing.panelTabs[k].b}</span>
              {tab === k && (
                <motion.i layoutId="sc-tab-line" className="sc-tab-line" transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                  {auto && inView && <motion.b key={k} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 5.2, ease: "linear" }} />}
                </motion.i>
              )}
            </button>
          ))}
        </div>

        <Reveal className="window" delay={0.15}>
          <div className="window-bar" aria-hidden>
            <span className="device-dots"><i /><i /><i /></span>
            <span className="window-url">fedline.pl/panel</span>
          </div>
          <div className="window-inner">
            <aside className="window-side" aria-hidden>
              <span className="ws-logo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-256.png" alt="" width={20} height={20} />
                FedLine
              </span>
              {TABS.map((k) => (
                <span key={k} className={`ws-item ${tab === k ? "on" : ""}`}>
                  {tab === k && <motion.i layoutId="ws-pill" className="ws-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  {t.panel.nav[k]}
                </span>
              ))}
            </aside>
            <div className="window-main">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease }}
                  className="wm-pane"
                >
                  {tab === "account" && <AccountMock />}
                  {tab === "customize" && <CustomizeMock />}
                  {tab === "links" && <LinksMock />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const BARS = [12, 18, 9, 22, 30, 26, 41, 35, 28, 46, 52, 44, 61, 58];

function AccountMock() {
  const { t } = useI18n();
  return (
    <div className="mock-account">
      <div className="mock-subtabs">
        <b>{t.panel.nav.overview}</b>
        <span>{t.panel.nav.analytics}</span>
        <span>{t.panel.nav.badges}</span>
        <span>{t.panel.nav.settings}</span>
      </div>
      <div className="mock-stats">
        {[
          [t.panel.overview.totalViews, "4 821"],
          [t.panel.overview.today, "132"],
          [t.panel.overview.week, "906"],
        ].map(([l, v], i) => (
          <motion.div key={l} className="mock-stat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08, ease }}>
            <small>{l}</small>
            <strong>{v}</strong>
          </motion.div>
        ))}
      </div>
      <div className="mock-chart">
        {BARS.map((h, i) => (
          <motion.i key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ height: `${h + 30}%` }} transition={{ delay: 0.2 + i * 0.035, duration: 0.6, ease }} />
        ))}
      </div>
      <div className="mock-badges">
        {(["early", "premium", "og", "rising"] as const).map((b, i) => (
          <motion.span key={b} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + i * 0.07, type: "spring", stiffness: 400, damping: 20 }}>
            <BadgeIcon id={b} size={16} />
            {t.panel.badges.names[b]}
          </motion.span>
        ))}
      </div>
    </div>
  );
}

const SWATCHES = ["#ff2340", "#7cc7ff", "#a6ff3b", "#ff8fc2", "#f5b942"];

function CustomizeMock() {
  const { t } = useI18n();
  const [c, setC] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setC((v) => (v + 1) % SWATCHES.length), 1300);
    return () => clearInterval(id);
  }, []);
  const accent = SWATCHES[c];
  return (
    <div className="mock-custom">
      <div className="mock-controls">
        <div className="mock-row">
          <small>{t.panel.customize.colors.accent}</small>
          <div className="mock-swatches">
            {SWATCHES.map((s, i) => (
              <span key={s} style={{ background: s }}>
                {i === c && <motion.i layoutId="sw-ring" className="sw-ring" transition={{ type: "spring", stiffness: 500, damping: 30 }} />}
              </span>
            ))}
          </div>
        </div>
        <div className="mock-row">
          <small>{t.panel.customize.effects.dim}</small>
          <div className="mock-slider">
            <motion.b animate={{ width: ["20%", "70%", "45%"] }} transition={{ duration: 4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }} style={{ background: accent }} />
          </div>
        </div>
        <div className="mock-row inline">
          <small>{t.panel.customize.layout.tilt}</small>
          <span className={`mock-toggle ${c % 2 ? "on" : ""}`} style={{ "--a": accent } as React.CSSProperties}>
            <motion.i layout transition={{ type: "spring", stiffness: 500, damping: 30 }} />
          </span>
        </div>
        <div className="mock-row">
          <small>{t.panel.customize.effects.name}</small>
          <div className="mock-chips">
            {(["glow", "glitch", "rainbow"] as const).map((k, i) => (
              <span key={k} className={i === c % 3 ? "on" : ""} style={{ "--a": accent } as React.CSSProperties}>
                {t.panel.customize.effects.nm[k]}
              </span>
            ))}
          </div>
        </div>
      </div>
      <motion.div className="mock-preview" animate={{ "--a": accent } as never} transition={{ duration: 0.6 }}>
        <span className="mp-av" />
        <span className="mp-name" />
        <span className="mp-line" />
        <span className="mp-line short" />
      </motion.div>
    </div>
  );
}

function LinksMock() {
  const { t } = useI18n();
  const shown = ["tiktok", "discord", "youtube", "instagram", "twitch", "spotify", "x", "steam", "github", "soundcloud", "kick", "telegram"];
  return (
    <div className="mock-links">
      <div className="mock-link-grid" aria-hidden>
        {shown.map((id, i) => {
          const p = PLATFORM_MAP[id];
          return (
            <motion.span key={id} style={{ color: visibleHex(p.icon.hex) }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04, ease }}>
              <svg viewBox="0 0 24 24"><path d={p.icon.path} fill="currentColor" /></svg>
            </motion.span>
          );
        })}
      </div>
      <strong>{t.landing.panelTabs.links.t}</strong>
      <p>{t.landing.panelTabs.links.b}</p>
    </div>
  );
}
