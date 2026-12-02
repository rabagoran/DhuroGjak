# 🩸 DhuroGjak — Dhuro gjak, shpëto jetë

PWA (Progressive Web App) që lidh pacientët që kanë nevojë urgjente për gjak me dhuruesit vullnetarë që kanë **grup të përputhshëm**, janë **afër** dhe **lejohen të dhurojnë** (90 ditë meshkujt / 120 ditë femrat nga dhurimi i fundit).

> Projekt për lëndën **Programimi për Pajisje Mobile** (AAB, 2026/2027). I ndërtuar javë pas jave sipas planit të lëndës, me të njëjtën strukturë si projekti RideShare: Next.js + Neon + Vercel.

## Si funksionon

1. **Dhuruesi** hyn dhe plotëson profilin: emri, telefoni, qyteti, gjinia, grupi i gjakut, data e dhurimit të fundit, njoftimet.
2. **Kërkuesi** poston: “Urgjent: nevojitet gjak O- në QKUK Prishtinë, 2 doza, deri sot në 18:00” dhe zgjedh spitalin nga lista.
3. **Spitali verifikon:** kërkesa e familjes shkon te stafi i atij spitali, që e konfirmon me telefon. Kërkesa e postuar nga vetë stafi publikohet menjëherë.
4. Vetëm pas verifikimit aplikacioni gjen dhuruesit e përputhshëm (grupi + qyteti/fqinjët + koha) dhe i **njofton** (në aplikacion + push opsional).
5. Dhuruesi shtyp **“Do të shkoj”** → kërkuesi sheh “**1 nga 2 dhurues u gjet ✅**” (live, çdo 5 s).
6. Kërkuesi ose stafi i spitalit **konfirmon dhurimin** → kur mbushen dozat kërkesa bëhet “Përfunduar”; dhuruesi **bllokohet automatikisht** 3–4 muaj.

Ekstra: 🏅 distinktivat (Dhuruesi i parë, Dhurues i rregullt, Hero, Legjendë) · 📍 qendrat e transfuzionit sipas distancës · 📅 kujtuesi “Tani mund të dhuroni përsëri!” · 📊 statistikat “Këtë muaj u ndihmuan X pacientë” · 📴 punon offline (kopja e fundit e çdo faqeje + njoftimi “Jeni offline / Jeni përsëri online”).

**Pa pagesa.** Dhurimi i gjakut është vullnetar dhe falas (OBSH). Aplikacioni refuzon kërkesat që përmendin pagesë.

## Verifikimi nga spitali (mbrojtja nga kërkesat e rreme)

| Roli | Çfarë mund të bëjë |
|---|---|
| `perdorues` | Dhurues dhe kërkues. Kërkesa e tij hyn **“Në verifikim”**: nuk shfaqet publikisht dhe nuk njofton asnjë dhurues. |
| `spital` | Stafi i një spitali konkret. Poston kërkesa të verifikuara menjëherë; te **/spitali** konfirmon ose refuzon kërkesat e familjarëve, shqyrton raportimet dhe konfirmon dhurimet. |
| `admin` | Cakton stafin e spitaleve te **/admin**. |

- Databaza e garanton: asnjë kërkesë `aktive` pa `verifikuar_ne` (`kerkesat_verifikuar_check`).
- Stafi i një spitali **nuk** mund të verifikojë kërkesat e një spitali tjetër (kontrolli është në SQL).
- **Raporto kërkesën:** pas 3 raportimeve kërkesa pezullohet (fshihet nga lista, “Do të shkoj” bllokohet) derisa ta shqyrtojë spitali.

**Administratori i parë** caktohet një herë në Neon SQL Editor, me email-in e llogarisë tënde:

```sql
UPDATE perdoruesit SET roli = 'admin' WHERE email = 'emaili-yt@shembull.com';
```

Pastaj stafin e spitaleve e cakton nga faqja **/admin**. Jepja rolin vetëm pasi ta kesh verifikuar personin me spitalin.

## Dy gjuhë: shqip / English

Ndërruesi **AL / EN** lart në çdo faqe e kalon të gjithë aplikacionin në gjuhën e zgjedhur, pa ringarkim (zgjedhja ruhet në cookie dhe, për përdoruesit e kyçur, në profil).

