"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import { regjistrohu, ndryshoFjalekalimin, type GjendjaLlogarise } from "@/app/llogaria/actions";
import { forcaEFjalekalimit } from "@/lib/llogaria";
import Gabim from "@/components/GabimFushe";

const EMRAT_E_FORCES = ["Shumë i dobët", "I dobët", "Mesatar", "I mirë", "I fortë"];

/** Fshin faqet e ruajtura offline, që pas daljes të mos mbeten të dhëna personale në pajisje. */
async function fshiKopjetOffline() {
  try {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith("dhurogjak-faqet")).map((k) => caches.delete(k)));
  } catch { /* shfletues pa Cache API */ }
}

function FushaFjalekalimit({ id, emri, etiketa, autoComplete, gabim, treguesi = false }: {
  id: string; emri: string; etiketa: string; autoComplete: string; gabim?: string; treguesi?: boolean;
}) {
  const [shfaq, setShfaq] = useState(false);
  const [vlera, setVlera] = useState("");
  const forca = forcaEFjalekalimit(vlera);
  return (
    <div className="field">
      <label htmlFor={id}>{etiketa}</label>
      <div className="password-wrap">
        <input id={id} name={emri} type={shfaq ? "text" : "password"} autoComplete={autoComplete} required maxLength={128}
          value={vlera} onChange={(e) => setVlera(e.target.value)} aria-invalid={!!gabim} aria-describedby={treguesi ? `${id}-forca` : undefined} />
        <button type="button" className="password-toggle" onClick={() => setShfaq((s) => !s)} aria-pressed={shfaq} aria-controls={id}>
          {shfaq ? "Fshih" : "Shfaq"}
        </button>
      </div>
      {treguesi && vlera && (
        <div className="strength" id={`${id}-forca`} aria-live="polite">
          <div className="strength-bar"><span data-forca={forca} style={{ width: `${(forca / 4) * 100}%` }} /></div>
          <span className="hint">{EMRAT_E_FORCES[forca]} · të paktën 8 karaktere, një shkronjë dhe një numër</span>
        </div>
      )}
      <Gabim teksti={gabim} />
    </div>
  );
}

export function FormaHyrjes({ kthehu, mesazh }: { kthehu: string; mesazh?: string }) {
  const [gabim, setGabim] = useState<string | null>(null);
  const [nePritje, fillo] = useTransition();

  function dergo(formData: FormData) {
    setGabim(null);
    fillo(async () => {
      const r = await signIn("credentials", {
        redirect: false,
        email: String(formData.get("email") ?? ""),
        fjalekalimi: String(formData.get("fjalekalimi") ?? ""),
      });
      if (!r || r.error) {
        setGabim(r?.error === "bllokuar"
          ? "Shumë tentativa të gabuara. Për siguri, provo përsëri pas 15 minutash."
          : r?.error === "CredentialsSignin" ? "Email-i ose fjalëkalimi është i gabuar." : "Hyrja nuk u krye. Kontrollo internetin dhe provo përsëri.");
        return;
      }
      window.location.assign(kthehu);
    });
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); dergo(new FormData(e.currentTarget)); }} className="stack" noValidate>
      {mesazh && <p className="alert alert-ok" role="status">{mesazh}</p>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} />
      </div>
      <FushaFjalekalimit id="fjalekalimi" emri="fjalekalimi" etiketa="Fjalëkalimi" autoComplete="current-password" />
      {gabim && <p className="alert alert-error" role="alert">{gabim}</p>}
      <button className="btn btn-block" type="submit" disabled={nePritje}>{nePritje ? "Po hyjmë…" : "Hyr"}</button>
      <p className="small muted center">Nuk ke llogari? <Link href={`/regjistrohu?callbackUrl=${encodeURIComponent(kthehu)}`}>Krijo llogari</Link></p>
    </form>
  );
}

