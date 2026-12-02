// Ikona të thjeshta me vija (SVG), në vend të emoji-ve — pamje më e qetë, mjekësore.
type P = { className?: string };
const baza = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const IkonaPika = (p: P) => <svg {...baza} {...p}><path d="M12 3s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Z" /></svg>;
export const IkonaPlus = (p: P) => <svg {...baza} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></svg>;
export const IkonaVendi = (p: P) => <svg {...baza} {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;
export const IkonaGrafik = (p: P) => <svg {...baza} {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>;
export const IkonaPerson = (p: P) => <svg {...baza} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
export const IkonaZile = (p: P) => <svg {...baza} {...p}><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>;

/** Logoja: kryq mjekësor me pikë gjaku, në katror me kënde të rrumbullakëta. */
export const Logo = () => (
  <span className="brand-mark" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" fill="currentColor" opacity=".25" />
      <path d="M12 6.5s-3.6 3.9-3.6 6.6a3.6 3.6 0 0 0 7.2 0c0-2.7-3.6-6.6-3.6-6.6Z" fill="currentColor" />
    </svg>
  </span>
);
