"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IkonaZile } from "@/components/Ikonat";
import { useT } from "@/i18n/klient";

/** Zilja në shiritin e sipërm: numri i palexuarave, rifreskohet çdo 30 s dhe pas çdo navigimi. */
export default function Zilja() {
  const t = useT();
  const [numri, setNumri] = useState(0);
  // null = ende e panjohur (p.sh. offline): mos shfaq “Hyr” gabimisht.
  const [hyre, setHyre] = useState<boolean | null>(null);
  const path = usePathname();

  useEffect(() => {
    let aktiv = true;
    async function lexo() {
      if (document.visibilityState === "hidden") return;
      try {
        const r = await fetch("/api/njoftimet/numri", { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        if (aktiv) { setHyre(Boolean(d.hyre)); setNumri(Number(d.numri) || 0); }
      } catch { /* offline */ }
    }
    lexo();
    const id = setInterval(lexo, 30000);
    return () => { aktiv = false; clearInterval(id); };
  }, [path]);

  if (hyre === null) return <span className="topbar-link" aria-hidden="true" />;
  if (!hyre) return <Link className="topbar-link" href="/hyrja">{t.nav.hyr}</Link>;
  return (
    <Link className="topbar-link bell" href="/njoftimet" aria-label={t.nav.njoftimet(numri)}>
      <IkonaZile />
      {numri > 0 && <span className="bell-count">{numri > 9 ? "9+" : numri}</span>}
    </Link>
  );
}
