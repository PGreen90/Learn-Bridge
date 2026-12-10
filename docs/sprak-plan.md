# Språkplanen — rebidz på engelska, och redo för fler språk

> **PROJEKTET ÄR KLART & LIVE 2026-12-10** (etapp 0–7; v1.0.18 `78aaaac`).
> Kvar som egna NU-beslut: avsnittet "Efteråt" nedan.
>
> **Ägarbeslut 2026-12-09:** projekt engelska startar som NU. Engelska först;
> fler språk senare (vilka är inte bestämt). Det här dokumentet är **planen** —
> inget är byggt. Varje etapp slutar i en grind där Claude stannar, visar läget
> och tar besluten med ägaren (samma arbetssätt som `beslut-b-plan.md`).
> Ersätter "Fas 5" i `konkurrensplan.md` och raden "Engelska som andra språk" i
> `senare.md`.

---

## 1. Målbilden — så ser det ut när det är klart

**För en engelsk besökare:**
- Hen öppnar rebidz.com och möts **direkt av engelska** — appen läser
  webbläsarens språk. Svensk webbläsare → svenska, allt annat → engelska.
- Hela appen är engelsk: menyn, spelbordet, budlådan, budförklaringarna,
  budhjälpens resonemang, bottarnas motiveringar, tävlingarna, topplistorna,
  "Play with friends", träningen, motspelet, kontosidorna, e-posten och
  **systemboken** (Bidding system-sidan).
- **Inget halvsvenskt.** Engelska slås inte på för allmänheten förrän hela flödet
  är engelskt. Ett gränssnitt som byter språk mitt i en mening är sämre än inget.

**Språkväljaren (där den syns):**
- **Inställningar** får en ny första rad: **Språk / Language** med knapparna
  `Svenska` · `English` — samma utseende som "Läge" (ljust/mörkt) i dag.
  Byter direkt, utan omladdning.
- **Inloggning och Registrera** får en liten länk högst upp ("English" /
  "Svenska"), eftersom en ny användare börjar där och inte hittat
  Inställningar än.
- **Inga flaggor.** Flaggor betyder länder, inte språk (engelska är inte "UK"),
  och de skalar dåligt till fler språk. Språkets eget namn i stället.
- Inloggad användare: valet sparas också på **kontot** — samma språk på mobil
  och dator, och servern vet vilket språk e-post (och senare pushnotiser) ska ha.

**Det som INTE ändras:**
- Adressen: rebidz.com, samma sidadresser (`#/motspel` osv.) på alla språk —
  adresserna är interna nycklar, inte text. Delade länkar fungerar oavsett språk.
- Tävlingarna: samma givar och **samma topplista** för alla språk. En svensk och
  en engelsk spelare tävlar mot varandra.
- Bottarnas namn (Gunnar52, Lasse68, Emma03), spelarnas egna namn.
- Kortsymbolerna och valörbokstäverna — appen visar redan A K Q J.
- Budsystemet: samma 2/1, samma motor, samma beslut. Bara orden byts.

---

## 2. Läget i dag (kartlagt 2026-12-09)

Var den svenska texten bor, ungefär i storleksordning:

| Del | Var | Storlek / anmärkning |
|---|---|---|
| **Systemboken** | `docs/budsystem.md`, renderas live på Budsystem-sidan | appens största text (`wc -l docs/budsystem.md`) |
| **Motorns texter** | budförklaringar i `auction-meaning.ts`, beslutsförklaringar i `auction-decide.ts` och fortsättningsmodulerna, bottarnas spelmotiveringar i `play-bot.ts`, träning/motspel i `traning.ts`/`speltraning.ts` | den största koddelen — mallsträngar med färg/hp inbakat |
| **Sidor och komponenter** | `src/pages/`, `src/components/`, t.ex. menyn i `Layout.tsx`, `Settings.tsx` | rak text, lättast att flytta |
| **Servern** | `api-src/` (t.ex. `bord.ts`) skickar felmeddelanden som svensk text (`fel: '…'`) | ska bli felkoder |
| **Nyheterna** | `src/lib/nyheter.ts` | ny text skrivs på båda språken framåt |
| **Juridik** | `Integritet.tsx`, `Villkor.tsx` | engelsk version kräver ägarens godkännande |
| **Utanför koden** | Supabase e-postmallar (bekräfta konto, glömt lösenord), PWA-namnet i `vite.config.ts`, `index.html` (`lang="sv"`), filmen | var för sig |

