"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/client";
import Typewriter from "@/components/bio/Typewriter";
import Reveal from "./Reveal";
import Footer from "@/components/ui/Footer";
import { useEffect, useState } from "react";

const NAMES = ["twojnick", "nyx", "zorya", "kuba", "r3d", "hana"];

export default function Cta() {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % NAMES.length), 3200);
    return () => clearInterval(id);
  }, []);
  const name = i === 0 ? t.landing.claimPlaceholder : NAMES[i];
  return (
    <>
      <section className="cta">
        <Reveal as="h2" className="h2">{t.landing.ctaTitle}</Reveal>
        <Reveal className="cta-url" delay={0.1}>
          <span>fedline.pl/</span>
          <Typewriter key={name} text={name} speed={70} />
        </Reveal>
        <Reveal delay={0.2}>
          <Link href="/panel" className="btn cta-btn">{t.landing.ctaButton}</Link>
        </Reveal>
      </section>
      <Footer />
    </>
  );
}
