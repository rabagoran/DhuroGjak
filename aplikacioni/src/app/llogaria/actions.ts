"use server";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { getSql } from "@/lib/db";
import { ipNgaHeaders } from "@/lib/auth";
import { perdoruesiIm } from "@/lib/lejet";
import { hashFjalekalimin, verifikoFjalekalimin } from "@/lib/fjalekalimi";
import { emailValid, gabimIFjalekalimit, normalizoEmailin } from "@/lib/llogaria";

export type GjendjaLlogarise = { ok: boolean; mesazh: string; gabimet?: Record<string, string> };

/** Maks. regjistrime nga e njëjta IP në një orë (kundër krijimit masiv të llogarive). */
const KUFIRI_REGJISTRIMEVE = 5;

const pastro = (v: FormDataEntryValue | null) => String(v ?? "").replace(/[\u0000-\u001F\u007F]/g, "").trim();

export async function regjistrohu(formData: FormData): Promise<GjendjaLlogarise> {
  const emri = pastro(formData.get("emri"));
  const email = normalizoEmailin(pastro(formData.get("email")));
  const fjalekalimi = String(formData.get("fjalekalimi") ?? "");
  const konfirmimi = String(formData.get("konfirmimi") ?? "");
  const gabimet: Record<string, string> = {};

  if (emri.length < 2 || emri.length > 80) gabimet.emri = "Shkruaj emrin dhe mbiemrin (2–80 shkronja).";
  if (!emailValid(email)) gabimet.email = "Shkruaj një email të vlefshëm.";
  const gf = gabimIFjalekalimit(fjalekalimi, email);
  if (gf) gabimet.fjalekalimi = gf;
  else if (fjalekalimi !== konfirmimi) gabimet.konfirmimi = "Fjalëkalimet nuk përputhen.";
  if (formData.get("kushtet") !== "on") gabimet.kushtet = "Duhet të pranosh kushtet e privatësisë.";
  if (Object.keys(gabimet).length) return { ok: false, mesazh: "Kontrollo fushat e shënuara.", gabimet };

  try {
    const sql = getSql();
    const ip = ipNgaHeaders(await headers());
    const [r] = await sql`
      SELECT COUNT(*)::int AS n FROM hyrjet
      WHERE lloji = 'regjistrim' AND ip = ${ip} AND krijuar_ne > NOW() - INTERVAL '1 hour'`;
    if (Number(r.n) >= KUFIRI_REGJISTRIMEVE) {
      return { ok: false, mesazh: "Shumë regjistrime nga ky rrjet. Provo përsëri pas një ore." };
    }
    const hash = await hashFjalekalimin(fjalekalimi);
    const rows = await sql`
      INSERT INTO perdoruesit (id, emri, email, fjalekalimi_hash)
      VALUES (${`u_${randomUUID()}`}, ${emri}, ${email}, ${hash})
      ON CONFLICT DO NOTHING
      RETURNING id`;
    await sql`INSERT INTO hyrjet (lloji, email, ip, sukses) VALUES ('regjistrim', ${email}, ${ip}, ${rows.length === 1})`;
    if (rows.length !== 1) {
      return { ok: false, mesazh: "Ky email është i regjistruar. Hyr në llogari.", gabimet: { email: "Ky email është i regjistruar." } };
    }
    return { ok: true, mesazh: "Llogaria u krijua." };
  } catch {
    return { ok: false, mesazh: "Nuk u lidhëm me databazën. Llogaria nuk u krijua." };
  }
}

/**
 * Ndryshimi i fjalëkalimit: kërkon fjalëkalimin aktual. Rrit versionin e sesionit,
 * prandaj dalin automatikisht të gjitha pajisjet e tjera (edhe kjo — hyn përsëri me fjalëkalimin e ri).
 */
export async function ndryshoFjalekalimin(formData: FormData): Promise<GjendjaLlogarise> {
  const aktual = String(formData.get("aktual") ?? "");
  const iRi = String(formData.get("fjalekalimi") ?? "");
  const konfirmimi = String(formData.get("konfirmimi") ?? "");
  try {
    const p = await perdoruesiIm();
    if (!p) return { ok: false, mesazh: "Sesioni ka skaduar. Hyr përsëri." };
    const gabimet: Record<string, string> = {};
    const gf = gabimIFjalekalimit(iRi, p.email ?? "");
    if (gf) gabimet.fjalekalimi = gf;
    else if (iRi !== konfirmimi) gabimet.konfirmimi = "Fjalëkalimet nuk përputhen.";
    else if (iRi === aktual) gabimet.fjalekalimi = "Fjalëkalimi i ri duhet të ndryshojë nga i vjetri.";
    if (Object.keys(gabimet).length) return { ok: false, mesazh: "Kontrollo fushat e shënuara.", gabimet };

    const sql = getSql();
    const [u] = await sql`SELECT fjalekalimi_hash FROM perdoruesit WHERE id = ${p.id}`;
    if (!(await verifikoFjalekalimin(aktual, u?.fjalekalimi_hash as string | undefined))) {
      return { ok: false, mesazh: "Fjalëkalimi aktual nuk është i saktë.", gabimet: { aktual: "Fjalëkalimi aktual nuk është i saktë." } };
    }
    const hash = await hashFjalekalimin(iRi);
    await sql`UPDATE perdoruesit SET fjalekalimi_hash = ${hash}, versioni_sesionit = versioni_sesionit + 1 WHERE id = ${p.id}`;
    return { ok: true, mesazh: "Fjalëkalimi u ndryshua. Hyr përsëri me fjalëkalimin e ri." };
  } catch {
    return { ok: false, mesazh: "Nuk u lidhëm me databazën. Fjalëkalimi nuk u ndryshua." };
  }
}
