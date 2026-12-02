// Të dhëna për prezantim: dhurues, staf spitali, kërkesa aktive, në pritje dhe të përfunduara.
//
//   npm run db:prezantimi          → krijon (ose rikrijon) të dhënat dhe e bën ADMIN_EMAIL administrator
//   npm run db:prezantimi:fshi     → i fshin të gjitha
//
// Të gjitha llogaritë kanë email-e në domenin e rezervuar `@dhurogjak.test` (asnjë email real s'mund ta ketë)
// dhe NUK kanë fjalëkalim, prandaj askush nuk mund të hyjë me to. Numrat e telefonit janë fiktivë.
import { neon } from "@neondatabase/serverless";
import { randomUUID } from "node:crypto";

const DOMENI = "@dhurogjak.test";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "rabagoran9@gmail.com";
const vetemFshi = process.argv.includes("--fshi");

const url = process.env.DATABASE_URL;
if (!url) { console.error("✖ DATABASE_URL mungon në .env.local"); process.exit(1); }
const sql = neon(url);

const ore = (h) => new Date(Date.now() + h * 3600e3).toISOString();
const dite = (d) => new Date(Date.now() - d * 86400e3).toISOString().slice(0, 10);

async function fshi() {
  const ids = (await sql`SELECT id FROM perdoruesit WHERE email LIKE ${"%" + DOMENI}`).map((r) => r.id);
  // Edhe llogaria e vjetër GitHub (nuk mund të hyjë më) dhe kërkesat e saj të skaduara.
  const teVjetra = (await sql`SELECT id FROM perdoruesit WHERE id LIKE 'github:%' OR id LIKE 'google:%'`).map((r) => r.id);
  const te = [...ids, ...teVjetra];
  if (te.length === 0) return 0;
  await sql`UPDATE kerkesat SET verifikuar_nga = NULL WHERE verifikuar_nga = ANY(${te})`;
  await sql`DELETE FROM kerkesat WHERE krijuar_nga = ANY(${te})`;
  await sql`DELETE FROM perdoruesit WHERE id = ANY(${te})`;
  return te.length;
}

const fshire = await fshi();
if (vetemFshi) {
  console.log(`✔ U fshinë ${fshire} llogari prezantimi (me kërkesat, përgjigjet dhe njoftimet e tyre).`);
  process.exit(0);
}

// ---------- Përdoruesit ----------
const P = {};
async function perdorues(kodi, emri, t = {}) {
  const id = `u_${randomUUID()}`;
  const email = `${kodi}${DOMENI}`;
  await sql`
    INSERT INTO perdoruesit (id, emri, email, telefoni, qyteti, gjinia, grupi, dhurimi_fundit, dhurime, roli, spitali_id, njoftimet, krijuar_ne)
    VALUES (${id}, ${emri}, ${email}, ${t.tel ?? null}, ${t.qyteti ?? null}, ${t.gjinia ?? null}, ${t.grupi ?? null},
            ${t.fundit ?? null}, ${t.dhurime ?? 0}, ${t.roli ?? "perdorues"}, ${t.spitali ?? null}, TRUE,
            NOW() - (${t.regjistruar ?? 30} || ' days')::interval)`;
  P[kodi] = id;
}

