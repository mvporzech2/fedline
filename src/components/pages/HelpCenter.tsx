"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import type { HelpCategory } from "@/content/help";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l");

function Body({ lines }: { lines: string[] }) {
  const out: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = (k: number) => {
    if (list.length) out.push(<ul key={`l${k}`}>{list.map((x, i) => <li key={i}>{x}</li>)}</ul>);
    list = [];
  };
  lines.forEach((l, i) => {
    if (l.startsWith("• ")) list.push(l.slice(2));
    else {
      flush(i);
      out.push(<p key={i}>{l}</p>);
    }
  });
  flush(lines.length);
  return <>{out}</>;
}

export default function HelpCenter({ categories }: { categories: HelpCategory[] }) {
  const { t } = useI18n();
  const h = t.pages.help;
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return categories;
    return categories
      .map((c) => ({ ...c, articles: c.articles.filter((a) => norm(`${a.t} ${a.body.join(" ")} ${c.t}`).includes(n)) }))
      .filter((c) => c.articles.length);
  }, [q, categories]);
  const count = filtered.reduce((a, c) => a + c.articles.length, 0);

  return (
    <div className="hc">
      <div className="hc-search">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={h.search} aria-label={h.search} />
        <span>
          {count} {h.articles}
        </span>
      </div>

      {!q && (
        <div className="hc-cats">
          {categories.map((c, i) => (
            <motion.a key={c.id} href={`#${c.id}`} className="hc-cat" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}>
              <span className="hc-ico">
                <svg viewBox="0 0 24 24" aria-hidden><path d={c.icon} /></svg>
              </span>
              <strong>{c.t}</strong>
              <small>{c.d}</small>
              <em>
                {c.articles.length} {h.articles}
              </em>
            </motion.a>
          ))}
        </div>
      )}

      <div className="hc-layout">
        <nav className="hc-side" aria-label={h.onThisPage}>
          <strong>{h.onThisPage}</strong>
          {filtered.map((c) => (
            <div key={c.id}>
              <a href={`#${c.id}`} className="hc-side-cat">{c.t}</a>
              {c.articles.map((a) => (
                <a key={a.id} href={`#${c.id}-${a.id}`} className="hc-side-art">
                  {a.t}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="hc-content">
          <AnimatePresence mode="popLayout">
            {filtered.map((c) => (
              <motion.section key={c.id} id={c.id} className="hc-section" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h2>
                  <span className="hc-ico sm">
                    <svg viewBox="0 0 24 24" aria-hidden><path d={c.icon} /></svg>
                  </span>
                  {c.t}
                </h2>
                {c.articles.map((a) => (
                  <article key={a.id} id={`${c.id}-${a.id}`} className="hc-art">
                    <h3>
                      <a href={`#${c.id}-${a.id}`}>{a.t}</a>
                    </h3>
                    <Body lines={a.body} />
                  </article>
                ))}
              </motion.section>
            ))}
          </AnimatePresence>
          {!filtered.length && <p className="hc-empty">{h.noResults}</p>}
          <div className="hc-contact">
            <div>
              <strong>{h.contactTitle}</strong>
              <p>{h.contactBody}</p>
            </div>
            <Link href="/support" className="btn">
              {h.contactCta}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
