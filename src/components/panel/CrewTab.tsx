"use client";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n";
import type { PublicUser } from "@/lib/data";
import type { BioSettings } from "@/lib/settings";
import { hexToRgb } from "@/lib/settings";
import {
  CREW_COLORS,
  CREW_LIMITS,
  canManage,
  crewSlugProblem,
  normalizeCrewSlug,
  normalizeTag,
  type CrewBadge,
  type CrewMemberView,
  type CrewPanelState,
  type CrewRole,
} from "@/lib/crew-shared";
import Uploader from "./Uploader";
import { ColorInput, Field, TextInput, Toggle } from "./controls";
import { CROWN } from "./PremiumGate";
import type { SlugState } from "@/components/ui/useSlugCheck";

const ease = [0.16, 1, 0.3, 1] as const;
const SHIELD = "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z";

type Run = (action: string, data?: Record<string, unknown>, ok?: string) => Promise<boolean>;
type Toast = { kind: "ok" | "err"; text: string } | null;

export default function CrewTab({
  state,
  onState,
  user,
  settings,
  update,
  onUpgrade,
}: {
  state: CrewPanelState;
  onState: (s: CrewPanelState) => void;
  user: PublicUser;
  settings: BioSettings;
  update: (p: Partial<BioSettings>, immediate?: boolean) => void;
  onUpgrade: () => void;
}) {
  const { t } = useI18n();
  const c = t.crew;
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);

  const run: Run = async (action, data = {}, ok) => {
    setBusy(action);
    try {
      const r = await fetch("/api/crew", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...data }) });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; reason?: string; state?: CrewPanelState };
      if (j.state) onState(j.state);
      if (!j.ok) {
        const errs = c.errors as Record<string, string>;
        setToast({ kind: "err", text: errs[j.reason ?? ""] ?? errs.server });
        return false;
      }
      if (ok) setToast({ kind: "ok", text: ok });
      return true;
    } catch {
      setToast({ kind: "err", text: c.errors.server });
      return false;
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="crew">
      {state.crew ? (
        <CrewManage state={state} run={run} busy={busy} settings={settings} update={update} me={user.id} />
      ) : (
        <CrewEmpty state={state} run={run} busy={busy} premium={user.premium} onUpgrade={onUpgrade} />
      )}
      <AnimatePresence>
        {toast && (
          <motion.div
            className={`toast ${toast.kind === "err" ? "toast-cancel" : "toast-success"}`}
            role="status"
            initial={{ opacity: 0, y: 24, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 12, x: "-50%" }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ------------------------------------------------------------------ shared bits

export function CrewPill({ crew, as = "span" }: { crew: Pick<CrewBadge, "tag" | "name" | "color" | "logoUrl">; as?: "span" | "div" }) {
  const Tag = as;
  return (
    <Tag className="bio-crew is-static" style={{ "--crew": crew.color, "--crew-rgb": hexToRgb(crew.color) } as CSSProperties}>
      {crew.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={crew.logoUrl} alt="" />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden><path d={SHIELD} /></svg>
      )}
      <b>{crew.tag || "TAG"}</b>
      <span>{crew.name || "…"}</span>
    </Tag>
  );
}

function CrewLogo({ crew, size = 56 }: { crew: Pick<CrewBadge, "logoUrl" | "color" | "tag">; size?: number }) {
  return crew.logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="crew-logo" src={crew.logoUrl} alt="" width={size} height={size} style={{ width: size, height: size }} />
  ) : (
    <span className="crew-logo is-empty" style={{ width: size, height: size, "--crew": crew.color } as CSSProperties} aria-hidden>
      {crew.tag.slice(0, 3)}
    </span>
  );
}

/** Two-step button for actions that can't be undone. */
function ConfirmButton({ children, confirm, onConfirm, className = "btn btn-ghost btn-sm", disabled }: { children: ReactNode; confirm: string; onConfirm: () => void; className?: string; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <button
      type="button"
      className={`${className} ${armed ? "is-armed" : ""}`}
      disabled={disabled}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={armed ? "a" : "b"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
          {armed ? confirm : children}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function useCrewSlugCheck(raw: string, current?: string): SlugState {
  const [st, setSt] = useState<SlugState>("idle");
  useEffect(() => {
    const s = normalizeCrewSlug(raw);
    if (!s) return setSt("idle");
    if (current && s === current) return setSt("same");
    const p = crewSlugProblem(s);
    if (p) return setSt(p);
    setSt("checking");
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const r = await fetch(`/api/crew?check=${encodeURIComponent(s)}`, { signal: ctrl.signal });
        const j = (await r.json()) as { available: boolean; reason?: SlugState };
        setSt(j.available ? "available" : (j.reason ?? "taken"));
      } catch (e) {
        if ((e as Error).name !== "AbortError") setSt("idle");
      }
    }, 320);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [raw, current]);
  return st;
}

function SlugLine({ state }: { state: SlugState }) {
  const { t } = useI18n();
  const msg = state === "checking" ? t.slug.checking : state === "available" ? t.crew.slugFree : state === "taken" ? t.crew.slugTaken : state === "invalid" ? t.crew.slugInvalid : state === "reserved" ? t.slug.reserved : "";
  const cls = state === "available" ? "ok" : state === "checking" ? "wait" : msg ? "bad" : "";
  return (
    <div className={`slug-status ${cls}`} aria-live="polite">
      {msg && <i />}
      <AnimatePresence mode="wait">
        <motion.span key={state} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
          {msg}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

const cleanCrewSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, CREW_LIMITS.slugMax);

// ------------------------------------------------------------------ not in a crew

function CrewEmpty({ state, run, busy, premium, onUpgrade }: { state: CrewPanelState; run: Run; busy: string | null; premium: boolean; onUpgrade: () => void }) {
  const { t, locale } = useI18n();
  const c = t.crew;
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [code, setCode] = useState("");
  const live = useCrewSlugCheck(slug);

  // suggest the address from the name until the user edits it
  useEffect(() => {
    if (slugTouched) return;
    setSlug(
      cleanCrewSlug(
        name
          .normalize("NFD")
          .replace(/[̀-ͯ]/g, "")
          .replace(/ł/gi, "l")
          .replace(/\s+/g, "-"),
      ).replace(/^[-_]+|[-_]+$/g, ""),
    );
  }, [name, slugTouched]);

  const ready = name.trim().length >= CREW_LIMITS.nameMin && /^[A-Z0-9]{2,5}$/.test(tag) && live === "available";

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!premium) return onUpgrade();
    if (!ready) return;
    await run("create", { name, tag, slug }, c.created);
  };

  const join = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (await run("join", { code }, c.joined)) setCode("");
  };

  return (
    <div className="crew-empty">
      <AnimatePresence initial={false}>
        {state.myInvites.length > 0 && (
          <motion.section className="card crew-inbox" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease }}>
            <h3>{c.inboxTitle}</h3>
            <ul>
              {state.myInvites.map((inv) => (
                <motion.li key={inv.crewId} layout exit={{ opacity: 0, x: -20 }} style={{ "--crew": inv.crew.color } as CSSProperties}>
                  <CrewLogo crew={inv.crew} size={48} />
                  <div className="crew-inbox-id">
                    <strong>
                      <em>{inv.crew.tag}</em> {inv.crew.name}
                    </strong>
                    <small>
                      {fmt(c.invitedBy, { name: inv.invitedBy })}, {fmt(c.memberCount, { n: inv.crew.memberCount.toLocaleString(locale) })}
                    </small>
                  </div>
                  <div className="crew-inbox-act">
                    <button type="button" className="btn btn-sm" disabled={!!busy} onClick={() => run("accept", { crewId: inv.crewId }, c.joined)}>
                      {c.accept}
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run("decline", { crewId: inv.crewId })}>
                      {c.decline}
                    </button>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.section className="card crew-create" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
        <div className="crew-create-copy">
          <h3>
            {c.createTitle}
            {!premium && (
              <span className="crew-prem">
                <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
                Premium
              </span>
            )}
          </h3>
          <p className="muted">{c.createBody}</p>
          <div className="crew-sample">
            <small>{c.samplePill}</small>
            <CrewPill crew={{ tag: tag || "TAG", name: name || c.namePh, color: "#ff2340", logoUrl: null }} />
          </div>
        </div>
        <form className="crew-form" onSubmit={create}>
          <Field label={c.name} htmlFor="crew-name">
            <TextInput id="crew-name" value={name} onChange={setName} max={CREW_LIMITS.nameMax} placeholder={c.namePh} />
          </Field>
          <Field label={c.tag} hint={c.tagHint} htmlFor="crew-tag">
            <TextInput id="crew-tag" value={tag} onChange={(v) => setTag(normalizeTag(v))} max={5} placeholder="FED" />
          </Field>
          <Field label={c.address} htmlFor="crew-slug">
            <label className="slug-field">
              <span className="prefix">fedline.pl/e/</span>
              <input
                id="crew-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(cleanCrewSlug(e.target.value));
                }}
                maxLength={CREW_LIMITS.slugMax}
                spellCheck={false}
                autoComplete="off"
              />
              <span className="slug-count">
                {slug.length}/{CREW_LIMITS.slugMax}
              </span>
            </label>
            <SlugLine state={live} />
          </Field>
          {premium ? (
            <button className="btn" type="submit" disabled={!ready || !!busy}>
              {busy === "create" ? c.creating : c.create}
            </button>
          ) : (
            <button className="btn prem-btn" type="button" onClick={onUpgrade}>
              <svg viewBox="0 0 24 24" aria-hidden><path d={CROWN} /></svg>
              {c.unlock}
            </button>
          )}
        </form>
      </motion.section>

      <motion.section className="card crew-joincard" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.6, ease }}>
        <h3>{c.joinTitle}</h3>
        <p className="muted">{c.joinBody}</p>
        <form className="crew-inline" onSubmit={join}>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="fedline.pl/e/ekipa?join=…" spellCheck={false} autoComplete="off" aria-label={c.joinTitle} />
          <button className="btn btn-ghost" type="submit" disabled={!code.trim() || !!busy}>
            {c.join}
          </button>
        </form>
      </motion.section>
    </div>
  );
}

