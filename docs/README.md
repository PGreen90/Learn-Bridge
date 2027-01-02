# docs/ — vilken fil svarar på vad?

> **Läs det här först när du letar.** `CLAUDE.md` i repo-roten är kartan (vad vi
> gör nu). Den här filen säger vilken av dokumenten nedan du ska öppna — så att
> ingen läser 150 kB för att hitta en rad.
>
> 🟢 = levande dokument, hålls uppdaterat · 📘 = referens/systembok ·
> 📦 = arkiv, ändras inte längre

## De fyra du använder oftast

| Fil | 🟢/📘/📦 | Öppna den när … |
|---|---|---|
| **budsystem.md** (570 kB) | 📘 | du ska ändra eller slå upp en **budregel**. Systemboken i paragrafform. **Appens Budsystem-sida renderar den här filen live för ägaren** — varje regeländring MÅSTE skrivas in här. §9 = ändringslogg (visas inte på sidan). |
| **budsystem.en.md** | 📘 | Den engelska systemboken (språkplanen etapp 5): samma §1–§8 som budsystem.md, renderas på Budsystem-sidan på engelska. **Varje regeländring skrivs in i båda böckerna** — paritetsvakten (`src/docs-bok-paritet.test.ts`) stoppar publiceringen om rubrikerna skiljer sig. Ingen ändringslogg. |
| **status.md** (45 kB) | 📘 | du ska röra **budmotorns kod**. Sök rubriken "Budmotorns beslutsfunktion — tre steg i ett beslut" = arkitekturkontraktet: motorn är EN beslutsfunktion per stol (`decideCall` → beslutstabellen `auction-decide.ts`, betydelse→fakta→val); ny budlogik = en ny tabellrad. |
| **systemrevisorn.md** (75 kB) | 🟢 | du jobbar i mätspåret. Riggen, hur man kör den, **alla mätningar #1–#25**, förskanningarna (etapp 6 + **etapp 7 missad lillslam**) och mönsteranalyserna bakom varje fix. |
| **speldiagnos.md** | 🟢 | du jobbar i SPELDIAGNOSEN (byggd 2026-08-12): bottarna spelar hela givar, per-kort-DD-facit larmar, `/speldiagnos` klassar (systemfel/ärlig miss) och rapporterar till ägaren. Riggen, kommandona, principen "RÄTT — inte max stick", S-serien. |
| **bevaka.md** | 🟢 | en felrapport/ett fältfynd ska få en rad som VÄNTAR PÅ VAKT (kräver frö/giv + måltestfil, regeln i arbetsrutiner.md), eller en regel landar och raden ska strykas. Kända hål utan giv bor i senare.md. |

## Planering & beslut

