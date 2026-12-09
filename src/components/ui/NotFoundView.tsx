"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import BgEffects from "@/components/bio/BgEffects";
import Logo from "./Logo";
import LangSwitcher from "./LangSwitcher";

const ease = [0.16, 1, 0.3, 1] as const;

/** Custom 404. `free` = a valid, unclaimed bio link (offers to claim it). */
export default function NotFoundView({ free }: { free?: string }) {
  const { t } = useI18n();
  const [path, setPath] = useState(free ? `/${free}` : "");
  useEffect(() => {
    if (!free) setPath(decodeURIComponent(window.location.pathname).slice(0, 40));
  }, [free]);

  return (
    <main className="nf grain">
      <div className="nf-fx" aria-hidden>
        <BgEffects effect="embers" accent="#ff2340" />
      </div>
      <header className="nf-top">
        <Logo />
        <LangSwitcher />
      </header>

      <div className="nf-body">
        {free ? (
          <motion.div className="nf-free-badge" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}>
            <i /> {t.slug.available.split("—")[0].trim()}
          </motion.div>
        ) : (
          <h1 className="nf-code" aria-label="404">
            {["4", "0", "4"].map((c, i) => (
              <span key={i} className="nf-mask">
                <motion.span className={`nf-digit ${i === 1 ? "nf-zero" : ""}`} initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1, delay: 0.05 + i * 0.08, ease }}>
                  {i === 1 ? (
                    <span className="nf-ring" aria-hidden>
                      <i className="nf-orbit">
                        <b />
                      </i>
                    </span>
                  ) : (
                    c
                  )}
                </motion.span>
              </span>
            ))}
            <motion.i className="nf-line" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.3, delay: 0.45, ease }} aria-hidden />
          </h1>
        )}

        <motion.p className={`nf-path ${free ? "free" : ""}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7, ease }}>
          <span>fedline.pl</span>
          <b>{path || "/"}</b>
          {!free && <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.1, duration: 0.6, ease }} aria-hidden />}
        </motion.p>

        <motion.h2 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.7, ease }}>
          {free ? t.bio.notFoundTitle : t.notFound.title}
        </motion.h2>
        <motion.p className="nf-text" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.7, ease }}>
          {free ? t.bio.notFoundBody : t.notFound.body}
        </motion.p>

        <motion.div className="nf-actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.7, ease }}>
          {free ? (
            <>
              <Link className="btn" href={`/panel?claim=${encodeURIComponent(free)}`}>
                {t.bio.notFoundCta}
              </Link>
              <Link className="btn btn-ghost" href="/">
                {t.common.home}
              </Link>
            </>
          ) : (
            <>
              <Link className="btn" href="/">
                {t.common.home}
              </Link>
              <Link className="btn btn-ghost" href="/panel">
                {t.notFound.panel}
              </Link>
            </>
          )}
        </motion.div>
      </div>
    </main>
  );
}