Rad-räkning av kodrader som bär svensk text i strängar (grov övre gräns — fångar
även en del kommentarer):

```
git ls-files 'src/*.ts' 'src/*.tsx' 'api-src/*.ts' | grep -vE '\.test\.|\.probe\.' | xargs grep -hcE "['\"\`][^'\"\`]*[åäöÅÄÖ]" | awk '{s+=$1} END {print s}'
```

**Bra utgångsläge:** valörerna är redan A K Q J (`handText.ts`), buden visas
redan som `NT`/`Pass`/`Dbl`/`Redbl` (`BidLabel.tsx`), och regelnamnen (`rule`)
är interna nycklar som aldrig behöver översättas.
**Svårare:** motorns förklaringar är byggda som svenska mallsträngar mitt i
logiken, och boken är levande — den ändras vid varje regeländring.

---

## 3. Arkitekturen — hur språken byggs in

### 3.1 En egen, typad textkatalog (ingen ny npm-modul)
Samma linje som vår egen DDS-lösare: liten, egen, utan beroenden.
- En katalog per språk i en ny mapp `src/i18n/`: en svensk och en engelsk fil,
  plus en liten kärna (aktivt språk, hook för React, hjälpare för tal och datum).
- **Svenskan är källan.** Den engelska filen måste ha **exakt samma nycklar** —
  TypeScript kräver det. En saknad översättning blir ett **kompileringsfel**,
  och `npx tsc` ligger redan i deploygrinden. Ingen engelsk användare kan alltså
  någonsin få se en saknad text.
- **Hela meningar med platshållare**, aldrig hopklistrade bitar:
  `'{färg} — fyra kort i partnerns nya färg, 10–12 hp. Ej krav.'` blir en
  funktion med parametrar per språk. Ordföljden får skilja mellan språk.
- **Plural** via webbläsarens inbyggda `Intl.PluralRules` (1 trick / 2 tricks),
  **tal och datum** via `Intl` med det aktiva språket. Ingen handskriven
  "s"-logik.

### 3.2 Motorns texter — förklaringen skapas på det aktiva språket
Motorn räknar fram förklaringen när budet görs (i webbläsaren, ibland i en
webworker). Där mallsträngen står i dag anropas i stället katalogen med samma
parametrar. Motorn får veta språket vid start (webworkers får det med i
meddelandet). Logiken, regelnamnen och alla beslut rörs inte.
- **Tester:** alla befintliga tester körs på svenska som i dag (inga ändrade
  facit). Svepriggen för budförklaringar får ett engelskt läge som kör tusentals
  givar och larmar om en förklaring innehåller å/ä/ö, `undefined` eller en tom
  platshållare.

**Ägarbeslut 2026-12-09 (väg B, "låg risk för fel är den bästa vägen"):** motorns
meningar flyttas INTE till katalogen. Där en mening byggs står båda språken på
plats: `tx({ sv: `…`, en: `…` })` (`src/i18n/tx.ts`), med samma variabler —
logiken rörs inte, TypeScript kräver engelskan, ett framtida språk faller
tillbaka på engelska. Regelnamnen (`rule`) förblir svenska nycklar; rubriken på
andra språk slås upp i `src/lib/engine/regelnamn/` (en fil per familj).
Webworkerna får språket i varje meddelande (`sattSprakIWorker`). Spärrhaken för
motorn är `engelska-svep.test.ts` (300 givar på engelska: inga trasiga texter,
buden identiska på båda språken, och taken i `engelska-svep-tak.json` — svenska
texter och regelnamn utan rubrik — får bara sjunka). Mönsterfil: `openings.ts`.

### 3.3 Servern skickar koder, inte meningar
`api-src/` slutar skicka svenska felmeningar. Den skickar en kod
(`'redan-vid-bord'`) och klienten översätter. Vid vänner-bordet kan då en
svensk och en engelsk spelare sitta vid samma bord och var och en se sitt
språk. Det gamla textfältet ligger kvar under övergången, så gamla klienter
inte går sönder.

