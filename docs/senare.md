# ⚪ SENARE & 🅿️ PARKERAT — full beskrivning

> **Vad detta är:** idéer och kända luckor som medvetet INTE byggs nu.
> CLAUDE.md listar bara rubrikerna i projektkartan — hela motiveringen bor här
> (flyttat 2026-07-25 för att hålla kartan kort).
>
> **SENARE** = oordnat, hämtas upp till NÄST en i taget när ägaren väljer.
> **PARKERAT** = medvetet avstängt, ska inte vägas in i beslut alls.

## ⚪ SENARE

### Ur detaljvalsgenomgången 2026-12-28…2027-01-02 — öppna frågor och iakttagelser
Inget av detta är byggt. Bakgrunden står i `docs/historik.md` under samma datum.
- **Kungfrågan, ägaridé 2026-12-28:** "två kungar visas med 6NT". Källkollen gav
  inget stöd: SBF:s RKCB 1430-skrift säger "7 i trumf visar två kungar som ser
  användbara ut eller alla tre", och boken följer den. Ägarfråga före bygge: ska
  6NT införas som eget svar? Inte undersökt: hur motorn avgör "användbara" kungar.
- **Kaptensskapet efter den begränsade splintern** (taket 13 hp, §4.1): inte
  genomgånget vem som driver mot slam när splintern är begränsad.
- **Singel-A/K i övriga kaptenslägen:** regeln "inga korthetspoäng för singel-A/K"
  gäller bara Jacoby i högfärg. Inverterad lågfärg och andra lägen som räknar
  stödpoäng i `captainFloor` är inte rörda.
- **#203:** med fyra kort i partnerns färg höjer handen till 4♦ över deras 3 sang i
  stället för att straffdubbla (höjningsraden ligger före `straff-x-3nt`).
- **#202, Claudes förslag, obesvarat:** bottarna läser inte färgpreferensen i
  stöldkortet.
- **#187:** boten bjuder 2♥ över partnerns flykt 2♣ med förklaringen "auktionen är
  krav" (raden `krav-minimibud`) · boten straffpassar inte en balanseringsdubbling
  på 1-läget ens med ♥KQJ109.
- **Visade men inte uttryckligen bekräftade detaljval:** #187 fråga 1 (sex kort och
  högst singel) · #193 fråga 1 och 3 (renonsundantaget, liten singel) · #203 (de fyra
  nya valen) · #202 · #187 (bara dubblingen av öppningsfärgen när de öppnade).

### Jacoby 2NT över inkliv — strukturen med extra styrka (felrapport #168, 2026-12-18)
Grundskyddet är byggt (§4.1): efter *1M–2NT–(inkliv)* bjuder den som är i tur
4M, så utgångskravet aldrig passas ut. Inte bestämt: vad öppnarens **pass**,
**dubbling** och **ny färg** ska visa över inklivet (kortfärg? extra styrka?
straff?), och hur slamintresse visas. I dag bjuder öppnaren 4M även med 18 hp.
Nästa steg: källkoll + ägarfråga med typhänder.

### Attityd när träkarlen stjäl utspelet (iakttagelse 2026-12-05, motspelsträningen)
Ur den första prototypen av attitydtemat: 5♣ av Väst (S:1♠ W:X N:2♠ E:3♠ S:X
W:4♣ N:P E:4♠ S:X W:5♣), Nord spelar ut ♠kn ur kn-10-9, träkarlen (Öst,
renons i spader) stjäl med ♣4 — och Syd (♠AKQ8532 ♥8 ♦A98 ♣72) markerar
UPPMUNTRAN med ♠8. Fortsätter partnern i spader ger det bara träkarlen en
stöld till; rimligare är avskräckning eller färgpreferens. Regeln
(`foljBetydelse`) frågar inte om sticket redan är stulet. Ingen vakt än (given
kom ur slumpen före filtret); träningen hoppar över lägen där träkarlen inte
följer färg. Nästa steg: ägarfråga — vad ska Syd visa när träkarlen stjäl?

### Vercel "Cron Jobs" → "Schedules" (fynd 2026-12-02)
Vercel märker Cron Jobs som "Legacy/deprecated" och vill att man flyttar till
Schedules. `/api/generera-dagens-givar` (vercel.json `crons`) är fortfarande
Active och väcker nu också nattbottarna (`api-src/_lib/starta-botspel.ts`), så
flytten måste behålla båda. Ingen brådska förrän Vercel sätter ett slutdatum.

### Vänner + "bjud in spelare" med pushnotis (ägarönskemål 2026-11-12)
Ägaren vill: (1) kunna lägga till vänner, (2) i Spela med vänner bjuda in en
vän till bordet med en pushnotis, (3) en av/på-knapp för pushnotiser på
profilen, på som standard. Lagt här enligt järnregeln (NU var stjärntävlingens
live-prov). Det som måste avgöras innan bygget — allt är grindbeslut:
- **Ny backend:** vänlista (vem får lägga till vem — förfrågan som godkänns,
  eller fritt?), lagring av varje enhets pushadress, en serverfunktion som
  skickar notisen. Ny personuppgift → integritetstext, export, radering.
- **"På som standard" går inte fullt ut.** Webbläsaren kräver att användaren
  själv säger ja till notiser på VARJE enhet; appen kan inte slå på dem åt
  någon. Det närmaste: inställningen står på, och appen FRÅGAR vid ett
  naturligt tillfälle (t.ex. första gången man öppnar Spela med vänner).
- **iPhone:** pushnotiser från en webbapp fungerar bara om rebidz är lagd på
  hemskärmen (iOS 16.4+). I Safari-fliken kommer inga notiser alls.
