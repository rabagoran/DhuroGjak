"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IkonaPika, IkonaPlus, IkonaVendi, IkonaGrafik, IkonaPerson } from "@/components/Ikonat";
import { useT } from "@/i18n/klient";

export default function Navigimi() {
  const t = useT();
  const path = usePathname();
  const lidhjet = [
    { href: "/", emri: t.nav.kerkesat, Ikona: IkonaPika },
    { href: "/kerkesa/e-re", emri: t.nav.posto, Ikona: IkonaPlus },
    { href: "/qendrat", emri: t.nav.qendrat, Ikona: IkonaVendi },
    { href: "/statistikat", emri: t.nav.statistika, Ikona: IkonaGrafik },
    { href: "/profili", emri: t.nav.profili, Ikona: IkonaPerson },
  ];
  const aktiv = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <nav className="bottom-nav" aria-label={t.nav.aria}>
      <ul>
        {lidhjet.map((l) => (
          <li key={l.href}>
            <Link href={l.href} aria-current={aktiv(l.href) ? "page" : undefined}>
              <l.Ikona />
              {l.emri}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
