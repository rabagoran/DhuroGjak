"use client";
import { useT } from "@/i18n/klient";

export default function Progresi({ pranuar, dozat }: { pranuar: number; dozat: number }) {
  const t = useT();
  const sa = Math.min(pranuar, dozat);
  const perqindja = dozat > 0 ? Math.round((sa / dozat) * 100) : 0;
  const teksti = t.progresi.teksti(sa, dozat);
  return (
    <div className="progress-wrap">
      <p className="progress-label small"><strong>{teksti}</strong></p>
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={dozat} aria-valuenow={sa} aria-label={teksti}>
        <span style={{ width: `${perqindja}%` }} />
      </div>
    </div>
  );
}