- **Reserv utan push:** inbjudan syns ändå i appen (en rad "X bjuder in dig
  till ett bord") för den som har appen öppen, så funktionen inte hänger på
  att notisen kommer fram.
- **Ordning:** vänlistan först (värde även utan push), sedan inbjudan i appen,
  sist pushnotisen.

### Nästa nivå — etapp 4–5 och tilläggen (ägargodkänd plan 2026-11-11)
Hela beskrivningen bor i `docs/nasta-niva-plan.md`. Här står bara det som väntar
EFTER etapp 1–3 (som ligger i NU/NÄST):
- **Etapp 4 — veckans mästerskap:** riktiga givar ur gamla mästerskap som en egen
  veckotävling. Grind 0 före all kod: källa och rättigheter.
- **Tilläggen, i ordning:** tävlingsstreak + spelarstatistik · påminnelse om dagens
  tävling · par-kontrakt + DD-tabell i tävlingsgranskningen · "utmana en vän på
  samma givar" · publik förslagslista med röstning.

**Nedflyttat ur NÄST 2026-11-11** (när nästa nivå tog platserna):
- **Speldiagnosens nästa runda** — granskningsvarv på S8-koden; kandidater: fynd D
  (byt färg), MC-på-få-lägen.
- **Bordens kandidater efter live-provet** — ångra (samtyckesregler =
  ägarfråga; manuell claim byggd 2026-12-27) · per-kort-DD (`docs/bord-plan.md` "Medvetet
  utanför v1") · alert, äkta väderstreck och slutrapport är NU sedan 2027-01-02 (`docs/bord-plan.md`).

### Utspel efter partnerns X av ett konstgjort sangsvar (2026-12-08) — sett, inte byggt
- 1NT–P–2♥–X visar hjärter (§7.6), men boten som ska spela ut räknar hjärter som motståndarnas
  bjudna färg och undviker den (`analyzeAuctionForLead`). Bottarna bjuder aldrig X:et själva.

### Ur bevaka-översynen 2026-10-06 — kända hål utan giv (ingen vakt möjlig än)
Flyttade från `docs/bevaka.md` när listan gjordes om till en vakt (bara rader
med frö + måltestfil får stå där). Varje punkt är ett verkligt hål; den som får
en giv eller ett frö flyttas tillbaka till bevaka med testfil.
- **Slam efter upplysningsdubbling:** advancern hoppar aldrig förbi utgång (#33,
  2026-07-07), och dubblaren driver aldrig slam över advancerns maximum efter
  cue-höjningen (`advancerAnswersCueRaise`/`doublerPlacesAfterCueRaise`,
  2026-09-12). Kandidat: cue/RKC för dubblaren i slamzon ≈30+.
- **Storslam på RKC-frågarens öppnarväg:** `rkc-asker-continuations.ts` tar alltid
  lillslam när ett nyckelkort saknas och bjuder aldrig 7 (medveten avgränsning,
  kvar i koden 2026-10-06). Svarare-som-kapten-vägen har storslam (5NT-kungfråga).
- **6-5-handen — hinner motorn visa sjätte kortet?** (ägarnotering 2026-08-24.)
  Lågfärgen öppnas (`minor-regeln`), högfärgen visas sedan lågfärgen igen — kräver
  tre bud av öppnaren och lågfärgen har bara lovat 5. Sond-idé: auktionsdump på
  6-5-händer (`auktionsdump.probe.test.ts`) och räkna hur ofta formen halvvisas.
- **Rå HP i stället för TP:** X-svararen (`answerTakeoutDouble`), DONT och
  försvaret mot svaga tvåor räknar rå hp (F4b, 2026-08-07); balanseringens
  NT-svar och nya färger räknar inte advancer-rabatten (F3b). Osäkert vad som
  kvarstår efter motorbytet — kontrollera i tabellraderna före bygge.
- **Spelmotorn, kandidater till speldiagnosens nästa runda (NÄST 2):** holdup
  två varv mot spelförarens 3-kortsfärg (`defenderHoldUp` kryper bara första
  varvet, runda 7) · "behåll mästaren"-regel för tumregelboten med 9+ kort
  (`defenderGuardDiscard` vet inte att kortet är mästare, #78/#79) · tredje
  hand på spelförarsidan vinner för billigt efter ledning mot honnörerna
  (20260752 ♠6, 20260826 ♣T) · MC-beslut på ensiffrigt antal samplade lägen
  (20260894, stick 6). Fynd D har giv och står i bevaka.
- **Bottarnas läsning av människans markeringar (#96, 2026-10-06):** antar att
  människan spelar §8 — en slarvig sakning styr partnerns utspel; sexan är
  oläsbar; attitydläsningen gäller nu även Syds kort. Ingen giv där det slagit fel.
- **Budförklarings-svepet (betydelsesvepet) — mönsterlistan**, flyttad hit från
  bevaka 2026-10-06 (CLAUDE.md ⚪ SENARE pekar hit):
  - **Budförklarings-svepet är inte klart.** Betydelsesvepet jämför den härledda
    förklaringen med motorns regel på varje botbud, på tre axlar: kravnivå, alert
    och (ny 2026-10-02, informativ) FÖRVÄXLAD KONVENTION — båda konstlade men olika
    konventioner, det de två första axlarna inte ser. Kört över **en miljon givar**
    (2026-10-02): ostörda standardfrön är noll; över miljonen återstår på ostörda
    auktioner 23 kravnivå- och 14 alertmönster, på störda 43 + 21 och 13 regler
    utan kravnivå. Listan MÄTTAR: 87 mönster vid 100 000 givar, 116 vid en miljon;
    de 29 som kom till förekommer högst 21 gånger per miljon — de stora syntes redan
    vid 100 000. Störst, i ordning (antal per miljon givar):
    1. **Responsiv dubbling läses som vanlig upplysningsdubbling** (13 000;
       (1♦)–X–(2♦)–X) — rätt märken, men texten nämner inte responsiv.
    2. **Spärrhöjning i konkurrens** (5 500; 2♦–(2♠)–3♦: motorn "avslut", läsaren
       "tävlande höjning, ej krav").
    3. **Cue-buden i konkurrens** läses alla som "stark höjning, minst limit"
       (5 000 sammanlagt; öppnarens cue, negativ-dubblarens cue, stöd-cue, stark
       tvåfärgs-cue över svag tvåa).
    4. **Motorn bjuder ett naturligt kravbud, läsaren ser ett kontrollbud**
       ("krav – rebjuder egen färg/ny färg/stödjer partnern", 2 500) och omvänt
       (cue-bid läst som utgång/naturligt, 530).
    5. **Regler i konkurrens utan kravnivå** (stark dubblare: fortsätter,
       negativ-dubblaren accepterar inbjudan, rättelse till inklivsfärgen … 10 000).
    6. **4 i lågfärg som slaminbjudan** läses "stöd/inbjudan 10–12/preferens,
       svag hand" (1 100) · **2NT efter reverse** ("krav-svar" mot "11–12
       inbjudan", 670) · **svar på game try** (600) · **Stayman följt av 2♠**
       ("signoff" mot "inbjudan 8–9", 110).
    Varje mönster är en fråga om vem som har rätt — motor eller läsare — och flera
    är budfrågor för ägaren. Registrets kravnivå läses av partnern, så en rättad
    registerrad kan ändra budgivningen (mät med auktionsdiffen).
    Kör: `$env:BETYDELSE='1'; npx vitest run src/lib/engine/auction-meaning.probe.test.ts`
    (standardfrön, 3 000 givar) · en miljon: lägg till
    `$env:BETYDELSE_RANGE='20270001-21270000'; $env:BETYDELSE_OUT='revisor-output/betydelsesvep-1M.txt'`
    (cirka tio minuter). Svepet ser bara bottarnas egna budvägar — en budföljd som
    bara en människa väljer mäts inte, hur många givar som än körs.

### Stödpoäng för renons i partnerns ÖPPNADE färg (fynd 2026-10-26, ur felrapport #104)
Given (bricka 5, giv Nord, NS i zon): 1♥ (N) – 1♠ (E) – X (S, negativ dubbling) –
P – 2♦ (N, svar på dubblingen) – P – **4♦** (S). Syd ♠JT94 ♥— ♦KQ65 ♣J8432 har
7 hp, men `dummyPoints` (`evaluation.ts`) räknar hjärterrenonsen **+4** (= antal
trumf) fast partnern öppnade 1♥ → 11 stödpoäng → raden "höjning efter negativ
dubbling (inbjudan)" hoppar till 4♦. En renons i partnerns egen långa färg gör
hans honnörer där värdelösa — den ska knappast räknas som plus. Rimligt facit:
pass eller högst 3♦. **Ägarfråga före bygge** (budstruktur): ska korthet i
partnerns bjudna färg nollas, halveras eller räknas fullt? Återskapa med
`decideCall` på rapportens giv (issue #104, stängd 2026-10-26 som "inget fel" för
själva dubblingen).

### Pågående tävlingsgiv på SERVERN (hål kvar efter 2026-10-27)
Den pågående tävlingsgiven sparas lokalt per enhet (`tavling-pagaende[-imp]`), så
en avbruten giv återupptas exakt på SAMMA enhet. Kvar: starta given på telefonen,
se korten, och spela om den från början på datorn (ingen sparning där). Stängs
bara med serverlagring av halvspelade givar (auktion + kort hittills, per konto +
tävlingsnummer + bricka) — ett backend-steg som går via Beslut B-grindarna
(`docs/beslut-b-plan.md`). Alternativ billigare spärr: servern avvisar inskick
för en bricka som redan "öppnats" på en annan enhet. Ägarbeslut.

### Tävlingsvyn vid nätavbrott: "väntar" säger fel sak (fynd 2026-10-13, Olivers skärmbild)
Ett sex minuters nätavbrott på spelarens telefon (Vercel-loggen: tre uppdatera-tryck
nådde servern och besvarades, svaren kom aldrig tillbaka; två inskick lämnade aldrig
telefonen) visades som fyra "väntar" + två "ej inskickad" — samma ord "väntar" som för
"inne men inte poängsatt än", och ingen rad sa att servern inte nåddes. Appen gjorde
rätt (sparade lokalt, skickade om när nätet kom tillbaka, inget gick förlorat) men
både spelaren och ägaren läste det som ett appfel. Förslag: när `fetchTopplista` ger
`status: 'fel'` → en rad "Kunde inte nå servern — försöker igen om 5 s", automatiska
omförsök med växande paus, och ett annat ord än "väntar" på raderna under tiden
(`src/pages/DagensTavling.tsx`, `src/pages/tavling/TavlingDelar.tsx`). Ägaren
valde inte NU/SENARE vid sessionsslutet 2026-10-13 — fråga.

### Lågfärgsstödet — två kvarvarande hål (NU 2026-10-11, LIVE fafc747)
- **10–11 med tre kort i öppnarens lågfärg efter deras 2-lägesinkliv** (1♦–(2♠)–?)
  utan stopp och utan annat bud: 1NT finns inte, cuen kräver nu 4+ eller 12+ → boten
  passar (auktionsdiffen: "cue (limithöjning+) 3D → pass", 2 kontrakt, DD −800).
  Ägarfråga: vad bjuder handen?
- **Svararen passar öppnarens nya färg på 1-läget med 0–1 kort i första färgen**
  (1♣–1♥–1♠–P), fast §5-tabellen kallar 1♠ "krav 1 rond". Upptäckt när 1NT-regeln
  först var för bred (25 kontrakt, DD −830 för 1NT där) — ägarbeslutet 2026-10-11
  gällde bara två kort. Ägarfråga: är budet krav, och vad bjuder den svaga handen?

### 5-5-handen med 11–12 efter 1m–1M–1NT (fynd 2026-09-29, NMF-ombyggnaden #91)
Sedan NMF = utgångskrav (13+) går inbjudningshanden 2NT — även **5-5 med renons**
(frö 20271330: ♠Q82 ♥KT742 ♦— ♣AKT98, 11 hp → 2NT → 3NT mot 13). Ägaren 2026-09-30:
"bra" att lägga i SENARE. Kandidat: den andra färgen naturligt som inbjudan (t.ex.
3♣ = 5-5, 11–12, ej krav) — kräver ägarens besked om betydelse och öppnarens svar
(§5.7). Facit-rigg: `auction-nmf-utgangskrav.test.ts`.

### Försvar mot deras starka 2♣ (ägaridé 2026-09-24, ur sunt förnuft-lagret)
Systemet saknar överenskommelser när motståndarna öppnar stark konstgjord 2♣.
Ägarens tanke: **X = utspelsdubbling ("spela ut klöver")** — vi vinner sällan
budgivningen mot en stark 2♣. Kvar att bestämma med ägaren: vad 2♦/2♥/2♠, 2NT och
3♣ betyder (betydelselagret läser i dag 3♣ som Michaels — fel, deras 2♣ är
konstgjord). Byggs som tabellrad + betydelse + systembok, inte i resonemangslagret
(simuleringen är dubbeldummy och kan inte värdera ett utspelsbud). Provgiv: frö
20290813, Öst ♠92 ♥3 ♦AQ95 ♣AJ9875 efter Nords 2♣.

### Claim — nästa lager (claim-ombygget 2026-09-19, `docs/claim-plan.md`)
- **Delclaim "X stick"** (ägarens idé): "[Väderstreck] gör anspråk på X stick". Kräver
  en regel för NÄR den får lösa ut (DD-värdet är känt i varje läge — rimligen bara
  när utfallet är detsamma hur sidan än spelar) och en text som säger vilka stick
  som skänks. v1 gäller bara "resten".
- **Visa varför:** efter OK glöder de vinnande korten, eller en rad som "bara höga
  trumf kvar".
- **Snabbläge ("Direkt"):** struket av ägaren 2026-09-19 ("ber om det om jag saknar
  det") — föreslå det inte igen.

### Gambling 3NT — nästa lager (v1 LIVE 2026-09-14, budsystem §3.1) — LÅG PRIO, framtida småfix (ägarbeslut 2026-09-15)
v1 är öppningen (aggressiv stil), svaren pass/4♣/5♣/4M, öppnarens rättelse och
ett minimalt försvar. **Ägarbeslut 2026-09-15: fortsättningen byggs inte nu** —
låg prioritet, tas som småfix när tillfälle ges. Facit-frön (appens `?giv=`,
Syd = människan) ur skanningen 2026-09-15: försvar 3970 (Syd 19 hp balanserad
passar mot deras 3NT — straff-X saknas), 1370 (Syd ♠Q8 ♥AQJ96 ♦2 ♣AKQ32 passar —
takeout saknas), 16669 (Syd ♠AKJT753 9 hp passar — v1 kräver 12+ för 4M);
partnern öppnar 2853/10444/6536/12977; Syd öppnar själv 4053/1293/17088.
Kvar, i ungefärlig nyttoordning:
- **Slamfrågan 4♦** över Gambling 3NT (öppnaren visar singelton 4♥/4♠/4NT-steg
  eller semi-balanserad) — bridgebums "approach #2".
- **Öppnarens svar på kvantitativ 4NT** (idag passar hen; med 8-korts färg
  borde 6m/6NT övervägas).
- **Klingers försvar mot deras Gambling 3NT:** X = straff, 4♣ = takeout för
  högfärgerna med preferens hjärter, 4♦ = dito med preferens spader. v1 har bara
  naturlig 4M.
- **2♣-linjens färgslam mot 25+ balanserad:** efter 2♣–2♥/2♠/3m (positivt) och
  öppnarens stöd räknar kaptenen mot visade 22 → slammen på 26 + 8 missas (fanns
  redan för 28–30, blev synligare när 25–27 flyttade in). Kandidat: öppnaren
  driver själv över svararens fast arrival (§6.9-mönstret).
- **Utspelet mot Gambling 3NT:** utspelaren borde ess-hunta (ta för ett ess och
  titta på bordet) i stället för fjärde högsta — kolla utspelsmotorns läsning.

### Svep: grundläggande partnerskapsplikter i konkurrens (ägarbeslut 2026-09-02) — PAUSAT 2026-09-04
**Läge 2026-09-04:** K1, K3, K2, K5 KLARA & LIVE (mergepunkter `842809b` +
`e7a3931`). Svepet PAUSADES när motorbytet blev NU (`docs/motorbyte-plan.md`,
grind 0): resterna lagas inte i det gamla lagret utan ligger som `it.todo`-facit
i `src/lib/engine/motorbyte-facit.test.ts` (etapp 0, 2026-09-04) och lagas när
familjen kommer i etapp 4:
- frö 20262632 (familj 4, fria bud/höjningar) — svararens egen 8-korts färg
  ska vinna över en 3-korts minorfit (`1♦–(1♠)–2♥–P–3♦–P–5♦` → 4♥).
- frö 20261162 + 20262021 (familj 1, inkliv och advance) — motståndarnas
  fortsättning efter våra nya höjningar: 2NT-bjudaren med 6-5/20 hp bjuder
  5♣ över 4♥; advancern med 12 hp och stöd i båda lågfärgerna bjuder 4♣ över 3♠.
Alla beskrivna i `docs/bevaka.md`. Riggen `pliktsvep.probe.test.ts` körs vidare
som skyddsnät efter varje familj i bytet.

Bakgrund: felrapporterna #55 och #56 visade att två av bridgens mest
grundläggande regler saknades HELT i den störda budgivningen — svararens fria
bud i en 5+ högfärg (motorn dubblade negativt med sju spader) och advancerns
preferens när inklivaren visat två färger (Nord passade 4♦ med fem spader).
Ägarens reaktion: "om det här saknas har vi större problem än jag trodde".
Termen "off-book" är bara motorns ord för att den förberäknade linjen lämnats
(`auction.ts` → detektorkedjan i `auction-live.ts`); den säger inget om
systemet. Hålen var alltså riktiga hål, inte "ovanliga lägen".

**Uppdraget:** gå igenom partnerskapsplikterna i störd budgivning SYSTEMATISKT
och lås varje plikt med en egen detektor + facit, i stället för att vänta på
nästa felrapport. Kandidater (mät med `auktionsdump.probe.test.ts` /
systemrevisorns frön före bygge, en regel i taget):
- **Preferens överallt:** öppnaren visade två färger i konkurrens → svararen
  väljer (speglingen av #56 på öppnarsidan); dubblarens två färger.
- **Fritt bud på 2-läget utan fit** (`docs/bevaka.md` 2026-09-02): öppnarens
  fortsättning går genom den generella logiken (probe: 1♦–(1♠)–2♥–P–3♦–P–5♦
  på 26 hp där 3NT/4♥ låg närmare) — bygg öppnarens rebud-stege efter ett
  fritt bud utan fit (sang med stopp, egen 6+, ny färg, preferens).
- **Höjning på visad längd:** varje bud som lovar 5+/6+ ska ge fit på 3/2 kort
  i `fitLengthNeeded` — inventera vilka löften som saknas (hoppinkliv har det,
  fritt högfärgsbud fick det 2026-09-02; kvar: t.ex. inklivarens rebjudna färg,
  svag tvåa + höjning i konkurrens).
- **Spärrhöjning på tio trumf:** advancern med 5-korts stöd + minimum över
  motståndarnas höjning (1♥–1♠–3♥–?: Nord passade med ♠K9873, lagen säger 4♠).
- **Krav som glöms:** svep `competitionForce`/`honorForce` mot en lista över
  rondkrav i konkurrens (§5.5) — och vaktera att en HÖJNING aldrig läses som
  krav (reverse-buggen 2026-09-02 var en sådan).
Facit-mönster: `auction-fritt-bud-svar.test.ts`, `auction-advancer-preferens.test.ts`.

### 2♣-öppningen — bredare översyn (steg 1 KLAR 2026-08-31, resten kvar)
**Ursprung:** Grant Baze "6-5, come alive"-artikeln (11 hp 6-5 tvingades till
2♣-utgångskrav av den platta 8½-spelsticksregeln); ägaren breddade 2026-08-24
fyndet till hela öppningen.

**Steg 1 (spelstick-tröskeln) KLAR & DEPLOYAD 2026-08-31 — ägarbeslut "Regel B":**
distributionell 2♣ (hp<22) kräver **9 spelstick (högfärg)/9½ (lågfärg) OCH ≥3
spelfasta stick**, ELLER valven **8½ stick OCH ≥4 spelfasta stick**. Källor:
K. Walker/bridgebum/Lawrence; mätning 20 000 givar (frekvens 1,6 % → 1,1 % ≈
verklighetens ~1 %) i `tvaklover-oversyn.probe.test.ts` (gate:ad `TVAKLOVER=1`).
Ägarens fixpunkter: frö 20261050 (21 hp, tre ess) = 2♣ · frö 20260220 (13 hp 6-5)
= 1♠. Facit: `openings-2c-substans.test.ts`; regel i budsystem.md §4.4 + §9.

**Kvar när jobbet hämtas upp igen:**
- **Kravnivån efter 2♣ (fråga 2):** vår 2♣ är utgångskrav — rätt även för den
  distributionella varianten, eller ska den vara stark/enrondskrav?
- **Balanserad vs distributionell i fortsättningen (fråga 3):** två handtyper
  under samma öppning — 2♦-relä, svararens steg, 2NT-återbudet. Mätkandidat
  (Lawrence-artikeln 2026-08-27): *(löst 2026-09-14 — 25–27 öppnar 2♣ sedan
  3NT blev Gambling; 4-4-fiten söks i 2♣-linjen.)*
- **Samspel med 6-5-luckan** i [docs/bevaka.md](bevaka.md): om en formstark 6-5
  varken blir en bra 2♣ *eller* kan visa 6:e kortet efter en 1-öppning, var landar
  den bäst?

**Status:** budstruktur-ändringar → exempelhänder + ägargodkännande per steg
(låst regel). Facit-först. Spellärdom ur Lawrence-artikeln (dummy reversal) hör
till speldiagnosens låda, inte hit.

### Uppföljningar efter läge 3-paketet (2026-09-28, Jacoby-sonden)
- **Öppnarens slamdriv efter svararens Jacoby-signoff:** 1♥–2NT–3♦–4♥ med
  ♠A43 ♥AKT72 ♦J ♣AQ95 (18 hp + singel) passar 4♥ fast 6♥ står (frö 20271425;
  förr via 1♠-svaret + hoppskift 3♣ → 6♥). Kaptensregeln mot visade 12: 18+
  form ≥ 33 → öppnaren borde driva. Ägarfråga + bygge.
- **2NT-återbudet på 6-3-2-2 utan stopp i dubbeltonerna:** ♠73 ♥AQ3 ♦AJ
  ♣AQJT94 (18) återbjuder nu 2NT och 6♣ (via 3♣–4♣) nås inte (facit
  `auction-slam-jumprebid.test.ts`). Ska 2NT kräva håll i dubbeltonerna?
- **Jacoby med 3 trumf + 5-korts sidofärg** döljer sidofärgen: 1♠–2NT–4♦–4♠ med
  ♠A64 ♥KQ9742 ♦8 ♣AJ6 mittemot ♠KQ972 ♥6 ♦AKJT7 ♣K5 stannar i 4♠, 6♠ står
  (frö 20271201; förr 2♥-vägen). Följer av ägarens "hela tiden" — bevaka.

### Störda 1NT-auktioner — nästa lager (systems on BYGGD 2026-09-18)
**Lebensohl efter vårt 1NT är RIVEN** (ägarens struktur efter felrapport #77):
systems on + stulet bud mot alla inkliv i direkt sits — spec och alla ägarsvar i
`docs/1nt-systems-on-plan.md`, systemboken §7.5, facit `nt-systems-on.test.ts`.

**KVAR (ej byggt, väntar på ägarens detaljbeslut — fråga, gissa inte):**
- **Fjärde hand blandar sig i** efter svararens bud (1NT–2♣–X–2♦–?): i dag tar
  de allmänna konkurrensreglerna över.
- **Inkliv i balanseringssits** (1NT–pass–pass–2x) och **3-lägesinkliv** (specen
  säger X = straff/värden; ingen egen rad byggd än).
- **Efter vårt 1NT-INKLIV** (iakttagelse 2026-11-22, #131): stört Stayman och
  störd överföring passas ut utan regel (1♥–1NT–P–2♣–(2♥)–P–P–P med 15 + 11 hp),
  och stört Minor Suit Stayman utan stopp är pass utan regel.
- **Svag hand med lång lågfärg över deras X:** under systems on finns ingen flykt
  till 2♣/2♦ (2♣ är Stayman, 2♦ överföring) — handen passar.
- **Lebensohl efter partnerns takeout av en svag tvåa** — advancern svarar i dag
  nivåmedvetet via `answerTakeoutDouble`; §7.7 är märkt. Egen omgång.

### Felrapport #36 — större kort på mobil — STÄNGD 2026-07-30 ("löst på annat sätt")
Ägaren har stora fingrar och ville ha större tryckytor. **Utfall:** vi mätte att
13 kort à 48 px fyller en 375 px-rad nästan helt (~336 px) — man får inte plats med
~44 px tryckyta per kort utan två rader (avvisat) eller bredare skärm. Ägaren tyckte
storleken vid bordet känns bra på max; den verkliga smärtan var att kortraden var
mer ihoptryckt i budgivningen och expanderade i spelet. **Åtgärd (merge `347d2c3`):**
`HandFan` ritar nu samma färggrupperade kortrad som spelbordets `SouthFan` (delat
`REST_OVERLAP`) → likadant i alla vyer. Issue #36 stängd. **Säkra zoner KLAR
2026-07-30:** topp/botten fanns redan i `Layout.tsx`, vänster/höger tillagt
(`max(1rem, env(safe-area-inset-left/right))`); verifieras på riktig iPhone.
**Mobilsvep KLART 2026-07-30:** alla sidor mobil-rena; breda budsystem-tabeller
fick en scroll-toningshint. **→ Fas 0 b KLAR, hela Fas 0 klar.**

### ~~Fler budträningsgivar + "Vill du träna något speciellt?"-dropdown~~ (2026-07-06) — BYGGD 2026-11-11
Ägarens 4-punktslista punkt 1. Löst som den motordrivna budträningen (nästa nivå
etapp 3): teman = budsituationer i `traning.ts`, obegränsat med givar, facit =
motorns eget bud. De handskrivna övningarna är pensionerade. (Punkt 2+4 = klara; punkt 3 "sondera budsystemet på djupet" =
gjord 2026-07-07 via budsystem-revisionen + F1.)

### B13 — öppnarens återbud efter inverterad minorhöjning (2026-07-07)
Dagens återbud är grova (stopp-visning kräver 4+ kort i färgen → en 17 hp med
6-korts minor visas som "minimum 3m") → ärliga slam-misser. Se
`docs/budsystem-revision.md` B13.

### Spelmotor-kvalitet: försvar (felrapport #34) — KLART 2026-07-30
**#32 (spelföraren etablerar lång färg) KLART 2026-07-29; #34 (tredje hand högt)
KLART 2026-07-30** – båda byggda, testade & live. Se `docs/historik.md` och
`docs/bot-hjarna.md`.

**#34 – tredje hand högt (KLART):** försvaret duckade billigt i trick 1 (Nord ♥5
under partnerns utspel). Ny gren `thirdHandHonor` i `play-bot.ts`: är jag
försvarare i **sang**, ledde partnern och står bara spelföraren bakom mig, lägger
jag min lägsta honnör och tvingar fram hans. Facit (DDS-låst):
`play-bot-third-hand.test.ts`. Netto neutralt (374→374, 40 seedade givar,
`ESTABLISH=1`) – mönstret sällsynt i slumpgivar men den rapporterade given
DDS-bevisat lagad. **Kvar i spåret (⚪ SENARE):** tredje hand högt även i
**trumfkontrakt** (avgränsades bort efter en uppmätt ruff-regression) samt
tredje-hand-nyanser bortom lägsta honnören (t.ex. ducka med tenass mot bordets
honnör).

### ~~TP till §7-inkliven~~ (BYGGD 2026-08-07 via F4)
Kärnan stängd: golven för enkelt inkliv + upplysnings-X läser `max(hp,
startpoäng)` och advancerns fit-trösklar läser stödpoäng — additivt ovanpå
"låna en kung", med kvalitetsvakt (lyft kräver 3+ av topp-5 i färgen) och
spärrvakt (boken §7.1, facit `overcall-tp.test.ts`). Kvar som bevakning, inte
byggpunkt: **DONT och försvaret mot svaga tvåor/spärrar**
(`dont.ts`/`defense-conventional.ts`) samt **X-svararens trösklar**
(`answerTakeoutDouble`) räknar fortfarande rå HP — byggs på om spel visar att
formstarka händer säljs där (`docs/bevaka.md`).

### ~~Advancer-rabatt efter balansering~~ (BYGGD 2026-08-07 via F3)
Det generella fallet stängt: rabatten −3 gäller nu alla balanserade öppningar
(höjningar + X-svar, boken §7.1). Kvar som bevakning, inte byggpunkt:
balanseringens NT-svar och nya färger (`respondWithoutFit`) räknar ännu inte
rabatten — byggs på om spel visar att de driver för högt (`docs/bevaka.md`).

### ~~17+ stark enfärgshand EFTER två bjudna färger~~ (BYGGD 2026-08-08 via F6)
Linjen (`buildAuction`) modellerar nu den starka dubblingen efter två bjudna
1-lägesfärger; handbedömningen delas med budlådan (`takeoutOfResponse`, §7.3).
~~Kvar som bevakning: den vanliga 4-4-dubblingen är medvetet live-only.~~
**BYGGD 2026-09-08 (motorbytet etapp 4 familj 2):** hela sitsen är tabellraden
*dubbling* (`double-continuations.ts`) — 4-4-dubblingen bjuds även i bottarnas
egna auktioner (16 av 3000 givar i auktionsdumpen), och öppnarens återbud över
det X:et är systems on (§7.8 f). Kandidat kvar: **XX = 18+** över deras X av
svaret, och sandwich-inklivet (5-korts objuden färg efter två bjudna färger).

### Kontrerad checkback — NMF/checkback efter deras X (2026-09-13, motorbytets slutförande)
Facit A i `motorbyte-facit.test.ts` ("etapp 5 slutkärnan – kända rester",
`it.todo`): efter `1♦–(X)–1♠–1NT–2♣` bör svararens 2♣ vara New Minor Forcing
(systems on efter en ren dubbling, som §7.8 f redan säger för deras X av
SVARET) och öppnaren svara 2♠ med 3-korts stöd — i dag ger catch-allen ett
grovt 2♦. Kräver att betydelselagret (`undisturbed()` tolererar bara X av
svaret) och tre beslutssteg lärs den dubblade linjen: svararens NMF-bud,
öppnarens svar (`openerAnswerNMF` finns), placeringen (`responderPlaceAfterNMF`
finns). Ett eget jobb, inte en lapp — samma gäller 2NT-checkbacken.

### ~~Den starka dubblaren säljer given i ROND 2~~ — BYGGD 2026-09-13 (motorbytets slutförande)
`strongDoublerWithoutSuit` i `double-continuations.ts`, budsystem §7.3; facit
i `motorbyte-facit.test.ts` ("slutförandet – den starka dubblaren utan egen
färg"). Texten nedan är bakgrunden.

### (bakgrund) Den starka dubblaren säljer given i ROND 2 (2026-07-28, funnen i Mätning #19)
"17+ säljer aldrig given" gäller i dag bara **första** ronden (§7.1, felrapport
#40). I rond 2 kräver `ownStrongDoubleRebid` (`double-continuations.ts`) en egen **5+
objuden** färg för det starka återbudet — en jämn 17–19-poängare har ingen, och
då finns ingen väg vidare alls. Frö 20260952: `1♦–X–P–3♣–P–P–P`, Väst dubblar med
19 hp, Öst hoppar 3♣, Väst **passar** — ÖV kunde ta 7NT (par 1520). Kostade
+330 p i M19 och är den enskilda post som gjorde kontrollmätningen minus.
**Vad som saknas:** ett återbud för den starka dubblaren utan egen färg — cue i
deras färg (krav) eller sang med stopp, graderat efter vad partnerns svar visade
(hoppet 3♣ visade ju 9–11, alltså ~28+ ihop). Kräver ägarbeslut om hur högt den
jämna 19-poängaren ska driva. Reproducera med
`$env:DUMP='20260952'; npx vitest run src/lib/engine/auktionsdump.probe.test.ts`.

### Auto-facit på hela given i webworker (R3 fynd #3 del 2)
Visa spelförarens double-dummy-optimum automatiskt i resultatdialogen. Byggdes
synkront men backades — helgivs-DDS från utspelet är för tung (probe: 79/80 kontrakt
gav upp efter ~1,7 s, spränger 2M-nodbudgeten → skulle frysa + nästan alltid "för
tung"). Kräver bakgrundstråd (mc-worker) med möjliga långa väntetider, eller
snabbare lösare. Del 1 (budhint "Motorn hade valt X") är redan gjord + live.

### ~~Kanoniska linjen passar ut ostörda tvåfärgsinkliv~~ (var redan lagad — verifierad 2026-08-08 via F6)
Lagades i roten redan 2026-07-04 (felrapport #14: `advanceTwoSuiter` sitter i
linjens konkurrensrond i `auction.ts`) — den här punkten och revisionens C14
stod kvar som stale. Sedan 2026-08-08 låst med linjebyggstest
(`auction-stark-x-tva-farger.test.ts`).

### Övrigt
- **Öppnarens utgångsförsök efter partnerns konkurrenshöjning (felrapport #84,
  2026-09-26):** efter 1x–(X)–2x–(P) / 1x–(1y)–2x–(P) passar öppnaren nu under
  18 och bjuder utgång/2NT/3NT med 18+ (budsystem §7.4h). Hålet: **15–17** har
  inget utgångsförsök (Bergen 2NT / 3M / hjälpfärgsförsök) — svararens svar på
  försöken i konkurrens saknas också. **Ägarfråga:** vilken struktur (samma som
  ostört §4.1, eller enklare 3M = inbjudan)? Byggs som tabellrad i
  `openerAfterCompetitiveRaise` + svararens rad.
- **Svårighetsnivåer på bottarna** (ägarbeslut: SENARE, ej del av FAS 11 MED).
- **Bot-hjärnans B2 (cash-ordning) + Steg C (rätta räkningen)** — villkorade: byggs
  bara om en facit-giv bevisar behovet (`docs/bot-hjarna.md`).
- **Motspelarnas bredare försvarsinferens:** honnörs-blottningsvakten är KLAR
  (2026-07-05, `defenderGuardDiscard`) och **markeringar** (lägg + läs) landade
  2026-07-29 (§8.5). KVAR i signalspåret: **avkoda räkning (längdparitet)** — kräver
  paritetsstöd i Monte-Carlo-samplaren (`monte-carlo.ts`) — och **avkoda uppmuntran**
  (tvetydig: dam+ eller kort färg). Samt bredare: skvis-försvar och längre
  inferens om partnerns hand.

### FACELIFTEN / den visuella omgörningen (VÄCKT 2026-07-29 — Fas 1 i konkurrensplanen)
> **Design-skills att pröva här (ägarönskemål 2026-11-23, "vi saknar taste"):** ur en
> reel av Nate Herk — (1) `Leonxlnx/taste-skill` (bygger företagssajter/landningssidor;
> passar inte en spelapp), (2) `emilkowalski/skills` (rörelse, gester, `mobile-native`,
> `break-ui`, `learn-taste` → DESIGN.md; den som passar rebidz bäst), (3) Figma MCP (kräver
> att ägaren ritar i Figma — nej), (4) Playwright CLI (webbläsarkontroll finns redan).
> (2) INSTALLERAD 2026-11-23 i `.agents/skills/` (incheckad + hashlåst 2026-12-23, historik; utom `animate-expo`,
> `write-swift`, `ask-sonner`), ännu inte använd. Claudes förslag: pröva den på EN yta.
>
> **Reel "10 design tips for better UI/UX" (ägaren 2026-12-04; bara listan lästes, ljud/demo
> saknades):** 1 puls som kvitto när bud/kort registrerats (stick-pulserna finns redan i
> `src/index.css`) · 2 elementet växer ut till sin detaljvy · 3 ikonbyten med crossfade + blur ·
> 4 gummiband förbi kanten (bara om svep-gester kommer) · 5 avslöja med mask (träkarlen, alla
> händer efter given) · 6 iscensätt fokus — dämpa allt utom beslutet (passar utspelsträningen)
> · 7 Fitts lag — stora träffytor nära tummen (budlådan, korten på mobil) · 8 Hicks lag — färre
> val per steg (budlådan nivå → färg) · 9 Doherty-gränsen — svar inom ~0,4 s på varje tryck ·
> 10 lockbete för kommentarer. **2, 3, 5 = NU sedan 2026-12-04** (ägarbeslut "övergångar
> överlag"); 1, 6–9 väntar som nästa ytor.
> **A byggd 2026-12-04:** `Dialog.tsx` växer ut ur tryckpunkten och krymper tillbaka dit
> via en livlös klon (alla stängningsvägar, inga anropare ändrade); facit `dialog.test.tsx`.
> **A LIVE 2026-12-04** (merge `7edb993`). **B byggd 2026-12-04:** `Avslojas` i `hands.tsx` — en hand
> som läggs upp MITT I spelet (träkarlen efter utspelet när du försvarar, claim-revealen) avslöjas med
> MJUK gradientmask från sin egen sida (först clip-path — ägaren: "vassa kanter"); öppen från start = ingen effekt. Facit `avslojas.test.tsx`.
> **Nyheten (ägarbeslut 2026-12-04):** ingen nyhetspost per del — EN samlad nyhet när hela
> UI/UX-NU är klar.
> **C STRUKEN 2026-12-04 (ägarbeslut):** sidorna har redan `page-in` (Layout.tsx) — inventeringen
> missade den; riktig korstoning kräver routerbyte (createHashRouter) för liten vinst.
> **D byggd 2026-12-04:** mekaniken utlyft till `src/lib/vaxUr.ts` (delas med A); `<VaxUr>` på
> spelbordets ⋮-meny + ⓘ-panel, budgivningens ⋮-meny och vänner-bordets meny + ⓘ. Facit
> `src/lib/vaxUr.test.tsx`. Hamburgarmenyn har redan `menu-drop` (ej rörd).
> **Tips 3 byggd 2026-12-04:** `Byt.tsx` — gammal ikon/etikett tonar ut med blur medan den nya
> tonar in i samma rutnätscell: ☰/✕ och ☀️/🌙 (Layout), På/Av (MenuToggleRow), "Länk kopierad ✓"
> (Bord, BordSpel). Facit `src/components/byt.test.tsx`. Nyheter ▾/▸ orörd (en vridning passar
> bättre än ett byte). **Därmed är NU "övergångar överlag" byggd** — kvar: samlad nyhet + live.
> **Finputs 1 (ägaren "menyn först", 2026-12-04):** hamburgarmenyn får samma in/ut som D via
> `VaxUrNav` (Layouts fokus-ref orörd). Facit `src/components/vaxur-nav.test.tsx`. Kvar som
> kandidater efter ägarens telefonprov: ▾/▸ i Nyheter (vridning) · tiderna.
>
> **Användarsynpunkt #132 (tyck-till 2026-11-24, startsidan):** "Det är för ljust i det ljusa
> läget." En röst hittills. Att pröva när det ljusa temat ses över: bakgrundens och kortens
> vithet och kontrasten mot emerald (läs de verkliga färgerna i `src/index.css`).
>
> **Användarsynpunkt #164 (tyck-till 2026-12-16, tävlingssidan):** "Större text , kanske
> svårt att få plats med allt". Säger inte vilken text (kort, bud, topplista, förklaringar).
> Att pröva ihop med tävlingsöversiktens mobil-layout: fråga ägaren vilken yta det gäller.
Parkerad 2026-07-20, **väckt av ägaren 2026-07-29** som del av konkurrensspåret
(`docs/konkurrensplan.md` Fas 1 — första intrycket görs bara en gång, före
lanseringen av "Dagens givar"). **PÅBÖRJAD 2026-07-31, en yta i taget** (ägarbeslut):
**startsidan (yta 1) + spelbordet (yta 2) KLARA** — yta 1: samlad hero, tvåfärgat
skimmer-ordmärke, frameless guldspader, roterande guldram; yta 2: Synrey-modellen
(full-bleed duk, träkarl upptill, tomma sidor, stora kort, tryck-färg-visar-bara-den,
"Avsluta spel"). Full logg för båda i `docs/konkurrensplan.md` Fas 1. Materialet som
väntar (nästa ytor, t.ex. sidhuvudet på övriga sidor): Claudes
"Klubbrummet"-mockup (privat artifact
`claude.ai/code/artifact/5b9f5e2a-fe71-4dbc-aaeb-188a5a2376b9`), ägarens Claude
Design-utforskning med de färdiga promptarna, och ombyggnaden av appen efter
godkänd design. Låsta ramar: emerald, svarta spader, guldserifen. Tokens +
komponentstrukturen (UI-overhaulen) är redo, så bygget är billigt.

### Tävlingsöversikten — mobil-layout (för hög) (2026-08-11, ägaren)
**DELVIS ÅTGÄRDAT 2026-08-11 (ägarstyrt):** ägaren ringade in och bad ta bort
progress-stapeln, 12-rutnätet och "🎉 Alla 12 spelade"-kortet — nu borttagna i
ALLA lägen ur `DagensTavling.tsx` (rutnätet var inte klickbart, så inget tappas;
travellern nås via "Dina givar"-raderna). Sidan går rubrik → knapp (bara om ospelad
giv finns) → DinStällning → Dina givar → Ställningen. Dessutom en **uppdatera-knapp
(⟳)** fast i nederkant höger (`fixed`, säkra zoner) som hämtar om topplistan
(placering/MP%/andras resultat + cross-device-framsteg via `uppdateraNonce` →
`fetchTopplista`-effekten) utan full sidladdning. Facit uppdaterat i
`DagensTavling.test.tsx` + `DagensTavling-flode.test.tsx`. **RUNDA 2 (2026-08-11):**
toppen komprimerad till EN rad (titel `text-xl` vänster + kompakt klock-pill höger;
förklaringstexten borttagen; `Nedrakning` är nu en pill med klockikon + tooltip), och
"N poängsatta givar" i `DinStällning` → **"N/12 givar"** (kortare + visar framsteget;
totalen kommer via ny `total`-prop från `tavling.storlek`). **KORT TOPPLISTA BYGGD 2026-11-11**
(nästa nivå etapp 2): från sju spelare visar översikten topp 3 + din rad, med
"Visa hela listan (N spelare)"; historiksidan visar alltid hela. Inte synad på
riktig telefon inloggad — bara komponenttestat. **KVAR (om ägaren vill):**
"Dina givar" → in i rutnätet med MP%. Låsta
ramar: emerald, svarta spader, guldserifen, MP bara.

*(Ursprunglig notering:)* Efter UI-polishens steg 1–5 staplar `DagensTavling`-översikten mycket vertikalt:
rubrik + nedräkningsklocka + progress + 12-rutnätet + huvudknapp + "Din ställning"-
kort + "Dina givar"-tabell + "Ställningen"-topplista + hemlänk. På telefon (höjd­
budget ~812 px) blir det lång scroll och inget ryms ovanför vecket. Ägaren
(2026-08-11): "vi behöver se över hela UI en gång till" — men som ett **eget,
fokuserat pass**, inte inklämt i data-fixarna. Idéer att väga: flikar
(Spela / Ställning / Dina givar), hopfällbara sektioner, kompaktare kort, flytta
topplistan bakom en knapp. Låsta ramar som vanligt: emerald, svarta spader,
guldserifen, MP bara. Mät höjdbudgeten och svara med uppmätta px (facelift-mönstret
[[facelift-mockup-rejected]]). Hör ihop med FACELIFTEN ovan.

### Spela tävlingsgiv igen — övningsläge (2026-08-11, ägaren) — KLAR & LIVE 2026-08-12
**Byggd, verifierad i dev, live (main a24a369).** Knappen **"🔄 Spela given igen —
övning"** i `GivDetalj` öppnar givens `deal` i `Play` i övningsläge via en `övning`-
flagga på `TavlingSpel`; dess `onResultat` är en no-op → *inget skickas in*
(`submitTavlingGiv`) och *framsteget rörs inte* (`saveTavlingFramsteg`/`framstegRef`),
så MP% står kvar överallt. Facit `DagensTavling-ovning.test.tsx`. Märkning "räknas
inte" i budfas (badge), kortspel (pille) och resultat ("Spela igen" + "← Tillbaka").
Bugg lagad på vägen: `startSameGame` gav en NY dagsgiv åt en fröfri giv (tävlings-
övning utan `dailyNr`) → nu `gameFromDeal(g.deal)`, regressionstest
`useGame-omspel.test.tsx`. Detalj: [[spela-given-igen-ovningslage]].

### Rondgenomgång för tävlingsgiv — botarnas per-kort-motivering (2026-08-11)
Steg 5:s genomgång (`byggGranskning` → `RondRapportView`) återskapar given ur
sparad auktion + kort, men **utan** botarnas "varför la Öst ♥9?"-rader — de finns
bara i stunden boten spelar live. Att återskapa dem = spela om med reason-motorn
(tyngre). Bygg om ägaren vill ha dem även i efterhandsgenomgången.

### ~~Engelska som andra språk~~ — FLYTTAD TILL NU 2026-12-09
Planen bor i `docs/sprak-plan.md` (engelska först, redo för fler språk).

### ~~`auctionFacts`-lagret~~ (R2 steg 2) — UPPTAGET i motorbytet 2026-09-04
Idén från F2-bygget (ett tunt lager som räknar auktionsfakta EN gång per beslut)
är nu **etapp 2 i `docs/motorbyte-plan.md`** och byggs inte längre separat.

## 🅿️ PARKERAT

### Övrigt parkerat
- **DDS-facit på tunga fulla givar:** känd gräns (nodbudget). Ej fel.
- **§7-försvarets bredd i konkurrens** (inkliv över 1NT/svaga tvåor/spärrar;
  balansering BYGGD 2026-07-03 — kvar här: "låna en kung"-lättnaden i generell mening).
- **"Framkalla slutbud"-väljaren** (ägaridé) + **webworker för DDS-facit**.

### Mathe mot stark konstgjord 1♣ (ägarbeslut 2026-07-04)
Funktionen `defendStrongClub` (`defense-conventional.ts`) är färdig + enhetstestad
men medvetet EJ inkopplad: i vårt 2/1-system är 1♣ en NATURLIG öppning (den starka
handen öppnar 2♣) → en stark konstgjord 1♣ kan aldrig dyka upp, så Mathe har inget
läge att utlösas i. Mot naturlig 1♣ räcker vanliga inkliv/upplysningsdubbling
(redan inkopplat via `maybeOvercall`). **Plockas upp först den dag vi lägger till
FLER budsystem** (t.ex. stark klöver/Precision) — då kopplas den in på samma sätt
som DONT/svaga-två-försvaret (detektor i `buildAuction`). Se
`docs/audit/r1-budsystem.md` (Fynd #2, delbit 3).
