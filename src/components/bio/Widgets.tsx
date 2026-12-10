"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { hexToRgb, type BioSettings } from "@/lib/settings";
import { useI18n } from "@/lib/i18n/client";

type Invite = { ok: true; code: string; name: string; icon: string | null; members: number | null; online: number | null };

/** Discord server, clock, countdown and rotating quotes (Premium). */
export default function Widgets({ s }: { s: BioSettings }) {
  const has = !!s.inviteCode || s.showClock || !!s.countdownDate || s.quotes.length > 0;
  if (!has) return null;
  const color = s.widgetBorderColor || s.accent;
  const style = {
    "--bw-c": color,
    "--bw-rgb": hexToRgb(color),
    "--bw-w": `${s.widgetBorderWidth}px`,
    ...(s.widgetRadius >= 0 ? { "--bw-r": `${s.widgetRadius}px` } : {}),
  } as CSSProperties;
  return (
    <div className={`bio-widgets bw-border-${s.widgetBorder}`} style={style}>
      {s.inviteCode && <InviteWidget code={s.inviteCode} />}
      {(s.showClock || s.countdownDate) && (
        <div className="bw-row">
          {s.showClock && <ClockWidget tz={s.timezone} />}
          {s.countdownDate && <CountdownWidget date={s.countdownDate} label={s.countdownLabel} />}
        </div>
      )}
      {s.quotes.length > 0 && <QuotesWidget quotes={s.quotes} />}
    </div>
  );
}

function useNow(ms = 1000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

function InviteWidget({ code }: { code: string }) {
  const { t, locale } = useI18n();
  const [data, setData] = useState<Invite | null | false>(null);
  useEffect(() => {
    let alive = true;
    setData(null);
    const id = setTimeout(() => {
      fetch(`/api/invite?code=${encodeURIComponent(code)}`)
        .then((r) => r.json())
        .then((j) => alive && setData(j.ok ? j : false))
        .catch(() => alive && setData(false));
    }, 400);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [code]);
  if (data === false) return null;
  return (
    <a className="bw bw-invite" href={`https://discord.gg/${code}`} target="_blank" rel="noopener noreferrer">
      {data?.icon ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.icon} alt="" />
      ) : (
        <span className="bw-invite-ph">{data?.name?.[0] ?? ""}</span>
      )}
      <div>
        <strong>{data?.name ?? "…"}</strong>
        {data && (
          <span>
            {data.online != null && (
              <>
                <i className="dot on" />
                {data.online.toLocaleString(locale)} {t.bio.widgets.online}
              </>
            )}
            {data.members != null && (
              <>
                <i className="dot" />
                {data.members.toLocaleString(locale)} {t.bio.widgets.members}
              </>
            )}
          </span>
        )}
      </div>
      <em>{t.bio.widgets.join}</em>
    </a>
  );
}

function ClockWidget({ tz }: { tz: string }) {
  const { t, locale } = useI18n();
  const now = useNow();
  const time = now ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: tz }).format(now) : "--:--:--";
  const city = tz.split("/").pop()?.replace(/_/g, " ");
  return (
    <div className="bw bw-clock">
      <small>
        {t.bio.widgets.localTime} · {city}
      </small>
      <strong>{time}</strong>
    </div>
  );
}

function CountdownWidget({ date, label }: { date: string; label: string }) {
  const { t } = useI18n();
  const now = useNow();
  const target = new Date(date.length === 10 ? `${date}T00:00` : date).getTime();
  const diff = now ? Math.max(0, target - now) : 0;
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const sec = Math.floor((diff / 1000) % 60);
  const u = t.bio.widgets.units;
  return (
    <div className="bw bw-count">
      <small>{label || t.bio.widgets.countdown}</small>
      <strong>
        {diff === 0 && now ? (
          t.bio.widgets.now
        ) : (
          <>
            {d}
            <i>{u.d}</i> {String(h).padStart(2, "0")}
            <i>{u.h}</i> {String(m).padStart(2, "0")}
            <i>{u.m}</i> {String(sec).padStart(2, "0")}
            <i>{u.s}</i>
          </>
        )}
      </strong>
    </div>
  );
}

function QuotesWidget({ quotes }: { quotes: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    setI(0);
    if (quotes.length < 2) return;
    const id = setInterval(() => setI((v) => (v + 1) % quotes.length), 5000);
    return () => clearInterval(id);
  }, [quotes]);
  return (
    <div className="bw bw-quote">
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(4px)" }} transition={{ duration: 0.5 }}>
          {quotes[i % quotes.length]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
