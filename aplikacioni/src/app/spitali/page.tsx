import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { perdoruesiIm, type Perdorues } from "@/lib/lejet";
import { kerkesatPerStafin, type KerkesePerStafin } from "@/lib/spitali";
import { gjejSpitalin } from "@/lib/spitalet";
import { dozat, formatoAfatin } from "@/lib/format";
import GabimDB from "@/components/GabimDB";
import VeprimetEStafit from "@/components/VeprimetEStafit";
import LiveRifreskim from "@/components/LiveRifreskim";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { emriSpitalit } from "@/i18n/emrat";
import type { Fjalor, Gjuha } from "@/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.spitali };
}

function Karta({ k, t, g, children }: { k: KerkesePerStafin; t: Fjalor; g: Gjuha; children?: React.ReactNode }) {
  const s = t.spitali;
  return (
    <article className={`card stack${k.urgjente ? " request-card is-urgent" : ""}`}>
      <div className="request-head" style={{ marginBottom: 0 }}>
        <span className="blood-badge">{k.grupi}</span>
        <div>
          <h3>{emriSpitalit(k.spitali_id, k.spitali, g)}</h3>
          <p className="muted small">{k.grupi} · {dozat(k.dozat, g)} · {formatoAfatin(k.afati, g)}</p>
        </div>
        {k.urgjente && <span className="pill pill-urgent">{t.karta.urgjente}</span>}
      </div>
      <dl className="facts">
        <dt>{s.kerkuesi}</dt><dd>{k.kerkuesi ?? "—"}</dd>
        <dt>{s.telefoni}</dt><dd>{k.telefoni ? <a href={`tel:${k.telefoni}`}>{k.telefoni}</a> : "—"}</dd>
        {k.pershkrimi && <><dt>{s.shenimi}</dt><dd>{k.pershkrimi}</dd></>}
        {k.raportime > 0 && <><dt>{s.raportime}</dt><dd>{k.raportime}{k.pezulluar ? ` · ${s.pezulluar}` : ""}</dd></>}
      </dl>
      {children}
      <Link className="link-arrow" href={`/kerkesa/${k.id}`}>{s.hap} <span aria-hidden="true">→</span></Link>
    </article>
  );
}

export default async function PaneliISpitalit({ searchParams }: { searchParams: Promise<{ m?: string; n?: string }> }) {
  const { m, n } = await searchParams;
  const t = await fjalori();
  const g = await gjuhaIme();
  const s = t.spitali;
  let p: Perdorues | null;
  let te: Awaited<ReturnType<typeof kerkesatPerStafin>>;
  try {
    p = await perdoruesiIm();
    te = p ? await kerkesatPerStafin(p) : { nePritje: [], teRaportuara: [], aktive: [] };
  } catch {
    return <main><h1>{s.titulli}</h1><GabimDB provo="/spitali" /></main>;
  }
  if (!p) redirect("/hyrja?callbackUrl=/spitali");
  if (p.roli !== "spital" && p.roli !== "admin") {
    return (
      <main className="stack">
        <h1>{s.titulli}</h1>
        <p className="alert alert-info">{s.vetemStafi}</p>
      </main>
    );
  }

  const mesazh = m === "verifikuar" && n !== undefined
    ? { ok: Number(n) >= 0, teksti: s.verifikuarN(Number(n)) }
    : m && s.mesazhet[m] ? { ok: !["ndaluar", "fushe", "databaza"].includes(m), teksti: s.mesazhet[m] } : undefined;
  const spitaliIm = gjejSpitalin(p.spitali_id);
  const nentitulli = p.roli === "spital" && spitaliIm ? (g === "en" ? spitaliIm.emri_en : spitaliIm.emri) : s.teGjitha;

  return (
    <main className="stack">
      <div className="page-head">
        <div>
          <h1>{s.titulli}</h1>
          <p className="muted">{nentitulli}</p>
          <LiveRifreskim url="/api/spitali/gjendja" intervali={15000} />
        </div>
        {p.roli === "admin" && <Link className="btn btn-small btn-ghost" href="/admin">{s.stafi}</Link>}
      </div>
      {mesazh && <p className={`alert ${mesazh.ok ? "alert-ok" : "alert-error"}`} role={mesazh.ok ? "status" : "alert"}>{mesazh.teksti}</p>}

      <section className="stack" aria-labelledby="ne-pritje">
        <h2 id="ne-pritje">{s.nePritje(te.nePritje.length)}</h2>
        <p className="small muted">{s.nePritjeHint}</p>
        {te.nePritje.length === 0
          ? <div className="card empty"><p>{s.asnjeNePritje}</p></div>
          : te.nePritje.map((k) => <Karta key={k.id} k={k} t={t} g={g}><VeprimetEStafit id={k.id} lloji="verifikim" /></Karta>)}
      </section>

      {te.teRaportuara.length > 0 && (
        <section className="stack" aria-labelledby="raportuara">
          <h2 id="raportuara">{s.raportuara(te.teRaportuara.length)}</h2>
          {te.teRaportuara.map((k) => <Karta key={k.id} k={k} t={t} g={g}><VeprimetEStafit id={k.id} lloji="raportim" /></Karta>)}
        </section>
      )}

      <section className="stack" aria-labelledby="aktive">
        <h2 id="aktive">{s.aktive(te.aktive.length)}</h2>
        {te.aktive.length === 0
          ? <div className="card empty"><p>{s.asnjeAktive}</p></div>
          : te.aktive.map((k) => <Karta key={k.id} k={k} t={t} g={g} />)}
      </section>
    </main>
  );
}
