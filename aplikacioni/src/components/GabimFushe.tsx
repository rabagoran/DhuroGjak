"use client";
import { useT } from "@/i18n/klient";

/** Gabimi i një fushe: merr kodin nga serveri dhe e shfaq në gjuhën aktuale. */
export default function Gabim({ kodi, teksti }: { kodi?: string; teksti?: string }) {
  const t = useT();
  const v = kodi ? t.gabimet[kodi] ?? kodi : teksti;
  if (!v) return null;
  return <p className="field-error" role="alert">{v}</p>;
}
