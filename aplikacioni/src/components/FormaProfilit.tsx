"use client";
import { useActionState } from "react";
import { ruajProfilin, type GjendjaFormes } from "@/app/profili/actions";
import { GRUPET, QYTETET } from "@/lib/gjaku";
import type { Perdorues } from "@/lib/lejet";
import Gabim from "@/components/GabimFushe";
import { useGjuha, useT } from "@/i18n/klient";
import { tekstiMesazhit } from "@/i18n";
import { emriQytetit, qytetetSipasGjuhes } from "@/i18n/emrat";

const fillim: GjendjaFormes = { ok: false, mesazh: "" };

export default function FormaProfilit({ p }: { p: Perdorues }) {
  const t = useT();
  const gj = useGjuha();
  const f = t.profili.forma;
  const [gjendja, veprimi, nePritje] = useActionState(ruajProfilin, fillim);
  const g = gjendja.gabimet ?? {};
  // Pas gabimi, fushat mbajnë atë që shkroi përdoruesi (React i rivendos formularët pas veprimit).
  const v = gjendja.vlerat;
  const d = {
    emri: v?.emri ?? p.emri,
    telefoni: v?.telefoni ?? p.telefoni ?? "",
    qyteti: v?.qyteti ?? p.qyteti ?? "",
    grupi: v ? v.grupi : p.grupi,
    gjinia: v?.gjinia ?? p.gjinia ?? "",
    dhurimi_fundit: v?.dhurimi_fundit ?? p.dhurimi_fundit ?? "",
    njoftimet: v ? v.njoftimet === "on" : p.njoftimet,
  };
  const sot = new Date().toISOString().slice(0, 10);

  return (
    <form action={veprimi} className="card stack" noValidate>
      <h2>{f.titulli}</h2>
      <div className="field">
        <label htmlFor="emri">{f.emri}</label>
        <input id="emri" name="emri" defaultValue={d.emri} autoComplete="name" required maxLength={80} aria-invalid={!!g.emri} />
        <Gabim kodi={g.emri} />
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="telefoni">{f.telefoni}</label>
          <input id="telefoni" name="telefoni" type="tel" inputMode="tel" defaultValue={d.telefoni} autoComplete="tel" placeholder="044 123 456" required aria-invalid={!!g.telefoni} />
          <p className="hint">{f.telefoniHint}</p>
          <Gabim kodi={g.telefoni} />
        </div>
        <div className="field">
          <label htmlFor="qyteti">{f.qyteti}</label>
          <select id="qyteti" name="qyteti" defaultValue={d.qyteti} required aria-invalid={!!g.qyteti}>
            <option value="" disabled>{f.zgjidhQytetin}</option>
            {qytetetSipasGjuhes(QYTETET, gj).map((q) => <option key={q} value={q}>{emriQytetit(q, gj)}</option>)}
          </select>
          <Gabim kodi={g.qyteti} />
        </div>
      </div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="legend">{f.grupi}</legend>
        <div className="group-picker">
          {GRUPET.map((gr) => (
            <label key={gr}>
              <input type="radio" name="grupi" value={gr} defaultChecked={d.grupi === gr} />
              <span>{gr}</span>
            </label>
          ))}
        </div>
        <p className="hint">{f.grupiHint}</p>
        <Gabim kodi={g.grupi} />
      </fieldset>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="gjinia">{f.gjinia}</label>
          <select id="gjinia" name="gjinia" defaultValue={d.gjinia} required aria-invalid={!!g.gjinia}>
            <option value="" disabled>{f.zgjidh}</option>
            <option value="M">{f.mashkull}</option>
            <option value="F">{f.femer}</option>
          </select>
          <Gabim kodi={g.gjinia} />
        </div>
        <div className="field">
          <label htmlFor="dhurimi_fundit">{f.dhurimiFundit}</label>
          <input id="dhurimi_fundit" name="dhurimi_fundit" type="date" max={sot} defaultValue={d.dhurimi_fundit} aria-invalid={!!g.dhurimi_fundit} lang={gj} />
          <p className="hint">{f.dhurimiHint}</p>
          <Gabim kodi={g.dhurimi_fundit} />
        </div>
      </div>
      <label className="checkbox">
        <input type="checkbox" name="njoftimet" defaultChecked={d.njoftimet} />
        <span>{f.njoftimet}</span>
      </label>
      {gjendja.mesazh && (
        <p className={`alert ${gjendja.ok ? "alert-ok" : "alert-error"}`} role={gjendja.ok ? "status" : "alert"}>{tekstiMesazhit(t, gjendja.mesazh)}</p>
      )}
      <button className="btn btn-block" type="submit" disabled={nePritje}>{nePritje ? f.ruhet : f.ruaj}</button>
    </form>
  );
}
