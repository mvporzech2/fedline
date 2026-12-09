import type { Metadata } from "next";
import { getCurrentUser, getProfileByUserId, getAnalytics, buildBioData, toPublicUser, grantPremium } from "@/lib/data";
import { normalizeSlug } from "@/lib/slug";
import { isPaidPremiumSession, stripe } from "@/lib/stripe";
import PanelLogin from "@/components/panel/PanelLogin";
import CreateBio from "@/components/panel/CreateBio";
import PanelApp from "@/components/panel/PanelApp";
import { BADGES } from "@/lib/badges";
import { getCrewPanelState } from "@/lib/crews";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel" };

type Props = {
  searchParams: Promise<{ error?: string; claim?: string; reason?: string; premium?: string; session_id?: string }>;
};

export default async function PanelPage({ searchParams }: Props) {
  const sp = await searchParams;
  const claim = sp.claim ? normalizeSlug(sp.claim).slice(0, 10) : "";
  let user = await getCurrentUser();
  if (!user) return <PanelLogin error={sp.error === "login"} reason={sp.reason?.slice(0, 40)} claim={claim} />;

  // Back from Stripe: confirm the payment right away instead of waiting for the webhook.
  let premiumResult: "success" | "pending" | "cancel" | null = null;
  if (sp.premium === "cancel") premiumResult = "cancel";
  if (sp.premium === "success") {
    premiumResult = user.premiumSince ? "success" : "pending";
    if (!user.premiumSince && sp.session_id && /^cs_[A-Za-z0-9_]+$/.test(sp.session_id) && process.env.STRIPE_SECRET_KEY) {
      try {
        const session = await stripe().checkout.sessions.retrieve(sp.session_id);
        if (isPaidPremiumSession(session, user.id)) {
          await grantPremium(user.id, session.id);
          user = (await getCurrentUser()) ?? user;
          premiumResult = "success";
        }
      } catch (e) {
        console.error("[premium] verify failed", e);
      }
    }
  }

  const pu = toPublicUser(user);
  const profile = await getProfileByUserId(user.id);
  if (!profile) return <CreateBio user={pu} claim={claim} />;

  const analytics = await getAnalytics(profile.id, profile.viewCount);
  const crewState = await getCrewPanelState(user.id);
  return (
    <PanelApp
      initialBio={buildBioData(profile, user, { raw: true })}
      initialCrew={crewState}
      user={pu}
      analytics={analytics}
      allBadges={BADGES.map((b) => b.id)}
      premiumResult={premiumResult}
    />
  );
}
