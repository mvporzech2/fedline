"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { AdminCode, AdminLogRow, AdminPageRow, AdminStats } from "@/lib/admin";
import type { PublicUser } from "@/lib/data";
import Logo from "@/components/ui/Logo";
import { CountUp } from "@/components/panel/controls";

export type AdminTab = "overview" | "pages" | "crews" | "codes" | "log";
export type AdminCrewRow = { id: number; slug: string; name: string; tag: string; color: string; logoUrl: string | null; createdAt: string; ownerId: string; ownerName: string; members: number };
const ease = [0.16, 1, 0.3, 1] as const;
const PAGE_SIZE = 20;

const TABS: { id: AdminTab; label: string; icon: string }[] = [
  { id: "overview", label: "Przegląd", icon: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm8 0h8v-9h-8v9Zm0-16v5h8V4h-8Z" },
  { id: "pages", label: "Strony", icon: "M4 4h16v4H4V4Zm0 6h16v4H4v-4Zm0 6h16v4H4v-4Z" },
  { id: "crews", label: "Ekipy", icon: "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" },
  { id: "codes", label: "Kody Premium", icon: "M5 16 3 5l5.5 4L12 3l3.5 6L21 5l-2 11H5Zm0 2h14v3H5v-3Z" },
  { id: "log", label: "Dziennik", icon: "M13 3a9 9 0 1 0 9 9h-2a7 7 0 1 1-7-7V3Zm-1 4v6l5 3 1-1.6-4-2.4V7h-2Z" },
];

const ACTION_LABELS: Record<string, string> = {
  suspend: "Zawieszenie strony",
  unsuspend: "Odwieszenie strony",
  deletePage: "Usunięcie strony",
  setSlug: "Zmiana linku",
  resetLook: "Reset wyglądu",
  resetViews: "Reset wyświetleń",
  addBadge: "Dodanie odznaki",
  removeBadge: "Usunięcie odznaki",
  grantPremium: "Nadanie Premium",
  revokePremium: "Odebranie Premium",
  createCodes: "Wygenerowanie kodów",
  disableCode: "Wyłączenie kodu",
  enableCode: "Włączenie kodu",
  deleteCode: "Usunięcie kodu",
  deleteCrew: "Usunięcie ekipy",
};

const QUICK_REASONS = ["Treści NSFW", "Podszywanie się pod kogoś", "Spam lub oszustwo", "Obraźliwe treści", "Naruszenie praw autorskich"];

const dt = (s: string, time = false) =>
  new Intl.DateTimeFormat("pl-PL", time ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short", year: "numeric" }).format(new Date(s));

/** Polish plural: 1 kod, 2 kody, 5 kodów */
function pl(n: number, one: string, few: string, many: string) {
  const d = n % 10, h = n % 100;
  if (n === 1) return one;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
  return many;
}

async function act(body: Record<string, unknown>) {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ ok: false, reason: "network" }));
  return j as { ok: boolean; reason?: string; codes?: string[] };
}

const ERRORS: Record<string, string> = {
  reason: "Podaj powód.",
  confirm: "Wpisz dokładnie link strony, żeby potwierdzić.",
  taken: "Ten link albo kod jest już zajęty.",
  invalid: "Nieprawidłowy link. Dozwolone: a–z, 0–9, kropka, myślnik, podkreślnik.",
  empty: "Wpisz link.",
  format: "Kod musi mieć format FL-XXXX-XXXX-XXXX.",
  missing: "Nie znaleziono. Odśwież stronę.",
  forbidden: "Brak uprawnień.",
};

