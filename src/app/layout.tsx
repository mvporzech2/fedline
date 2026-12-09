import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/russo-one";
import "@fontsource/press-start-2p";
import "@fontsource/pacifico";
import "@fontsource/rubik-glitch";
import "./base.css";
import "./bio.css";
import "./landing.css";
import "./panel.css";
import "./premium.css";
import "./admin.css";
import "./pages.css";
import "./crew.css";
import "./links.css";
import { getLocale } from "@/lib/i18n/server";
import { I18nProvider } from "@/lib/i18n/client";
import BootSplash from "@/components/ui/BootSplash";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: { default: "FedLine — your page under one link", template: "%s · FedLine" },
  description: "Bio pages with backgrounds, music, effects and live Discord status. fedline.pl/yourname",
  openGraph: { type: "website", siteName: "FedLine", images: [{ url: "/og.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <BootSplash />
        <I18nProvider initial={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
