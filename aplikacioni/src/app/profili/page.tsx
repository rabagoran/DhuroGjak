import type { Metadata } from "next";
import Link from "next/link";
import { perdoruesiIm, profiliIPlote, type Perdorues } from "@/lib/lejet";
import { pjesemarrjetEMia, type PjesemarrjaIme } from "@/lib/pergjigjet";
import { numriNePritje } from "@/lib/spitali";
import { gjejSpitalin } from "@/lib/spitalet";
import { formatoAfatin } from "@/lib/format";
import { LidhjetEHyrjes, ButoniDalja, FormaFjalekalimit } from "@/components/Hyrja";
import FormaProfilit from "@/components/FormaProfilit";
import StatusiDhuruesit from "@/components/StatusiDhuruesit";
import NjoftimetPush from "@/components/NjoftimetPush";
import GabimDB from "@/components/GabimDB";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { emriQytetit, emriSpitalit } from "@/i18n/emrat";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.profili };
}

export default async function Profili() {
  const t = await fjalori();
  const g = await gjuhaIme();
  const x = t.profili;
  let p: Perdorues | null;
  let pjesemarrjet: PjesemarrjaIme[] = [];
  let nePritje = 0;
  try {
    p = await perdoruesiIm();
    if (p) [pjesemarrjet, nePritje] = await Promise.all([pjesemarrjetEMia(p.id), numriNePritje(p)]);
  } catch {
    return <main><h1>{x.titulli}</h1><GabimDB provo="/profili" /></main>;
  }

  if (!p) {
    return (
      <main className="narrow">
        <section className="card stack auth-card">
          <h1>{x.beheDhurues}</h1>
          <p>{x.beheDhuruesTeksti}</p>
          <LidhjetEHyrjes />
        </section>
      </main>
    );
  }

  const spitaliIm = gjejSpitalin(p.spitali_id);
  return (
    <main className="stack">
      <div className="page-head">
        <div>
          <h1>{x.pershendetje(p.emri.split(" ")[0])}</h1>
          <p className="muted">{profiliIPlote(p) ? x.dhurues(p.grupi!, emriQytetit(p.qyteti, g)) : x.plotesoni}</p>
        </div>
        <ButoniDalja />
      </div>

      {(p.roli === "spital" || p.roli === "admin") && (
        <Link href="/spitali" className="card notif unread">
          <h2>{x.paneli}</h2>
          <p className="muted small">
            {p.roli === "spital" && spitaliIm ? (g === "en" ? spitaliIm.emri_en : spitaliIm.emri) : x.administrator} · {x.nePritje(nePritje)}
          </p>
        </Link>
      )}

      <StatusiDhuruesit p={p} />

      {pjesemarrjet.length > 0 && (
        <section className="card">
          <h2>{x.pjesemarrjet}</h2>
          {pjesemarrjet.map((y) => (
            <div className="donor-row" key={y.kerkesa_id}>
              <Link href={`/kerkesa/${y.kerkesa_id}`}><strong>{y.grupi}</strong> · {emriSpitalit(y.spitali_id, y.spitali, g)}</Link>
              <span className={`pill ${y.statusi === "dhuroi" ? "pill-ok" : "pill-wait"}`}>
                {y.statusi === "dhuroi" ? x.dhurova : formatoAfatin(y.afati, g)}
              </span>
            </div>
          ))}
        </section>
      )}

      <FormaProfilit p={p} />
      <NjoftimetPush />
      <FormaFjalekalimit />
      <p className="small muted">{x.kerkesatEMia[0]}<Link href="/kerkesa/e-mia">{x.kerkesatEMia[1]}</Link>{x.kerkesatEMia[2]}</p>
      <p className="small muted">{x.llogaria(p.email ?? "")} · ID: <code>{p.id}</code><br />{x.idInfo}</p>
    </main>
  );
}
