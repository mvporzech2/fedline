"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import Logo from "./Logo";
import LangSwitcher from "./LangSwitcher";
import { useI18n } from "@/lib/i18n/client";

export type HeaderUser = { name: string; avatar: string } | null;

export default function Header({ user, home = true }: { user: HeaderUser; home?: boolean }) {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  };

  return (
    <motion.header
      className={`site-header ${scrolled ? "scrolled" : ""}`}
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <Logo />
      <nav className="site-nav" aria-label="Main">
        <a href={`${home ? "" : "/"}#what`}>{t.nav.what}</a>
        <a href={`${home ? "" : "/"}#panel`}>{t.nav.panel}</a>
        <a href={`${home ? "" : "/"}#how`}>{t.nav.how}</a>
        <a href={`${home ? "" : "/"}#faq`}>{t.nav.faq}</a>
      </nav>
      <div className="site-actions">
        <LangSwitcher />
        {user ? (
          <div className="user-menu" ref={menuRef}>
            <button type="button" className="user-chip" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={user.avatar} alt="" width={30} height={30} />
              <span>{user.name}</span>
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  className="user-drop"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link href="/panel">{t.nav.panel}</Link>
                  <button type="button" onClick={logout}>{t.common.logout}</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Link className="btn btn-sm" href="/panel">
            {t.common.login}
          </Link>
        )}
      </div>
    </motion.header>
  );
}
