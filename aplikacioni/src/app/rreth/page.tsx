import type { Metadata } from "next";
import Link from "next/link";
import { fjalori } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.rreth };
}

export default async function Rreth() {
  const r = (await fjalori()).rreth;
  return (
    <main className="stack">
      <div>
        <h1>{r.titulli}</h1>
        <p className="muted">{r.nentitulli}</p>
      </div>
      <section className="card stack">
        <h2>{r.gjakuTitulli}</h2>
        <p>{r.gjakuTeksti}</p>
      </section>
      <section className="card stack">
        <h2>{r.verifikimiTitulli}</h2>
        <ul>{r.verifikimi.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>
      <section className="card stack">
        <h2>{r.bashkepunimiTitulli}</h2>
        <p>{r.bashkepunimi}</p>
      </section>
      <section className="card stack" id="privatesia">
        <h2>{r.privatesiaTitulli}</h2>
        <ul>
          {r.privatesia.map((x) => <li key={x}>{x}</li>)}
          <li>{r.njoftimet[0]}<Link href="/profili">{r.njoftimet[1]}</Link>{r.njoftimet[2]}</li>
        </ul>
      </section>
      <p className="small muted">{r.mjekesor}</p>
    </main>
  );
}
