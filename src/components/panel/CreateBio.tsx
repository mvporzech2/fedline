"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { AuthShell } from "./PanelLogin";
import { cleanSlugInput, useSlugCheck, type SlugState } from "@/components/ui/useSlugCheck";
import SlugStatus from "@/components/ui/SlugStatus";
import type { PublicUser } from "@/lib/data";

const ease = [0.16, 1, 0.3, 1] as const;

export default function CreateBio({ user, claim }: { user: PublicUser; claim: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [step, setStep] = useState<"intro" | "form">(claim ? "form" : "intro");
  const [v, setV] = useState(cleanSlugInput(claim));
  const [busy, setBusy] = useState(false);
  const [serverErr, setServerErr] = useState<SlugState | null>(null);
  const live = useSlugCheck(v);
  const state = serverErr ?? live;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (live !== "available" || busy) return;
    setBusy(true);
    const r = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: v }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      router.replace("/panel");
      router.refresh();
    } else {
      setBusy(false);
      setServerErr((j.reason as SlugState) ?? "taken");
    }
  };

  return (
    <AuthShell>
      <div className="create-user">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={user.avatar} alt="" />
        <span>{user.name}</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        {step === "intro" ? (
          <motion.div key="intro" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.45, ease }}>
            <h1>{t.panel.createTitle}</h1>
            <p>{t.panel.createBody}</p>
            <button type="button" className="btn auth-btn" onClick={() => setStep("form")}>
              {t.panel.createButton}
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.45, ease }}>
            <h1>{t.panel.formTitle}</h1>
            <p>{t.panel.formHint}</p>
            <label className="slug-field" htmlFor="create-slug">
              <span className="prefix">fedline.pl/</span>
              <input
                id="create-slug"
                autoFocus
                value={v}
                onChange={(e) => {
                  setServerErr(null);
                  setV(cleanSlugInput(e.target.value));
                }}
                maxLength={10}
                autoComplete="off"
                spellCheck={false}
                placeholder={t.landing.claimPlaceholder}
              />
              <span className="slug-count">{v.length}/10</span>
            </label>
            <SlugStatus state={state} />
            <button type="submit" className="btn auth-btn" disabled={live !== "available" || busy}>
              {busy ? t.panel.creating : t.panel.formSubmit}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </AuthShell>
  );
}
