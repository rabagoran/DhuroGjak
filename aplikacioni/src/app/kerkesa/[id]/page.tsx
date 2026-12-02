import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejKerkesen, type Kerkese } from "@/lib/kerkesat";
import { perdoruesiIm, type Perdorues } from "@/lib/lejet";
import { pergjigjaIme, pergjigjetPerPronar, kontaktiPerDhuruesin, type PergjigjePerPronar, type StatusiPergjigjes } from "@/lib/pergjigjet";
import { vendosPergjigjen } from "@/lib/rregullat";
import { grupetDhuruese } from "@/lib/gjaku";
import { dozat, formatoAfatin, kaSkaduar } from "@/lib/format";
import Progresi from "@/components/Progresi";
import GabimDB from "@/components/GabimDB";
import DoTeShkoj from "@/components/DoTeShkoj";
import LiveRifreskim from "@/components/LiveRifreskim";
import VeprimetEStafit from "@/components/VeprimetEStafit";
import { IkonaKontroll } from "@/components/Ikonat";
import { shenoTeLexuaraPerKerkesen } from "@/lib/njoftimet";
import { mbyllKerkesen, anuloPjesemarrjen, konfirmoDhurimInAction, raporto } from "../actions";
import { mundTeShikoje, eshteStafi, mundTeVerifikoje, mundTeRaportoje, ARSYET_E_RAPORTIMIT } from "@/lib/verifikimi";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { emriQytetit, emriSpitalit } from "@/i18n/emrat";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.kerkesa };
}

