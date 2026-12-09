"use client";
import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { BioData } from "@/lib/data";
import { BG_EFFECTS, COLOR_PRESETS, FONTS, LAYOUTS, NAME_EFFECTS, hexToRgb, type BioSettings, type Layout } from "@/lib/settings";
import BioView from "@/components/bio/BioView";
import Uploader from "./Uploader";
import { ChipGrid, ColorInput, Field, Segmented, Slider, TextInput, Toggle } from "./controls";

type Sec = "assets" | "profile" | "effects" | "colors" | "layout" | "extras";
const SECS: Sec[] = ["assets", "profile", "effects", "colors", "layout", "extras"];
const ease = [0.16, 1, 0.3, 1] as const;

const BG_ICON: Record<string, string> = {
  none: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-6.3 5.1 11.2 11.2A8 8 0 0 1 5.7 7.1Zm12.6 9.8L7.1 5.7a8 8 0 0 1 11.2 11.2Z",
  embers: "M12 2c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.7 1.5-3.6C9.6 9 10.6 9.8 11 11c.8-2.8-.4-6.2 1-9Zm-6 12c0 3.3 2.7 6 6 6s6-2.7 6-6c-.2 3.5-2.6 5.5-6 5.5S6.2 17.5 6 14Z",
  particles: "M5 6a2 2 0 1 0 0-.1ZM18 4a2 2 0 1 0 0 .1ZM12 12a2 2 0 1 0 0 .1ZM6 19a2 2 0 1 0 0 .1ZM19 17a2 2 0 1 0 0 .1Z",
  snow: "M11 2h2v4.2l2.6-2.6 1.4 1.4-4 4V11h1.9l4-4 1.4 1.4-2.6 2.6H22v2h-4.2l2.6 2.6-1.4 1.4-4-4H13v1.9l4 4-1.4 1.4-2.6-2.6V22h-2v-4.2l-2.6 2.6L7 19l4-4V13H9.1l-4 4-1.4-1.4L6.2 13H2v-2h4.2L3.6 8.4 5 7l4 4H11V9.1l-4-4L8.4 3.6 11 6.2V2Z",
  rain: "M7 3h2l-3 8H4l3-8Zm6 0h2l-3 8h-2l3-8Zm6 0h2l-3 8h-2l3-8ZM7 13h2l-3 8H4l3-8Zm6 0h2l-3 8h-2l3-8Zm6 0h2l-3 8h-2l3-8Z",
  stars: "M12 2.5 14.9 8.6l6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6L2.5 9.4l6.6-.8L12 2.5Z",
  matrix: "M4 3h2v4H4V3Zm0 6h2v2H4V9Zm0 4h2v8H4v-8Zm5-8h2v6H9V5Zm0 8h2v2H9v-2Zm5-10h2v3h-2V3Zm0 5h2v8h-2V8Zm5 3h2v2h-2v-2Zm0 4h2v6h-2v-6Z",
};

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

export default function Customize({ bio, update }: { bio: BioData; update: (p: Partial<BioSettings>, immediate?: boolean) => void }) {
  const { t } = useI18n();
  const c = t.panel.customize;
  const s = bio.settings;
  const [sec, setSec] = useState<Sec>("assets");
  const accentVars = { "--accent": s.accent, "--accent-rgb": hexToRgb(s.accent), "--txt": s.text, "--txt-rgb": hexToRgb(s.text) } as CSSProperties;

  return (
    <div className="cz">
      <div className="cz-controls">
        <div className="cz-tabs" role="tablist">
          {SECS.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={sec === k} onClick={() => setSec(k)}>
              {sec === k && <motion.span layoutId="cz-tab" className="cz-tab-pill" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
              <span>{c.sections[k]}</span>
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
                <Uploader
                  kind="audio"
                  label={c.assets.audio}
                  hint={c.assets.audioHint}
                  value={s.audioUrl}
                  onUploaded={(url, f) => update({ audioUrl: url, audioTitle: s.audioTitle || f.name.replace(/\.[^.]+$/, "").slice(0, 60) }, true)}
                  onRemove={() => update({ audioUrl: null }, true)}
                />
                <Uploader
                  kind="avatar"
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
                {s.audioUrl && (
                  <div className="cz-wide">
                    <Field label={c.assets.audioTitle} htmlFor="cz-audio-title">
                      <TextInput id="cz-audio-title" value={s.audioTitle} max={60} onChange={(v) => update({ audioTitle: v })} />
                    </Field>
                  </div>
                )}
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
                <Field label={c.effects.name}>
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
                </Field>
                <Slider label={c.effects.dim} value={s.bgDim} max={90} unit="%" onChange={(v) => update({ bgDim: v })} />
                <Slider label={c.effects.blur} value={s.bgBlur} max={20} unit="px" onChange={(v) => update({ bgBlur: v })} />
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
              </div>
            )}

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
                <Toggle label={c.extras.presence} hint={c.extras.presenceHint} checked={s.discordPresence} onChange={(v) => update({ discordPresence: v })} />
                <Toggle label={c.extras.badges} checked={s.showBadges} onChange={(v) => update({ showBadges: v })} />
                <Toggle label={c.extras.views} checked={s.showViews} onChange={(v) => update({ showViews: v })} />
                <Toggle label={c.extras.joined} checked={s.showJoinDate} onChange={(v) => update({ showJoinDate: v })} />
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
    </div>
  );
}