| Fil | | Innehåll |
|---|---|---|
| **konkurrensplan.md** | 🟢 | Konkurrensplanen mot BBO/Funbridge/Synrey (ägarbeslut 2026-07-29): hälsobedömningen av appen + roadmapen Fas 0–6 (kvalitetsgrund → facelift → konton → "Dagens givar" → mobilappar → engelska → realtidsbord). |
| **nasta-niva-plan.md** | 🟢 | **Nästa nivå inför klubbjakten (ägargodkänd 2026-11-11):** vad rebidz saknar för nya användare och körordningen — etapp 1 öppna rösten (felrapport/förslag/"Tyck till" utan konto), 2 första intrycket, 3 nya träningsmiljön (motordriven), 4 veckans mästerskap (riktiga givar), 5 klubbtopplista. Öppna den FÖRST vid allt arbete i de etapperna. |
| **totalgranskning-2027-01.md** | 🟢 | **Totalgranskningen 2027-01-02 (ägarbeställd): rapporten OCH planen.** Betyg per område, kritiken (koncept/marknad, upplevelse och grafik, budmotor, spelmotor, tävlingens integritet och säkerhet, drift, kod), utförandeplanen etapp 0–8 i bestämd ordning, ägarstegen och ägarens beslut A–H med rekommendation. Öppna den FÖRST när nästa etapp ska väljas eller byggas. |
| **sprak-plan.md** | 🟢 | **Projekt engelska (NU sedan 2026-12-09), redo för fler språk:** målbilden (så ser det ut), läget i dag, arkitekturen (typad textkatalog, motorns texter, felkoder, en bok per språk med paritetsvakt, pseudospråket, spärrhaken), etapp 0–7 med grindar och grindbesluten A–H. Öppna den FÖRST vid allt språkarbete. |
| **epostmallar.md** | 🟢 | Supabase-mejlen (bekräfta konto, nytt lösenord) på två språk: mallarna som klistras in i Supabase-panelen, hur de väljer språk ur kontot och provet. |
| **ordlista-en.md** | 🟢 | **Den låsta ordlistan svenska → engelska** (språkplanens etapp 0): produktnamnen (ägarens val, grindbeslut G), meny- och appord, bridgeorden och stilreglerna för engelskan. All engelsk text följer den. |
| **budsystem-revision.md** | 🟢 | Budsystemets hälsobild + körordningen F1–F6 och B-punkterna (t.ex. B13). Här står vad som är kvar att förbättra i systemet. |
| **budforklaring-katalog.md** | 🟢 | Budförklarings-revisionen FAS 2: granskningsytan där ägaren synar budförklaringarnas text (före→efter per batch). |
| **senare.md** | 🟢 | Full beskrivning av allt i ⚪ SENARE och 🅿️ PARKERAT (CLAUDE.md listar bara rubrikerna). |
| **utspel-diagnos.md** | 🟢 | Komplett diagnos av bottarnas **utspel** (trick 1 + mitt-i-given): vilka regler som finns, att utspelet ignorerar budgivningen, hålen mot doktrin (A–G) och den beslutade byggordningen. Öppna den när utspelsspåret återupptas. |
| **utspel-teori.md** | 📘 | Den källförankrade bridgeteorin bakom utspelet (Pavlicek/Walker/Cohen/bridgebum): holdings→utspel-tabeller (färg + NT), tenass-principen, aktiv/passiv, budgivningens roll, Lightner, slam + konventionsvalen. VAD som är rätt bridge — bygg utspelskoden mot den här. |
| **arbetsrutiner.md** | 🟢 | 🟢-checklistan vid sessionsstart och 🔴-checklistan vid sessionsslut. Följs varje gång. |
| **puppet-stayman-plan.md** | 🟢 | **Puppet Stayman över 2NT (ägardirektiv 2026-09-15, FÖRBEREDD — inget byggt):** konventionen (källor), varför den passar rebidz (2NT får ha 5-3-3-2), 5-4-hålet och lösningen, grindbesluten med rekommendation, exempelhänder, kodkartan och körordningen. Öppna den FÖRST när Puppet-bytet byggs. |
| **1nt-systems-on-plan.md** | 🟢 | **Systems on efter vårt 1NT i konkurrens (ägarens spec 2026-09-18, felrapport #77, BYGGD):** stulet bud (X = budet de tog) över 2♣/2♦, X = 8+ med fyrkorts högfärg över 2♥/2♠, överföring på 3-läget, jämna vägen, öppnarens svar och återöppning — varje rad är ägarens svar på en direkt fråga. Öppna den vid allt arbete med störda 1NT-auktioner. |
| **motorbyte-plan.md** | 🟢 | **Motorbytet (ägarbeslut 2026-09-04, KLART & LIVE 2026-09-11; kvar bara etapp 6):** budmotorn gick från förskrivet manus + detektorkedja till EN beslutsfunktion per stol (betydelse → fakta → val). Diagnosen, målbilden, skyddsnätet (auktionsdiff, revisor, kikvakt), etapp 0–6 och grindbesluten. Öppna den FÖRST vid allt motorarbete. |
| **beslut-b-plan.md** | 🟢 | **Masterplanen för Beslut B (ägarbeslut 2026-08-08):** konton → daglig 12-givarstävling → realtidsbord. Etapperna 0–4, besluten som är tagna (Supabase, lösenord, ordningen), beslutsgrindarna som återstår, GDPR/säkerhetsdetaljerna. Öppna den när Beslut B-arbetet fortsätter. |
| **imp-tavling-plan.md** | 🟢 | **Dagens IMP (ägarbeslut 2026-09-26, KLAR & LIVE samma dag):** en andra daglig tävling med tolv nya givar räknade i IMP (tabellen, cross-IMP, summan, −3 IMP provisoriskt), de fyra greppen (`form`-kolumnen, frönyckeln, formen som parameter, aggregatet generaliserat), kartan över allt som rörs, etapp 0–5 med grindar och deploy-sekvensen 0013 → deploy → 0014. Öppna den FÖRST vid allt IMP-arbete. |
| **sunt-fornuft-plan.md** | 🟢 | **Sunt förnuft-lagret (NU sedan 2026-09-22):** ägarens oro (pass utan regel), riggen `sunt-fornuft.probe.test.ts`, första mätningen, byggordningen och frågorna till ägaren om hål 1 (advancern över svagt hoppinkliv). |
| **ovanlig-2nt-plan.md** | 📦 | **Ovanlig 2NT — fortsättningen (KLAR & LIVE 2026-09-22; strukturen i budsystem §7.2):** förarbetet + vad motorn gör i dag (provat), bridgebums struktur, frågorna till ägaren, var det byggs (kartan från Michaels-bygget) och lärdomarna från Michaels-dagen. **Läs den först i nästa session.** |
| **claim-plan.md** | 🟢 | **Claim-ombygget (ägarbeslut 2026-09-19):** frågan "[Väderstreck] gör anspråk på resten" i stället för direktklippet — flödet (svep → andetag → fråga → händerna en i taget), endast frågeläge, ett stick kvar claimas aldrig, samma ruta vid vänner-bordet; delclaim/visa varför/snabbläge = SENARE. Öppna den vid allt claim-arbete. |
| **bord-plan.md** | 🟢 | **Realtidsborden "Spela med vänner" (Beslut B etapp 4, LIVE 2026-08-17/18):** ägarbesluten, serverdomare-arkitekturen (händelseloggen, hjärtslaget, den visuella vridningen), händelsetyperna, delleveranserna 4A–4D och medvetet-kvar-listan. Öppna den vid ALLT bordsarbete. |
| **framtid-multiplayer-plattform.md** | 📘 | Beslut A (klart: Vercel + domän + PWA) vs **Beslut B** (konton/multiplayer/tävlingar). Teknikunderlaget bakom Beslut B; själva planen bor nu i `beslut-b-plan.md`. |
| **bot-hjarna.md** | 📘 | Roadmap för bottarnas *spelstyrka* (inferens, Monte-Carlo). Spelmotor-spåret, inte budgivningen. |

## Referens (slå upp, läs inte rakt igenom)

| Fil | | Innehåll |
|---|---|---|
| **oversikt.md** | 📘 | Snabbreferens: hela 2/1-systemet på två sidor. Bra när du bara behöver komma ihåg vad ett bud betyder. |
| **oversikt.en.md** | 📘 | Snabbreferensen på engelska (samma innehåll som oversikt.md). |
| **handvardering.md** | 📘 | HP/TP/stödpoäng/Bergen/spelstick — vilka mått vi har och vad de används till. LTC infördes medvetet inte. |
| **kortspel.md** | 📘 | Spelmotorn: hur ett stick avgörs, hur bottarna spelar ut. |
| **sanningskarta.md** | 📦 | Inventering systembok mot faktisk kod (FAS 0, 2026-06-30). Historisk. |

## Arkiv — ändras inte längre

| Fil | | Innehåll |
|---|---|---|
| **historik.md** (346 kB) | 📦 | **Allt färdigt arbete**, nyast sist. Etapp 3/4/5/6-loggen, ÄRLIGA SLAMPORTAR-bygget, felrapporter #1–#39, UI-overhaulen, Steg A. Slå upp här när du undrar *varför* något byggdes som det gjordes. |
| **arbetslista.md** | 📦 | Byggordningen FAS 0–12 (genomförd). Punkt 28 = bakgrunden till vår egen DDS-lösare. Kvar som arkiv; NU/NÄST styrs av CLAUDE.md. |
| **tp-arbetslista.md** | 📦 | TP-stegen A–F. **Alla klara 2026-07-03** — filen innehåller gamla "⬜ Kvar att bygga"-rubriker som är överspelade av notisen högst upp. |
| **off-book-syd.md** | 📦 | Hur det gamla manus-/detektorlagret svarade när ägaren bjöd utanför den förberäknade linjen. Arkiverad vid motorbytet (2026-09-11) — beteendet bor nu i beslutstabellens rad `partner-färg`. |
| **audit/** (5 filer + SLUTRAPPORT) | 📦 | Revisionen R1–R5 (2026-07-04): budsystem, arkitektur, UI/UX, dokumentation, git/deploy. Alla fynd är antingen åtgärdade eller upplyfta till SENARE. |
| **../AUDIT_PROMPTS.md** | 📦 | Promptarna som körde revisionen R1–R6. Behövs bara om vi vill göra om en revision. |

## Regler för dokumenten
- **CLAUDE.md ska vara kort.** Den laddas i sin helhet varje session — allt som
  inte är "vad gör vi nu + vilka regler gäller alltid" hör hemma här i `docs/`.
  När NU blir klart: flytta loggen till `historik.md`, behåll en rad i kartan.
- **budsystem.md är en produktyta**, inte bara dokumentation — ägaren läser den i
  appen. Skriv läsbar svenska i paragrafform, inte kodtermer.
- **Sifferregeln:** en siffra får stå i ett levande dokument bara om kommandot som
  återskapar den står bredvid (`docs/arbetsrutiner.md` förklarar varför). Kör
  `npm test` för testläget.
- **Vakten:** `src/docs-vakt.test.ts` kontrollerar automatiskt att docs pekar på
  kod som finns, att inga oreproducerbara testantal smyger in, att indexet här är
  komplett och att ingen motormodul tyst tappar kontakten med appen. Den kör i
  `npm test` — alltså i GitHub Actions deploygrind före varje publicering.
