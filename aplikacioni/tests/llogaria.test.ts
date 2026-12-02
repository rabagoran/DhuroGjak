import { test } from "node:test";
import assert from "node:assert/strict";
import { hashFjalekalimin, verifikoFjalekalimin } from "../src/lib/fjalekalimi.ts";
import { emailValid, gabimIFjalekalimit, normalizoEmailin, forcaEFjalekalimit } from "../src/lib/llogaria.ts";

test("fjalëkalimi ruhet si hash scrypt me salt dhe verifikohet saktë", async () => {
  const h1 = await hashFjalekalimin("Dhurues2026!");
  const h2 = await hashFjalekalimin("Dhurues2026!");
  assert.match(h1, /^scrypt\$16384\$8\$1\$/);
  assert.ok(!h1.includes("Dhurues2026"), "fjalëkalimi nuk ruhet si tekst");
  assert.notEqual(h1, h2, "salt i ndryshëm për çdo hash");
  assert.ok(await verifikoFjalekalimin("Dhurues2026!", h1));
  assert.ok(!(await verifikoFjalekalimin("dhurues2026!", h1)), "dallon shkronjat e mëdha");
  assert.ok(!(await verifikoFjalekalimin("Dhurues2026!", null)), "përdorues që s'ekziston");
  assert.ok(!(await verifikoFjalekalimin("x", "jo-hash")));
});

test("email-i normalizohet dhe validohet", () => {
  assert.equal(normalizoEmailin("  Ana.K@Gmail.COM "), "ana.k@gmail.com");
  assert.ok(emailValid("ana@example.com"));
  assert.ok(!emailValid("ana@"));
  assert.ok(!emailValid("ana example.com"));
  assert.ok(!emailValid("ana@localhost"));
});

test("rregullat e fjalëkalimit", () => {
  assert.ok(gabimIFjalekalimit("Ab1"), "shumë i shkurtër");
  assert.ok(gabimIFjalekalimit("vetemshkronja"), "pa numër");
  assert.ok(gabimIFjalekalimit("12345678901"), "pa shkronjë");
  assert.ok(gabimIFjalekalimit("password1"), "i zakonshëm");
  assert.ok(gabimIFjalekalimit("goranraba7", "goranraba@example.com"), "përmban email-in");
  assert.equal(gabimIFjalekalimit("Gjaku-Shpeton-7", "ana@example.com"), null);
  assert.ok(gabimIFjalekalimit("a1" + "x".repeat(130)), "më shumë se 128");
});

test("treguesi i forcës rritet me gjatësinë dhe llojshmërinë", () => {
  assert.ok(forcaEFjalekalimit("abc") < forcaEFjalekalimit("Gjaku-Shpeton-7"));
  assert.equal(forcaEFjalekalimit("Gjaku-Shpeton-7"), 4);
});
