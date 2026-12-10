# Beslut B-planen — konton, dagliga tävlingar, realtidsbord

> **Status: BESLUTAD MASTERPLAN (ägarbeslut 2026-08-08).** Ägaren sade "kör" på
> planeringen av Beslut B: drömmen är att sätta sig vid ett bord och spela
> bridge över internet (bordet fyllt med valfri mix av människor och bottar)
> samt en daglig tävling. Det här dokumentet är HELA planen — etapperna,
> besluten som redan är tagna, beslutsgrindarna som återstår, och de ärliga
> gränserna. Bakgrunden och teknikunderlaget: `docs/framtid-multiplayer-plattform.md`
> (2026-07-04) och `docs/konkurrensplan.md` (Fas 0–6, 2026-07-29).
>
> **Levande dokument:** varje etapp uppdaterar sin rubrik när den är klar, och
> planen får revideras vid varje beslutsgrind. Byggstart per etapp kräver alltid
> ägarens "kör" — precis som förr.

## Besluten som togs 2026-08-08 (via frågor till ägaren)

1. **Databas: Supabase — BEKRÄFTAT.** Ägarens förbehåll var "funkar den världen
   över" — ja: databasen bor i EU-region men nås från hela världen, och för
   turordningsspel som bridge spelar avståndet ingen märkbar roll. Firebase-
   alternativet är därmed avfört (framtidsdokets öppna fråga är stängd).
2. **Tävlingen: EN daglig tävling på 12 givar** till att börja med — enklare än
   både ägarens ursprungsidé (fyra tävlingar 8/12/16/24) och Claudes nästlade
   motförslag. Schemat byggs så att fler längder kan läggas till senare utan
   ombyggnad; formatfrågan tas upp igen vid etapp 2-grinden.
3. **Inloggning: klassiska lösenord** (ägarval; Claudes lösenordsfria förslag
   avböjt). Supabase sköter lösenordshanteringen — vi ser aldrig lösenord i
   klartext. Valet medför att vi OCKSÅ bygger: e-postverifiering, "glömt
   lösenord"-flödet, minst 8 tecken. **OBS (fynd 2026-08-10):** läckta-lösenord-
   skyddet (HaveIBeenPwned) är en **Pro-funktion** i Supabase och går INTE att
   slå på på gratisplanen. Det är därför **uppskjutet till Pro-uppgraderingen**
   (samma grind som borden/gratistaket) — tills dess skyddar vi med 8 tecken +
   obligatorisk e-postbekräftelse.
4. **Byggordning: tävlingarna först, borden sen** — bekräftar konkurrensplanens
   ordning (Fas 2 konton → Fas 3 tävlingen → Fas 6 borden).

## Detaljerna ägaren bad Claude hitta (säkerhet, användare, GDPR)

- **Dagens frö är publikt.** `daily.ts` använder datumet (ÅÅÅÅMMDD) som frö —
  vem som helst med appens kod kan räkna fram given i förväg. Det duger för
  Wordle-delningen men är värdelöst som tävlingsintegritet. Tävlingsgivar måste
  genereras med hemligt serverfrö och lagras på servern.
- **Boten slumpar utan frö.** `monte-carlo.ts` (och `contract-target.ts`)
  anropar `Math.random()` direkt — utan injicerad, fröad slumpkälla kan servern
  aldrig verifiera ett inskickat resultat genom att spela om det. Lagas i
  etapp 0.
- **Ärlig fuskgräns, i två nivåer.** Så länge bottarna körs i webbläsaren HAR
  klienten alla fyra händerna — en beslutsam fuskare kan kika i utvecklar-
  verktygen. **Nivå 1 (lanseringen):** servern spelar om varje inskickat
  resultat och garanterar att det inte är påhittat och att bottarna inte
  manipulerats — men kan inte hindra kikande. Rätt avvägning för ett litet,
  vänskapligt fält; sägs öppet. **Nivå 2 (härdningen, eget ägarbeslut):** dolda
  händer + botdrag flyttas till servern — klienten ser aldrig ospelade dolda
  kort. Samma serverfunktion som realtidsborden ändå behöver.
- **Ingen cookiebanner behövs** — bättre än att bygga en: vi använder ENDAST
  nödvändig inloggningslagring och ingen tredjeparts-analytics. Läggs analytics
  till senare väljs ett cookielöst verktyg så bannerfriheten består.
- **GDPR görs rätt från början:** EU-region på databasen (helst Stockholm,
  annars Frankfurt), personuppgiftsbiträdesavtal (DPA) med Supabase godkänns i
  deras dashboard, integritetspolicy + användarvillkor på enkel svenska FÖRE
  första registreringen, 13-årsgräns som kryssruta (ingen födelsedag samlas in
  — dataminimering), självbetjänad kontoradering och dataexport, och kunskap om
  72-timmars anmälningsplikt till IMY vid dataintrång. Vi samlar bara: e-post,
  visningsnamn, 13+-kryss, spelresultat — och sedan språkplanen etapp 6 (2026-12-10)
  valt språk (sv/en, i kontots user_metadata). Inget annat.
- **Mejlutskicken kräver egen tjänst.** Supabase inbyggda mejl är strypt till en
  handfull per timme — oanvändbart även för test. Resend (gratis upp till 100
  mejl/dag) kopplas som egen SMTP från dag ett, med SPF/DKIM på rebidz.com.
- **Tidszonen måste spikas.** Dagens frö räknas i klientens lokala tid — servern
  och klienten måste enas om **Europe/Stockholm** innan tävlingar finns
  (etapp 0).

## Arkitekturen (låsningar)

- **Supabase** (EU-region): inloggning (Auth), databas (Postgres med RLS —
  radskydd där ingen kommer åt något som inte uttryckligen öppnats) och
  Realtime (borden i etapp 4).
- **Vercel Functions** (mappen `api/` i samma repo, Node): ALL serverkod som
  kör motorn. Motorn är ren TypeScript utan webbläsarberoenden och importeras
  direkt (`decideCall` ur `auction-live.ts`, omspelning via `resume.ts`,
  `botCardSmart` ur `play-bot.ts`, poängen ur `scoring.ts`). Samma repo = samma
  CI-grind = faciten testar exakt det som körs i produktion. Supabase Edge
  Functions används INTE för motorkod (annan körmiljö, dubblerad motor).
- **Utbytbart backend-lager:** klienten pratar aldrig databas direkt — bara
  `src/lib/backend/` (eget tunt gränssnitt) → API-anrop + supabase-js för
  inloggning/realtid. Skyddet mot inlåsning per ägarens stående princip.
