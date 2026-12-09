import type { ReactNode } from "react";
import { getCurrentUser, toPublicUser } from "@/lib/data";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";

/** Layout for content pages: site header, page hero, footer. */
export default async function InfoShell({ title, sub, children, wide = false }: { title: string; sub?: ReactNode; children: ReactNode; wide?: boolean }) {
  const u = await getCurrentUser();
  const pu = u ? toPublicUser(u) : null;
  return (
    <div className="landing grain info">
      <Header user={pu ? { name: pu.name, avatar: pu.avatar } : null} home={false} />
      <main className={`info-main ${wide ? "wide" : ""}`}>
        <header className="info-hero">
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
          <i className="info-line" aria-hidden />
        </header>
        {children}
      </main>
      <Footer />
    </div>
  );
}
