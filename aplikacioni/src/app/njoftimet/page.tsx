import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { perdoruesiIm, type Perdorues } from "@/lib/lejet";
import { lexoNjoftimet, lidhjaENjoftimit, type Njoftim } from "@/lib/njoftimet";
import GabimDB from "@/components/GabimDB";
import { IkonaKontroll, IkonaPika, IkonaZile } from "@/components/Ikonat";
import { shenoTeGjitha } from "./actions";
import { fjalori, gjuhaIme } from "@/i18n/server";
import { tekstiINjoftimit } from "@/i18n/njoftimet";
import type { Fjalor } from "@/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await fjalori()).meta.njoftimet };
}

const POZITIVE = new Set(["dhurues_vjen", "dhurim_konfirmuar", "kerkesa_perfundoi", "kerkesa_u_verifikua", "kujtues"]);

function Ikona({ lloji }: { lloji: Njoftim["lloji"] }) {
  if (lloji === "kerkese_e_re") return <IkonaPika className="notif-icon is-blood" />;
  if (POZITIVE.has(lloji)) return <IkonaKontroll className="notif-icon is-ok" />;
  return <IkonaZile className="notif-icon" />;
}

function kohaRelative(iso: string, t: Fjalor) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return t.njoftimet.tani;
  if (s < 3600) return t.njoftimet.min(Math.floor(s / 60));
  if (s < 86400) return t.njoftimet.ore(Math.floor(s / 3600));
  return new Date(iso).toLocaleDateString(t.locale, { timeZone: "Europe/Belgrade" });
}

export default async function NjoftimetFaqe() {
  const t = await fjalori();
  const g = await gjuhaIme();
  let p: Perdorues | null;
  let lista: Njoftim[] = [];
  try {
    p = await perdoruesiIm();
    if (p) lista = await lexoNjoftimet(p.id);
  } catch {
    return <main><h1>{t.njoftimet.titulli}</h1><GabimDB provo="/njoftimet" /></main>;
  }
  if (!p) redirect("/hyrja?callbackUrl=/njoftimet");
  const palexuara = lista.filter((n) => !n.lexuar).length;

  return (
    <main className="stack">
      <div className="page-head">
        <div>
          <h1>{t.njoftimet.titulli}</h1>
          <p className="muted">{t.njoftimet.palexuara(palexuara)}</p>
        </div>
        {palexuara > 0 && (
          <form action={shenoTeGjitha}><button className="btn btn-ghost btn-small">{t.njoftimet.shenoTeGjitha}</button></form>
        )}
      </div>
      {lista.length === 0 ? (
        <div className="card empty">
          <IkonaZile className="empty-icon muted-icon" />
          <p>{t.njoftimet.bosh}</p>
          <Link href="/profili">{t.njoftimet.cilesimet}</Link>
        </div>
      ) : lista.map((n) => {
        const { teksti } = tekstiINjoftimit(n.lloji, n.parametrat, g, n.teksti);
        return (
          <Link key={n.id} href={lidhjaENjoftimit(n)} className={`card notif${n.lexuar ? "" : " unread"}`}>
            <div className="notif-row">
              <Ikona lloji={n.lloji} />
              <div>
                <p style={{ margin: 0 }}>
                  {!n.lexuar && <span className="sr-only">{t.njoftimet.ePalexuar} </span>}
                  {n.lexuar ? teksti : <strong>{teksti}</strong>}
                </p>
                <time dateTime={n.krijuar_ne}>{kohaRelative(n.krijuar_ne, t)}</time>
              </div>
            </div>
          </Link>
        );
      })}
    </main>
  );
}
