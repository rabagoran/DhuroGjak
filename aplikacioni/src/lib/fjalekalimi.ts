// Fjalëkalimet dhe email-et — pa databazë, që të testohen me `npm test`.
// Fjalëkalimi NUK ruhet kurrë: ruhet vetëm hash-i scrypt me "salt" të rastësishëm për çdo përdorues.
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const N = 16384;
const R = 8;
const P = 1;
const GJATESIA = 64;

function scryptAsync(fjalekalimi: string, salt: Buffer, opsionet: ScryptOptions): Promise<Buffer> {
  return new Promise((ok, gabim) => scrypt(fjalekalimi, salt, GJATESIA, opsionet, (e, k) => (e ? gabim(e) : ok(k))));
}

/** Kthen "scrypt$N$r$p$salt$hash" (base64). */
export async function hashFjalekalimin(fjalekalimi: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(fjalekalimi.normalize("NFKC"), salt, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

/** Krahasim në kohë konstante (nuk zbulon sa karaktere përputhen). */
export async function verifikoFjalekalimin(fjalekalimi: string, ruajtur: string | null | undefined): Promise<boolean> {
  // Edhe kur përdoruesi nuk ekziston llogaritet një hash, që koha e përgjigjes të mos zbulojë email-et e regjistruara.
  const pjeset = (ruajtur ?? HASH_BOSH).split("$");
  if (pjeset.length !== 6 || pjeset[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = pjeset;
  const pritur = Buffer.from(hashB64, "base64");
  const llogaritur = await scryptAsync(fjalekalimi.normalize("NFKC"), Buffer.from(saltB64, "base64"),
    { N: Number(n), r: Number(r), p: Number(p) });
  return ruajtur != null && pritur.length === llogaritur.length && timingSafeEqual(pritur, llogaritur);
}

const HASH_BOSH = `scrypt$${N}$${R}$${P}$${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(GJATESIA).toString("base64")}`;
