import type { Metadata } from "next";
import { getDict } from "@/lib/i18n/server";
import { TERMS } from "@/content/terms";
import { TERMS_UPDATED } from "@/content/site";
import InfoShell from "@/components/pages/InfoShell";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { locale } = await getDict();
  return { title: TERMS[locale].title };
}

export default async function TermsPage() {
  const { t, locale } = await getDict();
  const doc = TERMS[locale];
  const updated = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(TERMS_UPDATED));
  return (
    <InfoShell title={doc.title} sub={`${t.pages.terms.updated}: ${updated}`}>
      <div className="doc">
        <nav className="doc-toc" aria-label={t.pages.terms.toc}>
          <strong>{t.pages.terms.toc}</strong>
          <ol>
            {doc.sections.map((s, i) => (
              <li key={i}>
                <a href={`#s${i + 1}`}>
                  <span>§{i + 1}</span> {s.h}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="doc-body">
          <p className="doc-intro">{doc.intro}</p>
          {doc.sections.map((s, i) => (
            <section key={i} id={`s${i + 1}`}>
              <h2>
                <span>§{i + 1}</span> {s.h}
              </h2>
              <ol>
                {s.p.map((x, k) => (
                  <li key={k}>{x}</li>
                ))}
              </ol>
            </section>
          ))}
        </article>
      </div>
    </InfoShell>
  );
}
