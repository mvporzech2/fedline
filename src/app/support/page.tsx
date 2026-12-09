import type { Metadata } from "next";
import Link from "next/link";
import { getDict } from "@/lib/i18n/server";
import { getCurrentUser, getProfileByUserId } from "@/lib/data";
import { SUPPORT_EMAIL } from "@/content/site";
import InfoShell from "@/components/pages/InfoShell";
import SupportForm from "@/components/pages/SupportForm";
import CopyEmail from "@/components/pages/CopyEmail";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Support" };

export default async function SupportPage({ searchParams }: { searchParams: Promise<{ topic?: string; link?: string }> }) {
  const { t } = await getDict();
  const s = t.pages.support;
  const sp = await searchParams;
  const user = await getCurrentUser().catch(() => null);
  const profile = user ? await getProfileByUserId(user.id).catch(() => null) : null;
  return (
    <InfoShell title={s.title} sub={s.sub}>
      <div className="sup">
        <SupportForm
          defaultName={user ? user.globalName || user.username : ""}
          account={user ? { username: user.username, slug: profile?.slug ?? null } : null}
          defaultTopic={sp.topic}
          defaultLink={sp.link}
        />
        <aside className="sup-side">
          <div className="card">
            <h3>{s.direct}</h3>
            <a className="sup-mail" href={`mailto:${SUPPORT_EMAIL}`}>
              {SUPPORT_EMAIL}
            </a>
            <CopyEmail email={SUPPORT_EMAIL} />
          </div>
          <div className="card">
            <p className="muted">
              {s.checkHelp} <Link href="/help" className="link-btn">{s.helpLink}</Link>.
            </p>
          </div>
        </aside>
      </div>
    </InfoShell>
  );
}
