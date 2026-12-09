"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { BioSettings } from "@/lib/settings";
import type { BadgeId } from "@/lib/badges";
import type { Analytics, BioData, PublicUser } from "@/lib/data";
import Logo from "@/components/ui/Logo";
import LangSwitcher from "@/components/ui/LangSwitcher";
import Overview from "./Overview";
import AnalyticsTab from "./AnalyticsTab";
import BadgesTab from "./BadgesTab";
import SettingsTab from "./SettingsTab";
import Customize from "./Customize";
import PremiumTab from "./PremiumTab";
import { CROWN } from "./PremiumGate";
import CrewTab from "./CrewTab";
import GamingTab from "./GamingTab";
import AboutTab from "./AboutTab";
import LinksTab from "./LinksTab";
import type { CrewPanelState } from "@/lib/crew-shared";

export type MainTab = "account" | "customize" | "links" | "crew" | "other" | "premium";
export type SubTab = "overview" | "analytics" | "badges" | "settings";
export type OtherTab = "about" | "gaming";
export type SaveState = "idle" | "saving" | "saved" | "error";

const SUBS: SubTab[] = ["overview", "analytics", "badges", "settings"];
const OTHER_SUBS: OtherTab[] = ["about", "gaming"];
const TABS: MainTab[] = ["account", "customize", "links", "crew", "other", "premium"];
const ease = [0.16, 1, 0.3, 1] as const;

const NAV_ICON: Record<MainTab, string> = {
  account: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z",
  customize: "M19.4 3.6a2 2 0 0 1 0 2.8L11 14.8 9.2 13l8.4-8.4a2 2 0 0 1 1.8-1Zm-11.6 11c1.4 0 2.6 1.2 2.6 2.6C10.4 19.8 8.3 21 5 21c1-1 1-2.3 1-3.6 0-1.6.8-2.8 1.8-2.8Z",
  premium: CROWN,
  crew: "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm-2.5 7a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm5 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM12 17c-1.7 0-4.4-.7-4.5-2.2.5-.8 1.6-1.3 2.9-1.3.6 0 1.1.1 1.6.3.5-.2 1-.3 1.6-.3 1.3 0 2.4.5 2.9 1.3-.1 1.5-2.8 2.2-4.5 2.2Z",
  other: "M5 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
  links: "M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0Zm-3.9 5.3a4 4 0 0 1 0-5.7l2.1-2.1 1.4 1.4-2.1 2.1a2 2 0 1 0 2.8 2.8l2.1-2.1 1.4 1.4-2.1 2.1a4 4 0 0 1-5.6 0Zm8.5-5.6-1.4-1.4 2.1-2.1a2 2 0 1 0-2.8-2.8l-2.1 2.1-1.4-1.4 2.1-2.1a4 4 0 1 1 5.6 5.6l-2.1 2.1Z",
};

