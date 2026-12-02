"use server";
import { cookies } from "next/headers";
import { COOKIE_GJUHA, eshteGjuhe } from "@/i18n";
import { perdoruesiIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

/** Ndryshon gjuhën: cookie për faqen dhe, kur përdoruesi ka hyrë, ruhet për njoftimet push. */
export async function ndryshoGjuhen(gjuha: string): Promise<void> {
  if (!eshteGjuhe(gjuha)) return;
  (await cookies()).set(COOKIE_GJUHA, gjuha, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  try {
    const p = await perdoruesiIm();
    if (p) await getSql()`UPDATE perdoruesit SET gjuha = ${gjuha} WHERE id = ${p.id}`;
  } catch { /* gjuha e faqes ndryshon edhe pa databazë */ }
}
