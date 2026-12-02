import type { MetadataRoute } from "next";
import { fjalori } from "@/i18n/server";

/** Manifesti i PWA-së, në gjuhën e zgjedhur nga vizitori. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await fjalori();
  return {
    name: `DhuroGjak — ${t.brand.slogan}`,
    short_name: "DhuroGjak",
    description: t.meta.pershkrimi,
    lang: t.kodi,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    categories: ["health", "medical", "social"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
