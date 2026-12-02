// Formatime që përdoren edhe në server edhe në klient, në gjuhën e zgjedhur.
import { fjaloriPer, type Gjuha } from "@/i18n";

const ZONA = "Europe/Belgrade"; // e njëjta orë si Prishtina

export function formatoAfatin(iso: string, gjuha: Gjuha = "sq", tani: Date = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const t = fjaloriPer(gjuha);
  const ora = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONA });
  const dita = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: ZONA });
  const neser = new Date(tani.getTime() + 24 * 60 * 60 * 1000);
  if (dita(d) === dita(tani)) return t.format.sot(ora);
  if (dita(d) === dita(neser)) return t.format.neser(ora);
  const data = d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: ZONA }).replace(/\//g, ".");
  return t.format.deri(data, ora);
}

export function kaSkaduar(iso: string, tani: Date = new Date()): boolean {
  return new Date(iso).getTime() < tani.getTime();
}

export function formatoDaten(data: string | null): string {
  if (!data) return "—";
  const [v, m, d] = data.slice(0, 10).split("-");
  return `${d}.${m}.${v}`;
}

export function dozat(n: number, gjuha: Gjuha = "sq"): string {
  return fjaloriPer(gjuha).format.dozat(n);
}

/** Ora (dhe data, kur s'është sot) për njoftimin offline. */
export function oraEShkurter(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const sot = d.toDateString() === new Date().toDateString();
  const ora = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
  return sot ? ora : `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }).replace(/\//g, ".")} ${ora}`;
}