// ------------------------------------------------------------------ in a crew

function CrewManage({
  state,
  run,
  busy,
  settings,
  update,
  me,
}: {
  state: CrewPanelState;
  run: Run;
  busy: string | null;
  settings: BioSettings;
  update: (p: Partial<BioSettings>, immediate?: boolean) => void;
  me: string;
}) {
  const { t, locale } = useI18n();
  const c = t.crew;
  const crew = state.crew!;
  const role = state.myRole!;
  const manager = canManage(role);
  const [copied, setCopied] = useState<string | null>(null);
  const [origin, setOrigin] = useState("https://fedline.pl");
  useEffect(() => setOrigin(window.location.origin), []);

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  const since = new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : locale === "pl" ? "pl-PL" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(crew.createdAt));

  return (
    <div className="crew-manage" style={{ "--crew": crew.color, "--crew-rgb": hexToRgb(crew.color) } as CSSProperties}>
      <motion.section className="crew-hero" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
        <div className="crew-hero-bg" aria-hidden>
          {crew.bannerUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={crew.bannerUrl} alt="" />
          )}
        </div>
        <div className="crew-hero-body">
          <CrewLogo crew={crew} size={76} />
          <div className="crew-hero-id">
            <span className="crew-hero-tag">{crew.tag}</span>
            <h2>{crew.name}</h2>
            <p>
              {fmt(c.memberCount, { n: crew.memberCount.toLocaleString(locale) })} / {CREW_LIMITS.members}
              <span className="crew-dot" aria-hidden />
              {fmt(c.since, { date: since })}
              <span className="crew-dot" aria-hidden />
              <span className={`cm-role r-${role}`}>{c.roles[role]}</span>
            </p>
          </div>
          <div className="crew-hero-link">
            <span>
              fedline.pl/e/<b>{crew.slug}</b>
            </span>
            <button type="button" onClick={() => copy("page", `${origin}/e/${crew.slug}`)} title={t.common.copy}>
              {copied === "page" ? <svg viewBox="0 0 24 24"><path d="m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z" /></svg> : <svg viewBox="0 0 24 24"><path d="M16 1H6a2 2 0 0 0-2 2v12h2V3h10V1Zm3 4H10a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16h-9V7h9v14Z" /></svg>}
              <span className="sr-only">{t.common.copy}</span>
            </button>
            <a href={`/e/${crew.slug}`} target="_blank" rel="noopener" title={t.common.open}>
              <svg viewBox="0 0 24 24"><path d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3ZM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" /></svg>
              <span className="sr-only">{t.common.open}</span>
            </a>
          </div>
        </div>
      </motion.section>

      <div className="crew-cols">
        <div className="crew-col">
          <Members state={state} run={run} busy={busy} me={me} />
          {manager && <Invites state={state} run={run} busy={busy} origin={origin} copied={copied} copy={copy} />}
        </div>
        <div className="crew-col">
          {manager && <Appearance key={crew.id} state={state} run={run} busy={busy} />}
          <motion.section className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12, duration: 0.6, ease }}>
            <h3>{c.onProfile}</h3>
            <div className="crew-sample">
              <CrewPill crew={crew} />
            </div>
            <Toggle label={c.showOnProfile} hint={c.showOnProfileHint} checked={settings.showCrew} onChange={(v) => update({ showCrew: v }, true)} />
          </motion.section>
          <Danger state={state} run={run} busy={busy} />
        </div>
      </div>
    </div>
  );
}

