"use client";
import Link from "next/link";
import { useT } from "@/i18n/klient";

/** Mesazh i ndarë për gabim lidhjeje (jo për listë bosh). */
export default function GabimDB({ provo = "/", detajet = false }: { provo?: string; detajet?: boolean }) {
  const t = useT();
  return (
    <div className="alert alert-error" role="alert">
      <p><strong>{t.gabimDB.titulli}</strong></p>
      <p>{detajet ? t.gabimDB.detajet : t.gabimDB.teksti}</p>
      <Link className="btn btn-small" href={provo} prefetch={false}>{t.gabimDB.provo}</Link>
    </div>
  );
}
