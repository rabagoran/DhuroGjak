// Rregullat e llogarisë (email, fjalëkalim) — pa varësi nga Node, që të përdoren edhe në shfletues.

export function normalizoEmailin(v: string): string {
  return v.trim().toLowerCase();
}

export function emailValid(v: string): boolean {
  return v.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(v);
}

const TE_ZAKONSHME = new Set([
  "password", "password1", "12345678", "123456789", "1234567890", "qwerty123", "11111111", "abc12345",
  "fjalekalim", "fjalekalimi", "dhurogjak", "dhurogjak1", "kosova123", "prishtina1", "admin123",
]);

/**
 * Rregullat e fjalëkalimit: 8–128 karaktere, të paktën një shkronjë dhe një numër,
 * jo i njëjtë me email-in dhe jo nga lista e fjalëkalimeve më të zakonshme.
 * Kthen mesazhin e gabimit ose null.
 */
export function gabimIFjalekalimit(fjalekalimi: string, email = ""): string | null {
  if (fjalekalimi.length < 8) return "Fjalëkalimi duhet të ketë të paktën 8 karaktere.";
  if (fjalekalimi.length > 128) return "Fjalëkalimi mund të ketë deri në 128 karaktere.";
  if (!/\p{L}/u.test(fjalekalimi) || !/\d/.test(fjalekalimi)) return "Përdor të paktën një shkronjë dhe një numër.";
  const i = fjalekalimi.toLowerCase();
  if (TE_ZAKONSHME.has(i)) return "Ky fjalëkalim është shumë i zakonshëm. Zgjidh një tjetër.";
  const pjesaEmailit = email.split("@")[0]?.toLowerCase();
  if (email && (i === email.toLowerCase() || (pjesaEmailit && pjesaEmailit.length >= 4 && i.includes(pjesaEmailit)))) {
    return "Fjalëkalimi nuk duhet të përmbajë email-in tënd.";
  }
  return null;
}

/** Forca e përafërt (0–4) për treguesin në formular. */
export function forcaEFjalekalimit(f: string): number {
  let pike = 0;
  if (f.length >= 8) pike++;
  if (f.length >= 12) pike++;
  if (/[a-zçë]/.test(f) && /[A-ZÇË]/.test(f)) pike++;
  if (/\d/.test(f) && /[^\p{L}\d]/u.test(f)) pike++;
  return Math.min(pike, 4);
}
