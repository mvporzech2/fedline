"use client";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import QRCode from "qrcode";
import { fmt } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import type { Analytics, BioData, PublicUser } from "@/lib/data";
import BadgeIcon from "@/components/bio/BadgeIcon";
import { CountUp } from "./controls";
import type { MainTab, SubTab } from "./PanelApp";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Overview({
  bio,
  user,
  analytics,
  onGo,
  onSub,
}: {
  bio: BioData;
  user: PublicUser;
  analytics: Analytics;
  onGo: (t: MainTab) => void;
  onSub: (s: SubTab) => void;
}) {
  const { t, locale } = useI18n();
  const s = bio.settings;
  const checks = [
    { k: "avatar", done: !!s.avatarUrl },
    { k: "background", done: !!s.backgroundUrl },
    { k: "audio", done: s.tracks.length > 0 },
    { k: "description", done: !!s.description.trim() },
    { k: "cursor", done: !!s.cursorUrl },
  ] as const;
  const done = checks.filter((c) => c.done).length;
  const pct = done / checks.length;
  const max = Math.max(1, ...analytics.series.map((p) => p.count));
  const created = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(bio.createdAt));

  return (
    <div className="ov">
      <div className="ov-hello">
        <h2>{fmt(t.panel.overview.hello, { name: s.displayName || user.name })}</h2>
        <p>{t.panel.overview.sub}</p>
      </div>

      <div className="ov-stats">
        {[
          { l: t.panel.overview.totalViews, v: analytics.total },
          { l: t.panel.overview.today, v: analytics.today },
          { l: t.panel.overview.week, v: analytics.week },
          { l: t.panel.overview.badges, v: bio.badges.length },
        ].map((x, i) => (
          <motion.button
            type="button"
            key={x.l}
            className="stat"
            onClick={() => onSub(i === 3 ? "badges" : "analytics")}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.07, duration: 0.6, ease }}
          >
            <small>{x.l}</small>
            <strong>
              <CountUp value={x.v} locale={locale} />
            </strong>
          </motion.button>
        ))}
      </div>

      <div className="ov-grid">
        <motion.div className="card ov-spark" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease }}>
          <div className="card-head">
            <h3>{t.panel.analytics.chart}</h3>
            <button type="button" className="link-btn" onClick={() => onSub("analytics")}>
              {t.panel.nav.analytics}
            </button>
          </div>
          <div className="spark-bars">
            {analytics.series.map((p, i) => (
              <motion.i
                key={p.day}
                title={`${p.day}: ${p.count}`}
                style={{ height: `${Math.max(3, (p.count / max) * 100)}%` }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.3 + i * 0.015, duration: 0.5, ease }}
                className={p.count ? "" : "zero"}
              />
            ))}
          </div>
        </motion.div>

        <motion.div className="card ov-check" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32, duration: 0.6, ease }}>
          <div className="card-head">
            <h3>{t.panel.overview.checklist}</h3>
            <Ring pct={pct} label={`${done}/${checks.length}`} />
          </div>
          {pct === 1 ? (
            <p className="ov-done">{t.panel.overview.done}</p>
          ) : (
            <ul>
              {checks.map((c, i) => (
                <motion.li key={c.k} className={c.done ? "done" : ""} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.05 }}>
                  <i aria-hidden>
                    {c.done && (
                      <svg viewBox="0 0 24 24"><path d="m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z" /></svg>
                    )}
                  </i>
                  {t.panel.overview.items[c.k]}
                </motion.li>
              ))}
            </ul>
          )}
          {pct < 1 && (
            <button type="button" className="btn btn-sm" onClick={() => onGo("customize")}>
              {t.panel.overview.goCustomize}
            </button>
          )}
        </motion.div>

        <motion.div className="card ov-qr" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.39, duration: 0.6, ease }}>
          <QrCard slug={bio.slug} accent={s.accent} />
        </motion.div>

        <motion.div className="card ov-meta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.46, duration: 0.6, ease }}>
          <div className="card-head">
            <h3>{t.panel.overview.badges}</h3>
            <button type="button" className="link-btn" onClick={() => onSub("badges")}>
              {t.panel.nav.badges}
            </button>
          </div>
          <div className="ov-badges">
            {bio.badges.length ? (
              bio.badges.map((b) => (
                <span key={b}>
                  <BadgeIcon id={b} size={16} />
                  {t.panel.badges.names[b]}
                </span>
              ))
            ) : (
              <small>—</small>
            )}
          </div>
          <dl>
            <dt>{t.panel.overview.memberSince}</dt>
            <dd>{created}</dd>
          </dl>
        </motion.div>
      </div>
    </div>
  );
}

function Ring({ pct, label }: { pct: number; label: string }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  return (
    <span className="ring">
      <svg viewBox="0 0 44 44" width="44" height="44">
        <circle cx="22" cy="22" r={r} className="ring-bg" />
        <motion.circle
          cx="22"
          cy="22"
          r={r}
          className="ring-fg"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ duration: 1.2, ease, delay: 0.3 }}
        />
      </svg>
      <b>{label}</b>
    </span>
  );
}

function QrCard({ slug, accent }: { slug: string; accent: string }) {
  const { t } = useI18n();
  const [svg, setSvg] = useState("");
  const [origin, setOrigin] = useState("https://fedline.pl");
  useEffect(() => setOrigin(window.location.origin), []);
  const url = `${origin}/${slug}`;
  // level H survives the logo covering the middle of the code
  useEffect(() => {
    QRCode.toString(url, { type: "svg", margin: 1, color: { dark: "#000000", light: "#ffffff" }, errorCorrectionLevel: "H" }).then(setSvg).catch(() => {});
  }, [url]);

  const download = async () => {
    const size = 1024;
    const qr = await QRCode.toDataURL(url, { width: size, margin: 2, color: { dark: "#000000", light: "#ffffff" }, errorCorrectionLevel: "H" });
    const load = (src: string) =>
      new Promise<HTMLImageElement>((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = src;
      });
    const [qrImg, logo] = await Promise.all([load(qr), load("/logo-512.png")]);
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(qrImg, 0, 0, size, size);
    const box = size * 0.24;
    const x = (size - box) / 2;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.roundRect(x, x, box, box, box * 0.22);
    ctx.fill();
    const pad = box * 0.12;
    ctx.drawImage(logo, x + pad, x + pad, box - pad * 2, box - pad * 2);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `fedline-${slug}.png`;
    a.click();
  };

  return (
    <>
      <div className="card-head">
        <h3>{t.panel.overview.qr}</h3>
      </div>
      <div className="qr-row">
        <div className="qr-img" style={{ boxShadow: `0 0 40px -12px ${accent}` }}>
          <div className="qr-svg" dangerouslySetInnerHTML={{ __html: svg }} />
          <span className="qr-logo" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-256.png" alt="" />
          </span>
        </div>
        <div>
          <p>{t.panel.overview.qrBody}</p>
          <button type="button" className="btn btn-ghost btn-sm" onClick={download}>
            {t.panel.overview.qrDownload}
          </button>
        </div>
      </div>
    </>
  );
}
