"use client";
import type { Perdorues } from "@/lib/lejet";
import { dataELejimit, ditetDeriLejimit, distinktivat, distinktiviTjeter, DISTINKTIVAT, grupetMarrese } from "@/lib/gjaku";
import { formatoDaten } from "@/lib/format";
import { IkonaMedalje } from "@/components/Ikonat";
import { useT } from "@/i18n/klient";

export default function StatusiDhuruesit({ p }: { p: Perdorues }) {
  const t = useT();
  const s = t.profili.statusi;
  if (!p.grupi || !p.gjinia) return null;
  const mbetur = ditetDeriLejimit(p.dhurimi_fundit, p.gjinia);
  const leje = dataELejimit(p.dhurimi_fundit, p.gjinia);
  const fituar = new Set(distinktivat(p.dhurime).map((d) => d.kodi));
  const tjetri = distinktiviTjeter(p.dhurime);

  return (
    <>
      {mbetur === 0 ? (
        <p className="alert alert-ok" role="status">
          <strong>{s.mundeni}</strong> {p.njoftimet ? s.doTeNjoftoheni : s.njoftimetFikura}
        </p>
      ) : (
        <p className="alert alert-info" role="status">{s.pushim(formatoDaten(leje), mbetur)}</p>
      )}

      <div className="stats-row">
        <div className="stat"><strong>{p.dhurime}</strong>{s.dhurime}</div>
        <div className="stat"><strong>{p.dhurime * 3}</strong>{s.jete}</div>
        <div className="stat"><strong>{p.grupi}</strong>{s.jepTe(grupetMarrese(p.grupi).join(", "))}</div>
      </div>
      <p className="small muted">{s.shenim}</p>

      <section className="card stack">
        <h2>{s.distinktivat}</h2>
        <div className="badges">
          {DISTINKTIVAT.map((d) => {
            const emri = s.emrat[d.kodi];
            const ka = fituar.has(d.kodi);
            return (
              <div key={d.kodi} className={`badge${ka ? "" : " locked"}`} aria-label={`${emri.emri} (${ka ? s.fituar : s.kycur})`}>
                <IkonaMedalje className="badge-icon" />
                <strong>{emri.emri}</strong>
                <div className="small muted">{emri.pershkrimi}</div>
              </div>
            );
          })}
        </div>
        {tjetri && <p className="small muted">{s.edhe(tjetri.nga - p.dhurime, s.emrat[tjetri.kodi].emri)}</p>}
      </section>
    </>
  );
}
