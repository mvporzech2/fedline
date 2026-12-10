"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { BioData } from "@/lib/data";
import {
  AVATAR_FRAMES,
  AVATAR_SHAPES,
  BG_EFFECTS,
  CLICK_EFFECTS,
  COLOR_PRESETS,
  CURSOR_TRAILS,
  ENTRY_ANIMATIONS,
  FONTS,
  LAYOUTS,
  NAME_EFFECTS,
  NAME_FONTS,
  TAB_ANIMATIONS,
  THEMES,
  WIDGET_BORDERS,
  exportTheme,
  hexToRgb,
  importTheme,
  type BioSettings,
  type Layout,
} from "@/lib/settings";
import BioView from "@/components/bio/BioView";
import Uploader from "./Uploader";
import PlaylistEditor from "./PlaylistEditor";
import PremiumGate from "./PremiumGate";
import { ChipGrid, ColorInput, Field, Segmented, Slider, TextInput, Toggle } from "./controls";

type Sec = "assets" | "profile" | "effects" | "colors" | "layout" | "widgets" | "themes" | "extras";
const SECS: Sec[] = ["assets", "profile", "effects", "colors", "layout", "widgets", "themes", "extras"];
const PREMIUM_SECS: Sec[] = ["widgets"];
const ease = [0.16, 1, 0.3, 1] as const;

const NAME_FONT_CSS: Record<string, string> = {
  inherit: "inherit",
  onest: "var(--f-body)",
  unbounded: "var(--f-display)",
  mono: "var(--f-mono)",
  serif: "Georgia, serif",
  russo: '"Russo One"',
  pixel: '"Press Start 2P"',
  script: '"Pacifico"',
  glitch: '"Rubik Glitch"',
};

const BG_ICON: Record<string, string> = {
  none: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-6.3 5.1 11.2 11.2A8 8 0 0 1 5.7 7.1Zm12.6 9.8L7.1 5.7a8 8 0 0 1 11.2 11.2Z",
  embers: "M12 2c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.7 1.5-3.6C9.6 9 10.6 9.8 11 11c.8-2.8-.4-6.2 1-9Zm-6 12c0 3.3 2.7 6 6 6s6-2.7 6-6c-.2 3.5-2.6 5.5-6 5.5S6.2 17.5 6 14Z",
  particles: "M5 6a2 2 0 1 0 0-.1ZM18 4a2 2 0 1 0 0 .1ZM12 12a2 2 0 1 0 0 .1ZM6 19a2 2 0 1 0 0 .1ZM19 17a2 2 0 1 0 0 .1Z",
  snow: "M11 2h2v4.2l2.6-2.6 1.4 1.4-4 4V11h1.9l4-4 1.4 1.4-2.6 2.6H22v2h-4.2l2.6 2.6-1.4 1.4-4-4H13v1.9l4 4-1.4 1.4-2.6-2.6V22h-2v-4.2l-2.6 2.6L7 19l4-4V13H9.1l-4 4-1.4-1.4L6.2 13H2v-2h4.2L3.6 8.4 5 7l4 4H11V9.1l-4-4L8.4 3.6 11 6.2V2Z",
  rain: "M7 3h2l-3 8H4l3-8Zm6 0h2l-3 8h-2l3-8Zm6 0h2l-3 8h-2l3-8ZM7 13h2l-3 8H4l3-8Zm6 0h2l-3 8h-2l3-8Zm6 0h2l-3 8h-2l3-8Z",
  stars: "M12 2.5 14.9 8.6l6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.4l6.6-.8L12 2.5Z",
  matrix: "M4 3h2v4H4V3Zm0 6h2v2H4V9Zm0 4h2v8H4v-8Zm5-8h2v6H9V5Zm0 8h2v2H9v-2Zm5-10h2v3h-2V3Zm0 5h2v8h-2V8Zm5 3h2v2h-2v-2Zm0 4h2v6h-2v-6Z",
};

const FALLBACK_TZ = ["Europe/Warsaw", "Europe/Kyiv", "Europe/London", "Europe/Berlin", "Europe/Paris", "America/New_York", "America/Chicago", "America/Los_Angeles", "Asia/Tokyo", "Asia/Dubai", "Australia/Sydney", "UTC"];