export function FormaRegjistrimit({ kthehu }: { kthehu: string }) {
  const [gjendja, setGjendja] = useState<GjendjaLlogarise | null>(null);
  const [nePritje, fillo] = useTransition();
  const g = gjendja?.gabimet ?? {};

  function dergo(formData: FormData) {
    fillo(async () => {
      const r = await regjistrohu(formData);
      setGjendja(r);
      if (!r.ok) return;
      // Llogaria u krijua: hyr menjëherë me të njëjtat kredenciale.
      const h = await signIn("credentials", {
        redirect: false,
        email: String(formData.get("email") ?? ""),
        fjalekalimi: String(formData.get("fjalekalimi") ?? ""),
      });
      window.location.assign(h && !h.error ? kthehu : "/hyrja?m=regjistruar");
    });
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); dergo(new FormData(e.currentTarget)); }} className="stack" noValidate>
      <div className="field">
        <label htmlFor="emri">Emri dhe mbiemri</label>
        <input id="emri" name="emri" autoComplete="name" required maxLength={80} aria-invalid={!!g.emri} />
        <Gabim teksti={g.emri} />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} aria-invalid={!!g.email} />
        <Gabim teksti={g.email} />
      </div>
      <FushaFjalekalimit id="fjalekalimi" emri="fjalekalimi" etiketa="Fjalëkalimi" autoComplete="new-password" gabim={g.fjalekalimi} treguesi />
      <FushaFjalekalimit id="konfirmimi" emri="konfirmimi" etiketa="Përsërit fjalëkalimin" autoComplete="new-password" gabim={g.konfirmimi} />
      <label className="checkbox">
        <input type="checkbox" name="kushtet" required aria-invalid={!!g.kushtet} />
        <span>Pranoj që të dhënat e mia përdoren vetëm për lidhjen me pacientët, sipas <Link href="/rreth">privatësisë</Link>.</span>
      </label>
      <Gabim teksti={g.kushtet} />
      {gjendja && !gjendja.ok && <p className="alert alert-error" role="alert">{gjendja.mesazh}</p>}
      <button className="btn btn-block" type="submit" disabled={nePritje}>{nePritje ? "Po krijohet…" : "Krijo llogarinë"}</button>
      <p className="small muted center">Ke llogari? <Link href={`/hyrja?callbackUrl=${encodeURIComponent(kthehu)}`}>Hyr</Link></p>
    </form>
  );
}

export function FormaFjalekalimit() {
  const [gjendja, setGjendja] = useState<GjendjaLlogarise | null>(null);
  const [nePritje, fillo] = useTransition();
  const g = gjendja?.gabimet ?? {};

  function dergo(formData: FormData) {
    fillo(async () => {
      const r = await ndryshoFjalekalimin(formData);
      setGjendja(r);
      if (r.ok) {
        await fshiKopjetOffline();
        await signOut({ callbackUrl: "/hyrja?m=fjalekalimi" });
      }
    });
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); dergo(new FormData(e.currentTarget)); }} className="card stack" noValidate>
      <h2>Ndrysho fjalëkalimin</h2>
      <FushaFjalekalimit id="aktual" emri="aktual" etiketa="Fjalëkalimi aktual" autoComplete="current-password" gabim={g.aktual} />
      <FushaFjalekalimit id="fjalekalimi-ri" emri="fjalekalimi" etiketa="Fjalëkalimi i ri" autoComplete="new-password" gabim={g.fjalekalimi} treguesi />
      <FushaFjalekalimit id="konfirmimi-ri" emri="konfirmimi" etiketa="Përsërit fjalëkalimin e ri" autoComplete="new-password" gabim={g.konfirmimi} />
      {gjendja && <p className={`alert ${gjendja.ok ? "alert-ok" : "alert-error"}`} role={gjendja.ok ? "status" : "alert"}>{gjendja.mesazh}</p>}
      <button className="btn btn-ghost" type="submit" disabled={nePritje}>{nePritje ? "Po ruhet…" : "Ndrysho fjalëkalimin"}</button>
      <p className="hint">Pas ndryshimit dilni nga të gjitha pajisjet.</p>
    </form>
  );
}

/** Për faqet që kërkojnë llogari: dy lidhje të qarta. */
export function LidhjetEHyrjes({ kthehu = "/profili" }: { kthehu?: string }) {
  const k = encodeURIComponent(kthehu);
  return (
    <div className="actions">
      <Link className="btn" href={`/hyrja?callbackUrl=${k}`}>Hyr</Link>
      <Link className="btn btn-ghost" href={`/regjistrohu?callbackUrl=${k}`}>Krijo llogari</Link>
    </div>
  );
}

export function ButoniDalja() {
  return (
    <button type="button" className="btn btn-ghost btn-small"
      onClick={async () => { await fshiKopjetOffline(); await signOut({ callbackUrl: "/" }); }}>
      Dil
    </button>
  );
}
