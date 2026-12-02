import "server-only";
import { getSql } from "./db";
import { dergoPush } from "./push";
import { grupetDhuruese, qytetetAfer, DITET_PRITJES, type GrupGjaku } from "./gjaku";
import { eshteGjuhe, type Gjuha } from "@/i18n";
import { tekstiINjoftimit, type ParametratENjoftimit } from "@/i18n/njoftimet";

export type Lloji =
  | "kerkese_e_re" | "dhurues_vjen" | "dhuruesi_anuloi" | "dhurim_konfirmuar" | "kerkesa_perfundoi" | "kujtues"
  | "verifikim_i_ri" | "kerkesa_u_verifikua" | "kerkesa_u_refuzua" | "kerkesa_u_raportua";

export type Njoftim = {
  id: string;
  kerkesa_id: string | null;
  lloji: Lloji;
  teksti: string;
  parametrat: ParametratENjoftimit | null;
  lexuar: boolean;
  krijuar_ne: string;
};

/** Lidhja e njoftimit: gjithmonë te kërkesa e saktë (ose te profili për kujtuesin). */
export function lidhjaENjoftimit(n: Pick<Njoftim, "kerkesa_id" | "lloji">): string {
  return n.kerkesa_id ? `/kerkesa/${n.kerkesa_id}` : "/profili";
}

/**
 * Push në gjuhën e çdo marrësi: marrësit ndahen sipas `perdoruesit.gjuha`
 * dhe secili grup merr tekstin e vet.
 */
async function pushNeGjuhenEMarresve(ids: string[], lloji: Lloji, p: ParametratENjoftimit, url: string, tag: string) {
  if (ids.length === 0) return;
  const sql = getSql();
  const rows = await sql`SELECT id, gjuha FROM perdoruesit WHERE id = ANY(${ids})`;
  const grupet = new Map<Gjuha, string[]>();
  for (const r of rows) {
    const g: Gjuha = eshteGjuhe(r.gjuha) ? r.gjuha : "sq";
    grupet.set(g, [...(grupet.get(g) ?? []), String(r.id)]);
  }
  for (const [g, marresit] of grupet) {
    const { titulli, teksti } = tekstiINjoftimit(lloji, p, g);
    await dergoPush(marresit, { title: titulli, body: teksti, url, tag });
  }
}

/** Teksti rezervë në shqip (kolona `teksti` mbetet e plotësuar edhe për njoftimet e vjetra). */
const rezerve = (lloji: Lloji, p: ParametratENjoftimit) => tekstiINjoftimit(lloji, p, "sq").teksti;

/**
 * Gjen dhuruesit që
 *  - kanë grup të përputhshëm,
 *  - janë në të njëjtin qytet ose afër,
 *  - lejohen të dhurojnë (90 ditë M / 120 ditë F),
 *  - kanë njoftimet aktive,
 * dhe i njofton (në aplikacion + push opsional). Kthen numrin e dhuruesve të njoftuar.
 */
export async function njoftoDhuruesitEPerputhshem(k: {
  id: string; grupi: GrupGjaku; qyteti: string; spitali: string; spitali_id?: string | null;
  dozat: number; afati: string; urgjente: boolean; krijuar_nga: string;
}): Promise<number> {
  const sql = getSql();
  const p: ParametratENjoftimit = {
    grupi: k.grupi, spitali_id: k.spitali_id ?? null, spitali: k.spitali, dozat: k.dozat, afati: k.afati, urgjente: k.urgjente,
  };
  const rows = await sql`
    INSERT INTO njoftimet (perdoruesi_id, kerkesa_id, lloji, teksti, parametrat)
    SELECT u.id, ${k.id}, 'kerkese_e_re', ${rezerve("kerkese_e_re", p)}, ${JSON.stringify(p)}::jsonb
    FROM perdoruesit u
    WHERE u.njoftimet
      AND u.id <> ${k.krijuar_nga}
      AND u.telefoni IS NOT NULL AND u.gjinia IS NOT NULL
      AND u.grupi = ANY(${[...grupetDhuruese(k.grupi)]})
      AND u.qyteti = ANY(${qytetetAfer(k.qyteti)})
      AND (u.dhurimi_fundit IS NULL OR u.dhurimi_fundit
           + (CASE WHEN u.gjinia = 'F' THEN ${DITET_PRITJES.F} ELSE ${DITET_PRITJES.M} END)::int <= CURRENT_DATE)
    ON CONFLICT DO NOTHING
    RETURNING perdoruesi_id`;
  const ids = rows.map((r) => String(r.perdoruesi_id));
  await pushNeGjuhenEMarresve(ids, "kerkese_e_re", p, `/kerkesa/${k.id}`, `kerkesa-${k.id}`);
  return ids.length;
}

