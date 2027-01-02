# Totalgranskning av rebidz — 2027-01-02

> Beställd av ägaren 2027-01-02: "en total genomskådning av hela konceptet och
> utförandet — allt mellan användarvänlighet, grafik och system. Kritik,
> förbättringsförslag och en plan på utförande."
> Det här dokumentet är rapporten **och** planen. Inget i koden är ändrat.

## 1. Kort sagt

**rebidz är bättre byggt än det är använt.** Hantverket är ovanligt starkt för
ett enmansprojekt: ren typkontroll, hela testsviten som grind före varje
publicering, ärlig inferens som håller, och förklaringar som är den faktiska
orsaken till budet — det är det ingen konkurrent har. Men produkten har vuxit
förbi sin publik. Den 28 december fanns 15 konton och 5 aktiva på en vecka, och
nästan all arbetstid går till motordetaljer som en handfull experter rapporterar.

De fem viktigaste sakerna, i den ordning de bör tas:

1. **Tävlingen går att fuska i och databasen går att fylla.** Ett claim utan
   spelade kort godtas av servern, och inskicket saknar tak. Båda lagas på under
   en session och ska lagas före all värvning. Dessutom ligger personuppgifter
   öppet i en gammal felrapport (#108) — det är ett ägarsteg i dag.
2. **Positioneringen vilar på ett antagande som inte stämmer.** "Ingen konkurrent
   finns på svenska" — Funbridge finns på svenska med förbundets mästarpoäng, och
   Cuebids är svenskt. Och svensk klubbstandard är inte 2 över 1. Den verkliga
   luckan är en annan: *gratis, obegränsat 2/1-spel med en partner som förklarar
   varje bud*, just när BBO och Funbridge stramat åt sitt gratisspel.
3. **Mätningen har somnat medan lagningen rusar.** Budmotorns mätrigg kördes
   senast i september, spelmotorns i oktober. Sedan dess har runt hundra
   rapporter lagats utan att helheten mätts. Mätningen ska gå på schema.
4. **De fel som kostar förtroende är av fyra–fem kända slag**, inte hundra:
   kravbud som passas, slam utan nyckelkort, reservregeln som bjuder mot sin egen
   förklaring, stark hand som passar partnerns inkliv — och bottarnas kortspel i
   stick 1–5, som saknar simulering.
5. **Produkten är för bred för sin storlek.** Åtta menyval, tre tävlingar och ett
   realtidsbord för ett fält som bottarna fyller. Färre ytor, tydligare löfte.

## 2. Så gjordes granskningen — och vad den inte täcker

Fem parallella granskare läste koden, körde mätningar och sökte på nätet, var och
en på sitt område; själv gick jag igenom appen live på rebidz.com (dator 1024 px,
mobil 375 px, mörkt och ljust läge, svenska och engelska) och spelade två givar
från första bud till rondgenomgång. De bärande påståendena nedan har jag själv
kontrollerat i koden.

**Kört i dag:** `npx tsc --noEmit` (rent) · `npm test` (allt grönt) · `npm run
build` · systemrevisorn (`REVISOR=1 npx vitest run
src/lib/engine/revisor.probe.test.ts`, frö 20260721) · `npm audit --omit=dev` ·
`gh run list` för alla arbetsflöden · `curl -sI https://rebidz.com` · alla 210
ärenden lästa.

**Inte täckt — säg till om det ska göras:**
- **Inloggade ytor live** (tävlingsflödet, topplistan, vänner-bordet). De är
  granskade i koden, inte på skärmen — jag skapar inga konton utan ditt ja.
- **Riktig telefon och Safari.** Webbläsarpanelen visar inte rörelse eller ljud.
- **Panelerna** hos Supabase, Vercel och GitHub syns inte från repot (lista i §7).
- **Designskillens automatiska detektor** kördes inte: den vill ladda ner ett
  program vid första körningen, och det gör jag inte utan ditt ja.

## 3. Betyg per område

| Område | Betyg (1–5) | Ett ord om varför |
|---|---|---|
| Kod, tester, deploygrind | **4,5** | Ren typkontroll, 100 av 100 senaste publiceringar gröna |
| Förklaringar och rondgenomgång (vallgraven) | **4** | Unikt — men med textfel och facit först från stick 5 |
| Grafik och mobilupplevelse | **4** | Genomarbetad, egen, fungerar i 375 px |
| Budmotorn | **3,5** | Ostört sitter; förtroendefel i konkurrens och slam |
| Datorvyn vid spelbordet | **3** | Ett mobilbord uppskalat, tom filt, sidovänd träkarl |
| Spelmotorn | **3** | Slutspelet nära felfritt; stick 1–5 på tumregler |
| Backend och säkerhet | **3** | Sund grund, två allvarliga hål i inskicket |
| Drift (backup, övervakning, schema) | **2,5** | Ingen backup, ingen larmklocka |
| Koncept och positionering | **2,5** | Rätt produkt, fel berättelse |
| Tillväxt | **1,5** | Ingen värvning i körordningen alls |

## 4. Det som är riktigt bra — rör det inte

- **Förklaringen ÄR orsaken.** Varje bud är en tabellrad knuten till en paragraf
  i en publicerad bok. Neurala bottar (BBO:s nya, Ben) kan inte säga varför de
  bjöd, och Funbridges bot kritiseras i recensioner för glappet mellan bud och
  förklaring. Det här är svårt att kopiera.
- **Ärlig inferens håller.** Budsidan bevisas av kikvakten i varje publicering;
  spelsidan håller vid kodläsning (alla läsningar av partnerns hand är spärrade
  till spelförarsidan).
- **Deploygrinden.** Typkontroll på 12 sekunder och hela sviten på drygt fyra
  minuter i Actions; de hundra senaste körningarna gröna.
- **Motorbytet är på riktigt.** Beslutsfunktionen är 86 rader: fakta → tabell →
  laglighetsvakt. Inget manus kvar.
- **Mätvärdet har faktiskt stigit:** exakt rätt kontrakt 15,9 % (juli) → 21,3 %
  (september) → 25,9 % (i dag); snittförlusten 300 → 267,5 → 251,5 poäng per giv.
  Rapportlagningen har alltså lyft helheten, inte bara flyttat fel.
- **Rapportflödet.** Mediantid från rapport till stängd: 0,83 dygn, med ett test
  per rapport och ärliga avslag. Bara 1 av 195 rapporter säger "igen".
- **Serverdomaren vid vänner-bordet** lämnar aldrig ut dolda händer, och RLS är
  stramt i alla sexton migrationer. Inga hemligheter i git-historiken.
- **Mobilen.** Budlådan ryms utan rullning, knapparna är 67×48 px, handen i
  färgkolumner under spelet är en egen och bra lösning.
- **Engelskan** är idiomatisk rakt igenom, också i motorns förklaringar.

## 5. Kritiken

Märkning: **K** = kritiskt, **V** = viktigt, **P** = puts. Insats: **S** = under en
session, **M** = en till tre, **L** = mer.

### 5.1 Koncept, målgrupp och marknad

| # | | Fynd | Belägg |
|---|---|---|---|
| M1 | V | **Premissen "ingen konkurrent på svenska" är fel.** | Funbridge listar svenska och kör förbundstävlingar med mästarpoäng ([App Store](https://apps.apple.com/se/app/fun-bridge/id408841149), [Funbridge](https://funbridge.com/tournaments/federation)). Cuebids är svenskt, med robotsystemen "Swedish Expert" och "Basic Swedish" ([cuebids.com](https://cuebids.com)). Står i `docs/konkurrensplan.md`. |
| M2 | V | **Målgruppen i tre led drar åt olika håll.** "Erfaren spelare" (kartan), "spela och lär dig bridge" (sidtiteln), "förklarar allt" (talar till den som vill bli bättre) och "enbart 2/1" (svensk klubbstandard är Modern Standard, [Wikipedia](https://sv.wikipedia.org/wiki/Modern_standard)). En klubbspelare måste byta system innan appen är till nytta. | `CLAUDE.md`, `index.html`, appens Om-sida |
| M3 | V | **Basen är mycket liten och växer inte.** 15 konton, 0 nya senaste veckan, 5 aktiva på sju dagar; av fyra konton som var 8–30 dagar gamla hade ett spelat tävlingen. Fälten 1 januari: 6 spelare i MP och 4 i IMP, bottarna inräknade. | Ägarrapporten 2026-12-28 (Actions-körningens sammanfattning) |
| M4 | V | **Produkten är för bred.** Startsidan har tio vägar in, menyn åtta val. Tre tävlingar delar ett fält som bottarna fyller. Vänner-bordet är den dyraste ytan att underhålla och den minst använda. | Live-genomgången; `Layout.tsx` |
| M5 | V | **Sökmotorer ser ingenting.** Adresser med `#` gör att systemboken — 300 kB unik svensk 2/1-text — inte kan hittas som egna sidor. Delningstexten marknadsför fortfarande "Dagens giv", som är dold. | `index.html`; HashRouter |
| M6 | P | **Förbundet krymper** (25 432 medlemmar 2020 → 20 671 år 2026, [förbundets statistik](https://svenskbridge.se/stat/medlem/0/2026)) och har redan tre digitala partner. Klubbjakten som bred satsning är uppförsbacke. | — |
| M7 | P | **Vercels gratisnivå tillåter bara icke-kommersiellt bruk** ([villkoren](https://vercel.com/legal/terms)). Avgifter, annonser eller sponsring kräver betalnivån först. | — |

**Möjligheten som planen missar:** BBO blev medlemsklubb i augusti 2026 med sex
gratisgivar om dagen ([BBO](https://news.bridgebase.com/2026/08/13/bbo-is-becoming-a-members-club/)),
Funbridge ger två ([funbridge.com/offers](https://funbridge.com/offers)). rebidz
ger obegränsat, utan annonser och spårning, i just det system den engelskspråkiga
världen spelar — och engelskan är redan byggd. Det är ett erbjudande som går att
säga i en mening. Rätt jämförelseklass är Cuebids och IntoBridge, inte BBO.

**Där din plan har rätt:** Funbridge-modellen först · tävlingarna före borden ·
sidan "Så bjuder rebidz" · den strukna klubbtopplistan · ingen spårning ·
engelskan.

### 5.2 Upplevelse och grafik (sett live)

Sammanvägt enligt Nielsens tio tumregler: **28 av 40** — bra, med tydliga luckor
i konsekvens (2 av 4) och felåterhämtning (2 av 4).

| # | | Fynd | Förslag |
|---|---|---|---|
| U1 | V | **Första klicket för en ny besökare slutar i en vägg.** Överst på startsidan står tre tävlingar; alla tre leder till "Logga in" utan att visa något av det som finns bakom. | En huvudhandling ("Spela en giv nu"), och låt gästen se dagens topplista och spela bricka 1 innan kontot krävs. |
| U2 | V | **Datorbordet är mobilbordet uppskalat.** Träkarlen ligger som sidovända högar vid vänsterkanten med roterade index (tian läses som "0"), medan 80 % av filten är tom. Målgruppen 55–75 år sitter ofta vid dator eller platta. | Egen layout över ~900 px: träkarlen rättvänd upptill, större stickyta. |
| U3 | V | **Rondgenomgången har textfel som undergräver just vallgraven.** I en enda giv: "singelutspel" tre gånger om sista kortet i en färg mitt i spelet · "Ni stannar i 3sang" när motståndarna spelar kontraktet · ett pass förklarat med rå simuleringsdata ("Av 24 händer … P -212 · X -212 · 3♠ -325") · "(trolig tolkning)". | Ett textsvep med vakt. |
| U4 | V | **Facit når bara från stick 5** ("tidigare lägen är för tunga att lösa exakt"). Utspelet och de första sticken — de mest lärorika besluten — får ingen dom. Den snabba lösaren finns redan i appen men används inte här (se S4). | Byt lösare i genomgången. |
| U5 | P | **Kontraktsraden säger inte vem som spelar kontraktet**, och "mål 9" visas även när du försvarar (då är ditt mål 5). | Visa "3NT av Öst" och eget mål. |
| U6 | P | **Tre stavningar av samma sak:** "HCP 10" vid bordet, "hp" i budvisningen, "HP" i resultatet. Även "bjuder"/"budar", "Så bjuder datorn"/"Så bjuder rebidz" och engelska "Auto Claim" i svensk text. | Ordlista + svep. |
| U7 | P | **Budstödet är på som standard** och visar motorns bud med en liten prick utan förklaring. För en erfaren spelare är det facit i förväg. | Fråga vid första given, eller av som standard. |
| U8 | P | Stickräknaren nollas bakom resultatrutan ("NS:0 ÖV:0" efter färdig giv) · ⋮-menyn stängs inte med Escape · samma sidtitel på alla sidor · sidfotens länkar är 28 px höga. | Småfix. |
| U9 | P | **Skärmläsare:** korten saknar namn, dialogerna saknar fokusfälla, bottarnas kort läses inte upp. Kvar sedan granskningen i augusti. | Se K9. |

**Grafiken i övrigt håller.** Startsidan, ordmärket, guldlinjerna och ljust läge
är genomarbetade och egna. Jag föreslår ingen ny facelift — bara datorbordet.

### 5.3 Budmotorn

Ostörda standardlägen sitter (Stayman, överföringar, Puppet, Drury, Ogust, NMF,
DONT). I ett stickprov på 60 slumpgivar hade 8–10 ett fel som en expert ser
direkt — och inget av dem fångas av något befintligt test. Det är ett litet urval,
men det säger att rapportflödet bara provtar en liten del av felen.

| # | | Fynd | Belägg (kontrollerat i kod) |
|---|---|---|---|
| B1 | K | **Kravnivån har två sanningskällor.** Samma bud läses som krav eller ej krav beroende på en osynlig etikett. Stört 2♣ → öppnarens 3♣ passas av partnern, fast boken §7.9 säger krav. | `rules.ts` rad 660: `'stört 2♣: egen färg': 'ej-krav'`; rapport #210 |
| B2 | K | **Slam utan två nyckelkort.** Kaptenen räknar med det höga alternativet i essvaret och bjuder 6♥ utan två ess. | Granskarens sond, frö 41000054; `slam-auction.ts` rad 859–862 |
| B3 | V | **Reservregeln bjuder mot sin egen förklaring.** 1♦–1♠–1NT–2♠ höjs till 4♠ medan förklaringen säger "öppnaren får passa". | Rapport #204; regeln `partner-färg` |
| B4 | V | **Stark hand passar partnerns inkliv.** Passet har ett regelnamn och syns därför inte för sunt förnuft-sonden. | `overcalls.ts` rad 408–419; frö 41000011 |
| B5 | V | **Öppning via totalpoäng saknar hp-golv.** Villkoret är `p >= 12 || tp >= 12`, så en svag hand med lång färg kan öppna på ettläget fast förklaringen lovar 12+. | `openings.ts` rad 147 |
| B6 | V | **Mätspåret har somnat.** Senaste revisor före i dag: 2026-09-15. Betydelsesvepet var rött på störda auktioner när det senast kördes (oktober) och ligger utanför grinden. | Filtiderna i `revisor-output/` |
| B7 | V | **"Ordningen spelar ingen roll" stämmer inte.** Tabellen har 90 rader där första träff vinner, plus fem förlager som skriver om historiken. Det är en prioritetskedja — bättre inramad än den gamla, men ingen vakt mäter om en ny rad skuggar en gammal. Påståendet står i `docs/status.md` och är mitt eget från motorbytet; det var för starkt. | `auction-decide.ts` rad 3529–3595 |
| B8 | V | **Boken har blivit en logg.** De paragrafer användaren läser innehåller 277 hänvisningar till felrapporter och ägarbeslut, och översikten är inaktuell på tre punkter. Ett konventionskort på en sida saknas. | `docs/budsystem.md` §1–8, `docs/oversikt.md` |
| B9 | P | Platshållartext når användaren ("Motorn hittar inget tydligt återbud (förenkling)") · språkfel ("1 keycards") · två röster i förklaringarna. | Stickprovet |

**Medvetna val, inte fel** — men de måste synas på "Så bjuder rebidz", eftersom
en klubbspelare annars tror att det är buggar: Jacoby 2NT på tre trumf (ditt
beslut 2026-09-28), öppning på 11 hp med femkorts högfärg.

**Bygg inte:** valbara konventioner (varje val dubblar testytan), XYZ, Kickback,
Leaping Michaels, lågfärgsöverföringar.

### 5.4 Spelmotorn

Bottarna spelar i tre skikt: utspel efter doktrin, **stick 1–5 på en kedja av
cirka 90 tumregler**, och simulering först när åtta kort återstår. Gränsen på
åtta kort är ett arv från den gamla, långsamma lösaren och motiveras inte längre.

| # | | Fynd | Belägg |
|---|---|---|---|
| S1 | K | **Given avgörs i stick 1–5, och där simuleras ingenting.** Granskarens mätning på 80 givar: spelförarsidan tappar 63 stick med tumreglerna mot 24 med simulering. Kostnad: median 125–150 ms per kort vid tolv kort. | `play-bot.ts` rad 3160; mätskript i arbetsmappen (indikation, inte en S-mätpunkt) |
| S2 | V | **Försvaret hjälps inte av ren simulering** (30 → 29): handmodellen läser inte spelförarens linje eller längdmarkeringar. Cirka 28 av 35 spelrapporter gäller motspel — det är partnern Nord användarna klagar på. | Samma mätning; ärendena |
| S3 | V | **Ingen stående nettomätning.** Senaste mätpunkt i S-serien är från oktober; decemberpaketet (§8.13c, §8.15–§8.19) är aldrig nettomätt. Regressioner syns först som nya rapporter. | `docs/speldiagnos.md`, `docs/historik.md` |
| S4 | V | **Två lösare i drift.** Rondgenomgångens dom, facit och solo-claim kör den långsamma lösaren — därav "för tung att räkna". Den snabba (WASM) ligger redan i appen. | `rond-dd.ts` rad 84, `usePlayTable.ts` rad 504 |
| S5 | P | Ingen kikvakt för spelet (ärligheten vilar på kodläsning); två `it.todo` öppna sedan oktober. | `docs/bevaka.md` |

**Realistiskt tak:** stark klubbnivå i spelföring och ett försvar utan grova fel.
Argine-klass är inte realistiskt — och inte det som saknas.

### 5.5 Tävlingens integritet, säkerhet och personuppgifter

| # | | Fynd | Belägg |
|---|---|---|---|
| K1 | K | **Ett claim utan spelade kort godtas.** Servern kräver bara att stickantalet ryms i "tagna + återstående". Granskaren provade mot serverns egen kod: 7NT, noll kort, 13 stick → godkänt. Nattgranskningen hoppar över inskick utan kort. | `validera.ts` rad 131–135 (läst av mig); `tavlingsgranskning.ts` rad 83 |
| K2 | K | **Inskicket saknar tak.** Bricknumret kontrolleras bara som "ett tal", okända brickor ger nya rader, och hela inskicket (upp till 1 MB) sparas även när det avvisas. Ett konto kan fylla gratisdatabasen på under en timme — då stannar registrering, inskick och bord. | `skicka-in.ts` rad 31, 82, 149–165 (läst av mig) |
| K3 | K | **Personuppgifter ligger öppet i ärende #108**: en inklistrad mejltråd med e-postadresser (bekräftat) och enligt granskaren namn, telefonnummer och adress. Repot är publikt. | `gh issue view 108` |
| K4 | V | **Ångra i tävling ger en tjuvtitt per kort.** Ångra tar tillbaka även bottarnas svar, och låses upp igen vid nästa egna kort. Ditt beslut 2026-10-27 gällde feltryck — i en jämförelsetävling blir det en fördel. | `play-undo.ts` rad 1–6 (läst av mig; inte provat inloggad) |
| K5 | V | **Alla fyra händer lämnas ut utan inloggning** från `/api/dagens-tavling`. Med det öppna repot kan den som vill räkna fram facit och bottarnas kort. Godtagbart för en vänskaplig tävling — inte för priser eller ranking. | Dokumenterat som "Nivå 1" i `docs/beslut-b-plan.md` |
| K6 | V | **Inskicket bär ingen tävlingsdag.** En flik som stått öppen över midnatt bränner dagens bricka, och en spelare på gammal appversion kan få ärliga brickor avvisade efter en budändring. | `skicka-in.ts` rad 103 |
| K7 | V | **Bara ett av säkerhetshuvudena finns** (HSTS). Skydd mot inbäddning och skriptinjektion saknas. | `curl -sI https://rebidz.com`; `vercel.json` |
| K8 | V | **Anonyma rapporter blir publika ärenden i ditt namn**, direkt och utan granskning. Stödet för ett privat ärende-repo finns redan (`RAPPORT_REPO`) men är inte påslaget. | `rapport.ts` rad 65–67 |
| K9 | P | Bordens givfrö är 32 bitar (går att räkna fram ur egna kort) · serverfel skickar databasens feltext till klienten · GitHubs tre skydd (hemlighetssökning, push-skydd, Dependabot) är avstängda. | `bord-motor.ts` rad 68–70; `gh api` |

### 5.6 Drift

| # | | Fynd |
|---|---|---|
| D1 | V | **Ingen backup.** Ett felkört SQL i panelen går inte att ta tillbaka. Migrationerna körs för hand, så databasen kan ha glidit från repot utan att det syns. |
| D2 | V | **Ingen larmklocka.** Ligger inloggningen nere får du veta det av en användare. Kraschar appen i någons webbläsare rapporteras ingenting. |
| D3 | V | **Nattkedjan hänger på GitHubs schema**, som kommer 4–17 timmar sent. Stjärntävlingen kördes efter veckostart två av fem veckor. GitHub stänger dessutom av scheman efter 60 dagar utan aktivitet i repot — en paus på två månader stoppar bottar och tävlingar. |
| D4 | V | **Realtiden vid vänner-bordet levererar troligen ingenting** (stark slutledning, inte bekräftad): policyn läser en tabell användaren saknar rätt till, så all synk går på frågan var 2,5 sekund. Det förklarar "lagg och fördröjning" i #200 och kostar cirka 5 760 anrop per bordstimme. |
| D5 | P | **Vad brister först vid tillväxt:** registreringsmejlen (100 om dagen), vänner-bordens anrop, och databasen — inskicken gallras aldrig. |

### 5.7 Kod, tester och prestanda

| # | | Fynd | Belägg |
|---|---|---|---|
| C1 | V | **Hela budmotorn laddas på startsidan** — 228 kB (komprimerat) som startsidan inte använder, via en enda importrad i "Tyck till"-knappen. Jag mätte samma sak live: 225 kB hämtat innan något ritas. | `TyckTill.tsx → build.ts → tavlingsgranskning.ts` |
| C2 | V | **Tre filer har vuxit ur en arbetssession.** Betydelselagret (412 kB), beslutstabellen (228 kB) och spelboten (195 kB) är också de tre mest ändrade. Jag kan inte läsa dem hela — jag arbetar via sökning och utdrag och kan missa en gren som säger emot. Det är en trolig delorsak till B3 och B7. | `wc -c`; `git log` |
| C3 | V | **Två parallella styrningar av spelbordet.** Tävlingen delar bord med solospelet (bra), men vänner-bordet har en egen på 1 280 rader; tangentbordshanteringen är kopierad ordagrant. | `Play.tsx`, `BordSpel.tsx` |
| C4 | V | **Ingen granskare av React-mönster och inget test i riktig webbläsare.** Safari, pekskärm och layout fångas bara av din telefon. | `package.json` |
| C5 | P | Budsystem-sidan skickar båda språkens böcker plus ändringsloggen (2–3 gånger för mycket) · appen förladdar 6,9 MB · två tester står för 40 % av testtiden lokalt · `CLAUDE.md` är 22 byte från vaktens tak · två höga varningar i ett beroende (löses med en patch). | `npm run build`; `npm audit --omit=dev` |

### 5.8 Arbetssättet

- **Rapportflödet är två till fem personer och styr systemet.** Av de 40
  rapporter som har avsändare kommer 25 från en extern expert och 10 från dig.
  Decembertoppen (74 ärenden) är till största delen en person. Flödet ska
  behållas — men vägas mot mätning, annars formas systemet efter en spelstil.
- **Bygge har ersatt värvning.** Sex månaders högt tempo, 21 versioner på sex
  veckor, nästan bara motordetaljer — och ingen punkt i kartan handlar om att
  hitta spelare.
- **Dokumenten har glidit på tre ställen** trots vakten (`bridge-dds` kallas
  dev-beroende, Lebensohl sägs vara frånkopplad, "ordningen spelar ingen roll").
  Alla tre är mina formuleringar.

## 6. Utförandeplan

Bestämd ordning, en etapp i taget (järnregeln gäller). Varje etapp slutar med att
jag visar läget och du säger "kör" eller ändrar. `/felrapporter` fortsätter
parallellt men med tak — se §8, beslut D.

| Etapp | Innehåll | Fynd | Insats | Kräver ditt beslut |
|---|---|---|---|---|
| **0. Täta** | Claim prövas mot double dummy på servern · tak på bricknummer och lagrad storlek · tävlingsdag i inskicket · säkerhetshuvuden · ångra i tävling bara tills nästa kort visats | K1, K2, K4, K6, K7 | 1–2 sessioner | K4 (ändrar ditt beslut 10-27) |
| **1. Första intrycket** | Motorn ur startsidan + vakt · boken per språk utan ändringslogg · typsnitten · titel och delningstext · rondgenomgångens textfel · enhetliga ord · småfixarna i U5–U8 · beroendepatchen · rättade dokument | C1, C5, U3, U5–U8, M5 (texten) | 1–2 sessioner | Nyhetstext |
| **2. Mätning på schema** | Veckojobb: revisor, betydelsesvep, sunt förnuft, spelstyrka (ny motor mot gammal), med trendrad · överlappsmätare för tabellen · nattlig backup · upptidskoll · nattkedjan väcks av Vercel i stället för GitHub · fem veckotal i ägarrapporten | B6, B7, S3, D1–D3 | 2 sessioner | Var backupen lagras |
| **3. Budmotorns förtroendefel** | En sanningskälla för kravnivå (med betydelsesvepet som grind) · spärr mot essfråga utan täckning · reservregeln lyder förklaringen · hp-golv på totalpoängvägen · advancerns starka hand | B1–B5 | 3–4 sessioner | B1 (stört 2♣), B5 (exempelhänder visas först) |
| **4. Simulering i stick 2–5** | Fönstret vidgas till tolv kort, först spelförarsidan: regeln föreslår, simuleringen har veto · snabba lösaren i rondgenomgång, facit och claim · kikvakt för spelet | S1, S4, S5, U4 | 2–3 sessioner | — |
| **5. Fokus** | Ny första skärm med en huvudhandling och gästprov · menyn till fyra val (Spela · Tävla · Träna · Systemet) · positioneringen i titel, Om och delningstext · konventionskort på en sida | M1–M4, U1, U7, B8 | 2 sessioner | A, B, C |
| **6. Värvning** | Engelsk lansering (tre forum, landningstext, film) · systemboken som sökbara sidor · en klubbpilot som kurs | M5, M6 | Mest din tid | E, F |
| **7. Hållbarhet** | Dela de tre jättefilerna, en familj per session med noll ändrade bud som bevis · gemensam bordsstyrning · React-granskare i grinden · tre röktester i riktig webbläsare · datorbordets layout · skärmläsarstödet | C2–C4, U2, U9 | 6–8 sessioner, utspritt | — |
| **8. Försvaret** | Handmodellen läser spelförarens linje och längdmarkeringar | S2 | 2–3 sessioner | — |

**Varför den ordningen:** etapp 0 för att inget ska kunna gå sönder när fler
kommer · etapp 1 för att den är billig och syns direkt · etapp 2 **före** 3 och 4
för att vi annars inte kan bevisa att de hjälpte · etapp 5 före 6 för att
värvning till en otydlig produkt är bortkastad · etapp 7 utspridd, eftersom den
inte märks av någon användare men avgör om projektet håller i två år till.

## 7. Ägarsteg — sådant bara du kan göra

**I dag (tio minuter):**
1. **Rensa ärende #108** — redigera bort mejltråden och radera redigerings-
   historiken (pilen bredvid "edited" → "Delete revision from history").
2. **GitHub → Settings → Code security:** slå på Secret scanning, Push protection
   och Dependabot alerts.

**Den här veckan:**
3. **Privat repo för rapporterna:** skapa det och sätt `RAPPORT_REPO` i Vercel.
   Jag anpassar `/felrapporter` och integritetstexten.
4. **Supabase:** kör Security Advisor · kontrollera att e-postbekräftelse är på,
   att lösenordslängden är minst 8 på servern, att bara `https://rebidz.com/**`
   är tillåten återlänk · se hur nära mejltaket ni ligger · se databasens storlek.
5. **Realtiden (D4):** kör i SQL-editorn `set role authenticated; select count(*)
   from public.table_events;` — blir svaret "permission denied for table
   table_seats" är realtiden död och jag skriver migrationen.
6. **Vercel:** kontrollera utgångsdatum på de två GitHub-nycklarna och sätt en
   anropsgräns på `/api/*` i Firewall.

## 8. Dina beslut — med min rekommendation

| | Fråga | Min rekommendation |
|---|---|---|
| **A** | Ny positionering: "Gratis 2 över 1-träning med en partner som förklarar varje bud"? | **Ja.** Då blir 2/1 produkten i stället för hindret. |
| **B** | En daglig tävling i stället för två? | **Ja, på prov:** MP varje dag, IMP som veckodagsvariant. Sex spelare i ett fält är bättre än fyra och tre. |
| **C** | Frysa vänner-bordet (bara underhåll, ingen pushnotis, inget nytt claim-lager)? | **Ja** — efter att D4 är lagad. |
| **D** | Tak för felrapporter och detaljval: högst en tredjedel av tiden? | **Ja.** Resten går till planen ovan. |
| **E** | Engelsk lansering som första värvningssteg, före klubbjakten? | **Ja.** Där finns både systemet och luckan. |
| **F** | Systemboken som sökbara sidor (kräver nytt byggsteg, inget routerbyte)? | **Ja**, i etapp 6. |
| **G** | Kräva inloggning för att hämta tävlingsgivarna (K5)? | **Ja.** Billigt, och stänger den enklaste fuskvägen. |
| **H** | 2027 som gratis passionsprojekt — ingen betalning förrän 200 aktiva i veckan? | **Ja.** Vid 200 aktiva och 2 % betalande blir intäkten lägre än kostnaden för att få ta betalt. |

**Tagna beslut:**
- **C — uppskjutet (ägaren 2027-01-02).** Ägaren sa först "frys", och ändrade sig
  samma dag: tre förbättringar av vänner-bordet (äkta väderstreck · alert ·
  slutrapport, `docs/bord-plan.md`) byggs FÖRE planen här. Frysfrågan ställs på
  nytt när de är klara.

**Där jag säger emot mig själv eller granskarna:** marknadsgranskaren vill stryka
klubbspåret helt. Jag håller inte med — en enda klubb med en engagerad lärare och
en sexveckorskurs "lär dig 2 över 1" är billig att pröva och ger det appen saknar
mest: tio personer som spelar samma dag. Men som *pilot*, inte som jakt.

## 9. Vad vi slutar med

- Nya ytor: vänner med pushnotis, nästa claim-lager, fler tävlingsformer.
- Fler konventioner. Systemet är brett nog; det är för ojämnt, inte för smalt.
- Att laga rapport för rapport utan att mäta helheten efteråt.
- Att beskriva rebidz som "den svenska bridgeappen".
- Fler ägarbeslut inskrivna i boktexten — de hör hemma i ändringsloggen.

## 10. Fem tal att följa varje vecka

Läggs i ägarrapporten i etapp 2:

1. Nya konton.
2. Andel nya som spelar klart tolv givar inom sju dagar.
3. Återkomst vecka till vecka.
4. Människor per daglig tävling.
5. Språkfördelning.

**Första mål, 90 dagar:** 30 aktiva i veckan med 40 % återkomst, och minst tio
människor i samma dagliga fält. Motorn mäts för sig: exakt rätt kontrakt och
snittförlust (revisorn), spelförarstick ny motor mot gammal (spelstyrkan).

---

*Underlag: granskarnas sonder, mätskript och råloggar ligger i sessionens
arbetsmapp och är inte incheckade. Revisorkörningen i dag skrev över den
gitignorerade `revisor-output/latest.json`; septemberkörningen finns kvar som
`revisor-efter-puppet.json`.*
