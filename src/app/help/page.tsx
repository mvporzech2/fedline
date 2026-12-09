import type { Metadata } from "next";
import { getDict } from "@/lib/i18n/server";
import { HELP } from "@/content/help";
import InfoShell from "@/components/pages/InfoShell";
import HelpCenter from "@/components/pages/HelpCenter";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getDict();
  return { title: t.pages.help.title, description: t.pages.help.sub };
}

export default async function HelpPage() {
  const { t, locale } = await getDict();
  return (
    <InfoShell title={t.pages.help.title} sub={t.pages.help.sub} wide>
      <HelpCenter categories={HELP[locale]} />
    </InfoShell>
  );
}
