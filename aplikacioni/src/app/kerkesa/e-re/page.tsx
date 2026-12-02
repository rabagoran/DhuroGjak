import type { Metadata } from "next";
import { perdoruesiIm, type Perdorues } from "@/lib/lejet";
import { LidhjetEHyrjes } from "@/components/Hyrja";
import FormaKerkeses from "@/components/FormaKerkeses";
import GabimDB from "@/components/GabimDB";
import { fjalori } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.posto };
}

export default async function KerkeseERe() {
  const t = await fjalori();
  let p: Perdorues | null;
  try { p = await perdoruesiIm(); }
  catch { return <main><h1>{t.posto.titulli}</h1><GabimDB provo="/kerkesa/e-re" /></main>; }

  return (
    <main className="stack">
      <div>
        <h1>{t.posto.titulli}</h1>
        <p className="muted">{t.posto.nentitulli}</p>
        {p && p.roli === "perdorues" && <p className="alert alert-info small">{t.posto.verifikimi}</p>}
      </div>
      {p ? (
        <FormaKerkeses qytetiIm={p.qyteti} telefoniIm={p.telefoni} spitaliIm={p.roli === "spital" ? p.spitali_id : null} />
      ) : (
        <section className="card stack">
          <p>{t.posto.kerkonHyrje}</p>
          <LidhjetEHyrjes kthehu="/kerkesa/e-re" />
        </section>
      )}
    </main>
  );
}