### 3.4 Boken — en bok per språk, och de kan inte glida isär
- `docs/budsystem.md` förblir den svenska boken; den engelska blir
  `docs/budsystem.en.md` med **samma paragrafnummer** (§4.3b är §4.3b på båda).
- **Paritetsvakten** (ny del av dokumentvakten, i deploygrinden): båda böckerna
  måste ha samma §-rubriker i samma ordning. En regeländring som bara skrivs in
  på svenska stoppar alltså publiceringen.
- **Arbetsregeln ändras:** varje regeländring skrivs in i BÅDA böckerna. Det är
  den största långsiktiga kostnaden i hela projektet (se §7) — Claude skriver
  båda, ägaren läser den svenska som i dag.

### 3.5 Förberett för fler språk (utan att veta vilka)
- **En lista med språk på ett ställe** (kod + eget namn): `sv` Svenska,
  `en` English. Ett nytt språk = en rad i listan + en katalogfil + en bok.
  Språkväljaren, detekteringen och kontot läser listan.
- **Engelska är reservspråket.** Svenska och engelska måste vara kompletta
  (kompileringsfel annars). Ett framtida tredje språk får vara ofullständigt
  under bygget — saknad text visas då på engelska — och slås på för
  allmänheten först när det är komplett.
- **Bridgeorden ligger i katalogen**, inte i koden: väderstrecken (N/Ö/S/V →
  N/E/S/W), "Pass"/"Dbl", sang-förkortningen och — för framtiden —
  valörbokstäverna (franska skriver R D V, tyska K D B). Engelska använder de
  bokstäver appen redan visar.
- **Pseudospråket** (endast för utvecklaren): ett låtsasspråk som visar varje
  text förlängd med 40 % och med accenter (`[Ŝéťťîñĝš ~~~~]`). Det avslöjar på
  en skärmdump både kvarglömd hårdkodad text (den syns som vanlig text) och
  knappar som spricker när texten blir längre — tyska och finska är längre än
  engelska. Det här är det viktigaste verktyget för "redo för fler språk".
- **Spärrhaken** (ny vakt i testsviten): ingen ny fil får innehålla svensk
  gränssnittstext utanför katalogen. Filer som inte är flyttade än står på en
  undantagslista som bara får krympa. Så kan ingen ny hårdkodad svenska smyga
  in medan vi flyttar ut den gamla.
- **Medvetet utanför:** höger-till-vänster-språk (arabiska, hebreiska) skulle
  kräva att hela layouten speglas — ett eget projekt om det någonsin blir
  aktuellt. Vi förbereder inte för det nu.

### 3.6 Vad som inte översätts
Kodkommentarer, interna regelnamn, utvecklarverktyg (hålfinnaren, sonder),
ägarrapporterna, alla `docs/` utom boken och snabbreferensen, felrapporterna på
GitHub (Claude läser engelska rapporter lika bra). Bottarnas namn.

---

## 4. Etapperna

Allt landar på `main` löpande, bakom en dold flagga: engelska syns bara med
`?lang=en` i adressen eller pseudospråket — svenska användare märker inget
förrän etapp 7. Ingen långlivad gren.

### Etapp 0 — Grundbesluten och ordlistan (inget kod)
- Grindbesluten i §5 tas.
- **Ordlistan** `docs/ordlista-en.md`: den låsta översättningen av bridgeord och
  appens egna namn (hp → HCP, utgångskrav → game forcing, inkliv → overcall,
  upplysningsdubbling → takeout double, träkarl → dummy, spelförare → declarer,
  sang → notrump, i zon → vulnerable, bricka → board, topplista → leaderboard,
  Dagens tävling → ?, Veckans stjärntävling → ?). All översättning följer den, så
  samma sak alltid heter samma sak.
- **Grind:** ägaren godkänner ordlistan och produktnamnen.

### Etapp 1 — Ramverket — KLAR 2026-12-09 (grinden godkänd)
- Katalogkärnan, språklistan, detekteringen, språkväljaren i Inställningar,
  `<html lang>` som följer språket, `Intl`-hjälparna, pseudospråket,
  spärrhaken.
- Bevis: menyn och Inställningar fungerar på båda språken; pseudospråket visar
  allt som är kvar att flytta.