- Të gjitha tekstet janë në `aplikacioni/src/i18n/sq.ts` dhe `en.ts`; TypeScript dhe testi `tests/gjuha.test.ts` garantojnë që të dy fjalorët kanë saktësisht të njëjtat tekste — asnjë faqe me gjuhë të përzier.
- Serveri kthen **kode** (p.sh. `dozat`, `kontrolloFushat`), që përkthehen në ekran; prandaj edhe një mesazh gabimi i shfaqur ndryshon gjuhë kur ndërrohet gjuha.
- Njoftimet ruhen me parametra (grupi, spitali, afati) dhe shfaqen në gjuhën e lexuesit; njoftimet push dërgohen në gjuhën e marrësit.
- Emrat e spitaleve dhe qyteteve kanë formën angleze (p.sh. *Peja Regional Hospital*, *Prishtina*).

## Teknologjitë

| | |
|---|---|
| Frontend + server | Next.js 16 (App Router), React 19, TypeScript, CSS (dizajn i bardhë me theksime të kuqe, fonti Inter) |
| Databaza | PostgreSQL në **Neon** (`@neondatabase/serverless`) |
| Hyrja | Llogari me email + fjalëkalim (NextAuth Credentials, hash scrypt, sesion JWT) |
| PWA | `manifest.ts`, `public/sw.js`, `public/offline.html` |
| Njoftimet | Tabela `njoftimet` + Web Push (`web-push`, VAPID) |
| Publikimi | **Vercel** (+ Vercel Cron për kujtuesit) |
| Testet / CI | `node --test` (37 teste), ESLint, GitHub Actions |

## Struktura

```
.
├── exit-ticket.md, prd.md          # Java 1
├── java-02.md … java-14.md         # raportet javore
├── skica.svg                       # Java 2 (bëj edhe skica.jpg me dorë)
├── .github/workflows/ci.yml        # Java 14 — CI
└── aplikacioni/                    # projekti Next.js
    ├── schema.sql … schema-java12.sql, schema-verifikimi.sql, schema-plote.sql
    ├── scripts/db-setup.mjs        # npm run db:setup
    ├── public/  (sw.js, offline.html, icons/)
    ├── tests/   (rregullat, gjaku, validimi, verifikimi, llogaria, gjuha)
    └── src/i18n/ (sq.ts, en.ts — fjalorët AL/EN)
    └── src/
        ├── app/         # faqet, server actions, API
        ├── components/  # KartaKerkeses, DoTeShkoj, LiveRifreskim, Qendrat, …
        └── lib/         # gjaku.ts, rregullat.ts, validimi.ts, kerkesat.ts, pergjigjet.ts, njoftimet.ts, …
```

## Nisja lokale

Kërkon **Node.js 24** dhe një databazë **Neon** falas.

```bash
cd aplikacioni
npm install
cp .env.example .env.local      # plotëso vlerat (shih më poshtë)
npm run db:setup                # krijon tabelat në Neon
npm run dev                     # http://localhost:3000
```

**Të dhëna për prezantim:** `npm run db:prezantimi` krijon dhurues, staf spitali, 6 kërkesa aktive, 3 në pritje të verifikimit dhe 2 të përfunduara, dhe e bën administrator llogarinë `ADMIN_EMAIL` (parazgjedhur: rabagoran9@gmail.com). Llogaritë janë në domenin e rezervuar `@dhurogjak.test` dhe nuk kanë fjalëkalim. Afatet llogariten nga momenti i ekzekutimit, prandaj ekzekutoje sërish në mëngjesin e prezantimit. Për t’i hequr: `npm run db:prezantimi:fshi`.

`npm run dev` punon edhe nga rrënja e projektit (`blood donation/`), sepse `package.json` i rrënjës e kalon te `aplikacioni/`.

