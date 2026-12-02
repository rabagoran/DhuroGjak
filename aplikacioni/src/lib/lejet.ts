import "server-only";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { getSql } from "./db";
import type { GrupGjaku, Gjinia } from "./gjaku";
import type { Roli } from "./verifikimi";

export type Perdorues = {
  id: string;
  emri: string;
  telefoni: string | null;
  qyteti: string | null;
  gjinia: Gjinia | null;
  grupi: GrupGjaku | null;
  dhurimi_fundit: string | null;
  njoftimet: boolean;
  dhurime: number;
  roli: Roli;
  /** Vetëm për rolin "spital": spitali ku punon stafi. */
  spitali_id: string | null;
  email: string | null;
};

const ID_VALIDE = /^u_[0-9a-f-]{36}$/;

/**
 * Lexon sesionin dhe përdoruesin nga Neon. null = nuk ka hyrë.
 * Sesioni pranohet vetëm nëse versioni i tij përputhet me atë në databazë:
 * pas ndryshimit të fjalëkalimit, sesionet e vjetra (p.sh. në një telefon të humbur) nuk vlejnë më.
 */
export async function perdoruesiIm(): Promise<Perdorues | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id || !ID_VALIDE.test(id)) return null;
  const sql = getSql();
  const rows = await sql`
    SELECT id, emri, telefoni, qyteti, gjinia, grupi, to_char(dhurimi_fundit, 'YYYY-MM-DD') AS dhurimi_fundit,
           njoftimet, dhurime, roli, spitali_id, email
    FROM perdoruesit WHERE id = ${id} AND versioni_sesionit = ${session.user.sv ?? 1}`;
  return (rows[0] as Perdorues | undefined) ?? null;
}

/** Profili i dhuruesit është i plotë kur ka grup, qytet, gjini dhe telefon. */
export function profiliIPlote(p: Perdorues | null): boolean {
  return Boolean(p?.grupi && p.qyteti && p.gjinia && p.telefoni);
}
