import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminCodes, adminLogEntries, adminPages, adminStats, requireAdmin } from "@/lib/admin";
import { toPublicUser } from "@/lib/data";
import AdminApp, { type AdminTab } from "@/components/admin/AdminApp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Props = { searchParams: Promise<{ tab?: string; q?: string; filter?: string; p?: string; open?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const sp = await searchParams;
  const tab: AdminTab = (["overview", "pages", "codes", "log"] as const).includes(sp.tab as AdminTab) ? (sp.tab as AdminTab) : "overview";
  const q = (sp.q ?? "").slice(0, 60);
  const filter = ["all", "premium", "suspended"].includes(sp.filter ?? "") ? sp.filter! : "all";
  const page = Math.max(0, Number(sp.p) || 0);

  const [stats, pages, codes, log] = await Promise.all([
    tab === "overview" ? adminStats() : null,
    tab === "pages" ? adminPages(q, filter, page) : null,
    tab === "codes" ? adminCodes() : null,
    tab === "log" ? adminLogEntries() : null,
  ]);

  return <AdminApp admin={toPublicUser(admin)} tab={tab} q={q} filter={filter} page={page} stats={stats} pages={pages} codes={codes} log={log} openId={Number(sp.open) || null} />;
}
