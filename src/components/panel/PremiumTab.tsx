"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { PublicUser } from "@/lib/data";
import { DEFAULT_SETTINGS, ENTRY_ANIMATIONS, hexToRgb, type AvatarFrame as Frame, type BioSettings } from "@/lib/settings";
import AvatarFrame from "@/components/bio/AvatarFrame";
import CursorFX from "@/components/bio/CursorFX";
import Widgets from "@/components/bio/Widgets";
import { ENTRY } from "@/components/bio/BioView";
import { CROWN } from "./PremiumGate";
import { PREMIUM_SALES_OPEN } from "@/lib/premium-sales";

const ease = [0.16, 1, 0.3, 1] as const;
const FEATURES = ["frames", "cursor", "entry", "widgets"] as const;
const FRAMES: Frame[] = ["spin", "pulse", "orbit", "sparks", "ring"];
const FEATURE_ICON: Record<(typeof FEATURES)[number], string> = {
  frames: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z",
  cursor: "M5 3l14 7.5-6.2 1.7L9.5 18 5 3Z",
  entry: "M4 4h10v2H6v12h12v-8h2v10H4V4Zm12-2h6v6h-2V5.4l-6.3 6.3-1.4-1.4L18.6 4H16V2Z",
  widgets: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
};

export default function PremiumTab({ user, avatar, accent, name, onCustomize }: { user: PublicUser; avatar: string; accent: string; name: string; onCustomize: () => void }) {
  const { t, locale } = useI18n();
  const p = t.panel.premium;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [agree, setAgree] = useState(false);
  const vars = {
    "--accent": accent,
    "--accent-rgb": hexToRgb(accent),
    "--txt": "#f3eceb",
    "--txt-rgb": "243, 236, 235",
    "--radius": "16px",
  } as CSSProperties;

  const buy = async () => {
    setBusy(true);
    setErr(false);
    try {
      const r = await fetch("/api/premium/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consent: agree }) });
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

  const source = user.premiumSource ?? "admin";
  const since = user.premiumSince ? new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(user.premiumSince)) : "";

  return (
    <div className="prem" style={vars}>
      <div className="prem-top">
        <motion.section className={`prem-hero ${user.premium ? "owned" : ""}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
          <div className="prem-glow" aria-hidden />
          <motion.span className="prem-crown" initial={{ rotate: -20, scale: 0.6, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
          </motion.span>
          {user.premium ? (
            <>
              <h2>{p.owned}</h2>
              <p>{fmt(p.ownedSince, { date: since })}</p>
              <button type="button" className="btn prem-btn" onClick={onCustomize}>
                {p.open}
              </button>
            </>
          ) : !PREMIUM_SALES_OPEN ? (
            <>
              <h2>{p.title}</h2>
              <p>{p.pausedSub}</p>
              <div className="prem-paused" role="status">
                <strong>{p.pausedTitle}</strong>
                <span>{p.pausedBody}</span>
              </div>
            </>
          ) : (
            <>
              <h2>{p.title}</h2>
              <p>{p.sub}</p>
              <div className="prem-price">
                <strong>{p.price}</strong>
                <span>{p.once}</span>
              </div>
              <label className="prem-consent">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>
                  {p.consent}{" "}
                  <a href="/regulamin" target="_blank" rel="noopener">
                    {p.consentLink}
                  </a>
                  .
                </span>
              </label>
              <button type="button" className="btn prem-btn prem-buy" onClick={buy} disabled={busy || !agree}>
                <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
                {busy ? p.buying : p.buy}
              </button>
              <small className="prem-methods">{p.methods}</small>
              {err && <p className="up-err" role="alert">{p.error}</p>}
            </>
          )}
        </motion.section>

        <aside className="prem-side">
          <motion.div className="card prem-side-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08, ease }}>
            {user.premium ? (
              <dl className="prem-owned-info">
                <div>
                  <dt>{p.sourceLabel}</dt>
                  <dd>{p.source[source]}</dd>
                </div>
                <div>
                  <dt>{t.panel.overview.memberSince}</dt>
                  <dd>{since}</dd>
                </div>
              </dl>
            ) : (
              <RedeemForm />
            )}
          </motion.div>
          <motion.div className="card prem-side-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.16, ease }}>
            <h3>{p.included}</h3>
            <ul className="prem-incl">
              {FEATURES.map((k) => (
                <li key={k}>
                  <span>
                    <svg viewBox="0 0 24 24" aria-hidden><path d={FEATURE_ICON[k]} /></svg>
                  </span>
                  <div>
                    <strong>{p.features[k].t}</strong>
                    <small>{p.features[k].b}</small>
                  </div>
                  {user.premium && (
                    <svg className="prem-tick" viewBox="0 0 24 24" aria-hidden><path d="m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z" /></svg>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>
        </aside>
      </div>

      <section className="prem-live">
        <div className="prem-live-head">
          <h3>{p.demo.title}</h3>
          <p>{p.demo.sub}</p>
        </div>
        <div className="prem-demos">
          {FEATURES.map((k, i) => (
            <motion.div key={k} className="prem-demo-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.07, duration: 0.6, ease }}>
              <div className={`prem-stage stage-${k}`}>
                {k === "frames" && <FramesDemo avatar={avatar} />}
                {k === "cursor" && <CursorDemo accent={accent} />}
                {k === "entry" && <EntryDemo avatar={avatar} name={name} />}
                {k === "widgets" && <WidgetsDemo />}
              </div>
              <strong>{p.features[k].t}</strong>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

function RedeemForm() {
  const { t } = useI18n();
  const r = t.panel.premium.redeem;
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const format = (v: string) => {
    let s = v.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (s.startsWith("FL")) s = s.slice(2);
    s = s.slice(0, 12);
    const parts = [s.slice(0, 4), s.slice(4, 8), s.slice(8, 12)].filter(Boolean);
    return parts.length ? `FL-${parts.join("-")}` : "";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/premium/redeem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const j = (await res.json()) as { ok: boolean; reason: keyof typeof r };
      setMsg({ ok: j.ok, text: (r[j.reason] as string) ?? r.invalid });
      if (j.ok) setTimeout(() => router.refresh(), 900);
    } catch {
      setMsg({ ok: false, text: r.invalid });
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="redeem">
      <h3>{r.title}</h3>
      <p className="muted">{r.body}</p>
      <div className="redeem-row">
        <input
          value={code}
          onChange={(e) => {
            setMsg(null);
            setCode(format(e.target.value));
          }}
          placeholder={r.placeholder}
          spellCheck={false}
          autoComplete="off"
          aria-label={r.title}
        />
        <button type="submit" className="btn" disabled={code.length < 17 || busy}>
          {busy ? r.busy : r.button}
        </button>
      </div>
      <AnimatePresence>
        {msg && (
          <motion.p className={`redeem-msg ${msg.ok ? "ok" : "bad"}`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
            {msg.text}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}

function useCycle(n: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(id);
  }, [n, ms]);
  return i;
}

function FramesDemo({ avatar }: { avatar: string }) {
  const { t } = useI18n();
  const i = useCycle(FRAMES.length, 2400);
  const f = FRAMES[i];
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div key={f} className="demo-avatar" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.35, ease }}>
          <AvatarFrame src={avatar} frame={f} shape="circle" />
        </motion.div>
      </AnimatePresence>
      <span className="demo-label">{t.panel.customize.layout.frames[f]}</span>
    </>
  );
}

function CursorDemo({ accent }: { accent: string }) {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false);
  return (
    <div className="demo-cursor" ref={ref} onPointerMove={() => setTouched(true)}>
      <CursorFX trail="trail" click="sparks" accent={accent} rootRef={ref} />
      <AnimatePresence>
        {!touched && (
          <motion.span className="demo-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M5 3l14 7.5-6.2 1.7L9.5 18 5 3Z" /></svg>
            {t.panel.premium.demo.hover}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

function EntryDemo({ avatar, name }: { avatar: string; name: string }) {
  const { t } = useI18n();
  const list = ENTRY_ANIMATIONS.filter((a) => a !== "fade");
  const i = useCycle(list.length, 2600);
  const a = list[i];
  return (
    <>
      <div className="demo-entry">
        <motion.div key={a} className="demo-mini-card" initial={ENTRY[a].hidden} animate={ENTRY[a].shown}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatar} alt="" />
          <b>{name}</b>
          <i />
          <i className="short" />
        </motion.div>
      </div>
      <span className="demo-label">{t.panel.customize.effects.entries[a]}</span>
    </>
  );
}

function WidgetsDemo() {
  const { t } = useI18n();
  const s = useMemo<BioSettings>(() => {
    const y = new Date().getFullYear() + 1;
    return {
      ...DEFAULT_SETTINGS,
      showClock: true,
      timezone: "Europe/Warsaw",
      countdownDate: `${y}-01-01T00:00`,
      countdownLabel: String(y),
      quotes: [t.panel.premium.features.widgets.t + " ✦", "stay loud"],
    };
  }, [t]);
  return (
    <div className="demo-widgets">
      <Widgets s={s} />
    </div>
  );
}