- **Grind:** ägaren provar språkbytet på telefonen (rebidz.com/?lang=en, sedan
  Inställningar → Svenska för att gå tillbaka).

**Så blev det (2026-12-09):**
- Kärnan: `sprak.ts` (aktivt språk i en modulvariabel + `useT()`/`t()`,
  flaggan, detekteringen, `Intl`-hjälparna), `sv.ts` (källan, typen
  `Katalog`), `en.ts`, `katalog.ts` (pseudospråket + `medReserv` för
  ofullständiga framtida språk). Tester: `sprak.test.tsx`.
- Brytaren `SPRAKVAL_PUBLIKT = false` i `sprak.ts` = engelskan dold. Etapp 7
  slår om den.
- Språkvalet sparas i webbläsaren under en egen nyckel, så "Nollställ framsteg"
  byter inte språk på någon.
- Spärrhaken: `sparrhake.test.ts` + taklistan `sparrhake-undantag.json` (filer
  som inte är flyttade än, med antal svenska rader som tak som bara får sjunka).
  Gäller .tsx-filerna; motorns .ts-filer kommer in i etapp 4. Antal filer kvar:
  `node -e "console.log(Object.keys(require('./src/i18n/sparrhake-undantag.json')).length)"`.
- **Flyttat till etapp 6:** kontokolumnen för språk. Den gör nytta först när
  e-post och notiser ska ha rätt språk, och en databasändring medan engelskan är
  dold vore risk utan vinst.
- **Fynd — ägarfråga:** menyraden på datorskärm bryts redan i dag till TVÅ rader
  på svenska (raden behöver ~930 px, sidhuvudet ger ~890 px; mätt 2026-12-09 vid
  1024 och 1440 px). Den engelska raden behöver ~1020 px. Lagas inte i etapp 1
  (utseendet på svenska ska inte ändras utan ägarens beslut).
  **LÖST 2026-12-09 (ägarbeslut "bredda"):** sidhuvudet max-w-7xl + länkarna
  px-2 under 1280 px. Svenska: en rad på alla datorbredder. Engelska: en rad
  från ca 1180 px, två rader under det.

### Etapp 2 — Skalet — KLAR 2026-12-09 (grinden godkänd)
- Allt runt spelet: menyn, startsidan, Om, Inställningar, konto- och
  inloggningssidorna, dialogerna, felsidorna, felrapport/Tyck till, nyheterna
  (nya poster på båda språken; äldre poster visas bara på svenska).
- **Grind:** genomgång med pseudospråket — skalet ska vara rent.

**Så blev det (2026-12-09):**
- Flyttat till katalogen: startsidan, Om, Sidan hittades inte, felskärmen,
  Logga in, Skapa konto, Glömt/Nytt lösenord, inloggningslänken, Mitt konto,
  felrapporten, Tyck till, nyhetsrutan. Även texterna i lib-filerna bakom dem
  (tävlingsstatus och tävlingsnamn, inloggningsfel, namnkontrollen, rapportfel).
- `Rik.tsx`: meningar med fetstil eller länk mitt i ligger HELA i katalogen
  med `{platshållare}`, så översättaren kan flytta ordningen.
- React-krokarna (`useT`, `useSprak`) ligger nu i `hooks.ts`, så `sprak.ts`
  är fri från React och kan användas av motorn och servern i etapp 4.
- Språklänken högst upp på Logga in / Skapa konto (bara när språkväljaren syns).
- Felrapporter och Tyck till får raden **Språk:** så vi ser vilket språk
  rapportören hade.
- Nyheterna: `oversattningar.en` per post. Testet kräver engelska på varje
  post efter 1.0.17; äldre poster visas bara på svenska. Saknas engelska helt
  säger rutan det.
- Filmen (svenskt tal) visas bara på svenska — på Om och i Mitt konto.
- Felkategorierna i felrapporten VISAS översatta men skickas som de svenska
  nycklarna (`t.report.categories`), så issue-etiketterna inte ändras.
- **Flyttat till etapp 3:** serverns felkoder. De svenska `fel:`-texterna
  ligger i `api-src/bord.ts` och tävlingsendpointsen och visas bara på
  sidorna i etapp 3. Rapportmottagarens fel översätts redan i klienten.
