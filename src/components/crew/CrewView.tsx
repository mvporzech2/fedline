"use client";
import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n";
import { hexToRgb } from "@/lib/settings";
import type { CrewMemberView, CrewPublic } from "@/lib/crew-shared";
import Logo from "@/components/ui/Logo";
import LangSwitcher from "@/components/ui/LangSwitcher";

export type JoinState = { code: string; state: "guest" | "can" | "member" | "other" | "expired" } | null;

const ease = [0.16, 1, 0.3, 1] as const;

export default function CrewView({ crew, members, join }: { crew: CrewPublic; members: CrewMemberView[]; join: JoinState }) {
  const { t, locale } = useI18n();
  const c = t.crew;
  const router = useRouter();
  const [joinState, setJoinState] = useState(join);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const since = new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(crew.createdAt));
  const owner = members.find((m) => m.role === "owner");

  const doJoin = async () => {
    if (!joinState) return;
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/crew", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "join", code: joinState.code }) });
      const j = (await r.json()) as { ok: boolean; reason?: string };
      if (j.ok) {
        setJoinState({ ...joinState, state: "member" });
        router.refresh();
      } else {
        const errs = c.errors as Record<string, string>;
        setErr(errs[j.reason ?? ""] ?? errs.server);
      }
    } catch {
      setErr(c.errors.server);
    } finally {
      setBusy(false);
    }
  };

  const share = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/e/${crew.slug}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const style = { "--crew": crew.color, "--crew-rgb": hexToRgb(crew.color) } as CSSProperties;
  const loginHref = joinState ? `/api/auth/login?next=${encodeURIComponent(`/e/${crew.slug}?join=${joinState.code}`)}` : "#";

  return (
    <main className="cp" style={style}>
      <div className="cp-bg" aria-hidden>
        {crew.bannerUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={crew.bannerUrl} alt="" />
        ) : (
          <div className="cp-bg-glow" />
        )}
      </div>

      <header className="cp-top">
        <Logo />
        <LangSwitcher />
      </header>

      <motion.section className="cp-hero" initial="hidden" animate="shown" variants={{ shown: { transition: { staggerChildren: 0.08 } } }}>
        <motion.div className="cp-logo" variants={{ hidden: { opacity: 0, scale: 0.8, filter: "blur(10px)" }, shown: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.8, ease } } }}>
          {crew.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={crew.logoUrl} alt="" />
          ) : (
            <span>{crew.tag}</span>
          )}
        </motion.div>
        {crew.logoUrl && (
          <motion.span className="cp-tag" variants={rise}>
            {crew.tag}
          </motion.span>
        )}
        <motion.h1 variants={rise}>{crew.name}</motion.h1>
        {crew.description && (
          <motion.p className="cp-desc" variants={rise}>
            {crew.description}
          </motion.p>
        )}
        <motion.div className="cp-facts" variants={rise}>
          <span>
            {c.members} <b>{members.length.toLocaleString(locale)}</b>
          </span>
          <span>
            {c.founded} <b>{since}</b>
          </span>
          {owner && (
            <span>
              {c.roles.owner}: <b>{owner.name}</b>
            </span>
          )}
        </motion.div>

        <motion.div className="cp-actions" variants={rise}>
          {joinState?.state === "can" && (
            <button type="button" className="btn cp-join" onClick={doJoin} disabled={busy}>
              {busy ? c.joining : c.joinThis}
            </button>
          )}
          {joinState?.state === "guest" && (
            <a className="btn cp-join" href={loginHref}>
              {c.loginToJoin}
            </a>
          )}
          {crew.discordInvite && (
            <a className="btn btn-ghost" href={`https://discord.gg/${crew.discordInvite}`} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M19.3 5.3A17 17 0 0 0 15 4l-.5 1a15.7 15.7 0 0 0-5 0L9 4a17 17 0 0 0-4.3 1.3C2 9.4 1.3 13.4 1.6 17.3A17 17 0 0 0 6.9 20l1.1-1.8c-.6-.2-1.2-.5-1.7-.9l.4-.3a12.2 12.2 0 0 0 10.6 0l.4.3c-.5.4-1.1.7-1.7.9l1.1 1.8a17 17 0 0 0 5.3-2.7c.4-4.5-.7-8.5-3.1-12ZM8.7 14.9c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Zm6.6 0c-1 0-1.9-1-1.9-2.1s.8-2.1 1.9-2.1 1.9 1 1.9 2.1-.8 2.1-1.9 2.1Z" /></svg>
              {c.discordServer}
            </a>
          )}
          <button type="button" className="btn btn-ghost" onClick={share}>
            {copied ? t.common.copied : c.copyLink}
          </button>
        </motion.div>

        <AnimatePresence>
          {(err || (joinState && joinState.state !== "can" && joinState.state !== "guest")) && (
            <motion.p className={`cp-note ${joinState?.state === "member" && !err ? "ok" : ""}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status">
              {err ??
                (joinState?.state === "member" ? (
                  <>
                    {c.youAreIn} <a href="/panel#crew">{c.openPanel}</a>
                  </>
                ) : joinState?.state === "other" ? (
                  c.errors.inCrew
                ) : (
                  c.linkExpired
                ))}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.section>

      <section className="cp-members" aria-label={c.members}>
        <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          {c.members}
        </motion.h2>
        <ul>
          {members.map((m, i) => {
            const inner = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.avatar} alt="" loading="lazy" />
                <strong>{m.name}</strong>
                {m.title && <em>{m.title}</em>}
                {m.role !== "member" && <span className={`cm-role r-${m.role}`}>{c.roles[m.role]}</span>}
              </>
            );
            return (
              <motion.li
                key={m.userId}
                className={`cp-m r-${m.role}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 + Math.min(i, 16) * 0.035, duration: 0.5, ease }}
              >
                {m.slug ? (
                  <a href={`/${m.slug}`} title={fmt(c.openProfile, { name: m.name })}>
                    {inner}
                  </a>
                ) : (
                  <div>{inner}</div>
                )}
              </motion.li>
            );
          })}
        </ul>
      </section>

      <a className="bio-made cp-made" href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-256.png" alt="" width={16} height={16} />
        {t.bio.madeWith}
      </a>
    </main>
  );
}

const rise = { hidden: { opacity: 0, y: 14 }, shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } };
