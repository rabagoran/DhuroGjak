"use client";
import { useMemo, useState } from "react";
import { QENDRAT, QENDRA_E_QYTETIT, renditSipasDistances } from "@/lib/qendrat";
import { QYTETET } from "@/lib/gjaku";
import { IkonaVendi } from "@/components/Ikonat";
import { useGjuha, useT } from "@/i18n/klient";
import { emriQytetit, qytetetSipasGjuhes } from "@/i18n/emrat";

type Gjendja = "idle" | "loading" | "success" | "denied" | "timeout" | "unavailable" | "nosupport";
type Burimi = { lloji: "gps"; saktesia: number } | { lloji: "qyteti"; qyteti: string } | null;

/**
 * Geolocation:
 * - leja kërkohet VETËM pasi përdoruesi shtyp butonin;
 * - koordinatat mbeten në pajisje (nuk dërgohen në server);
 * - kur leja refuzohet / mungon, zgjedhja manuale e qytetit funksionon njësoj.
 * Gjendja ruhet si kod (jo tekst), që ndërrimi i gjuhës ta përkthejë menjëherë.
 */
export default function Qendrat() {
  const t = useT();
  const gj = useGjuha();
  const q = t.qendrat;
  const [gjendja, setGjendja] = useState<Gjendja>("idle");
  const [pika, setPika] = useState<[number, number] | null>(null);
  const [burimi, setBurimi] = useState<Burimi>(null);
  const [qyteti, setQyteti] = useState("");
  const [zgjedhur, setZgjedhur] = useState<string>(QENDRAT[0].id);

  const lista = useMemo(() => (pika ? renditSipasDistances(pika) : QENDRAT.map((x) => ({ ...x, km: null as number | null }))), [pika]);
  const qendra = lista.find((x) => x.id === zgjedhur) ?? lista[0];
  const emri = (x: { emri: string; emri_en: string }) => (gj === "en" ? x.emri_en : x.emri);

  function perdorVendndodhjen() {
    if (!("geolocation" in navigator)) { setGjendja("nosupport"); return; }
    setGjendja("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setPika(p);
        setBurimi({ lloji: "gps", saktesia: Math.round(pos.coords.accuracy) });
        setGjendja("success");
        setZgjedhur(renditSipasDistances(p)[0].id);
      },
      (err) => setGjendja(err.code === 1 ? "denied" : err.code === 3 ? "timeout" : "unavailable"),
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }

  function zgjidhQytetin(v: string) {
    setQyteti(v);
    const k = QENDRA_E_QYTETIT[v];
    if (!k) return;
    setPika(k);
    setBurimi({ lloji: "qyteti", qyteti: v });
    setZgjedhur(renditSipasDistances(k)[0].id);
  }

  const mesazhi = {
    idle: q.privatesia, loading: q.kerkon, success: q.renditur,
    denied: q.refuzuar, timeout: q.kohaMbaroi, unavailable: q.paDisponim, nosupport: q.paMbeshtetje,
  }[gjendja];

  const d = 0.01;
  const harta = `https://www.openstreetmap.org/export/embed.html?bbox=${qendra.lng - d},${qendra.lat - d},${qendra.lng + d},${qendra.lat + d}&layer=mapnik&marker=${qendra.lat},${qendra.lng}`;

  return (
    <div className="stack">
      <section className="card stack" data-testid="vendndodhja">
        <h2>{q.kuJeni}</h2>
        <button className="btn btn-block" type="button" onClick={perdorVendndodhjen} disabled={gjendja === "loading"} data-testid="locate-me">
          <IkonaVendi className="btn-icon" /> {gjendja === "loading" ? q.kerkon : q.perdor}
        </button>
        <p role="status" aria-live="polite" data-testid="location-status" data-state={gjendja} className="small muted">{mesazhi}</p>
        <div className="field">
          <label htmlFor="qyteti-manual">{q.ose}</label>
          <select id="qyteti-manual" value={qyteti} onChange={(e) => zgjidhQytetin(e.target.value)} data-testid="city-select">
            <option value="">{q.zgjidhQytetin}</option>
            {qytetetSipasGjuhes(QYTETET, gj).map((x) => <option key={x} value={x}>{emriQytetit(x, gj)}</option>)}
          </select>
        </div>
        {burimi && (
          <p className="small" data-testid="location-source">
            {q.burimi} <strong>{burimi.lloji === "gps" ? q.vendndodhjaJote(burimi.saktesia) : q.qendraE(emriQytetit(burimi.qyteti, gj))}</strong>
          </p>
        )}
      </section>

      <section className="card stack">
        <h2>{emri(qendra)}</h2>
        <p className="muted">{gj === "en" ? qendra.adresa_en : qendra.adresa}{qendra.km !== null && ` · ${qendra.km.toFixed(1)} km`}</p>
        <iframe className="map-frame" title={q.harta(emri(qendra))} src={harta} loading="lazy" referrerPolicy="no-referrer" />
        <div className="actions">
          <a className="btn btn-small" href={`https://www.openstreetmap.org/?mlat=${qendra.lat}&mlon=${qendra.lng}#map=16/${qendra.lat}/${qendra.lng}`} target="_blank" rel="noopener noreferrer">{q.hapeHarten}</a>
          <a className="btn btn-ghost btn-small" href={`https://www.google.com/maps/dir/?api=1&destination=${qendra.lat},${qendra.lng}`} target="_blank" rel="noopener noreferrer">{q.udhezimet}</a>
        </div>
      </section>

      <section className="card" aria-label={q.lista}>
        {lista.map((x) => (
          <div className="donor-row" key={x.id}>
            <div>
              <strong>{emri(x)}</strong><br />
              <span className="small muted">{emriQytetit(x.qyteti, gj)}{x.km !== null && ` · ${x.km.toFixed(1)} km`}</span>
            </div>
            <button type="button" className={`btn btn-small ${x.id === qendra.id ? "" : "btn-ghost"}`} onClick={() => setZgjedhur(x.id)} aria-pressed={x.id === qendra.id}>
              {x.id === qendra.id ? q.neHarte : q.shfaq}
            </button>
          </div>
        ))}
      </section>
      <p className="small muted">{q.shenim}</p>
    </div>
  );
}
