"use client";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useGjuha, useT } from "@/i18n/klient";
import { ndryshoGjuhen } from "@/app/gjuha/actions";
import { GJUHET, type Gjuha } from "@/i18n";

const ETIKETA: Record<Gjuha, string> = { sq: "AL", en: "EN" };

/** Zbeh/ktheje faqen gjatë kalimit dhe përditëso atributin lang të dokumentit. */
function zbehe(po: boolean) {
  if (po) document.documentElement.setAttribute("data-ndryshon", "true");
  else document.documentElement.removeAttribute("data-ndryshon");
}
function vendosLang(g: Gjuha) {
  document.documentElement.setAttribute("lang", g);
}

/**
 * Ndërruesi AL / EN. Ruhet në cookie (dhe në profil, për njoftimet push).
 * Faqja rifreskohet pa ringarkim të plotë; gjatë kalimit përmbajtja zbehet lehtë.
 */
export default function NderroGjuhen() {
  const gjuha = useGjuha();
  const t = useT();
  const router = useRouter();
  const [nePritje, fillo] = useTransition();

  // Kur faqja vjen në gjuhën e re, hiqet zbehja.
  useEffect(() => {
    if (!nePritje) zbehe(false);
  }, [gjuha, nePritje]);

  function zgjidh(g: Gjuha) {
    if (g === gjuha || nePritje) return;
    zbehe(true);
    fillo(async () => {
      await ndryshoGjuhen(g);
      vendosLang(g);
      router.refresh();
    });
  }

  return (
    <div className="lang-switch" role="group" aria-label={t.gjuha.aria} data-pending={nePritje || undefined}>
      {GJUHET.map((g) => (
        <button key={g} type="button" lang={g} aria-pressed={g === gjuha} title={t.gjuha[g]} onClick={() => zgjidh(g)}>
          {ETIKETA[g]}
        </button>
      ))}
      <span className="lang-thumb" data-pozita={gjuha} aria-hidden="true" />
    </div>
  );
}