- **Kvar till etapp 6:** Integritet och Villkor (juridisk text).

### Etapp 3 — Spelbordet och tävlingarna — KLAR 2026-12-09 (LIVE 12fb7c4; grinden 1–3 godkänd av ägaren samma dag: "Ser bra ut")
- Spela kort, Budvisning, budlådan, claim, rondrapporten, tävlingarna (dagens,
  IMP, stjärntävlingen), resultat och topplistor, granskningen, "Play with
  friends", Budträning och Motspel (sidorna — inte motorns texter).
- Servern: felkoderna (§3.3), flyttade hit från etapp 2.
- **Grind:** ägaren spelar en hel tävling med `?lang=en`.

**Så blev det (2026-12-09):**
- Katalogen delad i områdesfiler under `src/i18n/omraden/` (svenska och engelska
  bredvid varandra): `bridge` (väderstreck, bokstäver, par — delas av alla),
  `table` (spelbordet), `tournament` (tävlingarna), `friends` (borden),
  `training` (Budvisning, Budträning, Motspel), `serverErrors`. En områdesfil
  får INTE importera `sprak.ts` (importcirkel sv.ts → område → sprak.ts → en.ts).
- **Serverns felkoder (§3.3):** `api-src/_lib/fel-svar.ts` — `felSvar(kod)` ger
  `{ fel, kod }` ur samma tabell (`omraden/serverErrors.ts`), så text och kod inte
  kan glida isär. Klienten: `src/lib/backend/serverfel.ts` visar koden på
  användarens språk, annars den gamla texten. Interna fel (saknad nyckel,
  fel metod) har ingen kod. Tester: `api-src/fel-koder.test.ts`,
  `src/lib/backend/serverfel.test.ts`.
- Kodnamn med å/ä/ö bytta till ASCII (`ovning`, `onNasta`, `onOversikt`,
  `onStang`, `onOppna`, `onValj`). `poängsattaGivar` står kvar (fält i serverns svar).
- Flyttat ur motorn eftersom de är rena etiketter: målen i kontraktväljaren,
  kravnivåns etikett, resultatrubriken och poängraden.
- Felrapportens "läge" är kvar på svenska med flit — den läses av ägaren.
- **Kvar till etapp 4 (syns på engelska):** budförklaringarna, bottarnas
  motiveringar, temanas namn och beskrivningar i Budträning/Motspel, rondrapportens
  innehåll, delningstexten (`tavlingShareText`). Sparade resultat (rubriken i
  "Dina senaste givar") visas på det språk de spelades in på.
- **Öppet:** engelska menyraden bryts under ca 1180 px; enheten " %" och "IMP"
  efter tal står som på svenska ("62.5 %") — engelskan skriver normalt "62.5%".

### Etapp 4 — Motorns texter (största kodetappen) — KLAR 2026-12-10 (LIVE 8f3a576; grinden godkänd av ägaren samma dag)
- Budförklaringarna (betydelselagret), beslutsförklaringarna (beslutstabellen
  och fortsättningsmodulerna), budhjälpens resonemang, bottarnas
  spelmotiveringar, träningens och motspelets facit-texter.
- Familj för familj (öppningar → svar → återbud → konkurrens → slam → spel),
  hela sviten grön efter varje familj. Svepriggen i engelskt läge larmar om
  svenska rester.
- **Grind:** ägaren läser ett urval engelska budförklaringar bredvid de svenska
  (som granskningsytan i `budforklaring-katalog.md`).

