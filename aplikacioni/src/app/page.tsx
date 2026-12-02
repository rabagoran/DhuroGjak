import Link from "next/link";
import KartaKerkeses from "@/components/KartaKerkeses";
import GabimDB from "@/components/GabimDB";
import LiveRifreskim from "@/components/LiveRifreskim";
import { IkonaPika } from "@/components/Ikonat";
import { lexoKerkesat, type Kerkese } from "@/lib/kerkesat";
import { fjalori } from "@/i18n/server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const t = await fjalori();
  let kerkesat: Kerkese[];
  try {
    kerkesat = await lexoKerkesat();
  } catch {
    return <main><h1>{t.ballina.titulli}</h1><GabimDB /></main>;
  }

  return (
    <main>
      <div className="page-head">
        <div>
          <h1>{t.ballina.titulli}</h1>
          <p className="muted">{t.ballina.nentitulli}</p>
          <LiveRifreskim url="/api/kerkesat" intervali={15000} />
        </div>
        <Link className="btn btn-small" href="/kerkesa/e-re">+ {t.ballina.posto}</Link>
      </div>
      {kerkesat.length === 0 ? (
        <div className="card empty"><IkonaPika className="empty-icon" /><p>{t.ballina.bosh}</p></div>
      ) : (
        <div className="stack">
          {kerkesat.map((k) => <KartaKerkeses key={k.id} kerkesa={k} />)}
        </div>
      )}
    </main>
  );
}
