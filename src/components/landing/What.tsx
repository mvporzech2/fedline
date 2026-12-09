"use client";
import { useRef } from "react";
import { motion, useInView, useScroll, useTransform } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import BioView from "@/components/bio/BioView";
import Reveal from "./Reveal";
import { DEMOS } from "./demoProfiles";

export default function What() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "200px 0px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotL = useTransform(scrollYProgress, [0.1, 0.5], [0, -9]);
  const xL = useTransform(scrollYProgress, [0.1, 0.5], [60, -10]);
  const rotR = useTransform(scrollYProgress, [0.1, 0.5], [0, 9]);
  const xR = useTransform(scrollYProgress, [0.1, 0.5], [-60, 10]);
  const yC = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const order = [1, 0, 2];
  const motions = [{ rotate: rotL, x: xL }, { y: yC }, { rotate: rotR, x: xR }];

  return (
    <section id="what" className="what">
      <div className="what-copy">
        <Reveal as="h2" className="h2">{t.landing.whatTitle}</Reveal>
        <Reveal as="p" delay={0.1} className="lede">{t.landing.whatBody}</Reveal>
      </div>
      <div className="phones" ref={ref}>
        {order.map((d, k) => (
          <motion.div key={d} className={`phone phone-${k}`} style={motions[k]}>
            <div className="phone-screen">{inView && <BioView data={DEMOS[d].data} mode="demo" presence={DEMOS[d].presence} />}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