**Läget (2026-12-10):** grunden byggd (`tx`, `regelnamn/`, språket till
webworkerna, `engelska-svep.test.ts` + taken). **Familj 1 (öppningar och svar)
BYGGD:** `openings`, `responses`, `responses-nt/-preempt/-2c/-2nt/-weak2/-drury`,
`fit-raise`, `gambling-3nt` (LIVE 349aad1). **Familj 2 (återbuden)** LIVE 96494a2: `rebids`,
`responder-rebids`, `nt-systems-on`, `strong-2nt-systemson`. **Familj 3 (beslutstabellen
`auction-decide`) och familj 4 (konkurrensen: `contested-*`, `strong-2c-contested`,
`overcalls`, `overcall-/balancing-/cue-raise-/sen-cue-continuations`, `doubles`,
`double-continuations`, `redubbling`, `preempt-defense-/michaels-/unusual-2nt-/nt-defense-continuations`,
`inverted-minor-contested`, `defense-conventional`, `dont`, `nt-transfer-stord`) BYGGDA
2026-12-10.** Vakten jämför nu bud OCH regelnamn mellan språken (svepet 60 givar,
granskningen 1 500). Granskningsytan
genereras ur riktiga givar (svenska och engelska ur samma auktion):
`$env:ENGELSKA_GRANSKNING='rebids,responder-rebids'; npx vitest run src/lib/engine/engelska-granskning.probe.test.ts`
→ `revisor-output/engelska-granskning-<familj>.md`.
Familj 3–4 LIVE 1536c66. **Familj 5–7 BYGGDA 2026-12-10:** slam (`slam-auction`,
`slam`, `nt-slam`, `rkc-asker-/slam-answer-continuations`, `competitive-slam`),
betydelselagret `auction-meaning` (647 texter), rester (`catch-all-continuations`,
`evaluation`, `unblock`, `resonemang`, `advance-jump-overcall`, `lebensohl`,
`scoring`, `useGame`), kortspelet (`play-bot`, `rond-rapport`, `rond-dd`) och
träningen (`traning`, `speltraning`). **Svepets tak är 0/0:** inga svenska texter
och inga regelnamn utan rubrik i engelskt läge; bud och regelnamn identiska på
båda språken över 1 500 givar. Medvetet svenska: felrapportens `lage`-text
(ägaren läser den), `contract-target.ts` (används bara i test; gränssnittet tar
målen ur katalogen), regelnamnen som nycklar.

**Textläsande logik — alla lagade (2026-12-10):** fit-höjningens inbjudan
(`arInbjudandeHopp`), dubblarens cue-svar (`doublerAnswersCueDelar`), RKC-trumfen
(`rkc-avsikt.ts`, markeras i `rkcAskTurn`), konkurrensslammens trumf
(`competitive-slam.ts`: notering per förklaring + svensk textreserv för sparade
givar), betydelselagrets egna läsningar (`svenskTolkningstext`/`medText`),
budhjälpens konventionsfilter (`resonemang.ts` läser den svenska källtexten),
motspelsträningen (bottens `CardChoice.markering` i stället för motiveringstexten —
hade gjort att markeringsteman aldrig hittade en giv på engelska) och
`MotspelTema` (`betyg` i stället för `startsWith('Samma')`). Historik:

**Fällan som upptäcktes (lagad):** logik som läser förklaringsTEXTEN byter beteende
med språket. `contested-opening.ts` läste `/inbjudande/` ur fit-höjningens text →
regelnamnet hade blivit olika på engelska. Nu en strukturell markering
(`arInbjudandeHopp`). **Två kvar att laga när deras familj görs:**
`double-continuations.ts` (`.replace(/^Partnerns cue är krav – /)` på en annan
förklaring), `MotspelTema.tsx` (`bedomning.text.startsWith('Samma')`),
`competitive-slam.ts` (`fit i|med` på konkurrens-slaminviten). **`rkcTrumfvakt` (familj 3):**
läser nu markeringen i `rkc-avsikt.ts`; reserven `rkcAvsiktUrSvenskText` läser den
svenska texten tills `rkcAskTurn` i `slam-auction.ts` returnerar
`markeraRkcAvsikt({...}, { fråga, placera: trump })` (samma objekt, ingen kopia) —
görs i slamfamiljen, sedan tas reserven bort. Översätts `rkcAskTurn`s text UTAN
markeringen slutar vakten fungera på engelska. **Också:** `evaluation.ts`
`pointsWithFloor().text` är bara svensk; `tpEn` (overcall-continuations) och
`floorTextEn` (contested-opening) är tillfälliga engelska kopior som tas bort när
`evaluation.ts` får `tx`. Svepets
test "buden är desamma på båda språken" fångar fällan i budgivningen.

