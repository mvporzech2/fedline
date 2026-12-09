import Link from "next/link";
import { getDict } from "@/lib/i18n/server";

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <main className="free-slug grain">
      <div>
        <h1>404</h1>
        <Link className="btn" href="/">{t.common.home}</Link>
      </div>
    </main>
  );
}
