"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { PublicUser } from "@/lib/data";
import { CROWN } from "./PremiumGate";

const ease = [0.16, 1, 0.3, 1] as const;
const FEATURES = ["frames", "cursor", "entry", "widgets"] as const;

export default function PremiumTab({ user, avatar, onCustomize }: { user: PublicUser; avatar: string; onCustomize: () => void }) {
  const { t, locale } = useI18n();
  const p = t.panel.premium;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  const buy = async () => {
    setBusy(true);
    setErr(false);
    try {
      const r = await fetch("/api/premium/checkout", { method: "POST" });
      const j = await r.json();
      if (j.url) {
        window.location.href = j.url;
        return;
      }
      if (j.reason === "already") window.location.reload();
      else setErr(true);
    } catch {
      setErr(true);
    }
    setBusy(false);
  };

  return (
    <div className="prem">
      <motion.section className={`prem-hero ${user.premium ? "owned" : ""}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <div className="prem-glow" aria-hidden />
        <motion.span className="prem-crown" initial={{ rotate: -20, scale: 0.6, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}>
          <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
        </motion.span>
        {user.premium ? (
          <>
            <h2>{p.owned}</h2>
            <p>
              {fmt(p.ownedSince, {
                date: user.premiumSince ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(user.premiumSince)) : "",
              })}
            </p>
            <button type="button" className="btn prem-btn" onClick={onCustomize}>
              {p.open}
            </button>
          </>
        ) : (
          <>
            <h2>{p.title}</h2>
            <p>{p.sub}</p>
            <div className="prem-price">
              <strong>{p.price}</strong>
              <span>{p.once}</span>
            </div>
            <button type="button" className="btn prem-btn prem-buy" onClick={buy} disabled={busy}>
              <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
              {busy ? p.buying : p.buy}
            </button>
            <small className="prem-methods">{p.methods}</small>
            {err && <p className="up-err" role="alert">{p.error}</p>}
          </>
        )}
      </motion.section>

      <div className="prem-grid">
        {FEATURES.map((k, i) => (
          <motion.div key={k} className="prem-feat" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08, duration: 0.6, ease }}>
            <div className={`prem-demo demo-${k}`} aria-hidden>
              {k === "frames" && (
                <span className="bio-avatar shape-circle frame-spin pd-avatar">
                  <i className="fr-spin" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={avatar} alt="" />
                </span>
              )}
              {k === "cursor" && (
                <span className="pd-cursor">
                  <i /><i /><i /><i /><i />
                  <svg viewBox="0 0 24 24"><path d="M5 3l14 7.5-6.2 1.7L9.5 18 5 3Z" /></svg>
                </span>
              )}
              {k === "entry" && <span className="pd-card" />}
              {k === "widgets" && <WidgetDemo />}
            </div>
            <h3>{p.features[k].t}</h3>
            <p>{p.features[k].b}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function WidgetDemo() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="pd-widgets">
      <b>{now ? now.toLocaleTimeString("pl-PL") : "--:--:--"}</b>
      <i>
        <em /> 1 204 online
      </i>
    </span>
  );
}