/** Njoftim për një përdorues të vetëm (pronari ose dhuruesi). */
export async function njofto(perdoruesId: string, kerkesaId: string | null, lloji: Lloji, p: ParametratENjoftimit = {}) {
  const sql = getSql();
  await sql`INSERT INTO njoftimet (perdoruesi_id, kerkesa_id, lloji, teksti, parametrat)
            VALUES (${perdoruesId}, ${kerkesaId}, ${lloji}, ${rezerve(lloji, p)}, ${JSON.stringify(p)}::jsonb)
            ON CONFLICT DO NOTHING`;
  await pushNeGjuhenEMarresve([perdoruesId], lloji, p, kerkesaId ? `/kerkesa/${kerkesaId}` : "/profili", kerkesaId ? `kerkesa-${kerkesaId}` : lloji);
}

/** Njofton stafin e një spitali (dhe adminët, që asnjë kërkesë të mos mbetet pa u parë). */
export async function njoftoStafin(spitaliId: string | null, kerkesaId: string, lloji: Lloji, p: ParametratENjoftimit) {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO njoftimet (perdoruesi_id, kerkesa_id, lloji, teksti, parametrat)
    SELECT id, ${kerkesaId}, ${lloji}, ${rezerve(lloji, p)}, ${JSON.stringify(p)}::jsonb FROM perdoruesit
    WHERE (roli = 'spital' AND spitali_id = ${spitaliId}) OR roli = 'admin'
    RETURNING perdoruesi_id`;
  const ids = rows.map((r) => String(r.perdoruesi_id));
  await pushNeGjuhenEMarresve(ids, lloji, p, `/kerkesa/${kerkesaId}`, `verifikim-${kerkesaId}`);
  return ids.length;
}

export async function lexoNjoftimet(perdoruesId: string): Promise<Njoftim[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT id::text AS id, kerkesa_id::text AS kerkesa_id, lloji, teksti, parametrat, lexuar, krijuar_ne
    FROM njoftimet WHERE perdoruesi_id = ${perdoruesId}
    ORDER BY krijuar_ne DESC LIMIT 50`;
  return rows.map((r) => ({ ...(r as Njoftim), krijuar_ne: new Date(r.krijuar_ne as string).toISOString() }));
}

export async function numriPalexuar(perdoruesId: string): Promise<number> {
  const sql = getSql();
  const [r] = await sql`SELECT COUNT(*)::int AS n FROM njoftimet WHERE perdoruesi_id = ${perdoruesId} AND NOT lexuar`;
  return Number(r?.n ?? 0);
}

/** Kur përdoruesi hap kërkesën, njoftimet e saj shënohen si të lexuara. */
export async function shenoTeLexuaraPerKerkesen(perdoruesId: string, kerkesaId: string) {
  const sql = getSql();
  await sql`UPDATE njoftimet SET lexuar = TRUE WHERE perdoruesi_id = ${perdoruesId} AND kerkesa_id = ${kerkesaId} AND NOT lexuar`;
}

export async function shenoTeGjithaTeLexuara(perdoruesId: string) {
  const sql = getSql();
  await sql`UPDATE njoftimet SET lexuar = TRUE WHERE perdoruesi_id = ${perdoruesId} AND NOT lexuar`;
}

/**
 * Kujtuesi ditor: “Mund të dhuroni sërish” për dhuruesit që lejohen SOT.
 * Thirret nga Vercel Cron (/api/cron/kujtuesit).
 */
export async function dergoKujtuesit(): Promise<number> {
  const sql = getSql();
  const rows = await sql`
    INSERT INTO njoftimet (perdoruesi_id, lloji, teksti, parametrat)
    SELECT u.id, 'kujtues', ${rezerve("kujtues", {})}, '{}'::jsonb
    FROM perdoruesit u
    WHERE u.njoftimet AND u.dhurimi_fundit IS NOT NULL AND u.gjinia IS NOT NULL
      AND u.dhurimi_fundit + (CASE WHEN u.gjinia = 'F' THEN ${DITET_PRITJES.F} ELSE ${DITET_PRITJES.M} END)::int = CURRENT_DATE
    ON CONFLICT DO NOTHING
    RETURNING perdoruesi_id`;
  const ids = rows.map((r) => String(r.perdoruesi_id));
  await pushNeGjuhenEMarresve(ids, "kujtues", {}, "/profili", "kujtues");
  return ids.length;
}
