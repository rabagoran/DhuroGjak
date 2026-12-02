"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { doTeShkojOptimist } from "@/app/kerkesa/actions";
import Progresi from "@/components/Progresi";
import { useT } from "@/i18n/klient";
import type { Fjalor } from "@/i18n";

type Vendim = keyof Fjalor["vendimet"];

/**
 * UI optimiste:
 * 1. klikimi rrit menjëherë numëruesin dhe tregon “Po dërgohet…”;
 * 2. serveri e ruan në Neon (UNIQUE parandalon dyfishimin);
 * 3. në gabim, numëruesi kthehet si ishte dhe shfaqet “Provo përsëri”.
 */
export default function DoTeShkoj({ kerkesaId, pranuar, dozat, kaHyre }: {
  kerkesaId: string; pranuar: number; dozat: number; kaHyre: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const [numri, setNumri] = useState(pranuar);
  const [gjendja, setGjendja] = useState<"gati" | "duke" | "ok" | "gabim">("gati");
  const [vendimi, setVendimi] = useState<Vendim | null>(null);
  const [kontakti, setKontakti] = useState<{ emri: string; telefoni: string } | null>(null);
  const [, startTransition] = useTransition();

  // Kur polling-u sjell numër të ri nga serveri, përditëso (përveç gjatë dërgimit).
  const [pranuarIFundit, setPranuarIFundit] = useState(pranuar);
  if (pranuar !== pranuarIFundit) {
    setPranuarIFundit(pranuar);
    if (gjendja === "gati" || gjendja === "gabim") setNumri(pranuar);
  }

  function kliko() {
    if (!kaHyre) { router.push(`/hyrja?callbackUrl=${encodeURIComponent(`/kerkesa/${kerkesaId}`)}`); return; }
    if (gjendja === "duke" || gjendja === "ok") return; // klikimet e përsëritura injorohen
    const numriPara = numri;
    setNumri((n) => n + 1);
    setGjendja("duke");
    setVendimi(null);
    startTransition(async () => {
      const r = await doTeShkojOptimist(kerkesaId);
      if (r.ok) {
        setNumri(r.pranuar);
        setKontakti(r.kontakti);
        setGjendja("ok");
        setVendimi("ok");
        router.refresh();
      } else {
        setNumri(numriPara); // rikthimi
        setGjendja("gabim");
        setVendimi(r.vendimi);
      }
    });
  }

  return (
    <div className="stack" data-testid="do-te-shkoj">
      <Progresi pranuar={numri} dozat={dozat} />
      {gjendja === "ok" ? (
        <div className="alert alert-ok" role="status">
          <p><strong>{t.doTeShkoj.pranuar}</strong></p>
          {kontakti && <p>{t.doTeShkoj.kontakti(kontakti.emri)} · <a className="contact" href={`tel:${kontakti.telefoni}`}>{kontakti.telefoni}</a></p>}
          <Link href={`/kerkesa/${kerkesaId}/pergjigja`}>{t.doTeShkoj.udhezimet} →</Link>
        </div>
      ) : (
        <button className="btn btn-block" type="button" onClick={kliko} disabled={gjendja === "duke"} aria-busy={gjendja === "duke"}>
          {gjendja === "duke" ? t.doTeShkoj.dergohet : gjendja === "gabim" ? t.doTeShkoj.provo : t.doTeShkoj.butoni}
        </button>
      )}
      <p role={gjendja === "gabim" ? "alert" : "status"} aria-live="polite" className={gjendja === "gabim" ? "alert alert-error" : "hint"}>
        {gjendja === "duke" ? t.doTeShkoj.dergohet : vendimi ? t.vendimet[vendimi] : t.doTeShkoj.hint}
      </p>
    </div>
  );
}
