import type { Metadata, Viewport } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getCrewPage } from "@/lib/crews";
import { getSessionUserId } from "@/lib/session";
import { crewSlugProblem, normalizeCrewSlug } from "@/lib/crew-shared";
import CrewView, { type JoinState } from "@/components/crew/CrewView";
import { db, crewMembers } from "@/db";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ join?: string }> };

const load = cache(async (raw: string) => {
  const slug = normalizeCrewSlug(decodeURIComponent(raw));
  if (crewSlugProblem(slug)) return null;
  try {
    return await getCrewPage(slug);
  } catch (e) {
    console.error("[crew page]", e);
    return null;
  }
});

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const data = await load((await params).slug);
  return { themeColor: data?.crew.color ?? "#000000" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).slug);
  if (!data) return { title: "Ekipa", robots: { index: false } };
  const { crew } = data;
  const description = crew.description.replace(/\s+/g, " ").slice(0, 160) || `fedline.pl/e/${crew.slug}`;
  return {
    title: `${crew.name} [${crew.tag}]`,
    description,
    openGraph: { title: `${crew.name} [${crew.tag}]`, description, url: `/e/${crew.slug}`, siteName: "FedLine", type: "website" },
    twitter: { card: "summary_large_image", title: `${crew.name} [${crew.tag}]`, description },
  };
}

export default async function CrewPage({ params, searchParams }: Props) {
  const data = await load((await params).slug);
  if (!data) notFound();
  const sp = await searchParams;

  let join: JoinState = null;
  const code = typeof sp.join === "string" ? sp.join.trim().toLowerCase().slice(0, 20) : "";
  if (code) {
    if (!data.inviteCode || code !== data.inviteCode) join = { code, state: "expired" };
    else {
      const userId = await getSessionUserId();
      if (!userId) join = { code, state: "guest" };
      else {
        const [m] = await db().select({ crewId: crewMembers.crewId }).from(crewMembers).where(eq(crewMembers.userId, userId)).limit(1);
        join = { code, state: !m ? "can" : m.crewId === data.crew.id ? "member" : "other" };
      }
    }
  }

  return <CrewView crew={data.crew} members={data.members} join={join} />;
}
