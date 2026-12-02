import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { perdoruesiIm, type Perdorues } from "@/lib/lejet";
import { listaEPerdoruesve, type PerdoruesPerAdmin } from "@/lib/spitali";
import { SPITALET, gjejSpitalin } from "@/lib/spitalet";
import GabimDB from "@/components/GabimDB";
import { ndryshoRolin } from "../spitali/actions";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { emriQytetit } from "@/i18n/emrat";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.admin };
}

const ROLET = ["perdorues", "spital", "admin"] as const;

export default async function Admin({ searchParams }: { searchParams: Promise<{ m?: string; q?: string }> }) {
  const { m, q = "" } = await searchParams;
  const t = await fjalori();
  const g = await gjuhaIme();
  const a = t.admin;
  let p: Perdorues | null;
  let lista: PerdoruesPerAdmin[] = [];
  try {
    p = await perdoruesiIm();
    if (p?.roli === "admin") lista = await listaEPerdoruesve(p, q.slice(0, 80));
  } catch {
    return <main><h1>{a.titulli}</h1><GabimDB provo="/admin" /></main>;
  }
  if (!p) redirect("/hyrja?callbackUrl=/admin");
  if (p.roli !== "admin") {
    return <main className="stack"><h1>{a.titulli}</h1><p className="alert alert-error" role="alert">{a.vetemAdmin}</p></main>;
  }
  const mesazh = m && a.mesazhet[m] ? { ok: m === "ruajtur", teksti: a.mesazhet[m] } : undefined;
  const emriSp = (id: string) => { const s = gjejSpitalin(id); return s ? (g === "en" ? s.emri_en : s.emri) : id; };

  return (
    <main className="stack">
      <div className="page-head">
        <div>
          <h1>{a.titulli}</h1>
          <p className="muted">{a.nentitulli}</p>
        </div>
        <Link className="btn btn-small btn-ghost" href="/spitali">{a.paneli}</Link>
      </div>
      {mesazh && <p className={`alert ${mesazh.ok ? "alert-ok" : "alert-error"}`} role={mesazh.ok ? "status" : "alert"}>{mesazh.teksti}</p>}
      <p className="alert alert-info small">{a.info}</p>

      <form className="card grid-2" role="search">
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="q">{a.kerko}</label>
          <input id="q" name="q" defaultValue={q} maxLength={80} />
        </div>
        <button className="btn" type="submit" style={{ alignSelf: "end" }}>{a.kerkoBtn}</button>
      </form>

      <section className="card">
        {lista.length === 0 ? <p className="muted">{a.asnje}</p> : lista.map((u) => (
          <form key={u.id} action={ndryshoRolin} className="donor-row">
            <input type="hidden" name="id" value={u.id} />
            <div>
              <strong>{u.emri}</strong> <span className="pill pill-off">{a.rolet[u.roli]}</span><br />
              <span className="small muted">
                {u.email ?? u.id}{u.qyteti ? ` · ${emriQytetit(u.qyteti, g)}` : ""}{u.spitali_id ? ` · ${emriSp(u.spitali_id)}` : ""}
              </span>
            </div>
            {u.id === p.id ? <span className="small muted">{a.ti}</span> : (
              <div className="actions" style={{ marginTop: 0 }}>
                <label className="sr-only" htmlFor={`roli-${u.id}`}>{a.roli}</label>
                <select id={`roli-${u.id}`} name="roli" defaultValue={u.roli}>
                  {ROLET.map((r) => <option key={r} value={r}>{a.rolet[r]}</option>)}
                </select>
                <label className="sr-only" htmlFor={`spitali-${u.id}`}>{a.spitali}</label>
                <select id={`spitali-${u.id}`} name="spitali_id" defaultValue={u.spitali_id ?? ""}>
                  <option value="">{a.zgjidhSpitalin}</option>
                  {SPITALET.map((s) => <option key={s.id} value={s.id}>{g === "en" ? s.emri_en : s.emri}</option>)}
                </select>
                <button className="btn btn-small" type="submit">{a.ruaj}</button>
              </div>
            )}
          </form>
        ))}
      </section>
    </main>
  );
}
