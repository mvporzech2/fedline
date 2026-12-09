"use client";
import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import Reveal from "./Reveal";

export default function Steps() {
  const { t } = useI18n();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <section id="how" className="steps">
      <Reveal as="h2" className="h2">{t.landing.howTitle}</Reveal>
      <ol className="steps-list" ref={ref}>
        <motion.span className="steps-line" style={{ scaleX }} aria-hidden />
        {t.landing.steps.map((s, i) => (
          <Reveal as="li" key={i} delay={i * 0.12} className="step">
            <span className="step-n">{i + 1}</span>
            <h3>{s.t}</h3>
            <p>{s.b}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
