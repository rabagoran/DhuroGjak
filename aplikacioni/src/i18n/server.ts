import "server-only";
import { cookies } from "next/headers";
import { COOKIE_GJUHA, eshteGjuhe, fjaloriPer, type Gjuha } from "./index";

/** Gjuha e vizitorit (cookie "gjuha"); shqip si parazgjedhje. */
export async function gjuhaIme(): Promise<Gjuha> {
  const v = (await cookies()).get(COOKIE_GJUHA)?.value;
  return eshteGjuhe(v) ? v : "sq";
}

export async function fjalori() {
  return fjaloriPer(await gjuhaIme());
}
