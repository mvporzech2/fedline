"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { SUPPORT_EMAIL } from "@/content/site";

const TOPICS = ["account", "premium", "report", "bug", "other"] as const;
type Topic = (typeof TOPICS)[number];

export default function SupportForm({
  defaultName,
  account,
  defaultTopic,
  defaultLink,
}: {
  defaultName: string;
  account: { username: string; slug: string | null } | null;
  defaultTopic?: string;
  defaultLink?: string;
}) {
  const { t } = useI18n();
  const s = t.pages.support;
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic>(TOPICS.includes(defaultTopic as Topic) ? (defaultTopic as Topic) : "account");
  const [link, setLink] = useState(defaultLink ?? "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<keyof typeof s.errors | null>(null);
  const [sent, setSent] = useState(false);

  const mailto = () => {
    const body = [
      `${s.topic}: ${s.topics[topic]}`,
      account ? `Discord: @${account.username}${account.slug ? ` · fedline.pl/${account.slug}` : ""}` : "",
      link ? `${s.link}: ${link}` : "",
      "",
      message,
    ]
      .filter((x, i) => x || i === 3)
      .join("\n");
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[FedLine] ${s.topics[topic]}`)}&body=${encodeURIComponent(body)}`;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr("email");
    if (message.trim().length < 20) return setErr("short");
    setBusy(true);
    try {
      const r = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, topic, link, message, website }),
      });
      const j = (await r.json()) as { ok: boolean; reason?: keyof typeof s.errors };
      if (j.ok) setSent(true);
      else setErr(j.reason && j.reason in s.errors ? j.reason : "failed");
    } catch {
      setErr("failed");
    }
    setBusy(false);
  };

  return (
    <div className="card sup-form">
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div key="sent" className="sup-sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            <span className="sup-ok" aria-hidden>
              <svg viewBox="0 0 24 24"><path d="m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z" /></svg>
            </span>
            <h2>{s.sentTitle}</h2>
            <p>{s.sentBody}</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSent(false);
                setMessage("");
              }}
            >
              {s.another}
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} noValidate>
            <div className="sup-grid">
              <label>
                {s.name}
                <input className="adm-input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
              </label>
              <label>
                {s.email}
                <input className="adm-input" type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                <small>{s.emailHint}</small>
              </label>
            </div>
            <div className="sup-topics" role="radiogroup" aria-label={s.topic}>
              <span>{s.topic}</span>
              <div>
                {TOPICS.map((x) => (
                  <button key={x} type="button" role="radio" aria-checked={topic === x} className={topic === x ? "on" : ""} onClick={() => setTopic(x)}>
                    {s.topics[x]}
                  </button>
                ))}
              </div>
            </div>
            <AnimatePresence initial={false}>
              {topic === "report" && (
                <motion.label initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="sup-link">
                  {s.link}
                  <input className="adm-input mono" value={link} maxLength={200} onChange={(e) => setLink(e.target.value)} placeholder="fedline.pl/…" />
                </motion.label>
              )}
            </AnimatePresence>
            <label>
              {s.message}
              <textarea className="adm-input" rows={7} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={s.messagePh} required />
            </label>
            {/* honeypot */}
            <input className="sup-hp" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} aria-hidden />
            {account && (
              <p className="sup-account">
                {s.loggedAs} <b>@{account.username}</b>
                {account.slug && <span className="mono"> · fedline.pl/{account.slug}</span>}
              </p>
            )}
            {err && (
              <p className="up-err" role="alert">
                {s.errors[err]}
              </p>
            )}
            <div className="sup-actions">
              <button type="submit" className="btn" disabled={busy}>
                {busy ? s.sending : s.send}
              </button>
              {(err === "config" || err === "failed") && (
                <a className="btn btn-ghost" href={mailto()}>
                  {s.openMail}
                </a>
              )}
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
