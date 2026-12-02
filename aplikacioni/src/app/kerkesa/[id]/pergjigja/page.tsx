import Link from "next/link";
import { notFound, redirect, unstable_rethrow } from "next/navigation";
import { gjejKerkesen, type Kerkese } from "@/lib/kerkesat";
import { perdoruesiIm } from "@/lib/lejet";
import { kontaktiPerDhuruesin } from "@/lib/pergjigjet";
import { formatoAfatin } from "@/lib/format";
import GabimDB from "@/components/GabimDB";
import { IkonaKontroll, IkonaTelefon, IkonaVendi } from "@/components/Ikonat";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { emriQytetit, emriSpitalit } from "@/i18n/emrat";

export const dynamic = "force-dynamic";

/** Ekrani pas konfirmimit — vetëm për dhuruesin që ka konfirmuar. */
export default async function Pergjigja({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await fjalori();
  const g = await gjuhaIme();
  const x = t.pergjigja;
  let kerkesa: Kerkese | undefined;
  let emri = "";
  let kontakti: { emri: string; telefoni: string } | null = null;
  try {
    kerkesa = await gjejKerkesen(id);
    const p = await perdoruesiIm();
    if (!p) redirect(`/hyrja?callbackUrl=/kerkesa/${id}`);
    emri = p.emri.split(" ")[0];
    if (kerkesa) kontakti = await kontaktiPerDhuruesin(p, kerkesa.id);
  } catch (e) {
    unstable_rethrow(e); // lër redirect-in e Next.js të kalojë
    return <main><GabimDB provo={`/kerkesa/${id}/pergjigja`} /></main>;
  }
  if (!kerkesa) notFound();
  if (!kontakti) redirect(`/kerkesa/${id}`);

  return (
    <main>
      <Link href={`/kerkesa/${id}`} className="link-arrow">← {x.kthehu}</Link>
      <section className="card stack" style={{ textAlign: "center" }}>
        <IkonaKontroll className="success-icon" />
        <h1>{x.faleminderit(emri)}</h1>
        <p>{x.njoftuar}</p>
        <div className="card" style={{ textAlign: "left" }}>
          <p><strong>{emriSpitalit(kerkesa.spitali_id, kerkesa.spitali, g)}</strong> · {emriQytetit(kerkesa.qyteti, g)}</p>
          <p className="muted">{x.grupi(kerkesa.grupi)} · {formatoAfatin(kerkesa.afati, g)}</p>
          <p>{x.kontakti(kontakti.emri)}</p>
          <p><a className="btn btn-block" href={`tel:${kontakti.telefoni}`}><IkonaTelefon className="btn-icon" /> {x.telefono(kontakti.telefoni)}</a></p>
        </div>
        <p className="muted small">{x.udhezim}</p>
        <Link href="/qendrat" className="link-arrow" style={{ justifyContent: "center" }}><IkonaVendi className="btn-icon" /> {x.qendra}</Link>
      </section>
    </main>
  );
}
