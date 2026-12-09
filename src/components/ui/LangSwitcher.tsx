"use client";
import { motion } from "motion/react";
import { useId } from "react";
import { LOCALES, localeLabels } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";

export default function LangSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const id = useId();
  return (
    <div className="lang" role="group" aria-label={t.common.language}>
      {LOCALES.map((l) => (
        <button key={l} type="button" aria-pressed={l === locale} onClick={() => setLocale(l)}>
          {l === locale && <motion.span layoutId={`lang-${id}`} className="lang-pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          {localeLabels[l]}
        </button>
      ))}
    </div>
  );
}