// Dhuruesit (profil i plotë; disa me dhurime → distinktiva).
await perdorues("arta.krasniqi", "Arta Krasniqi", { tel: "+38349100201", qyteti: "Prishtinë", gjinia: "F", grupi: "O-", dhurime: 3, fundit: dite(150), regjistruar: 160 });
await perdorues("blerim.gashi", "Blerim Gashi", { tel: "+38349100202", qyteti: "Prishtinë", gjinia: "M", grupi: "O+", dhurime: 5, fundit: dite(0), regjistruar: 400 });
await perdorues("drita.berisha", "Drita Berisha", { tel: "+38349100203", qyteti: "Prizren", gjinia: "F", grupi: "A+", dhurime: 1, fundit: dite(200), regjistruar: 210 });
await perdorues("fatos.hoxha", "Fatos Hoxha", { tel: "+38349100204", qyteti: "Pejë", gjinia: "M", grupi: "B+", dhurime: 2, fundit: dite(95), regjistruar: 300 });
await perdorues("gentiana.morina", "Gentiana Morina", { tel: "+38349100205", qyteti: "Gjakovë", gjinia: "F", grupi: "AB+", regjistruar: 12 });
await perdorues("ilir.shala", "Ilir Shala", { tel: "+38349100206", qyteti: "Ferizaj", gjinia: "M", grupi: "O-", dhurime: 10, fundit: dite(120), regjistruar: 900 });
await perdorues("jeta.rexhepi", "Jeta Rexhepi", { tel: "+38349100207", qyteti: "Gjilan", gjinia: "F", grupi: "A-", regjistruar: 5 });
await perdorues("kushtrim.bytyqi", "Kushtrim Bytyqi", { tel: "+38349100208", qyteti: "Prishtinë", gjinia: "M", grupi: "A+", dhurime: 4, fundit: dite(91), regjistruar: 500 });
await perdorues("liridona.kastrati", "Liridona Kastrati", { tel: "+38349100209", qyteti: "Mitrovicë", gjinia: "F", grupi: "O+", dhurime: 2, fundit: dite(130), regjistruar: 200 });
await perdorues("mentor.ahmeti", "Mentor Ahmeti", { tel: "+38349100210", qyteti: "Prizren", gjinia: "M", grupi: "B-", dhurime: 1, fundit: dite(180), regjistruar: 190 });
await perdorues("nora.zeqiri", "Nora Zeqiri", { tel: "+38349100211", qyteti: "Prishtinë", gjinia: "F", grupi: "AB-", regjistruar: 3 });
await perdorues("visar.hasani", "Visar Hasani", { tel: "+38349100212", qyteti: "Pejë", gjinia: "M", grupi: "O+", dhurime: 6, fundit: dite(20), regjistruar: 700 });
await perdorues("valbona.selimi", "Valbona Selimi", { tel: "+38349100213", qyteti: "Fushë Kosovë", gjinia: "F", grupi: "A+", dhurime: 3, fundit: dite(0), regjistruar: 350 });
await perdorues("agon.krasniqi", "Agon Krasniqi", { tel: "+38349100214", qyteti: "Lipjan", gjinia: "M", grupi: "O-", dhurime: 1, fundit: dite(0), regjistruar: 40 });
await perdorues("dardan.osmani", "Dardan Osmani", { tel: "+38349100215", qyteti: "Gjilan", gjinia: "M", grupi: "O+", dhurime: 2, fundit: dite(100), regjistruar: 260 });
await perdorues("elira.hyseni", "Elira Hyseni", { tel: "+38349100216", qyteti: "Ferizaj", gjinia: "F", grupi: "A-", dhurime: 1, fundit: dite(140), regjistruar: 150 });

// Familjarë që kërkojnë gjak.
await perdorues("besnik.rama", "Besnik Rama", { tel: "+38349100301", qyteti: "Prishtinë", regjistruar: 1 });
await perdorues("mimoza.dervishi", "Mimoza Dervishi", { tel: "+38349100302", qyteti: "Prizren", regjistruar: 4 });
await perdorues("edon.bajrami", "Edon Bajrami", { tel: "+38349100303", qyteti: "Gjilan", regjistruar: 2 });
await perdorues("shpresa.halili", "Shpresa Halili", { tel: "+38349100304", qyteti: "Pejë", regjistruar: 6 });
await perdorues("fitore.gashi", "Fitore Gashi", { tel: "+38349100305", qyteti: "Prizren", regjistruar: 1 });
await perdorues("arben.mustafa", "Arben Mustafa", { tel: "+38349100306", qyteti: "Mitrovicë", regjistruar: 1 });

// Stafi i spitaleve.
await perdorues("blerta.musliu", "Dr. Blerta Musliu", { tel: "+38338500100", qyteti: "Prishtinë", roli: "spital", spitali: "qktgj", regjistruar: 60 });
await perdorues("ardian.bajraktari", "Dr. Ardian Bajraktari", { tel: "+38329200100", qyteti: "Prizren", roli: "spital", spitali: "prizren", regjistruar: 45 });

// Administratori: llogaria jote (duhet të jetë regjistruar më parë në aplikacion).
const [admin] = await sql`UPDATE perdoruesit SET roli = 'admin', spitali_id = NULL WHERE email = ${ADMIN_EMAIL.toLowerCase()} RETURNING id, emri`;
const verifikuesi = admin?.id ?? P["blerta.musliu"];

