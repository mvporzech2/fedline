"use client";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { Analytics } from "@/lib/data";

const ease = [0.16, 1, 0.3, 1] as const;

function flag(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export default function AnalyticsTab({ analytics }: { analytics: Analytics }) {
  const { t, locale } = useI18n();
  const a = analytics;
  const empty = a.series.every((p) => p.count === 0);
  const countryName = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);

  return (
    <div className="an">
      <p className="an-sub">{t.panel.analytics.sub}</p>
      <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
        <div className="card-head">
          <h3>{t.panel.analytics.chart}</h3>
          <span className="an-total">{a.series.reduce((x, p) => x + p.count, 0).toLocaleString(locale)}</span>
        </div>
        <AreaChart series={a.series} locale={locale} />
        {empty && <p className="an-empty">{t.panel.analytics.empty}</p>}
      </motion.div>

      <div className="an-grid">
        <BarList
          title={t.panel.analytics.countries}
          rows={a.countries.map((c) => ({
            key: c.key,
            label: `${flag(c.key)}  ${c.key === "??" ? "—" : (countryName?.of(c.key) ?? c.key)}`,
            count: c.count,
          }))}
          delay={0.1}
        />
        <BarList
          title={t.panel.analytics.referrers}
          rows={a.referrers.map((r) => ({ key: r.key, label: r.key || t.panel.analytics.direct, count: r.count }))}
          delay={0.18}
        />
        <BarList
          title={t.panel.analytics.devices}
          rows={a.devices.map((d) => ({ key: d.key, label: d.key === "mobile" ? t.panel.analytics.mobile : t.panel.analytics.desktop, count: d.count }))}
          delay={0.26}
        />
      </div>
    </div>
  );
}

function BarList({ title, rows, delay }: { title: string; rows: { key: string; label: string; count: number }[]; delay: number }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <motion.div className="card barlist" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.6, ease }}>
      <h3>{title}</h3>
      {rows.length === 0 ? (
        <small className="muted">—</small>
      ) : (
        <ul>
          {rows.map((r, i) => (
            <li key={r.key}>
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: r.count / max }} transition={{ delay: delay + 0.15 + i * 0.05, duration: 0.8, ease }} />
              <span>{r.label}</span>
              <b>{r.count}</b>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
}

function AreaChart({ series, locale }: { series: { day: string; count: number }[]; locale: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 800;
  const H = 220;
  const pad = 8;
  const max = Math.max(4, ...series.map((p) => p.count));
  const pts = series.map((p, i) => [pad + (i / (series.length - 1)) * (W - pad * 2), H - pad - (p.count / max) * (H - pad * 2 - 20)] as const);
  // smooth path (Catmull-Rom → Bezier)
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x} ${Math.min(H - pad, c1y)} ${c2x} ${Math.min(H - pad, c2y)} ${p2[0]} ${p2[1]}`;
  }
  const area = `${d} L ${pts[pts.length - 1][0]} ${H} L ${pts[0][0]} ${H} Z`;
  const fmtDay = (s: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(new Date(s + "T12:00:00"));

  return (
    <div className="area" onPointerLeave={() => setHover(null)}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(series.length - 1, Math.round(((x - pad) / (W - pad * 2)) * (series.length - 1)))));
        }}
      >
        <defs>
          <linearGradient id="area-g" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff2340" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ff2340" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} className="area-grid" />
        ))}
        <motion.path d={area} fill="url(#area-g)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.4 }} />
        <motion.path d={d} className="area-line" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease }} />
        {hover !== null && (
          <>
            <line x1={pts[hover][0]} x2={pts[hover][0]} y1={0} y2={H} className="area-cursor" />
            <circle cx={pts[hover][0]} cy={pts[hover][1]} r={5} className="area-dot" />
          </>
        )}
      </svg>
      {hover !== null && (
        <div className="area-tip" style={{ left: `${(pts[hover][0] / W) * 100}%` }}>
          <b>{series[hover].count}</b>
          <span>{fmtDay(series[hover].day)}</span>
        </div>
      )}
      <div className="area-axis">
        <span>{fmtDay(series[0].day)}</span>
        <span>{fmtDay(series[series.length - 1].day)}</span>
      </div>
    </div>
  );
}
