"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { AnimatePresence, Reorder, motion, useDragControls } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n";
import type { BioData } from "@/lib/data";
import type { BioSettings } from "@/lib/settings";
import {
  LINK_COLORS,
  LINK_POSITIONS,
  MAX_LINKS,
  PLATFORMS,
  PLATFORM_CATS,
  PLATFORM_MAP,
  linkLabel,
  normalizeLink,
  visibleHex,
  type LinkEntry,
  type LinkPosition,
  type Platform,
  type PlatformCat,
} from "@/lib/platforms";
import BioView from "@/components/bio/BioView";
import { Segmented, Slider } from "./controls";

const ease = [0.16, 1, 0.3, 1] as const;

type Editing = { platform: string; entry: LinkEntry | null } | null;

export default function LinksTab({ bio, update }: { bio: BioData; update: (p: Partial<BioSettings>, immediate?: boolean) => void }) {
  const { t } = useI18n();
  const L = t.links;
  const s = bio.settings;
  const [cat, setCat] = useState<PlatformCat | "all">("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Editing>(null);
  const [toast, setToast] = useState<string | null>(null);
  const full = s.links.length >= MAX_LINKS;

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const name = (p: Platform) => (p.id === "website" ? L.website : p.name);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return PLATFORMS.filter((p) => (cat === "all" || p.cat === cat) && (!needle || p.name.toLowerCase().includes(needle) || p.id.includes(needle)));
  }, [cat, q]);
  const used = new Set(s.links.map((l) => l.platform));

  const save = (entry: LinkEntry) => {
    const exists = s.links.some((l) => l.id === entry.id);
    update({ links: exists ? s.links.map((l) => (l.id === entry.id ? entry : l)) : [...s.links, entry] }, true);
    if (!exists) setToast(L.added);
    setEditing(null);
  };
  const remove = (id: string) => {
    update({ links: s.links.filter((l) => l.id !== id) }, true);
    setEditing(null);
  };

  return (
    <div className="cz lk">
      <div className="cz-controls">
        <motion.section className="lk-block" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
          <div className="lk-head">
            <div>
              <h2>{L.addTitle}</h2>
              <p>{L.addBody}</p>
            </div>
            <label className="lk-search">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" /></svg>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L.search} aria-label={L.search} />
            </label>
          </div>
          <div className="lk-cats" role="tablist">
            {(["all", ...PLATFORM_CATS] as const).map((c) => (
              <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)}>
                {cat === c && <motion.span layoutId="lk-cat" className="lk-cat-pill" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
                <span>{L.cats[c]}</span>
              </button>
            ))}
          </div>
          <motion.div className="lk-grid" layout>
            <AnimatePresence initial={false} mode="popLayout">
              {list.map((p) => (
                <motion.button
                  layout
                  key={p.id}
                  type="button"
                  className={`lk-tile ${used.has(p.id) ? "is-used" : ""}`}
                  style={{ "--brand": visibleHex(p.icon.hex) } as CSSProperties}
                  onClick={() => (full ? setToast(fmt(L.limit, { n: MAX_LINKS })) : setEditing({ platform: p.id, entry: null }))}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  title={name(p)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden><path d={p.icon.path} /></svg>
                  <span>{name(p)}</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </motion.section>

        <motion.section className="lk-block" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06, duration: 0.5, ease }}>
          <div className="lk-head">
            <div>
              <h2>
                {L.yours} <em className="lk-count">{s.links.length}/{MAX_LINKS}</em>
              </h2>
              {s.links.length > 1 && <p>{L.yoursHint}</p>}
            </div>
          </div>
          {s.links.length === 0 ? (
            <p className="lk-empty">{L.empty}</p>
          ) : (
            <Reorder.Group axis="y" values={s.links} onReorder={(links) => update({ links })} className="lk-list">
              {s.links.map((l) => (
                <LinkRow key={l.id} entry={l} onEdit={() => setEditing({ platform: l.platform, entry: l })} onRemove={() => remove(l.id)} label={name(PLATFORM_MAP[l.platform])} />
              ))}
            </Reorder.Group>
          )}
        </motion.section>

        <AnimatePresence>
          {s.links.length > 0 && (
            <motion.section className="lk-block" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.5, ease }}>
              <div className="lk-head">
                <h2>{L.lookTitle}</h2>
              </div>
              <div className="lk-look">
                <div className="field">
                  <label>{L.position}</label>
                  <div className="lk-pos" role="radiogroup" aria-label={L.position}>
                    {LINK_POSITIONS.map((pos) => (
                      <button key={pos} type="button" role="radio" aria-checked={s.linksPosition === pos} className={s.linksPosition === pos ? "on" : ""} onClick={() => update({ linksPosition: pos }, true)}>
                        <PosSketch pos={pos} />
                        <span>{L.positions[pos]}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <label>{L.color}</label>
                  <Segmented label={L.color} value={s.linksColor} onChange={(v) => update({ linksColor: v }, true)} options={LINK_COLORS.map((c) => ({ value: c, label: L.colors[c] }))} />
                </div>
                <div className="field">
                  <Slider label={L.opacity} value={s.linksOpacity} min={20} max={100} unit="%" onChange={(v) => update({ linksOpacity: v })} />
                  <small>{L.opacityHint}</small>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      <div className="cz-preview">
        <div className="cz-preview-head">
          <strong>{t.panel.customize.preview}</strong>
          <small>{t.panel.customize.previewNote}</small>
        </div>
        <div className="cz-frame">
          <BioView data={bio} mode="preview" />
        </div>
      </div>

      <AnimatePresence>{editing && <LinkModal key="m" editing={editing} onClose={() => setEditing(null)} onSave={save} onRemove={remove} />}</AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ opacity: 0, y: 20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 10, x: "-50%" }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LinkRow({ entry, label, onEdit, onRemove }: { entry: LinkEntry; label: string; onEdit: () => void; onRemove: () => void }) {
  const { t } = useI18n();
  const p = PLATFORM_MAP[entry.platform];
  const controls = useDragControls();
  const [armed, setArmed] = useState(false);
  if (!p) return null;
  return (
    <Reorder.Item
      value={entry}
      dragListener={false}
      dragControls={controls}
      className="lk-row"
      style={{ "--brand": visibleHex(p.icon.hex) } as CSSProperties}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      whileDrag={{ scale: 1.02, boxShadow: "0 18px 40px -12px rgba(0,0,0,0.8)" }}
    >
      <button type="button" className="lk-grip" onPointerDown={(e) => controls.start(e)} aria-label="Drag">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M9 5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm-6 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM9 16a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" /></svg>
      </button>
      <button type="button" className="lk-row-main" onClick={onEdit}>
        <span className="lk-ico" aria-hidden>
          <svg viewBox="0 0 24 24"><path d={p.icon.path} /></svg>
        </span>
        <span className="lk-row-id">
          <strong>{label}</strong>
          <small>{entry.url ? entry.url.replace(/^(https:\/\/|mailto:)/, "").replace(/\/$/, "") : linkLabel(entry)}</small>
        </span>
      </button>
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
        aria-label={t.links.delete}
        title={t.links.delete}
      >
        {armed ? <span>{t.gaming.removeConfirm}</span> : <svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4l1-2Zm-3 6h12l-1 12H7L6 9Z" /></svg>}
      </button>
    </Reorder.Item>
  );
}

function LinkModal({ editing, onClose, onSave, onRemove }: { editing: NonNullable<Editing>; onClose: () => void; onSave: (e: LinkEntry) => void; onRemove: (id: string) => void }) {
  const { t } = useI18n();
  const L = t.links;
  const p = PLATFORM_MAP[editing.platform];
  const [v, setV] = useState(editing.entry?.value ?? "");
  const [touched, setTouched] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const result = v.trim() ? normalizeLink(p.id, v) : null;
  const label = p.id === "website" ? L.website : p.name;

  useEffect(() => {
    const id = setTimeout(() => input.current?.focus(), 80);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const kind = p.id === "email" ? "email" : p.id === "discord" ? "discord" : p.copy ? "copy" : p.user ? "user" : "url";
  const fieldLabel = kind === "email" ? L.labelEmail : kind === "copy" ? L.labelCopy : kind === "url" ? L.labelUrl : L.labelUser;
  const hint = kind === "discord" ? L.hintDiscord : kind === "copy" ? L.hintCopy : kind === "url" ? L.hintUrl : kind === "email" ? "" : L.hintUser;
  const placeholder =
    kind === "email" ? "ty@example.com" : kind === "url" ? `https://${p.hosts[0] ?? "example.com"}/…` : p.id === "battlenet" ? "Nick#1234" : p.id === "riotgames" ? "Nick#EUW" : "nick";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!result) return;
    onSave({ id: editing.entry?.id ?? Math.random().toString(36).slice(2, 10), platform: p.id, value: result.value, url: result.url });
  };

  return (
    <motion.div className="lk-modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.form
        className="lk-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lk-modal-title"
        onSubmit={submit}
        style={{ "--brand": visibleHex(p.icon.hex) } as CSSProperties}
        initial={{ opacity: 0, y: 24, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        <button type="button" className="lk-modal-x" onClick={onClose} aria-label={t.common.cancel}>
          <svg viewBox="0 0 24 24"><path d="m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5Z" /></svg>
        </button>
        <span className="lk-modal-ico" aria-hidden>
          <svg viewBox="0 0 24 24"><path d={p.icon.path} /></svg>
        </span>
        <h3 id="lk-modal-title">{fmt(editing.entry ? L.editTo : L.addTo, { name: label })}</h3>
        <label className="lk-field">
          <span>{fieldLabel}</span>
          <div className={`lk-input ${touched && v.trim() && !result ? "bad" : ""}`}>
            {p.prefix && !p.prefix.startsWith(".") && kind === "user" && !/^https?:|\//.test(v) && <em>{p.prefix}</em>}
            <input
              ref={input}
              value={v}
              onChange={(e) => setV(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder={placeholder}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="none"
              inputMode={kind === "email" ? "email" : kind === "url" ? "url" : "text"}
            />
            {p.prefix?.startsWith(".") && kind === "user" && !/^https?:|\//.test(v) && <em>{p.prefix}</em>}
          </div>
          {hint && <small>{hint}</small>}
        </label>
        <AnimatePresence mode="wait">
          {v.trim() && (
            <motion.p key={result ? "ok" : "bad"} className={`lk-result ${result ? "ok" : touched ? "bad" : ""}`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {result ? (
                <>
                  <span>{result.url ? L.leadsTo : L.copies}</span>
                  <code>{result.url ? result.url.replace(/^mailto:/, "") : result.value}</code>
                </>
              ) : touched ? (
                fmt(L.invalid, { name: label })
              ) : null}
            </motion.p>
          )}
        </AnimatePresence>
        <div className="lk-modal-act">
          {editing.entry && (
            <button type="button" className="btn btn-danger btn-sm" onClick={() => onRemove(editing.entry!.id)}>
              {L.delete}
            </button>
          )}
          <span />
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            {t.common.cancel}
          </button>
          <button type="submit" className="btn btn-sm" disabled={!result}>
            {editing.entry ? L.save : L.add}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function PosSketch({ pos }: { pos: LinkPosition }) {
  const dots = (n: number, vertical: boolean, x: number, y: number) =>
    Array.from({ length: n }, (_, i) => <circle key={i} cx={vertical ? x : x + i * 7} cy={vertical ? y + i * 7 : y} r={2.2} className="ps-dot" />);
  return (
    <svg viewBox="0 0 64 44" className="ps" aria-hidden>
      <rect x={0.5} y={0.5} width={63} height={43} rx={6} className="ps-page" />
      <rect x={19} y={9} width={26} height={27} rx={4} className="ps-card" />
      <circle cx={32} cy={16} r={3.5} className="ps-ava" />
      <rect x={25} y={22} width={14} height={2} rx={1} className="ps-line" />
      {pos === "card" && dots(3, false, 25, 30)}
      {pos === "left" && dots(4, true, 7, 11.5)}
      {pos === "right" && dots(4, true, 57, 11.5)}
      {pos === "top" && dots(4, false, 21.5, 4.5)}
    </svg>
  );
}