### Etapp 5 — Boken — KLAR 2026-12-10 (LIVE 1cead4a; grinden godkänd av ägaren samma dag)
> **Byggt:** `docs/budsystem.en.md` (§1–§8; ändringsloggen §9 bara på svenska),
> `docs/oversikt.en.md`, Budsystem-sidan väljer bok efter språk (katalogdelen
> `omraden/book.ts`), Så bjuder rebidz på två språk (`omraden/howRebidzBids.ts`).
> Paritetsvakten `src/docs-bok-paritet.test.ts` är PÅ: samma ##/###-rubriker med
> samma paragrafnummer i samma ordning, och ingen svensk text i den engelska
> boken. Interna noteringar (ägarbeslut, felrapporter, frön, "förr …") är
> utelämnade i den engelska — den beskriver bara vad rebidz spelar.
- `docs/budsystem.en.md` och den engelska snabbreferensen, kapitel för kapitel.
  Budsystem-sidan och Så bjuder rebidz väljer bok efter språk.
- Paritetsvakten (§3.4) slås på när hela boken finns.
- **Grind:** ägaren (eller en engelsktalande granskare) läser två valda kapitel.

### Etapp 6 — Juridik, e-post, appnamn — KLAR 2026-12-10 (LIVE 4cc919f; grinden godkänd av ägaren samma dag: juridiken på båda språken + mejlprovet)
> **Byggt:** kontots språk i `user_metadata.sprak` i stället för en tabellkolumn
> (e-postmallarna når user_metadata men aldrig en kolumn; ingen migration) —
> `src/lib/backend/kontoSprak.ts`: kontot vinner vid inloggning, saknas språk
> skrivs enhetens dit, byte medan inloggad sparas direkt; sätts vid registrering;
> med i GDPR-exporten. Integritet/Villkor i katalogen (`omraden/legal.ts`) på båda
> språken; policyn nämner nu språket (datum 2026-12-10). Fliktiteln och
> sidbeskrivningen följer språket. E-postmallarna: `docs/epostmallar.md` (inlagda i
> Supabase 2026-12-10, standardlänken `ConfirmationURL` behållen). og-taggarna och
> PWA-namnet avgjordes i etapp 7.
- Kontokolumnen för språk (flyttad hit från etapp 1): valet följer med mellan
  enheter och styr e-postens språk.
- Privacy policy och Terms på engelska — **ägaren godkänner** texten (juridik).
- Supabase e-postmallarna på två språk (mallen väljer språk efter kontots
  inställning).
- PWA-namn/beskrivning, `index.html`-texterna för delade länkar.
- **Grind:** ägaren godkänner juridiken; e-post provas med ett engelskt testkonto.
  *Utfall:* juridiken godkänd; ägaren ville inget testkonto — provet blev "Glömt
  lösenord" på ägarens eget (svenska) konto från en engelsk enhet: svensk text,
  rätt länk, kontots språk styr. Den engelska grenen provas skarpt av första
  engelska kontot.

### Etapp 7 — Beta, sedan live — KLAR & LIVE 2026-12-10 (`78aaaac`, v1.0.18)
> **Ägarbeslut 2026-12-10:** ingen beta — live direkt. **Byggt:** brytaren
> `SPRAKVAL_PUBLIKT = true` (`src/i18n/sprak.ts`). Två skydd så ingen befintlig
> svensk användare byter språk av sig själv: (1) en enhet med spår av rebidz
> (`learnbridge:`/`rebidz:`-nycklar eller Supabase-inloggningen `sb-`) får
> svenska, sparat — `befintligEnhet`; nya enheter får webbläsarens språk, också
> sparat; (2) ett konto utan språk (från före etapp 6) är svenskt — svenska skrivs
> dit och gäller även på en engelsk enhet (`kontoSprak.ts`, `byt-och-skriv`).
> Installationsnamnet (PWA) = "rebidz". Förhandsvisningen för delade länkar
> (og-taggarna i `index.html`) förblir svensk — de flesta delningar sker i
> Sverige och skraporna kör inte JS. Nyhet v1.0.18 på båda språken.
- **Beta:** några engelsktalande testare (ägarsteg — ägaren väljer vilka) får
  länken med `?lang=en`. Deras felrapporter är facit.
- **Live:** flaggan tas bort, detekteringen slås på för alla. Nyhet + versionsnummer.
- **Grind:** ägaren säger "kör" till live.

### Efteråt (eget NU-beslut, inte del av det här projektet)
Filmen med engelsk röst (ny inspelning, eftersom skärmen ska visa engelska),
engelsk Facebook-/marknadsföringstext, ett tredje språk.