export default async function Detajet({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ m?: string; n?: string }>;
}) {
  const { id } = await params;
  const { m, n } = await searchParams;
  const t = await fjalori();
  const g = await gjuhaIme();
  const d = t.detajet;
  let kerkesa: Kerkese | undefined;
  let p: Perdorues | null = null;
  let ime: StatusiPergjigjes | null = null;
  let dhuruesit: PergjigjePerPronar[] = [];
  let kontakti: { emri: string; telefoni: string } | null = null;
  try {
    kerkesa = await gjejKerkesen(id);
    if (kerkesa) {
      p = await perdoruesiIm();
      if (p) {
        // Hapja e kërkesës i shënon njoftimet e saj si të lexuara.
        await shenoTeLexuaraPerKerkesen(p.id, kerkesa.id).catch(() => {});
        ime = await pergjigjaIme(kerkesa.id, p.id);
        if (p.id === kerkesa.krijuar_nga || eshteStafi(p, kerkesa)) dhuruesit = await pergjigjetPerPronar(p, kerkesa.id);
        if (ime === "do_shkoj" || ime === "dhuroi") kontakti = await kontaktiPerDhuruesin(p, kerkesa.id);
      }
    }
  } catch {
    return <main><Link href="/" className="link-arrow">← {d.kthehu}</Link><GabimDB provo={`/kerkesa/${id}`} detajet /></main>;
  }
  // Kërkesat në verifikim, të refuzuara ose të pezulluara i shohin vetëm kërkuesi dhe stafi i spitalit.
  if (!kerkesa || !mundTeShikoje(p, kerkesa)) notFound();

  const spitali = emriSpitalit(kerkesa.spitali_id, kerkesa.spitali, g);
  const stafi = eshteStafi(p, kerkesa);
  const pronar = p !== null && (p.id === kerkesa.krijuar_nga || stafi);
  const aktive = kerkesa.statusi === "aktive" && !kerkesa.pezulluar && !kaSkaduar(kerkesa.afati);
  const nePritje = kerkesa.statusi === "ne_verifikim" && !kaSkaduar(kerkesa.afati);
  const kaPranuar = ime === "do_shkoj" || ime === "dhuroi";
  const vendimi = vendosPergjigjen(p, kerkesa, { kaPranuar });
  const nr = Number(n);
  const mesazh =
    m === "verifikuar" && n !== undefined ? { ok: true, teksti: d.verifikuarN(nr) }
      : m === "postuar" && n !== undefined ? { ok: nr >= 0, teksti: d.postuarN(nr) }
        : m && d.mesazhet[m] ? { ok: !["ndaluar", "fushe", "databaza"].includes(m), teksti: d.mesazhet[m] }
          : m && m in t.vendimet ? { ok: false, teksti: t.vendimet[m as keyof typeof t.vendimet] }
            : undefined;
  // Kur butoni optimist shfaqet, ai vizaton edhe progresin (që të rritet menjëherë).
  const butoniOptimist = !pronar && aktive && !kaPranuar && (vendimi === "ok" || vendimi === "hyr");
  // Arsyeja ruhet si kod; kërkesat e vjetra mund të kenë tekst të lirë.
  const arsyeja = kerkesa.arsyeja_refuzimit ? t.arsyetRefuzimit[kerkesa.arsyeja_refuzimit] ?? kerkesa.arsyeja_refuzimit : "";

  return (
    <main>
      <Link href="/" className="link-arrow">← {d.kthehu}</Link>
      {mesazh && <p className={`alert ${mesazh.ok ? "alert-ok" : "alert-error"}`} role={mesazh.ok ? "status" : "alert"}>{mesazh.teksti}</p>}
      <div className="detail-head">
        <span className="blood-badge big">{kerkesa.grupi}</span>
        <div>
          <h1>{spitali}</h1>
          <p className="muted">{emriQytetit(kerkesa.qyteti, g)} · {dozat(kerkesa.dozat, g)} · {formatoAfatin(kerkesa.afati, g)}</p>
        </div>
      </div>

      <section className="card stack">
        {kerkesa.verifikuar && <p className="verified"><IkonaKontroll className="verified-icon" />{d.verifikuarNga(spitali)}</p>}
        {nePritje && (
          <div className="alert alert-info">
            <p><strong>{d.nePritjeTitulli}</strong></p>
            <p className="small">{d.nePritjeTeksti}</p>
          </div>
        )}
        {kerkesa.statusi === "refuzuar" && (
          <p className="alert alert-error"><strong>{d.refuzuarTitulli}</strong> {arsyeja}</p>
        )}
        {kerkesa.pezulluar && kerkesa.statusi === "aktive" && (
          <p className="alert alert-error"><strong>{d.pezulluarTitulli}</strong> {d.pezulluarTeksti}</p>
        )}
        {!aktive && !nePritje && kerkesa.statusi !== "refuzuar" && !kerkesa.pezulluar && (
          <p><span className="pill pill-off">{kerkesa.statusi === "perfunduar" ? d.perfunduar : kerkesa.statusi === "anuluar" ? d.anuluar : d.skaduar}</span></p>
        )}
        {kerkesa.urgjente && aktive && <p><span className="pill pill-urgent">{d.urgjente}</span></p>}
        {kerkesa.pershkrimi && <p>{kerkesa.pershkrimi}</p>}
        {!butoniOptimist && <Progresi pranuar={kerkesa.pranuar} dozat={kerkesa.dozat} />}
        {aktive && <LiveRifreskim url={`/api/kerkesat/${kerkesa.id}/gjendja`} />}
        {stafi && mundTeVerifikoje(p, kerkesa) && nePritje && <VeprimetEStafit id={kerkesa.id} lloji="verifikim" kthehu="kerkesa" />}
        {stafi && kerkesa.pezulluar && kerkesa.statusi === "aktive" && <VeprimetEStafit id={kerkesa.id} lloji="raportim" kthehu="kerkesa" />}
        <p className="muted small">{d.grupetDhuruese} <strong>{grupetDhuruese(kerkesa.grupi).join(", ")}</strong></p>

        {/* Pamja e dhuruesit */}
        {!pronar && kaPranuar && (
          <div className="alert alert-ok">
            <p><strong>{ime === "dhuroi" ? d.dhuroi : d.pranuar}</strong></p>
            {kontakti && <p>{d.kontakti} {kontakti.emri} · <a className="contact" href={`tel:${kontakti.telefoni}`}>{kontakti.telefoni}</a></p>}
          </div>
        )}
        {!pronar && aktive && !kaPranuar && (
          vendimi === "ok" || vendimi === "hyr" ? (
            <DoTeShkoj kerkesaId={kerkesa.id} pranuar={kerkesa.pranuar} dozat={kerkesa.dozat} kaHyre={p !== null} />
          ) : (
            <>
              <button className="btn btn-block" type="button" disabled>{d.doTeShkoj}</button>
              <p className="hint">{t.vendimet[vendimi]}{vendimi === "profili" && <> <Link href="/profili">{d.plotesoProfilin}</Link></>}</p>
            </>
          )
        )}
        {!pronar && ime === "do_shkoj" && aktive && (
          <form action={anuloPjesemarrjen}>
            <input type="hidden" name="id" value={kerkesa.id} />
            <button className="btn btn-ghost btn-small" type="submit">{d.anuloPjesemarrjen}</button>
          </form>
        )}
        {aktive && mundTeRaportoje(p, kerkesa) && (
          <details className="report">
            <summary>{d.raporto}</summary>
            <form action={raporto} className="refuzo" style={{ marginTop: 8 }}>
              <input type="hidden" name="id" value={kerkesa.id} />
              <label className="sr-only" htmlFor="arsyeja">{d.arsyeja}</label>
              <select id="arsyeja" name="arsyeja" defaultValue="e_rreme">
                {ARSYET_E_RAPORTIMIT.map((k) => <option key={k} value={k}>{t.arsyetRaportimit[k]}</option>)}
              </select>
              <button className="btn btn-ghost btn-small" type="submit">{d.dergoRaportimin}</button>
            </form>
          </details>
        )}
      </section>

      {/* Pamja e kërkuesit dhe e stafit të spitalit */}
      {pronar && kerkesa.verifikuar && (
        <section className="card stack" style={{ marginTop: 14 }}>
          <h2>{d.dhuruesitVijne}</h2>
          {dhuruesit.length === 0 ? (
            <p className="muted">{d.asnjeDhurues}</p>
          ) : (
            <div>
              {dhuruesit.map((x) => (
                <div className="donor-row" key={x.id}>
                  <div>
                    <strong>{x.emri}</strong> {x.grupi && <span className="pill pill-urgent">{x.grupi}</span>}<br />
                    {x.telefoni && <a href={`tel:${x.telefoni}`}>{x.telefoni}</a>}
                  </div>
                  {x.statusi === "dhuroi" ? (
                    <span className="pill pill-ok">{d.dhuroiPill}</span>
                  ) : aktive ? (
                    <form action={konfirmoDhurimInAction}>
                      <input type="hidden" name="id" value={kerkesa.id} />
                      <input type="hidden" name="pergjigje" value={x.id} />
                      <button className="btn btn-green btn-small" type="submit">{d.konfirmoDhurimin}</button>
                    </form>
                  ) : <span className="pill pill-wait">{d.nePritjePill}</span>}
                </div>
              ))}
            </div>
          )}
          {aktive && (
            <form action={mbyllKerkesen} className="actions">
              <input type="hidden" name="id" value={kerkesa.id} />
              <button className="btn btn-ghost btn-small" name="statusi" value="perfunduar">{d.shenoPerfunduar}</button>
              <button className="btn btn-ghost btn-small" name="statusi" value="anuluar">{d.anuloKerkesen}</button>
            </form>
          )}
          <p className="small muted">{d.telefonatPrivat}</p>
        </section>
      )}
      {p?.id === kerkesa.krijuar_nga && nePritje && (
        <form action={mbyllKerkesen} className="actions">
          <input type="hidden" name="id" value={kerkesa.id} />
          <button className="btn btn-ghost btn-small" name="statusi" value="anuluar">{d.anuloKerkesen}</button>
        </form>
      )}
    </main>
  );
}
