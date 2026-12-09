"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import BioView from "@/components/bio/BioView";
import ClaimForm from "./ClaimForm";
import { DEMOS } from "./demoProfiles";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((v) => (v + 1) % DEMOS.length), 6500);
    return () => clearInterval(id);
  }, [paused]);

  const demo = DEMOS[i];
  const word = "FedLine".split("");

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 className="wordmark" aria-label="FedLine">
          <span className="wordmark-letters" aria-hidden>
            {word.map((c, k) => (
              <span key={k} className="wm-mask">
                <motion.span
                  className="wm-ch"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.1, delay: 0.1 + k * 0.055, ease }}
                >
                  {c}
                </motion.span>
              </span>
            ))}
          </span>
          <motion.span
            className="wordmark-line"
            aria-hidden
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.4, delay: 0.55, ease }}
          >
            <i className="pulse" />
          </motion.span>
        </h1>

        <motion.p
          className="hero-tagline"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.9, ease }}
        >
          {t.landing.tagline}
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 1.05, ease }}>
          <ClaimForm id="claim-hero" />
          <p className="hero-note">{t.landing.claimNote}</p>
        </motion.div>
      </div>

      <motion.div
        className="hero-device"
        initial={{ opacity: 0, x: 60, rotate: 4 }}
        animate={{ opacity: 1, x: 0, rotate: 0 }}
        transition={{ duration: 1.4, delay: 0.35, ease }}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="device-bar">
          <span className="device-dots" aria-hidden><i /><i /><i /></span>
          <span className="device-url">
            fedline.pl/
            <AnimatePresence mode="wait">
              <motion.b key={demo.data.slug} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
                {demo.data.slug}
              </motion.b>
            </AnimatePresence>
          </span>
        </div>
        <div className="device-screen">
          <AnimatePresence initial={false}>
            <motion.div
              key={i}
              className="device-slide"
              initial={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
              transition={{ duration: 0.9, ease }}
            >
              <BioView data={demo.data} mode="demo" presence={demo.presence} />
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="device-tabs" role="tablist" aria-label="Examples">
          {DEMOS.map((d, k) => (
            <button key={d.data.slug} role="tab" aria-selected={k === i} onClick={() => setI(k)}>
              {k === i && <motion.span layoutId="demo-tab" className="device-tab-pill" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span>/{d.data.slug}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
