/** Lejo vetëm kthim brenda aplikacionit (jo URL të jashtme si //evil.com ose https://...). */
export function kthimiISigurt(v: string | undefined, parazgjedhur = "/profili"): string {
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : parazgjedhur;
}
