import Link from "next/link";
import { IkonaKerko } from "@/components/Ikonat";
import { fjalori } from "@/i18n/server";

export default async function KerkesaNukGjendet() {
  const t = await fjalori();
  return (
    <main>
      <div className="card empty">
        <IkonaKerko className="empty-icon muted-icon" />
        <h1>{t.notFound.titulli}</h1>
        <p className="muted">{t.notFound.teksti}</p>
        <Link className="btn" href="/">{t.notFound.kthehu}</Link>
      </div>
    </main>
  );
}
