"use client";
import { useEffect, useState } from "react";
import { ruajAbonimin, fshiAbonimin } from "@/app/njoftimet/actions";
import { useT } from "@/i18n/klient";

type Gjendja = "kontrollon" | "pambeshtetur" | "pa-celes" | "fikur" | "ndezur" | "refuzuar" | "duke";
type Mesazh = "uAktivizuan" | "deshtoi" | "uCaktivizuan" | null;

function base64UrlNeUint8(b64: string) {
  const padding = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

/**
 * Push OPSIONAL. Leja kërkohet vetëm pasi përdoruesi shtyp butonin.
 * Pa push, aplikacioni vazhdon me njoftimet në aplikacion.
 */
export default function NjoftimetPush() {
  const t = useT();
  const s = t.profili.push;
  const celesi = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const [gjendja, setGjendja] = useState<Gjendja>("kontrollon");
  const [mesazhi, setMesazhi] = useState<Mesazh>(null);

  useEffect(() => {
    // Kontrolli bëhet vetëm në shfletues (serveri nuk ka `navigator`), pas montimit.
    let aktiv = true;
    async function kontrollo(): Promise<Gjendja> {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "pambeshtetur";
      if (!celesi) return "pa-celes";
      if (Notification.permission === "denied") return "refuzuar";
      const reg = await navigator.serviceWorker.ready;
      return (await reg.pushManager.getSubscription()) ? "ndezur" : "fikur";
    }
    kontrollo().catch(() => "fikur" as const).then((g) => { if (aktiv) setGjendja(g); });
    return () => { aktiv = false; };
  }, [celesi]);

  async function ndiz() {
    setGjendja("duke");
    setMesazhi(null);
    try {
      const leja = await Notification.requestPermission(); // vetëm pas klikimit
      if (leja !== "granted") { setGjendja(leja === "denied" ? "refuzuar" : "fikur"); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlNeUint8(celesi!) });
      const r = await ruajAbonimin(sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } });
      if (!r.ok) { await sub.unsubscribe(); throw new Error("ruajtja"); }
      setGjendja("ndezur");
      setMesazhi("uAktivizuan");
    } catch {
      setGjendja("fikur");
      setMesazhi("deshtoi");
    }
  }

  async function fik() {
    setGjendja("duke");
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) { await fshiAbonimin(sub.endpoint); await sub.unsubscribe(); }
      setGjendja("fikur");
      setMesazhi("uCaktivizuan");
    } catch {
      setGjendja("ndezur");
    }
  }

  return (
    <section className="card stack" aria-labelledby="push-titulli">
      <h2 id="push-titulli">{s.titulli}</h2>
      {gjendja === "pambeshtetur" && <p className="muted">{s.pambeshtetur}</p>}
      {gjendja === "pa-celes" && <p className="muted">{s.paCeles}</p>}
      {gjendja === "refuzuar" && <p className="muted">{s.refuzuar}</p>}
      {(gjendja === "fikur" || gjendja === "duke" || gjendja === "kontrollon") && (
        <>
          <p className="muted">{s.pershkrimi}</p>
          <button className="btn" type="button" onClick={ndiz} disabled={gjendja !== "fikur"}>{gjendja === "duke" ? s.aktivizohet : s.aktivizo}</button>
        </>
      )}
      {gjendja === "ndezur" && (
        <>
          <p>{s.ndezur}</p>
          <button className="btn btn-ghost btn-small" type="button" onClick={fik}>{s.caktivizo}</button>
        </>
      )}
      {mesazhi && <p role="status" className="small">{s[mesazhi]}</p>}
    </section>
  );
}
