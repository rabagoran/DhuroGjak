"use client";
import Link from "next/link";
import type { Kerkese } from "@/lib/kerkesat";
import { dozat, formatoAfatin } from "@/lib/format";
import Progresi from "@/components/Progresi";
import { IkonaKontroll } from "@/components/Ikonat";
import { useGjuha, useT } from "@/i18n/klient";
import { emriQytetit, emriSpitalit } from "@/i18n/emrat";

export default function KartaKerkeses({ kerkesa }: { kerkesa: Kerkese }) {
  const t = useT();
  const g = useGjuha();
  return (
    <article className={`card request-card${kerkesa.urgjente ? " is-urgent" : ""}`}>
      <div className="request-head">
        <span className="blood-badge" aria-label={t.karta.grupi(kerkesa.grupi)}>{kerkesa.grupi}</span>
        <div>
          <h2>{emriSpitalit(kerkesa.spitali_id, kerkesa.spitali, g)}</h2>
          <p className="muted small">
            {emriQytetit(kerkesa.qyteti, g)} · {dozat(kerkesa.dozat, g)} · <span suppressHydrationWarning>{formatoAfatin(kerkesa.afati, g)}</span>
          </p>
        </div>
        {kerkesa.urgjente && <span className="pill pill-urgent">{t.karta.urgjente}</span>}
      </div>
      {kerkesa.verifikuar && <p className="verified"><IkonaKontroll className="verified-icon" />{t.karta.verifikuar}</p>}
      <Progresi pranuar={kerkesa.pranuar} dozat={kerkesa.dozat} />
      <Link className="link-arrow" href={`/kerkesa/${kerkesa.id}`}>
        {t.karta.detajet} <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