// ---------- Kërkesat ----------
const SPITALI = {
  qktgj: ["QKUK / Qendra Kombëtare e Transfuzionit të Gjakut", "Prishtinë"],
  prizren: ["Spitali Rajonal Prizren", "Prizren"], peje: ["Spitali Rajonal Pejë", "Pejë"],
  gjilan: ["Spitali Rajonal Gjilan", "Gjilan"], gjakove: ["Spitali Rajonal Gjakovë", "Gjakovë"],
  ferizaj: ["Spitali Rajonal Ferizaj", "Ferizaj"], mitrovice: ["Spitali Rajonal Mitrovicë", "Mitrovicë"],
};
async function kerkese(k) {
  const [spitali, qyteti] = SPITALI[k.spitali];
  const verifikuar = k.statusi !== "ne_verifikim";
  const [r] = await sql`
    INSERT INTO kerkesat (grupi, spitali, spitali_id, qyteti, dozat, afati, pershkrimi, urgjente, statusi,
                          krijuar_nga, telefoni_kontaktit, verifikuar_nga, verifikuar_ne, krijuar_ne)
    VALUES (${k.grupi}, ${spitali}, ${k.spitali}, ${qyteti}, ${k.dozat}, ${ore(k.afati)}, ${k.pershkrimi ?? ""}, ${!!k.urgjente},
            ${k.statusi}, ${P[k.nga]}, ${k.tel}, ${verifikuar ? (k.verifikuesi ?? verifikuesi) : null},
            ${verifikuar ? ore(k.krijuar + 1) : null}, ${ore(k.krijuar)})
    RETURNING id::text AS id`;
  for (const [dhuruesi, statusi, kur] of k.pergjigjet ?? []) {
    await sql`INSERT INTO pergjigjet (kerkesa_id, dhuruesi_id, statusi, krijuar_ne, perditesuar_ne)
              VALUES (${r.id}, ${P[dhuruesi]}, ${statusi}, ${ore(kur - 1)}, ${ore(kur)})`;
  }
  return r.id;
}

// Aktive (të verifikuara) — afatet janë pas prezantimit.
const a1 = await kerkese({ grupi: "O-", spitali: "qktgj", dozat: 2, afati: 30, krijuar: -3, urgjente: true, statusi: "aktive",
  nga: "blerta.musliu", verifikuesi: P["blerta.musliu"], tel: "+38338500100",
  pershkrimi: "Pacient në kirurgji urgjente. Paraqituni te Qendra Kombëtare e Transfuzionit, hyrja kryesore.",
  pergjigjet: [["arta.krasniqi", "do_shkoj", -1]] });
const a2 = await kerkese({ grupi: "A+", spitali: "prizren", dozat: 3, afati: 48, krijuar: -6, statusi: "aktive",
  nga: "mimoza.dervishi", verifikuesi: P["ardian.bajraktari"], tel: "+38349100302",
  pershkrimi: "Operacion i planifikuar. Dhurimi bëhet në Shërbimin e Transfuzionit, kati i parë, 08:00–14:00.",
  pergjigjet: [["drita.berisha", "do_shkoj", -2]] });
await kerkese({ grupi: "B+", spitali: "peje", dozat: 1, afati: 72, krijuar: -10, statusi: "aktive",
  nga: "shpresa.halili", tel: "+38349100304", pershkrimi: "Pacient në trajtim onkologjik." });
await kerkese({ grupi: "O+", spitali: "gjilan", dozat: 2, afati: 26, krijuar: -2, urgjente: true, statusi: "aktive",
  nga: "edon.bajrami", tel: "+38349100303", pershkrimi: "Lindje me komplikime. Ju lutemi paraqituni sa më shpejt.",
  pergjigjet: [["dardan.osmani", "do_shkoj", -1]] });
await kerkese({ grupi: "AB+", spitali: "gjakove", dozat: 1, afati: 96, krijuar: -20, statusi: "aktive",
  nga: "besnik.rama", tel: "+38349100301", pergjigjet: [["gentiana.morina", "do_shkoj", -8]] });
await kerkese({ grupi: "A-", spitali: "ferizaj", dozat: 2, afati: 120, krijuar: -12, statusi: "aktive",
  nga: "valbona.selimi", tel: "+38349100213", pershkrimi: "Anemi e rëndë, nevojitet transfuzion i planifikuar.",
  pergjigjet: [["elira.hyseni", "do_shkoj", -4]] });

// Në pritje të verifikimit — për t'i konfirmuar gjatë prezantimit nga paneli i spitalit.
const p1 = await kerkese({ grupi: "O-", spitali: "qktgj", dozat: 2, afati: 34, krijuar: -1, urgjente: true, statusi: "ne_verifikim",
  nga: "besnik.rama", tel: "+38349100301", pershkrimi: "Pacient pas aksidenti rrugor, në kirurgji." });