---

## 5. Grindbesluten — med rekommendation

> **Ägarbeslut 2026-12-09:** A–F och H **godkända enligt rekommendationen**.
> G (produktnamnen) **låst samma dag** i ordlistan `docs/ordlista-en.md` §1
> (Star Tournament och Defensive Play valda bland alternativen).
> **Etapp 0 KLAR 2026-12-09** — nästa steg är etapp 1 (ramverket).

| # | Fråga | Rekommendation | Varför |
|---|---|---|---|
| A | Amerikansk eller brittisk engelska? | **Amerikansk** | 2/1 är ett amerikanskt system; dess litteratur och termer (ACBL, "notrump", "game forcing") är amerikanska. |
| B | Hur väljs språket första gången? | **Webbläsarens språk** (svenska → svenska, annars engelska) | Ingen fråga i vägen för en ny besökare; går alltid att byta. |
| C | Var syns språkväljaren? | **Inställningar + en länk på Inloggning/Registrera** | Inte i menyn — den är redan full på mobil. |
| D | Sparas språket på kontot? | **Ja** | Krävs för e-post och pushnotiser på rätt språk, och följer med mellan enheter. |
| E | Egen engelsk bok, även om varje regeländring blir dubbelt arbete? | **Ja, med paritetsvakt** | Boken ÄR systemet; en engelsk användare utan bok har ingen partnerkortsläsning. |
| F | Vem granskar engelskan? | **Claude översätter; en engelsktalande bridgespelare läser ett urval** (ägarsteg) | Claude kan bridgeengelska, men en infödd läsare hittar det som låter översatt. |
| G | Produktnamnen ("Dagens tävling", "Veckans stjärntävling", "Spela med vänner") | **Ägaren väljer** ur förslag i ordlistan | Namn är varumärke, inte översättning. |
| H | Egen engelsk adress (en.rebidz.com)? | **Nej, inte nu** | En app, ett språkval. Kan läggas till senare för marknadsföring. |

---

## 6. Nya arbetsregler (gäller från etapp 1)

1. **All ny gränssnittstext skrivs i katalogen på båda språken samtidigt** —
   aldrig svensk text direkt i en komponent (spärrhaken stoppar det).
2. **Varje regeländring skrivs in i båda böckerna** (från etapp 5; paritetsvakten
   stoppar annars publiceringen). `CLAUDE.md` uppdateras med regeln då.
3. **Nyheter skrivs på båda språken.**
4. **Felrapporter får språket med** (som de redan får version och läge), så vi
   vet vilken text användaren såg.

---

## 7. Risker och ärliga invändningar

- **Dubbla böcker kostar varje gång.** Varje regeländring blir ungefär dubbelt
  så mycket textarbete för all framtid. Alternativet — en engelsk bok som släpar
  efter — är värre: då ljuger boken för engelska spelare. Därför paritetsvakt.
- **Motorns förklaringar är den stora risken.** Många mallsträngar flyttas, och
  ett fel där syns i varje giv. Skyddet: familj för familj, hela sviten grön
  emellan, och svepriggen i engelskt läge.
- **Det tar tid innan något syns.** Engelska blir användbart först i etapp 7.
  Det är priset för "inget halvsvenskt". Etapperna landar ändå löpande på
  `main`, så inget arbete ligger och väntar på en gren.
- **Text växer på mobil.** Engelska är oftast kortare än svenska, men tyska och
  finska är längre — pseudospråket hittar det redan nu.
- **Översättning är inte lokalisering.** Engelsktalande spelare har ibland
  andra vanor (t.ex. upp-och-nervända markeringar i Storbritannien). Systemet
  ändras inte för det; boken och budförklaringarna säger tydligt vad rebidz
  spelar.

---

## 8. Var saker kommer att bo (fylls i allt eftersom de byggs)

- Katalogen och språkkärnan: mappen `src/i18n/` (etapp 1).
- Ordlistan: `docs/ordlista-en.md` (etapp 0) — **klar och låst 2026-12-09**.
- Den engelska boken: `docs/budsystem.en.md` (etapp 5).
- Kontots språkkolumn: nästa lediga migration i `supabase/migrations/` (etapp 6).
