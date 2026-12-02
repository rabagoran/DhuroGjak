"use client";
import { verifiko, refuzo, shqyrto } from "@/app/spitali/actions";
import { ARSYET_E_REFUZIMIT } from "@/lib/verifikimi";
import { useT } from "@/i18n/klient";

/** Butonat e stafit të spitalit: konfirmo/refuzo kërkesën në pritje, ose shqyrto raportimet. */
export default function VeprimetEStafit({ id, lloji, kthehu = "spitali" }: {
  id: string; lloji: "verifikim" | "raportim"; kthehu?: "spitali" | "kerkesa";
}) {
  const t = useT();
  const s = t.spitali;
  if (lloji === "raportim") {
    return (
      <form action={shqyrto} className="actions">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="kthehu" value={kthehu} />
        <button className="btn btn-green btn-small" name="vendimi" value="rikthe">{s.rikthe}</button>
        <button className="btn btn-ghost btn-small" name="vendimi" value="anulo">{s.anulo}</button>
      </form>
    );
  }
  return (
    <div className="stack">
      <form action={verifiko}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="kthehu" value={kthehu} />
        <button className="btn btn-green btn-block" type="submit">{s.konfirmo}</button>
      </form>
      <form action={refuzo} className="refuzo">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="kthehu" value={kthehu} />
        <label className="sr-only" htmlFor={`arsyeja-${id}`}>{s.arsyejaRefuzimit}</label>
        <select id={`arsyeja-${id}`} name="arsyeja" defaultValue="pa_pacient">
          {ARSYET_E_REFUZIMIT.map((k) => <option key={k} value={k}>{t.arsyetRefuzimit[k]}</option>)}
        </select>
        <button className="btn btn-ghost btn-small" type="submit">{s.refuzo}</button>
      </form>
    </div>
  );
}
