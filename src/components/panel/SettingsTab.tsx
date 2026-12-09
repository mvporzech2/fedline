"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { PublicUser } from "@/lib/data";
import LangSwitcher from "@/components/ui/LangSwitcher";
import SlugStatus from "@/components/ui/SlugStatus";
import { cleanSlugInput, useSlugCheck, type SlugState } from "@/components/ui/useSlugCheck";

const ease = [0.16, 1, 0.3, 1] as const;

export default function SettingsTab({ slug, onSlug, user, onLogout }: { slug: string; onSlug: (s: string) => void; user: PublicUser; onLogout: () => void }) {
  const { t } = useI18n();
  const [v, setV] = useState(slug);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<SlugState | null>(null);
  const [done, setDone] = useState(false);
  const live = useSlugCheck(v, slug);
  const [del, setDel] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  const change = async (e: React.FormEvent) => {
    e.preventDefault();
    if (live !== "available" || busy) return;
    setBusy(true);
    const r = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: v }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (r.ok) {
      onSlug(j.slug);
      setDone(true);
      setTimeout(() => setDone(false), 2200);
    } else setErr((j.reason as SlugState) ?? "taken");
  };

  const remove = async () => {
    setDeleting(true);
    const r = await fetch("/api/profile", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm }) });
    if (r.ok) window.location.href = "/panel";
    else setDeleting(false);
  };

  return (
    <div className="st">
      <motion.section className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
        <h3>{t.panel.settings.link}</h3>
        <p className="muted">{t.panel.settings.linkHint}</p>
        <form onSubmit={change} className="st-slug">
          <label className="slug-field">
            <span className="prefix">fedline.pl/</span>
            <input
              value={v}
              onChange={(e) => {
                setErr(null);
                setV(cleanSlugInput(e.target.value));
              }}
              maxLength={10}
              spellCheck={false}
              autoComplete="off"
              aria-label={t.panel.settings.link}
            />
            <span className="slug-count">{v.length}/10</span>
          </label>
          <button className="btn" type="submit" disabled={live !== "available" || busy}>
            {done ? t.panel.settings.linkChanged : t.panel.settings.changeLink}
          </button>
        </form>
        <SlugStatus state={err ?? live} />
      </motion.section>

      <motion.section className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.6, ease }}>
        <h3>{t.panel.settings.language}</h3>
        <LangSwitcher />
      </motion.section>

      <motion.section className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.6, ease }}>
        <h3>{t.panel.settings.session}</h3>
        <p className="muted">{fmt(t.panel.settings.sessionBody, { name: `@${user.username}` })}</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
          {t.common.logout}
        </button>
      </motion.section>

      <motion.section className="card danger" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24, duration: 0.6, ease }}>
        <h3>{t.panel.settings.danger}</h3>
        <p className="muted">{t.panel.settings.dangerBody}</p>
        <AnimatePresence mode="wait" initial={false}>
          {!del ? (
            <motion.div key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setDel(true)}>
                {t.panel.settings.deleteButton}
              </button>
            </motion.div>
          ) : (
            <motion.div key="b" className="st-del" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <label>
                {fmt(t.panel.settings.deleteConfirm, { slug })}
                <input value={confirm} onChange={(e) => setConfirm(e.target.value)} autoFocus spellCheck={false} />
              </label>
              <div className="st-del-row">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setDel(false); setConfirm(""); }}>
                  {t.common.cancel}
                </button>
                <button type="button" className="btn btn-danger btn-sm" disabled={confirm.trim().toLowerCase() !== slug || deleting} onClick={remove}>
                  {t.panel.settings.deleteFinal}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  );
}
