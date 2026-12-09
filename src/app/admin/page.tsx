import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminCodes, adminLogEntries, adminPages, adminStats, requireAdmin, withTimeout } from "@/lib/admin";
import { toPublicUser } from "@/lib/data";
import AdminApp, { type AdminTab } from "@/components/admin/AdminApp";
import { adminCrews } from "@/lib/crews";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

type Props = { searchParams: Promise<{ tab?: string; q?: string; filter?: string; p?: string; open?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const sp = await searchParams;
  const tab: AdminTab = (["overview", "pages", "crews", "codes", "log"] as const).includes(sp.tab as AdminTab) ? (sp.tab as AdminTab) : "overview";
  const q = (sp.q ?? "").slice(0, 60);
  const filter = ["all", "premium", "suspended"].includes(sp.filter ?? "") ? sp.filter! : "all";
  const page = Math.max(0, Number(sp.p) || 0);

  let stats = null, pages = null, codes = null, crews = null, log = null, error: string | null = null;
  try {
    if (tab === "overview") stats = await withTimeout(adminStats());
    if (tab === "pages") pages = await withTimeout(adminPages(q, filter, page));
    if (tab === "crews") crews = await withTimeout(adminCrews(q));
    if (tab === "codes") codes = await withTimeout(adminCodes());
    if (tab === "log") log = await withTimeout(adminLogEntries());
  } catch (e) {
    console.error("[admin] load failed", e);
    error = e instanceof Error ? e.message : String(e);
  }

  return <AdminApp admin={toPublicUser(admin)} tab={tab} q={q} filter={filter} page={page} stats={stats} pages={pages} codes={codes} crews={crews} log={log} error={error} openId={Number(sp.open) || null} />;
}
