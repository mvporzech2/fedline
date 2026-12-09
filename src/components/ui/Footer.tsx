"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/client";
import Logo from "./Logo";
import LangSwitcher from "./LangSwitcher";

export default function Footer() {
  const { t } = useI18n();
  const f = t.pages.footer;
  return (
    <footer className="site-footer">
      <div className="sf-brand">
        <Logo />
        <p>{t.landing.footer}</p>
        <LangSwitcher />
      </div>
      <nav className="sf-col" aria-label={f.product}>
        <strong>{f.product}</strong>
        <Link href="/">{t.common.home}</Link>
        <Link href="/panel">{f.panel}</Link>
        <Link href="/changelog">{f.changelog}</Link>
      </nav>
      <nav className="sf-col" aria-label={f.resources}>
        <strong>{f.resources}</strong>
        <Link href="/help">{f.help}</Link>
        <Link href="/support">{f.support}</Link>
        <Link href="/regulamin">{f.terms}</Link>
      </nav>
      <small className="sf-copy">© {new Date().getFullYear()} FedLine · support@fedline.pl</small>
    </footer>
  );
}
