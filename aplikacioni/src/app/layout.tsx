import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/inter";
import "./globals.css";
import Navigimi from "@/components/Navigimi";
import Pwa from "@/components/Pwa";
import Zilja from "@/components/Zilja";
import NderroGjuhen from "@/components/NderroGjuhen";
import { Logo } from "@/components/Ikonat";
import { GjuhaProvider } from "@/i18n/klient";
import { fjalori, gjuhaIme } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await fjalori();
  return {
    title: { default: "DhuroGjak", template: "%s · DhuroGjak" },
    description: t.meta.pershkrimi,
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const gjuha = await gjuhaIme();
  const t = await fjalori();
  return (
    <html lang={gjuha}>
      <body>
        <GjuhaProvider gjuha={gjuha}>
          <header className="topbar">
            <div className="topbar-inner">
              <Link href="/" className="brand" aria-label={t.brand.ballina}>
                <Logo />
                <span>DhuroGjak<small>{t.brand.slogan}</small></span>
              </Link>
              <div className="topbar-actions">
                <NderroGjuhen />
                <Zilja />
              </div>
            </div>
          </header>
          <Pwa />
          <div className="faqja">{children}</div>
          <Navigimi />
        </GjuhaProvider>
      </body>
    </html>
  );
}
