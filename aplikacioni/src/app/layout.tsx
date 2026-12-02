import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import Navigimi from "@/components/Navigimi";
import Pwa from "@/components/Pwa";
import Zilja from "@/components/Zilja";
import { Logo } from "@/components/Ikonat";

export const metadata: Metadata = {
  title: { default: "DhuroGjak", template: "%s · DhuroGjak" },
  description: "Lidh pacientët që kanë nevojë për gjak me dhuruesit e përputhshëm afër tyre.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#141d22" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sq">
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand"><Logo /><span>DhuroGjak<small>Rrjeti i dhuruesve të gjakut</small></span></Link>
            <Zilja />
          </div>
        </header>
        <Pwa />
        {children}
        <Navigimi />
      </body>
    </html>
  );
}
