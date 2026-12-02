"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IkonaPika, IkonaPlus, IkonaVendi, IkonaGrafik, IkonaPerson } from "@/components/Ikonat";

const LIDHJET = [
  { href: "/", emri: "Kërkesat", Ikona: IkonaPika },
  { href: "/kerkesa/e-re", emri: "Posto", Ikona: IkonaPlus },
  { href: "/qendrat", emri: "Qendrat", Ikona: IkonaVendi },
  { href: "/statistikat", emri: "Statistika", Ikona: IkonaGrafik },
  { href: "/profili", emri: "Profili", Ikona: IkonaPerson },
];

export default function Navigimi() {
  const path = usePathname();
  const aktiv = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <nav className="bottom-nav" aria-label="Navigimi kryesor">
      <ul>
        {LIDHJET.map((l) => (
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