export default function PanelApp({
  initialBio,
  initialCrew,
  user,
  analytics,
  allBadges,
  premiumResult,
}: {
  initialBio: BioData;
  initialCrew: CrewPanelState;
  user: PublicUser;
  analytics: Analytics;
  allBadges: BadgeId[];
  premiumResult: "success" | "pending" | "cancel" | null;
}) {
  const { t } = useI18n();
  const [tab, setTab] = useState<MainTab>(premiumResult ? "premium" : "account");
  const [notice, setNotice] = useState(premiumResult);
  const [sub, setSub] = useState<SubTab>("overview");
  const [other, setOther] = useState<OtherTab>("about");
  const [crew, setCrew] = useState<CrewPanelState>(initialCrew);
  const [settings, setSettings] = useState<BioSettings>(initialBio.settings);
  const [slug, setSlug] = useState(initialBio.slug);
  const [save, setSave] = useState<SaveState>("idle");
  const [copied, setCopied] = useState(false);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(settings);
  latest.current = settings;

  // restore tab from the URL hash
  useEffect(() => {
    if (premiumResult) {
      history.replaceState(null, "", "/panel#premium");
      return;
    }
    const apply = () => {
      const h = window.location.hash.slice(1);
      if (h === "customize" || h === "links" || h === "premium" || h === "crew") setTab(h);
      else if ((OTHER_SUBS as string[]).includes(h)) {
        setTab("other");
        setOther(h as OtherTab);
      } else if ((SUBS as string[]).includes(h)) {
        setTab("account");
        setSub(h as SubTab);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(id);
  }, [notice]);
  useEffect(() => {
    const h = tab === "account" ? sub : tab === "other" ? other : tab;
    history.replaceState(null, "", `#${h}`);
  }, [tab, sub, other]);

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    setSave("saving");
    try {
      const r = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: latest.current }),
      });
      if (!r.ok) throw new Error(String(r.status));
      setSave("saved");
    } catch {
      dirty.current = true;
      setSave("error");
    }
  }, []);

  /** Update settings locally (live preview) and autosave shortly after. */
  const update = useCallback(
    (patch: Partial<BioSettings>, immediate = false) => {
      setSettings((s) => ({ ...s, ...patch }));
      dirty.current = true;
      setSave("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, immediate ? 50 : 700);
    },
    [flush],
  );

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        flush();
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [flush]);

  const url = `fedline.pl/${slug}`;
  const copy = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}/${slug}`).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const logout = async () => {
    await flush();
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  const bio: BioData = {
    ...initialBio,
    slug,
    settings,
    crew: crew.crew
      ? {
          slug: crew.crew.slug,
          name: crew.crew.name,
          tag: crew.crew.tag,
          color: crew.crew.color,
          logoUrl: crew.crew.logoUrl,
          description: crew.crew.description,
          memberCount: crew.members.length,
          members: crew.members.slice(0, 8).map((m) => ({ name: m.name, avatar: m.avatar })),
        }
      : null,
  };
  const title = tab === "account" ? t.panel.nav[sub] : tab === "other" ? t.panel.nav[other] : t.panel.nav[tab];
  const pendingInvites = crew.myInvites.length;

  return (
    <div className="panel">
      <aside className="p-side">
        <div className="p-side-top">
          <Logo />
        </div>
        <nav className="p-nav" aria-label="Panel">
          {TABS.map((k) => (
            <div key={k} className="p-nav-group">
              <button type="button" className={`p-nav-item ${tab === k ? "on" : ""} ${k === "premium" ? "is-premium" : ""}`} onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined}>
                {tab === k && <motion.span layoutId="p-nav-pill" className="p-nav-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                <svg viewBox="0 0 24 24" aria-hidden><path d={NAV_ICON[k]} /></svg>
                <span>{t.panel.nav[k]}</span>
                {k === "links" && settings.links.length > 0 && <em className="soon">{settings.links.length}</em>}
                {k === "premium" && user.premium && <em className="soon owned">✓</em>}
                {k === "crew" && pendingInvites > 0 && <em className="soon count">{pendingInvites}</em>}
              </button>
              <AnimatePresence initial={false}>
                {k === "account" && tab === "account" && (
                  <motion.div className="p-subnav" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
                    {SUBS.map((s) => (
                      <button key={s} type="button" className={sub === s ? "on" : ""} onClick={() => setSub(s)}>
                        {sub === s && <motion.i layoutId="p-sub-dot" className="p-sub-dot" transition={{ type: "spring", stiffness: 500, damping: 34 }} />}
                        {t.panel.nav[s]}
                      </button>
                    ))}
                  </motion.div>
                )}
                {k === "other" && tab === "other" && (
                  <motion.div className="p-subnav" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
                    {OTHER_SUBS.map((s) => (
                      <button key={s} type="button" className={other === s ? "on" : ""} onClick={() => setOther(s)}>
                        {other === s && <motion.i layoutId="p-sub-dot-other" className="p-sub-dot" transition={{ type: "spring", stiffness: 500, damping: 34 }} />}
                        {t.panel.nav[s]}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>
        {user.isAdmin && (
          <a href="/admin" className="p-admin-link">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Zm0 5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm0 11.5c-2 0-3.8-1-4.8-2.6.1-1.6 3.2-2.4 4.8-2.4s4.7.8 4.8 2.4c-1 1.6-2.8 2.6-4.8 2.6Z" /></svg>
            {t.panel.nav.admin}
          </a>
        )}
        <div className="p-side-bottom">
          <LangSwitcher />
          <div className="p-user">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={user.avatar} alt="" />
            <div>
              <strong>{user.name}</strong>
              <small>@{user.username}</small>
            </div>
            <button type="button" onClick={logout} aria-label={t.common.logout} title={t.common.logout}>
              <svg viewBox="0 0 24 24"><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5v-2H5V5h5V3Zm6.6 4.6L15.2 9l2 2H9v2h8.2l-2 2 1.4 1.4L21 12l-4.4-4.4Z" /></svg>
            </button>
          </div>
        </div>
      </aside>

      <div className="p-main">
        <header className="p-top">
          <AnimatePresence mode="wait">
            <motion.h1 key={title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}>
              {title}
            </motion.h1>
          </AnimatePresence>
          <div className="p-top-right">
            <SaveBadge state={save} />
            <div className="p-link">
              <span>
                fedline.pl/<b>{slug}</b>
              </span>
              <button type="button" onClick={copy} title={t.common.copy}>
                <AnimatePresence mode="wait" initial={false}>
                  {copied ? (
                    <motion.svg key="ok" viewBox="0 0 24 24" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><path d="m9.5 16.2-4.2-4.2-1.4 1.4 5.6 5.6 11-11-1.4-1.4z" /></motion.svg>
                  ) : (
                    <motion.svg key="cp" viewBox="0 0 24 24" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}><path d="M16 1H6a2 2 0 0 0-2 2v12h2V3h10V1Zm3 4H10a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16h-9V7h9v14Z" /></motion.svg>
                  )}
                </AnimatePresence>
                <span className="sr-only">{copied ? t.common.copied : t.common.copy}</span>
              </button>
              <a href={`/${slug}`} target="_blank" rel="noopener" title={t.common.open}>
                <svg viewBox="0 0 24 24"><path d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14V3ZM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" /></svg>
                <span className="sr-only">{t.common.open}</span>
              </a>
            </div>
          </div>
        </header>

        {initialBio.suspended && (
          <motion.div className="p-suspended" role="alert" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-6.3 5.1 11.2 11.2A8 8 0 0 1 5.7 7.1Zm12.6 9.8L7.1 5.7a8 8 0 0 1 11.2 11.2Z" /></svg>
            <div>
              <strong>{t.panel.suspended.title}</strong>
              <p>{t.panel.suspended.body}</p>
              {initialBio.suspended.reason && (
                <p className="p-suspended-reason">
                  {t.panel.suspended.reason}: {initialBio.suspended.reason}
                </p>
              )}
            </div>
          </motion.div>
        )}

        {tab === "account" && (
          <div className="p-mobile-sub" role="tablist">
            {SUBS.map((s) => (
              <button key={s} type="button" role="tab" aria-selected={sub === s} onClick={() => setSub(s)}>
                {t.panel.nav[s]}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={tab === "account" ? sub : tab === "other" ? other : tab}
            className="p-content"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease }}
          >
            {tab === "account" && sub === "overview" && (
              <Overview bio={bio} user={user} analytics={analytics} onGo={(k) => setTab(k)} onSub={setSub} />
            )}
            {tab === "account" && sub === "analytics" && <AnalyticsTab analytics={analytics} />}
            {tab === "account" && sub === "badges" && (
              <BadgesTab
                earned={bio.badges}
                all={allBadges}
                hidden={settings.hiddenBadges}
                onToggle={(id) =>
                  update({
                    hiddenBadges: settings.hiddenBadges.includes(id) ? settings.hiddenBadges.filter((x) => x !== id) : [...settings.hiddenBadges, id],
                  }, true)
                }
              />
            )}
            {tab === "account" && sub === "settings" && <SettingsTab slug={slug} onSlug={setSlug} user={user} onLogout={logout} />}
            {tab === "customize" && <Customize bio={bio} update={update} premium={user.premium} onUpgrade={() => setTab("premium")} />}
            {tab === "crew" && <CrewTab state={crew} onState={setCrew} user={user} settings={settings} update={update} onUpgrade={() => setTab("premium")} />}
            {tab === "other" && other === "gaming" && <GamingTab bio={bio} update={update} />}
            {tab === "other" && other === "about" && <AboutTab bio={bio} update={update} />}
            {tab === "premium" && (
              <PremiumTab user={user} avatar={settings.avatarUrl || user.avatar} accent={settings.accent} name={settings.displayName || user.name} onCustomize={() => setTab("customize")} />
            )}
            {tab === "links" && <LinksTab bio={bio} update={update} />}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            className={`toast toast-${notice}`}
            role="status"
            initial={{ opacity: 0, y: 24, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 12, x: "-50%" }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          >
            {t.panel.premium[notice]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  const { t } = useI18n();
  if (state === "idle") return null;
  const text = state === "saving" ? t.common.saving : state === "saved" ? t.common.saved : t.common.saveError;
  return (
    <AnimatePresence mode="wait">
      <motion.span key={state} className={`save-badge s-${state}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.25 }} role="status">
        <i />
        {text}
      </motion.span>
    </AnimatePresence>
  );
}
