// Lista e spitaleve / qendrave të transfuzionit që mund të marrin kërkesa.
// Duhet të përputhet me tabelën `spitalet` në schema-verifikimi.sql.

export type Spital = { id: string; emri: string; emri_en: string; qyteti: string };

export const SPITALET: readonly Spital[] = [
  { id: "qktgj", emri: "QKUK / Qendra Kombëtare e Transfuzionit të Gjakut", emri_en: "UCCK / National Blood Transfusion Centre", qyteti: "Prishtinë" },
  { id: "peje", emri: "Spitali Rajonal Pejë", emri_en: "Peja Regional Hospital", qyteti: "Pejë" },
  { id: "prizren", emri: "Spitali Rajonal Prizren", emri_en: "Prizren Regional Hospital", qyteti: "Prizren" },
  { id: "gjakove", emri: "Spitali Rajonal Gjakovë", emri_en: "Gjakova Regional Hospital", qyteti: "Gjakovë" },
  { id: "gjilan", emri: "Spitali Rajonal Gjilan", emri_en: "Gjilan Regional Hospital", qyteti: "Gjilan" },
  { id: "ferizaj", emri: "Spitali Rajonal Ferizaj", emri_en: "Ferizaj Regional Hospital", qyteti: "Ferizaj" },
  { id: "mitrovice", emri: "Spitali Rajonal Mitrovicë", emri_en: "Mitrovica Regional Hospital", qyteti: "Mitrovicë" },
];

export function gjejSpitalin(id: string | null | undefined): Spital | undefined {
  return SPITALET.find((s) => s.id === id);
}