const p2 = await kerkese({ grupi: "A+", spitali: "prizren", dozat: 1, afati: 50, krijuar: -2, statusi: "ne_verifikim",
  nga: "fitore.gashi", tel: "+38349100305", pershkrimi: "Pacient në repartin e internos." });
const p3 = await kerkese({ grupi: "B+", spitali: "mitrovice", dozat: 2, afati: 60, krijuar: -3, statusi: "ne_verifikim",
  nga: "arben.mustafa", tel: "+38349100306" });

// Të përfunduara këtë muaj (për statistikat).
await kerkese({ grupi: "O+", spitali: "qktgj", dozat: 2, afati: -1, krijuar: -20, statusi: "perfunduar",
  nga: "besnik.rama", tel: "+38349100301", pergjigjet: [["blerim.gashi", "dhuroi", -4], ["agon.krasniqi", "dhuroi", -3]] });
await kerkese({ grupi: "A+", spitali: "qktgj", dozat: 1, afati: -2, krijuar: -15, statusi: "perfunduar",
  nga: "nora.zeqiri", tel: "+38349100211", pergjigjet: [["valbona.selimi", "dhuroi", -5]] });

// ---------- Njoftimet ----------
async function njoftim(perdoruesi, kerkesaId, lloji, parametrat, teksti, lexuar = false) {
  if (!perdoruesi) return;
  await sql`INSERT INTO njoftimet (perdoruesi_id, kerkesa_id, lloji, teksti, parametrat, lexuar)
            VALUES (${perdoruesi}, ${kerkesaId}, ${lloji}, ${teksti}, ${JSON.stringify(parametrat)}::jsonb, ${lexuar})
            ON CONFLICT DO NOTHING`;
}
const pritje = [[p1, "O-", 2, 34, true, "qktgj"], [p2, "A+", 1, 50, false, "prizren"], [p3, "B+", 2, 60, false, "mitrovice"]];
for (const [id, grupi, dozat, afati, urgjente, spitali] of pritje) {
  const p = { grupi, dozat, afati: ore(afati), urgjente, spitali_id: spitali, spitali: SPITALI[spitali][0] };
  await njoftim(admin?.id, id, "verifikim_i_ri", p, `Kërkesë e re për verifikim: ${grupi}.`);
  if (spitali === "qktgj") await njoftim(P["blerta.musliu"], id, "verifikim_i_ri", p, `Kërkesë e re për verifikim: ${grupi}.`);
  if (spitali === "prizren") await njoftim(P["ardian.bajraktari"], id, "verifikim_i_ri", p, `Kërkesë e re për verifikim: ${grupi}.`);
}
// Llogaria jote (O+, Prizren) është e përputhshme me kërkesën A+ në Prizren.
await njoftim(admin?.id, a2, "kerkese_e_re",
  { grupi: "A+", spitali_id: "prizren", spitali: SPITALI.prizren[0], dozat: 3, afati: ore(48), urgjente: false },
  "Nevojitet gjak A+ në Spitali Rajonal Prizren.");
await njoftim(P["arta.krasniqi"], a1, "kerkese_e_re",
  { grupi: "O-", spitali_id: "qktgj", spitali: SPITALI.qktgj[0], dozat: 2, afati: ore(30), urgjente: true },
  "URGJENTE: Nevojitet gjak O-.", true);

const [n] = await sql`
  SELECT (SELECT COUNT(*) FROM perdoruesit WHERE email LIKE ${"%" + DOMENI})::int AS perdorues,
         (SELECT COUNT(*) FROM kerkesat WHERE statusi = 'aktive')::int AS aktive,
         (SELECT COUNT(*) FROM kerkesat WHERE statusi = 'ne_verifikim')::int AS pritje,
         (SELECT COUNT(*) FROM kerkesat WHERE statusi = 'perfunduar')::int AS perfunduar`;
console.log(`✔ ${n.perdorues} llogari prezantimi, ${n.aktive} kërkesa aktive, ${n.pritje} në pritje të verifikimit, ${n.perfunduar} të përfunduara.`);
console.log(admin ? `✔ ${admin.emri} (${ADMIN_EMAIL}) është administrator.` : `⚠ ${ADMIN_EMAIL} nuk u gjet — regjistrohu në aplikacion dhe ekzekuto sërish komandën.`);
