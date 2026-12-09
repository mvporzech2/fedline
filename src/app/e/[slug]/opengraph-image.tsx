import { getCrewPage } from "@/lib/crews";
import { crewSlugProblem, normalizeCrewSlug } from "@/lib/crew-shared";
import { OG_SIZE, crewImage, fallbackImage } from "@/lib/og";

export const runtime = "nodejs";
export const alt = "FedLine";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const slug = normalizeCrewSlug(decodeURIComponent((await params).slug));
  if (crewSlugProblem(slug)) return fallbackImage("fedline.pl");
  const data = await getCrewPage(slug).catch(() => null);
  if (!data) return fallbackImage(`fedline.pl/e/${slug}`);
  return crewImage(data.crew, data.members);
}
