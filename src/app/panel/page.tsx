import type { Metadata } from "next";
import { getCurrentUser, getProfileByUserId, getAnalytics, buildBioData, toPublicUser } from "@/lib/data";
import { normalizeSlug } from "@/lib/slug";
import PanelLogin from "@/components/panel/PanelLogin";
import CreateBio from "@/components/panel/CreateBio";
import PanelApp from "@/components/panel/PanelApp";
import { BADGES } from "@/lib/badges";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel" };

type Props = { searchParams: Promise<{ error?: string; claim?: string; reason?: string }> };

export default async function PanelPage({ searchParams }: Props) {
  const sp = await searchParams;
  const claim = sp.claim ? normalizeSlug(sp.claim).slice(0, 10) : "";
  const user = await getCurrentUser();
  if (!user) return <PanelLogin error={sp.error === "login"} reason={sp.reason?.slice(0, 40)} claim={claim} />;

  const pu = toPublicUser(user);
  const profile = await getProfileByUserId(user.id);
  if (!profile) return <CreateBio user={pu} claim={claim} />;

  const analytics = await getAnalytics(profile.id, profile.viewCount);
  return <PanelApp initialBio={buildBioData(profile, user)} user={pu} analytics={analytics} allBadges={BADGES.map((b) => b.id)} />;
}
