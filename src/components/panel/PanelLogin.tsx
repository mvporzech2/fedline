"use client";
import { motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import Logo from "@/components/ui/Logo";
import LangSwitcher from "@/components/ui/LangSwitcher";
import BgEffects from "@/components/bio/BgEffects";

const ease = [0.16, 1, 0.3, 1] as const;

export const DISCORD_ICON =
  "M20 4.6A17 17 0 0 0 15.7 3l-.5 1a15.6 15.6 0 0 0-6.4 0l-.5-1A17 17 0 0 0 4 4.6C1.3 8.6.6 12.5 1 16.4a17 17 0 0 0 5.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.8l.4-.3a12 12 0 0 0 12 0l.4.3-1.7.8 1.1 1.8a17 17 0 0 0 5.2-2.6c.5-4.5-.8-8.4-3-11.8ZM8.5 14c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth grain">
      <div className="auth-fx">
        <BgEffects effect="embers" accent="#ff2340" />
      </div>
      <header className="auth-top">
        <Logo />
        <LangSwitcher />
      </header>
      <motion.main
        className="auth-card"
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease }}
      >
        {children}
      </motion.main>
    </div>
  );
}

export default function PanelLogin({ error, reason, claim }: { error: boolean; reason?: string; claim: string }) {
  const { t } = useI18n();
  const next = claim ? `/panel?claim=${encodeURIComponent(claim)}` : "/panel";
  return (
    <AuthShell>
      <h1>{t.panel.loginTitle}</h1>
      <p>{t.panel.loginBody}</p>
      {claim && (
        <p className="auth-claim">
          fedline.pl/<b>{claim}</b>
        </p>
      )}
      {error && (
        <p className="auth-error" role="alert">
          {t.panel.loginError}
          {reason && <code className="auth-reason">{reason}</code>}
        </p>
      )}
      <a className="btn btn-discord auth-btn" href={`/api/auth/login?next=${encodeURIComponent(next)}`}>
        <svg viewBox="0 0 24 24" aria-hidden><path d={DISCORD_ICON} /></svg>
        {t.panel.loginButton}
      </a>
    </AuthShell>
  );
}
