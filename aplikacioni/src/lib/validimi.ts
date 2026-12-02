// Validimi në server (pa varësi nga Next/DB, që të testohet me `npm test`).
// Gabimet kthehen si KODE (p.sh. "dozat"); teksti merret nga fjalori i gjuhës (src/i18n).
import { eshteGrup, eshteQytet, type GrupGjaku, type Gjinia } from "./gjaku.ts";
import { gjejSpitalin } from "./spitalet.ts";

export type Rezultat<T> = { ok: true; vlera: T } | { ok: false; gabimet: Record<string, string> };

type Burim = { get(emri: string): unknown };

const tekst = (b: Burim, k: string) => pastro(String(b.get(k) ?? "")).trim();

export function normalizoTelefonin(v: string): string {
  let t = v.replace(/[\s\-().]/g, "");
  if (t.startsWith("00")) t = "+" + t.slice(2);
  return t;
}

export function telefonValid(v: string): boolean {
  return /^\+?[0-9]{8,15}$/.test(v);
}

/** Java 12: gjaku nuk shitet (OBSH). Refuzo tekstet që ofrojnë/kërkojnë para. */
export function kaOferteParash(t: string): boolean {
  // `\b` nuk i njeh shkronjat shqipe (ë, ç), prandaj kufijtë e fjalës janë me \p{L} (Unicode).
  return /(€|\$|(?<![\p{L}\d])\d+\s*(euro|eur|lek[eë]?|den[aá]r)(?!\p{L})|(?<!\p{L})(pages[eë]|paguaj\p{L}*|paguhet|shp[eë]rblim\p{L}*|honorar\p{L}*|[cç]mim\p{L}*|shes|blej)(?!\p{L}))/iu.test(t);
}

export function kaLidhje(t: string): boolean {
  return /(https?:\/\/|www\.)/i.test(t);
}

/** Heq karakteret e kontrollit (p.sh. \u0000) që mund të prishin shfaqjen ose log-et. */
function pastro(t: string): string {
  return t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

export type ProfiliInput = {
  emri: string;
  telefoni: string;
  qyteti: string;
  gjinia: Gjinia;
  grupi: GrupGjaku;
  dhurimi_fundit: string | null;
  njoftimet: boolean;
};

export function validoProfilin(b: Burim, sot: Date = new Date()): Rezultat<ProfiliInput> {
  const gabimet: Record<string, string> = {};
  const emri = tekst(b, "emri");
  const telefoni = normalizoTelefonin(tekst(b, "telefoni"));
  const qyteti = tekst(b, "qyteti");
  const gjinia = tekst(b, "gjinia");
  const grupi = tekst(b, "grupi");
  const data = tekst(b, "dhurimi_fundit");

  if (emri.length < 2 || emri.length > 80) gabimet.emri = "emri";
  if (!telefonValid(telefoni)) gabimet.telefoni = "telefoni";
  if (!eshteQytet(qyteti)) gabimet.qyteti = "qyteti";
  if (gjinia !== "M" && gjinia !== "F") gabimet.gjinia = "gjinia";
  if (!eshteGrup(grupi)) gabimet.grupi = "grupi";
  if (data) {
    const d = new Date(data + "T00:00:00Z");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || Number.isNaN(d.getTime())) gabimet.dhurimi_fundit = "data_pavlefshme";
    else if (d.getTime() > sot.getTime()) gabimet.dhurimi_fundit = "data_ardhshme";
    else if (d.getUTCFullYear() < 1950) gabimet.dhurimi_fundit = "data_vjeter";
  }

  if (Object.keys(gabimet).length) return { ok: false, gabimet };
  return {
    ok: true,
    vlera: {
      emri, telefoni, qyteti,
      gjinia: gjinia as Gjinia,
      grupi: grupi as GrupGjaku,
      dhurimi_fundit: data || null,
      njoftimet: b.get("njoftimet") === "on",
    },
  };
}

export type KerkesaInput = {
  grupi: GrupGjaku;
  spitali_id: string;
  spitali: string;
  qyteti: string;
  dozat: number;
  afati: string; // ISO
  pershkrimi: string;
  urgjente: boolean;
  telefoni_kontaktit: string;
};

/** `afati` vjen si ISO; shfletuesi e konverton orën lokale (datetime-local) para dërgimit. */
export function validoKerkesen(b: Burim, tani: Date = new Date()): Rezultat<KerkesaInput> {
  const gabimet: Record<string, string> = {};
  const grupi = tekst(b, "grupi");
  const spitaliObj = gjejSpitalin(tekst(b, "spitali_id"));
  const dozat = Number(tekst(b, "dozat"));
  const afatiRaw = tekst(b, "afati");
  const pershkrimi = tekst(b, "pershkrimi");
  const telefoni = normalizoTelefonin(tekst(b, "telefoni_kontaktit"));

  if (!eshteGrup(grupi)) gabimet.grupi = "grupi_kerkeses";
  if (!spitaliObj) gabimet.spitali_id = "spitali";
  if (!Number.isInteger(dozat) || dozat < 1 || dozat > 10) gabimet.dozat = "dozat";
  if (pershkrimi.length > 500) gabimet.pershkrimi = "pershkrimi_gjate";
  else if (kaOferteParash(pershkrimi)) gabimet.pershkrimi = "pagese";
  else if (kaLidhje(pershkrimi)) gabimet.pershkrimi = "lidhje";
  if (!telefonValid(telefoni)) gabimet.telefoni_kontaktit = "telefoni_kontaktit";

  const afati = new Date(afatiRaw);
  if (!afatiRaw || Number.isNaN(afati.getTime())) gabimet.afati = "afati_mungon";
  else if (afati.getTime() <= tani.getTime() + 30 * 60 * 1000) gabimet.afati = "afati_afer";
  else if (afati.getTime() > tani.getTime() + 14 * 24 * 60 * 60 * 1000) gabimet.afati = "afati_larg";

  if (Object.keys(gabimet).length) return { ok: false, gabimet };
  return {
    ok: true,
    vlera: {
      grupi: grupi as GrupGjaku,
      spitali_id: spitaliObj!.id, spitali: spitaliObj!.emri, qyteti: spitaliObj!.qyteti, dozat,
      afati: afati.toISOString(), pershkrimi,
      urgjente: b.get("urgjente") === "on",
      telefoni_kontaktit: telefoni,
    },
  };
}
