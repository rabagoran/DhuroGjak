import type { Metadata } from "next";
import Link from "next/link";
import { lexoStatistikat, type Statistikat } from "@/lib/statistikat";
import GabimDB from "@/components/GabimDB";
import { fjalori } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.statistikat };
}

export default async function StatistikatFaqe() {
  const t = await fjalori();
  const x = t.statistikat;
  let s: Statistikat;
  try { s = await lexoStatistikat(); }
  catch { return <main><h1>{x.titulli}</h1><GabimDB provo="/statistikat" /></main>; }

  const max = Math.max(1, ...s.sipasGrupit.map((g) => g.numri));
  const muaji = new Date().toLocaleDateString(t.locale, { month: "long", timeZone: "Europe/Belgrade" });

  return (
    <main className="stack">
      <div>
        <h1>{x.titulli}</h1>
        <p className="muted">{x.nentitulli}</p>
      </div>
      <section className="card highlight">
        <p className="highlight-label">{x.keteMuaj(muaji)}</p>
        <p className="highlight-number">{x.ndihmuan(s.pacienteMuaji)}</p>
        <p className="highlight-label">{x.fale(s.dhurimeMuaji)}</p>
      </section>
      <div className="stats-row">
        <div className="stat"><strong>{s.kerkesaAktive}</strong>{x.aktive}</div>
        <div className="stat"><strong>{s.dhuruesAktive}</strong>{x.dhurues}</div>
        <div className="stat"><strong>{s.dhurimeGjithsej}</strong>{x.gjithsej}</div>
      </div>
      <section className="card stack">
        <h2>{x.sipasGrupit}</h2>
        <div className="bars">
          {s.sipasGrupit.map((g) => (
            <div className="bar-row" key={g.grupi}>
              <strong>{g.grupi}</strong>
              <div className="bar" role="img" aria-label={x.aria(g.grupi, g.numri)}><span style={{ width: `${(g.numri / max) * 100}%` }} /></div>
              <span className="small">{g.numri}</span>
            </div>
          ))}
        </div>
        <p className="small muted">{x.oNeg}</p>
      </section>
      <section className="card stack">
        <h2>{x.siFunksionon}</h2>
        <p>{x.falas[0]}<strong>{x.falas[1]}</strong>{x.falas[2]}</p>
        <p className="muted">{x.jofitim}</p>
        <Link href="/rreth">{x.meShume} →</Link>
      </section>
    </main>
  );
}