function Members({ state, run, busy, me }: { state: CrewPanelState; run: Run; busy: string | null; me: string }) {
  const { t } = useI18n();
  const c = t.crew;
  const role = state.myRole!;
  const [menu, setMenu] = useState<string | null>(null);
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".cm-menu-wrap")) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const canTitle = (m: CrewMemberView) => role === "owner" || (role === "officer" && (m.userId === me || m.role === "member"));
  const actions = (m: CrewMemberView) => {
    if (m.userId === me || m.role === "owner") return [];
    const list: { key: string; label: string; confirm?: string; danger?: boolean; run: () => void }[] = [];
    if (role === "owner") {
      if (m.role === "member") list.push({ key: "up", label: c.promote, run: () => run("setRole", { userId: m.userId, role: "officer" }, c.saved) });
      else list.push({ key: "down", label: c.demote, run: () => run("setRole", { userId: m.userId, role: "member" }, c.saved) });
      list.push({ key: "own", label: c.transfer, confirm: c.transferConfirm, run: () => run("transfer", { userId: m.userId }, c.transferred) });
    }
    if (role === "owner" || (role === "officer" && m.role === "member")) {
      list.push({ key: "kick", label: c.kick, confirm: c.kickConfirm, danger: true, run: () => run("kick", { userId: m.userId }, c.kicked) });
    }
    return list;
  };

  return (
    <motion.section className="card crew-members" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04, duration: 0.6, ease }}>
      <div className="card-head">
        <h3>{c.members}</h3>
        <span className="crew-count">
          {state.members.length}/{CREW_LIMITS.members}
        </span>
      </div>
      <ul ref={ref} className="cm-list">
        <AnimatePresence initial={false}>
          {state.members.map((m) => {
            const acts = actions(m);
            return (
              <motion.li key={m.userId} layout className="cm" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="cm-ava" src={m.avatar} alt="" />
                <div className="cm-id">
                  <strong>
                    {m.name}
                    {m.userId === me && <small className="cm-you">{c.you}</small>}
                  </strong>
                  {m.slug ? (
                    <a href={`/${m.slug}`} target="_blank" rel="noopener">
                      fedline.pl/{m.slug}
                    </a>
                  ) : (
                    <small>{c.noPage}</small>
                  )}
                </div>
                {canTitle(m) ? (
                  <TitleInput member={m} run={run} />
                ) : (
                  m.title && <em className="cm-title-ro">{m.title}</em>
                )}
                <span className={`cm-role r-${m.role}`}>{c.roles[m.role]}</span>
                <div className="cm-menu-wrap">
                  {acts.length > 0 && (
                    <button type="button" className="cm-more" aria-label={c.actions} aria-expanded={menu === m.userId} onClick={() => setMenu(menu === m.userId ? null : m.userId)}>
                      <svg viewBox="0 0 24 24"><path d="M12 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" /></svg>
                    </button>
                  )}
                  <AnimatePresence>
                    {menu === m.userId && (
                      <motion.div className="cm-menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
                        {acts.map((a) =>
                          a.confirm ? (
                            <ConfirmButton key={a.key} className={`cm-menu-item ${a.danger ? "danger" : ""}`} confirm={a.confirm} disabled={!!busy} onConfirm={() => (setMenu(null), a.run())}>
                              {a.label}
                            </ConfirmButton>
                          ) : (
                            <button key={a.key} type="button" className="cm-menu-item" disabled={!!busy} onClick={() => (setMenu(null), a.run())}>
                              {a.label}
                            </button>
                          ),
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </motion.section>
  );
}

function TitleInput({ member, run }: { member: CrewMemberView; run: Run }) {
  const { t } = useI18n();
  const [v, setV] = useState(member.title);
  useEffect(() => setV(member.title), [member.title]);
  const save = () => {
    if (v.trim() === member.title) return;
    run("setTitle", { userId: member.userId, title: v }, t.crew.saved);
  };
  return (
    <input
      className="cm-title"
      value={v}
      maxLength={CREW_LIMITS.title}
      placeholder={t.crew.titlePh}
      aria-label={t.crew.titleLabel}
      onChange={(e) => setV(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
    />
  );
}

function Invites({ state, run, busy, origin, copied, copy }: { state: CrewPanelState; run: Run; busy: string | null; origin: string; copied: string | null; copy: (k: string, v: string) => void }) {
  const { t } = useI18n();
  const c = t.crew;
  const crew = state.crew!;
  const [nick, setNick] = useState("");
  const link = crew.inviteCode ? `${origin}/e/${crew.slug}?join=${crew.inviteCode}` : null;

  const invite = async (e: FormEvent) => {
    e.preventDefault();
    if (!nick.trim()) return;
    if (await run("invite", { slug: nick }, fmt(c.invited, { nick: nick.trim() }))) setNick("");
  };

  return (
    <motion.section className="card crew-invite" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.6, ease }}>
      <h3>{c.inviteTitle}</h3>
      <p className="muted">{c.inviteBody}</p>
      <form className="crew-inline" onSubmit={invite}>
        <label className="slug-field">
          <span className="prefix">fedline.pl/</span>
          <input value={nick} onChange={(e) => setNick(e.target.value.toLowerCase().replace(/\s/g, "").slice(0, 40))} placeholder={c.nickPh} spellCheck={false} autoComplete="off" aria-label={c.inviteTitle} />
        </label>
        <button className="btn" type="submit" disabled={!nick.trim() || !!busy}>
          {c.invite}
        </button>
      </form>

      {state.sentInvites.length > 0 && (
        <div className="crew-sent">
          <small>{c.pending}</small>
          <ul>
            <AnimatePresence initial={false}>
              {state.sentInvites.map((s) => (
                <motion.li key={s.userId} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.avatar} alt="" />
                  <span>
                    {s.name}
                    {s.slug && <small>fedline.pl/{s.slug}</small>}
                  </span>
                  <button type="button" className="link-btn" disabled={!!busy} onClick={() => run("cancelInvite", { userId: s.userId })}>
                    {c.cancel}
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      )}

      <div className="crew-link">
        <div className="crew-link-head">
          <strong>{c.linkTitle}</strong>
          <small>{link ? c.linkOn : c.linkOff}</small>
        </div>
        {link ? (
          <>
            <div className="crew-link-box">
              <code>{link.replace(/^https?:\/\//, "")}</code>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => copy("link", link)}>
                {copied === "link" ? t.common.copied : t.common.copy}
              </button>
            </div>
            <div className="crew-link-act">
              <ConfirmButton className="link-btn" confirm={c.newLinkConfirm} disabled={!!busy} onConfirm={() => run("link", { enabled: true }, c.newLinkDone)}>
                {c.newLink}
              </ConfirmButton>
              <button type="button" className="link-btn" disabled={!!busy} onClick={() => run("link", { enabled: false })}>
                {c.disableLink}
              </button>
            </div>
          </>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => run("link", { enabled: true })}>
            {c.enableLink}
          </button>
        )}
      </div>
    </motion.section>
  );
}

function Appearance({ state, run, busy }: { state: CrewPanelState; run: Run; busy: string | null }) {
  const { t } = useI18n();
  const c = t.crew;
  const crew = state.crew!;
  const owner = state.myRole === "owner";
  const [d, setD] = useState({ name: crew.name, tag: crew.tag, description: crew.description, color: crew.color, discordInvite: crew.discordInvite, slug: crew.slug });
  const live = useCrewSlugCheck(d.slug, crew.slug);
  const dirty = d.name !== crew.name || d.tag !== crew.tag || d.description !== crew.description || d.color !== crew.color || d.discordInvite !== crew.discordInvite || d.slug !== crew.slug;
  const slugOk = d.slug === crew.slug || live === "available";
  const valid = d.name.trim().length >= CREW_LIMITS.nameMin && /^[A-Z0-9]{2,5}$/.test(d.tag) && slugOk;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!dirty || !valid) return;
    const patch: Record<string, unknown> = {};
    for (const k of Object.keys(d) as (keyof typeof d)[]) if (d[k] !== crew[k]) patch[k] = d[k];
    await run("update", patch, c.saved);
  };

  return (
    <motion.section className="card crew-look" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06, duration: 0.6, ease }}>
      <h3>{c.lookTitle}</h3>
      <div className="crew-uploads">
        <Uploader kind="crewLogo" crop="rounded" label={c.logo} hint={c.logoHint} value={crew.logoUrl} onUploaded={(url) => run("update", { logoUrl: url }, c.saved)} onRemove={() => run("update", { logoUrl: null })} />
        <Uploader kind="crewBanner" label={c.banner} hint={c.bannerHint} value={crew.bannerUrl} onUploaded={(url) => run("update", { bannerUrl: url }, c.saved)} onRemove={() => run("update", { bannerUrl: null })} />
      </div>
      <form className="crew-form" onSubmit={save}>
        <div className="crew-form-row">
          <Field label={c.name}>
            <TextInput value={d.name} onChange={(v) => setD({ ...d, name: v })} max={CREW_LIMITS.nameMax} />
          </Field>
          <Field label={c.tag}>
            <TextInput value={d.tag} onChange={(v) => setD({ ...d, tag: normalizeTag(v) })} max={5} />
          </Field>
        </div>
        <Field label={c.description}>
          <TextInput value={d.description} onChange={(v) => setD({ ...d, description: v })} max={CREW_LIMITS.description} multiline placeholder={c.descriptionPh} />
        </Field>
        <Field label={c.color}>
          <div className="crew-colors">
            {CREW_COLORS.map((col) => (
              <button key={col} type="button" className={`crew-swatch ${d.color === col ? "on" : ""}`} style={{ "--sw": col } as CSSProperties} onClick={() => setD({ ...d, color: col })} aria-label={col} aria-pressed={d.color === col} />
            ))}
            <ColorInput label={c.customColor} value={d.color} onChange={(v) => setD({ ...d, color: v })} />
          </div>
        </Field>
        <Field label={c.discord} hint={c.discordHint}>
          <TextInput value={d.discordInvite} onChange={(v) => setD({ ...d, discordInvite: v })} max={60} placeholder="discord.gg/…" />
        </Field>
        {owner && (
          <Field label={c.address}>
            <label className="slug-field">
              <span className="prefix">fedline.pl/e/</span>
              <input value={d.slug} onChange={(e) => setD({ ...d, slug: cleanCrewSlug(e.target.value) })} maxLength={CREW_LIMITS.slugMax} spellCheck={false} autoComplete="off" aria-label={c.address} />
            </label>
            <SlugLine state={live} />
          </Field>
        )}
        <div className="crew-save">
          <AnimatePresence>
            {dirty && (
              <motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {c.unsaved}
              </motion.small>
            )}
          </AnimatePresence>
          <button className="btn" type="submit" disabled={!dirty || !valid || !!busy}>
            {busy === "update" ? t.common.saving : c.save}
          </button>
        </div>
      </form>
    </motion.section>
  );
}

function Danger({ state, run, busy }: { state: CrewPanelState; run: Run; busy: string | null }) {
  const { t } = useI18n();
  const c = t.crew;
  const crew = state.crew!;
  const [confirm, setConfirm] = useState("");
  if (state.myRole !== "owner") {
    return (
      <motion.section className="card danger" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.6, ease }}>
        <h3>{c.leaveTitle}</h3>
        <p className="muted">{c.leaveBody}</p>
        <ConfirmButton className="btn btn-danger btn-sm" confirm={c.leaveConfirm} disabled={!!busy} onConfirm={() => run("leave", {}, c.left)}>
          {c.leave}
        </ConfirmButton>
      </motion.section>
    );
  }
  return (
    <motion.section className="card danger" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16, duration: 0.6, ease }}>
      <h3>{c.deleteTitle}</h3>
      <p className="muted">{c.deleteBody}</p>
      <div className="st-del">
        <label>
          {fmt(c.deleteType, { slug: crew.slug })}
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} spellCheck={false} autoComplete="off" />
        </label>
        <button type="button" className="btn btn-danger btn-sm" disabled={confirm.trim().toLowerCase() !== crew.slug || !!busy} onClick={() => run("delete", {}, c.deleted)}>
          {c.delete}
        </button>
      </div>
    </motion.section>
  );
}
