import type { Metadata } from "next";
import Link from "next/link";
import { getProfileBySlug, buildBioData } from "@/lib/data";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";
import { getDict } from "@/lib/i18n/server";
import BioView from "@/components/bio/BioView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function load(raw: string) {
  const slug = normalizeSlug(decodeURIComponent(raw));
  if (!validateSlugFormat(slug).ok) return { slug, row: null };
  try {
    return { slug, row: await getProfileBySlug(slug) };
  } catch (e) {
    console.error(e);
    return { slug, row: null };
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, row } = await load((await params).slug);
  if (!row || row.profile.suspendedAt) return { title: `fedline.pl/${slug}`, robots: { index: false } };
  const data = buildBioData(row.profile, row.user);
  const name = data.settings.displayName || data.user.name;
  const image = data.settings.avatarUrl || data.user.avatar;
  return {
    title: name,
    description: data.settings.description || `fedline.pl/${slug}`,
    openGraph: { title: name, description: data.settings.description || undefined, images: [{ url: image }] },
    twitter: { card: "summary", title: name, images: [image] },
    other: { "theme-color": data.settings.accent },
  };
}

export default async function BioPage({ params }: Props) {
  const { slug, row } = await load((await params).slug);
  if (!row) {
    const { t } = await getDict();
    const free = validateSlugFormat(slug).ok;
    return (
      <main className="free-slug grain">
        <div>
          <h1>{t.bio.notFoundTitle}</h1>
          {free && (
            <>
              <p>
                <code>fedline.pl/{slug}</code> — {t.bio.notFoundBody}
              </p>
              <Link className="btn" href={`/panel?claim=${encodeURIComponent(slug)}`}>
                {t.bio.notFoundCta}
              </Link>
            </>
          )}
          {!free && (
            <Link className="btn" href="/">
              {t.common.home}
            </Link>
          )}
        </div>
      </main>
    );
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
  return <BioView data={buildBioData(row.profile, row.user)} mode="page" />;
}
