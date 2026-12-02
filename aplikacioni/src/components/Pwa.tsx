"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const FLAMURI = "dhurogjak-rikthyer";

function ora(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const sot = d.toDateString() === new Date().toDateString();
  return d.toLocaleString("sq-AL", sot ? { hour: "2-digit", minute: "2-digit", hour12: false }
    : { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
}

async function serveriPergjigjet() {
  try {
    const r = await fetch("/api/ping", { cache: "no-store" });
    return r.ok;
  } catch {
    return false;
  }
}

/**
 * Regjistron service worker-in dhe tregon gjendjen e lidhjes:
 *  - pa internet: “Jeni offline · kopja e ruajtur në 14:32” (faqja që shihet është kopja e fundit);
 *  - kur interneti kthehet: “Jeni përsëri online” për pak sekonda dhe faqja rifreskohet vetë.
 */
export default function Pwa() {
  const router = useRouter();
  const [offline, setOffline] = useState(false);
  const [ruajtur, setRuajtur] = useState<string | null>(null);
  const [rikthyer, setRikthyer] = useState(false);
  const ngaKopja = useRef(false);

  useEffect(() => {
    let aktiv = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const root = document.documentElement;

    function shfaqOnline() {
      setRikthyer(true);
      timer = setTimeout(() => aktiv && setRikthyer(false), 3500);
    }

    async function kohaEKopjes() {
      try {
        const kopja = await caches.match(window.location.href);
        if (aktiv) setRuajtur(kopja?.headers.get("x-ruajtur-ne") ?? null);
      } catch { /* pa Cache API */ }
    }

    function behuOffline() {
      setOffline(true);
      root.dataset.offline = "true";
      if (!ngaKopja.current) kohaEKopjes();
    }

    async function kontrollo() {
      if (!(await serveriPergjigjet()) || !aktiv) return false;
      setOffline(false);
      delete root.dataset.offline;
      if (ngaKopja.current) {
        // Faqja që shihet është kopje: ngarko versionin e ri nga serveri.
        try { sessionStorage.setItem(FLAMURI, "1"); } catch { /* privat */ }
        window.location.reload();
      } else {
        shfaqOnline();
        router.refresh();
      }
      return true;
    }

    // A u hap kjo faqe nga kopja (service worker-i shton këtë <meta>)?
    async function gjendjaFillestare() {
      await Promise.resolve();
      if (!aktiv) return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="dhurogjak-kopje"]');
      if (meta) {
        ngaKopja.current = true;
        setRuajtur(meta.content || null);
        behuOffline();
      } else if (!navigator.onLine) {
        behuOffline();
      }
      try {
        if (sessionStorage.getItem(FLAMURI)) { sessionStorage.removeItem(FLAMURI); shfaqOnline(); }
      } catch { /* privat */ }
    }
    gjendjaFillestare();

    const neOffline = () => behuOffline();
    const neOnline = () => { kontrollo(); };
    window.addEventListener("offline", neOffline);
    window.addEventListener("online", neOnline);
    // Rezervë: kur faqja është kopje ose s'ka lidhje, provo serverin çdo 5 s.
    const prova = setInterval(() => {
      if (root.dataset.offline) kontrollo();
    }, 5000);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
    return () => {
      aktiv = false;
      clearTimeout(timer);
      clearInterval(prova);
      window.removeEventListener("offline", neOffline);
      window.removeEventListener("online", neOnline);
    };
  }, [router]);

  if (offline) {
    const koha = ora(ruajtur);
    return (
      <div className="net-status is-offline" role="status" aria-live="polite">
        <span className="net-dot" aria-hidden="true" />
        Jeni offline{koha ? ` · kopja e ruajtur në ${koha}` : " · po shihni kopjen e fundit të ruajtur"}. Veprimet kërkojnë internet.
      </div>
    );
  }
  if (rikthyer) {
    return (
      <div className="net-status is-online" role="status" aria-live="polite">
        <span className="net-dot" aria-hidden="true" />
        Jeni përsëri online
      </div>
    );
  }
  return null;
}
