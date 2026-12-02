// Ikona të thjeshta me vija (SVG) — pamje e qetë, profesionale.
type P = { className?: string };
const baza = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const IkonaPika = (p: P) => <svg {...baza} {...p}><path d="M12 3s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11Z" /></svg>;
export const IkonaPlus = (p: P) => <svg {...baza} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></svg>;
export const IkonaVendi = (p: P) => <svg {...baza} {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;
export const IkonaGrafik = (p: P) => <svg {...baza} {...p}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></svg>;
export const IkonaPerson = (p: P) => <svg {...baza} {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
export const IkonaZile = (p: P) => <svg {...baza} {...p}><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>;
export const IkonaKontroll = (p: P) => <svg {...baza} {...p}><circle cx="12" cy="12" r="9" /><path d="m8 12.5 2.5 2.5L16 9.5" /></svg>;
export const IkonaMedalje = (p: P) => <svg {...baza} {...p}><circle cx="12" cy="14" r="6" /><path d="M8.5 9 6 3h4l2 4 2-4h4l-2.5 6" /><path d="m12 11.5.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3Z" /></svg>;
export const IkonaTelefon = (p: P) => <svg {...baza} {...p}><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></svg>;
export const IkonaKerko = (p: P) => <svg {...baza} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;

/** Logoja: pika e gjakut, e kuqe, me shkëlqim të lehtë. */
export const Logo = () => (
  <span className="brand-mark" aria-hidden="true">
    <svg width="30" height="30" viewBox="0 0 32 32">
      <defs>
        <linearGradient id="dg-pika" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e5484d" />
          <stop offset="1" stopColor="#b42318" />
        </linearGradient>
      </defs>
      <path d="M16 3.5S7 13.2 7 19.4a9 9 0 0 0 18 0C25 13.2 16 3.5 16 3.5Z" fill="url(#dg-pika)" />
      <path d="M12.2 19.6a3.9 3.9 0 0 0 3.3 3.9" stroke="#fff" strokeOpacity=".75" strokeWidth="1.9" strokeLinecap="round" fill="none" />
    </svg>
  </span>
);