- **Service-nyckeln** (servern's fullmakt mot databasen) bor ENDAST i Vercels
  miljövariabler, aldrig i klientkoden. Skrivningar till resultat och
  bordhändelser sker bara via serverfunktioner.
- **Kostnad:** gratis tills riktig trafik. Uppgraderingar är alltid ägarbeslut:
  Supabase Pro (25 USD/mån) när borden går live eller databasen närmar sig
  gratistaket; Vercel Pro (20 USD/mån) den dag donationsknappen kommer (gratis-
  planen är icke-kommersiell). Kvarstående hårda avgifter (Fas 4 mobilappar):
  Apple 99 USD/år, Google 25 USD engångs.

## Beslutsgrindarna — ägarbeslut längs vägen

**Stående regel: planen är levande.** Vid VARJE etappslut stannar Claude, visar
vad som byggts, listar nästa etapps öppna beslut och frågar — och planen
revideras om verkligheten säger något nytt. Finns det mer än en rimlig väg i
ett delbeslut ska Claude fråga, inte välja själv. Identifierade grindar:

- **Grind 0→1 (backendstarten):** uttryckligt "kör" innan Supabase-projektet
  skapas — första externa tjänstekontot, här börjar GDPR-ansvaret på riktigt.
  **PASSERAD 2026-08-10** (ägaren: "Grind 0→1"); etapp 1-besluten tagna, se nedan.
- **Etapp 1 (konton) — BESLUTAT 2026-08-10:**
  · **Google-inloggning:** NEJ nu — bara e-post + lösenord. Google kan läggas
    till senare utan ombyggnad om användarna vill ha det.
  · **Radering av konto:** RADERA ALLT (enklast, mest GDPR-ärligt — rätten att
    bli glömd uppfylls helt). Anonymisering kan omprövas senare om topplistornas
    integritet växer i betydelse.
  · **Visningsnamn:** unikt (databasgaranterat via unik, skiftlägesokänslig
    regel — "Anna"="anna"), **4–10 tecken**, teckenregler (bokstäver/siffror/`_`/`-`,
    inga osynliga tecken) + blocklista (svordomar/slurs + reserverade ord som
    `admin`/`rebidz`) vid registrering. **LÅST för användaren** (inget
    självbetjänat byte), men **ägaröverstyrning krävs**: en knapp bara ägaren
    kommer åt för att byta/spärra ett enskilt namn i efterhand (annars sitter ett
    fult namn som slinker förbi kvar för evigt). Anmäl-knapp läggs till senare.
- **Etapp 2 (tävlingen):** Ska gratis "Dagens giv" (Wordle-delningen) leva kvar
  parallellt med tävlingen eller bakas in i den? · Syns provisorisk topplista
  under dagen eller först efter midnatt? · Får man pausa mitt i de 12 givarna
  och fortsätta senare samma dag? · När läggs fler tävlingslängder till — och
  som separata serier eller nästlade?
- **Etapp 3 (härdningen):** När aktiveras Nivå 2 (dolda händer + botdrag på
  servern)? Triggern är tillväxt, priser/rating eller upptäckt fusk — ägaren
  avgör när det är värt latensen och kostnaden.
- **Etapp 4 (borden):** Öppet bord utan konto (anonym gäst) — ja/nej? · Vilka
  chattfraser? · Betänketid/klockor vid bordet? · Får åskådare (kibitzers)
  titta? · Bot-svårighetsgrad valbar per bord?
- **Alltid ägarbeslut:** varje uppgradering till betalplan · donationsknappen ·
  ordningen Fas 4 (mobilappar) / Fas 5 (engelska) relativt borden — väljs efter
  etapp 2 när vi ser var behovet är störst.

## Etapperna (varje etapp testdriven med eget facit, som alltid)

### Etapp 0 — förberedelser UTAN backend (appen förblir statisk, deploybar som vanligt)

1. **Slumpinjektion:** en valfri slumpkälla (`rng`) träs genom `botCardSmart` →
   Monte-Carlo-vägen i `monte-carlo.ts` (och `contract-target.ts`), med
   `Math.random` som standard = noll beteendeändring i appen. Facit: samma frö
   ⇒ exakt samma kort två gånger.
2. **Tidszonen:** `daily.ts` räknar frö/dagnummer i Europe/Stockholm oavsett var
   spelaren befinner sig (varsamhet med streak-kanten runt midnatt; facit i
   `daily.test.ts` uppdateras).
3. **Backend-lagret:** `src/lib/backend/` — gränssnitt + localStorage-
   implementation som omsluter dagens lagring (`storage.ts`-nycklarna). UI:t
   pratar bara med lagret; när servern kommer byts implementationen, inte
   sidorna.
4. **PWA-vakten:** service workern får aldrig svälja `/api/*`-anrop
   (`vite.config.ts`); låses i `deploy-config.test.ts` INNAN någon serverfunktion
   finns.
5. **`api/`-skelettet:** en trivial hälso-endpoint som bevisar att motorn
   importeras på servern. CI-grinden (`ci-deploy.yml`) paketerar `api/`
   automatiskt via Vercels bygge — ingen workflowändring; kontrollera att
   `api/` täcks av `tsc`.

### Etapp 1 — konton (= konkurrensplanens Fas 2) — KLAR & LIVE-VERIFIERAD 2026-08-10

🚪 *Grind 0→1 PASSERAD 2026-08-10. Delbesluten tagna: ingen Google-login nu ·
radera allt vid kontoradering · visningsnamn 4–10 tecken, låst, med
ägaröverstyrning + blocklista (se "Beslutsgrindarna" ovan för full spec).*

**SKARPT LIVE-PROV PASSERAT (2026-08-10) på rebidz.com:** hela kedjan bevisad i
skarp drift — registrering (visningsnamn "Green" + validering) → bekräftelsemejl
(same-device PKCE, Resend levererade) → inloggning → GDPR-export (exakt rätt data,
inget extra) → kontoradering ("radera allt": kontot borta ur databasen, efterföljande
inloggning misslyckas) → glömt-lösenord hela vägen (ny länk → nytt lösenord →
inloggning med det nya). Alla fem godkända. **KVAR (städning):** de två gamla
testkontona `rebidz.bridge+smoke@gmail.com` / `+test2@gmail.com` raderas i Supabase
→ Authentication → Users. **NÄSTA = etapp 2-grinden** (delbesluten nedan tas med ägaren).

**Byggt & verifierat 2026-08-10 (inget committat/deployat än):** Supabase-projekt
i EU-Stockholm (ref `fpvuvlmnddgphprmyqmb`), DPA gäller automatiskt. Auth-konfig:
8 tecken, e-postbekräftelse på, Site URL + redirect-URL:er satta. `.env` med
publika värden (anon-JWT — `sb_publishable`-nyckeln avvisades av gatewayen på det
färska projektet). Klientkod i `src/lib/backend/` (supabase.ts PKCE/detect-off,
auth.ts, display-name.ts + facit), AuthProvider-context, sidor (registrera,
logga-in, glömt/nytt lösenord, auth/callback, konto) + GDPR-sidor
(integritet/villkor), inloggning i topbaren. SQL i `supabase/migrations/`:
`0001` (profiles + RLS "läs egen" + trigger handle_new_user), `0002` (grant select
till authenticated). **Smoke-test PASSERAT:** registrering via appen skapade
profilrad via triggern — hela kedjan registrering→trigger→tabell→RLS bevisad.
Testsviten grön (`npm test`). **Kvar i etappen:** städa testkontot · Resend (SPF/DKIM på
rebidz.com) · kontohantering radera/exportera (radering kräver service_role i en
serverfunktion → service-nyckeln in i Vercel redan här) · localStorage-import ·
deploy + skarpt mejlprov. **Öppen fråga (fynd):** för mejllänkar som öppnas på
annan enhet krävs token_hash-mallar i Supabase (verifyEmailOtp finns redan i
koden) — sätts när Resend + mejlmallarna konfigureras.

- Supabase-projekt i EU; DPA godkänns. Resend som egen SMTP (SPF/DKIM på
  rebidz.com).
- E-post + lösenord: verifiering krävs, minst 8 tecken, "glömt lösenord"-flöde.
  Läckta-lösenord-skydd är Pro-only → uppskjutet till Pro-uppgraderingen (se
  besluten ovan, fynd 2026-08-10). OBS HashRouter: en explicit `/#/auth/callback`-
  rutt behövs och återställningslänken testas särskilt i iOS-PWA:n (länkar ur
  mejl öppnas i webbläsaren, inte i den installerade appen). Apple-inloggning
  först i Fas 4 (Apples krav gäller först när iOS-appen finns).
- `profiles`-tabell: unikt visningsnamn **4–10 tecken** (skiftlägesokänslig unik
  regel; mejladressen visas aldrig för andra), teckenregler + blocklista, **låst**
  för användaren men med **ägaröverstyrning** (byt/spärra namn), 13+-kryssruta
  vid registrering.
- GDPR-sidorna `/#/integritet` + `/#/villkor` (enkel svenska) FÖRE första
  registreringen. Självbetjäning: radera konto och exportera min data (JSON).
- Engångsimport av localStorage-historiken (dagens giv-loggen + spelhistoriken)
  till kontot, flaggad `imported` — deltar aldrig i topplistor (går inte att
  verifiera i efterhand).
- Facit: RLS-tester (en andra inloggad klient kan inte läsa/skriva andras
  rader) + auth-flödestester; mobilflödena testas manuellt på riktig telefon.

### Etapp 2 — dagliga tävlingen, 12 givar (= konkurrensplanens Fas 3) — KLAR & LIVE-VERIFIERAD 2026-08-11/12

🚪 *Grindbesluten TAGNA 2026-08-10 (ägaren):*
- **Gratis "Dagens giv" (Wordle-delningen):** tas bort/**döljs** — tävlingen
  ersätter den. Claude-val: **dölj** (avlänka i menyn, behåll `daily.ts` +
  delnings-koden) framför hård radering — återvändbart, kan återanvändas för en
  ev. gratisvariant senare. Ägaren kan ändra till hård radering.
- **Provisorisk topplista:** JA — syns live under dagen (uppdateras löpande;
  slutlig efter midnatt + valideringssvep).
- **Paus mitt i de 12 givarna:** JA — får pausa och fortsätta senare samma dag.
- **Fler tävlingslängder:** SENARE — schemat byggs med storlek som kolumn så
  8/16/24 kan läggas till utan ombyggnad; separata serier vs nästlade avgörs då.
  **Svar 2026-09-26 (Dagens IMP):** separata serier — `daily_sets.form`
  (`'mp' | 'imp'`) med unik `(comp_date, form)`; allt annat hänger på
  `set_id`. Hela bygget: `docs/imp-tavling-plan.md`.

**2a — givar + inskick:**
- **Förarbete (fynd från etapp 0) — KLART & LIVE-VERIFIERAT 2026-08-10.** api-
  funktioner som kör motorn buntas nu med **esbuild** (`scripts/build-api.mjs`):
  källor i `api-src/*.ts` → självständiga `api/*.js` utan kvarvarande relativa
  importer. `npm run build` kör buntningen före vite (så Vercel återskapar
  filerna; de gitignoras). Facit: `api-src/build-bundling.test.ts` kör det riktiga
  byggsteget och kontrollerar att `api/dagens-tavling.js` + `api/generera-dagens-
  givar.js` importerar rent under Node utan kvarvarande relativa importer.
  (En tillfällig motorprov-endpoint bevisade först buntningen live på
  `https://rebidz.com/api/motorprov`; den togs bort när hämtningsvägen fanns.)
  Kvar att bunta in när de behövs: `decideCall`/`rebuildPlay`/`botCardSmart`/`scoring`.
- **Nattkedjan härdad 2026-10-13 (ägarbeslut: "mer stabilt och pålitligt").**
  Natten till 2026-10-13 kom ingen tävling: cronens egen `rest()` gjorde ETT
  databasanrop och kastade på första 5xx, Vercel-cronen körs en gång per dygn
  utan omförsök, och Vercel sparar körloggen bara en kort stund (orsaken gick
  inte att läsa i efterhand). Tre lager nu: (1) skrivningen bor i den delade
  `api-src/_lib/sakerstall-tavling.ts` med omförsök (`restGet`/`restPost`,
  `forsok` + `pausMs`), och `vercel.json` ger funktionen `maxDuration: 60`;
  (2) **självläkning**: nattbottarna anropar samma funktion innan de spelar —
  finns tävlingen är det två verkningslösa skrivningar, saknas den skapas set +
  givar ur samma frö (identiska givar) och körningen får en gul `::warning`;
  (3) **reservkörning** av botspelet 02:30 UTC (idempotent — kostar en minut när
  allt är inne). Facit: `api-src/_lib/sakerstall-tavling.test.ts`,
  `api-src/generera-dagens-givar.test.ts`, lås i `src/deploy-config.test.ts` +
  `src/workflow-vakt.test.ts`. Manuell räddning av en dag (båda idempotenta):
  `MSYS_NO_PATHCONV=1 npx vercel crons run /api/generera-dagens-givar --scope rebidz --project learn-bridge`
  och `gh workflow run tavling-botspelare.yml`.
  **Lager 4 — väckningen (2026-12-02, natten då bottarna inte spelade):**
  GitHubs schema kom 4–6 h sent i november, 12–17 h sent 1 december och inte
  alls natten till 2 december. Nu startar Vercel-cronen botspelet direkt via
  `workflow_dispatch` när givarna finns (`api-src/_lib/starta-botspel.ts`,
  svaret bär `botspel: { startad }`), med nyckeln `GITHUB_BOTSPEL_TOKEN` i
  Vercel (finkornig, ENBART Actions: läs och skriv på Learn-Bridge — egen
  nyckel, rapportnyckeln förblir enbart Issues). Schemat är reserven: fyra
  tider på udda minuter. Facit: `api-src/_lib/starta-botspel.test.ts`,
  `api-src/generera-dagens-givar.test.ts`, `src/workflow-vakt.test.ts`.
- **Giv-genereringen — KLAR & LIVE-VERIFIERAD 2026-08-10.** Ett schemalagt
  serverjobb (`api-src/generera-dagens-givar.ts`, Vercel-cron `5 23 * * *` UTC =
  strax efter midnatt svensk tid året runt, även DST) genererar dagens 12 givar
  med hemligt serverfrö (HMAC-SHA256 av `datum:bricka` med `DAILY_SEED_SECRET` →
  `dealFromSeed`, ren motorfunktion) och lagrar händerna i `daily_deals`.
  Idempotent (upsert `on_conflict=comp_date` / ignore-duplicates
  `on_conflict=set_id,board`). Skyddad av `CRON_SECRET`; skriver via Supabase
  REST med service-nyckeln (miljövariabler i Vercel: `SUPABASE_URL`,
  `SUPABASE_SERVICE_ROLE_KEY`, `DAILY_SEED_SECRET`, `CRON_SECRET`). Migration
  `0004` (tabeller + RLS utan policys + service_role-GRANT). Live-prov: 200 med
  12 givar, omkörning 200 (idempotent), 401 utan bevis. Facit: `dealFromSeed` +
  `seedForBoard`/`genereraGivar`. Gratis "Dagens giv" berörs inte (döljs senare
  per grindbeslutet). **KVAR i 2a:** inskick + validering (nedan).
- **Klientfasen Led 1 — KLAR (2026-08-11, ej live-verifierad än).** Hämtningsväg
  `/api/dagens-tavling` (`api-src/dagens-tavling.ts`) levererar nu även ett
  `playSeed` per giv (`playSeedForBoard`, HMAC `datum:bricka:play`) så bottarna
  spelar deterministiskt för valideringen. Backend-hämtaren `fetchDagensTavling()`
  (`src/lib/backend/tavling.ts`) översätter serversvaret → `Deal[]`. Spelfabriken
  `gameFromDeal()` bygger en `Game` ur en serverlevererad giv; `playSeed` trådas
  `Play`→`PlayTable`→`usePlayTable` (bot-vägen fanns sedan `b84835c`). Ny sida
  `src/pages/DagensTavling.tsx` (rutt `#/spela-kort/tavling`): **konto krävs**
  (utloggad → logga-in-ruta), **linjärt upplägg giv 1→12** med progress + paus
  (framsteg lokalt i backend-lagret, `tavling-framsteg`). Startsidans flaggskepp
  pekar om till tävlingen; fria "Dagens giv" avlänkad (koden kvar). Facit:
  `playSeedForBoard`, `tavling.ts`-översättningen, `tavling-smoke.test.tsx`
  (tävlingsläget i spelskärmen inkl. `onKlar`), `DagensTavling.test.tsx` (grind +
  hämtning + framsteg).
- **Inskick + validering (Led 2) — BYGGT & TESTAT (2026-08-11).** Klienten skickar
  in en spelad giv (bricka + auktion + spelade kort + spelförarstick) med sin
  inloggnings-token → `/api/skicka-in` (`api-src/skicka-in.ts`). **Validering körs
  INLINE vid inskicket** (inte async kö): gratis-Vercel har inga täta bakgrundsjobb
  (cron bara en gång/dygn), så en kö går inte — och inline ger direkt svar. **Nivå
  "snabb" (ägarbeslut 2026-08-11):** `validera()` (`api-src/_lib/validera.ts`)
  regenererar given ur fröet och kontrollerar det billiga + deterministiska som
  fångar påhittade resultat: rätt giv, laglig auktion, varje BOT-bud = motorns bud,
  varje kort lagligt (motorns `playCard`), stickantalet ryms i spelet, och POÄNGEN
  räknas alltid om på servern. Den tunga bot-KORT-granskningen (Monte-Carlo) skjuts
  till etapp 3-härdningen (då byggs dolda händer på servern ändå). Skriver
  `daily_results` med service-nyckeln efter validering (migration `0005`, RLS "läs
  egen"); ett inskick per giv, det första står (409 vid ominskick). Klient:
  `submitTavlingGiv()` i bakgrunden när en giv är klar, brickan märks med utfallet.
  Facit: `validera.test.ts` (ärligt inskick godkänns; bytt giv / manipulerat
  bot-bud / påhittat stickantal / olagligt kort avvisas).
  **Tänkande bottar (ägarbeslut 2026-09-24):** ett botbud godtas också där boten
  TÄNKER (tabellen saknar regel + `vardAttTanka`) om budet är ett systemfiltret
  tillåter (`botbudGodtas`); nattgranskningen räknar om det tänkta budet exakt
  (`budAvvikelser` + DD, versionsmedvetet) → avvikelse = 'granskning'. Lagret är
  deterministiskt (`resoneraBot`: bestämt antal händer, frö ur egen hand + auktion),
  så telefon, server och natt får samma bud. Genrep: `tavling-genrep.probe.test.ts`.

**2b — poäng + topplista — BYGGT & TESTAT (2026-08-11):**
- Matchpoäng per giv (`src/lib/engine/matchpoints.ts`, ren funktion +
  `matchpoints.test.ts`): N/S-poängen (`nsScore`) jämförs mot alla andra på given
  (bättre = 1, lika = 0,5), toppen = antal spelare − 1, i procent.
  Tävlingsresultatet = snittet över de poängsatta givarna (sedan Påbyggnad 3,
  2026-09-13: under dagen ett TILLSVIDARE-snitt där varje ännu opoängsatt giv
  räknas som 40 %). Minst **två spelare per
  giv** krävs, annars "väntar på fler". `/api/topplista` (`api-src/topplista.ts`)
  aggregerar dagens godkända inskick server-side (service-nyckeln) + hämtar
  visningsnamn; `fetchTopplista()` + `TopplistaVy` på `DagensTavling`-sidan.
- **Materialiserad `daily_standings`-vy behövs INTE** — topplistan räknas i den
  testade TS-funktionen i endpointen (matchpoänglogiken bor inte i SQL).
- **Facit-gate via RLS SKJUTS UPP:** under Nivå 1 har klienten redan alla händer
  (hämtas i förväg), så en RLS-spärr på att se en givs facit före inskick är
  verkningslös — den hör ihop med Nivå 2 (dolda händer, etapp 3-härdningen).
- Ställningen provisorisk under dagen, slutlig efter midnatt + valideringssvep.
- Schemat byggs för framtida längder (tävlingsserie med storlek som kolumn) så
  8/16/24 kan läggas till utan ombyggnad.

### Etapp 3 — härdning + drift — BYGGD 2026-08-18

🚪 *Grindbesluten TAGNA 2026-08-18 (ägaren): **Nivå 2 i tävlingen VÄNTAR**
(triggern tillväxt/priser/fusk är inte nådd; bordens serverbot står redo den
dag den behövs) · djupa botkortsgranskningen körs **nattligt i Actions**
(`tavling-granskning.yml` + `tavlingsgranskning.probe.test.ts` — botbesluten
är deterministiska ur playSeed, så jämförelsen är exakt; avvikare flyttas till
status 'granskning') · granskningsverktyget är **rapporten i nattvakten**
(artefakt), inget eget UI.*

> **Versionsmedveten sedan 2026-09-20.** "Exakt" gäller per MOTORVERSION: ett
> inskick som avviker mot dagens motor prövas om mot de versioner som varit live
> — inskickets **motorstämpel** först (`payload.motor` = byggets commit-SHA,
> satt av klienten i spelögonblicket och av botjobbet), sedan de senaste
> motorversionerna på main — var och en i ett eget git-arbetsträd
> (`tavlingsomprov.probe.test.ts`). Bara om INGEN version lade korten flyttas
> inskicket; ett havererat omprov ger "ej jämförbart", aldrig en flytt. En stämpel
> som inte är en commit på main ignoreras (ingen genväg förbi granskningen).
> Domslogik + facit: `tavlingsgranskning.ts` + `tavlingsgranskning.test.ts`. Manuell körning av
> workflowen kan ange datum + "ompröva flyttade" (återställer felflyttade inskick
> och skriver om den dagens ställning). Bakgrund: `docs/historik.md` 2026-09-20.

- Byggt: rate limits på tävlingens endpoints (`skicka-in`, `topplista`,
  `giv-resultat`, `dagens-logg` — bordens `api_kvot`/`kvot_okning` återanvänds;
  inloggningen skyddas av Supabases egna limits) · Dagens giv-loggen
  (kalenderarkivet + 🔥-sviten) speglad på kontot (migration `0009`, endpoint
  `dagens-logg.ts`, klientsynk `dagens-logg.ts` i backend-lagret — "första
  resultatet står" på båda sidor) · nattliga djupgranskningen enligt ovan.
- Ägarsteg vid deploy: kör migration `0009` + lägg GitHub-secrets
  `SUPABASE_URL` och `SUPABASE_SERVICE_ROLE_KEY` (nattgranskningen).

### Etapp 4 — realtidsborden (= konkurrensplanens Fas 6, drömmen) — BYGGD & LIVE 2026-08-17/18

🚪 *Grindbesluten TAGNA i planeringssessionen 2026-08-17: konto krävs alltid
(anonym gäst AVFÖRD) · inga chattfraser/klockor/kibitzers i v1 · totalpoäng NS
mot ÖV (DD-jämförelse = senare) · max ett bord per ägare + globalt mjukt tak.
Hela detaljplanen, arkitekturen och delleveranserna 4A–4D: **`docs/bord-plan.md`**.*

- **Bord med valfri mix människor/bottar.** Servern är domaren: varje bud/kort
  går till en serverfunktion som validerar mot bordets händelselogg
  (append-only med sekvensnummer) innan det bokförs. Klienten får aldrig avgöra
  något själv.
- **Synk** via Supabase Realtime på händelseloggen — ordningen är garanterad
  och en spelare som tappar nätet hämtar ikapp från sitt senaste sekvensnummer.
  Närvaro (presence) visar vem som sitter vid bordet.
- **Dold information på riktigt:** egen hand hämtas per stol; träkarlen
  avslöjas som händelse efter utspelet. Klienten ser ALDRIG ospelade dolda kort
  — Nivå 2-fusksäkerheten kommer på köpet, och samma serverbot-funktion
  eftermonteras i dagliga tävlingen.
- **Frånkoppling:** kort frist (~45 s) → stolen tas över av en bot → människan
  kan ta tillbaka den vid nästa stickgräns. Ärlighet om serverless: ingen
  långlivad process finns som "väntar" — en idempotent framdrivnings-funktion
  som de sittande klienternas hjärtslag anropar spelar väntande botdrag.
- **"Öppet bord"** (två kompisar + två bottar utan konton): rekommendationen är
  Supabase **anonym inloggning** — gästen får en riktig identitet i radskyddet
  (stolen kan återtas efter en omladdning) utan registrering, och kan uppgradera
  till konto senare. Konto krävs bara för att STARTA bord och för tävlingen.
  Slutgiltigt ja/nej vid etapp 4-grinden.
- **Chatt:** endast förvalda fraser ("Bra spelat!") — ingen fritext = inget
  modereringsansvar.

### Påbyggnad — bot-deltagaren i dagliga tävlingen (ägarbeslut 2026-08-31)

**Varför:** med 1–3 mänskliga spelare är matchpoängen ofta meningslös (ensam på
en giv = ingen jämförelse, "väntar på fler"). Boten **rebidz-bot** spelar dagens
12 givar varje natt → minst två resultat per giv, MP% betyder något varje dag,
och man har alltid någon att mäta sig mot.

**Hur det hänger ihop (allt återanvänt):**
- `src/lib/engine/botspelare.ts` — spelar EN giv med bot-hjärnan även på Syds
  plats: `botAuction` (auktionen) + `botCardSmart` med per-besluts-frön ur
  `playSeedForBoard` — **exakt samma frön som bottarna vid människans bord**,
  så nattgranskningen godkänner botens rader av sig själv. Facit:
  `botspelare.test.ts` (validera-paritet, determinism, granskningsreplay).
- `src/lib/engine/tavlingsbot.probe.test.ts` — nattjobbet (gate:at
  `BOT_TAVLING=datum`): skapar bot-kontot första gången (admin-API:t,
  slumplösenord som slängs; triggern i migration 0001 skapar profilen),
  flaggar `is_bot` (migration `0010`), spelar alla brickor och skriver
  `daily_results` i **samma radform och genom samma `validera()`** som
  människors inskick — boten har ingen egen poängväg. Avvisat botinskick =
  motorbugg → FYND i rapporten, aldrig rött.
- `.github/workflows/tavling-botspelare.yml` — startas av Vercel-cronen direkt
  efter givarna (2026-12-02) + reservschema 23:45 / 01:17 / 02:30 / 04:13 UTC; idempotent,
  samma tre secrets som nattgranskningen. Saknas dagens tävling läker proben den
  själv (`sakerstallTavling`, gul varning) — rött är reserverat för äkta haveri.
- Topplistan + travellern skickar `bot`-flaggan (ur `profiles.is_bot`);
  klienten märker raden med 🤖 ("Datorspelare").

**Ägarsteg vid deploy:** kör migration `0010` i Supabase (secrets-steget delas
med etapp 3 ovan). Bot-kontot skapas automatiskt vid första körningen.

### Påbyggnad 2 — trebottarna i nivåer (ägarbeslut 2026-09-01)

**Varför:** en ensam expertbot ger bara EN referenspunkt — en nybörjare möter
alltid någon som slår hen. Tre bottar i nivåer ger alla spelare någon i sin
egen styrkeklass att mäta sig mot, varje dag.

**Besluten (låsta):**
- **Människonamn, ingen 🤖:** Gunnar52 (=expert, ärver rebidz-bots konto som
  döps om via service-nyckeln — UPDATE-granten i migration `0011`), Lasse68
  (=medel), Emma03 (=nybörjare). Nivåkopplingen dokumenteras BARA i kod/docs,
  aldrig i UI:t; bot-flaggan skickas inte ens i API-svaren längre (den hade
  läckt via nätverksfliken). `is_bot` finns kvar i DB för nattjobben.
- **Öppen redovisning:** info-raden "I tävlingen deltar även datorspelare"
  (ägar-ja 2026-09-01) visas i tävlingsinfon (utloggad intro + under
  ställningen).
- **All nivåskillnad i SYDS kortbeslut** (`src/lib/engine/botniva.ts` +
  `spelaBotGiv`): N/Ö/V spelas alltid av standardmotorn med playSeed-fröna —
  valideringen kräver motorns bud och nattgranskningen replayar deras kort
  exakt, så alla nivåers rader godkänns av sig själva. Auktionen är standard
  för alla nivåer. Expert = tomma opts = exakt dagens bot.
- **Nivårattarna** (spelhjärnans befintliga `SmartOpts`, inga nya regler):
  medel = MC-fönster 4 kort + 8 sampel + ingen signalavkodning; nybörjare =
  ingen Monte-Carlo alls (enbart tumreglerna). MÄTTA isär med netto-metoden
  (`botniva.probe.test.ts`, kommando i filhuvudet): på 24 givar gav fönster 6
  ≈ ingen skillnad (FÖRKASTAD) och fönster 5/4/0 gav 0/−2/−6 — monotont svar
  på fönsterratten, medel valdes till mittläget; bekräftat på 48 givar
  (NIVAMAT_DEALS=48): medel −8, nybörjare −18. S6-lärdomen: bygg-mät-besluta.
- Nattjobbet (`tavlingsbot.probe.test.ts` + `tavling-botspelare.yml`) spelar
  alla tre bottarna i samma körning; idempotent per (bot, bricka).

**Ägarsteg vid deploy:** inga nya migrationer — `0010`+`0011` räcker. Lasse68-
och Emma03-kontona skapas automatiskt vid första nattkörningen; Gunnar52-
namnbytet sker i samma körning.

### Påbyggnad 3 — tävlingens livskvalitet (ägarbeslut 2026-09-13)

Ägaren kom med fem önskemål. Kartläggningen visade att tre av dem redan har sin
data: **hela auktionen + alla spelade kort sparas per spelare** i
`daily_results.payload` (även bottarna), och **ingen tävlingsdata raderas
någonsin** — bara läsvägarna (låsta till `stockholmDateISO()`) och UI:t saknas.

**Ägarbeslut (frågade före planen):**
- **Två tryck gäller alltid.** Ett-trycks-genvägen för singeltons gav feltryck →
  bort i Spela kort och vid vänborden (etapp A).
- **Tillsvidare-procent (etapp B):** snitt = (Σ MP% på poängsatta givar +
  40 × ej poängsatta) / storlek. Identiskt med det gamla snittet när alla 12 är
  spelade. Samma tal styr ordningen i Ställningen för ALLA och Din ställning;
  listan visar "spelade/12" per spelare. Klubbstandarden "medel minus" för en
  ospelad bricka. En spelad men ännu opoängsatt bricka (<2 spelare) räknas som
  spelad men som 40 i snittet tills den poängsätts.
- **Se vilken spelares giv som helst (etapp C):** travellern lämnar ut varje
  spelares auktion + spelade kort; en rad öppnar en perspektivfri stegning
  (`PlayReplay`). Tjuvkiks-grinden (403 tills du själv spelat brickan) kvar för
  dagens tävling; för gårdagar räcker inloggning. Lagar även egen genomgång på
  annan enhet (serverns payload före localStorage).
- **Tävlingshistorik + medaljtabell (etapp D1–D3):** ny tabell `daily_standings`
  (slutlig placering per dag och spelare, migration `0012`, kaskad på
  `auth.users`) fylls **idempotent av nattjobbet i `tavling-granskning.yml`** —
  efter svensk midnatt och efter granskningens statusflyttar (alternativen
  "räkna allt i farten" och "lat finalisering vid första anrop" förkastade:
  obegränsad växt resp. risk att frysa före granskningen). Läs-endpoints får
  `?dag=`; ny `tavling-historik` ger dagslistan + topp 5 i guld/silver/brons.
  **Bottarna räknas INTE i medaljtabellen** (men står kvar i dagens ställning
  och pekas aldrig ut; `is_bot` lämnar aldrig servern). Delad rang kvar: två
  guld samma dag är avsett.
- **"Spelade givar" på Mitt konto (etapp E):** tävlingsgivar (`daily_results`,
  godkända + under granskning) + Dagens giv (`daily_log`), räknade ur egna rader
  via RLS-policyerna. Fritt spel mot datorn räknas inte (finns bara lokalt).
  GDPR-exporten utökas med resultaten, dagsloggen och placeringarna.

**Läge:** ALLA etapper (A–E, D1–D3) BYGGDA 2026-09-13; kvar = ägarsteget
migration `0012` + första nattkörningen (fyller historiken) + live-prov. Etapporder: A → B → C → E → D1 → D2 → D3,
egen mergepunkt var. Ägarsteg: migration `0012` (D1).

## Databasskissen (radskydd på allt; skrivningar via serverfunktioner)

- `profiles` — användare, unikt visningsnamn.
- `daily_sets` — tävlingsdag + storlek (12 nu, fler senare).
- `daily_deals` — dagens givar (läsbara först när dagen är inne).
- `daily_results` — inskick per spelare/giv med status
  (provisorisk/godkänd/avvisad/manuell granskning/importerad).
- `daily_standings` — slutlig ställning per dag och spelare (tabell, fylls av
  nattjobbet — Påbyggnad 3; dagens ställning räknas alltjämt i farten).
- Etapp 4: `tables`, `table_seats`, `table_events` (append-only händelselogg,
  inga händer i själva händelserna).

## Ändringslogg

- **2026-08-08:** planen beslutad (ägarens "kör" på planeringen). Fyra ägarbeslut
  tagna: Supabase bekräftad, en 12-givarstävling först, klassiska lösenord,
  tävlingarna före borden. Beslutsgrindar tillagda på ägarens begäran samma
  session.
- **2026-08-09: ETAPP 0 KLAR & deployad** (ren kod, ingen backend, beteendet
  oförändrat, +10 facit). Fem bitar: slumpinjektion i Monte-Carlo-boten (`rng`,
  default Math.random), Europe/Stockholm-tidszon i `daily.ts` (DST-säker),
  backend-sömlagret `src/lib/backend/` (11 sidor omkopplade; synkront nu, konto-
  gruppen blir async i etapp 1), PWA-vakt som lämnar `/api/*` orört (låst i
  `deploy-config.test.ts`), och `api/health.ts` (första Vercel-funktionen, live;
  `tsconfig` täcker nu `api/`). **Fynd under deployen:** motorn kan INTE importeras
  rått i en Vercel Node-funktion — motorns filer importerar varandra utan
  filändelse (`from './deal'`), och Node ESM på servern kräver explicit `.js`
  (ERR_MODULE_NOT_FOUND). Att köra motorn server-side kräver därför ett
  esbuild-bundlingssteg för api-funktionerna → sätts upp i etapp 2 (2a), där
  servern faktiskt ska generera givar och spela om resultat. NÄSTA = grind 0→1:
  Supabase-projektet skapas först på ägarens uttryckliga "kör".
- **2026-08-10: ETAPP 1 KLAR & LIVE-VERIFIERAD.** Skarpt live-prov på rebidz.com
  passerat (registrera → bekräfta mejl → inloggning → export → radera allt →
  glömt lösenord; alla fem godkända). Doc-fix committad/deployad (`ac81d3b`).
  **Etapp 2-grindbesluten tagna samma dag** (se etapp 2-rubriken): dölj "Dagens
  giv", provisorisk topplista JA, paus JA, fler längder senare. Byggstart väntar
  på ägarens "kör".
- **2026-08-10: GRIND 0→1 PASSERAD** (ägaren: "Grind 0→1"). Etapp 1-besluten
  tagna med ägaren: (1) ingen Google-login nu, bara e-post + lösenord; (2)
  kontoradering = radera allt; (3) visningsnamn unikt/skiftlägesokänsligt, 4–10
  tecken, teckenregler + blocklista, LÅST för användaren med ägaröverstyrning
  (byt/spärra). NÄSTA konkreta steg: ägaren skapar Supabase-projektet (EU-region,
  helst Stockholm) — Claude guidar klick för klick.
- **2026-08-11: ETAPP 2 KLIENTFASEN LED 1 KLAR** (servergiv → spelbar tävling i
  appen). Grindbeslut samma dag: konto krävs för hela tävlingen · linjärt upplägg
  giv 1→12. Byggt (se 2a-rubriken): `playSeed` per giv i hämtningsvägen,
  `fetchDagensTavling()` + `gameFromDeal()`, `playSeed` trådat till spelbordet,
  ny `DagensTavling`-sida (grind + progress + paus), startsidan ompekad, fria
  "Dagens giv" avlänkad. Tillfälliga motorprov-endpointen borttagen (buntnings-
  vakten pekar nu på de riktiga funktionerna). +9 facit, hela sviten grön, tsc
  rent. **KVAR:** Led 2 (inskick → validering), Led 3 (poäng → topplista). Det
  inloggade spelflödet live-verifieras efter deploy.
- **2026-08-11: ETAPP 2 LED 2 + LED 3 BYGGDA & TESTADE** (inskick → validering →
  poäng → topplista). Vägval (ägaren): validering körs INLINE vid inskicket på
  "snabb" nivå (given/buden/poängen kontrolleras direkt; tung bot-kort-granskning
  skjuts till etapp 3). Byggt: migration `0005` (`daily_results` + RLS "läs egen"),
  `validera()` + `/api/skicka-in` (token-verifiering + inline-validering + skriv
  med service-nyckeln), `matchpointsForBoard()`/`nsScore()` + `/api/topplista`,
  klient `submitTavlingGiv()`/`fetchTopplista()` + inskicksstatus på brickorna +
  `TopplistaVy`. Buntningsvakten skannar nu även `api-src/` (serverkod). +18 facit,
  hela sviten grön, tsc rent. **ÄGARSTEG FÖRE DEPLOY:** kör migration `0005` i
  Supabase (SQL Editor). Sedan live-verifieras hela kedjan (två konton → topplista)
  med ägaren.
- **2026-08-11/12: ETAPP 2 KLAR & LIVE-VERIFIERAD** (hela kedjan två konton →
  inskick → topplista med matchpoäng; migrationerna `0005`+`0006` körda;
  testkonton städade). Därefter byggdes travellern (`giv-resultat.ts`, migration
  `0006`), cross-device-framstegen och övningsläget "Spela given igen" —
  detaljerna i `docs/historik.md`.
- **2026-08-17/18: ETAPP 4 (REALTIDSBORDEN) BYGGD & LIVE** i fyra delleveranser
  (4A lobby/väntrum → 4B server-drivet spel → 4C närvaron → 4D läge 1+2 +
  dokumenten), var och en demolad och godkänd av ägaren. Grindbesluten togs
  2026-08-17 (konto krävs alltid — anonym gäst avförd; ingen chatt/klockor/
  kibitz i v1; totalpoäng NS–ÖV). Migrationerna `0007`+`0008` körda. Etapp 3
  (härdningen) återstår — bordens endpoints fick dock rate limits direkt
  ("minimal härdning inbakad", ägarbeslut). Hela detaljplanen:
  `docs/bord-plan.md`.
- **2026-08-18: ETAPP 3 (HÄRDNINGEN) BYGGD.** Grindbeslut (ägaren): Nivå 2 i
  tävlingen väntar (trigger ej nådd) · djupgranskningen nattligt i Actions ·
  granskningen som rapport, inget UI. Byggt: rate limits på tävlingens
  endpoints (bordens kvotsystem) · Dagens giv-loggen på kontot (migration
  `0009` + `dagens-logg.ts` server/klient) · nattliga djupgranskningen
  (`tavling-granskning.yml` — exakt omspelning av botkorten ur playSeed,
  avvikare → status 'granskning'). Ägarsteg: migration `0009` + GitHub-secrets
  `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`. Därmed är ALLA Beslut B-etapper
  (0–4) levererade.
- **2026-08-31: BOT-DELTAGAREN BYGGD** (ägarbeslut samma dag: "så snart som
  möjligt" — fler MP-jämförelser vid 1–3 användare). Se påbyggnadsrubriken ovan:
  `botspelare.ts` + facit, nattjobbet `tavlingsbot.probe.test.ts`, workflow
  `tavling-botspelare.yml` (23:45 UTC), migration `0010` (`profiles.is_bot`),
  🤖-märkning i topplistan + travellern. Ägarsteg: migration `0010` (+ etapp
  3-secrets om de inte redan är lagda).
- **2026-09-02: TREBOTTARNA I NIVÅER BYGGDA** (se "Påbyggnad 2" ovan):
  `botniva.ts` (Gunnar52/Lasse68/Emma03 + nivårattar) + facit `botniva.test.ts`,
  `spelaBotGiv` med nivå-opts på Syds säten, nattjobbet spelar alla tre,
  🤖-märkningen borttagen (UI + API-svar), info-raden "I tävlingen deltar även
  datorspelare" tillagd, nivåmätningen `botniva.probe.test.ts`. Inga nya
  migrationer.
- **2026-09-13: PÅBYGGNAD 3 (LIVSKVALITETSSVEPET) PÅBÖRJAD — etapp A KLAR** (två
  tryck gäller alltid; facit `play/tvatryck.test.tsx`). Ägarbesluten för alla
  etapper står under "Påbyggnad 3" ovan. Inga migrationer i etapp A.
- **2026-09-13: ETAPP B (TILLSVIDARE-PROCENTEN) KLAR.** `provisorisktSnitt()` +
  `PROVISORISK_PROCENT` i `matchpoints.ts`; `aggregeraTopplista` tar tävlingens
  storlek och räknar `spelade` per spelare ur alla inskick; `topplista.ts`
  skickar `spelade` + `provisoriskProcent`; Ställningen visar "7/12" per rad,
  Din ställning "spelade/12" med 40 %-noten, "preliminärt 100 %" borttaget
  (motsade listan). Facit: `matchpoints.test.ts`, ny `api-src/topplista.test.ts`
  (inkl. vakt: `is_bot` lämnar aldrig servern), `DagensTavling.test.tsx`.
- **2026-09-13: ETAPP C (SE VILKEN SPELARES GIV SOM HELST) KLAR.** Travellern
  (`giv-resultat.ts`) lämnar nu per spelare auktionen (kompakt via
  `kompaktHistorik` — aldrig hand-byggd förklaringstext), spelade kort och
  spelförarstick; tjuvkiks-grinden oförändrad. Ny vy `tavling/GivGranskning.tsx`
  ("Så spelade X given": `byggGranskning` → perspektivfri `PlayReplay`,
  förklaringar tolkade systemiskt ur auktionen) nås från varje travellerrad;
  egen rad leder vidare till `RondRapportView` — nu ur serverns payload, så
  egen genomgång fungerar på annan enhet. `tavling/TavlingDelar.tsx` (kontrakts-
  cellen) lyft ur sidan. Facit: `brickresultat.test.ts`, ny
  `api-src/giv-resultat.test.ts` (grindar + inga läckor), `DagensTavling.test.tsx`.
- **2026-09-13: ETAPP E ("SPELADE GIVAR" PÅ MITT KONTO + GDPR-EXPORTEN) KLAR.**
  `fetchSpeladeGivar()` i `account.ts` räknar egna rader (count/head via RLS
  "läs egen"): tävlingsgivar (godkand + granskning) + Dagens giv-loggen; raden
  "Spelade givar" i `Konto.tsx` med uppdelningen som underrad. `exportMyData()`
  tar nu med `tavlingsresultat` (inkl. payload), `dagensGivLogg` och
  `tavlingsplaceringar` (null tills migration `0012` körts). Ingen ny endpoint,
  ingen migration. Facit: nya `account.test.ts` + `Konto.test.tsx`.
- **2026-09-13: ETAPP D1 (`daily_standings` + NATTLIG FINALISERING) BYGGD.**
  Migration `0012_daily_standings.sql` (slutlig placering/snitt/antal per dag
  och spelare, kaskad på `auth.users` + `daily_sets`, RLS "läs egen" för
  exporten). Ren modul `tavlingsavslut.ts`: `byggStallning` (delad rang,
  tillsvidare-snittet) + `raknaMedaljer` (1/2/3 → guld/silver/brons, bottar
  uteslutna, topp 5) + `MIN_PER_GIV` (nu EN sanning, delad med `topplista.ts`).
  Nattsteget `tavlingsavslut.probe.test.ts` (`AVSLUTA_TAVLING=1`) i
  `tavling-granskning.yml` efter granskningen (`if: always()`): fyller alla
  saknade dagar + skriver om de tre senaste, idempotent upsert, rensar
  bortfallna spelare. **ÄGARSTEG:** kör `0012` i Supabase; därefter
  `workflow_dispatch` på tavling-granskning så historiken fylls. Facit:
  `tavlingsavslut.test.ts`.
- **2026-09-13: ETAPP D2 (HISTORIK-API) KLAR.** `?dag=YYYY-MM-DD` på
  `dagens-tavling`, `topplista` (svaret får `dag`/`idag`/`slutlig`) och
  `giv-resultat` (tjuvkiks-grinden bara för dagens tävling) via ny
  `_lib/tavlingsdag.ts` (`lasDag`: framtid/ogiltigt → 400 — morgondagens givar
  lämnas aldrig ut). Ny endpoint `tavling-historik.ts` (Bearer + kvot):
  avslutade dagar med din placering ur `daily_standings` (ofrusna räknas i
  farten, max tre) + medaljtabellen topp 5 (bottar uteslutna server-side,
  `is_bot` serialiseras aldrig). `restGetAlla` (Range-paginering) i
  `_lib/supabase-rest.ts`. Klient: `fetchDagensTavling/fetchTopplista/
  fetchGivResultat(…, dag?)` + `fetchTavlingHistorik()`. Facit: `tavlingsdag`,
  `supabase-rest`, `topplista`, `giv-resultat`, ny `tavling-historik.test.ts`.
- **2026-09-13: ETAPP D3 (HISTORIKSIDAN + MEDALJTABELLEN) KLAR — HELA
  PÅBYGGNAD 3 LEVERERAD.** Ny sida `TavlingHistorik.tsx` på
  `#/spela-kort/tavling/historik` (immersiv): listvyn = medaljtabellen (topp 5
  🥇/🥈/🥉, egen rad markerad, noten "datorspelare räknas inte") + alla
  avslutade dagar med din placering; dagvyn (`?dag=`, delbar) = Din ställning,
  alla brickor (klickbara även ospelade — en avslutad dag har inget att kika
  på), ställningen "slutlig", traveller → "Så spelade X given", övningsläget.
  De delade vyerna (`DinStällning`, `Resultattabell`, `GivDetalj` med `dag`,
  `TravellerTabell`, `TopplistaVy`, `Skärm`, `HemLänk`) lyfta ur
  `DagensTavling.tsx` till `tavling/TavlingDelar.tsx`; länk "Tidigare
  tävlingar & medaljer →" under Ställningen. Facit: ny `TavlingHistorik.test.tsx`.
- **2026-09-13: MEDALJ KRÄVER MINST TVÅ SPELARE** (ägarbeslut efter första
  nattkörningen: fem gamla solodagar i augusti gav "guld" med 40 %).
  `raknaMedaljer` tar nu dagen (`set`) per rad och hoppar över dagar med färre
  än `MIN_SPELARE_FOR_MEDALJ` (2) i ställningen; bottarna räknas som spelare
  där (de var med). Fotnoten på medaljtabellen säger det. Facit:
  `tavlingsavslut.test.ts` + `tavling-historik.test.ts`. Ägarsteget `0012` +
  första nattkörningen KLARA 2026-09-13 (18 dagar frusna, 16 tomma).
- **2026-09-26: DAGENS IMP — EN ANDRA DAGLIG TÄVLING** (ägarbeslut; hela
  planen i `docs/imp-tavling-plan.md`). Tolv egna givar per dag (frönyckeln
  "datum#imp" i `seed.ts` — MP-nyckeln ÄR datumet, facit låser att gamla frön
  aldrig flyttar sig), räknade i IMP: WBF-tabellen + cross-IMP (`imp.ts`),
  summa över givarna, 0 IMP per ospelad giv, medaljtabell per form. Schemat:
  `daily_sets.form` (0013 lägger till + ny unik nyckel, 0014 släpper den gamla
  EFTER deploy). Alla endpoints tar `?form=` (saknas = MP, exakt som förr),
  nattjobben kör en gång per form, klienten bär formen i `?form=imp`, egen
  framstegsnyckel och eget deal-id. MP-räkningen ändras INTE (ägarbeslut samma
  dag: ingen Neuberg, ingen ändring). Facit: `imp.test.ts`, `seed.test.ts`,
  formtester i varje endpoint- och sidfacit.
- **2026-11-11: ÖPPEN RAPPORTMOTTAGARE (nästa nivå etapp 1, ägargodkänd plan
  `docs/nasta-niva-plan.md`).** Ny publik serverfunktion `api-src/rapport.ts`:
  felrapport, förslag och "Tyck till" utan konto. Ingen ny tabell och ingen
  migration — anropskvoten återanvänder `api_kvot` (0007) med en uuid-formad
  nyckel av hashad nätverksadress + datum (ingen rå adress sparas, byts varje
  dygn). Rapporttexten läggs i den publika ärendelistan utan namn, e-post eller
  konto-id; integritetspolicyn fick avsnittet "Felrapporter och synpunkter".
  Ny hemlighet i Vercel: `GITHUB_RAPPORT_TOKEN` (enbart Issues).
- **2026-11-11: VECKANS STJÄRNTÄVLING (ägarbeslut, plan `docs/nasta-niva-plan.md`).**
  Tredje tävlingsformen (kodnamn `guld`): migration `0015` (formens CHECK), ett set per
  vecka (comp_date = måndagen), utvalda givar LAGRADE i daily_deals och
  validerade mot den lagrade raden (`valideraGiv`). Inga nya tabeller, inga nya
  personuppgifter. Veckojobb i Actions lägger upp givarna.
