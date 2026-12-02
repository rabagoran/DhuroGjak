import { test } from "node:test";
import assert from "node:assert/strict";
import sq from "../src/i18n/sq.ts";
import en from "../src/i18n/en.ts";
import { validoProfilin, validoKerkesen } from "../src/lib/validimi.ts";
import { gabimIFjalekalimit } from "../src/lib/llogaria.ts";
import { ARSYET_E_RAPORTIMIT, ARSYET_E_REFUZIMIT } from "../src/lib/verifikimi.ts";
import { DISTINKTIVAT } from "../src/lib/gjaku.ts";

/** Të gjitha shtigjet (p.sh. "detajet.mesazhet.postuar") me llojin e vlerës. */
function shtigjet(o: unknown, para = ""): Map<string, string> {
  const m = new Map<string, string>();
  if (o && typeof o === "object" && !Array.isArray(o)) {
    for (const [k, v] of Object.entries(o)) for (const [s, l] of shtigjet(v, para ? `${para}.${k}` : k)) m.set(s, l);
  } else {
    m.set(para, Array.isArray(o) ? `array:${o.length}` : typeof o);
  }
  return m;
}

test("shqip dhe anglisht kanë saktësisht të njëjtat tekste (asnjë gjuhë e përzier)", () => {
  const a = shtigjet(sq);
  const b = shtigjet(en);
  assert.deepEqual([...a.keys()].filter((k) => !b.has(k)), [], "mungojnë në anglisht");
  assert.deepEqual([...b.keys()].filter((k) => !a.has(k)), [], "mungojnë në shqip");
  for (const [k, l] of a) assert.equal(b.get(k), l, `lloj i ndryshëm te ${k}`);
});

test("asnjë tekst bosh në asnjërën gjuhë", () => {
  for (const [emri, f] of [["sq", sq], ["en", en]] as const) {
    for (const [k, l] of shtigjet(f)) if (l === "string") {
      const v = k.split(".").reduce<unknown>((o, x) => (o as Record<string, unknown>)[x], f);
      assert.ok(String(v).trim().length > 0, `${emri}: ${k} është bosh`);
    }
  }
});

test("çdo kod gabimi i validimit ka përkthim në të dyja gjuhët", () => {
  const forma = (o: Record<string, string>) => ({ get: (k: string) => o[k] ?? null });
  const tani = new Date("2026-12-17T10:00:00Z");
  const kodet = new Set<string>();
  const p = validoProfilin(forma({ emri: "D", telefoni: "x", qyteti: "Paris", gjinia: "X", grupi: "Z", dhurimi_fundit: "2027-01-01" }), tani);
  if (!p.ok) Object.values(p.gabimet).forEach((k) => kodet.add(k));
  const k = validoKerkesen(forma({ grupi: "Z", spitali_id: "x", dozat: "0", afati: "", pershkrimi: "paguaj 50 euro", telefoni_kontaktit: "x" }), tani);
  if (!k.ok) Object.values(k.gabimet).forEach((x) => kodet.add(x));
  for (const f of ["a", "vetemshkronja", "password1", "goranraba7"]) { const g = gabimIFjalekalimit(f, "goranraba@example.com"); if (g) kodet.add(g); }
  assert.ok(kodet.size >= 10);
  for (const kodi of kodet) {
    assert.ok(sq.gabimet[kodi], `sq mungon: ${kodi}`);
    assert.ok(en.gabimet[kodi], `en mungon: ${kodi}`);
  }
});

test("arsyet dhe distinktivat kanë emra në të dyja gjuhët", () => {
  for (const a of ARSYET_E_RAPORTIMIT) { assert.ok(sq.arsyetRaportimit[a]); assert.ok(en.arsyetRaportimit[a]); }
  for (const a of ARSYET_E_REFUZIMIT) { assert.ok(sq.arsyetRefuzimit[a]); assert.ok(en.arsyetRefuzimit[a]); }
  for (const d of DISTINKTIVAT) { assert.ok(sq.profili.statusi.emrat[d.kodi]); assert.ok(en.profili.statusi.emrat[d.kodi]); }
});

test("njoftimet ndërtohen në gjuhën e lexuesit", () => {
  const p = { urgjente: true, grupi: "O-", spitali: "X", dozat: "2", afati: "t" };
  assert.match(sq.njoftim.kerkese_e_re(p).teksti, /^URGJENTE: nevojitet gjak O-/);
  assert.match(en.njoftim.kerkese_e_re(p).teksti, /^URGENT: O- blood needed/);
});
