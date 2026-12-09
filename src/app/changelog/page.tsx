import type { Metadata } from "next";
import { getDict } from "@/lib/i18n/server";
import { CHANGELOG } from "@/content/changelog";
import InfoShell from "@/components/pages/InfoShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Changelog" };

export default async function ChangelogPage() {
  const { t, locale } = await getDict();
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" });
  return (
    <InfoShell title={t.pages.changelog.title} sub={t.pages.changelog.sub}>
      <ol className="cl">
        {CHANGELOG[locale].map((r, i) => (
          <li key={r.version} className={`cl-rel ${i === 0 ? "latest" : ""}`}>
            <div className="cl-meta">
              <span className="cl-ver">v{r.version}</span>
              <time dateTime={r.date}>{fmt.format(new Date(r.date))}</time>
            </div>
            <div className="cl-card">
              <h2>{r.title}</h2>
              <ul>
                {r.items.map((it, k) => (
                  <li key={k}>
                    <em className={`cl-type t-${it.type}`}>{t.pages.changelog.types[it.type]}</em>
                    <span>{it.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </InfoShell>
  );
}
