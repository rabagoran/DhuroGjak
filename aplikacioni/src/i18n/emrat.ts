// Emrat e përveçëm në anglisht (qytetet në formën e pashquar, si përdoren në anglisht).
// Vlerat në databazë mbeten në shqip; ndryshon vetëm shfaqja.
import type { Gjuha } from "./index";
import { gjejSpitalin } from "@/lib/spitalet";

const QYTETET_EN: Record<string, string> = {
  "Prishtinë": "Prishtina", "Fushë Kosovë": "Fushë Kosova", "Graçanicë": "Graçanica", "Podujevë": "Podujeva",
  "Kamenicë": "Kamenica", "Suharekë": "Suhareka", "Malishevë": "Malisheva", "Gjakovë": "Gjakova",
  "Pejë": "Peja", "Klinë": "Klina", "Mitrovicë": "Mitrovica",
};

export function emriQytetit(q: string | null | undefined, g: Gjuha): string {
  if (!q) return "";
  return g === "en" ? (QYTETET_EN[q] ?? q) : q;
}

/** Emri i spitalit sipas gjuhës; për kërkesat e vjetra pa spitali_id përdoret teksti i ruajtur. */
export function emriSpitalit(id: string | null | undefined, ruajtur: string, g: Gjuha): string {
  const s = gjejSpitalin(id);
  if (!s) return ruajtur;
  return g === "en" ? s.emri_en : s.emri;
}

/** Lista e qyteteve, e renditur sipas alfabetit të gjuhës së zgjedhur (vlerat mbeten në shqip). */
export function qytetetSipasGjuhes(lista: readonly string[], g: Gjuha): string[] {
  if (g === "sq") return [...lista];
  const pa = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return [...lista].sort((a, b) => {
    const x = pa(emriQytetit(a, g)), y = pa(emriQytetit(b, g));
    return x < y ? -1 : x > y ? 1 : 0;
  });
}
