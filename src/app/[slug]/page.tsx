import type { Metadata, Viewport } from "next";
import { cache } from "react";
import Link from "next/link";
import { getProfileBySlug, buildBioData } from "@/lib/data";
import { getCrewCardForUser } from "@/lib/crews";
import { resolveSettings, type BioSettings } from "@/lib/settings";

const resolveAccent = (raw: Partial<BioSettings>) => resolveSettings(raw).accent;
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";
import { getDict } from "@/lib/i18n/server";
import BioView from "@/components/bio/BioView";
import NotFoundView from "@/components/ui/NotFoundView";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const load = cache(async (raw: string) => {
  const slug = normalizeSlug(decodeURIComponent(raw));
  if (!validateSlugFormat(slug).ok) return { slug, row: null };
  try {
    return { slug, row: await getProfileBySlug(slug) };
  } catch (e) {
    console.error(e);
    return { slug, row: null };
  }
});

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const { row } = await load((await params).slug);
  return { themeColor: row && !row.profile.suspendedAt ? resolveAccent(row.profile.settings) : "#000000" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, row } = await load((await params).slug);
  if (!row || row.profile.suspendedAt) return { title: `fedline.pl/${slug}`, robots: { index: false } };
  const data = buildBioData(row.profile, row.user);
  const name = data.settings.displayName || data.user.name;
  const description = data.settings.description.replace(/\s+/g, " ").slice(0, 160) || `fedline.pl/${slug}`;
  // the preview image itself comes from ./opengraph-image.tsx
  return {
    title: name,
    description,
    openGraph: { title: `${name} · fedline.pl/${slug}`, description, url: `/${slug}`, siteName: "FedLine", type: "profile" },
    twitter: { card: "summary_large_image", title: name, description },
  };
}

export default async function BioPage({ params }: Props) {
  const { slug, row } = await load((await params).slug);
  if (!row) {
    if (!validateSlugFormat(slug).ok) notFound();
    return <NotFoundView free={slug} />;
  }
  if (row.profile.suspendedAt) {
    const { t } = await getDict();
    return (
      <main className="free-slug grain">
        <div>
          <span className="suspended-ico" aria-hidden>
            <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-6.3 5.1 11.2 11.2A8 8 0 0 1 5.7 7.1Zm12.6 9.8L7.1 5.7a8 8 0 0 1 11.2 11.2Z" /></svg>
          </span>
          <h1>{t.bio.suspendedTitle}</h1>
          <p>{t.bio.suspendedBody}</p>
          <Link className="btn btn-ghost" href="/">
            {t.common.home}
          </Link>
        </div>
      </main>
    );
  }
  const crew = await getCrewCardForUser(row.user.id).catch(() => null);
  return <BioView data={buildBioData(row.profile, row.user, { crew })} mode="page" />;
}
