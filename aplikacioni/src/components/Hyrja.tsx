"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import { regjistrohu, ndryshoFjalekalimin, type GjendjaLlogarise } from "@/app/llogaria/actions";
import { forcaEFjalekalimit } from "@/lib/llogaria";
import Gabim from "@/components/GabimFushe";
import { useT } from "@/i18n/klient";
import { tekstiMesazhit } from "@/i18n";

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
  const t = useT();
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
          {shfaq ? t.llogaria.fshih : t.llogaria.shfaq}
        </button>
      </div>
      {treguesi && vlera && (
        <div className="strength" id={`${id}-forca`} aria-live="polite">
          <div className="strength-bar"><span data-forca={forca} style={{ width: `${(forca / 4) * 100}%` }} /></div>
          <span className="hint">{t.llogaria.forca[forca]} · {t.llogaria.forcaHint}</span>
        </div>
      )}
      <Gabim teksti={gabim} />
    </div>
  );
}

export function FormaHyrjes({ kthehu, mesazh }: { kthehu: string; mesazh?: string }) {
  const t = useT();
  const [gabim, setGabim] = useState<"bllokuar" | "kredenciale" | "rrjeti" | null>(null);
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
        setGabim(r?.error === "bllokuar" ? "bllokuar" : r?.error === "CredentialsSignin" ? "kredenciale" : "rrjeti");
        return;
      }
      window.location.assign(kthehu);
    });
  }

  const tekstiGabimit = gabim === "bllokuar" ? t.llogaria.bllokuar : gabim === "kredenciale" ? t.llogaria.gabimKredenciale : t.llogaria.gabimRrjeti;

  return (
    <form onSubmit={(e) => { e.preventDefault(); dergo(new FormData(e.currentTarget)); }} className="stack" noValidate>
      {mesazh && <p className="alert alert-ok" role="status">{mesazh}</p>}
      <div className="field">
        <label htmlFor="email">{t.llogaria.email}</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} />
      </div>
      <FushaFjalekalimit id="fjalekalimi" emri="fjalekalimi" etiketa={t.llogaria.fjalekalimi} autoComplete="current-password" />
      {gabim && <p className="alert alert-error" role="alert">{tekstiGabimit}</p>}
      <button className="btn btn-block" type="submit" disabled={nePritje}>{nePritje ? t.llogaria.dukeHyre : t.llogaria.hyr}</button>
      <p className="small muted center">
        {t.llogaria.paLlogari} <Link href={`/regjistrohu?callbackUrl=${encodeURIComponent(kthehu)}`}>{t.llogaria.krijo}</Link>
      </p>
    </form>
  );
}

export function FormaRegjistrimit({ kthehu }: { kthehu: string }) {
  const t = useT();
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
        <label htmlFor="emri">{t.llogaria.emri}</label>
        <input id="emri" name="emri" autoComplete="name" required maxLength={80} aria-invalid={!!g.emri} />
        <Gabim kodi={g.emri} />
      </div>
      <div className="field">
        <label htmlFor="email">{t.llogaria.email}</label>
        <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} aria-invalid={!!g.email} />
        <Gabim kodi={g.email} />
      </div>
      <FushaFjalekalimit id="fjalekalimi" emri="fjalekalimi" etiketa={t.llogaria.fjalekalimi} autoComplete="new-password" gabim={g.fjalekalimi ? t.gabimet[g.fjalekalimi] : undefined} treguesi />
      <FushaFjalekalimit id="konfirmimi" emri="konfirmimi" etiketa={t.llogaria.perserit} autoComplete="new-password" gabim={g.konfirmimi ? t.gabimet[g.konfirmimi] : undefined} />
      <label className="checkbox">
        <input type="checkbox" name="kushtet" required aria-invalid={!!g.kushtet} />
        <span>{t.llogaria.kushtet[0]}<Link href="/rreth">{t.llogaria.kushtet[1]}</Link>{t.llogaria.kushtet[2]}</span>
      </label>
      <Gabim kodi={g.kushtet} />
      {gjendja && !gjendja.ok && <p className="alert alert-error" role="alert">{tekstiMesazhit(t, gjendja.mesazh)}</p>}
      <button className="btn btn-block" type="submit" disabled={nePritje}>{nePritje ? t.llogaria.krijohet : t.llogaria.krijoBtn}</button>
      <p className="small muted center">
        {t.llogaria.kaLlogari} <Link href={`/hyrja?callbackUrl=${encodeURIComponent(kthehu)}`}>{t.llogaria.hyr}</Link>
      </p>
    </form>
  );
}

export function FormaFjalekalimit() {
  const t = useT();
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

  const f = t.profili.fjalekalimi;
  return (
    <form onSubmit={(e) => { e.preventDefault(); dergo(new FormData(e.currentTarget)); }} className="card stack" noValidate>
      <h2>{f.titulli}</h2>
      <FushaFjalekalimit id="aktual" emri="aktual" etiketa={f.aktual} autoComplete="current-password" gabim={g.aktual ? t.gabimet[g.aktual] : undefined} />
      <FushaFjalekalimit id="fjalekalimi-ri" emri="fjalekalimi" etiketa={f.iRi} autoComplete="new-password" gabim={g.fjalekalimi ? t.gabimet[g.fjalekalimi] : undefined} treguesi />
      <FushaFjalekalimit id="konfirmimi-ri" emri="konfirmimi" etiketa={f.perserit} autoComplete="new-password" gabim={g.konfirmimi ? t.gabimet[g.konfirmimi] : undefined} />
      {gjendja && <p className={`alert ${gjendja.ok ? "alert-ok" : "alert-error"}`} role={gjendja.ok ? "status" : "alert"}>{tekstiMesazhit(t, gjendja.mesazh)}</p>}
      <button className="btn btn-ghost" type="submit" disabled={nePritje}>{nePritje ? f.ruhet : f.ndrysho}</button>
      <p className="hint">{f.hint}</p>
    </form>
  );
}

/** Për faqet që kërkojnë llogari: dy lidhje të qarta. */
export function LidhjetEHyrjes({ kthehu = "/profili" }: { kthehu?: string }) {
  const t = useT();
  const k = encodeURIComponent(kthehu);
  return (
    <div className="actions">
      <Link className="btn" href={`/hyrja?callbackUrl=${k}`}>{t.llogaria.hyr}</Link>
      <Link className="btn btn-ghost" href={`/regjistrohu?callbackUrl=${k}`}>{t.llogaria.krijo}</Link>
    </div>
  );
}

export function ButoniDalja() {
  const t = useT();
  return (
    <button type="button" className="btn btn-ghost btn-small"
      onClick={async () => { await fshiKopjetOffline(); await signOut({ callbackUrl: "/" }); }}>
      {t.llogaria.dil}
    </button>
  );
}
