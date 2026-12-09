import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "@fontsource-variable/jetbrains-mono";
import "./base.css";
import "./bio.css";
import "./landing.css";
import "./panel.css";
import { getLocale } from "@/lib/i18n/server";
import { I18nProvider } from "@/lib/i18n/client";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: { default: "FedLine — your page under one link", template: "%s · FedLine" },
  description: "Bio pages with backgrounds, music, effects and live Discord status. fedline.pl/yourname",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body>
        <I18nProvider initial={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
