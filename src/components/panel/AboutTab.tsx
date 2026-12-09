"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, Reorder, motion, useDragControls } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n";
import type { BioData } from "@/lib/data";
import { ABOUT_LIMITS, MAX_ABOUT, type AboutItem, type BioSettings } from "@/lib/settings";
import BioView from "@/components/bio/BioView";
import { Field, TextInput, Toggle } from "./controls";

const ease = [0.16, 1, 0.3, 1] as const;
const FALLBACK_TZ = ["Europe/Warsaw", "Europe/London", "Europe/Berlin", "Europe/Kyiv", "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "Australia/Sydney", "UTC"];

const newItem = (): AboutItem => ({ id: Math.random().toString(36).slice(2, 10), label: "", text: "" });

export default function AboutTab({ bio, update }: { bio: BioData; update: (p: Partial<BioSettings>, immediate?: boolean) => void }) {
  const { t } = useI18n();
  const a = t.aboutEdit;
  const s = bio.settings;
  const zones = useMemo(() => {
    try {
      const all = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone");
      return all && all.length ? all : FALLBACK_TZ;
    } catch {
      return FALLBACK_TZ;
    }
  }, []);
  const items = s.aboutItems;
  const set = (list: AboutItem[], immediate = false) => update({ aboutItems: list }, immediate);
  const patch = (id: string, p: Partial<AboutItem>) => set(items.map((x) => (x.id === id ? { ...x, ...p } : x)));

  return (
    <div className="cz ab-edit">
      <div className="cz-controls">
        <motion.div className="gm-intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <p>{a.intro}</p>
        </motion.div>

        <div className="cz-stack">
          <Field label={a.title} hint={a.titleHint}>
            <TextInput value={s.aboutTitle} onChange={(v) => update({ aboutTitle: v })} max={ABOUT_LIMITS.title} placeholder={t.bio.about.defaultTitle} />
          </Field>

          <div className="field">
            <label>
              {a.items} <span className="lk-count">{items.length}/{MAX_ABOUT}</span>
            </label>
            <small>{a.itemsHint}</small>
            <Reorder.Group axis="y" values={items} onReorder={(list) => set(list)} className="ab-items">
              <AnimatePresence initial={false}>
                {items.map((x) => (
                  <ItemRow key={x.id} item={x} onChange={(p) => patch(x.id, p)} onRemove={() => set(items.filter((y) => y.id !== x.id), true)} />
                ))}
              </AnimatePresence>
            </Reorder.Group>
            {items.length < MAX_ABOUT && (
              <button type="button" className="gm-add-btn" onClick={() => set([...items, newItem()], true)}>
                <svg viewBox="0 0 24 24" aria-hidden><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z" /></svg>
                {items.length === 0 ? a.addFirst : fmt(a.add, { n: items.length, max: MAX_ABOUT })}
              </button>
            )}
          </div>

          <div className="ab-clock-edit">
            <Toggle label={a.clock} hint={a.clockHint} checked={s.aboutClock} onChange={(v) => update({ aboutClock: v }, true)} />
            <AnimatePresence initial={false}>
              {s.aboutClock && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: "hidden" }}>
                  <Field label={a.timezone} htmlFor="ab-tz">
                    <select id="ab-tz" className="select" value={s.timezone} onChange={(e) => update({ timezone: e.target.value }, true)}>
                      {zones.map((z) => (
                        <option key={z} value={z}>
                          {z.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="cz-preview">
        <div className="cz-preview-head">
          <strong>{t.panel.customize.preview}</strong>
          <small>{a.previewNote}</small>
        </div>
        <div className="cz-frame">
          <BioView data={bio} mode="preview" startPage="about" />
        </div>
      </div>
    </div>
  );
}

function ItemRow({ item, onChange, onRemove }: { item: AboutItem; onChange: (p: Partial<AboutItem>) => void; onRemove: () => void }) {
  const { t } = useI18n();
  const a = t.aboutEdit;
  const controls = useDragControls();
  const [armed, setArmed] = useState(false);
  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      className="ab-item"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      whileDrag={{ scale: 1.02, boxShadow: "0 18px 40px -12px rgba(0,0,0,0.8)" }}
    >
      <button type="button" className="lk-grip" onPointerDown={(e) => controls.start(e)} aria-label="Drag">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-6 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM9 16a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" /></svg>
      </button>
      <div className="ab-item-fields">
        <input className="ab-label" value={item.label} maxLength={ABOUT_LIMITS.label} placeholder={a.labelPh} onChange={(e) => onChange({ label: e.target.value })} aria-label={a.label} />
        <TextInput value={item.text} onChange={(v) => onChange({ text: v.replace(/\n/g, " ") })} max={ABOUT_LIMITS.text} placeholder={a.textPh} multiline />
      </div>
      <button
        type="button"
        className={`lk-del ${armed ? "is-armed" : ""}`}
        onClick={() => {
          if (armed) onRemove();
          else {
            setArmed(true);
            setTimeout(() => setArmed(false), 3000);
          }
        }}
        aria-label={t.common.remove}
      >
        {armed ? <span>{t.gaming.removeConfirm}</span> : <svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Z" /></svg>}
      </button>
    </Reorder.Item>
  );
}
