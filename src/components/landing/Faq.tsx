"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import Reveal from "./Reveal";

export default function Faq() {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="faq">
      <Reveal as="h2" className="h2">{t.landing.faqTitle}</Reveal>
      <div className="faq-list">
        {t.landing.faq.map((f, i) => {
          const on = open === i;
          return (
            <div key={i} className={`faq-item ${on ? "on" : ""}`}>
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : i)}>
                <span>{f.q}</span>
                <motion.i animate={{ rotate: on ? 45 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 25 }} aria-hidden>
                  <svg viewBox="0 0 24 24"><path d="M11 5h2v14h-2zM5 11h14v2H5z" /></svg>
                </motion.i>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="faq-a"
                  >
                    <p>{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
