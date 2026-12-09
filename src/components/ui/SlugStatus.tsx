"use client";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { SlugState } from "./useSlugCheck";

export default function SlugStatus({ state }: { state: SlugState }) {
  const { t } = useI18n();
  if (state === "idle" || state === "same") return <div className="slug-status" />;
  const cls = state === "available" ? "ok" : state === "checking" ? "wait" : "bad";
  const text = state === "checking" ? t.slug.checking : t.slug[state];
  return (
    <div className={`slug-status ${cls}`} aria-live="polite">
      <i />
      <AnimatePresence mode="wait">
        <motion.span key={state} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
          {text}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