1. **Neon:** krijo projekt → kopjo connection string te `DATABASE_URL` → ekzekuto `npm run db:setup` (ose `aplikacioni/schema-plote.sql` në SQL Editor). Skema nuk ka të dhëna demo.
2. **Hyrja:** vendos `NEXTAUTH_SECRET` (`npx auth secret` ose `openssl rand -base64 32`) dhe `NEXTAUTH_URL=http://localhost:3000`. Llogaritë krijohen te **/regjistrohu** (email + fjalëkalim); nuk nevojitet GitHub ose Google.
3. **Push (opsional):** `npx web-push generate-vapid-keys` → `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

`.env.local` **nuk** hyn në git. Asnjë sekret nuk është në repository.

> **Antivirus (p.sh. Avast Web Shield) dhe “fetch failed / UNABLE_TO_VERIFY_LEAF_SIGNATURE”:** antivirusi e inspekton HTTPS-in dhe e zëvendëson certifikatën e Neon me të vetën. Prandaj `npm run dev` e nis Next.js me `node --use-system-ca`, që Node të besojë certifikatat e Windows-it. Mos përdor `NODE_TLS_REJECT_UNAUTHORIZED=0`, sepse e çaktivizon sigurinë TLS.

## Komandat

```bash
npm test         # 37 teste automatike
npm run lint     # ESLint
npm run build    # build production
```

## Publikimi në Vercel

1. Bëj push repository-n në GitHub.
2. vercel.com → **Add New → Project** → zgjidh repository-n → **Root Directory: `aplikacioni`**.
3. **Storage → Neon** (ose vendos `DATABASE_URL` vetë) dhe ekzekuto `schema-plote.sql`.
4. **Settings → Environment Variables:** `DATABASE_URL`, `NEXTAUTH_SECRET` (një varg i ri, jo ai lokal), `NEXTAUTH_URL=https://<projekti>.vercel.app`, (opsionale) VAPID dhe `CRON_SECRET`.
5. **Deploy.** Çdo push në `main` publikohet automatikisht (CD).

## Siguria dhe privatësia

- Grupi i gjakut dhe telefoni nuk shfaqen publikisht; telefoni zbulohet vetëm pas pranimit.
- Serveri kontrollon hyrjen, pronësinë, rolin dhe spitalin në çdo shkrim (edhe në SQL).
- Kërkesat njoftojnë dhuruesit vetëm pas verifikimit nga spitali; kërkesat e raportuara pezullohen.
- Bllokim transaksioni kundër mbirezervimit; `UNIQUE` kundër dyfishimeve; kufizim 3 kërkesa aktive / 5 në 24 orë.
- CSP, X-Frame-Options, Permissions-Policy, HSTS.
- **Fjalëkalimet:** ruhen vetëm si hash `scrypt` me salt; krahasim në kohë konstante; rregulla (8+ karaktere, shkronjë + numër, jo fjalëkalime të zakonshme, jo email-i).
- **Kundër provimit të fjalëkalimeve:** 5 tentativa të gabuara për email ose 20 për IP në 15 min → bllokim i përkohshëm; maks. 5 regjistrime/orë nga një IP.
- **Sesionet:** cookie `httpOnly` (JWT i nënshkruar). Ndryshimi i fjalëkalimit i nxjerr të gjitha pajisjet e tjera (`versioni_sesionit`).
- **Offline:** kopjet e faqeve ruhen vetëm në pajisjen e përdoruesit dhe fshihen kur del nga llogaria.
- Vendndodhja llogaritet në telefon dhe nuk dërgohet në server.

## Kufizimet e njohura

- Koordinatat e qendrave janë të përafërta — duhen verifikuar para përdorimit real.
- Llogaritë e stafit të spitaleve i cakton administratori me dorë; për përdorim real duhet marrëveshje zyrtare me çdo spital.
- Push në iPhone punon vetëm kur aplikacioni është shtuar në ekranin kryesor (iOS 16.4+).
- Polling-u (5 s) është i thjeshtë; për shumë përdorues njëkohësisht SSE/WebSocket do të ishte më efikas.

## Ndihma nga AI

Kodi dhe dokumentet u ndërtuan me ndihmën e Claude (Anthropic). Çdo raport javor ka seksionin “Ndihma nga AI”. Provat në telefon dhe me llogari reale i kryen studenti; rezultatet që ende nuk janë provuar janë shënuar “_(plotëso)_”.
