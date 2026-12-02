"use client";
import { useActionState, useState } from "react";
import { postoKerkesen, type GjendjaKerkeses } from "@/app/kerkesa/actions";
import { GRUPET, grupetDhuruese, type GrupGjaku } from "@/lib/gjaku";
import { SPITALET } from "@/lib/spitalet";
import Gabim from "@/components/GabimFushe";
import { useGjuha, useT } from "@/i18n/klient";
import { tekstiMesazhit } from "@/i18n";
import { emriQytetit } from "@/i18n/emrat";

const fillim: GjendjaKerkeses = { ok: false, mesazh: "" };

/** Ora lokale e shfletuesit në formatin e <input type="datetime-local">. */
function lokal(d: Date) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 16);
}

export default function FormaKerkeses({ qytetiIm, telefoniIm, spitaliIm }: { qytetiIm: string | null; telefoniIm: string | null; spitaliIm: string | null }) {
  const t = useT();
  const gj = useGjuha();
  const f = t.posto;
  const [gjendja, veprimi, nePritje] = useActionState(postoKerkesen, fillim);
  const g = gjendja.gabimet ?? {};
  const v = gjendja.vlerat;
  const [grupi, setGrupi] = useState<GrupGjaku | null>((v?.grupi as GrupGjaku) ?? null);
  const [afatiLokal, setAfatiLokal] = useState(() => v?.afati_lokal ?? lokal(new Date(Date.now() + 6 * 3600e3)));
  const afatiISO = afatiLokal ? new Date(afatiLokal).toISOString() : "";

  return (
    <form action={veprimi} className="card stack" noValidate>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="legend">{f.grupi}</legend>
        <div className="group-picker">
          {GRUPET.map((gr) => (
            <label key={gr}>
              <input type="radio" name="grupi" value={gr} checked={grupi === gr} onChange={() => setGrupi(gr)} />
              <span>{gr}</span>
            </label>
          ))}
        </div>
        {grupi && <p className="hint">{f.mundTeDhurojne} <strong>{grupetDhuruese(grupi).join(", ")}</strong></p>}
        <Gabim kodi={g.grupi} />
      </fieldset>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="spitali_id">{f.spitali}</label>
          <select id="spitali_id" name="spitali_id" defaultValue={v?.spitali_id ?? spitaliIm ?? SPITALET.find((s) => s.qyteti === qytetiIm)?.id ?? ""} required aria-invalid={!!g.spitali_id}>
            <option value="" disabled>{f.zgjidhSpitalin}</option>
            {SPITALET.map((s) => <option key={s.id} value={s.id}>{gj === "en" ? s.emri_en : s.emri} — {emriQytetit(s.qyteti, gj)}</option>)}
          </select>
          <p className="hint">{f.spitaliHint}</p>
          <Gabim kodi={g.spitali_id} />
        </div>
        <div className="field">
          <label htmlFor="dozat">{f.dozat}</label>
          <input id="dozat" name="dozat" type="number" inputMode="numeric" min={1} max={10} defaultValue={v?.dozat ?? "1"} required aria-invalid={!!g.dozat} />
          <Gabim kodi={g.dozat} />
        </div>
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor="afati_lokal">{f.afati}</label>
          <input id="afati_lokal" name="afati_lokal" type="datetime-local" suppressHydrationWarning value={afatiLokal} onChange={(e) => setAfatiLokal(e.target.value)} required aria-invalid={!!g.afati} />
          <input type="hidden" name="afati" value={afatiISO} />
          <Gabim kodi={g.afati} />
        </div>
        <div className="field">
          <label htmlFor="telefoni_kontaktit">{f.telefoni}</label>
          <input id="telefoni_kontaktit" name="telefoni_kontaktit" type="tel" inputMode="tel" defaultValue={v?.telefoni_kontaktit ?? telefoniIm ?? ""} placeholder="044 123 456" required aria-invalid={!!g.telefoni_kontaktit} />
          <p className="hint">{f.telefoniHint}</p>
          <Gabim kodi={g.telefoni_kontaktit} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="pershkrimi">{f.pershkrimi}</label>
        <textarea id="pershkrimi" name="pershkrimi" defaultValue={v?.pershkrimi ?? ""} maxLength={500} placeholder={f.pershkrimiPlaceholder} />
        <Gabim kodi={g.pershkrimi} />
      </div>
      <label className="checkbox">
        <input type="checkbox" name="urgjente" defaultChecked={v ? v.urgjente === "on" : false} /> {f.urgjente}
      </label>
      {gjendja.mesazh && <p className="alert alert-error" role="alert">{tekstiMesazhit(t, gjendja.mesazh, gjendja.n)}</p>}
      <button className="btn btn-block" type="submit" disabled={nePritje}>{nePritje ? f.dergohet : f.dergo}</button>
      <p className="small muted">{f.falas}</p>
    </form>
  );
}
