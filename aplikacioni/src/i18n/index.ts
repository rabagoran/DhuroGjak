import sq, { type Fjalor } from "./sq";
import en from "./en";

export type Gjuha = "sq" | "en";
export type { Fjalor };
export const GJUHET: readonly Gjuha[] = ["sq", "en"];
export const COOKIE_GJUHA = "gjuha";

const FJALORET: Record<Gjuha, Fjalor> = { sq, en };

export function eshteGjuhe(v: unknown): v is Gjuha {
  return v === "sq" || v === "en";
}

export function fjaloriPer(g: Gjuha): Fjalor {
  return FJALORET[g];
}

/** Teksti i një mesazhi nga serveri (kodi + numri opsional), në gjuhën aktuale. */
export function tekstiMesazhit(t: Fjalor, kodi: string, n = 0): string {
  const v = (t.mesazhe as Record<string, string | ((n: number) => string)>)[kodi];
  return typeof v === "function" ? v(n) : v ?? "";
}
