import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { perdoruesiIm, type Perdorues } from "@/lib/lejet";
import { kerkesatEMia, type Kerkese } from "@/lib/kerkesat";
import { dozat, formatoAfatin } from "@/lib/format";
import GabimDB from "@/components/GabimDB";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { emriSpitalit } from "@/i18n/emrat";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.eMia };
}

const KLASA: Record<string, string> = {
  ne_verifikim: "pill-wait", aktive: "pill-ok", refuzuar: "pill-urgent", perfunduar: "pill-ok", anuluar: "pill-off",
};

export default async function KerkesatEMia() {
  const t = await fjalori();
  const g = await gjuhaIme();
  let p: Perdorues | null;
  let kerkesat: Kerkese[] = [];
  try {
    p = await perdoruesiIm();
    if (p) kerkesat = await kerkesatEMia(p.id);
  } catch {
    return <main><h1>{t.eMia.titulli}</h1><GabimDB provo="/kerkesa/e-mia" /></main>;
  }
  if (!p) redirect("/hyrja?callbackUrl=/kerkesa/e-mia");

  return (
    <main className="stack">
      <div className="page-head">
        <h1>{t.eMia.titulli}</h1>
        <Link className="btn btn-small" href="/kerkesa/e-re">+ {t.eMia.eRe}</Link>
      </div>
      {kerkesat.length === 0 ? (
        <div className="card empty"><p>{t.eMia.asnje}</p></div>
      ) : kerkesat.map((k) => (
        <Link key={k.id} href={`/kerkesa/${k.id}`} className="card notif">
          <div className="request-head" style={{ marginBottom: 0 }}>
            <span className="blood-badge">{k.grupi}</span>
            <div>
              <h2>{emriSpitalit(k.spitali_id, k.spitali, g)}</h2>
              <p className="muted small">{t.eMia.pranuar(k.pranuar, dozat(k.dozat, g))} · {formatoAfatin(k.afati, g)}</p>
            </div>
            <span className={`pill ${KLASA[k.statusi]}`}>{t.eMia.statuset[k.statusi]}</span>
          </div>
        </Link>
      ))}
    </main>
  );
}
