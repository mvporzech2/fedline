import { getProfileBySlug, buildBioData } from "@/lib/data";
import { getCrewBadgeForUser } from "@/lib/crews";
import { normalizeSlug, validateSlugFormat } from "@/lib/slug";
import { OG_SIZE, fallbackImage, profileImage } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "FedLine";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const slug = normalizeSlug(decodeURIComponent((await params).slug));
  if (!validateSlugFormat(slug).ok) return fallbackImage("fedline.pl");
  const row = await getProfileBySlug(slug).catch(() => null);
  if (!row || row.profile.suspendedAt) return fallbackImage(`fedline.pl/${slug}`);
  const crew = await getCrewBadgeForUser(row.user.id).catch(() => null);
  const d = buildBioData(row.profile, row.user, { crew });
  const s = d.settings;
  return profileImage({
    slug: d.slug,
    name: s.displayName || d.user.name,
    description: s.description,
    avatar: s.avatarUrl || d.user.avatar,
    background: s.backgroundUrl,
    backgroundIsVideo: s.backgroundType === "video",
    accent: s.accent,
    pageColor: s.pageColor,
    badges: s.showBadges ? d.badges.filter((b) => !s.hiddenBadges.includes(b)) : [],
    views: s.showViews ? d.viewCount : null,
    crew: s.showCrew ? crew : null,
  });
}