function LayoutSketch({ l }: { l: Layout }) {
  return (
    <svg viewBox="0 0 60 44" className="layout-sketch" aria-hidden>
      {l === "card" && (
        <>
          <rect x="15" y="5" width="30" height="34" rx="4" className="s-card" />
          <circle cx="30" cy="14" r="5" className="s-acc" />
          <rect x="22" y="22" width="16" height="3" rx="1.5" className="s-txt" />
          <rect x="19" y="28" width="22" height="2" rx="1" className="s-dim" />
          <rect x="21" y="32" width="18" height="2" rx="1" className="s-dim" />
        </>
      )}
      {l === "minimal" && (
        <>
          <circle cx="30" cy="13" r="5" className="s-acc" />
          <rect x="18" y="21" width="24" height="5" rx="2" className="s-txt" />
          <rect x="20" y="30" width="20" height="2" rx="1" className="s-dim" />
        </>
      )}
      {l === "split" && (
        <>
          <rect x="6" y="10" width="48" height="24" rx="4" className="s-card" />
          <circle cx="17" cy="22" r="6" className="s-acc" />
          <rect x="27" y="16" width="20" height="3" rx="1.5" className="s-txt" />
          <rect x="27" y="22" width="22" height="2" rx="1" className="s-dim" />
          <rect x="27" y="26" width="16" height="2" rx="1" className="s-dim" />
        </>
      )}
      {l === "stack" && (
        <>
          <rect x="13" y="12" width="34" height="28" rx="4" className="s-card" />
          <circle cx="30" cy="12" r="7" className="s-acc" />
          <rect x="22" y="23" width="16" height="3" rx="1.5" className="s-txt" />
          <rect x="19" y="30" width="22" height="2" rx="1" className="s-dim" />
        </>
      )}
    </svg>
  );
}