export default function AdminApp({
  admin,
  tab,
  q,
  filter,
  page,
  stats,
  pages,
  codes,
  crews,
  log,
  error,
  openId,
}: {
  admin: PublicUser;
  tab: AdminTab;
  q: string;
  filter: string;
  page: number;
  stats: AdminStats | null;
  pages: { total: number; rows: AdminPageRow[] } | null;
  codes: AdminCode[] | null;
  crews: AdminCrewRow[] | null;
  log: AdminLogRow[] | null;
  error: string | null;
  openId: number | null;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const go = (params: Record<string, string | number | null>) => {
    const sp = new URLSearchParams();
    const next = { tab, q, filter, p: page, ...params };
    for (const [k, v] of Object.entries(next)) if (v !== null && v !== "" && v !== 0 && !(k === "filter" && v === "all") && !(k === "tab" && v === "overview")) sp.set(k, String(v));
    start(() => router.push(`/admin${sp.size ? `?${sp}` : ""}`));
  };

  const run = async (body: Record<string, unknown>, okText: string) => {
    const r = await act(body);
    if (r.ok) {
      setToast({ ok: true, text: okText });
      start(() => router.refresh());
    } else setToast({ ok: false, text: ERRORS[r.reason ?? ""] ?? "Coś poszło nie tak." });
    return r;
  };

  const title = TABS.find((x) => x.id === tab)!.label;

  return (
    <div className="panel admin">
      <aside className="p-side">
        <div className="p-side-top admin-brand">
          <Logo href="/admin" />
          <span className="admin-tag">Admin</span>
        </div>
        <nav className="p-nav" aria-label="Admin">
          {TABS.map((x) => (
            <button key={x.id} type="button" className={`p-nav-item ${tab === x.id ? "on" : ""}`} onClick={() => go({ tab: x.id, q: null, filter: null, p: null, open: null })}>
              {tab === x.id && <motion.span layoutId="adm-pill" className="p-nav-pill" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
              <svg viewBox="0 0 24 24" aria-hidden><path d={x.icon} /></svg>
              <span>{x.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-side-bottom">
          <Link href="/panel" className="p-admin-link back">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z" /></svg>
            Wróć do panelu
          </Link>
          <div className="p-user">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={admin.avatar} alt="" />
            <div>
              <strong>{admin.name}</strong>
              <small>@{admin.username}</small>
            </div>
          </div>
        </div>
      </aside>

      <div className="p-main">
        <header className="p-top">
          <AnimatePresence mode="wait">
            <motion.h1 key={title} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease }}>
              {title}
            </motion.h1>
          </AnimatePresence>
          <div className="p-top-right">{pending && <span className="save-badge s-saving"><i />Ładowanie…</span>}</div>
        </header>
        <div className="p-content">
          {error && (
            <div className="p-suspended" role="alert">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1 5h2v7h-2V7Zm0 9h2v2h-2v-2Z" /></svg>
              <div>
                <strong>Nie udało się wczytać danych</strong>
                <p>Baza danych nie odpowiedziała. Odśwież stronę za chwilę.</p>
                <p className="p-suspended-reason mono">{error}</p>
                <button type="button" className="btn btn-sm" style={{ marginTop: 10 }} onClick={() => start(() => router.refresh())}>
                  Spróbuj ponownie
                </button>
              </div>
            </div>
          )}
          {tab === "overview" && stats && <Overview stats={stats} onOpen={(slug) => go({ tab: "pages", q: slug, p: null })} />}
          {tab === "pages" && pages && <Pages data={pages} q={q} filter={filter} page={page} go={go} run={run} openId={openId} />}
          {tab === "crews" && crews && <Crews rows={crews} q={q} go={go} run={run} />}
          {tab === "codes" && codes && <Codes codes={codes} run={run} />}
          {tab === "log" && log && <Log rows={log} />}
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            className={`toast ${toast.ok ? "" : "toast-cancel"}`}
            role="status"
            initial={{ opacity: 0, y: 24, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 12, x: "-50%" }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- overview ---------------- */
function Overview({ stats, onOpen }: { stats: AdminStats; onOpen: (slug: string) => void }) {
  const tiles = [
    { l: "Użytkownicy", v: stats.usersN },
    { l: "Strony", v: stats.pagesN },
    { l: "Premium", v: stats.premiumN, sub: `${stats.paidN} ${pl(stats.paidN, "zakup", "zakupy", "zakupów")} · ${stats.codeN} z ${pl(stats.codeN, "kodu", "kodów", "kodów")}` },
    { l: "Przychód (brutto)", v: stats.revenue, money: true },
    { l: "Wyświetlenia dziś", v: stats.viewsToday },
    { l: "Wyświetlenia 7 dni", v: stats.views7 },
    { l: "Zawieszone strony", v: stats.suspendedN, warn: stats.suspendedN > 0 },
    { l: "Aktywne kody", v: stats.codesActive },
  ];
  const max = Math.max(1, ...stats.signups.map((s) => s.n));
  return (
    <div className="adm-ov">
      <div className="adm-tiles">
        {tiles.map((x, i) => (
          <motion.div key={x.l} className={`stat ${x.warn ? "warn" : ""}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, ease }}>
            <small>{x.l}</small>
            <strong>
              {x.money ? `${x.v.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} zł` : <CountUp value={x.v} locale="pl" />}
            </strong>
            {x.sub && <em>{x.sub}</em>}
          </motion.div>
        ))}
      </div>
      <div className="adm-grid">
        <div className="card adm-chart">
          <div className="card-head">
            <h3>Nowe strony, ostatnie 14 dni</h3>
            <span className="muted">{stats.signups.reduce((a, b) => a + b.n, 0)}</span>
          </div>
          <div className="adm-bars">
            {stats.signups.map((s, i) => (
              <div key={s.day} className="adm-bar" title={`${s.day}: ${s.n}`}>
                <motion.i initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.15 + i * 0.03, duration: 0.5, ease }} style={{ height: `${Math.max(4, (s.n / max) * 100)}%` }} className={s.n ? "" : "zero"} />
                <span>{s.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </div>
        <BlobCheck />
        <MiniList title="Najnowsze strony" rows={stats.recent} meta={(r) => dt(r.createdAt)} onOpen={onOpen} />
        <MiniList title="Najpopularniejsze" rows={stats.top} meta={(r) => `${r.views.toLocaleString("pl-PL")} wyśw.`} onOpen={onOpen} />
      </div>
    </div>
  );
}

type BlobResult = {
  ok: boolean;
  ms: number;
  readable?: boolean;
  host?: string;
  code?: string;
  message?: string;
  cors?: boolean;
  origin?: string;
  env: { readWriteToken: boolean; tokenLooksValid: boolean; storeIdFromToken: string | null; blobStoreId: boolean; oidc: boolean; provider?: "s3"; filesUrl?: string; endpointHost?: string };
};

const BLOB_FIX: Record<string, string> = {
  no_token: "Na Vercelu: Storage → Blob → Twój magazyn → Connect Project → zaznacz Production, Preview i Development. Potem Redeploy.",
  private_store: "Magazyn jest prywatny, a strona pokazuje pliki publicznie. Utwórz nowy magazyn Blob z dostępem Public, podłącz go do projektu, usuń stary i zrób Redeploy.",
  oidc: "Podłącz magazyn do projektu we wszystkich środowiskach (Production, Preview, Development) i zrób Redeploy.",
  forbidden: "Token nie pasuje do magazynu. Odłącz i podłącz magazyn ponownie, potem Redeploy.",
  store_missing: "Magazyn został usunięty. Utwórz nowy (Public), podłącz do projektu i zrób Redeploy.",
  suspended: "Magazyn jest zawieszony. Sprawdź limity i płatności w Vercelu.",
  s3_auth: "Cloudflare odrzucił klucz. Sprawdź S3_ACCESS_KEY_ID i S3_SECRET_ACCESS_KEY (bez spacji na końcu) i czy token ma uprawnienie Object Read & Write do tego bucketu. Potem Redeploy.",
  s3_bucket: "Nie ma takiego bucketu. S3_BUCKET musi być dokładnie nazwą z Cloudflare (małe litery). Potem Redeploy.",
  s3_failed: "Sprawdź S3_ENDPOINT: ma wyglądać jak https://<ID konta>.r2.cloudflarestorage.com, bez nazwy bucketu na końcu.",
};

/** One-click check of file uploads (Vercel Blob) for admins. */
function BlobCheck() {
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<BlobResult | null>(null);
  const check = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "blobCheck" }) });
      const j = (await res.json()) as { result?: BlobResult };
      setR(j.result ?? null);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card adm-blob">
      <div className="card-head">
        <h3>Wgrywanie plików{r?.env.provider === "s3" ? ": Cloudflare R2" : r ? ": Vercel Blob" : ""}</h3>
        <button type="button" className="btn btn-ghost btn-sm" onClick={check} disabled={busy}>
          {busy ? "Sprawdzam…" : "Sprawdź"}
        </button>
      </div>
      {!r && <p className="muted">Wgrywa mały plik testowy do Vercel Blob i od razu go usuwa. Pokaże, co jest nie tak, jeśli avatary albo muzyka się nie wgrywają.</p>}
      {r && (
        <div className={`adm-blob-res ${r.ok ? "ok" : "bad"}`}>
          <strong>{r.ok ? (r.readable ? "Działa" : "Plik wgrany, ale nie da się go odczytać") : "Nie działa"}</strong>
          <span className="muted">
            {r.ms} ms{r.host ? `, ${r.host}` : ""}
          </span>
          {!r.ok && (
            <>
              <p className="mono">{r.code}: {r.message}</p>
              {r.code && BLOB_FIX[r.code] && <p>{BLOB_FIX[r.code]}</p>}
            </>
          )}
          {r.ok && r.env.provider !== "s3" && r.host && !r.host.includes(".public.") && <p>{BLOB_FIX.private_store}</p>}
          {r.env.provider === "s3" && r.ok && !r.readable && <p>Plik wgrany, ale nie otwiera się pod {r.env.filesUrl}. Włącz publiczny dostęp do bucketu i sprawdź NEXT_PUBLIC_FILES_URL (Redeploy po zmianie).</p>}
          {r.env.provider === "s3" && r.ok && r.readable && r.cors === false && (
            <p>Brakuje reguły CORS dla {r.origin}. Bez niej duże pliki (muzyka) się nie wgrają, a wizualizer muzyki nie zadziała. Dodaj regułę CORS z poradnika.</p>
          )}
          {r.env.provider === "s3" && r.env.filesUrl?.includes(".r2.dev") && <p className="muted">Pliki idą przez adres r2.dev, który Cloudflare ogranicza i zaleca tylko do testów. Docelowo podłącz cdn.fedline.pl.</p>}
          {r.env.provider === "s3" ? (
            <ul className="adm-blob-env">
              <li className="y">{r.env.endpointHost}</li>
              <li className={r.env.filesUrl ? "y" : "n"}>{r.env.filesUrl || "NEXT_PUBLIC_FILES_URL"}</li>
              {r.ok && <li className={r.cors ? "y" : "n"}>CORS</li>}
            </ul>
          ) : (
          <ul className="adm-blob-env">
            <li className={r.env.readWriteToken ? "y" : "n"}>BLOB_READ_WRITE_TOKEN{r.env.readWriteToken && !r.env.tokenLooksValid ? " (dziwny format)" : ""}</li>
            <li className={r.env.blobStoreId ? "y" : "n"}>BLOB_STORE_ID</li>
            <li className={r.env.oidc ? "y" : "n"}>VERCEL_OIDC_TOKEN</li>
          </ul>
          )}
        </div>
      )}
    </div>
  );
}

function MiniList({ title, rows, meta, onOpen }: { title: string; rows: AdminPageRow[]; meta: (r: AdminPageRow) => string; onOpen: (slug: string) => void }) {
  return (
    <div className="card adm-mini">
      <h3>{title}</h3>
      <ul>
        {rows.map((r) => (
          <li key={r.profileId}>
            <button type="button" onClick={() => onOpen(r.slug)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.user.avatar} alt="" />
              <span>
                <b>/{r.slug}</b>
                <small>{r.user.name}</small>
              </span>
              <em>{meta(r)}</em>
            </button>
          </li>
        ))}
        {!rows.length && <li className="muted">Brak stron.</li>}
      </ul>
    </div>
  );
}

/* ---------------- pages ---------------- */
type Run = (body: Record<string, unknown>, okText: string) => Promise<{ ok: boolean; reason?: string; codes?: string[] }>;

function Pages({
  data,
  q,
  filter,
  page,
  go,
  run,
  openId,
}: {
  data: { total: number; rows: AdminPageRow[] };
  q: string;
  filter: string;
  page: number;
  go: (p: Record<string, string | number | null>) => void;
  run: Run;
  openId: number | null;
}) {
  const [search, setSearch] = useState(q);
  const [selected, setSelected] = useState<number | null>(openId ?? (q && data.rows.length === 1 ? data.rows[0].profileId : null));
  const row = data.rows.find((r) => r.profileId === selected) ?? null;
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

  return (
    <div className="adm-pages">
      <div className="adm-toolbar">
        <form
          className="adm-search"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: search, p: null });
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden><path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" /></svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Szukaj: link, nick albo ID Discorda" aria-label="Szukaj" />
          {q && (
            <button type="button" className="link-btn" onClick={() => { setSearch(""); go({ q: null, p: null }); }}>
              Wyczyść
            </button>
          )}
        </form>
        <div className="segmented" role="radiogroup" aria-label="Filtr">
          {[
            ["all", "Wszystkie"],
            ["premium", "Premium"],
            ["suspended", "Zawieszone"],
          ].map(([v, l]) => (
            <button key={v} type="button" role="radio" aria-checked={filter === v} onClick={() => go({ filter: v, p: null })}>
              {filter === v && <motion.span layoutId="adm-filter" className="seg-pill" transition={{ type: "spring", stiffness: 450, damping: 34 }} />}
              <span>{l}</span>
            </button>
          ))}
        </div>
        <span className="muted adm-count">
          {data.total.toLocaleString("pl-PL")} {pl(data.total, "strona", "strony", "stron")}
        </span>
      </div>

      <div className="card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Użytkownik</th>
              <th>Link</th>
              <th>Wyświetlenia</th>
              <th>Utworzona</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r, i) => (
              <motion.tr
                key={r.profileId}
                className={selected === r.profileId ? "on" : ""}
                onClick={() => setSelected(r.profileId)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
              >
                <td>
                  <span className="adm-user">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={r.user.avatar} alt="" />
                    <span>
                      <b>{r.user.name}</b>
                      <small>@{r.user.username}</small>
                    </span>
                  </span>
                </td>
                <td className="mono">/{r.slug}</td>
                <td>{r.views.toLocaleString("pl-PL")}</td>
                <td>{dt(r.createdAt)}</td>
                <td>
                  <span className="adm-chips">
                    {r.suspendedAt && <i className="chip-s">Zawieszona</i>}
                    {r.user.premiumSince && <i className="chip-p">Premium</i>}
                    {r.badges.includes("verified") && <i className="chip-v">Zweryfikowany</i>}
                    {!r.suspendedAt && !r.user.premiumSince && <i className="chip-n">Aktywna</i>}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {!data.rows.length && <p className="adm-empty">Nic nie znaleziono.</p>}
      </div>

      {pages > 1 && (
        <div className="adm-pager">
          <button type="button" className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => go({ p: page - 1 })}>
            Poprzednia
          </button>
          <span className="muted">
            {page + 1} / {pages}
          </span>
          <button type="button" className="btn btn-ghost btn-sm" disabled={page + 1 >= pages} onClick={() => go({ p: page + 1 })}>
            Następna
          </button>
        </div>
      )}

      <AnimatePresence>{row && <Drawer key={row.profileId} row={row} run={run} onClose={() => setSelected(null)} />}</AnimatePresence>
    </div>
  );
}

function Drawer({ row, run, onClose }: { row: AdminPageRow; run: Run; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [slug, setSlug] = useState(row.slug);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => setSlug(row.slug), [row.slug]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  const doRun = async (key: string, body: Record<string, unknown>, ok: string) => {
    setBusy(key);
    const r = await run({ profileId: row.profileId, ...body }, ok);
    setBusy(null);
    return r;
  };

  return (
    <>
      <motion.div className="adm-scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside
        className="adm-drawer"
        role="dialog"
        aria-label={`/${row.slug}`}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
      >
        <header className="adm-d-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={row.user.avatar} alt="" />
          <div>
            <strong>{row.user.name}</strong>
            <small>
              @{row.user.username} · ID {row.user.id}
            </small>
          </div>
          <button type="button" className="adm-x" onClick={onClose} aria-label="Zamknij">
            <svg viewBox="0 0 24 24"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z" /></svg>
          </button>
        </header>

        <div className="adm-d-links">
          <a href={`/${row.slug}`} target="_blank" rel="noopener" className="btn btn-ghost btn-sm">
            Otwórz /{row.slug}
          </a>
          <span className="muted">
            {row.views.toLocaleString("pl-PL")} wyśw. · od {dt(row.createdAt)} · ostatnio {dt(row.user.lastLoginAt, true)}
          </span>
        </div>

        <section className={`adm-d-sec ${row.suspendedAt ? "danger" : ""}`}>
          <h4>Zawieszenie</h4>
          {row.suspendedAt ? (
            <>
              <p className="adm-d-note">
                Zawieszona {dt(row.suspendedAt, true)}. Powód: <b>{row.suspendedReason}</b>
              </p>
              <button type="button" className="btn btn-sm" disabled={!!busy} onClick={() => doRun("uns", { action: "unsuspend" }, "Strona odwieszona")}>
                {busy === "uns" ? "…" : "Odwieś stronę"}
              </button>
            </>
          ) : (
            <>
              <div className="adm-reasons">
                {QUICK_REASONS.map((r) => (
                  <button key={r} type="button" className={reason === r ? "on" : ""} onClick={() => setReason(r)}>
                    {r}
                  </button>
                ))}
              </div>
              <textarea className="adm-input" rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Powód (zobaczy go właściciel w panelu)" />
              <button type="button" className="btn btn-danger btn-sm" disabled={!reason.trim() || !!busy} onClick={async () => (await doRun("sus", { action: "suspend", reason }, "Strona zawieszona")).ok && setReason("")}>
                {busy === "sus" ? "…" : "Zawieś stronę"}
              </button>
            </>
          )}
        </section>

        <section className="adm-d-sec">
          <h4>Premium</h4>
          {row.user.premiumSince ? (
            <div className="adm-d-row">
              <p className="adm-d-note">
                Aktywne od {dt(row.user.premiumSince)} ·{" "}
                {row.user.premiumSource?.startsWith("cs_") ? "zakup" : row.user.premiumSource?.startsWith("code:") ? `kod ${row.user.premiumSource.slice(5)}` : "nadane ręcznie"}
              </p>
              <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => doRun("rp", { action: "revokePremium", userId: row.user.id }, "Premium odebrane")}>
                Odbierz
              </button>
            </div>
          ) : (
            <div className="adm-d-row">
              <p className="adm-d-note">Brak Premium.</p>
              <button type="button" className="btn btn-sm prem-btn" disabled={!!busy} onClick={() => doRun("gp", { action: "grantPremium", userId: row.user.id }, "Premium nadane")}>
                Nadaj Premium
              </button>
            </div>
          )}
        </section>

        <section className="adm-d-sec">
          <h4>Odznaki</h4>
          <div className="adm-d-badges">
            {[
              ["verified", "Zweryfikowany"],
              ["staff", "Ekipa"],
            ].map(([id, l]) => {
              const on = row.badges.includes(id);
              return (
                <button key={id} type="button" className={`adm-toggle ${on ? "on" : ""}`} disabled={!!busy} onClick={() => doRun(id, { action: "toggleBadge", badge: id }, on ? "Odznaka usunięta" : "Odznaka dodana")}>
                  <i />
                  {l}
                </button>
              );
            })}
          </div>
        </section>

        <section className="adm-d-sec">
          <h4>Link</h4>
          <div className="adm-d-row">
            <label className="slug-field adm-slug">
              <span className="prefix">fedline.pl/</span>
              <input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 10))} aria-label="Nowy link" />
            </label>
            <button type="button" className="btn btn-sm" disabled={slug === row.slug || !slug || !!busy} onClick={() => doRun("slug", { action: "setSlug", slug }, "Link zmieniony")}>
              Zmień
            </button>
          </div>
        </section>

        <section className="adm-d-sec">
          <h4>Narzędzia</h4>
          <div className="adm-d-row wrap">
            <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => doRun("look", { action: "resetLook" }, "Wygląd zresetowany")}>
              Zresetuj wygląd
            </button>
            <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => doRun("views", { action: "resetViews" }, "Wyświetlenia wyzerowane")}>
              Wyzeruj wyświetlenia
            </button>
          </div>
        </section>

        <section className="adm-d-sec danger">
          <h4>Usuń stronę</h4>
          <p className="adm-d-note">Usuwa stronę, pliki i statystyki. Konto użytkownika zostaje, więc może założyć nową stronę.</p>
          <div className="adm-d-row">
            <input className="adm-input" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={`Wpisz ${row.slug}, aby potwierdzić`} />
            <button type="button" className="btn btn-danger btn-sm" disabled={confirm.trim().toLowerCase() !== row.slug || !!busy} onClick={async () => (await doRun("del", { action: "deletePage", confirm }, "Strona usunięta")).ok && onClose()}>
              Usuń
            </button>
          </div>
        </section>
      </motion.aside>
    </>
  );
}

/* ---------------- codes ---------------- */
function codeStatus(c: AdminCode) {
  if (c.disabled) return ["Wyłączony", "chip-n"];
  if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) return ["Wygasł", "chip-n"];
  if (c.uses >= c.maxUses) return ["Wykorzystany", "chip-v"];
  return ["Aktywny", "chip-p"];
}

function Codes({ codes, run }: { codes: AdminCode[]; run: Run }) {
  const [count, setCount] = useState(1);
  const [maxUses, setMaxUses] = useState(1);
  const [days, setDays] = useState(0);
  const [note, setNote] = useState("");
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<string[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1400);
  };

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const r = await run({ action: "createCodes", count, maxUses, expiresDays: days, note, custom: custom.trim() || undefined }, "Kody wygenerowane");
    setBusy(false);
    if (r.ok && r.codes) {
      setFresh(r.codes);
      setCustom("");
    }
  };

  const active = useMemo(() => codes.filter((c) => codeStatus(c)[0] === "Aktywny").length, [codes]);

  return (
    <div className="adm-codes">
      <form className="card adm-gen" onSubmit={generate}>
        <h3>Generator kodów</h3>
        <p className="muted">Kod daje Premium na zawsze. Użytkownik wpisuje go w zakładce Premium.</p>
        <div className="adm-gen-grid">
          <label>
            Ile kodów
            <input type="number" min={1} max={50} value={count} disabled={!!custom.trim()} onChange={(e) => setCount(Number(e.target.value))} className="adm-input" />
          </label>
          <label>
            Użyć na kod
            <input type="number" min={1} max={10000} value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} className="adm-input" />
          </label>
          <label>
            Ważny (dni, 0 = bez limitu)
            <input type="number" min={0} max={3650} value={days} onChange={(e) => setDays(Number(e.target.value))} className="adm-input" />
          </label>
          <label>
            Notatka
            <input value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} placeholder="np. giveaway TikTok" className="adm-input" />
          </label>
          <label className="wide">
            Własny kod (opcjonalnie)
            <input value={custom} onChange={(e) => setCustom(e.target.value.toUpperCase())} placeholder="FL-XXXX-XXXX-XXXX" className="adm-input mono" />
          </label>
        </div>
        <button type="submit" className="btn prem-btn" disabled={busy}>
          {busy ? "Generuję…" : custom.trim() ? "Utwórz kod" : `Wygeneruj ${count} ${pl(count, "kod", "kody", "kodów")}`}
        </button>

        <AnimatePresence>
          {fresh.length > 0 && (
            <motion.div className="adm-fresh" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <div className="adm-fresh-head">
                <b>Nowe kody</b>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => copy(fresh.join("\n"), "all")}>
                  {copied === "all" ? "Skopiowano" : "Kopiuj wszystkie"}
                </button>
              </div>
              <ul>
                {fresh.map((c) => (
                  <li key={c} className="mono">
                    {c}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      <div className="card adm-table-wrap adm-codes-list">
        <div className="card-head">
          <h3>Wszystkie kody</h3>
          <span className="muted">
            {active} {pl(active, "aktywny", "aktywne", "aktywnych")} z {codes.length}
          </span>
        </div>
        <table className="adm-table">
          <thead>
            <tr>
              <th>Kod</th>
              <th>Użycia</th>
              <th>Wygasa</th>
              <th>Notatka</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {codes.map((c) => {
              const [label, cls] = codeStatus(c);
              return (
                <tr key={c.code} className="static">
                  <td>
                    <button type="button" className="adm-code" onClick={() => copy(c.code, c.code)} title="Kopiuj">
                      {copied === c.code ? "Skopiowano" : c.code}
                    </button>
                  </td>
                  <td>
                    <span className="adm-uses">
                      <i>
                        <b style={{ width: `${Math.min(100, (c.uses / c.maxUses) * 100)}%` }} />
                      </i>
                      {c.uses}/{c.maxUses}
                    </span>
                  </td>
                  <td>{c.expiresAt ? dt(c.expiresAt) : "—"}</td>
                  <td className="muted">{c.note || "—"}</td>
                  <td>
                    <span className="adm-chips">
                      <i className={cls}>{label}</i>
                    </span>
                  </td>
                  <td className="adm-row-actions">
                    <button type="button" className="link-btn" onClick={() => run({ action: "toggleCode", code: c.code }, c.disabled ? "Kod włączony" : "Kod wyłączony")}>
                      {c.disabled ? "Włącz" : "Wyłącz"}
                    </button>
                    <button type="button" className="link-btn danger" onClick={() => confirm(`Usunąć kod ${c.code}?`) && run({ action: "deleteCode", code: c.code }, "Kod usunięty")}>
                      Usuń
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!codes.length && <p className="adm-empty">Nie ma jeszcze kodów. Wygeneruj pierwszy obok.</p>}
      </div>
    </div>
  );
}

/* ---------------- log ---------------- */
function Crews({ rows, q, go, run }: { rows: AdminCrewRow[]; q: string; go: (p: Record<string, string | number | null>) => void; run: Run }) {
  const [search, setSearch] = useState(q);
  const [armed, setArmed] = useState<number | null>(null);
  useEffect(() => {
    if (armed === null) return;
    const id = setTimeout(() => setArmed(null), 3500);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <div className="adm-pages">
      <div className="adm-toolbar">
        <form
          className="adm-search"
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: search, p: null });
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden><path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3Zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" /></svg>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Szukaj: adres, nazwa albo tag" aria-label="Szukaj" />
          {q && (
            <button type="button" className="link-btn" onClick={() => { setSearch(""); go({ q: null }); }}>
              Wyczyść
            </button>
          )}
        </form>
        <span className="muted adm-count">
          {rows.length.toLocaleString("pl-PL")} {pl(rows.length, "ekipa", "ekipy", "ekip")}
        </span>
      </div>
      <div className="card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Ekipa</th>
              <th>Adres</th>
              <th>Lider</th>
              <th>Członkowie</th>
              <th>Założona</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="static">
                <td>
                  <span className="adm-crew">
                    {r.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.logoUrl} alt="" />
                    ) : (
                      <i style={{ background: r.color }} />
                    )}
                    <b style={{ color: r.color }}>{r.tag}</b> {r.name}
                  </span>
                </td>
                <td className="mono">
                  <a href={`/e/${r.slug}`} target="_blank" rel="noopener">
                    /e/{r.slug}
                  </a>
                </td>
                <td>{r.ownerName}</td>
                <td>{r.members}</td>
                <td>{dt(r.createdAt)}</td>
                <td>
                  <button
                    type="button"
                    className={`btn btn-sm ${armed === r.id ? "btn-danger" : "btn-ghost"}`}
                    onClick={() => {
                      if (armed === r.id) {
                        setArmed(null);
                        run({ action: "deleteCrew", crewId: r.id }, `Ekipa ${r.name} usunięta`);
                      } else setArmed(r.id);
                    }}
                  >
                    {armed === r.id ? "Na pewno usunąć?" : "Usuń"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="adm-empty">{q ? "Nic nie znaleziono." : "Nikt jeszcze nie założył ekipy."}</p>}
      </div>
    </div>
  );
}

function Log({ rows }: { rows: AdminLogRow[] }) {
  return (
    <div className="card adm-table-wrap">
      <table className="adm-table">
        <thead>
          <tr>
            <th>Kiedy</th>
            <th>Admin</th>
            <th>Akcja</th>
            <th>Cel</th>
            <th>Szczegóły</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="static">
              <td>{dt(r.createdAt, true)}</td>
              <td>{r.admin}</td>
              <td>
                <b>{ACTION_LABELS[r.action] ?? r.action}</b>
              </td>
              <td className="mono">{r.target ?? "—"}</td>
              <td className="muted adm-details">
                {Object.entries(r.details)
                  .filter(([, v]) => v !== null && v !== "" && v !== undefined)
                  .map(([k, v]) => `${k}: ${String(v)}`)
                  .join(" · ") || "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="adm-empty">Dziennik jest pusty.</p>}
    </div>
  );
}