export default function Customize({
  bio,
  update,
  premium,
  onUpgrade,
}: {
  bio: BioData;
  update: (p: Partial<BioSettings>, immediate?: boolean) => void;
  premium: boolean;
  onUpgrade: () => void;
}) {
  const { t } = useI18n();
  const c = t.panel.customize;
  const s = bio.settings;
  const [sec, setSec] = useState<Sec>("assets");
  const [toast, setToast] = useState<string | null>(null);
  const accentVars = { "--accent": s.accent, "--accent-rgb": hexToRgb(s.accent), "--txt": s.text, "--txt-rgb": hexToRgb(s.text) } as CSSProperties;

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(id);
  }, [toast]);

  return (
    <div className="cz">
      <div className="cz-controls">
        <div className="cz-tabs" role="tablist">
          {SECS.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={sec === k} onClick={() => setSec(k)}>
              {sec === k && <motion.span layoutId="cz-tab" className="cz-tab-pill" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
              <span>
                {c.sections[k]}
                {PREMIUM_SECS.includes(k) && (
                  <svg className="cz-tab-crown" viewBox="0 0 24 24" aria-hidden><path d="M5 16 3 5l5.5 4L12 3l3.5 6L21 5l-2 11H5Zm0 2h14v3H5v-3Z" /></svg>
                )}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={sec} className="cz-pane" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.35, ease }}>
            {sec === "assets" && (
              <div className="cz-assets">
                <Uploader
                  kind="background"
                  label={c.assets.background}
                  hint={c.assets.backgroundHint}
                  value={s.backgroundUrl}
                  isVideo={s.backgroundType === "video"}
                  onUploaded={(url, f) => update({ backgroundUrl: url, backgroundType: f.type.startsWith("video") ? "video" : "image" }, true)}
                  onRemove={() => update({ backgroundUrl: null, backgroundType: null }, true)}
                />
                <div className="cz-col">
                  <Uploader
                    kind="banner"
                    label={c.assets.banner}
                    hint={c.assets.bannerHint}
                    value={s.bannerUrl}
                    onUploaded={(url) => update({ bannerUrl: url }, true)}
                    onRemove={() => update({ bannerUrl: null }, true)}
                  />
                  <Toggle label={c.assets.discordBanner} hint={c.assets.discordBannerHint} checked={s.discordBanner} onChange={(v) => update({ discordBanner: v })} />
                </div>
                <Uploader
                  kind="avatar"
                  crop="circle"
                  label={c.assets.avatar}
                  hint={c.assets.avatarHint}
                  value={s.avatarUrl}
                  onUploaded={(url) => update({ avatarUrl: url }, true)}
                  onRemove={() => update({ avatarUrl: null }, true)}
                />
                <Uploader
                  kind="cursor"
                  label={c.assets.cursor}
                  hint={c.assets.cursorHint}
                  value={s.cursorUrl}
                  onUploaded={(url) => update({ cursorUrl: url }, true)}
                  onRemove={() => update({ cursorUrl: null }, true)}
                />
                <div className="cz-wide">
                  <PlaylistEditor s={s} update={update} />
                </div>
              </div>
            )}

            {sec === "profile" && (
              <div className="cz-stack">
                <Field label={c.profile.displayName} hint={c.profile.displayNameHint} htmlFor="cz-name">
                  <TextInput id="cz-name" value={s.displayName} max={32} placeholder={bio.user.name} onChange={(v) => update({ displayName: v })} />
                </Field>
                <Field label={c.profile.description} htmlFor="cz-desc">
                  <TextInput id="cz-desc" value={s.description} max={240} multiline onChange={(v) => update({ description: v })} />
                </Field>
                <Field label={c.profile.location} htmlFor="cz-loc">
                  <TextInput id="cz-loc" value={s.location} max={40} onChange={(v) => update({ location: v })} />
                </Field>
                <Toggle label={c.profile.typewriter} checked={s.typewriterDescription} onChange={(v) => update({ typewriterDescription: v })} />
              </div>
            )}

            {sec === "effects" && (
              <div className="cz-stack">
                <Field label={c.effects.background}>
                  <ChipGrid
                    label={c.effects.background}
                    value={s.bgEffect}
                    options={BG_EFFECTS}
                    onChange={(v) => update({ bgEffect: v })}
                    render={(v) => (
                      <>
                        <svg viewBox="0 0 24 24" className="chip-ico" aria-hidden><path d={BG_ICON[v]} /></svg>
                        <span>{c.effects.bg[v]}</span>
                      </>
                    )}
                  />
                </Field>
                <Slider label={c.effects.dim} value={s.bgDim} max={90} unit="%" onChange={(v) => update({ bgDim: v })} />
                <Slider label={c.effects.blur} value={s.bgBlur} max={20} unit="px" onChange={(v) => update({ bgBlur: v })} />

                <div className="cz-group">
                  <h3>{c.effects.music}</h3>
                  <Toggle label={c.effects.reactive} hint={c.effects.reactiveHint} checked={s.audioReactive} onChange={(v) => update({ audioReactive: v })} />
                  <Toggle label={c.effects.visualizer} checked={s.visualizer} onChange={(v) => update({ visualizer: v })} />
                </div>

                <div className="cz-group">
                  <h3>{c.effects.name}</h3>
                  <div style={accentVars}>
                    <ChipGrid
                      label={c.effects.name}
                      value={s.nameEffect}
                      options={NAME_EFFECTS}
                      onChange={(v) => update({ nameEffect: v })}
                      render={(v) => (
                        <>
                          <span className={`chip-name fx-${v === "typewriter" || v === "sparkle" ? "none" : v}`} data-text="Aa">Aa</span>
                          <span>{c.effects.nm[v]}</span>
                        </>
                      )}
                    />
                  </div>
                  <Toggle label={c.effects.nameGradient} checked={s.nameGradient} onChange={(v) => update({ nameGradient: v })} />
                  <AnimatePresence initial={false}>
                    {s.nameGradient && (
                      <motion.div className="grad-edit" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }}>
                        <div className="grad-preview" style={{ backgroundImage: `linear-gradient(90deg, ${s.nameColors.join(", ")})` }} />
                        <div className="color-grid">
                          {s.nameColors.map((col, i) => (
                            <ColorInput
                              key={i}
                              label={`${c.effects.nameColors} ${i + 1}`}
                              value={col}
                              onChange={(v) => update({ nameColors: s.nameColors.map((x, k) => (k === i ? v : x)) })}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          className="link-btn"
                          onClick={() => update({ nameColors: s.nameColors.length < 3 ? [...s.nameColors, s.accent] : s.nameColors.slice(0, 2) })}
                        >
                          {s.nameColors.length < 3 ? c.effects.addColor : c.effects.removeColor}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <Field label={c.effects.nameFont}>
                    <div className="font-grid" role="radiogroup" aria-label={c.effects.nameFont}>
                      {NAME_FONTS.map((f) => (
                        <button key={f} type="button" role="radio" aria-checked={s.nameFont === f} className={`font-opt ${s.nameFont === f ? "on" : ""}`} onClick={() => update({ nameFont: f })}>
                          {s.nameFont === f && <motion.span layoutId="font-ring" className="chip-ring" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                          <b style={{ fontFamily: NAME_FONT_CSS[f], fontSize: f === "pixel" ? 11 : undefined }}>{(s.displayName || bio.user.name).slice(0, 10) || "Aa"}</b>
                          <span>{c.effects.nameFonts[f]}</span>
                        </button>
                      ))}
                    </div>
                  </Field>
                </div>

                <PremiumGate premium={premium} title={`${c.effects.cursorTrail} · ${c.effects.entry}`} onUpgrade={onUpgrade}>
                  <Field label={c.effects.cursorTrail}>
                    <Segmented label={c.effects.cursorTrail} value={s.cursorTrail} onChange={(v) => update({ cursorTrail: v })} options={CURSOR_TRAILS.map((v) => ({ value: v, label: c.effects.trails[v] }))} />
                  </Field>
                  <Field label={c.effects.clickEffect}>
                    <Segmented label={c.effects.clickEffect} value={s.clickEffect} onChange={(v) => update({ clickEffect: v })} options={CLICK_EFFECTS.map((v) => ({ value: v, label: c.effects.clicks[v] }))} />
                  </Field>
                  <Field label={c.effects.entry}>
                    <Segmented label={c.effects.entry} value={s.entryAnimation} onChange={(v) => update({ entryAnimation: v })} options={ENTRY_ANIMATIONS.map((v) => ({ value: v, label: c.effects.entries[v] }))} />
                  </Field>
                  <Toggle label={c.effects.parallax} hint={c.effects.parallaxHint} checked={s.parallax} onChange={(v) => update({ parallax: v })} />
                </PremiumGate>
              </div>
            )}

            {sec === "colors" && (
              <div className="cz-stack">
                <Field label={c.colors.presets}>
                  <div className="presets">
                    {COLOR_PRESETS.map((p) => {
                      const on = p.accent === s.accent && p.cardColor === s.cardColor;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`preset ${on ? "on" : ""}`}
                          onClick={() => update({ accent: p.accent, text: p.text, cardColor: p.cardColor, pageColor: p.pageColor })}
                          style={{ "--a": p.accent, "--c": p.cardColor } as CSSProperties}
                        >
                          <i />
                          <span>{c.colors.presetNames[p.id as keyof typeof c.colors.presetNames]}</span>
                        </button>
                      );
                    })}
                  </div>
                </Field>
                <div className="color-grid">
                  <ColorInput label={c.colors.accent} value={s.accent} onChange={(v) => update({ accent: v })} />
                  <ColorInput label={c.colors.text} value={s.text} onChange={(v) => update({ text: v })} />
                  <ColorInput label={c.colors.card} value={s.cardColor} onChange={(v) => update({ cardColor: v })} />
                  <ColorInput label={c.colors.page} value={s.pageColor} onChange={(v) => update({ pageColor: v })} />
                </div>
                <Slider label={c.colors.cardOpacity} value={s.cardOpacity} unit="%" onChange={(v) => update({ cardOpacity: v })} />
              </div>
            )}

            {sec === "layout" && (
              <div className="cz-stack">
                <Field label={c.layout.layout}>
                  <div className="layouts" role="radiogroup" aria-label={c.layout.layout}>
                    {LAYOUTS.map((l) => (
                      <button key={l} type="button" role="radio" aria-checked={s.layout === l} className={`layout-opt ${s.layout === l ? "on" : ""}`} onClick={() => update({ layout: l })}>
                        {s.layout === l && <motion.span layoutId="layout-ring" className="chip-ring" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                        <LayoutSketch l={l} />
                        <span>{c.layout.layouts[l]}</span>
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label={c.layout.align}>
                  <Segmented label={c.layout.align} value={s.align} onChange={(v) => update({ align: v })} options={(["center", "left"] as const).map((v) => ({ value: v, label: c.layout.aligns[v] }))} />
                </Field>
                <Field label={c.layout.font}>
                  <Segmented label={c.layout.font} value={s.font} onChange={(v) => update({ font: v })} options={FONTS.map((v) => ({ value: v, label: c.layout.fonts[v] }))} />
                </Field>
                <Slider label={c.layout.radius} value={s.cardRadius} max={40} unit="px" onChange={(v) => update({ cardRadius: v })} />
                <Slider label={c.layout.cardBlur} value={s.cardBlur} max={30} unit="px" onChange={(v) => update({ cardBlur: v })} />
                <Toggle label={c.layout.tilt} checked={s.tilt} onChange={(v) => update({ tilt: v })} />
                <Toggle label={c.layout.glow} checked={s.glowBorder} onChange={(v) => update({ glowBorder: v })} />

                <PremiumGate premium={premium} title={c.layout.avatarFrame} onUpgrade={onUpgrade}>
                  <Field label={c.layout.avatarFrame}>
                    <div className="frame-grid" role="radiogroup" aria-label={c.layout.avatarFrame} style={accentVars}>
                      {AVATAR_FRAMES.map((f) => (
                        <button key={f} type="button" role="radio" aria-checked={s.avatarFrame === f} className="chip frame-opt" onClick={() => update({ avatarFrame: f })}>
                          {s.avatarFrame === f && <motion.span layoutId="frame-ring" className="chip-ring" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                          <span className={`mini-avatar bio-avatar shape-${s.avatarShape} frame-${f}`}>
                            {f === "spin" && <i className="fr-spin" />}
                            {f === "pulse" && <i className="fr-wave" />}
                            {f === "orbit" && (
                              <i className="fr-orbit">
                                <b />
                              </i>
                            )}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={s.avatarUrl || bio.user.avatar} alt="" />
                          </span>
                          <span>{c.layout.frames[f]}</span>
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label={c.layout.avatarShape}>
                    <Segmented label={c.layout.avatarShape} value={s.avatarShape} onChange={(v) => update({ avatarShape: v })} options={AVATAR_SHAPES.map((v) => ({ value: v, label: c.layout.shapes[v] }))} />
                  </Field>
                </PremiumGate>
              </div>
            )}

            {sec === "widgets" && <WidgetsPane s={s} update={update} premium={premium} onUpgrade={onUpgrade} />}

            {sec === "themes" && <ThemesPane s={s} update={update} onToast={setToast} />}

            {sec === "extras" && (
              <div className="cz-stack">
                <Toggle label={c.extras.enter} hint={c.extras.enterHint} checked={s.enterScreen} onChange={(v) => update({ enterScreen: v })} />
                {s.enterScreen && (
                  <Field label={c.extras.enterText} htmlFor="cz-enter">
                    <TextInput id="cz-enter" value={s.enterText} max={40} placeholder={t.bio.enter} onChange={(v) => update({ enterText: v })} />
                  </Field>
                )}
                <Slider label={c.extras.volume} value={s.volume} unit="%" onChange={(v) => update({ volume: v })} />
                <Toggle label={c.extras.player} checked={s.showPlayer} onChange={(v) => update({ showPlayer: v })} />
                <Toggle label={c.extras.nowPlaying} hint={c.extras.nowPlayingHint} checked={s.nowPlaying} onChange={(v) => update({ nowPlaying: v })} />
                <Toggle label={c.extras.presence} hint={c.extras.presenceHint} checked={s.discordPresence} onChange={(v) => update({ discordPresence: v })} />
                <Toggle label={c.extras.badges} checked={s.showBadges} onChange={(v) => update({ showBadges: v })} />
                <Toggle label={c.extras.views} checked={s.showViews} onChange={(v) => update({ showViews: v })} />
                <Toggle label={c.extras.joined} checked={s.showJoinDate} onChange={(v) => update({ showJoinDate: v })} />
                <div className="cz-group">
                  <h3>{c.extras.tabTitle}</h3>
                  <Field label={c.extras.tabTitle} hint={c.extras.tabTitleHint} htmlFor="cz-tab">
                    <TextInput id="cz-tab" value={s.tabTitle} max={50} placeholder={s.displayName || bio.user.name} onChange={(v) => update({ tabTitle: v })} />
                  </Field>
                  <Field label={c.extras.tabAnimation}>
                    <Segmented label={c.extras.tabAnimation} value={s.tabAnimation} onChange={(v) => update({ tabAnimation: v })} options={TAB_ANIMATIONS.map((v) => ({ value: v, label: c.extras.tabAnims[v] }))} />
                  </Field>
                  <Toggle label={c.extras.tabAvatar} checked={s.tabAvatar} onChange={(v) => update({ tabAvatar: v })} />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="cz-preview">
        <div className="cz-preview-head">
          <strong>{c.preview}</strong>
          <small>{c.previewNote}</small>
        </div>
        <div className="cz-frame">
          <BioView data={bio} mode="preview" />
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" initial={{ opacity: 0, y: 20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 10, x: "-50%" }} role="status">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function WidgetsPane({
  s,
  update,
  premium,
  onUpgrade,
}: {
  s: BioSettings;
  update: (p: Partial<BioSettings>, immediate?: boolean) => void;
  premium: boolean;
  onUpgrade: () => void;
}) {
  const { t } = useI18n();
  const w = t.panel.customize.widgets;
  const [quotes, setQuotes] = useState(s.quotes.join("\n"));
  const zones = useMemo(() => {
    try {
      const all = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone");
      return all && all.length ? all : FALLBACK_TZ;
    } catch {
      return FALLBACK_TZ;
    }
  }, []);
  return (
    <div className="cz-stack">
      <PremiumGate premium={premium} title={t.panel.premium.features.widgets.t} onUpgrade={onUpgrade}>
        <Field label={w.invite} hint={w.inviteHint} htmlFor="cz-invite">
          <TextInput id="cz-invite" value={s.inviteCode} max={60} placeholder="discord.gg/…" onChange={(v) => update({ inviteCode: v.trim() })} />
        </Field>
        <Toggle label={w.clock} checked={s.showClock} onChange={(v) => update({ showClock: v })} />
        {s.showClock && (
          <Field label={w.timezone} htmlFor="cz-tz">
            <select id="cz-tz" className="select" value={s.timezone} onChange={(e) => update({ timezone: e.target.value })}>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </Field>
        )}
        <div className="color-grid">
          <Field label={w.countdownLabel} hint={w.countdownLabelHint} htmlFor="cz-cd-label">
            <TextInput id="cz-cd-label" value={s.countdownLabel} max={40} onChange={(v) => update({ countdownLabel: v })} />
          </Field>
          <Field label={w.countdownDate} htmlFor="cz-cd-date">
            <div className="date-row">
              <input id="cz-cd-date" type="datetime-local" className="select" value={s.countdownDate} onChange={(e) => update({ countdownDate: e.target.value })} />
              {s.countdownDate && (
                <button type="button" className="link-btn" onClick={() => update({ countdownDate: "" })}>
                  {t.common.remove}
                </button>
              )}
            </div>
          </Field>
        </div>
        <div className="cz-group">
          <h3>{w.border}</h3>
          <ChipGrid
            label={w.border}
            value={s.widgetBorder}
            options={WIDGET_BORDERS}
            onChange={(v) => update({ widgetBorder: v })}
            render={(v) => (
              <>
                <span
                  className={`bwp bwp-${v}`}
                  style={{ "--bw-c": s.widgetBorderColor || s.accent, "--bw-rgb": hexToRgb(s.widgetBorderColor || s.accent) } as CSSProperties}
                  aria-hidden
                />
                {w.borders[v]}
              </>
            )}
          />
          {s.widgetBorder !== "none" && s.widgetBorder !== "subtle" && (
            <div className="bw-color-row">
              <ColorInput label={w.borderColor} value={s.widgetBorderColor || s.accent} onChange={(v) => update({ widgetBorderColor: v })} />
              {s.widgetBorderColor && (
                <button type="button" className="link-btn" onClick={() => update({ widgetBorderColor: "" })}>
                  {w.borderAccent}
                </button>
              )}
            </div>
          )}
          {s.widgetBorder !== "none" && (
            <Slider label={w.borderWidth} value={s.widgetBorderWidth} min={1} max={4} unit=" px" onChange={(v) => update({ widgetBorderWidth: v })} />
          )}
          <Slider
            label={w.radius}
            value={s.widgetRadius >= 0 ? s.widgetRadius : Math.round(s.cardRadius * 0.6)}
            min={0}
            max={32}
            unit=" px"
            onChange={(v) => update({ widgetRadius: v })}
          />
          {s.widgetRadius >= 0 && (
            <button type="button" className="link-btn" onClick={() => update({ widgetRadius: -1 })}>
              {w.radiusAuto}
            </button>
          )}
        </div>
        <Field label={w.quotes} hint={w.quotesHint} htmlFor="cz-quotes">
          <div className="text-input">
            <textarea
              id="cz-quotes"
              rows={4}
              value={quotes}
              onChange={(e) => {
                const lines = e.target.value.split("\n").slice(0, 5);
                setQuotes(lines.join("\n"));
                update({ quotes: lines.map((l) => l.trim().slice(0, 120)).filter(Boolean) });
              }}
            />
          </div>
        </Field>
      </PremiumGate>
    </div>
  );
}

function ThemesPane({ s, update, onToast }: { s: BioSettings; update: (p: Partial<BioSettings>, immediate?: boolean) => void; onToast: (m: string) => void }) {
  const { t } = useI18n();
  const th = t.panel.customize.themes;
  const code = exportTheme(s);
  const [input, setInput] = useState("");
  const [err, setErr] = useState(false);
  return (
    <div className="cz-stack">
      <div className="cz-group">
        <h3>{th.title}</h3>
        <p className="muted">{th.sub}</p>
        <div className="theme-grid">
          {THEMES.map((x, i) => (
            <motion.button
              key={x.id}
              type="button"
              className="theme-card"
              onClick={() => {
                update(x.settings, true);
                onToast(th.applied);
              }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, ease }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              style={{ "--a": x.preview[0], "--b": x.preview[1] } as CSSProperties}
            >
              <i className="theme-swatch">
                <b />
              </i>
              <span>{th.names[x.id as keyof typeof th.names]}</span>
            </motion.button>
          ))}
        </div>
      </div>
      <div className="cz-group">
        <h3>{th.exportTitle}</h3>
        <p className="muted">{th.exportBody}</p>
        <div className="code-row">
          <code>{code}</code>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigator.clipboard.writeText(code).then(() => onToast(t.common.copied)).catch(() => {})}
          >
            {th.copyCode}
          </button>
        </div>
      </div>
      <div className="cz-group">
        <h3>{th.importTitle}</h3>
        <div className="code-row">
          <input
            className="select"
            value={input}
            onChange={(e) => {
              setErr(false);
              setInput(e.target.value);
            }}
            placeholder={th.importPlaceholder}
            spellCheck={false}
          />
          <button
            type="button"
            className="btn btn-sm"
            disabled={!input.trim()}
            onClick={() => {
              const next = importTheme(input, s);
              if (!next) return setErr(true);
              update(next, true);
              setInput("");
              onToast(th.imported);
            }}
          >
            {th.importButton}
          </button>
        </div>
        {err && <p className="up-err" role="alert">{th.invalid}</p>}
      </div>
    </div>
  );
}
