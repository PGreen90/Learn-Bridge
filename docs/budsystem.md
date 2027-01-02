# Budsystem — 2 över 1 (2/1 GF)

> **Systembok och sanningskälla.** Allt innehåll i appen (Lär dig-texter och
> budträningens övningar) ska härledas härifrån. Ändra systemet här – inte
> direkt i övningarna.

## 1. Översikt
- **System:** Grundsystem 2 över 1 game force (2/1 GF)
- **Bas:** Naturlig budgivning med 5-korts hf, 1NT 15–17, svaga tvåöppningar
  (♦/♥/♠) och stark, konstgjord 2♣. Konventioner: Bergen-höjningar, inverterade
  minorhöjningar, Stayman/transfers, splinter och slamverktyg (se §4–§8).

## 2. Markeringsstandard
Varje bud i en svarssekvens märks med tre saker:
- **Betydelse** – vad budet lovar (fördelning + styrka)
- **Kravnivå** – en av: Avslut · Ej krav · Inbjudan · Krav (1 rond) · Utgångskrav · Slamintresse
- **Konvention** – konventionens namn, eller "naturligt"

Konventionsbud märks i appen med en alert-markör (●) som visar betydelsen –
som en alert vid bordet.

Förkortningar: **hp** = honnörspoäng · **GF** = utgångskrav (game force) ·
**hf** = högfärg (♥/♠) · **lf** = lågfärg (♣/♦).

## 3. Öppningsbud

| Bud | Min. längd | Styrka | Typ / kommentar |
|---|---|---|---|
| **1♣** | 3+ | 12+ hp | Naturlig (se minor-regeln) |
| **1♦** | 3+ | 12+ hp | Naturlig (se minor-regeln) |
| **1♥** | 5+ | 11+ hp | 5-korts hf — **11 hp med femkorts högfärg öppnar alltid** (hand 1–3, oavsett zon; ägarbeslut 2026-11-13) |
| **1♠** | 5+ | 11+ hp | 5-korts hf — samma regel |
| **1NT** | — | 15–17 hp | Balanserad. Konv: Stayman, Smolen, Jacoby, Minor Suit Stayman, Texas |
| **2♣** | — | 22+ hp | Stark, konventionell (krav) |
| **2♦ / 2♥ / 2♠** | 6 | 6–11 hp | Svaga tvåöppningar |
| **2NT** | — | 20–21 hp | Balanserad (får ha 5-korts högfärg). Konv: **Puppet Stayman** (§4.3b), transfers, Texas, minorfråga, Gerber |
| **3♣ / 3♦ / 3♥ / 3♠** | 7+ | svag | Spärröppning |
| **3NT** | 7+ (lf) | solid AKQ, inget A/K utanför | **Gambling 3NT** (§3.1) — alert |
| **4♣ / 4♦** | lång färg | spärr | Naturlig spärröppning |
| **4♥ / 4♠** | lång färg | spärr (~7+ spelstick) | Spärr till utgång |

**Kvalitetsuppgraderingar av sangöppningarna (TP).** En jämn hand som är
*bättre än poängen antyder* (många ess/kontroller, kvalitetsfärger, tior –
mätt som **startpoäng**) öppnas en nivå högre:
- **Bra 14 → 1NT** (startpoäng ≥15 ej sårbar / ≥16 sårbar, ingen 5-korts färg).
- **Bra 19 → 2NT** (ägarbeslut 2026-07-06, felrapport #30): en jämn 19-hand med
  **startpoäng ≥20** (t.ex. ♠AJ84 ♥AQJ9 ♦986 ♣AK – 3 ess + AK) spelar som 20–21
  och öppnar **2NT** i stället för 1 i färg (där den annars kan bli passad billigt).
  Kräver ingen 5-korts färg (då visas färgen hellre på 1-läget).

### Minor-regeln (1♣ vs 1♦, båda 3+)
| Fördelning i minorerna | Öppna |
|---|---|
| 3–3 | **1♣** |
| 4–4 | **1♦** |
| 5–5 | **1♦** (för att kunna bjuda klöver naturligt nästa vända) |
| Olika längd | Den **längsta** minorn |

### 6-5 (6-korts lågfärg + 5-korts högfärg) — ägarregel 2026-07-07, felrapport #32
Målet är att hinna visa **båda** färgerna utan att tvingas till en reverse man inte
har styrka för:
- **Minimum (12–15 hp): öppna HÖGfärgen** (den 5-korts). Med en minimihand går det
  inte att öppna lågfärgen och sedan reverse:a in högfärgen (reverse lovar extra).
- **16+ hp: öppna LÅGfärgen** (den 6-korts) och **reverse:a** in högfärgen sedan –
  då visas 6-5 med extra styrka.
- En riktigt stark 6-5 som klarar **2♣-substanskraven** (§4.4: 9/9½ spelstick +
  spelfasta stick) öppnar **2♣** (nära utgång på egen hand), oavsett ovanstående.
- **Återbudet verifierat (F5, 2026-08-08):** reversen kommer i alla tre
  svarsvägar — efter svararens 1-lägesfärg (2♥/2♠, fanns), efter 2/1 GF
  (högfärgen visas naturligt, fanns) och **efter 1NT-svaret** (byggdes i F5:
  förr rebjöds 3m och högfärgen gömdes — men 1NT förnekar bara 4-korts
  högfärg, så 5-3-fiten hittas just via reversen). Mönstret är sällsynt vid
  bordet — därför enhetsfacit i `auction-65-rebid.test.ts`, inte volymmätning.

### Lättöppningar i 3:e och 4:e hand (TP-steg F, ägarbeslut 2026-07-03)
När partnern redan passat är öppningskraven lägre (svaret är begränsat och
**Drury** §6.7 skyddar mot att paret hamnar för högt):
- **3:e hand:** öppna **1♥/1♠ lätt med 10–11 hp** (sårbar krävs 11) om
  högfärgen är **bra**: 5+ kort med **≥2 topphonnörer (A/K/Q)** – samma
  kvalitetsmått som Regel 2-3-4. Poängen är utspelsdirigering + störning.
  **Aldrig** lätt öppning i minor, **aldrig** lätt 1NT. Efter en lätt öppning
  signar öppnaren av (Drury-återbudet 2M = "lätt öppning").
- **4:e hand – regeln om 15 (Pearson):** med en marginalhand (9–11 hp):
  **hp + antal spader ≥ 15 → öppna**, annars **passa ut** given. Spadrarna
  avgör vem som vinner delkontraktskampen. Ingen spärr/svag tvåa i 4:e hand
  under öppningsgolvet – det finns ingen kvar att spärra mot.
Källa: bridgebum.com (Pearson points; third seat openings).

**Spärröppnaren är tyst tills partnern bjudit** (ägarbeslut 2026-12-21,
felrapport #173): den som öppnat med en svag tvåa eller en spärr på tre- eller
fyrläget har beskrivit sin hand och vet ingenting om partnerns. Så länge
partnern bara passat bjuder spärröppnaren inte igen på eget initiativ — varken
dubbling eller nytt bud. Partnern, som känner båda händerna, avgör. När
partnern bjudit något (höjning, fråga, dubbling, redubbling) är öppnaren med igen.

### 3.1 Gambling 3NT (ägarbeslut 2026-09-14)
**Öppningsbudet 3NT är Gambling** — inte en stor balanserad hand (25–27 öppnar
2♣ och rebjuder 3NT, §4.4). Stilen är den **aggressiva** (ägarens val av de tre
varianterna på bridgebum: aggressiv / moderat / konservativ):
- **Solid 7+ lågfärg** med **A, K och Q** i topp — partnern räknar 7 (eller 8)
  stick exakt.
- **Inget ess eller kung** i någon annan färg (damer och knektar är tillåtna).
- **Ingen renons, ingen 4+ sidofärg.**
- **Samma betydelse i alla fyra sitsar** — även fjärde hand (enklare för bot och
  människa än en särregel; frågan "P P P 3NT?" var det som startade bygget).
- Alertpliktig. Förklaringen avslöjar inte **vilken** lågfärg det är.

**Svararens bud** (hen vet inte vilken lågfärg partnern har):
| Svar | Betydelse |
|---|---|
| pass | håll i båda högfärgerna och i en lågfärg; den andra lågfärgen är stoppad **eller kort (≤ 3 kort — då är den nästan säkert partnerns)**. 3NT står. |
| 4♣ | **pass eller rätta**: saknar håll för 3NT. Öppnaren passar med klöver, rättar till 4♦ med ruter. Alert. |
| 4♥ / 4♠ | naturligt: bra 6+ färg (≥ 2 av A/K/Q), till spel |
| 5♣ | **pass eller rätta på utgångsnivå**: 3+ kort i båda lågfärgerna och ≥ 3 spelfasta stick (öppnarens 7 + våra ≈ 11) men hål för 3NT. Öppnaren passar / 5♦. Alert. |
| 4NT | kvantitativ slaminbjudan — svarsschemat byggs senare, öppnaren passar tills vidare |

Ett ostoppat hål räcker för 4♣ även med 12 hp (aggressiv stil: motståndarna kör
färgen). Har svararen 4+ kort i den ostoppade lågfärgen är den knappast
partnerns → 4♣. **Öppnaren** rättar 4♣→4♦ / 5♣→5♦ med ruter, passar med klöver
och passar partnerns 4M.

**Försvar mot deras Gambling 3NT (v1):** naturlig 4♥/4♠ med bra 6+ färg (≥ 2 av
A/K/Q) och öppningsstyrka (12+ hp), annars pass — i direkt sits och i
balanseringen.

**Medvetet utanför v1** (`docs/senare.md`): slamfrågan 4♦ (singelton-fråga),
öppnarens svar på kvantitativ 4NT, Klingers försvar (X = straff, 4♣/4♦ = takeout
för högfärgerna med preferens ♥ resp. ♠), och 2♣-linjens färgslam när öppnaren
har 25+ balanserad mittemot ett positivt färgsvar.

*Exempel:* ♠84 ♥Q2 ♦AKQ9763 ♣53 → **3NT** · ♠5 ♥J83 ♦J4 ♣AKQT872 → **3NT** ·
♠A4 ♥73 ♦AKQ8752 ♣9 → **1♦** (ess utanför) · ♠84 ♥42 ♦73 ♣AKJT763 → **3♣**
(spärr — inte solid, damen saknas). Källa: bridgebum.com (Gambling 3NT; Schenken
1968). Kod `gambling-3nt.ts`, facit `gambling-3nt.test.ts`.

## 4. Svar & fortsättningar
### 4.1 Svar på 1♥ / 1♠
*(Ohöjd hand, ingen störning. Passad hand/Drury och konkurrens tas senare.)*

**Principer för höjningar (Bergen + splinter):**
- Med **exakt 4 trumf** och ingen kortfärg används **Bergen-höjningar** på
  3-läget (standard): **3♣** = 7–9 hp (konstruktiv), **3♦** = 10–12 hp
  (limit/inbjudan), **3 i hf** = 0–6 hp (spärr). Bygger på lagen om
  totala stick (9 trumfer → 3-läget).
- Med **3-korts** stöd: enkel höjning till 2-läget (6–9 hp). Med **10–11 hp**
  går handen via semi-forcing 1NT och bjuder sedan **2 i högfärgen** nästa
  vända (= exakt 10–11, tre trumf; "avancera långsamt", ägarbeslut 2026-09-28).
  Med **12+** bjuds Jacoby 2NT direkt (nedan). Bergen kräver exakt 4 trumf.
- **Jacoby 2NT** = GF-höjning, **3+ trumf, 12+ hp** (ägarbeslut 2026-09-28:
  "12+ hela tiden, lovar 3–4+ trumfstöd — öppnar upp budgivningsmöjligheter";
  förr 4+ och 13+), ingen **splintervärdig** kortfärg — utom när handen är för
  stark för splintern: **14+ hp med en singel** svarar Jacoby (splintertaket
  nedan). Hit hör även GF-händer
  vars enda korthet är en **singel A/K** (se splinterregeln nedan), och 3-korts
  stöd med utgångsvärden även med egen 5-korts sidofärg (2/1 finns kvar för
  händer utan trekortsstöd).
- **Balanserad inbjudan utan stöd** (≈11–12 hp, högst 3-korts trumf) går via
  semi-forcing 1NT och sedan 2NT nästa vända – direkt 2NT är Jacoby.
- **Splinter** (4+ stöd + kort färg, 12+ stödpoäng, **högst 13 hp**, GF) visas med den **tvetydiga
  splintern**: det lediga 3-läges-budet (**3♠** över 1♥, **3♥** över 1♠).
  Visar singleton *eller* renons; öppnaren frågar med ett relä och svararen
  avslöjar den korta färgen (se nedan). Direkt hopp till 4♣/4♦ i ny färg
  används inte längre som splinter.
- **Splintra aldrig en singel A/K** (ägarregel 2026-08-06, källa bridgebum):
  splinterns budskap är "devalvera dina honnörer i min korta färg — räkna
  ruffvärden". Med en singel-A/K är det falskt: honnören drar ett stick, och
  partnerns värdering slår fel åt båda hållen. Sådana händer svarar **Jacoby
  2NT** i stället. En singel **dam** får splintras (drar sällan ett stick
  själv), och en **renons** splintras alltid.
- **Splinterns tak: 13 hp** (ägarbeslut 2026-12-28; källor bridgebum och
  Wikipedia: splintern är den *begränsade* handens bud). Splintern beskriver
  handen i ett enda bud och lämnar värderingen till öppnaren. Med **14+ hp och
  en singel** vill svararen själv styra mot slam och svarar **Jacoby 2NT**.
  Taket gäller singeln — en **renons splintras oavsett styrka**, eftersom 4NT
  är oläsbart med en renons och Exclusion (§6.5) bara växer fram ur
  splinterlinjen. *♠KD95 ♥KD73 ♦8 ♣K842 (13 hp) → 3♠ på 1♥; med ♣KJ42
  (14 hp) → 2NT.*
- **Svagt hoppskift 1♥–2♠** (ägarens struktur 2026-09-28; river julibeslutet
  2026-07-06/felrapport #31 för exakt denna följd): **6+ spader, 5–8 hp och
  högst två hjärter** → 2♠. Spärren säger "kort i din färg", stänger Väst från
  ett balanserande 1-lägesinkliv och är till spel: öppnaren går vidare bara
  med **16+ och tre spader** eller **18+ startpoäng med två** (4♠), annars pass.
  Med 9+ hp, tre hjärter eller kortare spader svarar handen som förut 1♠
  (rondkrav) / 2♥. Över 1♣/1♦ gäller julibeslutet fortfarande (§4.2).

- **Svarsgolvet 6 hp har ett undantag för kortfärg hos partnern** (felrapport
  #191, ägarbeslut 2026-12-23): **exakt 5 hp, en femkorts högfärg som går att
  bjuda på 1-läget och singel eller renons i partnerns öppningsfärg** svarar
  (1♥–**1♠**; över 1♣/1♦ 1♥ eller 1♠, §4.2). Passet lämnar annars partnern i sin
  färg mot en kortfärg, och det är svararens enda chans att visa sin färg.
  *♠K8752 ♥9 ♦8764 ♣Q103 → 1♠ på 1♥.* Två kort i partnerns färg, bara fyra
  kort i högfärgen eller 4 hp → pass som förr.

#### Svar på 1♥
| Svar | Betydelse | Kravnivå | Konvention |
|---|---|---|---|
| 1♠ | 4+ ♠, 6+ hp | Krav (1 rond) | naturligt |
| 1NT | 6–11 hp, ingen 2/1 (inkl. 3-korts stöd med 10–11) | Semi-krav | Semi-forcing 1NT ● |
| 2♣ / 2♦ | ny färg 4+ (oftast 5+), 12+ hp, utan 3-korts stöd | Utgångskrav | 2-över-1 GF |
| 2♥ | 3 stöd, 6–9 hp | Ej krav | naturligt (enkel höjning) |
| 2♠ | 6+ ♠, 5–8 hp, högst två ♥ — spärr | Avslut/spärr | svagt hoppskift |
| 2NT | 3+ stöd, 12+ hp (med fyra trumf och singel: 14+ hp) | Utgångskrav, slamintresse | Jacoby 2NT ● |
| 3♣ | 4 trumf, 7–9 hp (konstruktiv) | Inbjudan | Bergen ● |
| 3♦ | 4 trumf, 10–12 hp (limit) | Inbjudan | Bergen ● |
| 3♥ | 4 trumf, 0–6 hp (spärr) | Avslut/spärr | Bergen-spärr ● |
| 3♠ | 4+ stöd, singel (ej A/K) med högst 13 hp, el. renons (okänd färg) | Utgångskrav | Tvetydig splinter ● |
| 3NT | 13–15 hp, balanserad, exakt 2 ♥, ingen sidofärg | Avslut | naturligt (till spel) |
| 4♥ | 4+ stöd, max 10 hp – spärr till utgång | Avslut | naturligt |

#### Svar på 1♠
| Svar | Betydelse | Kravnivå | Konvention |
|---|---|---|---|
| 1NT | 6–11 hp, ingen 2/1 (inkl. 3-korts stöd med 10–11) | Semi-krav | Semi-forcing 1NT ● |
| 2♣ / 2♦ / 2♥ | ny färg 4+ (oftast 5+), 12+ hp, utan 3-korts stöd | Utgångskrav | 2-över-1 GF |
| 2♠ | 3 stöd, 6–9 hp | Ej krav | naturligt (enkel höjning) |
| 2NT | 3+ stöd, 12+ hp (med fyra trumf och singel: 14+ hp) | Utgångskrav, slamintresse | Jacoby 2NT ● |
| 3♣ | 4 trumf, 7–9 hp (konstruktiv) | Inbjudan | Bergen ● |
| 3♦ | 4 trumf, 10–12 hp (limit) | Inbjudan | Bergen ● |
| 3♥ | 4+ stöd, singel (ej A/K) med högst 13 hp, el. renons (okänd färg) | Utgångskrav | Tvetydig splinter ● |
| 3♠ | 4 trumf, 0–6 hp (spärr) | Avslut/spärr | Bergen-spärr ● |
| 3NT | 13–15 hp, balanserad, exakt 2 ♠, ingen sidofärg | Avslut | naturligt (till spel) |
| 4♠ | 4+ stöd, max 10 hp – spärr till utgång | Avslut | naturligt |

**Fortsättning efter semi-forcing 1NT:** Öppnaren får passa med minimum
balanserat. Bjuder svararen därefter en ny färg lovar det 5+ kort och
**förnekar** stöd i öppnarens färg(er).

**Svararens andra bud efter 1M–1NT–2x (ny färg) — läge 3-paketet, ägarbeslut
2026-09-28:**
| Svararens bud | Betydelse |
|---|---|
| pass | svag hand — "får stanna" i öppnarens andra färg, även i 5-2 (ingen 2M-preferens på dubbelton) |
| 2M | **exakt 10–11 med tre trumf** ("avancera långsamt"; 12+ bjöd Jacoby direkt). Öppnaren bjuder 4M med **15+ med fördelning** (Bergenpoäng: hp plus längd och korthet), annars pass — 12 hp med 5-4-2-2 räcker alltså (förslag #133, ägarbeslut 2026-11-24: regeln står kvar, förklaringen säger gränsen i klartext). Måttet är **stödpoäng** — samma som valde 1NT-vägen i första svaret: en hand som gick via 1NT med tre trumf fullföljer ALLTID höjningen (felrapport #111) |
| 2NT | 11–12 balanserad utan stöd, inbjudan |
| ny färg på 2-läget | 5+ (oftast 6), svag, till spel |
| ny färg på 3-läget | 6+, 10–11, inbjudan (§5b beslut 11) |
| **4 i öppnarens andra lågfärg** (1♠–1NT–2♦–**4♦**) | **dubbelanpassning:** tre trumf + 4+ i färgen med **äkta kontroll** (ess, singel, renons eller KQ) — utgångskrav med högfärgen som trumf |

Öppnaren på dubbelanpassningen: **4M** med minimum (eller utan kontrollbud
under utgång); med **15+ och äkta hjärterkontroll** under 4♠ → **4♥**
(kontrollbud). Svararen (10–11) bjuder sedan 4M — inget slamintresse.

**Svararens nya färg på 3-läget efter 1M–1NT–2x** (ägarbeslut 2026-09-05,
motorbytet §5b beslut 11; t.ex. 1♠–1NT–2♠–3♥, 1♠–1NT–2♣–3♦, 1♥–1NT–2♦–3♣):
**6+ kort, 10–11 hp, naturlig inbjudan, ej krav, förnekar 3-korts stöd** i
öppnarens högfärg (med 3-korts stöd går limithöjningen 3M före). Svagare
6-kortshänder bjuder färgen på 2-läget om den ryms (svag, 5+; §5.1 ovan),
annars preferens/pass — därför är 3-lägesbudet ett hopp när färgen rymts på
2-läget (1♠–1NT–2♣–**3♥**) och det billigaste budet när den inte gör det
(1♠–1NT–2♠–3♥). Öppnarens svar:

| Öppnarens svar | Betydelse |
|---|---|
| Pass | minimum (12–13) med tolerans (2+ kort i svararens färg) |
| 3M | rättelse: 6+ egen färg utan tolerans (högst en) — ej krav |
| 4 i svararens högfärg | maximum (14–15) med 3-korts stöd eller bra dubbelton (A/K/Q) |
| 3NT | maximum (14–15) med håll i de två objudna färgerna |
| 5 i svararens lågfärg | maximum med 4-korts stöd när håll saknas för sang |

Svararen passar öppnarens svar. *Förr saknades regeln: boten bjöd 2NT eller
passade med 6-kortsfärgen och budet hade ingen betydelse i läsaren.*

#### Enkel höjning (1♥–2♥ / 1♠–2♠) — Bergen game try
Svararens enkla höjning visar 3 stöd, 6–9 hp. Vill öppnaren göra ett
**utgångsförsök** bjuder hon **2NT** (konstgjort, krav, ≈ 15–17 hp / 6 förlorare)
och ber svararen beskriva handen. Detta ersätter hjälpfärgs-försök efter den
enkla höjningen – det är svararen, inte öppnaren, som beskriver.

| Svararens svar | Betydelse |
|---|---|
| 3 i ny färg | singleton/renons i den färgen, minimum (6–7 hp) |
| 3 i trumf | jämn 4-3-3-3-typ, minimum (6–7 hp) |
| 3NT | jämn hand, maximum (8–9 hp) |
| 4 i trumf | maximum (8–9 hp), ojämn (kortfärg men utan plats att visa den) |

Öppnaren placerar sedan kontraktet: pass / 3 i trumf med minimum mittemot dålig
passning, annars utgång. Singleton/renons mittemot öppnarens svaga färg höjer
värdet; honnörer mittemot svararens kortfärg är slöseri.

#### Bergen — öppnarens fortsättning
- Efter **3♣** (7–10): minimum → 3 i hf (svararen passar). Med extra
  styrka game-try via ny färg på 3-läget; med tillräckligt → utgång direkt.
- Efter **3♦** (10–12): minimum kan stanna i 3 i hf; annars utgång.
  Slamintresse → cue-bid.
- Efter **spärrhöjningen** (3 i hf): pass med < ~18 hp, annars utgång.

#### Tvetydig splinter — relä och slamvärdering
Svararens splinter visar 4+ trumf, kort färg (singleton el. renons) och
utgångsvärden — med en singel högst 13 hp (taket ovan), med en renons vilken
styrka som helst (GF). Öppnaren frågar efter den korta färgen med ett relä – eller hoppar direkt
till utgång i trumf om handen är olämplig för slam (signoff). Den korta färgen
är aldrig en singel A/K (splinterregeln ovan — de händerna svarar Jacoby 2NT),
så öppnarens nedvärdering nedan står på säker grund.

*Efter 1♥–3♠:* öppnaren bjuder **3NT (relä)**; svararen visar kort färg:

| Svar | Kort färg |
|---|---|
| 4♣ | kort ♣ |
| 4♦ | kort ♦ |
| 4♥ | kort ♠ |

*Efter 1♠–3♥:* öppnaren bjuder **3♠ (relä)**; svararen visar kort färg i
**rena steg** (lägst möjligt hela vägen = mest rum för kontrollbud, ägarbeslut
2026-09-05, motorbytets §5b beslut 4 — förr 3NT/4♣/4♥ i boken och 4♣/4♦/4♥ i
motorn):

| Svar | Kort färg |
|---|---|
| 3NT | kort ♣ |
| 4♣ | kort ♦ |
| 4♦ | kort ♥ |

**Fortsättningen** (2026-09-07): öppnaren öppnar cue-ronden (§6.2) med sitt
billigaste kontrollbud under utgången, eller avslutar 4M — direkt när handen
är full av honnörer mittemot kortheten (K/D/J där räknas bort; minimum kvar →
4M). Svararen (kaptenen, 12+) räknar sina stödpoäng mot öppnarens visade
minimum 12: cue:ar tillbaka gratis, frågar 4NT med 31+ över öppnarens 4M-avslut
(5M är aldrig en inbjudan, ägarbeslut 2026-10-10), annars utgång.

**Essfrågan i splinterlinjen gäller öppningsfärgen** — också när öppnaren tar
över och frågar direkt efter kortfärgssvaret. Splintern, reläet och
kortfärgssvaret är konstgjorda och är aldrig "den senast bjudna färgen" (§6.1).
*1♥–3♠–3NT–4♦–**4NT** frågar i hjärter (rättat 2026-12-28; förr räknades svaret
i ruter och slammen hamnade i 6♦ mot singeln).*

**Dubblar de i splinterlinjen** (splintern, reläet eller kortfärgen) fortsätter
vi som om dubblingen inte fanns (felrapport #136/#140, 2026-12-08): trumfen är
redan satt och kortfärgen är aldrig en färg att höja.
*1♥–3♠–3NT–4♦–(X)–**4♥** med ♠AKQ ♥AT732 ♦Q753 ♣7 (förr 5♦ mot en singel).*

**Slamvärdering (nyckeln):** *nedvärdera honnörer mittemot den korta färgen.*
Kung eller dam mittemot singleton/renons är nästan värdelös ("slöseri"); ess och
hackor mittemot kort är guld. Är handen ren från slöseri och stark nog →
**cue-bid** kontroller uppåt (lägsta första-rondskontroll först) och därefter
**1430 RKC Blackwood**. Är handen full av honnörer mittemot korten → stanna i
utgång.

#### Jacoby 2NT — fortsättning
Svararens **2NT** = **3+ trumf, 12+ hp**, GF, ingen splintervärdig kortfärg
— eller 14+ hp med en singel, för stark för splintern
(ägarbeslut 2026-09-28; förr 4+ trumf och 13+). Öppnarens återbud nedan
räknar med minst tre trumf hos partnern.

**Öppnarens återbud** (prioritet: 5-korts sidofärg → kortfärg → 3NT → 4 i
trumf → 3 i trumf):

*Efter 1♥ (♥ trumf):*
| Återbud | Betydelse |
|---|---|
| 3♣ / 3♦ / 3♠ | kort färg (singleton el. renons) i bjuden färg |
| 3♥ | 16+ hp, slamintresse, frågar svararen vidare |
| 3NT | 14–15 hp, balanserad |
| 4♣ / 4♦ | 5+ kort i färgen |
| 4♥ | minimum 12–14 hp, balanserad – signoff |

*Efter 1♠ (♠ trumf):*
| Återbud | Betydelse |
|---|---|
| 3♣ / 3♦ / 3♥ | kort färg (singleton el. renons) i bjuden färg |
| 3♠ | 16+ hp, slamintresse, frågar svararen vidare |
| 3NT | 14–15 hp, balanserad |
| 4♣ / 4♦ / 4♥ | 5+ kort i färgen |
| 4♠ | minimum 12–14 hp, balanserad – signoff |

- **Singleton vs renons:** kortfärgsbudet på 3-läget visar singleton *eller*
  renons. Renons visas genom att bjuda **4 i samma färg nästa vända**.
- **Sidofärgskvalitet:** minst en topphonnör (ess eller kung) i den 5-korts
  sidofärg som visas – annars visa hellre kortfärg.
- **Svararens fortsättning:** efter ett 3-läges-återbud visar en ny färg (ej
  trumf) **första-rondskontroll** (ess eller renons) – cue-bid uppåt mot slam.
- **Svararen räknar hp mot 3♥/3♠** (felrapport #193, ägarbeslut 2026-12-28):
  när öppnaren visat 16+ med 3 i trumf avgör svararen på sina **hp** om hen
  själv frågar ess — 15+ hp frågar 4NT (15 + 16 = 31), 12–14 avslutar i **4M**.
  Avslutet säger "jag kan inte fråga"; öppnaren tar då över med egna hp +
  svararens visade 12 (§6.2). En singel A/K räknas alltså inte två gånger
  (hp och korthet). Undantag: en liten singel eller renons räknas som vanligt
  i stödpoängen. *♠K ♥J1083 ♦875 ♣AKJ43 (12 hp): 1♥–2NT–3♥–3♠–4♦–**4♥**.*
- **Singel-ess och singel-kung ger inga korthetspoäng** (ägarbeslut 2026-12-31):
  samma princip gäller mot öppnarens övriga återbud (4M, sidofärg, kortfärg,
  3NT). Där räknar svararen stödpoäng som vanligt, men en singel A/K ger inga
  poäng för kortheten — kortet är redan räknat i hp. Dubbelton, liten singel,
  renons och längd räknas som förut. *♠QJ7 ♥Q10842 ♦AQ94 ♣A (15 hp):
  1♥–2NT–4♥–**pass** (16 + 12 = 28; förr 19 + 12 = 31 → 4NT).*
- **Passad hand / konkurrens:** tas i senare avsnitt (passad hand: **hela
  svarsstrukturen i §6.7** — Jacoby/Bergen/splinter AV, Drury på stödpoäng,
  2NT naturlig inbjudan; efter upplysningsdubbling: Jordan 2NT = limithöjning). **Passad hands 1NT
  är semi-forcing som förut** (ägarbeslut 2026-09-05, motorbytet §5b beslut
  5): naturligt 6–11, ej krav, öppnaren får passa med minimum balanserad hand
  (§5.1). Skillnaden mot ohöjd hand är bara att 1NT inte kan dölja någon
  3-korts limithöjning — den går via Drury (§6.7).

**Motståndarna kliver in över Jacoby 2NT (felrapport #168, 2026-12-18).**
Utgångskravet står kvar: ingen i paret stannar under 4M. Den som är i tur under
utgången bjuder **4M** — öppnaren direkt över inklivet, svararen om öppnaren
passat, öppnaren igen om svararen bara bjudit 3M. *1♥–2NT–(3♦)–**4♥**.* Vad pass,
dubbling och ny färg ska visa med extra styrka är inte bestämt än (ägarfråga).

### 4.2 Svar på 1♣ / 1♦
*(Ohöjd hand, ingen störning. Passad hand: se "Passad hand" sist i avsnittet;
konkurrens tas senare.)*

Öppningen lovar 3+ kort (ibland "kort" via minor-regeln) och 12+ hp.

**Principer:**
- **Bjud längsta färgen först.** Med bara 4-korts färger (eller en 5-korts
  HÖGfärg) bjuds en 4-korts högfärg billigast på 1-läget (krav 1 rond) — "4-korts
  upp".
- **Över 1♦ med utgångskrav (12+): en 5-korts klöver går FÖRE en 4-korts högfärg.**
  12+ hp + 5-korts klöver + 4-korts högfärg → **2♣** (2-över-1 GF) som sätter game
  force direkt; högfärgen visas i nästa rond. Valet står mellan en 4-korts färg på
  1-läget och en 5-korts färg på 2-läget: **9–11 hp** väljer 1-läget (håll lågt),
  **12+ hp** väljer 5-kortsfärgen. Gäller **bara över 1♦** — över 1♣ visas den
  längre rutern billigt på 1-läget (1♦), så där bjuds högfärgen upp som vanligt.
  (Källa: standard 2/1, se §9-noten 2026-08-06.) **Högfärgen visas sedan i
  återbudet** (2026-08-07, §5.3): efter t.ex. 1♦–2♣–2♦ bjuder svararen sin
  4-korts högfärg naturligt under 3NT, så en 4-4-fit aldrig begravs i sang —
  men bara när högfärgen är auktionens *tredje* färg (är tre färger redan
  bjudna är budet fjärde färg, §6.6, med konventionell mening).
- **1NT** är naturlig och **inte** krav (6–10 hp), förnekar 4-korts hf.
- **Höjningar är inverterade:** 1m–2m = **stark** (10+ hp, krav, 4+ stöd, ingen
  4-korts hf); 1m–3m = **svag spärr** (0–6 hp, 5+ stöd). Den svaga handen
  spärrar direkt, den starka hålls låg för att få plats att utforska.
- Ny färg på 2-läget utan hopp = **2-över-1 GF**.
- **2-över-1 går före den inverterade höjningen** (ägarbeslut 2026-09-03,
  felrapport #58): med **12+ hp och 5+ kort i den andra lågfärgen** bjuds den
  färgen (2♣/2♦, utgångskrav) även med 4+ stöd — "att sätta game force är
  viktigare än att kommunicera träff i färg; har vi ett utgångskrav hinner vi
  visa färger senare". Stödet visas i nästa rond (§5.3). Den inverterade
  höjningen behåller 10–11-händerna och utgångshänder utan egen 5-kortsfärg.
- **Svagt hoppskift avskaffat** (ägarbeslut 2026-07-06, felrapport #31). En svag
  6-korts högfärg **hoppar inte** till 2♥/2♠ – när partnern har öppnat håller
  svararen budgivningen låg och bjuder högfärgen billigast på **1-läget** (1♥/1♠,
  rondkrav) så partnern får utrymme att beskriva sin hand (ett hopp berövar t.ex.
  1NT). Med en riktigt svag hand rebjuder svararen sedan sin färg billigt / passar.
  (Sedan tidigare fanns inget svagt hoppskift i den andra minorn heller – en svag
  6-korts klöver över 1♦ bjuder 1NT.)
- **1♦–3♣ = sju eller fler klöver, under utgångskrav** (ägarbeslut 2026-11-15,
  förslag #122). Med sjukorts klöver är sang fel kontrakt ("extrem fördelning och
  lång klöver — i NT kan detta vara riktigt dåligt"), och 2♣ är utgångskrav
  (12+). Därför får handen ett eget bud: **3♣**, högst 11 hp, ingen 4-korts
  högfärg, **till spel — öppnaren passar**. Sexkorts klöver bjuder 1NT som förut.
  *1♦–(P)–**3♣** med ♠987 ♥Q96 ♦— ♣AQJ8742 (9 hp; förr 1NT som passades ut).*
- "Gap-handen" 7–9 hp med stöd men utan hf: bjud **1NT** (inverterad
  höjning kräver 10+).

#### Svar på 1♣
| Svar | Betydelse | Kravnivå | Konvention |
|---|---|---|---|
| 1♦ | 4+ ♦, 6+ hp | Krav (1 rond) | naturligt |
| 1♥ / 1♠ | 4+ färg, 6+ hp | Krav (1 rond) | naturligt (4-korts upp) |
| 1NT | 6–10 hp, balanserad, ingen 4-korts hf | Ej krav | naturligt |
| 2♣ | 4+ ♣, 10+ hp, ingen 4-korts hf (ej 12+ med 5+ ♦ → 2♦) | Krav (1 rond) | Inverterad minor ● |
| 2♦ | 4+ (oftast 5+) ♦, 12+ hp | Utgångskrav | 2-över-1 GF |
| 2NT | 11–12 hp, balanserad, stopp, ingen 4-korts hf | Inbjudan | naturligt |
| 3♣ | 5+ ♣, 0–6 hp | Avslut/spärr | Inverterad minor, svag ● |
| 3NT | 13–15 hp, balanserad | Avslut | naturligt (till spel) |

#### Svar på 1♦
| Svar | Betydelse | Kravnivå | Konvention |
|---|---|---|---|
| 1♥ / 1♠ | 4+ färg, 6+ hp | Krav (1 rond) | naturligt (4-korts upp) |
| 1NT | 6–10 hp, balanserad, ingen 4-korts hf | Ej krav | naturligt |
| 2♣ | 4+ (oftast 5+) ♣, 12+ hp — **går före 4-korts hf** | Utgångskrav | 2-över-1 GF |
| 2♦ | 4+ ♦, 10+ hp, ingen 4-korts hf (ej 12+ med 5+ ♣ → 2♣) | Krav (1 rond) | Inverterad minor ● |
| 2NT | 11–12 hp, balanserad, stopp, ingen 4-korts hf | Inbjudan | naturligt |
| 3♦ | 5+ ♦, 0–6 hp | Avslut/spärr | Inverterad minor, svag ● |
| 3♣ | **7+ ♣**, högst 11 hp, ingen 4-korts hf | Till spel | naturligt (ägarbeslut 2026-11-15) |
| 3NT | 13–15 hp, balanserad | Avslut | naturligt (till spel) |

#### Inverterade minorhöjningar — öppnarens fortsättning
Efter den **starka höjningen** (1m–2m, krav) söker paret oftast **3NT**.
Öppnaren beskriver (graderat, B13 2026-08-07):

| Återbud | Betydelse |
|---|---|
| ny färg | **äkta stopp** (A, Kx, Qxx, J10xx) i färgen, 12+, krav – letar 3NT |
| 2NT | balanserad 12–14 hp **med stopp i ALLA objudna färger**, ingen utgångsiver (ej krav) |
| 3 i lf | **minimum 12–14** utan stopp att visa (ej krav) |
| 3NT | balanserad 18–19 hp, till spel |

Tre preciseringar (B13):
- **"Stopp" är honnörsstopp**, aldrig bara längd — ♠9642 är inget spaderstopp.
  Billigaste stoppfärgen bjuds först (upp-the-line).
- **2NT lovar stopp i alla objudna färger** (provspels-fynd frö 20260955): en
  balanserad 12–14 utan stopp i en sidofärg (t.ex. ♦762) bjuder INTE 2NT — då
  ljuger budet om sangduglighet och paret dör i 3NT-bet fast klöverfiten fanns.
  Utan full stopptäckning visar öppnaren i stället en färg hen HAR stopp i
  (stopp-visningen), så paret ser var det läcker och stannar i minorn.
- **3 i lf är strikt 12–14.** En hand med **15+** bjuder ALLTID krav: finns
  inget äkta sidostopp bjuds bästa sidofärgen ändå ("fantomstoppen",
  standardpraxis — samma bud som stopp-visningen, partnern kan inte skilja dem
  åt; styrkan visas i stället i nästa bud, se bromsen nedan). Så kan en stark
  hand aldrig dö i 3m och utgångar på 25+ hp passas inte bort.
- **Svararens broms:** stopp-visningen lovar bara 12+. Med minimumhöjningen
  (10–12) svarar svararen **3m = "bara minimum"** (ej krav). Öppnaren passar
  med 12–14 (delkontraktet står) men **driver med 15+**: 3NT när egna handen
  täcker alla tre sidofärgerna, annars en andra stopp-visning under 3NT om en
  ryms, annars 5 i lf. En **14:a med singel/renons** i en sidofärg **uppgraderas
  till driv** (ruffvärde i den kända 9-korts fiten; singel +2, renons +4 —
  dubbelton och trumflängd räknas inte, felrapport #68); en platt 14:a passar. Efter en andra stopp-visning bjuder svararen 3NT när
  resten är täckt, annars 5 i lf. Med 13+ bromsar svararen inte utan
  fortsätter mot utgång direkt (3NT när övriga sidofärger är täckta, annars
  5 i lf). Så visas styrkan ärligt i två steg — precis som riktiga par gör.

**Slamzonen (cue-ronden, §6.2):** med minorfiten satt och slamaritmetik
(kaptenens hand + öppnarens visade minimum ≥ 30) körs kontrollbuden — men
**först ÖVER 3NT**: under 3NT betyder nya färger stopp-letande, över 3NT
kontrollbud, så de två budspråken aldrig krockar. Har kaptenen **inget
kontrollbud att visa** över 3NT (eller är hon i klar drivzon) sätter hon
**4m = trumfen (krav)** med 31+ ihop mot öppnarens visade minimum (steg 5
budväg 2, 2026-10-09): öppnaren visar sin billigaste kontroll, kaptenen frågar
4NT eller stannar i 5m. Förr var 4m en inbjudan som öppnaren accepterade rakt
till 6m, och 33+ frågade 4NT direkt utan kontrollbud. *1♣–2♣–3NT–**4♣**–4♦ …*
Den **svaga höjningen** (1m–3m) är avslutande – öppnaren passar utan extra
styrka.

**Störd inverterad höjning — 1m–2m–(inkliv på 2-läget) (ägarstruktur
2026-11-22, felrapport #129).** Höjningen var krav, så paret säljer aldrig ut
inklivet. Öppnaren väljer:

| Öppnarens bud | Betydelse |
|---|---|
| pass | **Krav.** Minimum (12–13) utan stopp i deras färg, utan ny fyrkortsfärg och utan femte kortet i lågfärgen. Frågar: "har du stopp spelar vi sang". |
| X | Samma handtyp men starkare (14–15). **Inte straff.** |
| 2NT / 3NT | Stopp i deras färg: 12–15 / 16+. |
| ny färg | Naturlig fyrkortsfärg bredvid fem i lågfärgen, krav en rond. |
| 3m | Fem kort, 12–15, ej krav. |
| 3 i deras färg | Utgångskrav: 16+ och 5+ i lågfärgen. |
| hopp i ny färg | **Kontrollbud** (kortfärg): 16+ med lång lågfärg och slamintresse — när sang inte ser ut som slutbudet. |

**Svararen efter pass eller X passar aldrig:** med stopp 2NT (10–12) eller 3NT
(13+); utan stopp 3m (minimum) eller 3 i deras färg (13+, utgångskrav).
Öppnaren höjer 2NT till 3NT med X-handen (14–15) och passar annars; 3m står.

**Efter kontrollhoppet** visar svararen sin billigaste kontroll (ess, kung
eller kortfärg) under 5m — utan kontroll 5m — och öppnaren frågar 4NT (1430,
lågfärgen trumf) när alla sidofärger är kontrollerade, annars 5m. Med alla
fem nyckelkort följer kungfrågan 5NT som vanligt (§6.3).

**Svararen efter öppnarens nya färg (ägarbeslut 2026-11-22):** fyra korts
stöd höjer — i högfärg till utgång med 13+, annars enkel höjning (10–12). Tre
kort höjs aldrig. Utan fyra kort gäller samma trappa som efter pass och X: med
stopp 2NT (10–12) eller 3NT (13+), utan stopp 3m eller 3 i deras färg (13+).

**Utgångskravet står.** Efter 3 i deras färg (från öppnaren eller svararen)
bjuder partnern 3NT med stopp, annars 4m — och 4m passas aldrig: den som
ställde kravet bjuder 5m.

| Nord | Öst | Syd | Väst |
|---|---|---|---|
| 1♣ | pass | 2♣ | 2♥ |
| **4♦** | pass | **4♠** | pass |
| **4NT** | pass | 5♠ | pass |
| **5NT** | pass | 6♦ | pass |
| 7♣ | | | |

*Nord ♠J64 ♥AKJ ♦— ♣AK97643 (16 hp), Syd ♠AT8 ♥T2 ♦AKQ3 ♣QJT5 (16 hp); Nord
giv, ÖV i zon.* Syds 5♠ visar två nyckelkort och trumfdamen, 6♦ ruterkungen —
med hjärterkungen har paret tre av fyra kungar. Inte beslutat än: inkliv på
3-läget och deras dubbling av höjningen.

**3NT eller 5 i lf? (stopp-utbytet, ägarregel 2026-07-05).** Ett 2/1-par
föredrar 3NT (färre stick), men bara när paret tillsammans kan **hålla alla fyra
färger**. Räcker inte stoppen spelar paret **lågfärgsutgången 5♣/5♦** i stället
för att chansa en sang som faller på första utspel:
- **Svararens första val:** en balanserad utgångshand (13–15) med lågfärgsfit men
  en **riktigt svag färg** (t.ex. ♠xx eller ♥xxx utan honnör) bjuder **inte 3NT
  direkt** – den går den inverterade 2m-vägen och utforskar stoppen. Är alla
  färger hållna bjuds 3NT som förr.
- **Efter öppnarens minimum (3 i lf, ingen stopp):** med utgångsstyrka (13+) och
  en **osparrad högfärg** drar svararen till **5 i lf** (3NT är osäker); kan båda
  högfärgerna hållas bjuds 3NT. Med bara inbjudan (10–12) passas 3 i lf.
- **Efter öppnarens stopp-visning:** är de återstående sidofärgerna täckta → 3NT,
  annars **5 i lf**.

#### Passad hand — inverterat är AV (ägarbeslut 2026-09-05, motorbytet §5b beslut 5)
När **svararen är passad hand** (partnern öppnar 1♣/1♦ i 3:e/4:e hand) finns
inget krav att bevara: 2-över-1 finns inte (utgångskravet kan inte finnas i en
passad hand) och den inverterade höjningen har inget att utforska med. Höjningen
är därför **enkel**, och **öppnaren (1♣/1♦-budet) avgör om budgivningen går
vidare**. Övriga svar (1-lägesfärg "4-korts upp", 1NT 6–10 utan stöd, 2NT
11–12 balanserad utan stöd) är som för ohöjd hand.

| Svar (passad hand) | Betydelse | Kravnivå |
|---|---|---|
| 2♣ / 2♦ (höjning) | **6–11 hp, 4+ stöd, ingen 4-korts hf** — enkel höjning | Ej krav |
| 3♣ / 3♦ (hopphöjning) | **under 6 hp, 5+ stöd** — svag, formstark, tävlande | Avslut/spärr |
| 2♦ över 1♣ / 2♣ över 1♦ | naturligt, 5+ i färgen, ej krav | Ej krav |

**Öppnarens fortsättning efter den enkla höjningen** (samma stopp-språk som
efter den inverterade höjningen, men mätt mot 6–11 i stället för 10+):

| Återbud | Betydelse |
|---|---|
| Pass | 12–14 — delkontraktet står |
| 2NT | balanserad 15–17, **inbjudan** till 3NT (svararen går vidare med 9+) |
| ny färg | 15+, **äkta stopp** i färgen (A, Kx, Qxx, J10xx), letar 3NT — krav 1 rond; saknas äkta stopp bjuds bästa sidofärgen ("fantomstoppen", som i den inverterade) |
| 3NT | 18+ med håll i alla tre sidofärgerna, till spel |

**Svararens svar:** på 2NT → 3NT med 9+, annars pass. På stopp-visningen →
**3NT med 10+ och håll i de återstående sidofärgerna**, annars **3 i lf =
broms** (ej krav) — även med 10–11 utan håll, för 5 i lf på 25 hp är för tunt;
det är öppnaren som driver. **Öppnarens tredje bud efter bromsen:** 15–17 →
pass; **18+** driver — 3NT när egna handen täcker alla tre sidofärgerna,
annars en andra stopp-visning under 3NT om en ryms, annars 5 i lf. Efter den
andra stopp-visningen bjuder svararen 3NT när resten är täckt, annars 5 i lf.
Passad hand → aldrig slam.

*Förr spelade motorn inverterat även av passad hand: 2m = 10+ krav, och 7–9
med stöd gick som "gap-hand 1NT" — höjningen kom aldrig fram. Bok-mot-motor-
fynd 4 (2026-09-05).*

### 4.3 Svar på 1NT (15–17 hp, balanserad)
*(Ingen störning. Konkurrens tas senare.)*

> **Sangsystemet gäller alltid — även när 1NT bjudits för hand (felrapport #41).**
> Tar du sangöppningen själv i budlådan, i stället för det bud motorn hade valt,
> gäller ändå hela §4.3/§4.4: partnern svarar med Stayman/transfer/Texas/Minor
> Suit Stayman eller NT-stegen, och öppnaren ger sitt vanliga återbud. Betydelsen
> av svaret läses ur **budet**, aldrig ur partnerns kort. Stör motståndarna tar
> §7.8 över i stället. Tidigare dog en sådan auktion på fläcken: 1NT passades ut
> med 15 hp och 5-4 i minorerna mittemot.

#### Översikt
| Svar | Betydelse | Konvention |
|---|---|---|
| Pass | 0–7 hp, ingen utgångschans | naturligt |
| 2♣ | frågar efter 4-korts hf | Stayman ● |
| 2♦ | transfer till ♥ (5+ ♥) | Jacoby-transfer ● |
| 2♥ | transfer till ♠ (5+ ♠) | Jacoby-transfer ● |
| 2♠ | 5-4+ i minorerna, GF/slam, ingen 4-korts hf | Minor Suit Stayman ● |
| 2NT | 8–9 hp, balanserad, inbjudan, ingen 4-korts hf | naturligt |
| 3♣ / 3♦ | 6+ färg, GF med slamintresse: 10+ med singel/renons, annars 14+ | naturligt |
| 3♥ / 3♠ | 6+ färg, GF med slamintresse | naturligt |
| 3NT | ~10–15 hp, balanserad, till spel | naturligt |
| 4♦ / 4♥ | transfer till ♥ / ♠ (6+, utgång, ej slam) | Texas ● |
| 4NT | kvantitativ slaminbjudan (~16–17 hp) | naturligt |

#### Stayman (2♣)
2♣ frågar efter 4-korts hf och lovar minst inbjudningsstyrka (≈8+ hp) med minst
en 4-korts hf. Öppnaren svarar:

| Svar | Betydelse |
|---|---|
| 2♦ | ingen 4-korts hf |
| 2♥ | 4 ♥ (kan ha 4 ♠ också) |
| 2♠ | 4 ♠, förnekar 4 ♥ |

**Svararens fortsättning (exempel):**
- höjning av öppnarens hf: till 3 = inbjudan (4 stöd), till 4 = avslut.
- 2NT = inbjudan utan fit; 3NT = avslut, balanserad.
- efter 2♦ (ingen hf): 2♥/2♠ = 5-4 i hf, inbjudan; annars NT efter styrka.

**Garbage/svag Stayman (beslut 2026-07-01: JA).** En svag hand (0–7 hp) med
**exakt 4-4 i högfärgerna** och kort klöver (4-4-4-1 eller 4-4-5-0) bjuder 2♣ och
**passar** öppnarens svar (2♦/2♥/2♠) – varje svar landar i en 4-4-fit eller 4+
ruter, bättre än 1NT med klöversingel/renons. Ingen 5-korts högfärg (då transfer).

**5-4 i högfärgerna, inbjudan (8–9):** efter 2♣–2♦ (öppnaren förnekar hf) visar
svararen sin **5-korts** högfärg naturligt på 2-läget (2♥/2♠), inte 2NT.
Öppnaren svarar (2026-09-13): med **maximum** 4M med 3-korts stöd, annars 3NT;
med **minimum** pass.

#### Smolen (efter 1NT–2♣–2♦)
När öppnaren förnekat 4-korts hf (2♦) visar svararen 5-4 i hf med GF-styrka genom
att **hoppa till 3 i sin _kortare_ hf**:

| Svararens bud | Betydelse |
|---|---|
| 3♥ | 4 ♥ + 5 ♠, GF |
| 3♠ | 4 ♠ + 5 ♥, GF |

Öppnaren bjuder den 5-korts hf:en på utgångsläget med 3 stöd, annars 3NT (med
bara dubbel i den långa). *Svaret fanns länge bara efter 2NT-öppningen; sedan
2026-09-13 ger öppnaren det även efter 1NT (förr föll hen till motorns sista
utväg och bjöd "4♣ ny färg").* Poängen är densamma som vid transfer: den **starka
handen blir spelförare**.

#### Jacoby-transfer (2♦ / 2♥)
2♦ = transfer till ♥ (5+ ♥), 2♥ = transfer till ♠ (5+ ♠). Öppnaren **fullföljer**
genom att bjuda hf:en (2♥ resp. 2♠) – så blir den starka 1NT-handen spelförare
och döljs för motståndarna.

- **Superaccept:** med 4 stöd och maximum (~17 hp) hoppar öppnaren i stället till
  3 i hf:en.

**Svararens fortsättning efter fullföljd transfer** (ex. 2♦–2♥):
| Svar | Betydelse |
|---|---|
| Pass | 0–7 hp, 5+ ♥, svag |
| 2♠ | 5 ♥ + 5 ♠, inbjudan (8–9) |
| 2NT | 5 ♥, balanserad, inbjudan (8–9) |
| 3♣ / 3♦ | 5+ ♥ + 4+ i färgen, GF |
| 3♥ | 6+ ♥, inbjudan |
| 3NT | 5 ♥, balanserad – öppnaren väljer 3NT eller 4♥ |
| 4♥ | 6+ ♥, avslut |
| 4NT | kvantitativ slaminbjudan |

Spader-transfern (2♥→♠) fungerar spegelvänt.

**Öppnarens svar på den nya färgen (3♣/3♦, utgångskrav; felrapport #138/#139):**
tre kort i högfärgen → **3M** (trumfen satt), annars **3NT**. Över 3M bjuder
svararen 4M, eller 4NT (essfråga) med 16+. Efter 2♥–2♠–**3♥** (5-5) väljer
öppnaren sin längsta högfärg på 4-läget.

**Dubblar de** Stayman-svaret, den fullföljda överföringen eller ett senare bud
(1NT–2♥–2♠–**X**) tar det ingen budyta: båda bjuder vidare som ostört, och en svag
hand passar. *Förr hoppade svararen till 4♠ med 7 hp och sex spader.*

**5-5 i högfärgerna (beslut 2026-07-01): transferriktningen kodar styrkan.**
| Styrka | 1:a bud | 2:a bud |
|---|---|---|
| svag (0–7) | 2♣ (Stayman) | passa hf-svar; över 2♦ = 2 i bästa högfärg |
| inbjudan (8–9) | 2♦ (transfer ♥) | 2♠ (visar 5-5, inbjudan) |
| GF (10+) | 2♥ (transfer ♠) | 3♥ (visar 5-5, öppnaren väljer högfärg) |

**Öppnarens svar på 2♦–2♥–2♠** (5-5, inbjudan): fiten är säker, välj den längsta
högfärgen. Maximum → **4♥/4♠** (lika långa: 4♥). Minimum → **pass** på 2♠, eller
**3♥** (till spel) med längre hjärter. *Förr 3NT trots fit.*

#### Öppnarens svar på svararens inbjudan (efter Stayman/transfer)
Principen är samma som för alla inbjudningar (ärliga portar): **accept = över
blott minimum.** 1NT = 15–17 → **16–17 accepterar, 15 avböjer** — men en 15:a
med **femte trumf** i en hittad fit uppgraderar och accepterar (extra trumf +
stöldvärde). (Byggt via felrapport #37: öppnaren bjöd förr 3NT "utan stöd"
mitt i en Stayman-hittad hjärterfit.)

| Inbjudan | Minimum (15) | Maximum (16–17) |
|---|---|---|
| Stayman-fit: höjning till 3♥/3♠ | pass *(15 med 5-korts trumf → 4M)* | 4♥/4♠ |
| Stayman utan fit: 2NT | pass | 3NT |
| Transfer + 3♥/3♠ (6+ färg) | pass | 4♥/4♠ |
| Transfer + 2NT (5-korts hf, jämn) | pass; med 3-korts stöd → 3M (preferens, 5-3-fiten spelar bättre) | 4M med 3-korts stöd, annars 3NT |

**Överföring + andra färg i konkurrens (felrapport #183, ägarbeslut 2026-12-21).**
Svararen passade den fullföljda överföringen (svag hand), motståndarna
balanserar, och svararen bjuder en **andra färg på 3-läget**
(*1NT–2♦–2♥–P–(2♠)–P–P–3♣*): fem kort i överföringsfärgen och fyra+ i den nya.
Budet är inte krav. Öppnaren ger **preferens**: med **minst lika många kort i
överföringsfärgen** som i andra färgen → 3 i överföringsfärgen (5-3 eller 5-2 i
den visade femkortsfärgen); med **fler kort i andra färgen** → pass. Öppnaren
hoppar aldrig, inte ens med maximum — svararen har redan begränsat sig. Samma
regel efter överföring till spader. *Med ♠AKT4 ♥A32 ♦K75 ♣K63 → 3♥.*

**"Bra 15" i SANG** (ägarbeslut 2026-07-24): mot en **sanginbjudan** (2NT, med
eller utan Stayman/transfer före) räknar öppnaren **sangpoäng** i stället för rå
hp — en 15:a med kvalitet spelar som en 16:a och accepterar:
- **tät honnörsklump** (A-K-D i samma färg) = +1 — tre säkra stick är
  sticktillverkare även i en trekortsfärg,
- **femkortsfärg** (längdpoängen) och **ess/tior över damer/knektar** lyfter som
  förut,
- **flathets-avdraget räknas inte** i sang (det är till för färgkontrakt).

En **platt quack-15** (damer och knektar, ingen färg att sätta upp) avböjer
fortfarande. Golvet 16 är alltså oförändrat — det är *värderingen* av handen som
blev ärligare (frö 20260744: ♠T72 ♥A83 ♦QT97 ♣AKQ → 3NT, 600 fanns).

#### 3♣ / 3♦ — lång lågfärg med slamintresse (felrapport #135, 2026-12-08)
6+ kort, utan fyrkorts högfärg, **utgångskrav**: **10+ hp med singel eller
renons**, annars **14+**. Svagare långa lågfärger passar eller bjuder sang som
förut; 5-4+ i lågfärgerna med 13+ går via 2♠. Öppnaren visar högfärgsstopp:

| Öppnarens svar | Betydelse |
|---|---|
| 3NT | stopp i båda högfärgerna |
| 3♥ / 3♠ | stopp bara i den högfärgen, krav |
| 4 i lågfärgen | inget högfärgsstopp, krav |

Svararen räknar slamvärden: **16+**, där en singel (+3) eller renons (+5) i
högfärgen öppnaren *inte* stoppar räknas med. Med slamvärden sätter **4m
trumfen** (krav, aldrig Gerber) och öppnaren visar sin billigaste kontroll. Utan:
pass på 3NT, 3NT med eget stopp i luckan, annars 5m. Med eget stopp i luckan
krävs 16 rena hp för 4m. *1NT–3♣–3♠–**4♣** … 6♣ med ♠A76 ♥Q ♦Q6 ♣KQJ9762 mot
♠KQJ5 ♥93 ♦AJ543 ♣A5 (förr 3NT, bet på hjärtern).* Gäller över vår ostörda
1NT-öppning.

#### Texas-transfer (4♦ / 4♥)
För en lång hf med **utgångsstyrka men utan slamintresse**:

| Svar | Betydelse |
|---|---|
| 4♦ | transfer till ♥ (6+ ♥, utgång) |
| 4♥ | transfer till ♠ (6+ ♠, utgång) |

Öppnaren fullföljer (4♥ resp. 4♠). Skillnad mot Jacoby: **Texas** = direkt
utgång utan slamintresse; **Jacoby följt av ett nytt krav-bud** = mildare
slamintresse (ger öppnaren plats att visa en bra hand).

#### Minor Suit Stayman (2♠)
2♠ = 5-4+ i minorerna (4-4 endast med starka slamhänder), GF/slamintresse,
förnekar 4-korts hf. Frågar efter öppnarens 4-korts minor:

| Öppnarens återbud | Betydelse |
|---|---|
| 2NT | ingen 4-korts minor; båda hf stoppade |
| 3♣ | 4+ ♣ (bjuds med 4-4 i minorerna) |
| 3♦ | 4+ ♦, förnekar 4 ♣ |
| 3♥ / 3♠ | stopp i färgen (letar 3NT), krav |
| 3NT | ingen 4-korts minor, maximum, båda hf stoppade |
| 4♣ / 4♦ | 4+ i minorn, maximum |

Svararen passar med minimum eller bjuder naturligt med mer. **Slam i minorn**
(steg 5 budväg 2, 2026-10-09): den NT-osäkra handen (högfärgslucka) med **31+
ihop mot visade 15** bjuder **4m = sätter trumfen (krav)** — öppnaren visar sin
billigaste kontroll, svararen frågar 4NT eller stannar i 5m. Förr var 4m en
inbjudan som öppnaren accepterade rakt till 6m. Den NT-säkra handen frågar 4NT
direkt (slam i sang). *1NT–2♠–3♣–**4♣**–4♦–4♥–4NT …*

### 4.3b Svar på 2NT (20–21 hp, balanserad) — Puppet Stayman
*(Ägardirektiv 2026-09-15. Gäller också efter 2♣–2♦–**2NT (22–24)** — samma
struktur, trösklarna två steg lägre — och, med trösklar mot 15–18, efter vårt
direkta 2NT-inkliv över deras svaga tvåa/spärr (§7.7).)*

2NT har inte 1NT:s svarsstruktur: mittemot 20–21 räcker **5 hp** för utgång, så
det finns inga inbjudningsbud. Öppnaren får vara **5-3-3-2 med en 5-korts
högfärg**, och därför är 3♣ **Puppet Stayman** — frågan gäller FÖRST en
5-korts högfärg, i andra hand en 4-korts. (Vanlig Stayman hittade bara 4-4.)

#### Översikt
| Svar | Betydelse | Konvention |
|---|---|---|
| Pass | 0–4 hp | naturligt |
| 3♣ | 5+ hp och **minst en 3-korts högfärg** (ingen egen 5-korts): frågar efter öppnarens 5-korts, annars 4-korts högfärg | Puppet Stayman ● |
| 3♦ | transfer till ♥ (5+ ♥) | transfer ● |
| 3♥ | transfer till ♠ (5+ ♠) | transfer ● |
| 3♠ | 5-4+ i lågfärgerna, slamintresse (11+) | minorfråga ● |
| 3NT | 5–10 hp utan 3-korts högfärg — till spel | naturligt |
| 4♣ | 13+ balanserad utan 4-korts högfärg — essfråga (§6.4) | Gerber ● |
| 4♦ / 4♥ | 6+ ♥ / 6+ ♠, utgångsvärden (slamhanden frågar 4NT efteråt) | Texas ● |
| 4NT | 11–12 balanserad utan 3-korts högfärg — kvantitativ | naturligt |
| 6NT | 13+ balanserad utan 3-korts högfärg | till spel |

Prioritet när flera passar: transfer (5+ högfärg) → Puppet med 4-korts högfärg
→ minorfrågan → Puppet med 3-korts högfärg → sangtrappan. Gerber-handen (13+
utan 4-korts högfärg) frågar 4♣ direkt.

#### Puppet Stayman (3♣)
**Öppnarens svar:**
| Svar | Betydelse |
|---|---|
| 3♦ | ingen 5-korts högfärg, men **minst en 4-korts** |
| 3♥ | **5 hjärter** |
| 3♠ | **5 spader** |
| 3NT | varken 4- eller 5-korts högfärg (ej krav) |

**Svararens fortsättning efter 3♦** — svararen bjuder den högfärg hen **inte**
har, så att den starka handen blir spelförare i 4-4-fiten:
| Svararens bud | Betydelse | Öppnaren |
|---|---|---|
| 3♥ | 4 **spader** (inte 4 hjärter) | 4♠ med 4 spader, annars 3NT |
| 3♠ | 4 **hjärter** (inte 4 spader) | 4♥ med 4 hjärter, annars 3NT |
| 4♦ | **båda** högfärgerna (4-4 eller 5♠-4♥), ingen slamambition | bjuder sin 4-korts högfärg — fiten är garanterad; med 4-4 den **bättre** (flest hp, lika → 4♥) |
| 4♣ | båda högfärgerna **med slamintresse** (11+) | bjuder sin högfärg på 4-läget; svararen frågar 4NT (11+ = 31 mot visade 20; 5M är aldrig inbjudan) |
| 3NT | ingen 4-korts högfärg (letade 5-3) | till spel |
| 4NT / 6NT | ingen 4-korts högfärg, 11–12 / 13+ | kvantitativ / till spel |

**Efter 3♥/3♠ (öppnarens 5-korts):** 3+ stöd → 4 i högfärgen; annars 3NT (11–12
→ 4NT kvantitativ, 13+ → 6NT). Med stöd och **slamvärden (11+)** sätter
svararen trumfen med den andra högfärgen — **3♠ över 3♥, 4♥ över 3♠** (säger
inget om den färgen) — och öppnaren öppnar cue-ronden (billigaste kontroll
under 4M, §6.2) eller stannar i 4M; kaptenen räknar hp mot visade 20: **31+
frågar** 4NT RKC (5M är aldrig inbjudan, 2026-10-10), annars utgång. **4NT direkt över ett
Puppet-svar är alltid kvantitativt** (ingen fit): öppnaren bjuder 6NT med
maximum, passar annars. *(Sondens fynd 2026-09-15: förr lästes 4NT som essfråga
och öppnaren svarade 5♦ — frö 20265815.)*

**Efter 3NT:** pass; 11–12 → 4NT kvantitativ; 13+ → 6NT.

**Efter öppnarens 3NT på min högfärgsvisning** (3♥/3♠/4♦ → 3NT, eller transfer +
3♠ → 3NT): ingen fit — 11–12 → 4NT kvantitativ (öppnaren 6NT med maximum),
13+ → 6NT, annars pass. **Efter öppnarens 4M** (fiten hittad): 11+ → 4NT RKC
(31 mot visade 20; 5M är aldrig inbjudan, 2026-10-10), annars pass — samma sak
efter 4♣/4♦ och efter transfer + 3♠/4♥.

#### 5-4 och 5-5 i högfärgerna (Smolen finns INTE över 2NT)
Smolen och Puppet använder samma bud efter 3♣–3♦ med olika betydelse, så
Smolen är borta över 2NT (kvar över 1NT). I stället:
| Hand | Väg |
|---|---|
| **5♥ + 4♠** | transfer 3♦ → 3♥, sedan **3♠** = 4 spader, utgångskrav (under 3NT). Öppnaren: 4♠ med 4 spader · 4♥ med 3 hjärter · annars 3NT |
| **5♠ + 4♥** | **3♣** Puppet: 3♠ → 4♠ · 3♥ → 4♥ · 3♦ → **4♦** (båda; öppnaren väljer, fit garanterad) · 3NT → pass |
| **5-5** | transfer 3♥ → 3♠, sedan **4♥** = 5+ hjärter också; öppnaren bjuder 4♠ med fler spader än hjärter, annars står 4♥ (en balanserad hand har aldrig dubbelton i båda) |
| svag 5-4 (0–4) | transfer till 5-färgen, signoff |

*Varför hybriden:* vägen via transfer + 4♥ för 5♠4♥ passerar 3NT och kan
tvinga fram en 4-3-fit; vägen via 3♣ + 4♦ för 5♥4♠ tappar 5-3-fiten när
öppnaren har tre hjärter utan 4-korts högfärg. Hybriden undviker båda.

#### Transfer (3♦ / 3♥) — fortsättning
| Svararens andra bud | Betydelse |
|---|---|
| Pass | 0–4 hp, signoff |
| 3♠ (efter 3♦–3♥) | 5 ♥ + 4 ♠, utgångskrav (se ovan) |
| 4♥ (efter 3♥–3♠) | 5 ♠ + 5 ♥, öppnaren väljer |
| 3NT | exakt 5-korts högfärg, balanserad, 5–10 hp — öppnaren väljer 3NT eller 4M (3+ stöd) |
| 4NT | exakt 5-korts, jämn, **11–12** — kvantitativ: öppnaren bjuder 6M med maximum och 3-korts stöd, 6NT med maximum, passar annars |
| 6NT | exakt 5-korts, jämn, 13+ |
| 4M | 6+ i högfärgen (svag hand som ändå vill spela utgång; med utgångsvärden går 6+ via Texas) |

**Texas (4♦/4♥) och slam:** 6+ högfärg med utgångsvärden går alltid Texas. Över
fullföljningen står utgången — utom i slamzonen (13+ mot 20, 11+ mot 22), där
svararen frågar **4NT = RKC i högfärgen** (trumfen är känd: 6+ mot öppnarens 2+).

**Slamvägarna gäller lika efter 2♣–2♦–2NT** (mot visade 22: utgång från 3,
inbjudan från 9, slam från 11). **Över 2NT-inklivet** finns inga färgslamvägar
(motståndarna har öppnat): trumfsättningen 3♠/4♥ och 4♣ används inte där —
bara 4M, 4♦ och kvantitativ 4NT.

*Historik:* 3♣ var vanlig Stayman (4-korts) med Smolen från 2026-07-01 till
2026-09-15. Facit: `puppet-stayman.test.ts`, `responses-2nt.test.ts`.

### 4.3c Inkliv över vår 2NT-öppning

Kliver motståndaren in med ett färgbud på 3-läget direkt över vår 2NT
(felrapport #169, ägarbeslut 2026-12-18) gäller inte Puppet Stayman längre.
Svararen bjuder så här:

- **Pass** = 0–4 hp.
- **X** = minst en fyrkorts högfärg och 5+ hp. Inte straff – dubblingen
  ersätter Stayman. Öppnaren bjuder sin fyrkorts högfärg (hjärter före spader),
  annars 3NT. Bjuder öppnaren 3♥ och svararen bara har spader, rättar svararen
  till 3♠; öppnaren höjer med fyra spader, annars 3NT.
- **3♥ / 3♠** = femkortsfärg och 5+ hp, krav. Öppnaren höjer till utgång med
  tre kort, annars 3NT.
- **3NT** = till spel, 5+ hp utan högfärg att visa.

Är inklivet en högfärg lovar X den andra högfärgen. Över deras 3♠ finns 3♥
inte kvar: sex hjärter bjuder 4♥ direkt, fem går via X.

**Öppnaren väcker.** Passas inklivet runt till öppnaren dubblar öppnaren.
Svararen (0–4 hp) tar ut i sin längsta färg – en fyrkorts högfärg går före –
eller passar för straff med fyra kort i deras färg. Öppnaren passar uttaget.

### 4.4 Svar på 2♣ (stark, konstgjord)
2♣ lovar **stark balanserad** (22+ hp) eller **stark obalanserad** som klarar
substanskraven (2026-08-31): **minst 9 spelstick** om längsta färgen är en
högfärg, **9½ med lågfärg** (en stick från utgång; lågfärgshanden är längre
från sin utgång och söker hellre 3NT via 1-läget) — **och minst 3 spelfasta
stick** (EK=2, ED=1½, E=1, KD=1, Kx=½; försvarsstyrka, så en spärrhand aldrig
låtsas vara stark). En honnörstung hand med **8½ spelstick och 4+ spelfasta
stick** (t.ex. tre ess) öppnar också 2♣. Krav. Balanserade ranger: 22–24
(→ 2NT-rebud), **25–27 (→ 3NT-rebud)** och **28–30 (→ 4NT-rebud)** — sedan
3NT-öppningen blev Gambling (2026-09-14, §3.1).

**Svararens svar (2♦ väntebud):**
| Svar | Betydelse |
|---|---|
| 2♦ | 0–7 hp, konstgjort väntebud (vanligast) |
| 2♥ / 2♠ | 8+ hp, 5+ färg, positivt GF |
| 2NT | 8+ hp, balanserad, GF |
| 3♣ / 3♦ | 8+ hp, 5+ färg, positivt GF |

**Öppnarens återbud efter 2♦:**
| Återbud | Betydelse | Krav? |
|---|---|---|
| 2♥ / 2♠ | 5+ färg, naturlig | krav 1 rond |
| 2NT | 22–24 hp, balanserad | ej krav |
| 3♣ / 3♦ | 5+ färg, naturlig | krav 1 rond |
| 3NT | 25–27 hp, balanserad | ej krav — svararen (0–7) passar; 33 nås inte mot visade 25 |
| 4NT | 28–30 hp, balanserad | ej krav — svararen passar med 0–4, 6NT med 5+ (7NT med 9+) |

- Efter **2NT (22–24)** använder svararen 2NT-konventionerna (**Puppet Stayman**,
  transfers, Texas, minorfråga — §4.3b) precis som över en 2NT-öppning, fast med
  22–24 hp mittemot (utgång redan från 3 hp).
- **2♣–2NT (positivt, 8+ balanserad)** mittemot en balanserad **25+**: öppnaren
  vet slammen (25 + 8 = 33) och bjuder **6NT** direkt, **7NT** med 29+ (37).
  Kaptenen på svararsidan räknar annars bara mot visade 22 (2026-09-14).
- Efter en **naturlig färgrebud** är utgång påtvingad (utom andra negativa);
  svararen visar stöd, ny färg (5+) eller NT naturligt. **Efter 2♣–2♦–2♥/2♠
  är hela svarsstrukturen naturlig** (ägarbeslut 2026-09-05, motorbytet §5b
  beslut 6): **3♣ = 0–7 hp, 5+ klöver · 3♦ = 0–7 hp, 5+ ruter** (bjud din
  riktiga färg, håll auktionen levande så 2♣-öppnaren får beskriva en gång
  till) · 5-korts högfärg visas naturligt (2♠ över 2♥, 3♥ över 2♠) · 3+ stöd →
  4M · och den konstlade **"jag har inget"-varningen är 2NT** (andra negativa:
  0–3 hp, ingen 5-kortsfärg, ingen fit — säger inget om sang). Utan fit, utan
  5-kortsfärg och med 4–7 hp bjuds 3NT.
- **Finaste färgen före 3NT:** efter öppnarens **minor-rebud** (2♣–2♦–3♣/3♦)
  visar svararen utan stöd och utan egen 5-korts färg en **4-korts högfärg**
  under 3NT (billigast först: hjärter före spader). Så hittas en 4-4-högfärgsfit
  — och utan fit bjuder ÖPPNAREN sangen, så 3NT spelas från den starka handen i
  stället för från svararens tomma. Först utan 4-korts högfärg blir det 3NT.
  **F5-skärpning (2026-08-08):** regeln gäller även med egen 5-korts **minor**
  som skulle **spränga 3NT** (4♣/4♦) — högfärgen under 3NT går före (frö
  20261040: 3♥ hittar 4-4-hjärterfiten i stället för 4♣ → 5♣). En egen 5-korts
  högfärg, eller en minor som ryms under 3NT, visas naturligt som förr.
- **2♣ är ingen klöverfärg (F5, 2026-08-08):** det konstgjorda öppningsbudet
  räknas aldrig som en bjuden färg — varken när kravstegen letar en egen färg
  att rebjuda (förr "rebjöds" klövern på 4-läget medan en äkta, redan visad
  6-korts spader glömdes) eller när partnern räknar fit ("bjudit klöver två
  gånger" kräver två ÄKTA klöverbud — annars höjdes 4♣→5♣ på dubbelton). I
  kravstegen rebjuds dessutom **högfärger före minorer** (finaste färg). Facit
  med revisorsfrön: `auction-2c-strain.test.ts`.
- **Höj aldrig ombudet på dubbelton med egen visad 6-korts färg:** öppnarens
  andra bud i sin egen färg i kravet är ofta TVINGAT (lovar bara 5+). Svararen
  med bara två kort där och en egen redan visad 6-korts färg **rebjuder sin
  färg** i stället för att höja (2♣–2♦–3♣–3♠–4♣ → **4♠**, inte 5♣ på ♣85).
- **Öppnarens färg två gånger efter ett positivt svar = trumf (felrapport
  #109, 2026-11-03):** har svararen svarat positivt och rebjudit sin egen färg
  (ingen fit för öppnarens) och öppnaren rebjuder sin färg en andra gång (6+),
  räknar svararen med **2+ kort** där 8+ kända trumf: öppnarens färg är trumf
  och kaptensregeln gäller mot visade 22 — 31+ → **4NT** (essfrågan i
  öppnarens färg, den senast äkta bjudna; i 31–32 kontrollbud först om det
  ryms). Under zonen placeras utgången som förut. *2♣–2♠–3♣–3♠–4♣–**4NT**–5♦
  (0/3 = tre med visshet mot 22+) –**5NT** (kungfråga) –**7♣** (två sidokungar)
  med ♠AQ864 ♥J7 ♦A974 ♣JT (12) mot ♠3 ♥AKQ5 ♦K ♣AKQ8753 (21); förr 5♣ utan
  regel.* Storslam = fem nyckelkort + tre av fyra kungar (§6.1, ägarbeslut
  2026-11-03).

**Andra negativa:** efter öppnarens kravbud (färgrebud) visar svararens
**billigaste minor** 0–3 hp (riktig bottenhand). Alla andra bud bekräftar minst
lite på fötterna och håller utgångskravet.

#### Följdbud — vid träff och vid miss

**Vid träff** (positivt svar – styrka/fit hos svararen): paret är i GF.
- Hitta gemensam trumf och **värdera slam** med kaptensregeln: när trumf är
  funnen (öppnaren stödjer svararens färg, eller svararen har 3+ kort i
  öppnarens naturliga färgrebud) räknar **svararen (kaptenen)** sin egen hand
  mot 2♣-öppningens **visade minimum 22** (22+ hp balanserad eller ~9+
  spelstick ≈ samma spelvärde): **33+ → driv** med **1430 RKC Blackwood**
  (ess + trumfdam, detaljer i §6) — **även 31–32** (ägarbeslut 2026-10-10: 5M
  är aldrig en inbjudan; i lågfärg sätter 4m trumfen först, §6.2); annars sätts
  utgången. Efter öppnarens **egen högfärg** (2♣–3♦–3M) finns ingen 5M-
  inbjudan — där visas slamintresset med kontrollbud i ny färg, och handen
  utan kontrollbud att visa bjuder 4M direkt (regeln nedan). Manuella
  **cue-bid** enligt §6.2 tolkas som vanligt.
- **Utan trumf** gäller samma kaptensmatte, men **ingen essfråga förrän
  trumfen är satt**: ett naket 4NT efter öppnarens färg-återbud är essfrågan i
  **öppnarens** färg (senast bjudna, §6.1 — ägarbeslut 2026-09-05), så
  svararen med en egen **självbärande** färg (6+ med minst två av A/K/Q)
  **rebjuder den naturligt** först (utgångskravet står) och söker slammen i
  fortsättningen — aldrig 4NT direkt för sin egen färg. **6NT direkt** bjuds
  bara när öppnarens återbud var **3NT** (styrkan visad balanserad = riktiga
  hp); efter ett **färg-återbud** utan fit kan "22:an" vara en spelstick-hand
  vars längd inte ger sangstick utan fit → auktionen fortsätter naturligt. I
  31–32 utan trumf står den vanliga utgångsauktionen (ingen kvantitativ
  inbjudan där ännu).
- **Så läser ÖPPNAREN kaptenens bud efter sitt färg-återbud** (2♣–positivt–
  3y, 2026-09-05; stödreglerna 2026-09-06 = motorbytets §5b beslut 7,
  `docs/motorbyte-plan.md`): **4NT är essfrågan i y** — den senast bjudna
  färgen (öppnaren kan inte se om svararen har 3+ stöd eller frågar för en egen
  självbärande färg; det tvetydiga fallet är bok-mot-motor-fynd 14). Ett
  **kontrollbud i en NY färg på 4-läget** (över 3NT, under utgången i y —
  aldrig svararens egen färg) **sätter öppnarens högfärg som trumf** och visar
  3+ stöd med slamintresse: 4♣ över 3♥/3♠, 4♥ över 3♠ (den balanserade
  2NT-svararen cue:ar redan på 3-läget: 2♣–2NT–3♥–3♠). Ny färg på 3-läget
  efter ett färgpositivt (2♣–3♦–3♥–3♠) är naturlig, inte kontrollbud. **3+ stöd
  utan kontrollbud att visa → 4M direkt** (fast arrival, ingen slamambition —
  samma logik som efter reverse, §6.6); med 33+ mot visade 22 frågar kaptenen
  4NT direkt. Svararens rebud i sin **egen** färg (2♣–3♦–3♥–4♦ **och**
  2♣–3♦–3♠–4♦ — samma bud, samma betydelse) är **naturlig**: 6+ kort, eller 5
  i en obalanserad hand (singel/renons någonstans, eller bra färg med två av
  A/K/Q i annat än 5-3-3-2); den förnekar 3-korts stöd och utgångskravet står.
  Utan stöd och utan rebud: ny färg under 3NT (5+, eller 4-korts högfärg —
  finaste färgen före sangen), annars **3NT** direkt (5-3-3-2 bjuder sang även
  med bra färg). Öppnaren **rättar 3NT till 4M med 6+** i sin högfärg, annars
  står 3NT. **Öppnarens stöd för svararens nya färg (2♣–2♦–2x–3y) kräver tre
  kort** — det konstgjorda 2♦-väntebudet är ingen ruterfärg (stödsvepet
  2026-10-08: förr räknades 2♦ + 3♦ som "ruter två gånger = 6+" och öppnaren
  höjde 5♦ på dubbelton; nu rebjuder hon sin bra 5-korts eller bjuder sang).
- Svararens **enkla stödhöjning** under 3NT efter sitt positiva svar
  (2♣–2♥–2♠–3♠) = slamintresse; **höjning direkt till utgång** = minimum utan
  slamintresse (på 4-läget visas slamintresset med kontrollbudet i ny färg,
  regeln ovan).
- Balanserat: efter 2NT-rebud (22–24) sätter svararen nivån med NT-stegen
  (Stayman/transfers, eller kvantitativt mot 6NT med ~10+ hp).
- *Exempel:* 2♣ – 2♥ (5+ ♥, 8+) – 3♥ (stöd, slamintresse) – cue-bids – 1430 RKC
  – 6♥.
- **Solid egen färg utan fit (2026-09-13):** har svararen visat sin färg två
  gånger (positivt svar + rebud) och öppnaren rebjudit sin egen färg två gånger
  (ingen fit), och svararens färg är **solid** (AKQJ + 6 kort eller AKQ + 7 —
  spelar utan stöd), bjuder svararen **6 i egen färg** när slamzonen nås mot
  2♣:s visade 22 (egna hp + 22 ≥ 33) eller när färgen ensam ger 9+ stick.
  Storslam kräver visshet → aldrig 7. *2♣–3♣–3♥–4♣–4♥–**6♣** med ♠Q5 ♥82 ♦KT5
  ♣AKQJT3 (förr passades 4♥ på 6-2).*

**Vid miss** (negativt 2♦, ev. andra negativa): öppnaren har jättehanden men
nästan inget mittemot.
- Efter 2♦ rebjuder öppnaren: **2NT (22–24)** – svararen passar med 0–2 hp,
  annars systembud (Stayman/transfer); **färgrebud (krav 1 rond)** – svararen
  letar utgång.
- Med en riktig bottenhand visar svararen **andra negativa = 2NT** över
  öppnarens 2♥/2♠ (0–3 hp, ingen 5-kortsfärg, ingen fit; ägarbeslut
  2026-09-05, §5b beslut 6 — förr 3♣, som nu är naturlig klöver). Då vet
  öppnaren att det är tomt mittemot och kan:
  - **rebjuda egen färg lågt** (3♥/3♠) = ej krav, svararen får passa
    (delkontrakt när utgång är hopplös),
  - **bjuda utgång** ändå (t.ex. en solid lång färg som räcker ensam),
  - **3NT** = balanserad jätte, till spel.
- *Exempel:* 2♣ – 2♦ (0–7) – 2♠ (krav) – 2NT (andra negativa, 0–3) – 3♠ (ej krav,
  svararen kan passa). Med ♣A9543 och 5 hp bjuds i stället **3♣** (naturligt).

### 4.5 Svar på svaga tvåöppningar (2♦ / 2♥ / 2♠)
Öppningen visar 6-korts färg och 6–11 hp (svag). Svar:

| Svar | Betydelse | Konvention |
|---|---|---|
| Pass | ingen utgångschans — **även 11–14 utan fit** som saknar billig egen färg | naturligt |
| höjning (t.ex. 2♥–3♥) | spärrhöjning, höjer trycket (ej inbjudan) | naturligt |
| ny färg | naturlig, 5+ färg, krav 1 rond — **på 2-läget från 11 hp, på 3-läget krävs ~15+** | naturligt |
| 2NT | konstgjord fråga om styrka + färgkvalitet | Ogust ● |
| 3NT / 4-läget | till spel | naturligt |

**Ogust (2NT-svaret):** öppnaren svarar i steg:

| Öppnarens svar | Styrka | Färgkvalitet |
|---|---|---|
| 3♣ | minimum (6–8 hp) | dålig (1 topphonnör) |
| 3♦ | minimum (6–8 hp) | bra (2 topphonnörer) |
| 3♥ | maximum (9–11 hp) | dålig (1 topphonnör) |
| 3♠ | maximum (9–11 hp) | bra (2 topphonnörer) |
| 3NT | maximum (9–11 hp) | utmärkt (alla 3 topphonnörer) |

Minnesregel: *"Minors are Minimum, 1-2-1-2-3"* (♣/♦ = minimum; antalet
topphonnörer följer 1-2-1-2-3). Topphonnörer = ess/kung/dam i trumffärgen.
Svararen placerar sedan kontraktet utifrån min/max och färgkvalitet. **Med 3+
stöd och utgångsvärden — 16+ hp, eller 13+ mittemot maximum — placeras utgång
i färgen** (5m/4M) även mittemot minimum (ägarbeslut 2026-09-25,
tävlingsjämförelsen bricka 1: ♠– ♥AQ95 ♦KQ2 ♣AQT743 stannade i 3♦ fast 5♦
stod). Kliver motståndarna in EFTER öppnarens Ogust-svar placerar svararen
ändå som ostört; ryms inte placeringen (3♦ under deras 3♠) bjuds utgång med
16+ och fit, tävlande höjning med 13+ och fit, annars pass (§7.8 b).

**Ny färg som krav:** efter t.ex. 2♥–2♠ (krav) visar öppnaren stöd, rebjuder sin
färg (minimum) eller visar en sidofärg. **Nivågräns (fel färg-spåret fix 4):**
kravet tvingar öppnarens svaga hand (6–11 hp) att bjuda vidare — en ny färg som
måste bjudas på **3-läget** (t.ex. 2♥–3♣) kräver därför en riktigt bra hand
(~15+). Med 11–14 utan fit och utan billig egen färg **passar** svararen i
stället — partnerns spärr står bäst själv. *(Konkurrens och passad hand tas
senare.)*

### 4.6 Svar på spärröppningar (3-/4-läget)
Spärren förnekar 12+ hp och tar bort budutrymme – **svararen är kapten** och
beslutar oftast direkt. Öppningarna står i §3 (3-läget: 7+ färg, svag; 4-läget:
lång färg, spärr).

| Svar | Betydelse |
|---|---|
| Pass | vanligast – ingen utgång |
| höjning (t.ex. 3♥–4♥) | spärr/avslut, höjer trycket (tvetydig för motståndarna) |
| ny färg | naturlig, 5+ färg, **krav 1 rond** |
| 3NT | till spel (stopp i sidofärger, räknar med 9 stick). **Över 3♣/3♦:** 16+ hp, honnör (A/K/D) och minst två kort i partnerns färg, stopp i alla tre sidofärgerna — annars pass |
| 4NT | ess-fråga (1430 RKC) med stor fit-hand |

**Öppnarens återbud efter ny färg (krav):** rebjuda egen färg = minimum/dålig;
höja svararens färg = stöd; visa en sidohonnör ("feature") = maximum.

**4-läges-spärrar (4♥/4♠):** lite plats kvar – svararen passar, eller bjuder slam
via 4NT (1430 RKC). En ny färg = kontroll/cue mot slam.

**Regel om 2-3-4 (för öppnaren):** våga gå bet upp till **2** stick i farozon,
**3** i lika zon, **4** i gynnsam zon (dubblat, vägt mot motståndarnas utgång).
Styr hur högt man vågar spärra.

**Färgkvaliteten på 3-läget (felrapport #148, ägarbeslut 2026-12-16).** I **första
och andra hand** sitter partnern obegränsad bakom och ska kunna lita på färgen:
spärren lovar **två av de tre högsta** (A/K/D) **eller tre av de fem högsta**
honnörerna (A/K/D/kn/10). *♥AJT8765* och *♦KQT9843* öppnar; *♦Q986432*,
*♣K976532* och *♥QT98632* passar. I **tredje hand** har partnern redan passat —
där spärrar man fritt som förut (en topphonnör räcker). Sårbar gäller alltjämt
två topphonnörer i alla händer, och 4-läget (åtta kort) är orört. Följden för
svararen: över 3♣/3♦ bjuds **3NT** bara när färgen går att springa hem — honnör
och minst två kort i den — och alla tre sidofärgerna är stoppade. Källor:
bridgebum.com (Preempts), Larry Cohen (Preemptive openings).

## 5. Återbud (öppnarens andra bud)
Öppnarens andra bud **beskriver handen** – styrka och form – så att svararen kan
placera kontraktet. Tre styrkenivåer styr valet:

| Nivå | hp | Typiskt återbud |
|---|---|---|
| Minimum | 12–15 | enklast möjliga: rebjuda färg, billig ny färg, 1NT |
| Medium | 16–18 | hoppåterbud, styrkevisning (inbjudan) |
| Maximum | 19+ | hoppskift (krav), stark NT, utgångskrav |

**Principer:**
- **Reverse** = att rebjuda en *högre* ny färg på 2-läget än sin första (t.ex.
  1♦–1♠–2♥). Lovar **extra** (~17+ startpoäng) och längre första färg. Krav 1 rond.
  En 5-4-hand som är för svag för reverse rebjuder oklart-1NT:an (felrapport #74),
  som låter svararens NMF hitta den dolda 4-korts högfärgen om en fit finns.
- **Hoppskift i ny färg** (t.ex. 1♦–1♠–3♣) = 19+ hp, utgångskrav.
- **TP-steg E (ägarbeslut 2026-07-03):** styrkenivåerna för reverse/hoppskift
  räknas i **max(hp, startpoäng)** – form (längd + kvalitetsfärger) får LYFTA
  in i reverse- (≥17, höjt från 16 i felrapport #74) och hoppskiftszonen (≥19),
  aldrig sänka under hp. En 6-4:a med 15 hp / 19 startpoäng reverserar; en 13 hp
  5-4:a som bara når 16 startpoäng är för svag och rebjuder sin färg.
  Svararen får **aldrig passa** ett hoppskift: hon placerar kontraktet
  (4M med 3-korts stöd / 3NT med stopp i fjärde färgen / 5m med fit).
  Källa: bridgebum.com ("16+ points", inte strikt HCP).
- **Slamport efter reverse/hoppskift (etapp 4, familj C):** svararen
  (kaptenen) räknar sin hand mot det **visade minimumet** (reverse 16,
  hoppskift 19) när en trumf är säkrad på egen kunskap — 4+ egna kort i
  öppnarens andra färg, eller 3+ i öppnarens första (som lovar 5+ vid
  reverse och högfärgsöppning; 4+ krävs mot hoppskiftets minoröppning):
  i **högfärgstrumf**: **31+ → 4NT RKC** (5M är aldrig en inbjudan, ägarbeslut
  2026-10-10; förr 31–32 = 5M-inbjudan med accept rakt till 6M);
  i **lågfärgstrumf** (steg 5, 2026-10-09): **31+ → 4m sätter trumfen (krav)**
  — öppnaren visar sin billigaste kontroll, kaptenen cue:ar/frågar 4NT/stannar
  i 5m (§6.2; förr 4m = inbjudan med accept rakt till 6m). Annars vanliga
  utgångsflödet. **Undantag (ägarbeslut 2026-09-05, §6.6):** efter en reverse
  i **högfärg** med 4+ stöd frågas inte 4NT direkt — svararen höjer först
  (billigt = stark, hopp = svag, fast arrival) och cue-ronden öppnas av
  öppnaren; essfrågan kommer efter kontrollbuden.
- **1x–1y–2NT** = 18–19 hp balanserad (för stark för 1NT-öppning).
- I en **2/1 GF-budgivning** är paret redan bundet till utgång – öppnaren bjuder
  då naturligt och i lugn takt (visar form först, sparar styrkebeskedet).

**Efter 1♣/1♦–1NT (felrapport #157, 2026-12-16).** Öppnaren passar med en jämn
minimihand, bjuder 3NT med 18+ jämn och hoppar till **3 i sin lågfärg** med 6+ kort
och 16+ hp (inbjudan). **En sjukorts lågfärg med singel eller renons spelar aldrig
1NT:** räcker fördelningen till inbjudan (16+ startpoäng) hoppar öppnaren till 3m
även under 16 hp. *1♣–1NT med ♠— ♥K953 ♦KT ♣AKT8654 (13 hp) → **3♣** (förr pass).*
**Dubblar de öppningen och partnern svarar 1NT (1m–(X)–1NT)** gäller samma återbud
som ostört.

### 5.1 Efter semi-forcing 1NT (1♥–1NT / 1♠–1NT)
Eftersom 1NT är *semi*-forcing får öppnaren **passa** med minimum balanserad hand
utan bra återbud. Annars beskriver hon hand och styrka. **Gäller lika när
svararen är passad hand** (ägarbeslut 2026-09-05, §5b beslut 5): samma bud,
samma återbud — 1NT döljer då bara ingen 3-korts limithöjning (Drury, §6.7).

*Efter 1♥–1NT:*
| Återbud | Betydelse |
|---|---|
| Pass | minimum balanserad, inget bättre återbud |
| 2♣ / 2♦ | naturlig ny färg, 3+ (2♣ ibland bara 2–3 vid 4-5-2-2) |
| 2♥ | 6+ ♥, minimum (12–15 hp) |
| 2♠ | reverse: 16+ hp, 5-4 i hf (5 ♥, 4 ♠) |
| 2NT | 18–19 hp, balanserad, inbjuder 3NT |
| 3♣ / 3♦ | hoppskift, 16+ hp, 5-4+, krav |
| 3♥ | 6+ ♥, 16–18 hp, inbjudan |
| 4♥ | 6+ ♥, ~19+ hp, till spel |

**Svararens svar på hoppskiftet (etapp 4, familj C):** svararen PLACERAR —
fit i **hoppskiftets färg** går före preferensen: med 4+ stöd och ~8+
stödpoäng sätts utgången i fiten (4♥ efter 1♠–1NT–3♥; efter ett minorhopp
3NT bara med håll i de objudna färgerna, annars 5m). En 3-korts preferens
till öppnarens högfärg med utgångsvärden lyfts till **4M** — aldrig ett
3M-stopp under kravet. Svaga händer (under ~8 stödpoäng) prefererar
billigast som förut.

**4m i hoppskiftets lågfärg sätter trumfen (krav)** — samma mönster som efter
ett färgsvar (§6.9 steg 5), fast hoppskiftet över 1NT visar 16+: svararen med
stöd och slamintresse bjuder 4m, öppnaren visar sin **billigaste kontroll —
även i egen hjärter/spader** (1♥–1NT–3♦–4♦–**4♥** = hjärterkontroll, ingen
utgångsplacering), svararen cue:ar vidare, och öppnaren svarar ALLTID på
partnerns kontrollbud (nästa kontroll under 5m, annars 5m) — ett kontrollbud
passas aldrig. Kaptenen (svararen) frågar 4NT i slamzon eller stannar i 5m.
Motorns egen svarare (6–10 hp) når sällan 31 ihop och placerar därför 5m/3NT
direkt; 4m är vägen för den som vill utreda. (Felrapport #108, 2026-11-01:
1♥–1NT–3♦–4♦–4♥–4♠–**pass** — öppnaren passade partnerns 4♠-cue med singel
spader, för att slamgrenens läsare bara kände hoppskiftet efter ett färgsvar.)
*1♥–1NT–3♦–4♦–4♥ (kontroll) –4♠ (kontroll) –5♣ (kontroll) –5♦ (avslut).*

*Efter 1♠–1NT:*
| Återbud | Betydelse |
|---|---|
| Pass | minimum balanserad, inget bättre återbud |
| 2♣ / 2♦ | naturlig ny färg, 3+ |
| 2♥ | naturlig, 4+ ♥, 12–15 hp (5-4 i färgerna, ej reverse) |
| 2♠ | 6+ ♠, minimum (12–15 hp) |
| 2NT | 18–19 hp, balanserad, inbjuder 3NT |
| 3♣ / 3♦ | hoppskift, 16+ hp, krav |
| 3♠ | 6+ ♠, 16–18 hp, inbjudan |
| 4♠ | 6+ ♠, ~19+ hp, till spel |

**Svararens andra bud:** preferens till öppnarens färg (svag), pass på en
naturlig minorrebid med stöd, eller höjning/NT som visar 11–12 (inbjudan). En
ny färg av svararen efter 1NT lovar 5+ kort och förnekar stöd (se §4.1-noten).
**Öppnarens hopp 3M (6+, 16–18, inbjudan) accepteras med 8+ hp och minst två
trumf** (8-korts fit); med singelton passar svararen oavsett poäng (stödsvepet
2026-10-08 — förr 4♠ på ♠Q ♥JT98764 ♦J97 ♣AT, 8 hp).

**Svararens egen färg på 2-läget** (t.ex. 1♠–1NT–2♣–**2♦**/**2♥**; felrapport
#59): naturligt, **5+ kort (oftast 6)**, svag hand utan stöd — **till spel**,
öppnaren passar (hon har redan visat minimum med sitt återbud). Med **6+ kort**
går den egna färgen före en 2-korts preferens (6-1 spelar bättre än 5-2); med
bara 5 kort prefereras först. Budet ryms bara mellan öppnarens återbud och
hennes högfärg (efter 1♥–1NT–2♦ finns inget sådant 2-läge).

**Öppnarens TREDJE bud — inbjudan ska alltid besvaras** (etapp 5, 2026-07-24):
en inbjudan från svararen får aldrig lämnas obesvarad. Öppnaren dömer på
**Bergenpoäng** (form räknas, aldrig under hp) mot det svararen visat (10–12):

| Svararens inbjudan | Öppnarens svar |
|---|---|
| 2M efter vår **nya färg** (3-korts stöd, exakt 10–11; läge 3, 2026-09-28) | 15+ Bergenp. → **4M** · annars pass |
| 3M efter vårt **2M-återbud** (3-korts stöd, 10–11) | 15+ Bergenp. → **4M** · annars pass |
| 2NT efter vårt **2M-återbud** (6+ kort) | 15+ Bergenp. → **4M** · annars **3M** — sang spelas aldrig när vi lovat sex kort |
| 2NT efter en **ny färg** (5-4-handen) | 14+ hp → **3NT** · annars pass |

Att 2NT-inbjudan *alltid* rättas till högfärgen med ett 6-korts återbud är
poängen: 1NT-svararen kan ha bara två kort i färgen, men 6-2 spelar bättre än
sang på en hand utan sidostyrka.

### 5.2 Efter ett 1-läges färgsvar (1x–1y)
Svararen har visat 4+ kort och 6+ hp (krav 1 rond). Öppnaren letar främst
**hf-fit** och beskriver sin styrka. Meny:

**Stöd i svararens färg (4 kort):**
| Återbud | Betydelse |
|---|---|
| höjning (1♣–1♥–2♥) | 4 stöd, minimum 12–15 |
| hopphöjning (1♣–1♥–3♥) | 4 stöd, 16–18, inbjudan |
| höjning till utgång (1♣–1♥–4♥) | 4 stöd, ~19+, ojämn/distributionell |

**Öppnarens tredje bud när svararen inviterar (1m–1M–2M–3M, systemfel #3
delfix 4b, 2026-08-07):** öppnaren svarar **alltid** på inviten — **14+
stödpoäng** räknat mot den kända fiten accepterar (**4M**), annars pass.
*Bakgrund frö 20260982: öppnaren passade 3♥-inviten med 15 hp + 4 trumf +
singel spader (≈18 stödpoäng) — 26 hp på 9-korts fit stannade i 3♥.*

**Egen eller ny färg (ingen 4-korts hf-fit):**
| Återbud | Betydelse |
|---|---|
| ny färg "billigt" (1♣–1♦–1♥, 1♣–1♥–1♠) | 4+ ny färg (4-korts upp), 12+, krav 1 rond |
| ny lägre färg på 2-läget (1♥–1♠–2♣/2♦) | naturlig 4+ (2♣ ibland 3), 12+, ej krav |
| rebjuda egen färg (1♥–1♠–2♥) | 6+ kort, minimum 12–15 |
| hopp i egen färg (1♥–1♠–3♥) | 6+ kort, **16+** startpoäng, inbjudan |
| hopp till utgång i egen HÖGfärg (1♥–1♠–4♥) | 6+ kort, **19+** startpoäng |

**Svararens andra bud efter 1♥–1♠–2♥** (ägarens struktur 2026-09-28,
omvärderingsfrågan läge 2): öppnaren har visat 6+ hjärter och 12–15.

| Svararens bud | Betydelse |
|---|---|
| pass | 6–9 hp, även med fem spader — "vi har visat våra händer" |
| 2♠ | **5+ spader, 10+ hp — semi-forcing:** öppnaren passar bara med 12–13 och högst två spader |
| 2NT | 11–12 balanserad, **förnekar 3-korts hjärterstöd**, inbjuder 3NT |
| 3♥ / 4♥ | 3+ hjärter (6-3-fit): 11–12 inbjudan / 13+ utgång |
| 3NT | 13+ utan hjärterstöd |

**Öppnarens tredje bud på 2♠:** tre spader → 3♠ (12–13, ej krav) eller 4♠
(14–15); högst två spader → pass (12–13) eller **3♥** (14–15, 6+ hjärter,
inbjudan). Svararen placerar sedan: 4♠ efter 3♠ bara med 12; efter 3♥ pass med
10–11, 4♥ med 12 och två hjärter, 3NT med 12 och singel.

**Stegen väger STARTPOÄNG, inte råa hp (etapp 7 hål 1, 2026-07-28).** Samma mått
som reversen och hoppskiftet i samma återbudsläge — en 6-korts färg ger
längdpoäng, så en 15-poängare med `AQT983` är i praktiken en 18:a och ska hoppa.
`pointsWithFloor` golvar vid hp, så den låsta regeln gäller: **TP får bara
uppgradera, aldrig nedgradera** — en platt 15:a rebjuder fortfarande 2 i färgen.
En **minor** stannar på 3-läget även med 19+ (5m är för högt att blåsa på en
hand partnern ännu inte hört om); bara högfärgen sätts i utgång.

*Bakgrund: förr var hoppfönstret `16–18` och räknade rå hp, så en 19+-hand föll
**igenom taket** ned i minimibudet. Frö 20261020: en hand med 20 hp / 23 TP
rebjöd `2♣` beskrivet som "minimum 12–15", och svararen passade — helt korrekt
mot vad budet sa. Fyra sådana givar i mätfröna; alla nådde bara delkontrakt när
utgång eller slam fanns.*

**Balanserade händer (NT-stegen):**
| Återbud | Betydelse |
|---|---|
| 1NT (1♣–1♥–1NT) | 12–14, balanserad (15–17 hade öppnat 1NT) |
| 2NT (hopp, 1♣–1♥–2NT) | 18–19, balanserad |

**Svararens systems on efter 2NT-återbudet (checkback, 2026-08-18).** Öppnarens
2NT (18–19 bal) *nekar* både 4-stöd i svararens färg (hade hen höjt) och en
billigt visbar 4-korts högfärg (hade hen 4 spader efter svararens 1♥ hade hen
bjudit **1♠**). Två högfärgsfitar kan ändå ligga dolda; svararen letar dem i
stället för att gissa blint 3NT:
- **Direkt 3♥/3♠** (svararen rebjuder sin **egen 5-korts** högfärg) = söker
  öppnarens dolda **3-stöd** (5-3). Öppnaren höjer till **4M** med 3-stöd, annars
  **3NT**.
- **3♣ = checkback** efter ett **1♠-svar** med **4 hjärter** (⇒ 5+ spader, annars
  hade svararen bjudit 1♥ upp). 3♣ frågar efter öppnarens **dolda 4-korts
  hjärter** (den enda högfärg hen inte kunde visa billigt — 2♥ vore reverse)
  eller **3-stöd i spadern**. Öppnaren svarar: **3♥** med 4 hjärter (4-4),
  annars **3♠** med 3-korts spaderstöd (5-3), annars **3NT**. Svararen placerar
  utgången i fiten (4♥/4♠) eller passar 3NT.
- **3NT** annars (ingen högfärg att jaga).

Svararen lovar 5+ i sin färg genom hela grenen, så en **4-3-fit spelas aldrig**
(ägarbeslut 2026-08-18: undvik 4-3). Öppnaren är redan begränsad till 18–19 och
svararen har lovat utgångsvärden genom att svara → auktionen driver alltid till
utgång.

**Extra styrka / krav:**
| Återbud | Betydelse |
|---|---|
| reverse (1♣–1♥–2♦) | 16+ hp, längre första färg, krav 1 rond |
| hoppskift ny färg (1♦–1♥–3♣) | 19+ hp, utgångskrav |

**Efter reversen, när svararen PREFERERAR tillbaka (1♣–1♥–2♦–3♣, systemfel #3
delfix 4c, 2026-08-07):** reversen är rondkrav men inte utgångskrav, så
**17-minimum får passa preferensen**. Med **18+** driver öppnaren till utgång:
**3NT** med håll i den objudna färgen *och* minst dubbelton i partnerns färg,
annars **utgång i den prefererade fiten** (5m/4M). *Bakgrund frö 20261111:
öppnaren passade 3♣ med 18 hp (♠K72 ♥6 ♦AKQ4 ♣AQ973) — 28 hp ihop dog i 3♣.
Singel hjärter → inget NT → 5♣.*

Öppnaren kan även **splintra** (hopp i ny färg, t.ex. 1♣–1♥–3♠/4♦) för att visa
4 stöd + kortfärg + extra styrka, på samma sätt som svararen gör i §4.1.

**Slam i EGEN färg efter öppnarens hoppskift (felrapport #94, ägarbeslut
2026-09-30).** Hoppskiftet (1♦–1♥–3♣) visar 19+ och utgångskrav. Svararen med
**6+ i sin egen 1-lägeshögfärg** räknar **egna hp + 19**: **33+ → 4NT (1430 RKC)
direkt**, med egen färg som trumf — "kan vi spela 7NT, vad saknas för det?" —
och placerar slammen i sin färg (6M; 7 bara med visshet). Under 33 placeras
utgången i egen färg som förr (4M = till spel). Partnern läser ett naket 4NT i
hoppskiftets färg (§5b beslut 14) — med dessa poäng spelar frågefärgen ingen
roll (ägaren). *Bricka 4: ♠K54 ♥AKQJT973 ♦Q ♣7 (15 hp) → **4NT**, 5♦ (0/3) →
**6♥** (förr 4♥ med 13 stick på bordet).*

**Slam efter öppnarens hopphöjning (F1 familj C — ärliga portar).** Öppnaren
hopphöjde din högfärg (**1x–1M–3M**, visar **16–18** med 4-korts stöd) → trumfen
är redan bestämd. Du (kaptenen) räknar **din egen hand mot det visade
minimumet 16** — aldrig partnerns faktiska kort:
- **17+ stödpoäng** (17+16 ≥ 33) → **driv**: fråga nyckelkort (**1430 RKC**) och
  placera **6 i högfärgen** (7 med alla fem nyckelkort + tre av fyra kungar i
  paret via 5NT, §6.1 — ägarbeslut 2026-11-03).
- **15–16 stödpoäng** (31–32 ihop) → **också 4NT** (ägarbeslut 2026-10-10: 5M är
  aldrig en inbjudan; nyckelkorten avgör — två saknade → 5M).
- Under det → vanlig väg (acceptera 4M med utgångsvärden, annars pass).
Visar nyckelkortssvaret att **två nyckelkort saknas** stannar kaptenen i **5M**.
Svarets inbyggda tvetydighet (0 eller 3 / 1 eller 4) löses med egen hand; går det
inte antas det höga mot en visad 15+-hand (en stark hand är i praktiken aldrig
nyckelkortslös), annars det låga — då **rättar partnern med det höga antalet
själv upp till 6** (klassisk mekanik: "med 3, bjud vidare över stoppbudet").
**Uteslutningsmetoden (ägarbeslut 2026-09-30, felrapport #94):** har partnern
visat **16+ hp** är "0 eller 3" **3 med visshet** — en sådan hand kan inte vara
nyckelkortslös — och räknas därför som grund för **storslam** (5NT-frågan när
alla fem nyckelkort är kända, §6.1). "1 eller 4" förblir en
inferens (ett ess med 16+ är fullt möjligt). *Bricka 4: 1♦–1♥–3♣–4NT–5♦–5NT–6♦–
**7♥** med ♠K54 ♥AKQJT973 ♦Q ♣7 mot hoppskiftets 19+.*

**Passad hands nya färg är naturlig och ej krav (felrapport #190, ägarbeslut
2026-12-23).** En svarare som passade före öppningen kan inte ha utgångskrav.
Bjuder hen en ny färg i andra ronden (utan hopp) är det naturligt med lång färg
(5+ kort) och **ej krav** — ingen fjärde färg, inget rondkrav. Öppnaren
**passar** med två eller fler kort i färgen. *P–1♥–1♠–2♦–**3♣**: öppnaren med
♠9 ♥A6432 ♦KQ643 ♣A2 passar (förr 3♥ "auktionen är krav").*

### 5.3 I en 2/1 GF-budgivning
Efter ett **2/1-svar** (t.ex. 1♥–2♣) är utgång redan säkrad. Då gäller:
- **Bjud naturligt och lugnt** – öppnaren behöver inte hoppa för att visa styrka.
- **"Fast arrival":** snabb väg till utgång (direkt 4 i färgen) visar **minimum**;
  att ta omvägar visar **extra / slamintresse**.
- **Ny färg** = naturlig form, krav (hela budgivningen är ju redan krav).
  Det gäller **även svararens nya färg i rond 2** (1♠–2♣–2♦–2♥, 1♥–2♣–2♦–2♠,
  1♠–2♥–3♣–3♦): **fjärde färg finns inte när 2/1 är satt** — utgångskravet
  räcker en gång, budet visar 4+ kort (ägarbeslut 2026-09-05, motorbytets §5b
  beslut 13: "det räcker med game force en gång"). Svararen visar sin 4-korts
  högfärg före 3NT; utan håll och utan naturligt bud ger hon preferens eller
  rebjuder sin färg. Öppnaren — som vet att kravet står — **höjer med fyra**,
  bjuder **sang med håll** i den objudna färgen (billigast), visar **egen
  längd** (6+ i öppningsfärgen, 5+ i andrafärgen) eller ger **preferens** till
  svararens färg med 3+; i nödfall billigaste sang (pass är förbjudet).
- **2NT** = balanserad utan extra form (~12–15) — **krav**, partnern får aldrig
  passa det (felrapport #58); **rebjuden egen färg** = 6+;
  **stöd i svararens färg** = fit.
- **Hopp / splinter** = kortfärg och slamintresse.
- **Svararens försenade stöd i öppnarens lågfärg (ägarbeslut 2026-09-03,
  felrapport #58):** efter 1m–2m′–2NT sätter svararen trumf med **3m** bara med
  **slamintresse** (stödpoäng + öppnarens visade 12 når kanske-zonen 31+,
  slamporten §6); annars är 3NT den naturliga utgången även med fit. Öppnaren
  svarar **3NT** som sangförslag när alla sidofärger är täckta (kaptenen får
  passa), annars **4m** (kravet står). Sedan cue-ronden över 3NT / 1430 RKC
  som efter inverterad höjning (§6.2). Exempel: ♠AKJ ♥— ♦AJ84 ♣AT8753 mot
  1♦: 2♣–(2NT)–3♦–(4♦)–4NT–(5♠)–6♦.
- **Svararens HOPP till 4m efter 1m–2m′–2NT** (ägarbeslut 2026-09-05,
  motorbytet §5b beslut 12; t.ex. 1♦–2♣–2NT–**4♦**, 1♣–2♦–2NT–**4♣**) =
  **trumf satt + slamdriv förbi 3NT**: 4+ stöd, driv mot slam (33+ mot
  öppnarens visade 12, kaptensregeln §5.2) och ingen sanghand (kortfärg
  någonstans). Öppnaren svarar som i cue-ronden (§6.2): **billigaste
  kontrollbud** (4♥/4♠, 4♦ över 4♣), annars **5m** utan kontroll att visa;
  kaptenen (svararen) frågar 4NT när hon vill. Boten själv fortsätter bjuda
  det billiga 3m (mer rum för kontrollbud under utgång) — regeln gäller när
  människan hoppar. *Förkastat: 4m till spel (kastar slammen) och Minorwood
  (ny konvention — senare).*
- **Svararens återbud med egen 4-korts högfärg (2026-08-07):** visas naturligt
  under 3NT när den är auktionens **tredje** färg (öppnaren rebjöd egen färg
  eller stödde svararens) — infriar 2/1-regelns löfte om att högfärgen kommer i
  återbudet (§4.2). Prioritet: **försenat stöd i öppnarens högfärg först**
  (känd 5-3-fit slår hypotetisk 4-4, ägarbeslut 2026-08-07), högfärgen före
  3NT. Är tre färger redan bjudna är högfärgsbudet i stället fjärde färg (§6.6).

### 5.4 Öppnarens återbud i konkurrens (efter partnerns enkla höjning)
Öppnar du **1♥/1♠**, en motståndare kliver in, partnern höjer till **2M** och den
andra motståndaren klämmer in ett bud (t.ex. **1♥–(1♠)–2♥–(2♠)** eller
**1♠–(2♥)–2♠–(3♥)**). Nu måste öppnaren välja – passa inte blint:

| Öppnarens bud | Betydelse |
|---|---|
| Pass | dött minimum – försvara deras kontrakt |
| **3M** | minimum men **6:e trumfen** (9+ trumf ihop) → konkurrera på lagen om totala stick (ej krav) |
| **X** | **maximal dubbling = game try** (~15–17 totalpoäng, utgångsintresse) |
| **4M** | utgång (18+ totalpoäng) |

**Varför X = game try och inte straff här?** Motståndarnas inklämda bud tar bort
utrymmet för cue-budet (den vanliga game try-vägen). I *just det läget* betyder
öppnarens X därför **game try**, inte straff – straffdubblingen ges medvetet upp.
Partnern (som höjde) dömer: **4M** med ett **maximum** av höjningen (8+ stödpoäng),
annars tillbaka till **3M** (avböjer). Golven speglar den ostörda accepten (§5.2):
15+ = game try, 18+ = utgång.

### 5.5 Krav får aldrig passas — även när du bjuder en egen väg
Ett **krav** betyder att partnern lovat bjuda igen: du får inte passa. Motorn
läser kravet direkt ur de **faktiskt spelade buden** i ostörda auktioner och
tvingar fram ett naturligt minimibud i stället för att passa — även när du
bjuder en egen väg:

| Krav | Exempel | Vem får inte passa |
|---|---|---|
| **2/1 = utgångskrav** | 1♠–2♦ … 2♠ | båda – tills utgång är nådd |
| **Ny färg = rondkrav** | 1♦–1♠ | öppnaren måste rebjuda |
| **Reverse = rondkrav** | 1♣–1♥–2♦ | svararen måste svara |

Minimibudet väljs naturligt: rebjud en egen 5+ färg → stöd partnern (3+ kort) →
ny färg → billigaste sang.

**Generell vakt (2026-09-25, ägarens krav "detta måste funka i alla lager"):**
sist i beslutstabellen ligger raden *krav-svar (vakt)*: är partnerns senaste bud
ett **krav enligt budförklaringen** (krav 1 rond / utgångskrav), obesvarat av
motståndarna, och ingen regel tog budet, tvingas samma naturliga minimibud fram.
Och ett **cue i deras färg räknas aldrig som ett utgångsbud** (faktumet
`partnerSignedOff`): 2♦–P–2NT–P–3♣–(3♠)–**4♠** passades förr ut som "utgång i
spader".

**I konkurrens (motståndarna har klivit in) gäller krav också — men mildare.**
Ett inkliv "lånar" utrymme, så ett fritt 2-över-1 lovar värden **utan att lova
utgång**. Därför är alla krav i störd budgivning **rondkrav** (partnern får inte
passa, men budgivningen får stanna *under* utgång), aldrig utgångskrav:

| Krav i konkurrens | Exempel | Vem får inte passa |
|---|---|---|
| **Fritt bud (ny färg)** | 1♦–(1♠)–2♣ | öppnaren måste rebjuda |
| **Fritt bud på 1-läget** | 1♣–(1♦)–1♠ | öppnaren måste rebjuda |
| **Reverse** | 1♣–1♥–(1♠)–2♦ | svararen måste svara |

Ett fritt bud = en **ny egen färg** som du fritt väljer att bjuda över inklivet
(du kunde ha passat). Det lovar riktiga värden och är rondkrav. **Nivåerna:**
1-läget från 6 hp, 2-läget från 10, **3-läget från 12** (5+ färg; sunt förnuft-
svepet 2026-09-25 — förr fanns inget fritt bud alls på 3-läget, så 1♠–(2♥) med
♠– ♥J98 ♦KJ7 ♣AKQJ982 passade). Undantag som
*inte* är detta krav: ett **hopp** (kan vara svagt/spärrartat), ett **cue i deras
färg** (= stödhöjning, sköts separat), en **passad hand** (redan begränsad),
**X + egen färg** (dubblarens ombud = invit, ej krav — fel färg-spåret fix 5b),
en färg **öppnaren själv redan bjudit** (= höjning, ingen ny färg — fix 6) och
ett bud på **utgångsnivå** (utgången är målet, inget rondkrav hänger kvar —
fix 6: förr "tvingades" öppnaren dra partnerns 4♥ till 5♦ bet).

### 5.6 Rätt nivå med fit — minorutgång blåses ut vid utgångsvärden
Har du **fit i partnerns lågfärg** och **utgångsvärden** (13+ stödpoäng) ska ni nå
utgång, inte stanna på ett inbjudande hopp. Balanserad hand → **3NT**; annars
**5 i lågfärgen**. (En bara *inbjudande* fit, 11–12 stödpoäng, höjer fortfarande
lugnt till 3-läget – den blåses aldrig till utgång.)

Två självklarheter som motorn nu också följer (fel färg-spåret fix 1,
2026-07-21 — "5♣-ryckaren"): **konstgjorda bud är ingen färg att stödja**
(partnerns Stayman-2♣/3♣ eller överföring direkt över egen sidas sang lovar
inte färgen, §4.3), och **partnerns färdiga utgångsbud respekteras** — står
partnerns 3NT/4♥/4♠/5-minor obestritt hittar boten inte på en "höjning" till
en annan strain (förr kunde 1NT–2♣–2♦–3NT ryckas till 5♣ på en 4-korts
klöver → bet i stället för hemspelad utgång).

### 5.7 New Minor Forcing (NMF)
När du svarat en **högfärg på 1-läget** och öppnaren rebjuder **1NT** (12–14 bal)
kan hens hand dölja **3 kort i din högfärg** (en 5-3-fit) eller en egen 4-korts
högfärg. NMF hittar den: du bjuder den **oanvända lågfärgen** (2♣/2♦) som ett
**konstgjort, tvingande** frågebud — det säger inget om lågfärgen, bara *"beskriv
din hand"*.

| Auktion | NMF-budet |
|---|---|
| 1♣–1♥–1NT | **2♦** |
| 1♦–1♥–1NT | **2♣** |
| 1♥–1♠–1NT | **2♣ / 2♦** (bjud den starkare = antyder stopp) |

**Krav: 5-korts högfärg + UTGÅNGSKRAV — 13+ rena hp** (ägarbeslut 2026-09-29,
felrapport #91; förr 11+ = inbjudan eller bättre). NMF får också användas av
handen med **5+ kort i öppnarens lågfärg och slamvärden (19+ hp)** — den höjer
lågfärgen i nästa rond (se "Färgvisning med slamvärden" nedan; ägarbeslut
2026-09-05, §9). Ostört läge; störs 1NT-rebudet gäller andra verktyg. Priset:
du ger upp det naturliga svaga 2-budet i NMF-lågfärgen. NMF gäller **även när
öppnarens 1NT var reservfallet** ("oklart", §5.2 steg 7) — det är fortfarande
ett 1NT-återbud och svararen behandlar det likadant (systemfel #2, 2026-08-07;
förr föll de auktionerna ur systemet och kravet kunde passas, frö 20261317).

**Inbjudningshanden (11–12 hp) går inte NMF:**

| Svararens hand efter 1m–1M–1NT | Bud |
|---|---|
| 11–12 hp, **femkorts** högfärg | **2NT** — inbjudan (kan alltså dölja fem kort i högfärgen) |
| 11–12 hp, **sexkorts** högfärg | **4M direkt** — 1NT lovar två kort, så 6-2-fiten är känd |
| 13+ hp, femkorts högfärg | **NMF** (utgångskrav) |

Öppnaren svarar på **2NT-inbjudan** med **pass (minimum 12) eller 3NT (maximum
13–14)** — oavsett stöd i partnerns högfärg (ägarbeslut 2026-09-29: en 5-3-fit
i högfärgen får ibland spelas i sang, priset för enkelheten).

**Passad hand** (ägarens regel 2026-09-29): en passad hand kan inte ha utgångskrav,
så den nya lågfärgen är **naturlig** — **5+ i högfärgen och 4+ i lågfärgen, 8+ hp,
ej krav**. Budet ber partnern **välja färg och stanna lågt**: öppnaren bjuder
**2M med 3+ kort** i högfärgen, annars **passar** i lågfärgen; svararen passar
sedan. Under 8 hp är den passade handen tyst (vi spelar 1NT); 11–12 utan lågfärg
att visa → 2NT som opassad. (Förr gällde NMF även passad hand — rivet.)

*Felrapport #91 (bricka 11, 2026-09-28): 1♦–1♠–1NT med ♠AQT865 ♥KJ98 ♦J ♣97
(11 hp, sex spader) → **4♠ direkt**. Förr NMF 2♣ → 3♣ → pass i en konstgjord
färg med två små klöver.*

**Öppnarens svar** (prioritetsordning). Min/max delas vid **12 / 13–14**
(felrapport #73, ägarbeslut 2026-09-17): 13 är ett accept-värt maximum (samma
tröskel som den kvantitativa 4NT-accepten), 12 är dött minimum — så svararens
starka hand kan skilja "död 12" (→ utgång) från "13–14" (→ slam):
1. **4-korts andra högfärg** → bjud den billigast (jagar 4-4; visar inte min/max
   här — ett hopp skulle äta upp svararens minor-höjningsutrymme).
2. **3-korts stöd** i din högfärg → `2M` (minimum 12) / hopp `3M` (maximum 13–14).
3. **Stopp i den objudna färgen** → `2NT` (min 12) / `3NT` (max 13–14).
4. **4 kort i NMF-lågfärgen** → höj den (`3m`).
5. Inget av ovan → **rebjud egen färg** (nödutväg – NMF är krav, pass förbjudet).

**Din placering — alltid utgång (NMF var utgångskrav, pass under utgång är
förbjudet):** har öppnaren visat **stöd** → `4M`. Visade öppnaren **sang/ingen
fit** (2NT, höjd NMF-lågfärg eller rebjuden egen färg) → `3NT` — men med **6+ kort
i din högfärg** → `4M` (öppnarens sang lovar 2+ kort, så fiten är säker på egen
hand). Öppnarens min/max (hopp/3NT = maximum) används av slamräkningen nedan.

**Färgvisning med slamvärden (19+ hp; ägarbeslut 2026-09-05).** Visade öppnaren
inget stöd rebjuder du **`3M` = 6+ kort, slamintresse, utgångskrav** — öppnaren
sätter trumfen med `4M` (sangen lovade 2+ kort), och du frågar **`4NT` (1430 RKC)**
med 33+ räknat mot visade 12, inbjuder `5M` med 31–32. Med **5+ kort i öppnarens
lågfärg** höjer du i stället: **`3m` = 5+ stöd, slamintresse, utgångskrav** —
öppnaren föreslår `3NT` med håll i alla sidofärger, annars `4m` (trumfen
bekräftad), och cue-ronden (§6.2) förs över 3NT/4m: 33+ → 4NT, 31–32 →
billigaste kontrollbud (eller `4m` över 3NT som inbjudan). Under 19 hp gäller
placeringen ovan — slam med känd färg går aldrig via 4♣/4NT direkt över sangen.

**Slam efter 1NT-återbudet (ärliga portar; ägarbeslut 2026-09-05).** Öppnarens
1NT-återbud visar **12–14**. Du (kaptenen) räknar **din egen hand i hp mot det
visade intervallet** — aldrig partnerns faktiska kort, och kortfärger lyfter
inte värderingen (partnern har bara sagt "sang"). Fyra vägar, i den ordningen:
1. **Färg att visa** — 6+ egen högfärg, 5+ kort i öppnarens lågfärg, ELLER (ny,
   felrapport #73) en **4-korts högfärg med slamvärden (19+)** → **New Minor
   Forcing** och sedan färgvisningen ovan (`3M` / `3m`); slammen frågas med
   **4NT RKC i den satta trumfen**. Slam med känd färg går **aldrig** via
   4♣/4NT direkt över sangen. Den 4-korts-högfärgs-handen håller budgivningen
   LÅG via NMF (utgång är känd) och landar sedan **3NT mot en död 12:a** men
   **6NT mot ett accept-värt 13–14** (utforskningen avslöjar öppnarens min/max).
2. **Jämn hand utan färg att visa, sikte på sang, 21+ hp** (kan räkna 33 mot
   partnerns minimum 12) → **Gerber 4♣** (§6.4: 4♣ är Gerber även över ett
   NT-*återbud*) — mot ett så snävt intervall är essen det verkliga okända,
   styrkan räknar du själv: placerar **6NT** (stannar i 4NT om två ess saknas;
   7NT bara med alla ess + storslamszon mot minimum).
3. **Jämn hand UTAN högfärg (1♦-svar), på gränsen 19–20 hp** (slam bara om
   öppnaren har max) → **kvantitativ 4NT**: öppnaren bjuder 6NT med 13–14, passar
   med 12. **4NT direkt över sang-återbudet är alltid kvantitativt** (som i
   standard-2/1). (En 19–20-hand MED 4-korts högfärg går i stället NMF, punkt 1.)
4. Ingen slamambition → **3NT** (eller NMF-vägen till utgång).
Direkta inbjudningar `5M` / `4♦` / `4♣` över sangen finns inte: 4♣ är Gerber
(§6.4) och 5M/4♦ ersattes av NMF-vägen (2026-09-05; förr fanns "Gerber med
placering i egen färg" och inbjudan 5M/4♦ — bok-mot-motor-fynd 6 och 15).
En gömd 4-4-fit går inte att *veta* utan att kika → den jagas inte här.
Bottarna följer samma regler som en människa: de kan **missa** en slam som råkar
sitta (t.ex. med bara 4-korts stöd i öppnarens minor) — det är systemriktigt.

### 5.8 Öppnarens rond-2 i konkurrens efter partnerns nya färg / 1NT
Systerfallet till §5.4 (som gällde partnerns *höjning*). Du öppnar **1 i färg**, en
motståndare kliver in, partnern svarar med en **fri ny färg** eller **1NT** (inte en
höjning), och motståndarna **konkurrerar över svaret** (t.ex. **1♣–(1♦)–1♥–(2♦)**,
**1♥–(1♠)–2♣–(2♠)** eller **1♣–(1♦)–1NT–(2♦)**). Nu är rondkravet tekniskt av –
motståndarna har "lånat" utrymmet – så du får själv välja. Passa inte bort en stark
hand:

| Öppnarens bud | Betydelse |
|---|---|
| **4M** | 18+ totalpoäng **med högfärgsfit** → utgång |
| **3NT** | 18+, jämn hand med **stopp i deras färg** |
| **cue i deras färg** | 15+ utan klar naturlig utgång → **extra / (utgångs)krav** – hjälp mig välja rätt utgång |
| **inbjudande hopphöjning** (t.ex. 3♥) | 15–17 **med högfärgsfit** → naturlig inbjudan |
| **3M / bjud om egen färg** | minimum men **egen 6+ färg** → tävla (lagen om totala stick) |
| **enkel höjning** | minimum **med fit** → tävla |
| Pass | minimum utan lång färg eller fit → sälj inte, men höj inte heller |

**Partnerns svar var TVINGAT av din egen (återöppnings)dubbling — felrapport
#87 (2026-09-28):** i **1♦–(2♠)–P–(P)–X–(P)–3♣–(3♠)–?** lovar 3♣ **noll** hp,
inte 6+, så tabellen ovan gäller inte: **ingen cue, inget utgångskrav.** Med fit
räknar öppnaren Bergenpoäng mot ett svar som kan vara tomt: **27+ → lågfärgs-
utgång (5m) / 24+ → 4M**, **21+ → inbjudande höjning** (billigaste höjningen,
ej krav — partnern går vidare med maximum), annars **pass** — spärren står.
*Bricka 9: ♠— ♥A874 ♦AJ753 ♣AKT8 (16 hp, 25 Bergenpoäng) cue-bjöd 4♠ och
tvingade partnern till 5♣ bet; nu 4♣.* Står partnerns påtvingade svar (ingen
mer konkurrens) höjer öppnaren det **bara med 4+ kort** — svaret lovar fyra, inte
fem, "då det dubblas är det tydligt att öppnaren inte hade 5+" (ägarbeslut
2026-10-11, samma princip som dubblarens beslut A 2026-10-08).
**Detsamma gäller när de redubblar din dubbling eller bjuder vidare över svaret
(felrapport #195, 2026-12-25):** svaret lovar fortfarande noll hp och fyra kort,
så cue/utgångskrav finns inte. **Med tre kort i partnerns färg (ägarbeslut
2026-12-26 och 2026-12-28):** står svaret kvar passar öppnaren — partnern flydde
och var tvungen att bjuda. **Bjuder de vidare över svaret** tävlar öppnaren **i
ozon** med den billigaste höjningen på **18+ hp** (ej krav) — också när den är
högfärgsutgången 4♥/4♠, men aldrig till femläget och högst en gång. **I zon
passar hen**, liksom med mindre än 18 hp: tio stick på sju trumf mot en hand som
kan vara tom kostar för mycket i zon. *1♥–P–P–(1♠)–P–(2♠)–P–P–X–(XX)–3♣–(3♠)
med ♠6 ♥AKkn42 ♦K963 ♣AK2 (18 hp): 4♣ i ozon, pass i zon. Passar de 3♣: pass.
1♦–P–P–(1♠)–P–(2♠)–P–P–X–P–3♥–(3♠) med ♠6 ♥AK4 ♦AKkn42 ♣K963 (18 hp): 4♥ i
ozon, pass i zon. Förr såg vakten inte svaret bakom redubblingen, och handen
cue-bjöd 4♠ mot en partner som passat öppningen.*

**Står partnerns fria högfärgsbud kvar (de passar) — felrapport #55:** budet
lovar **5+** (den negativa dubblingen tar 4-kortsfallet), så öppnaren höjer på
**3-korts stöd** med samma skala som §5.2: **12–15 enkel höjning, 16–18
hopphöjning (inbjudan), 19+ utgång.** **Undantag (experterna, 2026-10-08):
över 1♦ efter lågfärgsöppning (1♣–(1♦)–1♥/1♠) lovar det fria budet bara
fyra** — dubblingen hade lovat båda högfärgerna — så öppnaren höjer och tävlar
bara med **fyra** kort (§7.4). Svararen räknar sedan **Bergenpoäng**
mot den kända fiten (längden i egen trumf räknas): **14+ → utgång, 12–13 →
inbjudan 3M** (öppnaren antar med 14+ stödpoäng), annars pass. *Giv 2:
1♦–(1♥)–1♠–P–2♠–P–4♠ med ♠KQ87432 mittemot ♠AJ9 — 11 stick; förr 2♣ med 6.*
Samma 3-korts-regel gäller i tabellen ovan när de konkurrerar över det fria
högfärgsbudet.

**Inbjudan i öppnarens andra färg (ostört, tyck till #159, 2026-12-21):**
hopphöjer svararen högfärgen öppnaren visade i återbudet (1♣–1♥–1♠–**3♠**) är
det en inbjudan — med utgångsvärden hade svararen gått via fjärde färg.
Öppnaren **antar med 14+ stödpoäng (4♠), annars pass**. *Ex:* ♠Q652 ♥KJ ♦K72
♣A852 (13 hp) → pass.

**Står partnerns fria LÅGFÄRGSBUD på 2-läget kvar (pliktsvepet K5,
2026-09-02):** budet lovar 5+ och 10+ hp, så öppnaren höjer på 3-korts stöd —
**12–13 → 3m** (enkel höjning, partnern går vidare med extra), **14+ → 3NT med
stopp i deras färg**, annars **4m** (hopphöjning = inbjudan till 5m). Förr
blåste öppnaren minorutgång direkt: *1♥–(1♠)–2♣–P–**5♣** på ♠63 ♥KQJ96 ♦A7
♣JT98 — utan spaderstopp och långt från elva stick; 3♣ är rätt.*

**Utan stöd för det fria budet (motorbytet etapp 4 familj 4, 2026-09-08; ägarregel
2026-09-12):** det fria budet är rondkrav (§5.5), så öppnaren bjuder alltid:
**egen 6+ färg → rebjud** den · **stopp i deras färg → billigaste sang**
(semi-balanserad räcker; 18–19 hoppar i sang; minimum-sangen bara utan 5-korts
högfärg — den rebjuds hellre) · **INGET stopp + 5-4** (5 i öppningsfärgen + 4 i en
högre ny färg) → **den högre färgen** på öppningsstyrka (ägarregel: detta är INTE
längre ett 17+-reverse, utan ett formvisande 5-4-bud utan stopp) · **ny lägre
färg** (4+) naturligt · sist **rebjud öppningsfärgen** (5 kort, minimum).
*1♣–(1♦)–1♠–P med ♠6 ♥KQ84 ♦85 ♣AQJ85 (5♣-4♥, inget ruterstopp) → **2♥**
(5-4 utan stopp); med ♦A5 ♣AKJ85 (ruterstopp men singelspader → varken 2NT eller
5-4) → 2♥ (17+ reverse).*

**Svararens fortsättning efter det fria budet** när öppnaren *inte* höjde
(rebjöd egen färg, ny färg eller sang, bara pass efter): **egen 6+ färg →
utgång i högfärgen** med 13+ inklusive längden och minst 10 hp, annars rebjud
(inbjudan) — den egna färgen går **före** ett tunt stöd åt partnerns rebjudna
färg (*1♦–(1♠)–2♥–P–3♦–P med ♠A ♥AKJ87542 ♦T97 ♣7 → **4♥**, inte 5♦*) ·
**13+**: utgång med fit (3+ mot en rebjuden 6+ färg, 4+ mot en ny färg: 4M, 3NT
med stopp, annars 5m), **3NT** med stopp i deras färg, annars **cue i deras
färg = utgångskrav** (partnern bjuder 3NT med stopp) · **10–12** med 3+ stöd
för en rebjuden 6+ färg → billigaste höjning (inbjudan, ryms den på 3-läget) ·
annars **pass** — öppnaren visade minimum. Öppnarens **reverse eller hopp** är
krav och passas aldrig (kravvakten §5.5).

**Efter öppnarens 5-4-bud** (den högre nya färgen = 5-4 utan stopp, ägarregel
2026-09-12): svararen bjuder om sin **egen 6+ färg** (t.ex. 3♥ efter ett 2♥-fritt
bud → hittar 8-korts fiten), **3NT** med **stopp i deras färg + öppningsvärden**
(12+), **2NT** med **stopp** utan fulla öppningsvärden (10–11); annars stöd/pass.

**Öppnarens cue lovar inget stöd** (rapport #144, 2026-12-13): cuet visar extra
(15+) utan ett klart naturligt bud — med stöd höjer öppnaren direkt. Förklaringen
säger det i klartext; förr stod "stark höjning av partnerns färg". *1♣–(1♦)–1♥–(2♦)–
**3♦** med ♠KT8 ♥A2 ♦K3 ♣KQJ642: Syd med ruterstopp bjuder 3NT, inte 3♥.*

**Svaret på öppnarens cue** ("hjälp mig välja utgång" i tabellen ovan): cuet är
krav — **stopp i deras färg → 3NT** · **3+ stöd i partnerns visade 5+ högfärg
→ 4M** · **egen 6+ färg → rebjud** (utgång i högfärg) · **4+ stöd i partnerns
färg → billigaste höjning** (partnern placerar) · sist billigaste sang. *Förr
passade svararen cuet (frö 20270156).* **Dubblar motståndaren cuet ändrar det
inget** — kravet står kvar och svaret är detsamma (felrapport #107, 2026-10-31:
*1♣–(2♠)–X–(P)–3♣–(P)–3♠–(X) → **4♣**, inte pass*).

**Fiten mäts mot vad svaret lovade:** ett **fritt** högfärgsbud lovar 5+ (tre
räcker), ett **ostört** 1-lägessvar (1x–P–1y–inkliv) lovar 4+ — då krävs fyra;
exakt tre är stöddubblingens (§7.4).

**Trösklarna speglar delbit 6 / §5.4:** ~15 = visa extra, 18 = driv utgång, en egen
6:e färg tävlar på minimum. **Cue-budet i motståndarnas färg** är verktyget för att
visa extra utan ett klart naturligt bud (t.ex. 17 hp med en lång färg men utan stopp
i deras färg → cue och fråga efter stopp för 3NT). Styrkan mäts som **stödpoäng när
det finns en fit** (form lyfter), annars ren hp – så en lång svag färg aldrig blåser
upp handen till ett falskt utgångskrav.

### 5.9 Öppnarens återöppning när partnern PASSADE inklivet
Systerfallet till §5.8: här sa partnern **inget** (passade inklivet), så öppnaren
riskerar att **sälja given** i rond 2. Två lägen, beroende på vad RHO gjorde:

**A) RHO konkurrerade** (t.ex. **1♣–(1♠)–P–(2♠)**). Partnern passade, men motståndarna
budade vidare. Öppnaren säljer inte en bra hand:

| Öppnarens bud | Betydelse |
|---|---|
| **bjud om egen färg** (t.ex. 3♣) | **egen 6+ färg** → tävla (lagen om totala stick) |
| **X (återöppning)** | 15+ hp och **kort (≤2) i deras färg** → takeout, välj färg partner |
| Pass | minimum utan lång färg / utan kort i deras färg — **och ALLTID när deras senaste bud är utgång** (fel färg-spåret fix 6: lagen gäller delkontraktsnivåer; 5♥ på 6-korts färg över deras 4♠ mittemot en passad partner är en gåva) |

**B) RHO passade också** – inklivet är passat runt till öppnaren i **utpassningssitsen**
(t.ex. **1♠–(2♥)–P–P**). Partnern gör ofta en **trap pass** (hen sitter med inkliparens
färg bakom sig och väntar på att du ska återöppna). Gäller **även 1-läges inkliv**
(t.ex. **1♣–(1♠)–P–P**, lagat via felrapport #38 – förr såldes de). Öppnaren
återöppnar villigt:

| Öppnarens bud | Betydelse |
|---|---|
| **X (återöppning)** | **kort (singel/renons) i deras färg** → takeout; partnern kan **konvertera till straff** genom att passa |
| **bjud om egen färg** (t.ex. 2♠) | **egen 6+ färg** → tävla, sälj inte med en 6-korts färg |
| **X (återöppning)** | 15+ hp (extra) även utan kort i deras färg |
| **bjud om egen färg** (t.ex. 2♣) | **egen 5-korts öppningsfärg OCH kort (≤2) i deras färg** → tävla (felrapport #66); korthet gör en fit trolig, partnern sitter ofta med längd/värden i övrigt |
| Pass | jämn minimum, **3+ i deras färg**, ingen egen längd → sälj (partnern hade en chans) |

**Balanseringsfilosofi:** i utpassningssitsen är partnern **markerad med värden**
(annars hade motståndarna budat vidare), så en återöppning på **kort i deras färg** är
billig – och en trap pass hos partnern (längd + honnörer i deras färg) blir en **straff**
när hen konverterar din takeout-dubbling.

**Svararens svar på återöppningsdubblingen (motorbytet etapp 4 familj 4,
2026-09-08):** X:et är upplysande och får inte passas bort tyst. Med **längd
OCH honnörer i deras färg** (4+ kort med 4+ hp i färgen, eller 5+ med 3+) →
**straffpass** (trap pass, §7.3); annars **längsta färg utanför deras**
billigast (partnerns öppningsfärg räknas med 3+ stöd), **5+ högfärg och 12+ →
utgång**. *1♥–(2♦)–P–P–X–P med ♠T64 ♥94 ♦6532 ♣K954 → **3♣** — fyra hackor
i ruter är ingen straff (förr passades X:et och 2♦X spelades).* **Redubblar
de X:et ändras ingenting** (felrapport #116): svaret är detsamma som utan XX —
*1♥–(1♠)–P–(2♥)–P–(2♠)–P–P–X–(XX)–? med ♠A ♥965432 ♦543 ♣654 → **3♥**, aldrig
pass* (annars spelar de ett redubblat delkontrakt ingen ville straffa). **Aldrig en
färg motståndarna bjudit** (2026-09-13, frö 20263370: 2♥ i inklivarens färg
lästes som cue-höjning → 5♦ på 18 hp ihop); bara vår egen öppningsfärg får
väljas även när de cue-bjudit den.

**De flyr efter vårt straffpass (felrapport #187, ägarbeslut 2026-12-22).** När
partnern lät vår dubbling stå för straff är handen vår. Flyr de till en ny färg
**till och med 3-läget** spelar de aldrig odubblat:

- **Gäller oavsett vem som öppnade** (ägarbeslut 2027-01-02): vår 1-öppning med
  en dubbling som fick stå, eller **deras 1-öppning i färg** där vi dubblade
  öppningsfärgen — direkt, balanserande eller efter deras enkla höjning — och
  partnern lät dubblingen stå. Dubblingar av konstgjorda bud räknas inte hit.
- **Varje dubbling från oss är straff** — från båda händerna. Partnern sitter kvar.
- **Första hand** (direkt efter flykten) dubblar med **fyra kort i flyktfärgen,
  eller tre med två honnörer**. Med för lite **passar** hen — och **passet är krav**.
- **Egen färg i stället för dubbling** visar en hand som inte vill försvara:
  **6+ kort i den egna färgen och högst singel i flyktfärgen**.
- **Sista hand** (efter partnerns kravpass) **passar aldrig**: dubblar med **tre
  eller fler kort** i flyktfärgen, annars **preferens till partnerns färg** med två
  kort (**på 4-läget krävs fyra kort**, ägarbeslut 2027-01-02), annars egen
  femkortsfärg — och dubblar ändå om inget bud finns.
- **På 4-läget och högre** gäller inget krav; pass får stå.

*P–1♠–(2♥)–P–(P)–X–(P)–P–(3♦)–? med ♠KJ9853 ♥2 ♦KQT5 ♣T5 → **X**, och partnern
sitter kvar (förr bjöds 3♠ på "egen sexkortsfärg", fyra bet dubblat).*

*(1♥)–P–(P)–X–(P)–P–(2♣)–? med ♠QJ107 ♥65 ♦K1092 ♣AKQ → **X** (de öppnade,
balanseringsdubblingen fick stå). P–1♣–(2♥)–P–(P)–X–(P)–P–(3♦)–P–(P)–? med
♠J7 ♥AJ865 ♦92 ♣10943 → **4♣** (fyra kort i partnerns färg; med tre → X).*

**Partnerns preferens på återöppningsdubblingen (felrapport #153, 2026-12-16).**
Passade partnern inklivet och bjuder din färg först när du återöppnat med dubbling
(*1♥–(1♠)–P–(P)–X–(P)–2♥*) är det en **preferens från en hand som inte räckte till
en höjning — högst 5 hp** — ingen konkurrenshöjning på 6–9. Utgång bjuds aldrig
direkt: **19+ hp bjuder in med 3M, annars pass.** Partnern **accepterar med tre
trumf och toppen av sitt pass (4–5 hp)**, annars pass. *♠AK8 ♥T6542 ♦AKQ ♣K3
(19 hp) → **3♥**, inte 4♥; partnern med ♠QT ♥QJ7 ♦8543 ♣T952 höjer till 4♥.*

**Sen dubbling av deras utgång är straff (felrapport #186, 2026-12-22).** Har
öppnaren redan **passat en gång** efter öppningen och motståndarna sedan bjuder
utgång, är dubblingen **straff, ingen återöppning** — den som ville tävla hade
bjudit tidigare. Partnern **passar**. *1♦–(2♣)–P–(2♦)–P–(3♣)–P–(5♣)–X: partnern
med ♠T432 ♥T876 ♦J853 ♣3 passar, tar inte ut i 5♥.* Dubblar öppnaren deras utgång
**direkt**, utan att ha passat (*1♥–(4♠)–P–(P)–X*), är det fortfarande en
återöppningsdubbling.

**Höjning från den som passade öppningen (felrapport #172, ägarbeslut 2026-12-18).**
Passade partnern din öppning och höjer först i nästa rond
(*1♠–P–P–(2♥)–P–(P)–2♠*) visade passet **under 6 hp** — höjningen tävlar bara om
delkontraktet. Samma dom som ovan: **19+ hp bjuder in med 3M, annars pass**;
partnern accepterar med tre trumf och 4–5 hp. *♠KQJ82 ♥KQ763 ♦– ♣AT2 (15 hp)
passar 2♠ (förr 4♠).*

### 5.10 Öppnarens sang-återbud när vår MINOR höjts i konkurrens
Du öppnar **1♣/1♦**, en motståndare kliver in med en färg, och partnern **höjer din
minor** (t.ex. **1♦–(1♠)–2♦**). Med en **stark, sangduglig hand** (jämn eller egen 6+
minor) och **stopp i motståndarens färg** visar du styrkan i sang i stället för ett
tyst färgbud som säljs billigt (annars nådde en 19-hand bara 2 i en färg):

| Öppnarens bud | Betydelse |
|---|---|
| **3NT** | 20+ hp, stopp i deras färg → utgång (spela) |
| **2NT** | 18–19 hp, stopp i deras färg → **inbjudan** |
| (annat) | under 18 → som förr (tävla / pass) |

Efter **2NT-inbjudan** dömer **höjaren**: med ett **maximum av höjningen (8+ hp)**
höjer hon till **3NT**, annars **pass** (stannar i 2NT). En jämn 19-hand med extra
kvalitet (startpoäng ≥20) uppgraderade oftast redan sin **öppning** till 2NT (§3), så
den här grenen fångar 18–19 utan den kvaliteten samt starka fördelningshänder.

### 5.11 Öppnarens svar på partnerns CUE-höjning — 3NT före 5m
Du öppnar 1 i färg, en motståndare kliver in, och partnern **cue-bjuder deras
färg** (= limithöjning eller bättre av din färg, krav). Öppnarens svar:

| Öppnarens bud | Betydelse |
|---|---|
| **3NT** | **jämn hand + stopp i deras färg** (minorfit) → rätt utgång är 9 stick, inte 11 |
| utgång i vår färg (4M/5m) | maximum (15+) utan sang-alternativet |
| billigaste återbud i vår färg | minimum, **ojämn hand eller inget stopp** |

- **Poängen (fel färg-spåret fix 3):** med **minorfit** är 3NT den naturliga
  utgången. Förr återgick öppnaren ALLTID billigast på minimum, och cue-bjudaren
  utan eget stopp satte 5m — fast stoppet satt hos öppnaren (t.ex. ♣K2 bakom
  inklivaren) och 3NT var hemma. Nu bjuder öppnaren 3NT direkt med jämn hand +
  stopp, oavsett min/max (cuet driver ändå till utgång — det här väljer den
  BÄTTRE utgången).
- Minimiåtergången betyder därmed ärligt **"ojämn hand eller inget stopp"** —
  cue-bjudarens fortsättning (3NT med eget stopp, annars 5m) blir ett informerat
  val i stället för en chansning.
- **Högfärgsfit rörs inte:** där är 4M rätt utgång som förr.
- **Cue-bjudarens fortsättning på limit-värden (fel färg-spåret fix 6):** cuet
  lovar "limithöjning ELLER BÄTTRE". Återgår öppnaren **billigast** (minimum)
  och cue-bjudaren bara har **limit (under 13 stödpoäng)** stannar budgivningen
  där — kravet var en rond, inte utgång (förr blåstes 5m bet på 11 hp mot
  minimum). Med äkta utgångsvärden (13+) drivs till utgång som förr.

## 6. Konventioner
*(Ett eget avsnitt per konvention, tillagda en i taget.)*
Planerade enligt systemkortet: Stayman, Smolen, Jacoby-transfer, Minor Suit
Stayman, Texas, Splinter, fjärde färg krav, upplysningsdubbling, Michaels,
Drury, Jacoby 2NT, 1430 RKC Blackwood, Sjöbergs 5NT, Gerber.

Antagna: **Bergen-höjningar** (standard), **tvetydig splinter** och **Bergen
game try** (§4.1), **inverterade minorhöjningar** (§4.2), samt **Stayman**, **Jacoby-transfer**,
**Smolen**, **Texas** och **Minor Suit Stayman** (§4.3), **stark 2♣ med
2♦ väntebud** (§4.4), **Ogust** på svaga tvåor (§4.5), samt **1430 RKC
Blackwood**, **cue-bid**, **Sjöbergs 5NT**, **Gerber**, **Exclusion Blackwood**, **fjärde färg krav** och **Drury**
(tvåvägs Reverse) (§6), samt försvar/konkurrens (§7): **DONT** mot 1NT,
**Takeout Double**, **negativa/responsiva/stöddubblingar**, **systems on + stulet bud** efter stört 1NT,
**Michaels + ovanlig 2NT** och **Mathe** – beslutade 2026-06-26. Källor: bridgebum.com,
svenskbridge.se.

**Ärliga slamportar (grundprincip, ägarbeslut 2026-07-07).** All slamutredning
följer samma mänskliga regel — varje beslut fattas på **egen hand + vad partnern
VISAT via buden**, aldrig på partnerns faktiska kort:
- **Kaptensregeln:** egen hand + partnerns visade **minimum** ≥ 33 → **driv**
  (fråga nyckelkort/ess). 31–32 (slam bara om partnern har extra) → i **sang**
  kvantitativ 4NT (partnern accepterar med mer än blott minimum); med **trumf**
  frågas 4NT även här — **5♥/5♠ är aldrig en inbjudan** (ägarbeslut 2026-10-10:
  "har man tillräckligt med poäng ska man essfråga"), och i lågfärg sätter 4m
  trumfen först (§6.2). Under 31: nöj dig med utgång.
  *Exempel:* efter hopp-återbudet **1m–1M–3m** (visar 16–18, 6+ färg) bjuder
  svararen med 3+ stöd och **15+** stödpoäng **4m** = trumfen satt (§6.2, steg 4);
  kontrollbuden följer, 4NT i slamzon, annars 5m. Under 15: 3NT eller pass.
- **Härledning:** ess-/nyckelkortssvaren läses mot egen hand (5♣ = "1 eller 4":
  har jag redan 2 är det 1). Går tvetydigheten inte att lösa antas det **höga**
  mot en visad 15+-hand, annars det **låga** — och då **rättar partnern med det
  höga antalet själv upp till 6** över stoppbudet.
- **Storslam (ägarbeslut 2026-11-03, felrapport #109):** entydigt alla fem
  nyckelkort → frågaren söker **alltid** storslam, oavsett poängzon. Storslam
  bjuds med **minst tre av de fyra kungarna** i paret (trumfkungen är en av
  nyckelkorten, så två sidokungar räcker), annars lillslam.
- **Trumfdamen (ägarbeslut 2026-11-22):** storslam kräver dessutom trumfdamen,
  om paret inte har tio kända trumf. Är damen okänd ställs **damfrågan först**
  (där den finns): nekas damen blir det lillslam; visas den tillsammans med en
  sidokung räknas kungarna direkt. Håller frågaren damen själv, eller är den
  visad med 5♠-svaret, går hen direkt på kungfrågan 5NT (§6.3). Finns ingen
  damfråga (lågfärgstrumf, hjärter efter 5♦) frågas 5NT och det blir lillslam
  om damen inte är känd.
- **Konsekvens:** bottarna bjuder som människor — de kan missa en slam som råkar
  sitta, och någon enstaka gång bjuda en som betar. Det är systemriktigt.

### 6.1 1430 RKC Blackwood
Slamverktyg när en **trumf är överenskommen**. **4NT** frågar efter de fem
**nyckelkorten** = de 4 essen + **trumfkungen**. **Är ingen trumf satt** är ett
naket 4NT essfrågan i sidans **senast naturligt bjudna färg** ("last bid suit",
ägarbeslut 2026-09-05): 1♦–1♠–2♥–4NT = hjärter (även efter hoppskift),
2♣–2♠–3♥–4NT = hjärter, 1♠–2♣–2♦–4NT = ruter. Över partnerns **sangbud**
(1NT/2NT-återbud, sangöppning) är 4NT kvantitativt (§5.7, §6.8). Bottarna
sätter alltid trumfen först (höjning, kontrollbud i ny färg) och frågar naket
4NT bara i den senast bjudna färgen — tvetydigheten uppstår bara efter en
människas bud.

**4NT gäller alltid den senast ÄKTA bjudna färgen (ägarbeslut 2026-10-02).**
Konventioner, kontrollbud och andra konstlade bud räknas inte — bara färger som
bjudits naturligt. Regeln gäller lika för den som frågar och den som svarar:
**båda räknar nyckelkorten i samma färg.**
- **Kaptenen med en egen lång färg** (t.ex. 1♦–1♥–3♣–**4NT** med sex hjärter och
  slamvärden): frågan gäller **klöver** — hoppskiftets färg, den senast äkta
  bjudna. Partnern svarar i klöver och kaptenen räknar svaret i klöver, men
  **placerar kontraktet i sin egen färg** — om den bär sig själv (8+ kort, eller
  6+ med två av ess/kung/dam). Bär den sig inte spelas kontraktet i partnerns
  färg. På den här vägen ställs varken damfråga eller kungfråga (svaren skulle
  gälla räknefärgen, inte kontraktet), så storslam bjuds inte.
- **En höjd högfärg viker aldrig för en lågfärg** (ägarbeslut 2026-12-26,
  felrapport #196). Efter 1♦–1♠–2♠–3♦–4♦–**4NT** har båda bjudit ruter, men
  spadern är höjd och därmed trumf: **3♦ är ett utgångsförsök** (värden i
  ruter), **4♦ är ett kontrollbud** som antar försöket, och **4NT frågar i
  spader**. Öppnarens svar på utgångsförsöket: 3♠ avböjer, 4♠ antar, och ett
  färgbud däremellan antar och visar en kontroll. *♠Kkn85 ♥84 ♦Akn82 ♣K86
  svarar 5♥ (två nyckelkort utan trumfdam: ♠K och ♦A). Förr sa förklaringen
  av 4NT "ruter som trumf" fast svaret räknades i spader.* Har paret enats om
  två färger av samma slag (två högfärger eller två lågfärger) gäller frågan
  den senast bjudna.
- **Är sidans senaste naturliga bud sang** är 4NT kvantitativt (§6.8) — då
  bjuder kaptenen sin färg naturligt först.
- **Essfrågan får ställas av vem som helst i paret — även mitt i en
  kontrollbudsrond** (felrapport #125, 2026-11-15). Efter 2♣–2NT–3♦–**4♠**
  (kontrollbud, ruter är trumf) är öppnarens **4NT** essfråga i **ruter**:
  kontrollbudet 4♠ bjuder inte spader. Partnern svarar i steg (5♣ = 1/4 …) och
  frågaren stannar i **5♦**, aldrig i 5♠. *Förr läste svararen 4NT som ett bud i
  kontrollbudsronden och "avslutade" med 5♦ (såg ut som svaret 0/3), och
  frågaren räknade spader som trumf och föreslog 5♠.*

**Slambeslutet efter svaret (ägarbeslut 2026-10-02) — fråga efter damen när
det går.** Grundregeln (ägaren 2026-10-04): **fråga alltid så mycket som
budgivningen tillåter, och gärna kontrollbud före essfrågan.** Gäller vem som än
frågade:
| Nyckelkort i paret | Trumfdam | Beslut |
|---|---|---|
| 5 | — | **alltid 5NT** (kungfråga): tre av fyra kungar i paret → storslam, annars lillslam (ägarbeslut 2026-11-03; damen avgör inte) |
| 4 | säkrad | alltid lillslam |
| 4 | inte säkrad | **fråga efter damen om det går** (visad → lillslam, nekad → stanna) · går den inte att fråga efter: **8+ kända trumf → lillslam**, annars stanna · har svaret (5♥) redan nekat damen: stanna |
| färre | — | stanna i 5-trumf |

*Säkrad dam* = du håller den, svaret visade den (5♠), eller paret har bevisligen
10+ trumf. **Tio kända trumf räknas som trumfdam av båda stolarna** (ägaren
2026-10-04): öppnar du 1♠ och partnern svarar Jacoby 2NT med fem trumf har ni
tio ihop — partnern svarar då "med dam" på essfrågan (5♠) och "ja" på damfrågan,
även utan damen. *Kända trumf* = din egen längd + partnerns **visade** längd (öppnad
högfärg 5, egen bjuden färg 4 — 5 efter stark 2♣ — höjning 3, Jacoby 4).
**En essfråga i din färg utan höjning visar ingen längd** (felrapport #174,
2026-12-21): 4NT gäller den senast äkta bjudna färgen men lovar inget stöd —
då räknas bara din egen längd. *1♥–1♠–3♥–4NT med ♥AKJ9762: sju kända trumf,
svaret är 5♥ (två utan dam), inte 5♠.*

**Svar (1430-varianten):**
| Svar | Nyckelkort |
|---|---|
| 5♣ | 1 eller 4 |
| 5♦ | 0 eller 3 |
| 5♥ | 2 (eller 5) **utan** trumfdam |
| 5♠ | 2 (eller 5) **med** trumfdam |

- **Trumfdam i svaret (5♠/5♥):** du visar damen om du **håller den**, eller om
  paret **bevisligen har 10+ trumf** (din längd + partnerns *visade* längd) — då
  ersätter längden damen. Har du bara 5+ egen trumf men känt **mindre än 10**
  gemensamt (t.ex. partnern har bara visat 3+) säger du sanningen (**5♥, utan
  dam**) och låter frågaren avgöra på sin egen hand. Vi antar aldrig damen utan
  säkra grunder.
- **Trumfdam-fråga:** efter 5♣/5♦-svar frågar billigaste icke-trumf om trumfdam.
  Svar: återgå till trumf = **ingen** dam; annat färgbud = **dam + kung** i den
  färgen; 5NT = dam **utan** sidokungar.
- **Damfrågan finns bara när den ryms under 5 i trumf** (2026-10-02): spader
  trumf → 5♦ över 5♣ och 5♥ över 5♦; hjärter trumf → 5♦ över 5♣. Ligger
  billigaste steget **över** 5-trumf (hjärter trumf efter 5♦-svaret, all
  lågfärgstrumf) kan partnern inte neka i 5-trumf — budet är då **inte**
  damfrågan, för någon av er. Efter **5♥/5♠-svaret** finns heller ingen fråga:
  svaret har redan nekat resp. visat damen. Med **fyra** nyckelkort, utan fråga
  och utan säkrad dam stannar frågaren i 5-trumf (pass om svaret var 5-trumf);
  med **alla fem** bjuds lillslammen ändå (tabellen ovan).
- **Svararen läser trumfen som den var när hen svarade på essfrågan** — det
  konstgjorda stegsvaret (5♣ efter en 1♣-öppning) är aldrig en färg. Damen visas
  på längd bara vid bevisad 10-korts fit, som i essvaret.
- **Frågaren ställer damfrågan när damen avgör slammen.** Saknas exakt ett
  nyckelkort (storslam är ute) men **trumfdamen är inte säkrad** — du håller den
  inte, paret har inte bevisat 10+ trumf, och svaret var inte 5♠ — då är valet
  **lillslam eller utgång**, och det hänger på damen. Bjud då **damfrågan** i
  stället för att gissa 6-trumf: visas damen bjuder du lillslam, nekas den står
  utgången (det saknade nyckelkortet är redan en förlorare, så en tappad
  trumfdam blir den andra — slammen faller). *Exempel (Bricka 14):* du håller
  ♠AK842 ♥AKQ73 ♦AK ♣x, partnern har höjt din spader och svarat **5♦** (0/3 →
  0 mot dina fyra); ♣A ligger ute, så utan trumfdam går 6♠ bet → **5♥** frågar
  damen. Detta gäller **oavsett vem** som frågar — även när den starka
  **öppnaren** driver slammen efter en höjning (t.ex. 2♣–2♦–2♠–4♠–4NT).
- **5NT = kungfråga** (lovar alla 5 nyckelkort + trumfdam) – vi spelar
  **Sjöbergs 5NT**, se §6.3.
- **Stoppbudet 5-trumf efter ett tvetydigt svar** (5♣ = 1 eller 4, 5♦ = 0
  eller 3) betyder *"pass med det låga antalet, bjud vidare med det höga"*:
  den som svarade och sitter med **4 (resp. 3) nyckelkort lyfter själv till
  6-trumf**. Gäller lika i konkurrens (felrapport #60: 5♥ passades med fyra
  nyckelkort).
- Används efter t.ex. splinter, Jacoby 2NT, 2♣-träff eller cue-bid-sekvenser –
  när trumf är klar och man vet att inga två kontroller saknas.

### 6.2 Cue-bid (kontrollbud)
När **trumf är överenskommen i en kravbudgivning** är ett bud i ny färg inte
naturligt utan visar en **kontroll**:
- **En kontroll = motståndarna kan inte ta två raka stick i färgen** (ägarens
  definition 2026-09-28, bekräftad 2026-10-04): **ess, kung och dam
  tillsammans, singel eller renons**. En ensam kung räknas inte.
- Kontrollerna visas **billigaste först** och uppåt.
- Att hoppa över en färg förnekar kontroll där – så partnern ser var det läcker.
- **En förnekad kontroll stoppar slammen** (felrapport #165, ägarbeslut
  2026-12-18): har partnern hoppat över en färg med ett dyrare kontrollbud och
  kaptenen själv har **varken kontroll eller kungen** i den färgen, frågar
  kaptenen inte 4NT — utgången står. Egna kontrollbud under utgång visas ändå.
  Med kungen frågar kaptenen som förut (partnern kan ha damen). Ett **avslut**
  i utgång förnekar ingenting. *Hjärter trumf: partnern bjuder 4♦ och hoppar
  över 4♣. Med ♣J72 → 4♥; med ♣A72 eller ♣K72 → 4NT.*
- **4 i den satta lågfärgen är inte utgång** (felrapport #171, 2026-12-18): efter
  *1♥–2♦–3♦–4♦* är ruter trumf och **varje ny färg på 4-läget ett kontrollbud**
  — även i en färg man själv bjudit (4♥). Öppnaren visar sin billigaste
  kontroll; ett kontrollbud passas aldrig.
- **Fråga alltid så mycket som budgivningen tillåter, och gärna kontrollbud före
  essfrågan** (ägaren 2026-10-04).
- **Trumfen sätts först när kontrollbuden annars inte ryms** (ägarbeslut
  2026-10-04): efter stark 2♣ + positivt svar + öppnarens egen lågfärg på
  3-läget höjer svararen med **4-korts stöd** till **4m** — trumfen är satt och
  öppnaren visar sin billigaste kontroll. (Med 3-korts stöd som förut: 4NT i
  klar slamzon.) *2♣–2♠–3♣–**4♣**–4♦–4♠ …*
- **Kontrollbud före essfrågan gäller i ALLA sammanhang** (ägaren 2026-10-07):
  båda partners är skyldiga varandra att visa kontroller. Det betyder inte att vi
  ska till slam, men vi skall visa vår hand. **Att hoppa från 4 till 6 utan att
  fråga ess är förbjudet.** (Byggt: 1m–1M–3m–4m, steg 4; reverse/hoppskift,
  MSS och inverterad minor, steg 5. Stark 2♣ gick redan via kontrollbud + 4NT.
  Skannern `slaminbjudan-4m.probe.test.ts` visar inga 4m-inbjudningar med
  accept rakt till 6m kvar.)
- **4m efter öppnarens hopp i egen lågfärg (1m–1M–3m–4m)** = **träff i trumf och
  föredrar färgen före sang** (öppnaren har visat 16+ och sex kort; "jag tror vi
  presterar bättre i lågfärgen" — ägaren 2026-10-07). Utgångskrav, 3+ stöd och
  15+ stödpoäng. Efter 4m: **kontrollbud** (öppnaren börjar, billigaste först),
  **4NT** när kaptenen är i slamzon, eller **5m** utan kontroller och inget mer
  att visa. Förr var 4m en inbjudan som öppnaren accepterade rakt till 6m.
  *1♦–1♠–3♦–**4♦**–4♥ (kontroll) –4♠ (kontroll) –5♣ (kontroll) –5♦ (avslut)* ·
  *1♦–1♠–3♦–**4♦**–4♥–4NT–5♦–6♦.*
- **4m efter reverse/hoppskift i en av öppnarens lågfärger (steg 5, 2026-10-09)**
  — samma mönster: **4m sätter trumfen (krav)** med 31+ ihop (stödpoäng golvade
  vid hp mot visade 16 efter reverse, 19 efter hoppskift; 3+ stöd i öppnarens
  första färg efter reverse, 4+ i andrafärgen och i hoppskiftets minoröppning).
  Öppnaren visar sin billigaste kontroll — även i egen visad färg
  (1♦–1♠–3♣–4♣–**4♦** = ruterkontroll) och i partnerns högfärg
  (1♣–1♥–2♦–4♦–**4♥** = hjärterkontroll, ingen placering) — sedan 4NT i slamzon
  eller 5m. Förr: 31–32 = inbjudan med accept rakt till 6m, 33+ = 4NT direkt.
  *1♣–1♠–2♥–**4♣**–4♦–4♥–4♠–4NT–5♠–6♣* · *1♦–1♥–3♣–**4♣**–4♦–4♥–5♣* (ingen
  slamzon → utgång).
- **Man behöver inte ha alla kontroller för att bjuda 4NT** (ägaren 2026-10-04).
  Kontrollbuden ska hinnas med FÖRE essfrågan — de får aldrig stänga ute den.
  Kaptenen i klar slamzon (33+) frågar 4NT så snart hen inte har fler
  kontrollbud att visa, även när en färg saknar kontroll. I lågfärgstrumf
  (utgången ligger över 4NT) frågar kaptenen hellre än att bjuda ett kontrollbud
  som inte lämnar partnern plats under 4NT (4♠). Har kontrollbuden ändå gått
  förbi 4NT och varje sidofärg är kontrollerad bjuds lillslammen på kontrollerna.

Cue-bids används för att leta slam **innan** 1430 RKC: när båda visat kontroller
i sidofärgerna och inget hål syns, frågar 4NT efter nyckelkorten.
*Exempel:* 1♠–2♣–2♠ (fit) –4♣ (cue ♣-kontroll) –4♦ (cue ♦) –4NT (1430 RKC).

*Motoranmärkning (2026-08-03, river 2026-07-07):* bottarna cue-bjuder nu igen i
sina egna slamutredningar när **utgång är etablerad (GF) och trumf är
överenskommen**. Principen: en cue under utgång är **gratis** — visar en hand en
kontroll och partnern har inget extra sjunker paret bara tillbaka till utgången.
Därför finns **ingen poänggräns för att cue:a**; omdömet ligger i stället på
beslutet att gå **förbi** utgången (4NT RKC / slam), som kräver både kontroller
(högst en sidofärg utan första-rondskontroll) och trickvärden. Cue-bud
**tillkommer bara** — saknar den drivande handen en gratis cue står de gamla
vägarna (driv 33+ / inbjudan 31–32) kvar oförändrade. Inkopplat:
**Jacoby 2NT**, **New Minor Forcing → öppnarens fördröjda högfärgsstöd**, och
sedan B13 (2026-08-07) även **inverterad minor** och **2♣-grenen efter
positivt svar + satt trumf**, och sedan etapp 6 (2026-09-11) **kaptenens
höjning av öppnarens andra högfärg efter ett 2/1** (1♥–2♦–2♠–3♠: höjningen
sätter högfärgen, öppnaren öppnar cue-ronden — som efter en reverse + billig
höjning) (alla äkta agreed trumf). Två minorregler skyddar
budspråken: (1) i minorfit cue:as **först ÖVER 3NT** — under 3NT betyder nya
färger stopp-letande (§4.2); (2) i **klar drivzon (33+)** hoppas cue-ronden
över i minortrumf och kaptenen frågar 4NT direkt, eftersom 5m ligger över 4NT
och cue-buden annars kan äta upp frågeutrymmet. **Lågfärgens slaminbjudan
förbi 4m är cue-ronden** (ägarbeslut 2026-09-05, motorbytet §5b beslut 16):
5m efter partnerns 4m är utgången, till spel; kaptenen med 31–32 visar
billigaste kontroll (4♥/4♠ över 4♦; 4♦/4♥/4♠ över 4♣), partnern cue:ar
tillbaka med extra eller bjuder 5m med minimum, 33+ frågar 4NT direkt — och
handen utan billig kontroll bjuder 5m, en systemriktig miss (4NT som
inbjudan kolliderar med essfrågan; Minorwood är en senare fråga). Reverse/hoppskift
i lågfärg följer sedan 2026-10-09 samma mönster via 4m (steg 5 i §6.2 ovan).
Bjuder **du** själv ett cue i standardordning
(billigaste först) följer boten med; en cue i annan ordning saknar tills
vidare en regel (motorn följer inte med).

**Den allmänna regeln** (ägarbeslut 2026-09-24): **när färgen är satt — hög- eller
lågfärg — är en ny färg på 4-läget alltid ett kontrollbud**, oavsett budföljd, och
ett kontrollbud **passas aldrig**. Satt = båda har bjudit färgen naturligt
(inverterad lågfärgshöjning och Staymansvar räknas; Stayman-frågan, överföringar,
fjärde färg, splinter och kontrollbud räknas inte) — **eller en konstgjord höjning
av partnerns färg: Bergen (3♣/3♦) och Drury sätter trumfen** (förslag #143,
2026-12-10: 1♥–3♦–**4♣** passades förr). Enda kontrollbudet på 3-läget:
**3♠ när hjärter är satt** (1♣–1♥–3♥–**3♠**). Under 4-läget gäller annars de
naturliga betydelserna (stoppvisningen under 3NT i lågfärg, §4.2; hjälpfärgsinviten).
Utgång i en högfärg vi själva bjudit (1♦–1♠–2♣–2♦–2♥–**4♥**) är till spel, inget
kontrollbud. Svaret: billigaste egna kontroll på 4-läget, annars trumf
(4M; i lågfärg 5m). **Kontroll = ess, kung-dam, singel eller renons — oavsett
längd** (KDxxx och Exxx räknas, kung utan dam gör det inte; ägaren 2026-12-10).
Finns kontrollen visas den — men den begränsade handen går inte förbi utgången
för att visa den: med kontroll bara över utgången (4♠ i hjärter) stannar den i 4M,
och **den starka handen avgör** vart kontraktet ska, t.ex. med essfrågan (ägaren
2026-12-10).

**Partnern placerar utgången — den starka handen tar chansen** (ägarbeslut
2026-09-24): när partnern bjuder utgång i en färg vi båda bjudit
(1♦–1♠–2♣–2♦–2♥–**4♥**) placerar hen kontraktet — troligen ca 12 hp. Har jag en
stark hand som **inte kunnat visas** (1-öppning i färg, inga egna hopp, reverser
eller sangbud) räknar jag egen hand (fördelning räknad) mot partnerns ca 12:
**31+ → 4NT** (1430) och beslutet tas på svaren — **ingen slaminbjudan** här; fyra
ess och trumfdam i paret är alltid slam, två saknade nyckelkort → 5M. Annars pass. Har jag redan
visat styrkan (t.ex. 2NT-återbudet 18–19) räknade partnern med den → pass.

**Kontrollbud efter en inbjudan i högfärgstrumf** (ägarbeslut 2026-09-24,
rondgenomgång): ett kontrollbud i ny färg **över 3M och under 4M** tvingar
självt till utgång — även när höjningen bara var en inbjudan
(1♣–1♥–**3♥**–4♣). Det är ett krav och **passas aldrig**: partnern visar
billigaste egna första-rondskontroll under utgång (4♦ med ess/renons i ruter)
eller stannar i 4♥. Ett kontrollbud **över** utgången (1♣–1♥–3♥–**4♠**) är också ett
kontrollbud och passas aldrig, men har liten logisk relevans: partnern stannar i
**5♥**, så budgivningen aldrig tvingas över 5-läget — vill kaptenen vidare frågar
hen hellre ess (4NT), särskilt i högfärg.

**Dubbling av ett kontrollbud eller ett svar på essfrågan = utspelsmarkering
(felrapport #193, ägarbeslut 2026-12-23).** Ett kontrollbud, Gerber och svaren
på essfrågan visar inte färgen. Dubblar motståndarna ett sådant bud finns alltså
inget att begära upplysning om:

- **Dubblingen** visar längd och honnörer i färgen och ber om det utspelet —
  dubblaren går gärna med på straff om de stannar där.
- **Dubblarens partner passar**, också över deras redubbling. Det finns inget
  svarstvång och ingen flykt: den som dubblade har själv längden.
- **Sidan som blev dubblad** bjuder vidare som om dubblingen inte fanns. Den
  redubblar aldrig för att spela i kontrollbudets färg, och passar aldrig ut
  det dubblade budet. Redubblar någon ändå går partnern tillbaka till trumfen.

*Exempel: 1♥–2NT–3♥–3♠–4♦–(X): X = ruterutspel. Dubblarens partner passar med
♠D1097542 ♥75 ♦9 ♣1098 (förr "flydde" handen redubblingen till 5♣ på tre små,
tio bet), och svararen frågar 4NT precis som utan dubblingen.*

**Öppnaren tar över som kapten med slamvärden (felrapport #189, ägarbeslut
2026-12-23).** I kontrollbudsronden är svararen kapten, och öppnaren visar
bara sina kontroller. Men har öppnaren inga fler kontrollbud under utgång
räknar hen själv: **egen hp + partnerns visade minimum 31+ och högst en
okontrollerad sidofärg → 4NT** (essfrågan) i stället för att avsluta i utgång;
33+ frågar alltid. Där öppnaren bara visat minimum efter ett 2-över-1 och
svararen höjt den nya högfärgen gäller den strängare gränsen 33. Partnerns
visade minimum läses ur svaret: positivt svar på 2♣ = 8, 2-över-1, Jacoby 2NT
och splinter = 12, inverterad minor = 10, ny färg på 1-läget = 6. Utan ett
uttalat golv (2♣–2♦, svaren på sangöppningarna) tar öppnaren inte över.
*Exempel: 2♣–2♥–3♥–4♣ med ♠AKkn ♥AD6 ♦Kkn1097 ♣AD (24 hp): inget kontrollbud
under 4♥ (♦K ensam är ingen kontroll, ♠A ligger över utgången), men 24 + 8 =
32 → 4NT; svaret 5♣ visar ett nyckelkort → 6♥. Förr avslutade öppnaren i 4♥
och svararen passade systemriktigt med 8 mot visade 22. Med 22 hp (22 + 8 =
30) avslutar öppnaren i 4♥ som förut.*

### 6.3 Sjöbergs 5NT (kungfråga)
Efter 4NT RKC kan ess-frågaren bjuda **5NT** för att fråga efter kungar inför
storslam (lovar att inga nyckelkort saknas; sedan 2026-11-03 frågas alltid med
alla fem nyckelkort, trumfdamen behöver inte vara säkrad). Det gäller oavsett
vem som ställde essfrågan — sedan 2026-11-22 även när öppnaren själv frågar.
Till skillnad från standard visar svararen **vilken** kung – inte hur många:

| Svar | Betydelse |
|---|---|
| 6 i ny färg | kungen i den färgen (billigaste först) |
| 6 i trumf | ingen sidokung |
| 7 i trumf | två eller alla tre användbara kungar |

Poängen: att veta exakt vilken kung partnern har avgör om en sidofärg ger nog
med stick för storslam (t.ex. K-D mittemot ess).

**Trumfdamen krävs för storslam (ägarbeslut 2026-11-22):** frågaren bjuder 7
bara med trumfdamen på plats — hållen själv eller visad med 5♠-svaret — om
paret inte har tio kända trumf. Annars blir det lillslam även med kungarna.
Är damen okänd ställs damfrågan (§6.1) före 5NT när den finns.

| Nord | Syd |
|---|---|
| … | 4NT |
| 5♦ (0 eller 3) | **5♥** (damfrågan) |
| 6♦ (spaderdam + ruterkung) | 7♠ |

*Spader trumf. Syd ♠J762 ♥A5 ♦AQ6 ♣KQ84 har ingen spaderdam men klöverkungen;
Nord ♠AKQ85 ♥K43 ♦K72 ♣A2.*

**Kaptenens beslut efter svaret (ägarbeslut 2026-11-03):** egna sidokungar +
partnerns visade ≥ 2 (= tre av fyra kungar med trumfkungen) → **7 i trumf**;
annars 6 i trumf. Ligger partnerns kungfärg **över** 6 i trumf (lågfärgstrumf:
6♦ mot klöver) finns inget 6-trumf att gå tillbaka till → **6NT** (alla ess och
trumfkungen i paret). *2♣–2♠–3♣–3♠–4♣–4NT–5♦–5NT–**7♣** (Nord ♥K ♦K);
med ♥K hos motståndarna i stället: 5NT–6♦ (bara ♦K) –**6NT**.*

### 6.4 Gerber (ess-fråga över NT)
**4♣ direkt över partnerns naturliga sang är Gerber – ess-fråga – överallt där
sang är etablerad som utgång** (ägarbeslut 2026-10-09: "Gerber går alltid före
kvant och hoppbud; gerber skall vara fullt aktivt i alla budgivningar där NT är
etablerat som utgång"): över 1NT/2NT-öppningen, över 1NT- och 2NT-återbudet och
över **varje naturligt 3NT** (öppnarens eller svararens, placering eller
återbud). Den svaga handen som satte 3NT vet inget om partnerns styrka — därför
frågar kaptenen (vilken stol som helst) ess *före* ett hopp till 6NT. Används
för slamhänder där NT är "trumf" (mot ett färgkontrakt används i stället 1430
RKC). Över ett 1NT-/2NT-*återbud* frågar bara den **jämna handen utan 5-korts
färg att visa** (§5.7): en egen färg visas först via New Minor Forcing/checkback
och slammen går via 4NT RKC i den satta trumfen — Gerber frågar aldrig för en
färg (ägarbeslut 2026-09-05).

**Kaptensregeln styr frågan:** egen hand + partnerns **visade minimum** ≥ 33 →
**4♣**; 31–32 → **kvantitativ 4NT** (partnern bjuder 6NT med mer än minimum);
under det står utgången. Visat minimum för sangbudet: 2NT-återbud 18 · 3NT som
öppnarens placering 12 · svararens 3NT 13 (efter 2NT-återbud eller hoppskift 6,
efter reverse eller öppnarens 16–18-inbjudan 8) · svararens 2NT 11. Stark 2♣
har sitt eget sangsystem (§4.4) och står utanför. **Även efter vår negativa
dubbling** (1♦–(1♥)–X–P–1NT/2NT/3NT, 2026-12-08, #137/#141): jämn dubblare utan
femkortsfärg räknar mot visade 12 — 21+ → 4♣, 19–20 → 4NT.

**Ess-svar:**
| Svar | Ess |
|---|---|
| 4♦ | 0 eller 4 |
| 4♥ | 1 |
| 4♠ | 2 |
| 4NT | 3 |

**5♣ = kungfråga** (efter ess-svaret):
| Svar | Kungar |
|---|---|
| 5♦ | 0 eller 4 |
| 5♥ | 1 |
| 5♠ | 2 |
| 5NT | 3 |

**När 4♣ INTE är Gerber:** om budet inte kommer direkt över partnerns naturliga
sang, om en trumffärg redan är satt (då är 4♣ ett kontrollbud, §6.2 — t.ex. över
NMF:s 3NT-förslag med lågfärgsfit eller efter inverterad minor), eller om
budgivaren själv redan bjudit klöver två gånger (1♣–1♥–3♣–3NT–4♣ är naturligt).
Öppnarens 3-korts stöd på fjärde färg sätter ingen trumf (§6.6) — ett 4♣ över
ett senare 3NT är Gerber.

**Gerber besvaras alltid (felrapport #149, 2026-12-16).** Varje 4♣ som förklaras som
Gerber får sitt esssvar, även i vägar där datorn själv inte frågar — t.ex.
*2♣–2♦–2NT–3♦–3♥–3NT–**4♣***: svararen utan ess bjuder **4♦** (förr 5♣, "stöd i
klöver"). Frågaren stannar i 4NT när två ess saknas, annars 6NT.

**Gerber störd av ett inkliv (felrapport #194, ägarbeslut 2026-12-23).** Kliver
motståndaren in på 4-läget direkt över vår Gerber-fråga (4♦, 4♥ eller 4♠)
räknas svaret från inklivet. Fokus är slammen, inte att straffa inklivet:

| Svar | Ess |
|---|---|
| Pass | 0 |
| X | 1 |
| billigaste budet | 2 |
| nästa steg | 3 |
| steget därefter | 4 |

Exempel *1NT–(P)–4♣–(4♥)*: pass = 0, X = 1, 4♠ = 2, 4NT = 3. Över 4♠ flyttas
stegen: 4NT = 2, 5♣ = 3. Passet och dubblingen är svar, aldrig förslag att
spela där: frågaren bjuder alltid vidare — 4NT när två ess saknas (5NT om 4NT
redan är passerat; partnerns eget 4NT-svar passas), 5♣ kungfråga när den ryms,
annars 6NT. Bjuder motståndarna en gång till efter svaret gäller strukturen
inte längre.

### 6.5 Exclusion Blackwood (5-läges-voidwood) — *avancerad/valfri*
När **trumf är överenskommen** i en slamriktad budgivning är ett **hopp till
5-läget i en sidofärg** Exclusion: "jag är **renons** i den här färgen – räkna
nyckelkort men **strunta i esset i renonsfärgen**".

**Svar (1430-steg, esset i renonsfärgen borträknat):**
| Steg | Nyckelkort |
|---|---|
| 1:a steget | 1 eller 4 |
| 2:a steget | 0 eller 3 |
| 3:e steget | 2 utan trumfdam |
| 4:e steget | 2 med trumfdam |

- **Trumfdam-fråga:** billigaste icke-trumf efter svaret (som i 1430 RKC, §6.1).
- **Avgränsning mot resten av systemet:** endast **hopp till 5-läget i sidofärg**
  är Exclusion. Tidiga splintrar (§4.1) och Jacoby-4-lägesbud (§4.1) lämnas
  orörda. Minnesregel: **splinter tidigt, Exclusion sent; cue-bid kryper,
  Exclusion hoppar.**

### 6.6 Fjärde färg krav (Fourth Suit Forcing)
När paret har bjudit **tre färger** är ett bud i den **fjärde färgen konstgjort
och krav** – inte naturligt. Det visar utgångsvärden och ber partnern beskriva
mer (oftast: har vi stopp för 3NT, eller en gömd fit?).

Vi spelar **fjärde färg = krav till utgång (GF)**. *(Alternativ: krav 1 rond med
inbjudningsstyrka 10+ – kan ändras senare.)*

*Exempel:* 1♦–1♠–2♣–2♥ (fjärde färg), 1♣–1♥–1♠–2♦ (fjärde färg),
1♦–1♠–2♥–3♣ (fjärde färg **efter reverse** — auktionen är redan utgångskrav,
men håll-frågan till 3NT är verklig; ägarbeslut 2026-09-05, motorbytets §5b
beslut 2).

**Partnerns svar (prioritet):**
1. visa 3-korts stöd för partnerns hf,
2. rebjuda en färg för extra längd (6-4 / 5-5),
3. bjuda NT med stopp i fjärde färgen,
4. (sällan) höja fjärde färgen med 4 kort.

**Svararens fortsättning när öppnaren visade 3-korts stöd (felrapport #103,
ägarbeslut 2026-10-09).** Stödet lovar **tre** kort (med fyra hade öppnaren höjt
direkt), så svararen med **bara fyra** i högfärgen har ingen 8-kortsfit:
**3NT** = vanlig utgångshand, till spel; **2NT** = **18+, krav med slamintresse**
— öppnaren bjuder **3NT med minimum (12–14)** och **4NT med maximum (15–17)**,
och svararen placerar **6NT** på 33+ ihop; över öppnarens 3NT (minimum) frågar
21+ **Gerber 4♣** och 19–20 inbjuder **4NT** (§6.4), annars pass. **4M** bara
med **5+ kort**.
*1♣–1♥–1♠–2♦–2♥–**3NT** (♥AQ65, 16 hp)* · *1♣–1♥–1♠–2♦–2♥–**2NT**–4NT–6NT*
*(♥AQ65 med 20 hp mot öppnarens 16).* Förr bjöd svararen 4M så fort öppnaren
stödde, oavsett egen längd (4♥ på en 4-3-fit).

**När fjärde färg INTE gäller:** passad hand, motståndarna stör, alla fyra färger
bjudna på 1-läget, eller svararen redan gjort hoppskift / 2-över-1 (beslut 13:
efter 2/1 är svararens nya färg naturlig). Efter öppnarens **reverse** gäller
den (se exemplet ovan): öppnaren svarar med samma prioritet — 3-korts stöd i
svararens högfärg, extra längd, 3NT med håll, höjning av fjärde färgen med
fyra kort — och svararen placerar (4M i fiten, annars 3NT).

**Svag hand utan fit: preferens eller 1NT (ägarbeslut 2026-10-11).** Efter
**1♦–1♥–2♣** har öppnaren 5+ ruter och 4+ klöver — rutern kan vara längre (6-4) —
så en svag hand går **tillbaka till första färgen med två kort** (2♦), även med
tre klöver. Efter **1♣–1♥–1♠** kan klövern vara bara tre kort, så en svag hand
(6–10) med **exakt två** i öppnarens första färg och ingen fit bjuder **1NT**
i stället för preferens på en möjlig 5-kortsfit. *1♣–1♥–1♠–**1NT** med ♠AJ7
♥T7532 ♦T98 ♣J4 (6 hp; förr 2♣).*

**Fit i öppnarens ANDRA färg = vanlig höjningsstege** (etapp 5, 2026-07-24).
Har svararen 4+ kort i den färg öppnaren visade i rond 2 (t.ex. 1♣–1♥–1♠) höjer
hon **efter stödpoäng**, precis som alla andra höjningar i systemet — förr blev
det alltid den billigaste höjningen, så en 13-hand sa samma 2♠ som en 6-hand och
utgången försvann:

| Stödpoäng | Höjning av öppnarens högfärg |
|---|---|
| under 10 | billigaste höjning (2♠) |
| 10–12 | hopphöjning = inbjudan (3♠) |
| 13+ | utgång (4♠) |

Två undantag: (a) efter en **reverse i högfärg** (1♦–1♠–2♥) går paret nästan
alltid till utgång, så höjningen delas i **fast arrival** (ägarbeslut
2026-09-05): **billig höjning (3♥) = stark** — 4+ stöd och egna öppningsvärden
(12+ stödpoäng), slamintresse, **utgångskrav**; öppnaren öppnar cue-ronden
(§6.2) med sitt billigaste kontrollbud under utgång, även i egen färg
(3♠/4♣/4♦), eller avslutar 4♥ utan kontroll; svararen cue:ar tillbaka, frågar
4NT med 33+ mot visade 16 (kontrollerna räknade) eller avslutar 4♥ — och över
öppnarens 4♥-avslut driver hon ändå 4NT med 33+, inbjuder 5♥ med 31–32.
**Hopp till utgång (4♥) = den svagare handen** med 4+ stöd, ingen slamambition.
Ingen delkontrakts-escape behövs. Reverse i lågfärg (1♣–1♥–2♦) höjs billigast
som förut (4♦ = slaminbjudan, §5). (b) en **minorhöjning** ligger redan på
3-läget och graderas inte uppåt (utgång i minor kräver elva stick — vägen går
via 3NT eller fjärde färg).

**Öppnarens 1NT-reservfall snävas in (2026-08-07, systemfel #2):** med
**singel/renons i svararens färg** och en egen **5-korts färg** rebjuder
öppnaren färgen (2 i färgen, minimum) i stället för en skev 1NT — 1NT med
singel i partnerns färg ljuger om formen. *Bakgrund frö 20260878: 1=4=3=5
efter 1♣–1♠ rebjöd 1NT; nu 2♣.*

**Svararens rebjudna EGEN färg graderas likadant (2026-08-07, systemfel #3
delfix 4a).** Med 6+ kort i egen färg och ingen fit i öppnarens färger:

| Styrka (hp) | Svararens andra bud |
|---|---|
| ≤ 10 | billigaste rebud (minimum, öppnaren får passa) |
| 11–12 | **hoppinvit** i färgen (t.ex. 1♦–1♥–1♠–3♥) |
| 13+ | **fjärde färg (GF)** — kravet placerar utgången |

Förr sa en 16-poängare samma billiga 2♥ som en 6-poängare, och öppnaren
passade helt korrekt mot vad budet sa. *Bakgrund frö 20261323: ♠73 ♥AKT743
♦KT7 ♣AQ (16 hp) rebjöd 2♥ efter 1♦–1♥–1♠ — 30 hp ihop dog i 2♥. Nu går
handen fjärde färg-vägen och paret når 3NT.*

### 6.7 Drury (tvåvägs Reverse)
Gäller när **svararen är passad hand** och partnern öppnar **1♥/1♠ i 3:e/4:e
hand** (där lätta öppningar är vanliga). Begränsar höjningen så man inte hamnar
för högt.

**Passad hand spelar Jacoby AV, Bergen AV och splinter AV — Drury tar alla
limithöjningar** (ägarbeslut 2026-09-05, motorbytet §5b beslut 9). Tröskeln
går på **stödpoäng**, inte hp: handen med 4 trumf och en kortfärg hamnar i
Drury, aldrig i Jacoby/splinter. Hela strukturen efter pass:

| Svar (passad hand) | Betydelse | Kravnivå / konvention |
|---|---|---|
| 2♣ | limithöjning **10–12 stödpoäng**, exakt **3** trumf | Drury (tvåvägs) ● |
| 2♦ | limithöjning **10–12 stödpoäng**, **4+** trumf | Drury (tvåvägs) ● |
| 2♥ / 2♠ (höjning) | 6–9 med 3+ stöd — enkel höjning (öppnarens game try 2NT som vanligt) | Ej krav |
| 3♥ / 3♠ (hopphöjning) | spärr: 4+ stöd, under 6 hp (öppnaren 4M bara med 18+) | Avslut |
| 4♥ / 4♠ | 5+ trumf, svag och formstark (under 10 stödpoäng) | Avslut |
| 2NT | **naturlig inbjudan**: 11+ hp balanserad, högst 2 trumf — öppnaren 3NT med 14+ (4M med 6+ trumf), 3M = minimum med 6+ trumf, annars pass | Inbjudan |
| 3♣ / 3♦ | naturligt, 6+ färg, svag (6–9) — öppnaren passar med minimum, 3NT med 16+ jämn, 4M med 16+ och 6+ trumf | Ej krav |
| 1NT | semi-forcing som förut (§4.1, §5.1) | Semi-krav |
| 1♠ över 1♥ | 4+ spader, som förut | Krav 1 rond |

**Öppnarens återbud:**
- **rebjuda högfärgen** (2♥/2♠) = lätt öppning, **signoff** (svararen passar).
- **allt annat** (ny färg, utgång) = riktig öppning, accepterar utgång / visar
  värden.

Eftersom svararen redan är passad är allt begränsat till utgång (ingen slam).

**Passad hands övriga svar** (ägarbeslut 2026-09-05, §5b beslut 5): 1NT över
1♥/1♠ är semi-forcing som förut (§4.1, §5.1). Över **1♣/1♦** är den
inverterade höjningen AV — 2m = enkel höjning 6–11, ej krav (§4.2 "Passad
hand").

### 6.8 Kvantitativ höjning av partnerns naturliga 3NT
Placerar partnern kontraktet i ett **naturligt 3NT** i en vanlig färgauktion är
det inte automatiskt sista ordet. Kaptensregeln (§5.2, ärliga slamportar) gäller
även här: **egen hand + partnerns VISADE minimum ≥ 33 → driv.**

Har partnern **öppnat på 1-läget i en färg** är det visade minimet **12 hp** (den
låsta regeln: en 12-poängshand öppnar alltid). Tröskeln blir därmed:

| Egen hand | Aktion över partnerns 3NT (ägarbeslut 2026-10-09: Gerber först) |
|---|---|
| **21+ hp** | **4♣ Gerber** — slamzonen (33) nås redan mot partnerns minimum; 6NT på ess-svaret, 4NT-stopp om två ess saknas |
| **19–20 hp** | **4NT kvantitativt** (31–32) — partnern bjuder 6NT med mer än minimum, passar annars |
| 18 eller mindre | pass — 3NT står (hellre systemriktig miss än gambling) |

Villkoren är medvetet smala: partnerns 3NT ska vara auktionens **senaste bud**,
motståndarna ska ha varit **tysta** (deras bud kan göra 3NT till ett tävlingsbud
i stället för en styrkevisning), och den egna handen får inte ha **renons** —
vild fördelning hör inte hemma i 6NT. Sangöppningar har sina egna portar
(kvantitativ 4NT och Gerber, §4.3/§6.4). Samma regel gäller **öppnaren** över
svararens naturliga 3NT (visat minimum 13 efter 1x–3NT, se §6.4). Essen kollas
via Gerber; **storslam kräver visshet** (5♣ kungfråga, §6.4) → taket är annars 6NT.
*(Förr, 2026-08-07…2026-10-09: 21+ hoppade rakt till 6NT utan essfråga.)*

*Bakgrund (felrapport #42): auktionen 1♣–1♥–1♠–2♦–2♥–3♦–3NT passades ut med 21 hp
mittemot öppningshanden. Slamportarna satt bara i den kanoniska linjens namngivna
mönster (Jacoby 2NT, inverterad minor, 1NT-återbudet, MSS) — en vanlig färgauktion
som slutade i 3NT hade ingen port alls. Given gav 12 stick.*

### 6.9 Öppnarens slamtrevare efter svararens 3NT (systerfallet)
§6.8 gäller kaptenen som **hör** partnerns naturliga 3NT. Spegelbilden är öppnaren
som **själv** har extra: hen har invit-hoppat i sin minor och svararen har
accepterat utgången med 3NT.

Auktionen **1m–1X–3m(invit-hopp)–3NT**. Öppnarens hopp visade 16+ med 6+ i
minoren, och svararens 3NT accepterade utgången. Har öppnaren **genuint slamvärde
hen själv vet om — 19+ hp med den löpande 6-korts minoren, ingen renons** — gör
hen **en kvantitativ slamtrevare: 4NT**. Svararen lyfter till **6NT med ett
maximum** av sin acceptans (topp av intervallet, eller en fittande topphonnör K/A
i öppnarens minor), annars **passar** hen och 4NT står.

Smal med flit (ägarbeslut 2026-07-31, "bara äkta extra"): från öppnarens stol är
en 16–18-hand med löpande minor **oskiljbar** från en tunn 26-hp-slam som bara går
på double-dummy, så bara 19+ trevar — annars pass (hellre systemriktig miss än
blåsning). Ingen kontrollkoll (ägarbeslut) och storslam kräver visshet → taket är
6NT.

*Bakgrund (etapp 7 hål 2, "3NT-stoppen"): frö 20261020 ur mätningen — Nord
♠K ♥AK3 ♦AT5 ♣AQT843 (20 hp) öppnade 1♣, hoppade 3♣, och passade svararens 3NT
fast ♣K92 mittemot fick 6NT att ge 12 stick. Öppnaren saknade helt en väg vidare
(det nakna passet, Fynd 1).*

### 6.10 Slaminvit i konkurrens (kontroll-komplett 4NT)
Cue-maskineriet i §6.2 lever i den kanoniska linjen (Jacoby 2NT / NMF). Men en
fit kan också uppstå **genom konkurrens** — negativ/upplysningsdubbling +
höjning, fritt svar — och där fanns tidigare ingen slamväg alls: den starka
kaptenen passade naket i utgången.

I konkurrens gäller en extra försiktighetsprincip: **cue-bud läcker information
till motståndarna** (styr deras utspel och försvar). Därför cue:ar kaptenen inte
när hen inte behöver. Regeln (steg 1, "kontroll-komplett 4NT"):

Har kaptenen, efter att en **högfärgsfit etablerats i konkurrens**, allt detta —
- **äkta extra**: 17+ startpoäng, eller 16+ med **3 kontroller** (A=1 per ess,
  K räknas via A+K-summan ≥3),
- **förstarundskontroll (ess eller renons) i ALLA tre sidofärger** — hen behöver
  inte fråga efter kontroller, bara efter essen,
- och partnern har **visat extra genom ett hopp** (inte bara svarat på tvång) —

då frågar hen **direkt 4NT (RKC)** utan cue-rond. Placeringen efter svaret är
konservativ: **6M bara när essvaret är entydigt** och summan nyckelkort ≥4,
annars stopp i 5M. **Storslam bjuds aldrig** från konkurrensläget.

Händer med äkta extra men **ofullständiga** kontroller (de skulle behöva en
cue-rond för att hitta partnerns kontroll) täcks INTE av steg 1. **Steg 2**
(byggt 2026-09-30) täcker dem i **cue-höjningsläget** — kontrollbudsronden efter
1M–(inkliv)–cue och svararens 4NT med 16+ när alla sidofärger är kontrollerade
mellan oss, se **§7.8 c**. Övriga konkurrensfitar (negativ dubbling + höjning,
fritt svar) har fortfarande bara steg 1:s kontroll-kompletta 4NT.

*Bakgrund (etapp 7 hål D): frö 20260877 ur mätningen — Syd ♠KJT ♥A73 ♦AK97 ♣A95
(19 bal) dubblade starkt över 1♥, partnern svarade FRITT 3♠, och Syd höjde till
4♠ och passade fast 6♠ stod. Kontroll i allt, 19 hp, partnern visade extra —
ändå fanns ingen väg att fråga.*

## 7. Försvarsbud
> Budgivning när motståndarna öppnat (inkliv, dubblingar) och i konkurrens efter
> vår egen öppning. Markeringar och utspel: §8.

### 7.1 Inkliv och svar
- **Enkelt inkliv** (1-/2-läget): bra **5+ färg**, ~8–16 hp. Färgkvalitet går
  före poäng.
- **Hoppinkliv** (t.ex. (1♦)–2♠): **svagt**, 6-korts färg, spärr (som en svag
  tvåa). **Har partnern redan passat** hoppar sexkortsfärgen med hela **6–10
  hp** (ägarbeslut 2026-11-13, felrapport #118: *P–(1♣)–? med ♠QT8542 ♥A ♦KT32
  ♣J5 → **2♠***); har partnern inte passat kliver 8–10 hp in på 1-läget och
  bara 6–7 hoppar. **Advancern över hoppinklivet** (ägarbeslut 2026-09-22, sunt förnuft-
  lagret hål 1): **3NT med 15+ hp och stopp** i deras färg (går före höjningen —
  nio stick på partnerns sexkortsfärg); **ny färg = 5+ kort och 15+ hp, ej krav**
  (inklivaren höjer med 3+ stöd, annars pass/rättelse till egen färg); **med stöd
  men utan utgångsintresse: pass** — höjningen behövs inte; bjuder motståndarna
  3x tävlar advancern **4m** (tävlande, ej invit). *Förr passade advancern utan
  regel oavsett styrka när stödet saknades, och höjde alltid spärrande med stöd,
  även på 18 hp med stopp.*
- **1NT-inkliv:** 15–18 hp, bra stopp i deras färg – **kör samma system som över
  en 1NT-öppning** (Stayman, transfers m.m., §4.3), fast med 15–18 hp. Advancerns
  fortsättning efter Stayman är också densamma: **Smolen** (utgångskrav 5-4 → hopp
  i den kortare högfärgen efter inklivarens 2♦) och **garbage** (svag 5-5 → 2 i
  bästa högfärg, pass-eller-rätta). Även **överföringarna och inbjudningarna** är
  som efter öppningen: 0–7 passar, 8–9 bjuder in, 10+ utgång (förr 4♠ på 9 hp).
  **Störs advancerns Minor Suit Stayman** (1x–1NT–P–2♠–(deras färgbud under
  3NT), felrapport #131, ägarbeslut 2026-11-22) bjuder inklivaren **3NT som
  slutbud med stopp i deras färg** — vi vet för lite om advancerns styrka för
  att gå upp i lågfärgerna. Ett konstgjort systemsvar (Stayman, överföring,
  2♠) är aldrig en färg att höja "med fit". *1♥–1NT–P–2♠–(3♥)–**3NT**.*
- **Balansering (utpassningsläget, felrapport #5):** efter deras 1-lägesöppning
  och två pass får fjärde hand hela §7-arsenalen (inkliv/X/Michaels/ovanlig 2NT)
  – given passas inte ut med en klar aktion på handen.
- **"Låna en kung" i balansering (2026-07-05):** i utpassningsläget är partnern
  markerad med värden (motståndarna stannade lågt), så du får agera **~3 hp
  lättare** än i direkt sits. Golven sänks med en kung:

  | Aktion | Direkt sits | Balansering |
  |---|---|---|
  | Enkelt inkliv (5+ färg) | 8 hp | **5 hp** |
  | Upplysnings-X (kort i deras färg, stöd i övriga) | 12 (perfekt 4-korts form 10) | **9** (form **7**) |
  | 1NT-inkliv (jämn m. stopp) | 15–18 | **11–14** (klassisk återöppnings-1NT) |

- **Advancer-rabatten (F3, 2026-08-07):** den som SVARAR på partnerns
  balansering vet att kungen redan är lånad — annars värderas samma kung två
  gånger och delkontraktsvärden blåses till utgång. Därför gäller generellt,
  över ALLA balanserade öppningar (1-läget hit; svaga tvåor/spärrar sedan
  fix 5a, §7.7):
  - **Svar på partnerns balanserings-1NT (11–14; ägarbeslut 2026-12-08,
    felrapport #138/#139):** hela sangsystemet (§4.3) med alla gränser **3 hp
    högre** — **11–12 = inbjudan, 13+ = utgång**, svagare stannar. 1NT-budaren
    accepterar inbjudan med 13–14. Deras X på vägen ändrar inget.
    *1♦–P–P–1NT–P–2♥–P–2♠ med ♠KT983 ♥Q4 ♦T4 ♣A654 (9) → **pass** (förr 4♠).*
  - **Höjning av partnerns balansinkliv:** stödpoäng **−3**, och utan äkta
    utgångsvärden *efter* rabatten kapas höjningen vid **3-läget**. Exempel:
    1♥–P–P–1♠–P — 11 stödpoäng höjer 2♠ (inte invit-3♠), 14 bjuder invit-3♠
    (inte 4♠).
  - **Svar på partnerns balanserings-X:** trösklarna för hopp (9–11) och cue
    (12+) räknas på **hp −3**. Exempel: 1♥–P–P–X–P — 10 hp svarar billigast
    1♠ (inte hoppet 2♠), 13 hp hoppar 2♠ (inte cue).
  Direkt sits är orörd. Balanseraren själv driver vidare med äkta extra —
  rabatten flyttar bara VEM som bär styrkevisningen till den som faktiskt
  har den.
- **17+ säljer aldrig given (felrapport #40).** Ryms en 17+-hand inte i något
  fönster – för stark för det kapade inklivet (tak 16), fel form för
  upplysnings-X:et (kräver korthet i deras färg), och utan egen 5+ färg att visa
  – **dubblar den ändå** i stället för att passa. Utloppet är detsamma som
  §7.7-försvaret redan har mot svaga tvåor och spärrar. Typfallet: en 20-poängare
  vars enda långfärg är **öppnarens egen** (KQJ964 hjärter över deras 1♥) – förr
  passade den och 1♥ såldes på fläcken. X:et är upplysning: partnern måste svara,
  och den starka handen beskriver sig på nästa varv.

  Michaels / ovanlig 2NT (formbud, 5-5) och den starka 17+-X:en är oförändrade –
  de vilar på form/styrka, inte på det lånade kunga-utrymmet. Färgkvalitet och
  korthet i deras färg krävs fortfarande; kungen sänker bara HP-tröskeln ovanpå
  formkraven.
- **TP till inklivsgolven (F4, 2026-08-07):** golven för **enkelt inkliv** och
  **upplysnings-X** läser numera **totalpoäng** — `max(hp, startpoäng)`
  ("nedgradera aldrig", samma mått som resten av motorn) — så en formstark hand
  kliver in ett golv tidigare (t.ex. 7 hp med KQJ109-femma = 9 startpoäng →
  1♠ i direkt sits). **Additivt** ovanpå "låna en kung": TP är formspaken,
  kungen är sitsspaken — i balansering gäller alltså t.ex. golvet 5 läst i TP.
  Två vakter på lyftet:
  - **Kvalitetsvakten:** lyftet kräver en **kvalitetsfärg** (3+ av topp-5 i
    inklivsfärgen) — "färgkvalitet går före poäng". Två längdpoäng på
    skräpfärger (5-5 med QJ975) räcker inte; utan kvalitetsfärg gäller de råa
    HP-golven som förr.
  - **Spärrvakten:** spärrmaterial (6+ färg med rå 6–10 hp) lyfts inte — det
    ska förbli ett svagt hoppinkliv, inte förvandlas till ett "konstruktivt"
    inkliv.
  **Rå HP behålls** där form inte hör hemma: 1NT-fönstren (sangvärdering),
  inklivstaket 16 och hela 17+-styrningen (X först). Advancerns fit-trösklar
  (cue = limithöjning+ vid 11+, fit-jump vid 10+) läser **stödpoäng**
  `max(hp, stödpoäng)` — samma mått som de levande höjningarna redan använde.

**Inklivarens preferens mellan advancerns två färger (pliktsvepet K2, byggd
2026-09-13):** har partnern (advancern) visat två egna färger (den första lovar
5+) och den andra är senaste bud, väljer inklivaren med samma kriterier som
advancerns preferens (felrapport #56): kostar preferensen ingen nivå räcker
lika långt eller längre stöd i första färgen, kostar den en nivå krävs 2+ korts
skillnad; aldrig förbi utgång, bättre stöd i den andra → pass. *1♦–(1♥)–P–(1♠)–
X–P–P–(2♣)–P–**2♠** med ♠KT9 ♥AT876 ♦73 ♣J87 (förr pass).*

**Svar på partnerns enkla inkliv:**
| Svar | Betydelse |
|---|---|
| höjning | stöd, konkurrens/spärr (inte inbjudan i sig) |
| **cue-bud i deras färg** | limithöjning eller bättre (bra stöd, krav) |
| ny färg | naturlig, konstruktiv, ej krav |
| 1NT / 2NT | naturlig, stopp i deras färg, lämplig styrka |
| fit-jump (hopp i ny färg) | bra stöd + egen sidofärg, inbjudande+ |

**Advancern med stöd PASSAR hellre än bjuder ny färg (ägarrapport 2026-09-14,
dagens tävling bricka 12).** Inklivet lovar 5+, så **3+ stöd är fit**. Räcker
handen inte till en höjning (t.ex. minimum mot partnerns **balansinkliv**, där
kungen redan är lånad — rabatten ovan) **passar** advancern och **tävlar vidare
om motståndarna bjuder igen**: mot ett 1-lägesinkliv höjer 3+ stöd med **6+ hp**
till **2-läget** så snart motståndarna bjudit eller dubblat efter inklivet
(8+ trumf, lagen om totala stick) — oavsett vad stödpoängen efter rabatten
säger; 3-läget kräver de vanliga poängen. En ny färg **förnekar stöd** och bjuds
bara utan fit. Advancern efter ett balansinkliv svarar i övrigt med samma tabell
som i direkt sits (ny färg 5+/8+, sang med stopp), med rabatten på höjningen.
*Bricka 12: 1♦–P–P–(1♥)–P–? med ♠KQ42 ♥QJ32 ♦J2 ♣653 → **pass** (förr 1♠, och
kontraktet blev 1♠ i en 4-2); bjuder öppnaren 2♦ → **2♥**.*

**Inklivaren rättar till egen färg efter advancerns nya färg (samma rapport).**
Advancerns nya färg är ej krav — men med **högst två kort** där går inklivaren
**tillbaka till sin egen 5+ färg** på billigaste nivån (ej krav; på 3-läget bara
med 6+ kort, aldrig förbi utgång). Med 3+ kort i advancerns färg passar/höjer
inklivaren som förut (5-3 räcker). *Bricka 12: …–(1♥)–P–(1♠)–P → **2♥** med
♠53 ♥AT965 (förr pass, i 4-2:an).*

**Inklivarens återbud efter advancerns 1NT (felrapport #161, ägarbeslut
2026-12-17).** Efter 1x–(1y)–P–(1NT)–P har advancern visat **8–10 hp, jämn hand
och stopp** i öppningsfärgen. Inklivaren bjuder naturligt:

| Inklivarens bud | Betydelse |
|---|---|
| pass | jämn hand med femkortsfärg (även 5-4-2-2) |
| 2 i egen färg | sex kort, minimum — slutbud |
| 3 i egen färg | sex bra kort (två av ess/kung/dam) och 14–16 hp — inbjudan |
| 4♥ / 4♠ | sju kort och 12+ hp |
| ny lägre färg på 2-läget | fyra kort och en singel eller renons vid sidan — inte krav, advancern väljer färg |

En tunn sexkortsfärg eller en sjukortsfärg under 12 hp nöjer sig med 2-läget.
I lågfärg finns ingen utgång att hoppa till: den bra långa lågfärgen med 14–16 hp
bjuder in med 3♣/3♦. *Rapportens hand: 1♣–(1♠)–P–(1NT)–P → **4♠** med ♠AKJ9832
♥– ♦K742 ♣Q5 (regeln saknades — förr pass).*

**Inklivaren efter advancerns enkla höjning (felrapport #85/#86, ägarens
struktur 2026-09-26).** Efter 1x–(1M)–P–(2M) — även med deras dubbling emellan
— lovar höjningen **6–9 med stöd**. Inklivaren (totalpoäng, som inklivsgolven):
- **under 16 → pass**;
- **16–17 med en 4-korts sidofärg** (inte deras) under 3M → **ny färg =
  utgångsförsök**: 5+ i inklivsfärgen och 4 i den nya, **ej krav**;
- **16–17 utan sidofärg → 3M = utgångsinvit**;
- **18+ → 4M direkt** (försöket kan avböjas, så en utgångshand frågar inte).

**Bjuder öppnaren vidare efter höjningen** (1♣–(1♥)–2♣–(2♥)–2♠/3♣–?; felrapport
#93, ägarbeslut 2026-09-30 "Syd får inte passa"): höjningen lovar 3+ stöd, så med
**sexkorts inklivsfärg** har vi nio trumf → **3M tävlande, ej krav** (lagen om
totala stick). **18+ → 4M**. Femkorts under 18 → pass (åtta trumf räcker inte
till 3-läget). Ligger deras bud över 3M finns bara 4M (18+). *Bricka 2:
♠KT73 ♥KQ7632 ♦K6 ♣A (15 hp) → **3♥** (förr pass utan regel).*

**Tävla 3M över deras bud även med fem kort (ägarbeslut 2026-11-15, förslag
#123) — "båda, var på sitt skäl":**
- **Inklivaren med bara fem kort** tävlar **3M i ozon med 13+ hp** ("vi har
  troligtvis lika många poäng som motståndet eller fler, och den högre färgen").
  **I zon passar** inklivaren och låter partnern avgöra.
- **Advancern med FYRA trumf** tävlar **alltid 3M** när budet kommer tillbaka
  (inklivet lovar fem → nio trumf = 3-läget, lagen om totala stick), oavsett zon.
  Med tre trumf passar advancern som förut.
- Ett **3M över deras bud är alltid ett tävlingsbud, aldrig en inbjudan** —
  partnern passar även med maximum (utgångsinviten 3M finns bara när
  motståndarna passat efter höjningen).

*(1♦)–1♠–(X)–2♠–(3♥)–**3♠** med ♠AQT98 ♥J5 ♦A4 ♣QT43 (13 hp, ozon; förr pass).
I zon passar Syd, och Nord med ♠K742 bjuder 3♠ när budet kommer tillbaka.*

Advancern svarar på försöket/inviten: **3M = minimum (6–7), avslut** —
inklivaren passar; **4M = maximum (8–9)**; på 3M-inviten pass eller 4M. Bara
högfärgsinkliv. *Bricka 8: 1♦–(1♥)–P–(2♥)–X–? med ♠AKQ4 ♥QJ8542 ♦A65 ♣— (16 hp,
19 totalpoäng) → **4♥**; med ♠AKQ4 ♥QJ854 ♦K65 ♣32 (17 TP) → **2♠** (försök), och
advancern ♠982 ♥T76 ♦KJ3 ♣AJ74 (9) → **4♥**. Förr bjöd motorn 2♠ ur sista
utvägen ("ny färg, 4+ kort"), läste partnerns 3♥ som en spärrande "lagen om
totala stick"-höjning och passade den med 16 hp.*

**Inklivaren efter partnerns dubbling av deras bud över inklivet (felrapport
#90, 2026-09-28).** I (2♦)–2♥–(3♦)–**X**–P–? är partnerns dubbling kooperativ:
värden, kort i deras färg — "partnern väljer". Inklivaren sitter **inte** kvar
med **högst en i deras färg eller 6+ egen färg**: rebjuder färgen — **utgång
med 7+ kort, eller 6+ och 11+ hp**, annars billigast. Med 2+ i deras färg och
högst fem egna står dubblingen (pass = straff). *Bricka 8: Nord ♠Q84 ♥KQJ8762
♦— ♣Q97 passade 3♦ X — nu 4♥.*

**Inklivarens andra färg = "välj" (felrapport #56).** Kliver partnern in och
bjuder sedan en **ny färg** (t.ex. 1♥–(1♠)–3♥–P–P–**4♦**) visar hen två färger
och ber advancern **välja** — det är inget styrkebud att passa på poäng.
Advancern ger **preferens till inklivsfärgen** när stödet är bättre där,
**oavsett poäng**: kostar preferensen ingen nivå (inklivsfärgen rankar över
den andra, 4♦ → **4♠**) räcker lika lång eller längre inklivsfärg; kostar den
en nivå (1♦-inkliv, sedan 2♠ → 3♦) krävs klar skillnad (2+ kort). Aldrig
förbi utgång. Bättre stöd i den andra färgen → pass/höjning som vanligt.
*Giv 6: Nord passade 4♦ med ♠K9873 ♦T86 — 4♠ var gratis.*

**Advancern tävlar upp till fiten (lagen om totala stick, 2026-07-05):** klev partnern
in på **2-läget** lovar det en bra **6+ färg**, så **3-korts stöd = 9-korts fit**. Hittar
motståndarna sedan sin egen fit (t.ex. **1♠–(2♥)–2♠**) ska advancern **inte sälja given**
utan tävla:

| Advancerns bud | Betydelse |
|---|---|
| **3 i partnerns färg** (t.ex. 3♥) | 3-korts stöd (9-korts fit) → tävla på lagen om totala stick (ej krav) |
| **utgång** (4M) | 3-korts stöd + genuina utgångsvärden (13+ stödpoäng) |
| Pass | för svag (< ~8 stödpoäng) – tävla inte på en bust; eller konkurrensen redan tryckt upp budet till 4-läget utan utgångsvärden |

Lagen: med **9 gemensamma trumf** är 3-läget säkert att tävla till (om det betas var
deras kontrakt oftast att gå hem). Ett **1-läges** inkliv (bara 5+ lovad) kräver
**4-korts** stöd för att tävla till 3-läget.

**Advancern svarar på ett 2-lägesinkliv med samma tabell som på 1-läget
(motorbytet etapp 4 familj 1, 2026-09-08).** Förr svarade den allmänna
fit-höjningen där (4-korts stöd krävdes, ny färg bara med 12+). Nu, när
svararen passat, t.ex. **1♥–(2♣)–P–?**:

| Advancerns svar | Betydelse |
|---|---|
| **cue i deras färg** (2♥) | limithöjning eller bättre: 3+ stöd, 11+ stödpoäng, krav |
| **höjning** (3♣) | 3+ stöd, minst **6 stödpoäng** (höjningen hamnar på 3-läget) |
| **ny färg** (2♠) | naturlig, konstruktiv, ej krav: 5+ kort, 8+ hp — bara på 2-läget och aldrig deras färg |
| **2NT** | jämn hand med stopp i deras färg, 11+ hp (1NT finns inte över ett 2-lägesinkliv) |
| fit-jump | 4+ stöd + egen 5+ sidofärg, 10+ stödpoäng |
| pass | inget av ovan (t.ex. 8–10 jämnt utan stöd) |

**Advancerns nya färg bjuds på billigaste nivån** (samma ändring): över
**1♦–(1♥)–P** bjuder advancern med 5+ spader och 8+ hp **1♠**, inte 2♠ (som
förr — ett omotiverat hopp).

**Inklivaren svarar fit-jumpen** (samma ändring; regeln saknades — förr
höjdes sidofärgen, frö 20270356: 1♠–(2♥)–P–4♦–P–**5♦** i stället för 4♥):
med **extra** (12+ totalpoäng, eller 6+ egen färg med 10+) **utgång i
inklivsfärgen** (lågfärg: 3NT med stopp i deras färg om det ryms, annars 5m);
utan extra **billigaste återgång** i inklivsfärgen (ej krav) — blir den
återgången utgångsnivån bjuds den ändå, fit-jumpen är inbjudande+.

**Ett hopp till utgång i egen färg är till spel, ingen fit-jump** (felrapport
#182, 2026-12-21): advancerns **4♥/4♠** (eller 5m) över partnerns inkliv placerar
kontraktet. Inklivaren **passar** — utgången höjs inte, inte heller när de
dubblar (5♥/5♠ är aldrig inbjudan, §6). *1♣–(2♦)–X–4♠–(X): inklivaren passar
med ♠T32 ♥K7 ♦QJ8652 ♣42, inte 5♠.*

**3-korts stöd mot ett 1-lägesinkliv = 8 trumf → höj till 2-läget (pliktsvepet
K3, ägarbeslut 2026-09-02).** Inklivet lovar 5+, så tre kort är fit: advancern
**höjer enkelt från 6 hp** — även när motståndarna hunnit höja
(**1♥–(1♠)–2♥–2♠** med ♠A75 ♥AQT ♦9873 ♣983), och även när partnern sedan passat
(tävlande höjning). Aldrig hopp eller utgång på tre kort, och pressar de upp
billigaste höjningen till **3-läget** passar advancern (8 trumf tävlar inte
dit). Förr krävde motorn 4 kort och sålde given: 92 av 1539 störda auktioner i
svepet var passade höjningar på känd fit (`$env:PLIKT='1'; npx vitest run
src/lib/engine/pliktsvep.probe.test.ts`, före fixen).

**Inklivaren svarar cuet när motståndarna ligger tysta (pliktsvepet K1,
2026-09-02).** Advancerns cue är krav — passar inklivaren spelas cuet i
motståndarnas färg (så gick det förr: 1♦–(1♠)–P–(2♦\*)–P–**P**–P blev 2♦ av
advancern). Inklivaren värderar i totalpoäng (hp med längdpoäng):

| Inklivarens svar på cuet | Betydelse |
|---|---|
| **utgång i högfärgen** (4M) | extra: **14+** totalpoäng (14 + cuets 11 = utgång) |
| **3NT** | lågfärgsinkliv, 14+ **med stopp** i deras färg |
| **billigaste återgång** i egen färg (t.ex. 2♠) | minimum (under 14) — ej krav |

Cue-bjudaren går sedan vidare. Efter ett **högfärgsinkliv** är cue-höjningen
**inte utgångskrav** — inklivet kan vara 8 hp (ägarens struktur 2026-11-13,
felrapport #119):

| Cue-bjudarens andra bud efter minimisvaret | Betydelse |
|---|---|
| **pass** | ren limithöjning (under 13 stödpoäng) |
| **3M** | inbjudan, **13–14** stödpoäng — inklivaren höjer med mer än minimum (11+), annars pass |
| **cue en gång till** (t.ex. 3♣) | **15+** (15–18): krav. Inklivaren bjuder **4M med 10+** totalpoäng, **3M med svagt inkliv** — och 3M passas |
| **4M** | 19+ stödpoäng, eller när den andra cuen inte ryms under 3M |

**Aldrig 3NT med singel eller renons** när högfärgsfiten är känd.
*1♣–1♥–P–2♣–P–2♥–P–? med ♠87654 ♥A64 ♦— ♣AKJ92 (18 stödpoäng) → **3♣**; mot
♠QJT ♥KQ873 ♦972 ♣86 svarar inklivaren 3♥ och det passas (förr 3NT).*
Efter ett **lågfärgsinkliv** gäller som förut: ren limithöjning passar, 13+
driver utgång (3NT med stopp i deras färg, annars 5m).

**Överklivaren säljer inte heller ut efter partnerns cue-höjning (felrapport #47):**
speglingen av regeln ovan. Cue-budade advancern deras färg (limithöjning eller
bättre i din färg) och konkurrerade motståndarna sedan vidare **innan** du hann
svara cuet — t.ex. **1♥–(1♠)–P–(2♥\*)–3♥** där 2♥\* är advancerns spaderhöjning — får
du **aldrig passa** och lämna given: cue-höjningen har redan lovat fiten.

| Överklivarens bud över deras konkurrens | Betydelse |
|---|---|
| **utgång** i din färg (t.ex. 4♠) | extra: **egen 6+ svit** eller **14+ hp** – sätt utgång i stället för att sälja |
| **billigaste egna färg** (t.ex. 3♠) | minimuminkliv – tävla upp till fiten (ej krav), aldrig sälj ut under den |
| Pass | bara om din färg redan pressats till 4-läget utan utgångsvärden |

**Höjning mot en partner som just PASSAT (fel färg-spåret fix 6):** har partnern
senast **passat** i en störd auktion har hen visat minimum utan utgångsintresse.
Alla höjningar av partnerns färg är då bara **tävlande** — billigaste nivån,
aldrig invit-hopp eller utgångsblås, och aldrig upp på utgångsnivå (förr blåste
en negativ-dubblare 5♣ på 13 stödpoäng fast öppnaren just passat — 2♣ tävlar
lagom och partnern får bjuda vidare med extra).

### 7.2 Tvåfärgsinkliv (Michaels + ovanlig 2NT)
Två sätt att visa **5-5** (eller bättre) direkt:
- **Michaels cue-bud** (cue av deras färg):
  - cue av deras **minor** (t.ex. (1♣)–2♣) = **båda högfärgerna**.
  - cue av deras **högfärg** (t.ex. (1♠)–2♠) = **andra högfärgen + ruter**.
  - **Principen (ägarbeslut 2026-09-22): Michaels visar ALLTID de två HÖGSTA
    objudna färgerna, ovanlig 2NT de två LÄGSTA.** Båda färgerna är alltså alltid
    kända. Följd: **högfärg + klöver** över deras högfärg (♠+♣ över 1♥, ♥+♣ över
    1♠) har inget tvåfärgsbud — den handen kliver in naturligt i högfärgen.
- **Ovanlig 2NT** (hopp till 2NT) = de **två lägsta objudna färgerna**.
  - **Golv 8 hp** (ägarbeslut 2026-09-17, felrapport #76): formen (5-5) ensam
    räcker inte. Med bara någon enstaka poäng tvingar tvåfärgsbudet partnern upp
    på 3-läget utan vare sig försvar eller stickstyrka, så under 8 hp **passar**
    handen. Taket är öppet (5-5 är svag *eller* stark). Golvet är flatt – till
    skillnad från de enkla §7-inkliven "lånar" formbudet ingen kung i balansering.

**Styrkezoner:** spela "två zoner" – antingen **svag** (spärr-aktig, ~8–11 hp)
eller **stark** (utgångsvilja), undvik mellanläget.

**Advancer (ägarbeslut 2026-07-01):** ger **preferens till den av partnerns visade
färger hon själv är längst i** (lika längd → högfärgen; i en **ostörd** budgivning
efter Michaels eller ovanlig 2NT → den billigare, se tabellerna nedan). I en **ostörd** budgivning
får hon **aldrig passa** – hon måste ta ut tvåfärgshanden. Är motståndarna inne
finns **spelrum för pass**. Utan högfärgsfit över en Michaels i högfärg ger hon
preferens till partnerns **ruter** (3♦) — 3♣ pass-eller-rätta finns inte längre,
färgerna är kända.

**Michaels-fortsättningen, ostörd** (bridgebum.com/michaels + ägarens besked
2026-09-22; gäller så länge motståndarna är tysta efter Michaels-budet):

| Advancerns bud | Betydelse |
|---|---|
| **Preferens på lägsta nivå** (2♥/2♠; 3♥ över deras 1♠) | **Avslut.** Tvingat — kan ha **0 poäng**. Lika längd i partnerns högfärger → den **billigare** (hjärter): flyktvägen till spader finns kvar. |
| **Cue i deras färg** (3♣/3♦; 3♥ över deras 1♥) | **Utgångsintresse, krav:** 8+ hp och 3+ stöd i en av partnerns högfärger. |
| **Hopp 3♥/3♠** | **Spärr:** fyrkorts stöd och under 8 hp (lagen om totala stick). Ingen inbjudan. |
| **3NT** | Avslut: 15+ hp, inget trekorts stöd, stopp i deras färg. |
| **Egen färg** (den fjärde färgen, lägsta nivå) | **Bara med högst ETT kort i BÅDA partnerns färger** och en egen sexkortsfärg (ägarbeslut 2026-09-22). Naturligt, ej krav — inklivaren passar. Med två kort i någon av partnerns färger ges vanlig preferens. |
| **3♦** (över Michaels i högfärg, utan högfärgsstöd) | **Preferens till partnerns ruter — avslut**, tvingat, kan ha 0 poäng. Inklivaren passar. |
| **4♥ över deras 1♠** | Stöd och 12+ hp (preferensen ligger redan på 3-läget, cuen ryms inte). |

**Inklivaren efter avslutet** — partnern kan ha 0 poäng, så det är inklivarens egen
hand som bär (ägarens trösklar, "låga, med lite chansning"): **t.o.m. 14 hp pass ·
15–17 inbjudan (3M) · 18+ 4M.** Ligger preferensen redan på 3-läget finns ingen
inbjudan: 18+ bjuder utgång, annars pass. Advancern **accepterar inbjudan med
8+ hp.** *Tävlingsbricka 4, 2026-09-22: (1♦)–P–P–2♦–P–2♠ med ♠K9532 ♥AQJ63 ♦Q4 ♣K
(15 hp) → **3♠**, inte 4♠.*

**Efter advancerns cue** visar inklivaren styrkan: **t.o.m. 10 hp → billigaste
färgen på lägsta nivå** (3♥ — säger inget om vilken högfärg som är bäst);
**11+ = utgångskrav: 3♠**, eller **4M direkt med sexkorts högfärg**. Advancern
placerar sedan kontraktet i sin fit: mot det svaga svaret utgång med 12+ hp,
annars stopp (pass / 3♠); mot det starka svaret alltid utgång. *(Inklivarens bud
med 11+ är Claudes förslag på ägarens begäran — bridgebum säger bara "alla andra
bud är utgångskrav".)*

**Efter spärrhoppet:** 16+ hp → 4M, annars pass.

**Sen cue efter deras 1NT-svar** (ägarens struktur 2026-11-10, felrapport #110):
*(1♣)–pass–(1NT)–pass–(pass)–**2♣*** och *(1♦)–pass–(1NT)–pass–(pass)–**2♦***.
Handen som passade över öppningen kommer tillbaka när de stannat i 1 sang. En
5-5-hand hade bjudit Michaels direkt, så den sena cuen lovar **båda högfärgerna,
minst 4-4, och 13+ hp**. Bottarna bjuder den själva på just de kraven (4+/4+ i
högfärgerna, 13+ hp; ägarbeslut 2026-11-10). Partnern får **aldrig passa**:

| Advancerns bud | Betydelse |
|---|---|
| **2♥ / 2♠** | **Preferens** till den längre högfärgen (lika längd → hjärter). Avslut, tvingat — kan ha 0 poäng. Inklivaren passar. |
| **Cue 3♣ / 3♦** | **Utgångsintresse, krav:** 8+ hp och 3+ stöd i en högfärg. |

**Inget spärrhopp** här (till skillnad från direkt Michaels) — partnern kan ha
bara fyra kort, så nio trumf är inte garanterade. *♠KQ964 ♥J65 ♦865 ♣J8 → 2♠.*
Efter cuen (motorns tolkning tills ägaren sagt annat): inklivaren **3♥** =
minimum 13–14 (säger inget om högfärgerna), **3♠** = maximum 15+ (utgångskrav);
advancern placerar sedan i sin fit (mot minimum: utgång med 12+, annars stopp).

**Slamutredningen är systems on** (ägarbeslut 2026-09-22) — ingen Michaels-special.
Den vanliga konkurrens-slamraden (§6.10) gäller: en stark kapten med
första-rondskontroll i alla sidofärger och känd högfärgsfit frågar **4NT (1430)**.
Inklivarens **starka svar på cuen** räknas som "partnern har visat extra" (det
krav som annars uppfylls av ett hopp). Trumfen är högfärgen — **cue-bud i
motståndarnas färg sätter aldrig trumf**.

**Fortsättningen efter ovanlig 2NT, ostörd** (ägarbeslut 2026-09-21: *"ta så mycket
från Michaels som går att anpassa"* + fyra besked om lågfärgsfiten; gäller så länge
motståndarna är tysta efter 2NT). 2NT visar de två lägsta objudna: över 1♥/1♠ =
**♣+♦** · över 1♦ = **♣+♥** · över 1♣ = **♦+♥**. **2NT är krav** — partnern får
aldrig passa ostört.

| Advancerns bud | Betydelse |
|---|---|
| **Preferens på lägsta nivå** (3♣/3♦/3♥) | **Avslut.** Tvingat — kan ha **0 poäng**. Med 3+ hjärter väljs hjärter (som Michaels-högfärgen); annars den längre färgen, lika längd → den **billigare**. |
| **Cue i deras färg — hjärterfit** (3♣ över 1♣, 3♦ över 1♦) | **Utgångsintresse, krav:** 8+ hp och 3+ hjärter (som Michaels). |
| **Cue i deras färg — lågfärgsfit** (3♥ över 1♥, 3♠ över 1♠) | **Utgångsintresse, krav:** **11+ hp** och 3+ stöd i en lågfärg. Golvet är högre än vid Michaels eftersom cuen ligger **över** preferensnivån och tvingar till 4-läget (ägarbesked). |
| **Hopp 4♣/4♦** | **Spärr:** fyrkorts stöd och under 8 hp. Ingen inbjudan. |
| **5♣/5♦ direkt** | Stöd och **12+ hp**. Över deras högfärg krävs **fyrkorts** stöd (med trekorts stöd frågar cuen först); över deras lågfärg, utan hjärterstöd, räcker trekorts stöd — där finns ingen lågfärgscue. |
| **3NT** | Avslut: 15+ hp, inget trekorts stöd i någon av partnerns färger, stopp i deras färg. |
| **Egen färg** (den fjärde färgen, 3-läget) | **Bara med högst ETT kort i BÅDA partnerns färger** och en egen sexkortsfärg. Naturligt, ej krav — inklivaren passar. |

**Inklivaren efter avslutet** — partnern kan ha 0 poäng:
- **Lågfärg** (utgången kräver elva stick — ägarbesked "ett snäpp högre"):
  **t.o.m. 16 hp pass · 17–19 inbjudan 4m · 20+ 5m.** Advancern **accepterar
  inbjudan med 8+ hp.**
- **Hjärter** (preferensen ligger redan på 3-läget, ingen inbjudan ryms): **18+ → 4♥,
  annars pass** — samma som Michaels över deras 1♠.

**Efter advancerns cue** visar inklivaren styrkan: **t.o.m. 10 hp → billigaste
färgen på lägsta nivå** (3♦/3♥ vid hjärterfit · **4♣** över deras högfärg);
**11+ = utgångskrav:** **4♥** vid hjärterfit · över deras högfärg **4♦** (partnern
väljer utgång i sin fit), eller **5m direkt med sexkorts lågfärg**. Advancern
placerar sedan kontraktet i sin fit: mot det svaga svaret **4♥ med 12+ hp** /
**5m med 15+ hp**, annars stopp; mot det starka svaret alltid utgång. *(Svaren på
lågfärgscuen — 4♣ svag / 4♦ stark — och 15-gränsen är Claudes anpassning av
Michaels-mönstret; ägaren kan ändra dem.)*

**Efter spärrhoppet 4m:** 16+ hp → 5m, annars pass.

**Slam = systems on** (ägarbeslut 2026-09-21): **är poängen bekräftade för slam och
vi ligger på 4-läget → 4NT (1430 RKC)** — även med lågfärg som trumf. "Bekräftade"
är kaptensregeln: egen hp + partnerns **visade minimum** ≥ 33. Exempel: inklivaren
inbjuder 4♣ (visar 17+) och advancern har 16+ → 4NT; inklivarens starka svar på
cuen visar 11+. Svaren är de vanliga stegen med den överenskomna färgen som trumf.
Ligger svaret **över 5 i trumf** (klöver/ruter) finns bara slammen kvar — poängen
var bekräftade, så den bjuds. Vid hjärterfit gäller dessutom den vanliga
konkurrens-slamraden (§6.10).

Blandar sig motståndarna i efter 2NT gäller de äldre reglerna (preferens ett läge
högre, flykt, den starka handen bjuder vidare).

**Svararen över DERAS ovanliga 2NT** (ägarbeslut 2026-09-22, frö 20296021 —
1♥–(2NT) med ♠AKQJ865 ♥Q4 ♦3 ♣K82 passade): utöver höjningen av partnerns
högfärg (§7.8 e) bjuder svararen **4 i den andra högfärgen till spel** med
**öppningsstyrka (12+ hp) och en självbärande färg** — sex kort med AKQ, eller sju
med minst två av A/K/Q. *"När partnern har öppnat och jag har så stark hand
bjuder jag 4♠."* Bara över ovanlig 2NT (över Michaels är den andra högfärgen
deras).

**Preferensen gäller även när motståndarna höjt sin egen färg** (motorbytet
etapp 4 familj 1, 2026-09-08; frö 20262021): efter **1♠–(2NT)–3♠** ger
advancern preferens **4♣/4♦** — budet hamnar bara ett läge högre. Förr
passade motorn där (3♣ var olagligt och ingen regel fanns). Spelrummet för
pass i konkurrens är uttalat: på **4-läget** krävs 4+ kort i färgen ELLER 8+ hp,
på **5-läget** 4+ kort OCH 8+ hp.
*Frö 20270138: 1♥–(2NT)–4♥ med ♣Q2 ♦9 och 10 hp → pass, inte 5♣.*

**Tvåfärgsinklivarens egen fortsättning** (samma ändring; frö 20261162):
- **Dubblat utan preferens** (felrapport #7): budet är konstgjort och får aldrig
  spelas → flykt till den längsta visade färgen.
- **Motståndarna bjöd över och partnern passade:** bara den **starka zonen**
  bjuder vidare — **15+ hp, eller 13+ med 6-5** — då den längsta visade färgen
  billigast, aldrig förbi utgång. *1♥–(2NT)–4♥–P–P med ♦A8643 ♣AKT732 (20 hp) →
  5♣.* Svag zon → pass (partnern hade inget att säga, det är inte inklivarens
  hand att bjuda på).

**Efter preferensen i konkurrens (felrapport #158, 2026-12-16).** Har motståndarna
bjudit emellan (*(1♦)–2♦–(X)–2♥–(2♠)*) är partnerns val fortfarande bara ett val
mellan dina två färger — det kan vara en singel och noll poäng. Samma tröskel som
ostört: **t.o.m. 14 hp pass.** *♠KQJT52 ♥KQT96 ♦5 ♣8 (11 hp) → **pass**, inte 4♥.*

### 7.3 Takeout Double
Upplysningsdubbling (takeout) – vår viktigaste dubbling. Den ber partnern **bjuda
sin bästa objudna färg**; den är alltså en *upplysning*, inte ett straff. Kraven
ändras med hur många färger motståndarna redan har bjudit.

**Efter en bjuden färg (deras öppning, t.ex. (1♣)):**
- Kort i deras färg (**max 2**), **3+ kort i var och en av de tre objudna
  färgerna**, från **10 hp**.
- Har du en egen bra **5-korts färg** inkliver du hellre naturligt – då är det
  inget takeout-läge.
- **Jämn öppningshand med tre kort i deras färg (felrapport #84, 2026-09-26):**
  en 4-3-3-3 med **12+ hp** och stöd i alla tre objudna färgerna **dubblar
  också** — den har ingen annan väg in (för svag för 1NT-inklivet, eller utan
  stopp, och ingen 5-korts färg). Under 12 hp passar den jämna handen som
  förut. *P–(1♣)–? med ♠AKQ9 ♥QT4 ♦K82 ♣642 (14 hp) → X; förr pass, och 2♠ av
  motståndarna gick tre bet ospelat.*

**Den starka handen (17+ hp) – dubbla först, visa färgen sedan:**
- En hand med **17+ hp** är **för stark för ett enkelt inkliv**: partnern kan
  passa inklivet, och en kall utgång missas. Därför **dubblar** den först
  (upplysning, **oavsett fördelning**) och **bjuder sedan sin egen färg** på nästa
  varv. Själva ordningen – dubbla först och färga sedan – visar redan en **stark
  enfärgshand** som partnern inte får passa; man behöver **inget hopp** för att
  visa styrkan. *Ex:* (1♣)–X–(P)–1♥–(P)–**1♠**.

*Fortsättningen – vi tar det långsamt (partnerns svar var framtvingat, kan vara
0 hp):*
- **Partnern (advancern) måste svara** på den starka handens färg – ett tvunget
  bud som **lovar inga poäng**:
  - Med **3-korts stöd** i färgen: **enkel höjning** (0–3 hp) · **hopphöjning**
    (4–6 hp, inbjudan) · **utgång** (7–9 hp) · **cue i deras färg** (10+ hp,
    utgång + slamintresse). Cuen bjuds bara när den ryms **under utgången**:
    har de höjt förbi den bjuds utgången direkt (felrapport #188, 2026-12-25 —
    *1♣–X–2♣–3♣–P–3♥–(4♣): 4♥, inte 5♣*).
  - **Utan stöd:** bjud om **egen färg** (5+ lång), annars **näst längsta objudna
    färg**.
- **Den starka handen dömer sedan** (efter ett svar utan stöd): med **5-korts
  färg**, eller 6+ men **under 22 totalpoäng (TP)**, bjuder den om färgen **lägst**
  (delkontrakt – aldrig utgång mot en tom partner). Med **6+ korts färg och 22+
  TP** **hoppar** den till **3-läget = utgångskrav**.
- **Partnern på 3-hoppet:** **utgång i färgen** med 1–2 korts stöd, annars **3NT**
  (nekar helt stöd).
- **Fri-bud-regeln:** ett *tvunget* bud lovar inget, men bjuder partnern **frivilligt
  igen** (nästa varv, eller trots att motståndarna stör) visar det **värden**.
- **Den starka dubblaren UTAN egen färg (M19, byggd 2026-09-13):** en jämn 17+-
  hand som dubblade och saknar 5+ objuden färg säljer inte heller given i rond 2.
  Mot partnerns **hopp** (9–11): utgång — 4M med 4-korts stöd, annars 3NT med
  stopp i deras färg, annars 5m med 4-korts stöd. Mot partnerns **billiga svar**
  (0–8): 4-korts stöd i högfärgen → höjning (17–18 en nivå, 19–21 hopphöjning,
  22+ utgång); annars sang med stopp — 17–19 billigaste sang, 20–21 2NT, 22+ 3NT.
  *1♦–X–P–3♣–P–**3NT** med ♠Q432 ♥AQJ9 ♦AQ4 ♣A2 (förr pass; ÖV kunde ta 7NT).*

**Det naturliga inklivet över två bjudna färger — sandwich-sitsen (motorbytet
etapp 4 familj 4, 2026-09-08):** partnern har passat och båda motståndarna
visat värden, så bara det **sunda enkla inklivet**: **5+ kort i en objuden
färg** — på 1-läget kvalitetsfärg (3 av topp-5) från **10 hp**, på 2-läget
**11+ hp** med 6+ kort (eller 5 med kvalitet). Tak 16 (17+ dubblar). Inga
hoppinkliv och ingen sandwich-1NT (passa och balansera hellre). *(1♦)–P–(1♥)
med ♠AQJ85 ♥63 ♦K92 ♣T74 → **1♠**; med ♣J8532 och 11 hp → pass.* Dubblingen
nedan prövas före inklivet.

**Efter två bjudna färger (öppning + svar, t.ex. (1♦)–(P)–(1♥)):**
- När motståndarna redan bjudit **två** färger lovar X **4-4 i de två objudna
  färgerna** (här ♠ + ♣), från **10 hp**. Partnern har bara två färger att välja
  mellan, så **exakt 4-4** krävs (en 5-korts objuden färg inkliver du hellre).
- **Den starka enfärgshanden dubblar även här (F6, 2026-08-08):** med **17+ hp
  och en egen 5+ objuden färg** är ett inkliv som kan passas ut för riskabelt –
  **dubbla först och visa färgen på nästa varv**, precis som över enbart
  öppningen. Fortsättningen är densamma som ovan (tvunget svar, det starka
  återbudet, stödstegen). *Ex:* (1♦)–(P)–(1♥)–**X**, sedan **2♠** över partnerns
  framtvingade 2♣.
- **Dubbling + egen färg är stark men inte krav** (felrapport #170, ägarbeslut
  2026-12-18). Advancern svarar på det starka återbudet så här: **utan stöd**
  (högst två kort i dubblarens färg) passar hen alltid med **under 6 hp** och
  bjuder vidare först med 6+. **Med stöd** (3+ kort): **0–3 hp pass**, **4–7 hp
  inbjudan** (hopphöjning), **8+ hp utgång**. *Ex:* P–(1♣)–X–(P)–1♦–(P)–1♥ med
  ♠T72 ♥Q7 ♦J962 ♣5432 → **pass**. Eftersom återbudet kan passas **hoppar
  dubblaren en nivå med 20+ hp** (aldrig förbi utgång); med 17–19 bjuds färgen
  på lägsta nivå.
- Advancern svarar **aldrig i en av deras bjudna färger**.
- **Sedan 2026-09-08 (motorbytet etapp 4 familj 2)** är hela sitsen ett vanligt
  beslut ur egen hand: bottarna dubblar med 4-4 i de objudna från 10 hp även i
  sina egna auktioner (förr modellerade motorn bara den starka dubblingen där).

**Mot deras svaga tvåor och spärrar (samma verktyg, starkare krav):**
- Aktionen är farligare på högre nivå, så golvet är högre. **Mot en svag tvåa:**
  **12 hp** (ej sårbar) / **13 hp** (sårbar) direkt, **10 hp** i balansering.
  **Mot en spärr** på 3-läget eller högre: **14+ hp**. Formen är densamma – kort i
  deras färg, stöd i de objudna.
- **I balansering mot en svag tvåa (fel färg-spåret fix 5a)** får X:et dessutom
  vara *offshape* med **upp till 3 kort i deras färg** (i direkt sits max 2) –
  i utpassningsläget är ett X med tre hackor i deras färg standard. HP-golvet
  10 står kvar.

**Advancerns svar (partnern som blivit dubblad *till*):**
- Passar **aldrig** dubblingen. Bjuder sin **längsta objudna färg**, billigast; vid
  lika längd väljs högfärgen / den högre färgen.
- Med egen styrka **hoppar** hon i sin färg (inbjudande+) eller **cue-budar** deras
  färg (utgångskrav, frågar efter partnerns bästa färg).
- **Dubblarens svar på cuet (etapp 6, 2026-07-27):** cuet jagar i första hand
  högfärgsfiten — dubblaren visar sin **billigaste 4-korts högfärg först**
  (felrapport #11); utan 4-korts högfärg bjuds **3NT med stopp** i deras färg,
  annars längsta objudna färg billigast. Cuet får **aldrig** passas — inte ens
  när motståndarna straffdubblar det.
- **Cue-svarets färg lovar exakt FYRA (speldiagnosen S0, 2026-08-12):** färgen
  dubblaren visar som svar på cuet är ett *fyrkorts*-besked, och att den sedan
  **bjuds om** (t.ex. tvingad vidare av ett poänglöst mellansvar) gör den
  **inte** längre. Cue-advancern höjer den därför aldrig till utgång på
  dubbelton — en känd 4-2-"fit" är ingen fit (frö 20260772: 4♥ på A9 mot
  visade fyra gick sex bet när 3NT stod jämnt hem).
- **Cue-advancerns dom när dubblarens andra återbud är lågt (samma fix):**
  advancern har redan visat sina värden med cuet och får varken höja regellöst
  eller passa bort utgången. Med **3-korts stöd** sätts utgången i dubblarens
  färg; utan fit men med **12+ hp och stopp i deras färg(er)** bjuds **3NT**;
  först därefter får budgivningen dö i delkontraktet.

**När motståndarna bjuder ÖVER dubblingen (etapp 6 i mätspåret, 2026-07-27):**
Höjer öppnarens sida — (1♣)–X–(2♣) — är advancern inte längre *tvungen* att
svara, men upplysningen gäller: partnern har visat 10+ med form. Advancern
talar **fritt efter värden och form**:
- **12+:** **3NT** med stopp i deras färg(er), annars **cue** (utgångskrav).
- **9–11:** **hoppbud** i egen 5+ färg (inbjudan), annars **2NT** med stopp.
- **6–8:** **billigaste bud** i egen 5+ färg på 2-läget.
- **Extrem form** (6+ färg eller 5-5) får bjuda billigast **oavsett poäng** —
  partnern lovade ju stöd för de objudna färgerna.
- Efter deras **redubbling (XX)** gäller tvånget igen: advancern **flyr alltid**
  till sin bästa färg (att sitta kvar i deras redubblade kontrakt är aldrig
  planen).
**Dubblarens höjning av svaret** skalar efter vad svaret visade: partnerns
**hopp (9–11)** accepteras till högfärgsutgång med **15+ stödpoäng**; det **fria
icke-hoppet (~6–9)** höjs till utgång först med **19+** (högfärg) / 21+
(lågfärg) och får en **enkel höjning (inbjudan)** med 16–18; **flykten över XX
höjs aldrig** (den lovar inga poäng). Med 17+ hp gäller som förut den starka
dubblarens eget flöde (X + egen färg). **Dubblarens höjning lovar fit mot vad
svaret visade** (ägarbeslut 2026-10-08, stödsvepet: "höjningen måste vara 4+,
annars riskerar vi en 4-3-fit"): mot det **påtvingade svaret** (lovar fyra kort)
kräver enkel höjning, accept, utgång och den tävlande höjningen på lagen om
totala stick **4+ stöd** — med tre kort passar dubblaren (förr höjde hen på
"3+"). Mot det **fria svaret** (hoppbud, "lång färg", 6–8 med 5+ — alltid 5+
kort) räcker tre (8-korts fit). *1♦–(X)–P–1♠–P med ♠Q85 ♥AJ98 ♦9 ♣AKT87 (14
hp) → pass, förr 2♠; men 1♣–(X)–2♣–3♠(fritt hopp)–P med ♠Q63 ♥AKQJT ♦6543 ♣2
→ 4♠ står.*

**Upprepad upplysningsdubbling (ägarbeslut 2026-10-08, provspel frö 20275065).**
Efter partnerns **påtvingade** svar bjuder motståndarna igen (**1♠–X–P–2♥–2♠–?**).
Dubblaren får inte sälja given: utan fit (4+ mot det påtvingade svaret, 3+ mot
ett fritt) och utan den starka enfärgshandens egen färg **dubblar hen igen** =
upprepad upplysning, lovar bara **egen öppning (13+ hp)** och trolig fördelning
(**högst två kort** i var och en av deras färger). Inte över deras utgångsbud,
och inte när partnerns svar var en flykt över deras redubbling (då försvarar vi).
**Partnern får aldrig passa:** med två lika långa objudna färger bjuds **nästa
färg**, med **fem kort** i den första bjuds den igen, med en längre annan objuden
färg bjuds den; ingen sang. *Öst ♠A8 ♥AT2 ♦AKT9 ♣AQ43 (21 hp) → X igen; Väst ♠J63
♥J8753 ♦J3 ♣J62 → 3♥ (fem kort). Förr passade båda och 2♠ fick stå.*
- **Partnerns 2NT (9–11 med stopp) höjs till 3NT med 14+ hp** hos dubblaren
  (motorbytet etapp 4 familj 2, frö 20270004: ♠54 ♥AJ54 ♦AJ6 ♣KJ98 passade förr
  — regeln saknades); med mindre nöjer sig dubblaren.
- **Dubblaren svarar partnerns responsiva dubbling** som en upplysning (bästa
  objudna färg, hopp, eller **cue med 12+**), och **advancern svarar det cuet**
  som dubblaren skulle svarat ett cue: billigaste 4-korts högfärg först, annars
  3NT med stopp, annars längsta objudna färg (frö 20270461: ♠5432 ♥T ♦J974
  ♣AK86 → 3♠ över 1♥–(X)–2♥–(X)–P–(3♥)–P; förr pass — regeln saknades).
- **Dubblarens CUE-höjning av advancerns advance = stark höjning, KRAV** (fältfynd
  Bricka 9, ägarbeslut 2026-09-12). Har advancern advancerat en högfärg på
  1-läget och dubblaren sedan bjudit **motståndarnas färg** (en cue), visar cuet
  en hand för stark för att bara höja (17+) och **får aldrig passas** (förr
  passades `1♣–X–1♠–2♣` ut i 2♣). Cuet garanterar inte att advancen var
  4-korts, så **advancern svarar och bekräftar/omdirigerar** samt visar styrka
  på **8-hp-gränsen**:
  - **4+ i högfärgen:** under 8 hp → **billigaste högfärg** (t.ex. 2♠); 8+ →
    **hopp i högfärgen** (3♠).
  - **under 4 i högfärgen:** under 8 hp → **2NT**; 8+ → **3NT** (styr om till sang).

  **Dubblaren placerar** sedan minst utgång: **4M** över fitsvaret (2M/3M),
  **3NT** över 2NT, pass över 3NT. *Slamletning över advancerns maximum (3M/3NT)
  bjuds ännu inte — SENARE (`docs/bevaka.md`).* *Exempel (Bricka 9):* Syd ♠AQJ9
  ♥Q8 ♦KQ63 ♣AK3 (21 hp) dubblar 1♣, Nord advancerar 1♠, Syd cue:ar **2♣**;
  Nord (4 spader, 6 hp) svarar **2♠** och Syd höjer till **4♠**.

**Partnern bjuder om en färg du redan passat på (felrapport #167, 2026-12-18).**
Har du passat partnerns färg (du har sagt minimum) och partnern sedan bara
**bjuder om samma färg** i konkurrens, kämpar ombudet om delkontraktet — det
visar inget nytt. Du **passar**; inget hopp till utgång.
*(1♦)–X–(1♥)–1♠–(P)–P–(2♦)–2♠–(P)–**pass** med ♠K62 ♥QT87 ♦K ♣KJ543 (förr 4♠).*

### 7.4 Övriga dubblingar (negativ, responsiv, stöd)
- **Negativ-dubblaren med slamstyrka** mot öppnarens färgsvar: **4NT** (essfråga i
  öppnarens färg) med fit och 31+ ihop mot visade 12 (16 efter ett hopp). Fit =
  fyra kort, tre i en rebjuden ♦/♥/♠. Utan fit: **6NT** med jämn hand, stopp och 33
  ihop. *1♦–(2♥)–X–P–3♦–**4NT** med ♠AT84 ♥KQJ ♦KQ73 ♣AK (förr 3NT).*
- **Negativ dubbling** (när *vi* öppnat och de klivit in): svararens dubbling =
  upplysning, visar typiskt de objudna färgerna (särskilt objudna högfärger),
  ~6+ hp. *Ex:* 1♦–(1♠)–X = 4+ ♥. **Aldrig med stöd i partnerns öppnade
  högfärg (ägarbeslut 2026-09-09):** har svararen **3+ kort i den högfärg
  partnern öppnat** bjuds ALDRIG negativ dubbling — en negativ dubbling förnekar
  (visar inte) stöd, så fiten skulle döljas. Svararen visar den i stället:
  **konkurrenshöjning** (6–9, billigaste nivå) eller **cue i deras färg**
  (limithöjning+, 10+, krav), även med en egen 4-korts högfärg vid sidan (stödet
  går före att leta en sidofärg). Gäller bara högfärgsöppning; efter 1♣/1♦
  dubblar svararen som vanligt (en minor 'stöds' inte på samma sätt).
  **Vad dubblingen lovar — enligt experterna (ägarbeslut 2026-10-08; Cohen,
  Walker, Pavlicek, bridgebum, BWS-enkäterna):**
  - **1♣–(1♦)–X = båda högfärgerna, minst 4-4.** En ensam fyrkorts högfärg
    bjuds naturligt med **1♥/1♠ (fyra kort räcker där)**; med 5-4 bjuds den
    femkorts först. Öppnaren höjer det fria 1-lägesbudet över 1♦ bara med
    **fyra** kort (§5.8).
  - **En högfärg objuden, 1m–(1♥)–X = exakt fyra spader**, 1♠ = 5+ (felrapport
    #55). Över 1♠ visar X fyra eller fler hjärter.
  - **Båda objudna men inklivet på 2-läget, 1♦–(2♣)–X = minst EN fyrkorts
    högfärg**, inte båda. Femkorts högfärg: bjud den med **10+** (fritt
    2-över-1, §5.5), dubbla med 9, annars pass. 5-4 i båda dubblar.
  - **Ingen högfärg objuden, 1♥–(1♠)–X = minst 4-4 i lågfärgerna.**
  - **Styrka (Pavlicek, ägarbeslut 2026-10-09): 6+ över ett 1-lägesinkliv, 7+
    när öppnaren kan svara i en objuden färg på 2-läget (1♦–(2♣)), 9+ när svaret
    tvingas upp på 3-läget (1♦–(2♠), 3-lägesinkliv).** Cohens 9–10 över alla
    2-lägesinkliv provades först och kostade 9 poäng/giv i DD-domen (§9).
  **Öppnarens svar på den tvetydiga dubblingen (1♦–(2♣)–X):** hoppa aldrig i en
  högfärg dubblaren kanske saknar (Walker). **13–15: bjud din högfärg utan
  hopp** (billigast med båda); **16+: cue i deras färg (krav)** — dubblaren
  visar sin högfärg (fyra+), annars egen 5+ färg, 3NT med stopp, annars
  öppningsfärgen. **Bjöd öppnaren fel högfärg** (dubblaren har högst två där
  och fyra i den andra) ger dubblaren **preferens till öppningsfärgen = visar
  den andra högfärgen** (Pavlicek); öppnaren bjuder den med fyra, annars
  passar hen (preferensen är ej krav). *1♦–(2♣)–X–P–2♥–P–3♦–P–3♠.* Övriga svar
  som på en upplysningsdubbling.
  **Bjuder fjärde hand vidare över dubblingen (felrapport #88, ägarens struktur
  2026-09-28), t.ex. 1♦–(2♣)–X–(3♣)–?, svarar öppnaren ÄNDÅ** — dubblingen ber
  om ett svar och att tiga kan bli dyrt ("nästan som att passa på en högfärgs-
  fråga eller överföring"). I ordning: **(1) objuden 4-korts högfärg → bjud den**
  billigast (kan vara minimum, ej krav); **(2) annars egen 5+ öppningsfärg →
  rebjud den**; **(3) annars X — "visa din hand"** (krav 1 rond). Gäller på
  3-läget och lägre; över deras 4-läge dömer de vanliga utgångsreglerna.
  **Sex kort i en öppnad lågfärg bjuds om även på 4-läget** (felrapport #120):
  *1♦–(1♥)–X–(3♥)–? med ♠— ♥Q76 ♦AJT876 ♣A963 → **4♦**, inte X* — med bara fem
  ruter är det fortfarande X.
  **Fyra-fyra i båda objudna högfärgerna → X = "välj högfärg"** (ägarbeslut
  2026-12-22, felrapport #185): att bjuda den ena riskerar en 4-3 när partnern
  har den andra. Dubblingen har alltså två betydelser, och dubblaren svarar
  likadant på båda: **en fyrkorts högfärg före sang och andra färger** (den
  längre; lika → den billigare), även när motståndarna redubblar. Med fyra
  kort eller fler i öppningsfärgen höjs den först (#88). Öppnaren passar svaret med tre
  kort eller fler (fyra stöd och 15+ hp → utgång) och går tillbaka till
  öppningsfärgen med högst två. *1♦–(2♣)–X–(3♣)–? med ♠AJ75 ♥Q865 ♦A765 ♣9: X;
  partnern med ♠Q843 ♥J93 bjuder 3♠.*
  **Dubblaren visar sin hand på X:et** (öppnaren kan vara minimum — aldrig
  utgångsblås): 4+ stöd i öppningsfärgen → billigaste höjningen (högfärg: 4M
  från 13 stödpoäng, renons/singel räknas); annars egen 5+ objuden färg
  (högfärg även på 4-läget om de tryckt upp den); annars sang med stopp i
  **båda** deras färger; annars 4-korts objuden färg; annars pass (straff).
  *Bricka 7: Väst ♠T ♥AK96 ♦AT742 ♣953 passade 3♣ — nu 3♥, och Öst (♠A865
  ♥T754 ♦KQ985 ♣—) höjer till 4♥.*
  **Öppnarens sang-svar (fel färg-spåret fix 4):** sang på **1-läget** (1NT) går
  bra på minimum med stopp, men på **2-läget+** kräver sangen **extra (~15+)** —
  en minimiöppnare visar hellre (utan nivåhöjning, i ordning) en **annan objuden
  4+ färg**, sedan sitt **5-korts återbud** (t.ex. 1♦–(2♣)–X–P–**2♦**), och tar
  sang-med-stopp först som sista utväg. En **balanserad 18–19 med stopp HOPPAR**
  ett steg i sang (t.ex. 1♦–(2♣)–X–P–**3NT**, felrapport #69) — annars bjuds
  samma 2NT som med 15 och styrkan kan aldrig visas, så en säker utgång missas;
  en obalanserad 18 (5-korts sidofärg) stannar på 2NT och beskriver formen.
  **Egen 6-korts högfärg rebjuds FÖRE sang (provspels-fynd frö 20260797):** har
  öppnaren en **6-korts högfärg** (och inte 4-korts stöd i den högfärg X:et lovar)
  visas den — billigast med minimum, **hoppande med 16+** — före ett sang-bud. En
  högfärgsutgång slår sang, så en känd 6-korts högfärg får inte gömmas i NT (1♥–
  (2♦)–X–P med ♠7 ♥AJT865 ♦KQ ♣AQJ9, 17 hp → **3♥**, inte 2NT). En 6-korts
  *lågfärg* rebjuds däremot efter sang (3NT slår 5m). **Höjningsregeln för dubblaren:** ett
  billigt tvingat ombud i en icke-1M-färg lovar bara 5 kort → ingen
  dubbelton-höjning alls; visade ombudet 6+ (fick gå upp en nivå) eller lovade
  1♥/1♠-öppningen redan 5+ får dubbelton höjas — men bara med
  **utgångsvärden** (13+ stödpoäng). En enkel/inbjudande höjning på dubbelton
  pressar bara upp partnerns minimum.
  **Dubblarens svaga preferens (pliktsvepet K2, 2026-09-02):** landar öppnarens
  tvingade svar i en färg dubblaren stöder **sämre än öppningsfärgen** ger
  dubblaren preferens även med bara **6–9 hp** — samma kriterier som advancerns
  preferens (§7.1): kostar den ingen nivå räcker lika lång eller längre
  öppningsfärg (minst 3 kort), kostar den en nivå krävs 2+ korts skillnad,
  aldrig förbi utgång. *1♦–(1♠)–X–P–2♣–P–**2♦** med ♦K752 ♣73 (förr pass).*
  **Dubblarens invit-fortsättning (fel färg-spåret fix 5b):** öppnarens svar är
  *tvingat* och kan vara ett nödrebud — men dubblaren i **invitzonen (~9–12 hp)**
  passar det inte längre. I ordning: **invit-preferens** med 3-korts stöd för
  partnerns *öppnade* färg (från 11 hp ett steg upp, t.ex. 3♥), **egen 5+ färg
  billigast** (en 6-korts räcker redan från 9 hp), eller **2NT** med jämn hand
  och stopp i deras färg. Har dubblaren i stället **fit för den svarade färgen**
  höjer hen som vanligt (höjningsreglerna ovan går före). **X + egen färg är
  EJ krav** (det är svagare än att bjuda färgen direkt) — öppnaren får passa
  på minimum och höjer/accepterar bara med extra. Under 9 hp: pass som förr.
  **Dubblarens utgång (motorbytet etapp 4 familj 3, 2026-09-08):** med
  **13+** och fit för svaret höjer dubblaren till utgång (höjningsreglerna);
  utan fit bjuder hen **3NT** när partnern svarade **sang** (minimum med stopp)
  eller när hen själv är **jämn med stopp** i deras färg. Mot partnerns
  sangsvar är **2NT = 10–12** (inbjudan, ej krav). *1♦–(1♠)–X–P–1NT–P–**3NT**
  med ♠54 ♥AJ54 ♦AJ6 ♣KJ98 (förr bjöd motorn 2♣ på fyra kort).* Ojämna 13+-
  händer utan stopp **cue-bjuder deras färg = utgångskrav** (motorbytet etapp
  4 familj 4, 2026-09-08): partnern bjuder 3NT med stopp, annars färg. *1♦–
  (1♠)–X–P–2♣–P med ♠63 ♥AQJ85 ♦KQ84 ♣A7 → **2♠**.* **Samma sak med fit i
  partnerns lågfärg (felrapport #100, 2026-10-06):** 3NT lovar alltid stopp i
  deras färg — utan stopp frågar dubblaren med cuen (en gång), partnern bjuder
  3NT med stopp och rebjuder annars sin färg (aldrig sang utan stopp), sedan
  5m. *1♣–(1♦)–X–P–2♣–P med ♠QJ72 ♥QJT5 ♦64 ♣AJT → **2♦**, inte 3NT; partnern
  ♦K-singel → 3♣ → 5♣.* **Cuet är krav även när motståndarna dubblar det
  (felrapport #107, 2026-10-31):** svaret är detsamma som odubblat — *1♣–(2♠)–
  X–(P)–3♣–(P)–3♠–(X) med ♠876 ♥T86 ♦AT5 ♣AKQT → **4♣**, inte pass (förr
  passade öppnaren och sålde 3♠X)*; samma sak när öppnarens cue dubblas —
  dubblaren visar sin högfärg ändå.
  **Styrkan för frågan mot öppnarens MINIMUM-återbud (ägarbeslut 2026-10-31):**
  det billiga svaret visade 12–14, så räkningen är känd. Stoppfrågan (och 3NT
  direkt med stopp) ställs på **rena hp** — 3NT är målet, form hjälper inte och
  ett tvingat återbud lovar ingen känd fit — **ozon 13+, zon 14+**. **5m kräver
  16+ hp** (29 ihop). Nekar partnern stopp (rebjuder färgen) **passar
  frågeställaren 4m** — "tävla så lågt som möjligt". Utan utgångsförsök: på
  3-läget **pass** (ingen inbjudan — 3♣ + två steg vore 5♣), på 2-läget 4m-
  inbjudan bara med 15+ stödpoäng, 11–14 → enkel höjning 3m (tävlande). *1♣–
  (2♠)–X–(P)–3♣–(P) med ♠K ♥KQJ9 ♦K942 ♣8752 (12 hp, zon) → **pass** (förr 3♠ på
  15 stödpoäng, sedan 5♣); 13 hp frågar i ozon men passar i zon; 14 hp frågar,
  passar 4♣ när partnern nekar; 16 hp → 5♣. #100-given (11 hp, zon) → **3♣**,
  inte cue.*
  **Dubblarens svar på öppnarens invit-hopp (byggd 2026-09-13, bevaka
  2026-09-12):** öppnarens **hopp** i färg (egen 6-korts färg rebjuden, eller
  4-korts stöd i dubblarens visade högfärg) visar **16–18 och inbjuder**;
  dubblaren accepterar med **8+ TP** (stödpoäng med 3+ stöd, annars startpoäng —
  TP lyfter aldrig ner) → 4M, annars pass. **Accepten kräver fit** (stödsvepet
  2026-10-08): **två kort** mot öppnarens egna 6-korts färg (8 trumf), **fyra**
  i "min visade högfärg" (hoppet antog att dubblingen lovade fyra) — utan fit
  pass, oavsett poäng (förr 4♠ på renons: 1♠–(2♦)–X–P–3♠–P med ♠– ♥8632 ♦K85
  ♣A97543). Lågfärgshopp: 3NT med stopp i deras
  färg (8+), 5m med 4+ stöd (10+), annars pass. Acceptgränsen 8 är Claudes
  bokförslag — ägaren justerar vid behov. *1♥–(2♦)–X–P–3♥–P–**4♥** med ♠AK43
  ♥94 ♦94 ♣85432 (förr pass i 3♥ med kall utgång).*
- **Responsiv dubbling:** när de bjudit *och höjt* en färg (t.ex.
  (1♥)–X–(2♥)–X) = vår dubbling är upplysning, oftast de två objudna färgerna.
  Gäller efter **svararens** höjning till 2-läget (inte öppnarens rebud av sin
  färg), från 7 hp med 3+ kort i två objudna färger och ingen egen 5-korts
  färg; den går **före** det fria svaret i §7.3 (samma ordning som förr gällde
  i bottarnas egna auktioner — sedan 2026-09-08 även vid bordet).
  **Responsiv-dubblarens fortsättning (byggd 2026-09-13):** partnerns färgval
  efter min responsiva dubbling är **tvingat** och lovar inget utöver
  upplysningsdubblingen (12–15) — jag räknar mot 12: i högfärg **13+ stödpoäng →
  utgång**, 10–12 → höjning (inbjudan); i lågfärg bara 13+ → en nivå; annars
  **pass** (förr hoppade motorn "inbjudande" till 5♣ på 10 hp, frö 20271014).
  **Höjning och utgång kräver 4+ stöd** (ägarbeslut 2026-10-08, stödsvepet):
  partnerns val lovar fyra kort — med tre passar jag (förr 3♠ på ♠Q93).
- **Stöddubbling:** efter 1m–(P)–1M–(inkliv) visar öppnarens **dubbling exakt
  3-korts stöd** i partnerns högfärg (direkt höjning = 4 stöd). Ger exakt
  längdinfo i konkurrens.
  **Gäller även när BÅDA motståndarna bjudit** (ägarbeslut 2026-11-15,
  felrapport #126 — "alltid stöddubbling"): 1♣–(1♦)–1♠–(2♦)–**X** = exakt tre
  spader, oavsett om det fria 1M-budet lovade fyra eller fem kort. Direkt
  höjning lovar fyra. Svaren är desamma som nedan — dubblingen passas aldrig
  bort. *Förr passade öppnaren med tre stöd när 1M lovade 4+, och höjde till 2M
  på tre när det fria budet lovade 5+; dubblade en människa passade partnern
  utan regel.*
  **Svararens svar (etapp 6 i mätspåret, 2026-07-27):** dubblingen är en
  upplysning och får **aldrig passas bort** — pass är tillåtet bara som
  **medvetet straffpass** (högst 12 hp och straffdubblingskraven i deras färg:
  2+ säkra trumfstick). Annars bjuder svararen naturligt efter styrka:
  - **Utgångsvärden (13+, stödpoäng med 5+ trumf):** **4M** med femkorts
    högfärg (5-3-fiten är känd); **3NT** med stopp i deras färg och minst
    dubbelton i öppnarens färg; annars **4M på 4-3-fiten** (kort sidofärg ger
    stölder på den korta handen).
  - **Inbjudande (10–12):** **3M** med femkorts högfärg — men efter vår
    **lågfärgsöppning 4M direkt** med fem (så att 3M där alltid är fyra kort);
    egen **6+ sidofärg** billigast (naturligt); **invithöjning 3 i öppnarens
    färg** med stöd (4+ kort, eller 3 med honnör) — efter lågfärgsöppningen bara
    när **lågfärgen är längre än högfärgen**; **2NT** med stopp i deras färg;
    annars (lågfärgsöppning) **3M på 4-3-fiten**.
  - **Minimum:** **2M** med femkorts högfärg, annars **billig preferens** till
    öppnarens färg (efter lågfärgsöppning bara när lågfärgen är längre), sista
    utväg 2M på 4-3-fiten.
  **Högfärgen före lågfärgen (ägarbeslut 2026-10-11):** öppnarens 1♣/1♦ lovar
  bara tre kort, så lågfärgen väljs bara när den är **känd längre** — vid 3-4 i
  båda är högfärgens 4-3 bättre. *1♣–(P)–1♥–(1♠)–X–(P)–**3♥** med ♠6 ♥K642
  ♦KJ963 ♣A74 (förr 3♣ på tre klöver).*
  **Öppnarens fortsättning:** svararens 2-lägessvar och preferenser är minimum
  och får passas; **2NT/3M/invithöjning accepteras med 15+** (Bergenpoäng när
  fit finns — jämn hand med stopp väljer 3NT framför 5m). Efter vår
  **lågfärgsöppning** är svararens **3M bara fyra kort** — 4-3 är ingen känd fit,
  så med 15+ och **stopp i deras färg bjuds 3NT**, utan stopp 4M (ägarbeslut
  2026-10-11: "vetskapen om fitten finns ej, då spelar vi NT"). Svararens **nya färg
  är ett fritt bud i konkurrens = rondkrav** (§5.5) och passas aldrig: med
  3-korts stöd (färgen lovar 6+) höjs den — till utgång med 15+ — och utan stöd
  bjuds sang med stopp, egen 6+ färg eller preferens till svararens högfärg.
  Svararens **utgångsbud står alltid**.

**Stöddubblaren när partnern visar en andra färg (felrapport #147, 2026-12-16).**
Bjuder motståndarna vidare och partnern visar en ny färg efter din stöddubbling
(*1♣–1♠–(2♦)–X–(3♦)–3♥*) ber partnern dig välja: **fyra kort i den nya färgen →
höj den, annars preferens tillbaka till den första färgen på lägsta nivå** (3♠).
Du rebjuder inte din öppningsfärg. *♠752 ♥K4 ♦AJ4 ♣AT872 → **3♠** (förr 4♣).*

**Negativ-dubblaren när partnerns svar dubblas (felrapport #146, 2026-12-16).**
Väljer öppnaren den högfärg du inte har (högst två kort) ger du preferens tillbaka
till öppningsfärgen — och det gäller **även när motståndarna dubblar** svaret.
*1♦–(2♣)–X–P–2♠–(X) med ♠84 ♥QT986 ♦A74 ♣QJ7 → **3♦** (förr pass i 2♠ dubblat).*

### 7.5 Vårt 1NT störs — systems on + stulet bud (ägarens struktur 2026-09-18)
När partnern öppnat 1NT (15–17) och **högerhand kliver in** — med dubbling eller ett
bud på 2-läget, **naturligt eller konstgjort spelar ingen roll** — gäller EN
struktur: **systemet står kvar** (systems on), och har motståndaren bjudit just det
bud du ville bjuda betyder **dubbling "det budet"** (*stulet bud*).

| Deras bud | Svararens verktyg |
|---|---|
| **X** | Hela systemet som ostört: Stayman, överföringar, 2♠ (Minor Suit Stayman), 3-läget, Texas, 4NT. **XX = värden 8+**, jämn hand — vi äger given. |
| **2♣** | **X = Stayman** (stulet bud). 2♦/2♥ = överföringar, 2♠ = MSS, Texas m.m. som ostört. |
| **2♦** | **X = överföring till hjärter** (stulet bud, även svag hand). 2♥ = överföring till spader, 2♠ = MSS. Stayman är tappad: en hand med fyrkorts högfärg går **jämna vägen** (nedan). |
| **2♥ / 2♠** | **Lebensohl** (se nedan): **2NT = relä till 3♣**, direkt färg på 3-läget = utgångskrav, **X = upplysning 8+**, 2♠ över 2♥ = slutbud. |
| **3-läget och högre** | X = straff/värden. |

**Gäller över alla 2-lägesinkliv:**
- **Texas** (4♦ = hjärter, 4♥ = spader; 6+ kort, utgångsvärden utan slamintresse)
  står alltid kvar. *Felrapport #77: ♠Q87 ♥KQT985 ♦Q2 ♣JT över 1NT–(2♣) → **4♦**,
  öppnaren 4♥.*
- **Jämna vägen (över 2♣/2♦)** — jämn hand med värden och inget systembud: med **trolig stopp**
  i deras färg **2NT (8–9) / 3NT (10+)**; **utan stopp pass först**, och **straff-X
  i andra ronden** om budgivningen kommer tillbaka — kräver **8+ hp och minst tre
  kort i färgen de spelar**.
- Bud som ligger ÖVER deras bud behåller sin ostörda betydelse.

**Öppnaren:**
- Efter ett **stulet bud** svarar öppnaren exakt som ostört (2♦/2♥/2♠ på Stayman,
  fullföljer överföringen).
- **Systems on gäller hela vägen** — även öppnarens *tredje* bud är exakt som
  ostört. Efter överföring + **2NT-inbjudan** (fem kort, 8–9): minimum utan
  3-korts stöd **passar**, minimum med stöd rättar till **3M**, maximum bjuder
  **3NT** utan stöd / **4M** med stöd. Efter överföring + **3NT** (utgångsval):
  **4M med 3+ stöd**, annars pass. Efter Stayman (även X = stulet bud) +
  inbjudan: pass / utgång efter styrka. *Tävlingsbricka 9, 2026-09-20:
  1NT–(2♣)–2♥–2♠–2NT med ♠AT ♥AK98 ♦QT86 ♣Q95 (15 hp, två spader) → **pass**.*
- **Återöppning** (1NT – 2x – pass – pass): öppnaren **passar**, utom med en
  **femkorts högfärg som går att bjuda på 2-läget**.
- **Svaret på öppnarens återöppningsdubbling** (1NT – 2x – pass – pass – **X** –
  pass; felrapport #92, ägarens regel 2026-09-29): dubblingen är **upplysande**.
  Svararen bjuder sin **längsta färg utanför deras**, billigast (lika långa:
  högfärgen före lågfärgen) — och sitter bara kvar med **längd och honnörer i
  deras färg** (fyra kort med 4+ hp i färgen, eller fem kort med 3+ =
  straffpass, samma mått som §5.9). Datorns egen öppnare återöppnar inte med
  dubbling; regeln gäller när du själv gör det. *Bricka 10, 2026-09-29:
  1NT–(2♦)–P–(P)–X–(P) med ♠84 ♥J95 ♦K5 ♣J98542 → **3♣** (förr pass, 2♦X gick
  hem).*

**Lebensohl över deras 2♥/2♠** (ägarbeslut 2026-12-16, felrapport #152). Över en
högfärg finns inget utrymme för både slutbud, inbjudan och krav på 2-läget.
Lösningen är att **2NT inte är naturligt**: det ber öppnaren bjuda **3♣**, och
svararen visar sedan sin hand. Samma bud betyder alltså olika saker **direkt** och
**via 2NT**:

| Svararens hand | Bud |
|---|---|
| **Svag (0–7) med lång färg** | **2♠ över deras 2♥** = slutbud. Annars **2NT → 3♣ →** pass (klöver) eller en färg **under deras** = slutbud. Sex kort, eller fem kort med 5–7 hp. |
| **Inbjudan (8–9) med 5+ spader över 2♥** | **2NT → 3♣ → 3♠** — färgen låg över deras, så den kunde bjudits som slutbud på 2-läget; via 2NT är den inbjudan. |
| **8–9 i övrigt** | **X = upplysningsdubbling** (8+). Med fyra kort i deras färg passar svararen i stället. |
| **Utgångskrav (10+) med färg** | **Direkt på 3-läget** = utgångskrav: femkorts högfärg, eller sexkorts lågfärg (fem kort i en ojämn hand). |
| **10+ med fyra kort i den andra högfärgen** | **Överbudet (3 i deras färg) = Stayman.** Direkt = **utan** stopp, via 2NT = **med** stopp. |
| **10+ i övrigt** | **3NT.** Direkt = **utan** stopp i deras färg, via 2NT = **med** stopp. |

Minnesregeln är **"långsamt visar"**: tar svararen omvägen över 2NT har han stopp i
deras färg; bjuder han 3NT eller överbudet direkt har han det inte.

**Öppnaren:**
- **På 2NT: alltid 3♣** — oavsett hand. Sedan **passar** öppnaren ett slutbud även
  med maximum. På inbjudan 3♠: **4♠ med 17 och tre spader** (eller 16 med fyra),
  3NT med 17, två spader och stopp, annars pass.
- **På X (upplysning):** öppnaren **får straffpassa** med **fyra kort i deras färg,
  eller tre kort med två honnörer**. Annars: **fyra kort i den andra högfärgen**
  bjuds billigast (2♠ resp. 3♥); utan dem **2NT (minimum) / 3NT (17)** med stopp;
  utan stopp **längsta lågfärgen på 3-läget**. Svararen placerar: med fyra kort i
  högfärgen bjuder 9 hp in (3♠) eller går till utgång (över 3♥), annars pass.
- **På direkt färg (utgångskrav):** högfärg med **tre stöd → 4M**, annars **3NT**.
  Lågfärg: **3NT med stopp**, annars höjning med tre stöd.
- **På överbudet (Stayman):** fyra kort i den andra högfärgen → **3♠ / 4♥**.
  Annars 3NT — men efter det **direkta** överbudet bara med eget stopp; saknar
  båda stopp flyr öppnaren till sin längsta lågfärg på 4-läget.
- **På direkt 3NT (utan stopp):** pass med eget stopp, annars **4 i längsta
  lågfärgen**.

*Felrapport #152: 1NT–(2♠) med ♠53 ♥T97654 ♦T53 ♣AJ (5 hp) → **2NT**, öppnaren 3♣,
**3♥** = slutbud som öppnaren passar (förr pass direkt, och 2♠ fick spela).*

Det som **försvann** över 2♥/2♠: värde-X:et med fyrkorts högfärg, överföringarna
på 3-läget, den naturliga 2NT-inbjudan (handen dubblar nu) och 2♠ över 2♥ som
Minor Suit Stayman. **Texas på 4-läget står kvar.** Över X, 2♣ och 2♦ ändras
ingenting — där gäller systems on och stulet bud.

**Fjärde hand kliver in efter överföringen** (ägarens regler 2026-09-20) —
1NT–(pass/X/2x)–överföring–(**färgbud**), lika om 1NT självt var ostört:
- **Öppnaren med 3–4 korts stöd** i den överförda färgen låter **poängen styra**,
  räknade **med fördelning** och med **oskyddade honnörer i deras färg
  borträknade** (en dam utan ess/kung bredvid sig −2, en knekt utan högre honnör
  −1 — budgivningen har visat att de sitter illa): **under 16 → tävlar** med lägsta
  bud i färgen (3M), **16+ → utgång (4M)**. Har deras bud redan tagit 3-läget
  passar minimihanden. 3M är **ingen inbjudan** — det är plikten att tävla med fit.
- **Öppnaren utan stöd** (högst två kort) **passar**; straffdubblingen med säkra
  trumfstick i deras färg finns kvar.
- **Svararen:** var överföringen **till spel** (målet var 2M) är svararen **tyst**.
  Med **8+ hp eller 10+ med fördelning** tar svararen oss **till utgång** — 4M över
  partnerns tävlingsbud. Har partnern **passat** (högst två kort): **4M med
  sexkorts färg, 3NT med fem kort**.
- **Öppnarens X är straff** — säkra trumfstick i deras färg, ingen konstgjord
  betydelse.
- **Dubblar fjärde hand själva överföringsbudet: systems on** — öppnaren
  fullföljer som vanligt.
- *Tävlingsbricka 5, 2026-09-20: 1NT–(2♣)–2♥–(3♣) med ♠AKT9 ♥K8 ♦KJ87 ♣Q63 →
  18 med fördelning − 2 för ♣Q = 16 → **4♠** (förr pass, 3♣ fick spela).*

> Ersatte 2026-09-18 både Lebensohl-kärnan (2NT-relä, direkt 3-läge = krav) och
> värde-X:et mot DONT. **2026-12-16 kom Lebensohl tillbaka över 2♥/2♠** (felrapport
> #152), där systems on inte räckte. Avgränsning: strukturen gäller inkliv i **direkt sits**;
> blandar sig även fjärde hand i efter svararens bud tar de allmänna
> konkurrensreglerna över.

### 7.6 Mot motståndarnas 1NT — DONT
DONT (Disturb Opponents' NoTrump): visa alla en- och tvåfärgshänder på 2-läget
och kunna stanna lågt. **Undantag (§7.5):** en **stark enfärgshand** (6+ kort,
11–15 hp) klivar in **naturligt** i stället för via DONT-X. DONT hanterar alltså
tvåfärgshänder och svagare enfärgshänder; den starka enfärgshanden bjuder sin färg.

| Bud | Betydelse |
|---|---|
| X | enfärgshand (oftast 6+); relä till 2♣ |
| 2♣ | ♣ + en högre färg (5-4+) |
| 2♦ | ♦ + en högre färg (5-4+) |
| 2♥ | ♥ + ♠ (5-4+) |
| 2♠ | enbart ♠ (6+), svagare än X följt av 2♠ |

**Advancer:** efter X bjuds 2♣ som pass-eller-rätta; efter ett tvåfärgsbud passar
man med stöd, annars frågar/rättar nästa steg — efter **2♥ (♥+♠)** väljs
alltid **den längsta högfärgen**: fler spader än hjärter → **2♠** (till spel),
lika många eller fler hjärter → pass (ägarbeslut 2026-12-08, felrapport #142:
♠T963 ♥AK3 → 2♠; ersätter gränsen från #83). **Tänkande lagret bjuder aldrig DONT**
(eller annan konvention) självt — hade handen passat konventionen hade tabellen
redan bjudit den (felrapport #83: 2♥ på ♠4 ♥QJ9764 bjöds som "naturlig
 sexkortsfärg"). Lätta, formstarka händer tillåtna
– ännu lättare i återbudsläge (balansering).

**DONT-dubblarens egen fortsättning när reläet uteblev (byggd 2026-09-13):**
bjuder motståndaren en färg över vårt X så att partnern inte kan relä:a 2♣ (och
partnern passar), visar dubblaren sin enfärg själv — på **2-läget alltid** (det är
vad X:et lovade), på **3-läget bara med substans** (12+ hp eller 7+ kort).
*1NT–(X)–2♦–P–3♣–**3♠** med ♠KQT763 ♥K9 ♦AQ ♣KJ2 (förr pass).* Öppnaren på
andra sidan **passar** partnerns naturliga flykt över vår dubbling (den är till
spel) — förr "tvingade" ett felläst rondkrav fram 3♣/3♠ ur catch-allen.

**X av deras konstgjorda svar på sang** (1NT–P–2♣/2♦/2♥/2♠–**X**, även 2NT-svaren,
Texas och efter deras sanginkliv) visar **längd och honnörer i den dubblade färgen**.
Ingen upplysningsdubbling, ej krav. Detsamma gäller X av svaret 2♦ på Stayman. X av
den fullföljda överföringen (1NT–P–2♥–P–2♠–**X**) är upplysning: kort i spader.

**DONT-bjudaren efter partnerns val (felrapport #145, 2026-12-16).** Partnerns
2♠ på ditt 2♥ (hjärter + spader) är ett **val mellan dina två färger och lovar
inga poäng — du passar.** Detsamma gäller när partnerns relä träffar din högre
färg (2♣ = klöver + ruter, partnern 2♦): pass, inte 3♦. *♠AQ94 ♥Q9872 ♦43 ♣J5
efter (1NT)–2♥–2♠ → **pass** (förr 4♠).*

### 7.7 Mot konventionella och svaga öppningar
**Advancern över partnerns 3-lägesinkliv (ej hopp) över deras svaga tvåa**
(ägarbeslut 2026-09-25, sunt förnuft-svepet frö 20290669: Väst 2♠, Nord 3♣,
Öst pass, Syd ♠Q98 ♥AJT853 ♦AJ72 ♣– passade): **ny färg = naturlig 5+ (6+ på
4-läget), 12+ hp, tydligt avslag från partnerns färg** (högst 2 kort), krav en
rond. **Inklivaren svarar:** stopp i deras färg → **3NT**; 3+ stöd i advancerns
färg → **utgång** där; annars rebud av egen 6+ färg, sist pass. **Partnerns
balanserande 2NT** (12–15) besvaras med **systems on** (ägarbeslut 2026-12-21,
se nedan): överföringar, 3♣ Puppet och 3NT från 11 hp, annars pass. Efter partnerns **svaga hoppinkliv** och deras höjning (1♦–2♠–3♦) passar
advancern utan 15+ (ägarbeslut samma dag).

> **Takeout-dubblingen** mot deras svaga tvåor och spärrar beskrivs i sin helhet i
> §7.3 (Takeout Double) – här listas bara de övriga verktygen.
- **Mot stark 1♣ (Mathe):** X = **båda högfärgerna**, 1NT = **båda minorerna**,
  färgbud naturliga.
- **Mot svaga tvåor:** efter partnerns takeout svarar advancern nivåmedvetet
  (§7.3) — Lebensohl i det läget är en planerad förfining, ännu ej byggd; 2NT-inkliv
  = 15–18 balanserad med stopp; cue-bud = stark/Michaels-aktig (5-5 i två
  sidofärger, 15+, krav). **Advancerns svar på cuet (fel färg-spåret fix 4):**
  preferens till längsta sidofärgen, men **lika långa färger avgörs av
  billigaste nivån** — med 3-3 väljs färgen som kan bjudas en nivå lägre (t.ex.
  3♥ före 4♣ efter (2♦)–3♦), aldrig en onödig nivåhöjning på hackor.
- **Systems on efter det direkta 2NT-inklivet (15–18, live-prov 2026-09-11):**
  över partnerns naturliga 2NT-inkliv svarar man som över en 2NT-öppning, men med
  lite mer (inklivet är 15–18, inte 20–21): **3♣ = Puppet Stayman** (9+ och
  minst en 3-korts högfärg; svar och fortsättning som i §4.3b, trösklarna mot
  15–18 — sedan 2026-09-15), **3♦ = transfer till hjärter**, **3♥ = transfer
  till spader**, **3NT = till spel** (9+, balanserad utan 3-korts högfärg),
  pass = svag. Inklivaren fullföljer transfern med **3 i
  högfärgen**, eller **super-accept 4 i högfärgen** med maximum (17–18) och
  3-korts stöd. Efter en enkel fullföljning bjuder advancern om: **pass** (~6–8,
  stannar i 3-läget), **3NT** (~9–10, lovar stopp i deras färg → inklivaren väljer
  3 sang eller utgång i högfärgen) eller **4 i högfärgen** (lovar 6 kort och 5+ hp).
  **Även det balanserande 2NT:t (12–15) och även dubblat (felrapport #173,
  ägarbeslut 2026-12-21):** samma struktur gäller efter *(2♠)–P–P–2NT*, med
  gränserna tre hp högre: 3♣ Puppet och 3NT från **11 hp**, sexkortsfärg till
  utgång från **8 hp** (direkt 5 hp). Överföringen bjuds med femkorts högfärg
  **oavsett styrka**. Inklivaren fullföljer då alltid enkelt — ingen
  super-accept i balansering. **Dubblar de 2NT** (direkt eller i balansering)
  gäller bara överföringarna, som **flykt**: femkorts högfärg → överföring,
  annars pass (med värden står 2NT dubblat); ingen super-accept.
  *♠93 ♥KJT732 ♦Q98 ♣94 efter (2♠)–P–P–2NT–(X): 3♦, partnern 3♥, pass.*
  **Dubblas överföringen (ägarbeslut 2026-12-21, felrapport #173):**
  sangbjudaren **fullföljer alltid**, även dubblad och med bara två kort — den
  som bjudit sang lyder partnern ända till slutkontraktet. Pass hade betytt
  "jag spelar hellre det dubblade budet". Ingen super-accept. Bjuder de sedan
  något över den fullföljda färgen passar advancern utan utgångsvärden
  (sexkortsfärg + poängen ovan → 4M): överföringen har redan visat handen.
- **Vår svaga tvåa, deras balanserande 2NT och överföring (ägarbeslut
  2026-12-21, felrapport #173):** efter *2♠–(P)–P–(2NT)–P–(3♦)* sitter
  öppnarens partner bakom överföringen. **Dubbling = värden, 12+ hp** — av det
  konstgjorda budet, säger inget om färgen. Öppnaren är då **skyldig att bjuda
  om sin färg på 3-läget** (lovar varken extra längd eller styrka — "vi har
  bara tävlat hit"), och dubblaren passar: värdena räckte inte till utgång.
  Ryms inte öppnarens färg på 3-läget finns ingen skyldighet. Utan dubblingen
  är spärröppnaren tyst (§3).
  *♠52 ♥A84 ♦KJT7 ♣AJ72 efter 2♠–(P)–P–(2NT)–P–(3♦): X. Sedan (3♥)–3♠–pass runt.*
- **Balansering mot svaga tvåor (fel färg-spåret fix 5a):** passas den svaga
  tvåan runt till utpassningsläget (t.ex. 2♥–P–P–?) gäller **"låna en kung"**
  (§7.1) även här — förr fanns bara takeout-X:et där och 2♥–P–P–P såldes:
  | Aktion | Direkt sits | Balansering |
  |---|---|---|
  | Naturligt inkliv (5+ färg) som ryms på **2-läget** | 10 hp | **7 hp** |
  | Naturligt inkliv som kräver **3-läget** | 10 hp | 10 hp |
  | Upplysnings-X | 12/13 hp, max 2 kort i deras färg | **10 hp, max 3 kort** (offshape ok) |
  | 2NT (jämn med stopp) | 15–18 | **12–15** |
  **Advancer-rabatten:** den som svarar på ett *balansinkliv* över deras svaga
  tvåa vet att kungen redan är lånad → höjningar räknar **stödpoäng −3** och
  kapas vid **3-läget** utan äkta utgångsvärden efter rabatten (annars värderas
  samma kung två gånger och 2♠-balanseringen blåses till 4♠ bet). *Sedan F3
  (2026-08-07) är rabatten GENERELL — den gäller alla balanserade öppningar,
  även 1-läget, och även svaret på partnerns balanserings-X. Hela regeln: §7.1.*
- **Taket — starka händer mot svaga tvåor (etapp 6 i mätspåret, 2026-07-27):**
  fönstren ovan hade inget utlopp uppåt — en balanserad 21-poängare *passade ut*
  2♦. Nu gäller: **3NT = till spel** med stopp i deras färg och antingen
  **balanserad över 2NT-fönstret** (19+ direkt / **16+ i balansering**, lånad
  kung) eller en **stark 6+ lågfärg** (minst två av E-K-D = spelkälla) från
  **15 hp**. Kan handen i stället dubbla (kort i deras färg) väljs **X:et före
  3NT** även med 19+ — dubblingen är flexiblare och den starka handen beskriver
  sig på nästa varv. Och en hand med **17+** som inte ryms i något fönster
  **säljer aldrig given**: den dubblar (upplysning) hellre än passar.
- **Mot Multi 2♦** (svag tvåa i okänd högfärg): 2NT = 15–18 balanserad; 2♥/2♠ =
  naturligt inkliv. (Takeout-dubblingen: §7.3.)
- **Mot spärrar (3-läget+):** 3NT = till spel (stopp + stick, balanserad 16+);
  färgbud naturliga (**13–16** — starkare händer dubblar först och visar färgen
  sedan); en hand med **17+** som inte ryms i något fönster **säljer aldrig
  given** — den dubblar (upplysning), precis som mot svaga tvåor.
  (Takeout-dubblingen, 14+: §7.3.)
- **Mot deras höjda spärr (etapp 6 hål 4, 2026-07-28):** spärrfönstren gäller
  även när motståndarna hunnit bjuda **öppning + spärrhöjning i samma färg till
  3-läget** — `2♠–P–3♠–?` eller `1♣–P–3♣–?`. Förr fanns här ingen väg in alls
  (en 21-poängare passade ut `2♦–P–3♦`); nu väcker försvaret både **direkt
  över höjningen** och **i balansering** när höjningen passas ut. Två saker
  skiljer mot en ren spärröppning:
  - **3NT till spel kräver mer** — de har visat öppning + fit, så golvet är
    **19 direkt / 16 i balansering** (samma som mot en svag tvåa). Under det
    är X:et bättre: 16 balanserad med Kx-håll dubblar i stället för att stå
    i ett tunt 3NT.
  - **Balanseringen lånar en kung på X och färg:** X från **11 hp** (max 3
    kort i deras färg, offshape ok), naturligt inkliv från **10**. Lånet
    gäller **bara 3-läget** — mot deras 4-lägesöppningar står de fulla golven
    kvar (en lånad kung på 4-läget köpte bara dyra uppoffringar).
  Tvingas partnern svara på dubblingen på **3-läget eller högre** väljs på lika
  färglängd den **honnörsstarkare** färgen (A832 före J982) — på 1–2-läget
  gäller som förr högfärg först.
  **Dubblingen över deras spärrhöjning i direkt läge är starkare (ägarbeslut
  2026-10-08, provspel frö 20272831):** **bra 13+ med fördelning** (13+
  startpoäng), **högst två kort** i deras färg, stöd i övriga och ingen egen
  5-kortsfärg (den kliver in naturligt). Balanseringen behåller kungalånet (11,
  tre kort ok). **Svararen hoppar direkt till 4M** med **5+ högfärg, 7+ hp och
  kontroll i deras färg** — förlorar högst ett stick: ess, kung, dam, singel
  eller renons — det är konkurrens, vi släpper inte deras 4 i färgen. Utan
  kontroll eller under 7 gäller det påtvingade 3M. *(2♦)–P–(3♦)–X–P: Syd ♠QT2
  ♥97652 ♦A8 ♣J53 (7 hp) → 4♥, förr 3♥.* Höjningar *förbi* 3-läget (t.ex. `2♠–P–4♠`)
  lämnas medvetet tysta — att väcka på 4-läget lovar mer än fönstren har.

### 7.8 När motståndarna stör vår egen öppning
Konkurrensen går åt båda håll: bjuder *vi* konstgjort/spärrartat och en
motståndare stör, svarar partnern med ett riktigt beslut i stället för att passa.

**(a) De stör vårt 1NT** (dubbling eller ett 2-lägesbud, naturligt som konstgjort):
se **§7.5 — systems on + stulet bud** (ägarens struktur 2026-09-18). Den gamla
uppdelningen (värde-X mot DONT, Lebensohl mot naturliga inkliv) är riven.

**(b) De stör vår svaga tvåa / spärr** (takeout-X eller ett inkliv). Ägarens
struktur 2026-09-25 (bricka 3: ♠AKJ5 ♥A843 ♦JT ♣QJ8 = 16 hp passade 2♦–(2♥)
och sedan deras 3♥ — "varför bjuder inte Nord?"):
- Deras **upplysningsdubbling → XX = värden/straffintresse** (10+ hp).
  **Med stöd för partnerns svaga tvåa höjs spärren i stället** (ägarbeslut
  2026-12-25, felrapport #197): tre kort eller fler och under 13 hp → **3x**.
  Partnern är svag och de har visat öppning, så poängen behöver inte visas —
  utrymmet ska bort. Redubblingen är för handen **utan stöd**, och för 13+
  med stöd (då äger vi handen). *2♦–(X) med ♠kn1093 ♥kn8 ♦A94 ♣Akn53 (11 hp):
  3♦, inte XX.* Spärren på 3-läget är oförändrad.
- Mot ett **färginkliv** med **3+ stöd och 13+ hp → cue i deras färg** = stark
  höjning (limithöjning eller bättre), **krav** (felrapport #82, 2026-09-25:
  2♦–(2♠) med ♠– ♥AQ95 ♦KQ2 ♣AQT743 bjöd förr "spärrhöjning" 3♦).
- **2NT = Ogust, systems on, krav** — samma trösklar som ostört (11+ med 3+ stöd,
  15+ utan fit), när 2NT ryms över inklivet. Öppnaren svarar i Ogust-stegen
  som ostört och svararen placerar som ostört (deras inkliv läses bort).
- **3NT = till spel, 18+ hp med stopp** i deras färg.
- **Ny färg = naturlig 5+, 12+ hp, förnekar 2-korts stöd** i vår färg (högst 1
  kort), **krav 1 rond** — öppnaren stöder/rebjuder som ostört.
- **Dubbling av deras bud på 3-läget = straff** (4+ kort i deras färg och 12+,
  eller 3 kort och 15+) — även i andra ronden efter ett pass.
- **Dubbling av deras 2-lägesinkliv = upplysning** (ägarbeslut 2026-09-25): de
  två objudna färgerna **lika långa, minst 4-4**, **förnekar vår färg helt**
  (högst 1 kort), 10+ hp; ber partnern bjuda sin **längsta** av dem (öppnaren
  svarar på lägsta nivå, ej krav). *2♦–(2♥)–X med ♠KQ84 ♥9532 ♦7 ♣AJ86;
  öppnaren med ♠T94 ♣A7 svarar 2♠.*
  **Dubblaren passar svaret, även när de dubblar det** (felrapport #181,
  2026-12-21): svaret är ej krav och kan vara på två kort, så det höjs inte.
  *2♦–(2♠)–X–P–3♣–(X): pass, inte 5♣.*
  **Högst två kort i båda partnerns färger** (ägarbeslut 2026-12-21, felrapport
  #181): öppnaren bjuder **2 sang med stopp i deras färg** (naturligt, ej krav),
  annars **sin egen färg igen** (3x, ej krav) — sex kort mot partnerns ett är
  bättre än en 4-2. Dubblaren **tar ut 2 sang med en femkortsfärg** (lika långa
  → den billigare) och passar annars; öppnaren passar uttaget.
  *2♦–(2♠)–X med ♠QJ6 ♥J5 ♦AJ9874 ♣94: 2 sang. Utan spaderstopp: 3♦.*
- **Exakt två kort i vår färg** (som annars hade dubblat): **3x = tävlande
  höjning, ej krav** — dubblingen förnekar stöd, så tvåkortsstödet visas här.
- Annars **fortsatt spärr**: höj vår färg ett steg med fit (svag tvåa kräver
  3-korts stöd, en spärr räcker med 2) – lagen om totala stick.
- Annars **pass**.

**Öppnaren svarar partnerns cue — passar aldrig** (felrapport #82: Nord passade
ut 3♠ på 2♦–(2♠)–3♠; och igen 4♠ på 2♦–P–2NT–P–3♣–(3♠)–4♠ — gäller alltså
även när Ogust hunnit före inklivet; över ett 4-lägescue är svaret 5m/4M). Högfärg: **4M** (utgång; partnern går vidare mot slam med
kontrollbud om hen vill). Lågfärg: **maximum (9–11 hp) med stopp i deras färg →
3NT**, annars **lägsta bud i egen färg (4m)** — även med maximum utan stopp
(ägarbeslut 2026-09-25: "låt partnern höja"; partnern höjer till 5m med
utgångsvärden, passar annars). *Nord ♠652 ♥K74 ♦AT9743 ♣J → **4♦**; med ♠A52
och 10 hp → **3NT**; med ♥KQ4 (10 hp) men ♠652 → **4♦**.*

**(c) Cue-höjningen av vår 1♥/1♠ — fortsättningen** (ägarens struktur 2026-09-28,
Hål D steg 2, byggd 2026-09-30; t.ex. 1♥–(2♦)–3♦, motståndarna tiger). Svararens
cue lovar limithöjning eller bättre med 3+ stöd (§7.1). Öppnarens **styrka är inte
avgörande** — hen är skyldig att ge partnern chansen att fortsätta beskriva, och
**hoppar aldrig till utgång när ett kontrollbud under utgång finns**:
- **≤12 hp → 3M** (minimum, avslag; partnern passar med limitvärden, går annars
  vidare 3NT/4M som förut).
- **14–15 hp, balanserad, stopp i deras färg → 3NT** (att föredra). Partnern
  väljer: **pass** (jämn hand, trekortsstöd), **4M** (4+ trumf eller ojämn hand)
  eller **kontrollbud** (16+, slamintresse).
- **13+ hp → kontrollbud**, det billigaste: **äkta kontroll = ess, singel, renons
  eller kung och dam tillsammans** (♠AQ5 → 3♠; ♠K85 ensam kung räknas INTE — Kxx
  är kontroll bara om man till 100 % vet var esset sitter, vilket motorn aldrig
  gör). Även deras färg kan kontrollbjudas (4♦ med ♦A6 eller singel). Finns
  ingen kontroll → **4M**.
- **Kontrollbudsronden:** svararen **cue:ar sin egen kontroll oavsett styrka**
  (♠K84 ♥Q73 ♦A6 ♣QJ965, 12 hp → 4♦ på öppnarens 3♠, inte 4♥); en överhoppad
  färg förnekar kontroll. Öppnaren visar sin nästa kontroll ovanför partnerns cue,
  annars **4M = inget mer att visa**. Svararen utan ny kontroll **stannar i 4M**.
- **4NT (1430 RKC) under slamporten:** svararen med **16+ hp** frågar 4NT när
  **alla sidofärger är kontrollerade mellan oss** (kontrollbjudna av någon av oss
  eller äkta kontroll i egen hand) — "vi klarar 5-läget, inklivaren har resten av
  poängen". Öppnaren svarar i 1430-stegen, svararen placerar (6M bara vid
  entydigt essvar, §6.10). Kontrollbud före 4NT: ♠K84 ♥KQ7 ♦A6 ♣AJ965 (17) bjuder
  4♣ på 3♠ och 4NT först efter öppnarens 4♥.

*Exempel (hp med kod): ♠K85 ♥AQ964 ♦K73 ♣84 (12) → 3♥ · ♠KQ5 ♥AJ964 ♦KT3 ♣Q4 (15)
→ 3NT · ♠AQ5 ♥KQ964 ♦872 ♣K4 (14) → 3♠ · ♠AQ85 ♥AKJ64 ♦3 ♣K84 (17) → 3♠, aldrig
4♥ · ♠KJ54 ♥AQ964 ♦73 ♣KJ (14, bara ensamma kungar) → 4♥. Hel auktion: Nord ♠AQ5
♥AJT96 ♦83 ♣K42, Syd ♠K84 ♥KQ7 ♦A6 ♣AJ965: 1♥–(2♦)–3♦–P–3♠–P–4♣–P–4♥–P–4NT–P–5♥–P–6♥.*
Lågfärgsöppningens svar på cue-höjningen är oförändrat (3NT-vägen före 5m, §5).
Bjuder eller dubblar motståndarna efter cuet tar konkurrensreglerna över (§7.1).
Kod: `cue-raise-continuations.ts` (läsaren `cue-raise-sequence.ts` delas med
betydelselagret), facit `auction-cue-hojning-fortsattning.test.ts`.

**(h) Svararens sang med stopp över deras färginkliv — graderad** (felrapport
#81, 2026-09-24: 1♥–(2♣) med ♠KQ ♥J8 ♦AT42 ♣KQ975 = 15 hp fick rådet pass; förr
bjöds bara billigaste sang på 8+ och aldrig 3NT). Jämn hand = balanserad eller
5-4-2-2, med stopp i deras färg, utan negativ dubbling/fritt bud i högfärg/fit:

| Inklivet | 1NT | 2NT | 3NT |
|---|---|---|---|
| på 1-läget | 8–10 hp | 11–12 hp (inbjudan) | 13+ hp |
| på 2-läget | — | 10–12 hp (inbjudan) | 13+ hp |

**(c) Straffdubbla deras flykt efter vår XX.** Öppnar vi 1NT, de stör med DONT och
partnern **redubblar** (XX = *vi äger handen*), så **straffdubblar** vår sida varje
flyktbud när de smiter undan till en färg – steg för steg, tills de får spela
dubblat. Gäller **bara** efter vårt 1NT + XX (där vi bevisligen äger handen), inte
efter våra svaga tvåor/spärrar.

**(e) De kliver in 1NT eller med ett tvåfärgsinkliv över vår 1♥/1♠ (pliktsvepet
K3, ägarbeslut 2026-09-02).** Förr hade svararen inget svar alls här och passade
med 4–5 trumf (`1♠–(2NT)–P` på ♠K9874 och 17 stödpoäng).

| Läge | Svararens bud | Betydelse |
|---|---|---|
| **1M–(1NT)** | **X** | **10+ hp** = straff — vi har balansen mot deras 15–18 |
| | **2M** | 3+ stöd, **6–9 hp** — konkurrenshöjning |
| | pass | annars |
| **1M–(2NT / Michaels-cue)** | **4M** | 4+ stöd och **10+ stödpoäng**, eller **3-korts stöd och 13+ stödpoäng** (felrapport #99, ägarbeslut 2026-10-06) — direkt utgång |
| | **3M** | 4+ stöd (9 trumf), svagare — **tävlande** höjning, inte spärr; eller 3-korts stöd med 10–12 |
| | pass | annars |

Motståndarna har visat 5-5, så lagen om totala stick bär 3M med nio trumf
oavsett poäng. Bara efter en högfärgsöppning; efter 1♣/1♦ gäller de gamla
reglerna. "Unusual vs unusual" (cue i deras färger som limithöjning+) spelas
inte.

**Stöd i en LÅGFÄRG kräver fyra kort — även i konkurrens (felrapport #97,
ägarbeslut 2026-10-06).** Svararens höjningar av partnerns öppningsfärg när de
stört — konkurrenshöjningen (6–9) över 1NT-inkliv och färginkliv, och höjningen
över deras X — kräver **3+ kort i en högfärg** men **4+ kort i en lågfärg**,
samma golv som ostört (1♣/1♦–2m = 4+). `1♦–(1NT)` med ♠T74 ♥K62 ♦J83 ♣A752
(8 hp) är **pass**, inte 2♦ (bricka 10, 2026-10-04); med ♦J832 höjs 2♦.

**Cuen efter vår lågfärgsöppning (ägarbeslut 2026-10-11 — ersätter undantaget
från 2026-10-06).** "I cue-situationen är det viktigare att förmedla poängen än
stödet." Cuen i deras färg är antingen **limithöjning eller bättre med 4+ stöd**
(10+), eller **12+ utan naturligt bud** — då lovar den **inget stöd** och är
**utgångskrav** (öppnaren svarar som §5.11: 3NT med stopp, annars billigaste
återgång; cue-bjudaren fortsätter till utgång). **10–11 med tre kort i
lågfärgen, utan stopp och utan annat bud → 1NT** ("11 eller mindre 1NT, 12+
cue"; bara över ett 1-lägesinkliv — 8–9 passar). Ett naturligt bud går alltid
först: fritt bud i en 5-kortsfärg, sang med stopp, negativ dubbling.
*1♦–(1♠)–**2♠** med ♠862 ♥AK5 ♦KJ7 ♣Q943 (13 hp, utgångskrav) · samma form med
10–11 hp → **1NT** · ♠JT ♥QJ9 ♦Q72 ♣AJ942 → **2♣** (fritt bud, förr cue på tre
ruter).* Kliver de in i **vår egen** lågfärg vore "cuen" en höjning — där gäller
inte 12+-cuen. Efter vår **inkliv** (5+) räcker fortfarande 3+ för cuen (§7.1).

**Döda honnörer i deras visade färg diskonteras (felrapport #61, ägarbeslut
2026-09-16).** Efter en **Michaels**-cue är den ena visade färgen känd (över 1♥ =
spader, över 1♠ = hjärter), och den ligger normalt hos motståndarna 5-korts.
Honnörer vi själva har där är döda — de sitter under inklivarens ess/kung. Innan
höjningens styrka döms drar vi därför bort honnörspoängen i den färgen: `1♥–(2♥
Michaels)` med ♠Q9832 ♥AJ74 ♦T2 ♣Q9 räknades förr till 11 stödpoäng (9 hp + två
dubbletonger) och hoppade till 4♥, men ♠Q är död → 7 arbetande hp, 9 stödpoäng →
**3♥ (tävlande), inte utgång**. Avdraget gäller bara Michaels (den kända färgen);
ovanlig 2NT (båda minorerna) räknas med full stödpoäng som förr.

**(f) De dubblar vårt svar — systems on (motorbytet etapp 4 familj 2,
2026-09-08).** Efter 1♦–(P)–1♥–(X) tar dubblingen ingen budyta: **öppnaren
ger sitt vanliga återbud** (1NT 12–14, enkel höjning, rebud, reverse …) och
svararen sitt vanliga andra bud (NMF, fjärde färg, preferens …) precis som
ostört. Förr föll öppnarens återbud här till motorns sista utväg (2NT på 12 hp,
3NT på 14, hopp till 3♠ på 13, pass med 7-korts ruter — revisorintervallets
frön 20260836, 20261592, 20261707, 20261497). En redubbling (XX = 18+) spelas
inte än (kandidat i `docs/senare.md`).

**(g) Svag rymning över partnerns 2NT-återbud i konkurrens (fältfynd
2026-09-10, ägarbeslut B; byggd 2026-09-13).** Efter t.ex. 1♣–(1♠)–P–(2♠)–2NT
(öppnaren 18–19 balanserad med stopp) får svararen som bara passat bjuda **3 i
en högfärg = 5+ kort, för svag för sang (under 8 hp), till spel** — öppnaren
passar (budet är ett avslut). Med 8+ gäller de vanliga vägarna (3NT). *Nord
♠7 ♥JT652 ♦K953 ♣T62 → **3♥** (förr pass: 2NT med ett ensamt spaderstopp
mittemot singel).*

**(d) De dubblar vår 1♥/1♠-öppning — Jordan 2NT och fortsättningen.**
Efter **1M–(X)** är svararens **2NT Jordan/Truscott**: konstgjord
**limithöjning eller bättre** (10+, 4+ trumf) — hopphöjningen direkt till 3M
blir därmed ren spärr. Källa: bridgebum (jordan_2nt.php). **Bara efter
högfärgsöppningen** (motorbytet etapp 4 familj 3, 2026-09-08): efter
**1♣/1♦–(X)** gäller (i) — **1♥/1♠ med fyrkorts högfärg, XX med 8+ utan**, annars höjning med
**4+** (lågfärgen lovar bara tre) eller pass. Förr bjöd motorn "Jordan" även över lågfärgen, och öppnaren hade
inget svar: 2NT passades ut.

**Öppnaren passar aldrig Jordan** (den visar tvåsidig styrka och väntar på
besked). Fortsättningen (2026-08-07, "bara 3M/4M" — inget ny färg-utgångsförsök
i nuläget): öppnaren räknar **stödpoäng** mot den kända 9-korts fiten,

| Öppnarens återbud | Betydelse |
|---|---|
| 3M | minimum (≤14 stödpoäng) – avslut mot limitdelen |
| 4M | utgångsvärden (15+ stödpoäng) |

**Jordan-bjudaren efter öppnarens 3M-avslut:** med ren limithöjning (10–12)
**passar** hen; med **13+ stödpoäng** (utgångsstyrka — "eller bättre"-delen)
**höjer hen till 4M** — avslutet får aldrig dö med utgång på handen. Bjuder
advancern vidare över 2NT gäller det vanliga konkurrensomdömet i stället.

*Bakgrund (systemfel #4, frö 20260739): S öppnade 1♥ med ♠A73 ♥KQ542 ♦J72 ♣A7
(14 hp = 15 stödpoäng), W dubblade, N bjöd Jordan 2NT med 14 hp — och S passade.
2NT spelades med 9-korts hjärterfit och 28 hp ihop.*

**Redubblarens andra bud — 1M–(X)–XX–(deras färg)–P–(P)–? (felrapport #98,
ägarbeslut 2026-10-06).** Öppnarens pass efter vår XX är **inget minimum** — det
betyder "inget eget att säga, du bestämmer". Redubblaren (10+ visat) väljer:

| Redubblarens bud | Betydelse |
|---|---|
| **4M** | 3+ stöd och **13+ stödpoäng** — utgång till spel |
| **3M** | 3+ stöd och **10–12 stödpoäng** — inbjudan; öppnaren lyfter med **14+** (Bergenpoäng), annars pass |
| **X** | utan stöd: **4+ kort med honnörer** (5+ hp) i färgen de flydde till — **straff**, vi äger given; öppnaren passar. Förklaras som straffdubbling även när budet läses ur auktionen (felrapport #124 — förr stod "negativ dubbling, 4+ hjärter") |
| annars | de vanliga vägarna (fritt bud, sang, pass) |

2M bjuds aldrig — XX lovade redan 10+. *Bricka 2 (2026-10-06): Väst ♠AKJ86 ♥765
♦642 ♣A2 (12 hp, 14 stödpoäng) efter 1♥–(X)–XX–(1♠)–P–(P) bjöd förr 2♥ "partnern
har passat (minimum)"; nu 4♥.* **Sedan 2026-11-16** visar XX efter 1M exakt tre stöd och 8+ och öppnaren bjuder själv 2M/3M/4M (se (i)); tabellen ovan gäller när öppnaren ändå passat över en flykt under 2M. Lågfärgsöppningen: se (i).

**(h) Öppnaren efter partnerns konkurrenshöjning, och efter deras X + partnerns
pass (felrapport #84, 2026-09-26).** Partnerns enkla höjning av vår öppningsfärg
efter deras dubbling eller inkliv (1x–(X)–2x, 1x–(1y)–2x) är en
**konkurrenshöjning: 6–9 med stöd, ej krav**. Öppnaren **passar under
utgångsvärden** — aldrig en ny 4-korts färg på 2-läget (förr 1♣–(X)–2♣–(P)–2♠ på
♠J832 ♥KJ7 ♦A76 ♣K83, 13 hp, och partnern höjde till 3♠ på 8 hp). Med äkta extra:
högfärg **18+ stödpoäng → 4M**; lågfärg **18–19 balanserad med håll i deras
visade färger → 2NT (inbjudan)**, **20+ → 3NT**. Utgångsförsöken 15–17 (Bergen
2NT / 3M / hjälpfärg) i konkurrens är **inte byggda** — ägarfråga i
`docs/senare.md`. Ostörd höjning: §4.1.

Efter **deras upplysningsdubbling, partnerns pass och advancerns svar**
(1♥–(X)–P–(1♠)) rebjuder öppnaren **6+ i öppningsfärgen billigast** (ej krav,
"extra längd"); förr passade ♠6 ♥K85432 ♦AK7 ♣KQ3 utan regel. Övriga händer
passar som förut.

**(h) Vår redubbling på 3-läget eller högre = "vi spelar här" (ägarstruktur
2026-11-16, förslag #128).** Dubblar de vårt kontrakt på 3-läget eller högre och
en av oss **redubblar**, visar det styrka och säger att kontraktet ska spelas
där det står: **partnern passar alltid**. *(1♥)–2♦–(P)–3♠–(4♥)–4♠–(P)–P–(X)–XX–(P)–?
→ **pass*** (förr höjde partnern till 5♠, 6♠ och 7♠ för varje ny redubbling —
"auktionen är krav"). Gäller ett äkta kontrakt: sang, en färg vi bjudit två
gånger, eller minst utgång. Bjuder de vidare över redubblingen är läget fritt.
Redubblingen på 1-läget: se (i).

**(i) Redubblingen på 1-läget (ägarstruktur 2026-11-16).** Tre lägen — alla
bygger på samma tanke som resten av §7.8: redubblingen berättar något konkret,
och vi säljer aldrig ut given efteråt.

**1♥/1♠–(X): XX = exakt tre stöd och 8+ hp.** Fiten är känd direkt, så vi
straffar inte på 1–2-läget utan letar utgång i högfärgen.

| Svararens hand efter 1M–(X) | Bud |
|---|---|
| Fyra stöd, 10+ hp | **2NT** (Jordan, (d)) |
| **Exakt tre stöd, 8+ hp** | **XX** |
| Stöd med mindre | **2M** (konkurrenshöjning) |
| Inget stöd | **naturligt, som om dubblingen inte fanns**: 1♠ över 1♥ med 4+ ♠ och 6+ hp · ny färg på 2-läget med 10+ (rondkrav) · 1NT med 8+ · annars pass |

**Öppnaren efter XX visar bara styrkan:** **2M** = svag öppning (under 14) ·
**3M** = 14–15 · **4M** = 16+. Samma trappa när fjärde hand flyr; går 2M inte
längre att bjuda passar den svaga handen (partnern känner fiten). Redubblaren:
över **2M** pass med 8–10, **3M** med 11–12 (öppnaren lyfter med 13), **4M** med
13+; över **3M** → **4M** med 10+; passade öppnaren deras flykt tävlar
redubblaren i fiten med 10+ (högst 3M). *1♥–(X)–XX–(P)–? med ♠A2 ♥KQ873 ♦KQ3
♣J52 (15 hp) → **3♥**.*

**1♣/1♦–(X): XX = 8+ hp utan fyrkorts högfärg.** Med en fyrkorts högfärg (6+
hp) bjuds **1♥/1♠** som vanligt — då vet öppnaren vilken färg det är. Efter
1x–(X)–1y fortsätter hela den vanliga linjen (dubblingen läses som ett pass) så
länge de inte bjuder mer. Efter XX finns ingen känd fit:

- **De passar** → öppnaren passar (vi sitter i 1m redubblat och *de* måste fly);
  en svag hand med 6+ kort bjuder om lågfärgen direkt.
- **De flyr** → öppnaren: **X = straff** med fyra bra kort i deras färg (5+ hp
  där) · **sang** med jämn hand och stopp · **den andra lågfärgen** (4+) eller en
  femkorts högfärg · **lågfärgen igen** med 6+ · annars **pass, som är krav**.
- **Redubblaren** passar aldrig ut deras flykt: **X = straff** · sang med stopp
  (**1NT** 8–10, **2NT** 11–12, **3NT** 13+) · **stöd** med 4+ i partnerns
  lågfärg · egen femkortsfärg · i sista hand hellre 1NT eller tillbaka till
  partnerns färg än pass. Öppnaren passar straffdubblingen och de naturliga
  buden, och lyfter 2NT till 3NT med 14+.

*Frö 20262689: 1♦–(X)–XX–(1♠)–P–(P)–? med ♠K94 ♥K32 ♦843 ♣QJ52 (9 hp) → **1NT**
(förr passade både öppnaren och redubblaren och de spelade 1♠ mot 22 hp).*

**Stödredubblingen: 1x–(P)–1M–(X)–XX = exakt tre kort i partnerns högfärg.**
Samma löfte som stöddubblingen (§7.4) — de dubblade i stället för att kliva in.
Säger inget om styrkan; gäller också när de klev in före svaret
(1♣–(1♦)–1♠–(X)–XX). Med fyra stöd höjer öppnaren som vanligt, med två ger hen
sitt vanliga återbud. **Svararen** (passar aldrig redubblingen):

| Svararens hand | Bud |
|---|---|
| Fem kort i högfärgen (8-kortsfit) | **2M** upp till 10 hp · **3M** 11–12 · **4M** 13+ |
| Bara fyra kort (4-3-fit) | **3NT** med 13+ · jämn hand **1NT** (upp till 10) / **2NT** (11–12) · ojämn: tillbaka till öppnarens färg med 4+ stöd, annars 2M |

Öppnaren väger svaret: över **2M** → 3M med 16–18, 4M med 19+; över **3M** och
**2NT** (inbjudningar) → utgång med 14+; över **1NT** → 2NT med 17+; annars pass.
*Svararens trappa är Claudes förslag (ägaren har låst löftet "exakt tre") —
säg till om gränserna ska flyttas.*

Redubblingen efter vår **svaga tvåa/spärr** ((b) ovan, 10+) och efter vårt
**1NT** är oförändrade.

### 7.9 De stör vår starka 2♣ (ägarbeslut 2026-11-15, felrapport #127)
**2♣-öppnaren passar aldrig ut deras inkliv.** Kliver de in i en färg över vår
2♣ (och höjer den kanske) och svararen passar, bjuder öppnaren **så naturligt
det går**:
- **lång färg** (5+ kort; sex eller fler även på 5-läget) → färgen billigast,
  naturligt;
- **jämn hand med stopp** i deras färg → **sang** (2NT, med 25+ eller när 2NT
  inte ryms: 3NT);
- **annars dubbling — den tvingar partnern att bjuda.** Svararen bjuder då sin
  **längsta färg** billigast och lovar ingenting (kan vara noll poäng).

*2♣–(2♠)–P–(P)–**3♦** med ♠AQ ♥A ♦AKJT964 ♣A85 (22 hp; förr pass — 2♠ spelades).*

**Inkliv efter svararens bud (2♣–P–svar–(inkliv), ägarbeslut 2026-12-08,
felrapport #137/#141):** systemet fortsätter som ostört när budet ryms.
- **Efter väntebudet 2♦:** jämn hand med stopp → **2NT = 22–24**, **3NT =
  25–27**, sedan 2NT-systemet (Puppet, överföringar). Annars som ovan: egen
  femkortsfärg (krav), eller X som tvingar partnern. 2♦ är ingen ruterfärg.
- **Efter ett positivt färgsvar:** 3+ stöd → **höj som ostört**
  (*2♣–3♦–(3♥)–**4♦***). **X är straff och bara utan stöd.** Svararen tar ut X
  till **6NT med 11+ och stopp** i deras färg (33 ihop), annars pass.

**Svararens fria färgbud över inklivet (felrapport #151, 2026-12-16):** *2♣–(2♥)–3♣*
är en **egen färg, 5+ kort, utgångskrav** — 2♣ är konstgjort, så budet är aldrig en
höjning. Öppnaren bjuder vidare som efter ett positivt svar (stöd med 3+, annars
egen färg eller sang) och **passar aldrig**. *♠AJT65 ♥A ♦AKQJ ♣QJ9 efter
2♣–(2♥)–3♣ → **4♣** (förr pass).*

**Svararens första tur över inklivet** (ägarbeslut 2026-12-16, felrapport #151):
allt betyder vad det ser ut som.
- **Egen färg** = fem kort och **8+ hp**, samma styrka som ett positivt svar ostört.
  Utgångskrav. *♠73 ♥J985 ♦32 ♣AKT52 (8 hp) över 2♣–(2♥) → **3♣**.*
- **2NT** (3NT när 2NT inte ryms) = 8+ hp, jämn hand **med stopp** i deras färg.
- **X = straff:** minst fyra kort med två honnörer i deras färg. Öppnaren låter
  den stå.
- **Pass** = svag hand, **eller inget bra bud** (värden utan femkortsfärg och utan
  stopp). Passet är aldrig slutbud — öppnaren passar inte ut inklivet.
- **Öppnarens färgbud efter passet är krav för en rond** (*2♣–(2♥)–P–(P)–2♠*).
  Bjuder öppnaren färgen billigast läser svararen budet precis som efter
  väntebudet 2♦: tre stöd höjer till utgång, en egen femkortsfärg visas, och
  bottenhanden (0–3) utan stöd och färg bjuder **2NT** (andra negativa).

### 7.10 Kravpass — de bjuder över vår utgång (ägarbeslut 2026-12-16, felrapport #155)
När **vår sida öppnade** och **bjöd utgång frivilligt**, och motståndarna bjuder
över, är given vår: **vi passar aldrig ut dem odubblade.**

- **Första hand** (den som sitter direkt efter deras bud): **X = straff** — minst
  två kort i deras färg och inget som talar för att bjuda högre. **Pass = krav** —
  singel eller renons i deras färg; lämnar valet till partnern. **Bud = vill
  högre** — renons i deras färg och extra trumflängd.
- **Sista hand passar aldrig** efter partnerns kravpass: **X**, eller **bjuder
  vidare** med korthet (singel/renons) i deras färg och **extra längd** — ett kort
  mer än lovat (sex om jag själv bjöd färgen först, fyra om jag stödde partnern).
- Vi bjuder vidare bara på **5-läget** — aldrig till slam på chans.

**Gäller inte** när vår utgång var **spärr eller offring**: efter en spärröppning
eller svag tvåa, efter svararens direkta hopp till 4 i öppnarens högfärg
(*1♠–(2♥)–4♠*), eller när motståndarna bjöd utgång före oss.

*Felrapport #155: P–1♠–(3♦)–P–P–3♠–P–4♥–(5♦) passades ut. Väst ♠KQJ943 ♥K9 ♦76 ♣AK5
(16 hp, två ruter) → **X**.*

### 7.11 Straffdubbling av deras 3 sang (ägarbeslut 2026-12-29, felrapport #203)
När motståndarna hamnar i **3 sang** frågar jag mig två saker: **vad behövs för
att klara 3 sang**, och **har jag håll i den långa färg de visat?**

- **Poängen räcker inte för dem** när jag har **20+ hp själv** (partnern har då
  för det mesta 2–5 till), eller när vi har **25+ tillsammans** med det partnern
  visat genom sin öppning (1 i färg 11 · 1 sang 15 · 2 sang 20).
- Då behöver de sin **långa färg** för att få ihop sticken. Har jag **något som
  helst håll** i varje färg de visat (ess · kung med ett kort till · dam med två
  till · knekt-tia fjärde) → **X = straff**.
- **Fem säkra stick utanför deras färg** räcker med färre poäng: med håll i
  deras färg kommer jag in vem som än spelar ut och tar mina fem. **Utan håll**
  dubblar jag när **jag själv har utspelet** och kan ta sticken direkt, eller
  när **partnern har utspelet och spelar ut min bjudna färg**: jag har bjudit en
  enda färg, har esset där, och partnern har ingen egen färg (ägarbeslut
  2026-12-30). Är min gående färg objuden krävs håll — partnern kan inte veta.
  Säkra stick är toppkorten i följd från esset (E · E-K · E-K-D …); med fyra
  toppkort i följd och minst sex kort räknas hela färgen.
- På poängen ensam gäller regeln inte utan håll i deras färg, och inte när de
  inte visat någon färg alls — då kan en lång gående färg räcka för dem.
- Partnern **låter dubblingen stå**.

*Felrapport #203: P–P–P–2 sang–(3♠)–X–(3 sang). Syd ♠A107 ♥A65 ♦AQ3 ♣AQ74 (20 hp,
spaderhåll) → **X**. Passar Syd dubblar Nord med ♠Kkn och 9 hp mot partnerns
2 sang. Fem stick: 1♥–(3♠)–P–(3 sang), Syd ♠K7 ♥AKQJ62 ♦A3 ♣742 (17 hp) → **X** —
sju säkra stick och spaderhåll. Partnern på utspel: 1♥–(3 sang)–P–P, Syd ♠72 ♥AKQJ62
♦A3 ♣742 (14 hp) → **X**, Nord spelar ut hjärter.* Regeln styr också motståndarnas val: Öst (6 hp, passad hand) flyr inte
längre från 3♠ dubblat till 3 sang, eftersom 3 sang nu blir dubblat. Facit
`auction-felrapport-203.test.ts`.

## 8. Markeringar & utspel
> Försvarsspelets signaler. Vi spelar räkningstunga, lågtvetydiga metoder som
> passar 2/1:s precisionsfilosofi.

### 8.1 Signaler — högt uppmuntrar
Vi spelar **vanlig (rättvänd) markering** för **både attityd och räkning**,
de första ~2 sticken i en färg:

- **Attityd** (på utspelsfärg / partnerns färg): **högt kort = uppmuntrar**
  (jag gillar färgen), **lågt kort = avskräcker**.
- **Räkning:** **högt-lågt = jämnt** antal, **lågt-högt = udda**.

Efter att attityd/räkning är visad övergår korten till **färgpreferens**
(Lavinthal, §8.2).

**Färgpreferens efter attityden (byggd 2026-12-05, ägarbeslut 2026-12-04).**
I **trumfkontrakt**, när partnern **fortsätter sin färg** och du redan har visat
attityd i den, säger ditt nästa kort vilken färg du vill ha — samma språk som
saket i §8.2:
- **högt kort (sjua eller högre)** = den **högre** av de två andra färgerna,
- **lågt kort (femma eller lägre)** = den **lägre** — eller ingenting.

De två andra färgerna är aldrig trumfen och aldrig färgen som spelas. Be bara om
en färg där du har **dam eller bättre**; har du inget att be om lägger du lågt.
Kortet tas bara bland hackor du kan avvara — en tia eller honnör offras aldrig.
*Exempel: 4♣ av Väst. Partnern drar ♠A och du lägger ♠7 (uppmuntrar med ♠D-7-5-4).
Partnern fortsätter ♠K: du lägger ♠4, som ber om ruter (den lägre av ruter och
hjärter) — du har ♦E-kn.* I **sang** ges ingen färgpreferens på det här sättet:
där finns tre andra färger och kortet vore tvetydigt.

*Bottarna* ger färgpreferensen, läser den (ett högt kort lovar dam eller bättre
i färgen) och byter till den begärda färgen när de är inne — som efter en hög
sak.

### 8.2 Sak (avslag) — Lavinthal
När du inte kan följa färg och **sakar**, visar **första saket färgpreferens**
genom kortets storlek (i en färg du inte vill ha):
- **högt kort = jag vill ha den högre** av de övriga färgerna,
- **lågt kort = den lägre** färgen.

**Vilka två färger saken väljer mellan (2026-11-22).** Aldrig sakfärgen och
aldrig trumfen. I **sang** räknas inte heller utspelsfärgen: där är du renons och
har inget att hämta. Då återstår alltid exakt två färger. *Exempel: 3NT, partnern
spelar ut spader, du är renons och sakar en klöver — kortet väljer mellan ruter
och hjärter.* I **trumfkontrakt** räknas utspelsfärgen med: att be om den är att
be om en stöld.

**Högt och lågt.** **Sjua eller högre** är högt, **femma eller lägre** är lågt, och
sexan säger ingenting. **Bara ett högt kort är en riktig begäran:** det lovar dam
eller högre i den begärda färgen. Ett lågt kort betyder *den lägre färgen, eller
ingenting* — den som inte har något att be om lägger också lågt.

### 8.3 Utspel
**Spotkort (3:e/5:e bästa)** – mot både färg och NT:
- **3:e bästa** från en **jämn** längd (t.ex. 3:e kortet från 4-korts färg),
- **5:e bästa (lägsta)** från en **udda** längd (5-korts färg).

Det avslöjar längd/räkning direkt för partnern.

**Honnörsutspel (standard – högsta i sekvensen):**
| Innehav | Spela ut |
|---|---|
| A-K-x(+) | **A** |
| K-D-x(+) | **K** |
| D-kn-x(+) | **D** |
| kn-T-x(+) | **kn** |
| T-9-x(+) | **T** (även T-9-8; ägarbeslut 2026-11-23) |
| A-K (dubbelton) | **A**, sedan K |

**Inre/brutna sekvenser** (en hög honnör med ett glapp ner till en sammanhängande
löpa) – led toppen av den **inre** löpan, inte den höga honnören:
| Innehav | Spela ut |
|---|---|
| K-kn-T(-x) | **kn** |
| K-T-9(-x) | **T** |
| D-T-9(-x) | **T** |
| A-kn-T(-x) | **kn** (mot NT; mot färg leds esset – underled aldrig ess) |
| A-D-kn(-T) | **D** (mot NT; mot färg esset) |

- **Entydig topp:** esset leds från A-K (top of sequence), så **A = A-K** och
  **K = K-D** – ingen tvetydighet på toppen.
- Mot **NT** spelas samma honnörstoppar; man väljer oftast sin **längsta/bästa**
  färg och utspelet är 3:e/5:e som ovan.

> **Notis:** vi leder *top of sequence* – ess från A-K. Rusinow (näst högsta)
> finns kvar som möjlig framtida variant (se §8.4).

**Underled aldrig ett ess mot ett trumfkontrakt.** Mot färgkontrakt (extra dyrt
mot slam – spelförarens singel-kung blir gratis och esset dör oanvänt) väljer
botten på utspelet den **längsta färg som inte kräver ett ess-underspel** i
stället för att leda lågt under esset i sin längsta färg. Har varje färg ett
oskyddat ess **cashar** den esset i längsta färgen. Mot **NT** gäller klassisk
längsta-färg-doktrin oförändrat (ess-underspel/4:e bästa är då normalt). **Samma
ess-regel gäller även när boten kommer in mitt i given** och leder ur längsta
färgen (inte bara på själva utspelet).

**Också i partnerns färg (felrapport #175, ägarbeslut 2026-12-22).** Har jag esset
i partnerns bjudna färg mot ett trumfkontrakt leder jag **esset**, inte ett lågt
kort under det. Exempel: ♠A965 i partnerns spader mot 3♥ → **♠A** (♠6 gav
spelförarens ♠D ett stick).

**Mot slam i sang leds passivt (felrapport #180, ägarbeslut 2026-12-22).** Mot
6 sang och 7 sang har spelföraren stickna — ett utspel från en honnör ger bort
det tolfte. Ordningen: partnerns bjudna färg om jag håller den, annars toppen av
en sekvens, annars den **längsta färgen utan honnör** (knekt eller högre), och
först sist färgen med lägst topphonnör. Exempel: ♠D82 ♥A53 ♦854 ♣9763 mot 6 sang
→ en klöver, aldrig ♥3 från esset. *(Källor: Karen Walker, Funbridge, Advancing
in Bridge.)*

**Konstgjorda sangsvar är ingen bjuden färg.** Stayman, Puppet, överföringar och
Texas — och nej-svaret 2♦/3♦ — visar inte färgen som bjuds. De räknas därför
inte som "motståndarnas färg" när utspelet väljs: efter 2 sang–3♣–3 sang får
klövern ledas som vilken annan färg som helst.

**Mot NT väljs "längst OCH starkast".** Längden är primär (sang är ett lopp att
etablera en lång färg); vid lika längd väljs störst honnörsstyrka, och vid lika
styrka en **högfärg** (motståndarna stannar oftare för att kolla högfärgerna).

**Budgivningen styr utspelet.** När boten leder ut mot ett kontrakt som budats
(motspelaren, trick 1) väger den in auktionen — i prioritet:
1. **Partnerns bjudna färg** leds gärna ("kan vara fel men är sällan fel").
2. Mot **NT**: längsta/starkaste färgen som motståndarna **inte** bjudit.
3. Mot **trumfkontrakt** leds **passivt**: boten undviker att leda *bort från* en
   honnörsgaffel (tenass som K-kn-x-x-x, A-D-x-x-x) eller in i motståndarnas
   färger. Har den korta trumf och en **singel** leds singeln för en **ruff**;
   bjöd motståndarna 3+ färger (korsruff-läge) leds **trumf**; annars den säkraste
   objudna färgen. Trumfutspel: två/fyra små → lägsta, tre små → mitten.
   **Cue-bud räknas inte som bjudna färger** (2026-08-12): ett kontrollbud visar
   ess/renons, ingen längd — det hörs i budförklaringen och varken triggar
   korsruff-regeln eller "undvik deras färg".

Detta är den doktrin som ligger bakom att t.ex. ♠K-kn-8-4-3 leds passivt undan mot
4♥ (led inte bort från gaffeln) men attackeras som längsta färg mot 3NT. Full
källförankrad teori: `docs/utspel-teori.md`.

**Vad bottarna läser av utspelet (ägarbeslut 2026-12-04).** Bara i **sang**:
där leder man från sin längsta färg, så utspelet lovar fyra kort eller fler och
en honnör ur sekvens lovar kortet under. Mot **trumf** läses utspelet inte alls
— där väljs den minst riskabla färgen, och den kan vara kungen ur K-6. Hellre
färre slutsatser än falska.

### 8.4 Vad vi (medvetet) inte spelar
- **Smith Echo** – nej; vi använder vanlig attityd (högt uppmuntrar) på
  utspelsfärgen i sangförsvar.
- **Omvänd markering (UDCA)** – nej.
- **Rusinow honnörsutspel** – inte ännu (se §8.3); möjlig framtida uppgradering.

### 8.5 Hur bottarna lägger markeringar (2026-07-29)
Bottarna (motspelarna) lägger nu §8-markeringarna i spelet, inte bara i teorin.
Reglerna för *vilket* kort de väljer:

- **Attityd** (jag följer partnerns färg utan att vinna): jag **uppmuntrar**
  (lägger högt) i tre lägen — vilket som helst räcker:
  1. jag har **dam eller högre** i färgen,
  2. i ett trumfkontrakt: en **kort färg** (dubbel-/singelton att snart trumfa),
  3. i **sang**, mot partnerns **honnörsutspel** (tia eller högre): **fyra kort
     eller fler** i färgen. Längden gör färgen till försvarets stickkälla.
     *♣kn-6-4-3-2 mot partnerns ♣A → sexan.* I trumfkontrakt räknas längden
     inte: den blir bara stulen.

  Annars **avskräcker** jag (lägger mitt lägsta).
- **Räkning** (jag följer motståndarens färg utan att vinna): **jämnt** antal =
  högt kort (högt-lågt), **udda** antal = lågt kort (lågt-högt). **Inte i
  trumffärgen** (ägarbeslut 2026-11-23): när spelföraren drar trumf följer jag
  med mitt lägsta. En hög trumf kan vara värd ett stick, och räkningen där
  hjälper spelföraren mer än partnern.
- **Lavinthal** (jag sakar första gången): honnörsvakten väljer en **säker** färg
  att saka ur, och kortets storlek pekar mot den färg jag vill att partnern
  spelar – **högt** = den högre av de två andra färgerna, **lågt** = den lägre.
  Boten ber bara om en färg där den har **dam eller högre**, och bara med ett kort
  som går att läsa (sjua+ för högt, femma− för lågt). Går det inte i den säkra
  färgen prövas en annan honnörslös färg. Har boten inget att be om lägger den
  lågt, vilket inte lovar något (§8.2).
- **Färgpreferens efter attityden** (partnern fortsätter sin färg i ett
  trumfkontrakt, §8.1): samma gränser och samma krav som Lavinthal — sjua+ ber om
  den högre färgen, femma− om den lägre, och bara en färg med dam eller bättre.
  Partnern läser kortet och byter till färgen när det var en riktig begäran (högt).

**Gardregeln (viktig, ägarbeslut; skärpt 2026-11-22):** en markering får aldrig
vara en grov blunder — *man offrar inte en oskyddad gard*.
- **Fem kort eller fler:** honnörerna och **tian** är gardar och offras aldrig.
  Hackorna därunder är fria: i en lång färg är det längden som ger stick, så en
  nia eller åtta kostar inget. *10-8-6-5-4 → åttan markerar högt. 9-8-4-3-2 →
  nian.*
- **Tre eller fyra kort:** boten behåller sina **två högsta kort** som gardar och
  markerar bland resten – ett toppkort kan annars blotta en stoppare eller ett
  längdstick (♣10 ur 10-8-2). **Utan honnör eller tia** finns inget att garda —
  då är alla hackor fria (♣8 ur 8-7-5; ägarbeslut 2026-11-23: "ibland behöver
  man kunna lägga ett slaskkort").
- **Uppmuntran med honnör i tre–fyra kort (ägarbeslut 2026-11-23):** har jag
  **dam eller högre** bär kortet närmast under honnörerna uppmuntran — *åttan
  ur D-8-2, sjuan ur K-D-7-3*. Här är det höga kortet själva budskapet; med
  bara tvåan fri skulle jag avskräcka med damen i handen. **Tian och
  honnörerna offras fortfarande aldrig** (*D-10-2 → tvåan*). Utan dam (kn-8-2,
  10-8-2) ligger garden kvar och jag avskräcker med mitt lägsta.

En markering läser bara den egna handen (aldrig
partnerns dolda kort), så den kan i sällsynta fall ändå kosta ett stick när
partnerns kort gör spotkortet värdefullt; det är ärlig bridge och vinner in sig
när partnern *läser* markeringen. I korta färger där varje kort behövs lägger
boten hellre lågt utan markering. Bottarna på **spelförarsidan** markerar aldrig
(markeringar är försvarets språk).

**Bottarna LÄSER attityd och räkning (2026-11-24).** När bot-hjärnan tänker
igenom vilka händer de andra kan ha frågar den för varje tänkt hand det en
människa frågar vid bordet: *"skulle partnern ha lagt det där kortet från den
där handen?"* Svaret ges av **samma regel** som den som markerar använder, så
den som lägger och den som läser kan aldrig mena olika saker. En hand som hade
haft ett val och enligt regeln hade lagt det **motsatta** kortet stryks:

- **Attityd (partnern spelade ut färgen).** Ett **högt** kort stämmer bara med
  en hand som uppmuntrar: dam eller högre, en kort färg i trumfkontrakt, eller —
  i sang mot ett honnörsutspel — fyra kort eller fler (gränsen bekräftad av
  ägaren 2026-12-04). Ett **lågt** kort stämmer
  bara med en hand som inte har något av det. *Exempel: Väst spelar ut ♥A i
  sang och Öst lägger ♥2. Då vet Väst att Öst varken har ♥D-5-2 (hade lagt
  femman) eller fyra hjärter (hade uppmuntrat med längden).*
- **Räkning (spelföraren spelade färgen).** Ett **högt** kort stämmer bara med
  ett jämnt antal, ett **lågt** bara med ett udda. *Exempel: spelföraren spelar
  spader och Väst lägger ♠7. Öst räknar: ♠7-3 stämmer, ♠7-4-3 gör det inte.* I
  trumffärgen ges ingen räkning, och då läses ingen heller.
- **Ett tvingat kort säger ingenting.** ♥2 ur ♥D-2 är enda fria kortet och
  stryker inget; ♠7 ur ♠K-7 likaså. Ett **mellankort** som regeln inte känner
  igen (♠7 ur ♠8-7-4-3) läses inte heller — hellre en missad läsning än en falsk.

**Vad som räknas som en markering.** Bara en hacka (under tian) som en
motspelare lägger när den följer färg, under de **fem första sticken** och de
två första gångerna färgen spelas, utan att ta sticket. I tredje och fjärde hand
är ett kort som går **över** det högsta i sticket ett försök att vinna, ingen
markering. (Efter de fem första sticken räknar bot-hjärnan fram varje kort, och
då bär korten ingen markering.) Går inget tänkt läge ihop med markeringarna —
någon vid bordet markerar inte enligt systemet — släpps markeringarna först;
det budgivningen visat står kvar.

**Spelföraren läser också.** Markeringar är öppna kort: en bot som spelför ser
motspelets attityd och räkning och räknar med dem, precis som en människa.

**Utspelaren lyder partnerns avskräckning (ägarbeslut 2026-11-24).** Förr
fortsatte motspelaren alltid utspelsfärgen. Nu läser den som spelade ut partnerns
kort i första sticket: är det **bevisligen partnerns lägsta** (alla lägre kort i
färgen syns — i egen hand, på bordet eller spelade — och minst två högre hackor
är osedda) har partnern avskräckt.

- **Trumfkontrakt: byt färg direkt.** Partnern har varken dam eller kort färg,
  så färgen har inget mer att ge. *Exempel: du spelar ut ♥A från ♥A-K-7-5,
  bordet har ♥kn-6-4 och partnern lägger ♥2. Kungen sparas och du byter färg.*
- **Men läs bordet först.** Sitter träkarlens honnör **ensam kvar** under din
  topp tar du den. *Exempel: bordet hade ♥D-4 och lade fyran — damen är ensam,
  du tar kungen.*
- **Sang, honnörsutspel: byt färg.** *Exempel: du spelar ut ♥K från ♥K-D-10-5,
  kungen får behålla sticket och partnern lägger sitt lägsta. Spelföraren har
  ess-knekt; ett kort till skänker ett stick. Du byter färg och väntar på att
  partnern spelar igenom.*
- **Sang, men färgen är tät i toppen: fortsätt.** Bytet gäller bara när ett kort
  till *kan* skänka ett stick — när det finns en **lucka** mellan dina två högsta
  kort. Utan lucka kostar fortsättningen inget, och färgen drivs vidare.
  *Exempel: du spelar ut ♦K från ♦K-D-kn-10-7, bordet kryper med esset och
  partnern lägger sitt lägsta. Du fortsätter med damen. Likaså ♣D-9-8 kvar när
  knekten och tian redan är spelade.*
- **Sang, hacka från lång färg: fortsätt ändå.** Längden ger sticken;
  avskräckningen säger bara att partnern saknar honnör där. (I trumfkontrakt
  byter du färg även då.)
- **Bytesfärgen** — "man kan ha ett säkert spel till eller ta vara på ett svagt
  bord": i första hand toppen av en **egen sekvens** (♦kn från ♦kn-10-9);
  annars **igenom träkarlens brutna honnörer** när bordet spelar näst (K-x,
  E-D — den saknade honnören kan sitta hos partnern, över bordet) eller **upp
  mot träkarlens svaghet** när bordet spelar sist. Hellre en **objuden** färg än
  en motståndarna bjudit, och **inte färgen spelföraren själv driver**. Aldrig bort från en ensam honnör om något annat finns,
  aldrig under ett ess mot trumfkontrakt, aldrig trumf.
- Uppmuntrar partnern, eller är kortet inte säkert det lägsta, fortsätts
  utspelsfärgen som förr.

**Även människans markeringar läses (felrapport #96, ägarbeslut 2026-10-06).**
Förr avkodades bara bottarnas kort ("människans metod känner vi inte"); nu antar
bottarna att människan spelar samma §8-system som de själva — rondgenomgången
förklarar ju redan hennes kort med samma regler. Öppningsutspelets *doktrin*
(längsta färg) antas fortfarande bara för bottar.

**Partnerns Lavinthal-sak lyds (samma beslut).** Partnerns **första sak** i given
ber om en färg: **högt kort (7+) = den högre** av de två andra färgerna (§8.2),
**lågt (5 eller lägre) = den lägre**; en sexa säger inget. Efter en **hög** sak **spelar motspelaren den önskade
färgen så fort hen är inne — esset först om hen har det, annars enligt utspelsdoktrinen** — före
fortsättningen av utspelsfärgen (partnern var renons i den). En **låg** sak är ett
tips, ingen order: den som inte har något att be om lägger också lågt, så den lyds
först när utspelsfärgen inte har något mer att ge (2026-11-23). Hen skänker dock inte bort
en honnör på vägen: ligger ett högre kort i färgen synligt på bordet spelas det
lägsta kortet i stället (♥4 ur K-4 mot bordets ♥E-5, inte kungen; 2026-11-22). Efter en **hög** sak ger
bot-hjärnan dessutom partnern minst en dam i den önskade färgen; en låg sak
lovar ingenting. *Bricka 11 (2NT av Väst):
Syd sakade ♥7 på Nords ruterutspel; Nord inne på ♣K fortsatte förr ruter — nu
♠A och sedan spader.* Uppmätt spelstyrka (bot-mot-bot, 20 seedade givar):
avkodningen sänkte spelförarens stick netto (bättre försvar), inom bruset –
`play-quality.probe.test.ts` (gatad).

### 8.6 Motspelsteknik — tredje hand högt (2026-07-30, felrapport #34)
Klassisk försvarsdoktrin: **är jag tredje hand** (min partner ledde sticket) och
en motståndare vinner just nu, spelar jag en **honnör** för att pressa fram
spelförarens – aldrig ett lågt spotkort. Det billiga kortet skänker bort sticket:
den **dolda spelföraren** bakom mig går över det lika billigt (i felrapporten satt
Nord med ♥KJ1065, partnern ledde ♥3, träkarlen la ♥4 – Nord la ♥5 och Öst vann på
♥9 där en honnör hade tvingat fram Östs ess).

Kortvalet: **den LÄGSTA honnören (10+)** bland mina vinnande kort. Det tvingar
fram spelförarens honnör men slösar aldrig en högre än nödvändigt:
- **Sammanhängande topp** (K-D-kn) → lägsta av sekvensen (**kn**), sparar K och D.
- **Gaffel/tenass** (A-D-10 över spelförarens kn/K) → den **lägsta honnören (10)**,
  så esset ligger kvar ÖVER hans kung. Att spela esset "tredje hand högt" krossar
  det på partnerns låga utspel och gör spelförarens kung/knekt goda (uppmätt −1
  stick, seed 20260732).
- **Ensam honnör** bland hackor (K bland smått) → den (**K**), tvingar esset.
- **Bara hackor** (ingen honnör att promovera) → tredje-hand-högt hoppas över, den
  gamla regeln (billigaste vinnaren) står kvar.

**Högt över en osedd lucka (felrapport #175, ägarbeslut 2026-12-22).** Ett lägre
kort än mitt högsta är rätt bara i två fall: korten är **likvärdiga**
(sammanhängande, K-D → D) eller det lägre kortet är en **mask mot en honnör som
ligger på bordet** (K-kn över bordets dam → kn). Ligger kortet emellan **osett**
är den lägre honnören ingen mask — den förlorar mot spelförarens dolda kort — och
jag lägger det höga. Exempel: ♠KJ843, partnern leder ♠6, bordets singel-sjua är
lagd och damen syns inte → **♠K**. *(Källor: Larry Cohen, Pavlicek, BridgeHands.)*

Regeln gäller **bara mot den dolda spelföraren**. Ligger den öppna **träkarlen**
bakom mig sköts kortvalet av den vanliga regeln (billigaste vinnaren som bordet
inte går över, §ovan) – och kan bordets ess ta allt jag har är honnören ändå död,
så då sparar jag den och lägger lågt. I trumfkontrakt hoppar regeln över om en
kvarvarande motståndare visat renons i färgen (han kan ruffa – ett bortkastat
toppkort i en ruff är ingen vinst). Facit: `play-bot-third-hand.test.ts`
(DDS-låst: tredje hand lågt släpper spelföraren ett extra stick).

**Rätt kort — varken för högt eller för lågt (2026-09-18, ägardirektiv efter
felrapport #75).** Valet väger fyra saker: partnerns utspel, träkarlen (även när
den redan lagt före mig), egen hand och vad som är OSETT. Bordet har lagt, så
bara osedda högre kort kan slå mig — mina, bordets och spelade kort kan det inte,
och inte heller dem partnern visat med sitt öppningsutspel (honnörsutspel = topp
av sekvens → honnören under sitter hos partnern). Fem tillägg, alla i trumf och sang:
- **Träkarlen slog partnerns utspel (#75):** regeln gäller även då — ♥K ur K754
  när bordet lagt ♥6 ur AQ986 och spelföraren sitter dold sist (♥7 föll för ♥J).
- **A — underspela inte:** kan min lägsta honnör slås av ett osett kort men jag
  har ett kort som INGET osett kort slår, läggs det lägsta sådana. K-kn → **K**
  när damen är osedd och esset ligger på bordet; D-10 → **D** när partnerns
  ess-utspel lovat kungen. Finns inget sådant kort står lägsta honnören kvar
  (A-D-10 → 10, gaffeln behålls).
- **B — gå inte över partnerns vinnande kort med ett likvärdigt:** ligger inget
  osett kort mellan partnerns kort och mitt (K på partnerns D när esset är ute)
  löser mitt kort inget — samma ess slår båda. Jag kryper/markerar.
- **B2 — spendera inte garden:** en honnör som sitter direkt över bordets honnör
  (D över bordets E-kn, K över D-kn-10) och som KAN slås av ett osett kort
  sparas; den dödar bordets kort så länge jag har den. En honnör som inget osett
  kort kan slå vinner sticket säkert och läggs alltid (#75).
- **C — spara mästaren över bordets honnör:** sitter mitt ess direkt över bordets
  kung och jag har en lägre honnör (kn+) som slår sticket, läggs den — esset
  behåller greppet om kungen (E-kn-4 över bordets K-10 → **kn**).
- **D — tvinga bordets honnör när allt är synligt:** spelar bordet sist, har
  spelföraren redan lagt och jag inte kan slå bordets topp, lägger jag mitt lägsta
  kort som bara bordets honnörer går över (♠8 ur 10-9-8-2 mot bordets K-7-6) —
  bordet får spendera kungen i stället för att vinna på sexan.

Mätt med tredje-hand-riggen (`docs/speldiagnos.md` "T-serien", T1).

### 8.7 Motspelsteknik — ta det säkra stick som sätter kontraktet (2026-10-07, felrapport #101)
Behöver försvaret **exakt ett stick till för bet** och försvararen på utspel har
ett **säkert stick** — mästaren i en sidofärg (alla högre kort är spelade eller på
egen hand), träkarlen kan inte stjäla (följer färg eller saknar trumf) och
spelföraren har inte visat renons i färgen — så **tar hon det nu**. Det är sista
chansen: väntar man kan spelföraren saka bort sin förlorare eller pressa fram
den. Regeln går före bot-hjärnans Monte-Carlo, som bara ser double-dummy-lika
alternativ (på #101-given var ♥7 "lika bra" som ♣Q men byggde på att
spelföraren inte kunde undkomma klöverförloraren; en låg klöver gav hemgång).
Exempel (4♠ av Öst, sex stick spelade, försvaret har tre): Nord ♥Q97 ♦Q ♣Q62,
♣A och ♣K borta, träkarlen har klöver → **♣Q** direkt.

**Flera säkra stick (felrapport #177, ägarbeslut 2026-12-22).** Regeln gäller
också när det fattas mer än ett stick: **räcker mina säkra stick till bet tar jag
dem**, ett i taget. Exempel (3NT av Väst, försvaret har tre stick): Nord är inne
med ♠D (mästare), ♠2 och ♥A → ♠D, ♠2 och ♥A — två bet i stället för hemgång.

**Hårddragningen (ägaren 2026-10-07):** ser försvararen att träkarlen har **bara
ett kort kvar** i en färg där hon själv håller mästaren, är det **förbjudet att
spela lågt** i den färgen från handen — byt färg eller, nio gånger av tio, ta
mästaren. Bottarna tar den (samma ärliga villkor: träkarlen kan inte stjäla,
spelföraren inte visad renons). Det gäller oavsett stickläget; är det dessutom
betsticket är det tvingande. Behövs fler stick och träkarlen har fler kort i
färgen väger helheten som förr.

**Bara i trumf (ägarbeslut 2026-12-04, frö 20260828).** Hårddragningen skyddar
mot att spelföraren sakar bordets sista kort och stjäl — det kan inte hända i
**sang**. Där gäller bara betsticket ovan. *Exempel: 1NT av Syd, Väst har
♥A-D-7-5 framför Syds ♥K-8-3 och bordet har bara ♥10 kvar. Att ta ♥A gör Syds
kung god; i sang väntar Väst.*

**Renons genom räkning (2026-10-09, felrapport #102):** "spelföraren har inte
visat renons" betyder också *räknad* renons. Ligger alla färgens återstående
kort synliga i egen hand + träkarlen (13 − spelade − egna − bordets = 0 osedda)
kan ingen dold hand följa färg — spelföraren stjäl mästaren, och den är inget
säkert stick. Exempel (4♥ av Väst, åtta stick spelade, försvaret har tre):
Nord ♦KT65 ♣T, bordet ♦Q4, sju ruter spelade och partnern sakade redan på
ruter → ♦K stjäls; rätt är **♣T** (partnern ledde ♣Q = ♣J bakom, Väst måste
följa med ♣8), som sätter kontraktet.

### 8.8 Spelförarsidans tredje hand — inget "billigaste stick" mot en dold hand bakom (2026-10-10, felrapport #104)
När spelförarsidan (bordet eller spelföraren) är **tredje hand** och en **dold
försvarare spelar sist**, får "vinna billigast" bara betyda (a) ett **säkert
stick** — alla högre kort i färgen är spelade eller sitter i våra två händer —
eller (b) en **äkta mask mot ett enda saknat kort** (♥J ur AJ87 när bara ♥K är
ute; damen ur KQ2 mot esset). Ett kort som **flera osedda kort** kan gå över är en
**lågmask** och spelas aldrig; då går vi **upp med vårt högsta** (lägsta av
likvärdiga).
*Bakgrund (ägarens skärmbild, Dagens tävling 2026-10-10 bricka 2): 3NT av Väst,
Väst ♦2 mot bordets ♦A74, Nord ♦6 — bordet la ♦7 "billigast" och Syds ♦8 vann;
Syd fick in sig och körde sju klöver, 3NT −3 i stället för +1. Ägaren: "denna typ
av lågmask ser jag datorn göra ofta, blir sällan bra för dem." DD: ♦A 7 stick,
♦7 6.* Fjärde hand och motspelet (§8.6) berörs inte.

**Gratis överstickning (felrapport #112, 2026-11-10):** leder partnern sticket
med ett kort som en osedd motståndare bakom kan slå, går tredje hand upp med sitt
**billigaste säkra kort** också när andra hand följt färg — förutsatt att det är
**gratis**: efter kortet har sidan kvar minst lika många kort som slår allt
utestående som det finns utestående kort i färgen. *♠T mot bordets ♠AQ42 med bara
♠J ute → ♠Q (♠A och ♠K finns kvar); bordet la förr ♠2 "partnern vinner redan" och
knekten tog ett stick som aldrig kunde förloras.* En äkta mask (♠Q mot ♠A42 med
♠K ute) klarar inte villkoret och står kvar.

### 8.9 Spelförarens hold-up i sang (2026-10-10, felrapport #104 stick 1)
**Ägarens regel:** "man skall ducka första sticket och hålla på esset ett varv,
detta är standard för att störa kommunikationen mellan motparter i ett
NT-kontrakt." Leder motståndarna en färg där **esset på spelförarsidans hand är
vårt enda stopp** (ingen kung eller dam i någon av våra händer) och det är
färgens **första varv**, så **duckar** spelförarsidan med en hacka: den korta
handen blir renons när färgen fortsätter och den långa handen får inte in sig via
partnern. Villkor: bara sang, esset plus minst en hacka, ducken får inte vara
betsticket, partnerns kort i sticket vinner det inte ändå, ingen knekt i färgen
(AJx maskar hellre, speldiagnosens frö 20260803) och ingen löpande sidofärg i våra
händer (7+ kort med AKQ eller 8+ med AK och dam/knekt — då finns sticken redan,
frö 20260852).
*Bakgrund (Dagens tävling 2026-10-10 bricka 2, 3NT av Väst): Nord ♣4, bordet ♣5,
Syd ♣K — Väst tog ♣A direkt; Syd (sju klöver) fick in sig på ♦8 och körde färgen,
3NT −3. Håller Väst upp är Nord (två klöver) renons: DD 10 stick mot 7.*

### 8.10 Avblockering — gör partnerns kort stora (2026-10-10)
**Ägarens regel:** "räkna spadern som är kvar — man vet att partnern har fem från
början — och släng kneckten så partnerns kort blir stora." När jag ska lägga ett
kort i en färg (följa färg, eller leda den mitt i given) **räknar jag färgen**:
egen hand, den öppna handen, korten som fallit och det budgivningen visat om de
dolda händernas längd (enkelt inkliv = 5+, hoppinkliv = 6+, högfärgsöppning = 5+,
öppningsutspelet i sang = 4+). Jag spelar färgen till slut på **varje fördelning
som räkningen tillåter** och lägger ett **högre kort** än det vanliga valet när
det **aldrig ger färre stick och ibland fler**. Det gäller båda sidor: försvararen
som slänger kneckten under spelförarens dam, och spelföraren som kastar esset
under bordets kung när bordet saknar ingång.
Villkor: bara äkta avblockering — kortet får inte ta ett stick som det vanliga
valet lämnar åt motståndarna (hold-up, ducka och mask avgörs av sina egna regler,
§8.6–§8.9) — och **aldrig i trumffärgen** (trumfen är också värd stöld i andra
färger). Kan räkningen inte utesluta att mitt kort är ett stopp, till exempel
när partnern inte har bjudit färgen och spelföraren kan ha tian, behåller jag kortet.
**Partnern tar sitt stick i sin visade långfärg (felrapport #184, ägarbeslut
2026-12-22).** I sang, när partnern just nu vinner sticket i en färg där
budgivningen visat att han har fler kort än jag får kvar, är blockeringen den
stora risken. Då räcker det att det högre kortet **vinner i summa och är sämre på
högst vart fjärde läge** — kravet "aldrig färre stick" gäller inte här. Exempel:
partnern öppnade svaga 2♥ och tar ♥A, jag har ♥J6 kvar och bordet är renons →
**♥J** (bara spelförarens ensamma tia straffar). Utan visad längd hos partnern
står huvudregeln kvar. *(Källor: bridgebum.com/unblocking_play.php, ACBL, Pavlicek.)*
*Bakgrund (Dagens tävling 2026-10-10 bricka 7, 1NT av Öst efter 1♣–1♠–1NT): Syd
♠J865 spelade ut ♠6, Nord ♠K och ♠A, sedan ♠4 till Östs ♠Q — Syd la ♠8 och
behöll kneckten. Nord har fem spader (inklivet), träkarlen hade en, Syd fyra →
Öst är slut när damen faller, och Nords ♠T9 är stora om Syds kneckt är borta.
Öst släppte in Nord på ♦A: med kneckten slängd 1NT+1, med kneckten kvar +3.*

### 8.11 Fortsättningen av utspelsfärgen — titta på bordet först (2026-10-25, felrapport #105/#106)
När jag som motspelare är inne mitt i given fortsätter jag vår sidas utspelsfärg
(§8) — men först **tittar jag på träkarlens synliga kort** i den färgen. Två vakter:
- **(a) Bordet spelar näst och slår allt jag har** (hans lägsta kort i färgen är
  högre än mitt högsta): sticket är bordets vad jag än lägger, så jag lägger
  **lägsta kortet** och sparar honnören — den växer till ett stick när bordets
  kort är borta. *Exempel (felrapport #105, 3♣ av Väst, bricka 7):* Nord ♥J2 mot
  träkarlens ensamma ♥A — **♥2**, inte ♥J; knekten blir stor över Västs ♥T43 när
  esset fallit. Ägaren: "Spela låg hjärter istället så växer knekt till att bli stor."
  **Har partnern själv bytt färg** (felrapport #202, 2026-12-29) spelar jag i
  stället **partnerns bytesfärg** — hellre det partnern bett om än ett stick
  till bordet.
- **(b) Bordet spelar sist och har färgens styrka** (minst två kort, färgens
  mästare och minst lika många kort som jag): jag leder **inte upp mot den** —
  varje kort där går rakt in i bordets styrka och bordet väljer billigast efter
  att både jag och partnern lagt. I stället fortsätter jag **partnerns senaste
  bytesfärg** (den färg partnern själv bytte till); har partnern inte bytt gäller
  de vanliga utspelsreglerna. *Exempel (felrapport #106, 3NT av Öst, bricka 10):*
  Nord ♠Q7 upp mot träkarlens ♠AJ94 efter Syds ♠5-utspel — double-dummy ger
  spader 0 stick för NS, hjärter/klöver 1. Partnern hade bytt till ♥6 → Nord
  spelar **hjärter**, inte ♠Q. Ägaren: "Nord lägger sin spader dam och gör
  bordets kort stora, det är inte ett bra spel."
Bara ärlig information används: egen hand, träkarlen och korten som fallit.
Vakterna gäller tumregelspelet (fler kort kvar än Monte-Carlo-fönstret); facit
`play-bot-fortsatt-utspelsfarg.test.ts`.

### 8.12 Spelförarsidan i trumf: stöld i den korta trumfhanden först (2026-10-26, fynd T)
När spelförarsidan är inne i ett **trumfkontrakt** och jag ser båda våra händer
tittar jag efter en **stöld i den korta trumfhanden** innan jag drar trumf eller
cashar: är partnern **renons i en sidofärg**, har trumf kvar och **inte fler trumf
än jag**, har vår sida **trumfmajoritet** mot de osedda trumfen, och har jag en
**riktig förlorare** i färgen (högst en nia som inte är
säker vinnare) — då spelar jag förloraren till stöld. En stöld i den korta handen
är ett extra stick (den långa handens trumf ger sina stick ändå); drar jag trumf
först försvinner stölden, och cashar jag först hinner motståndarna saka. En stöld
i den LÅNGA trumfhanden räknas inte (den ger inget extra), och en honnör leds
aldrig till stöld; med fler trumf ute än vi har ihop (svag trumf) avstår jag —
stölden blir lätt en överstöld. *Exempel (frö 20260764, 4♠ av Nord, stick 3):* Syd (träkarlen)
♠QJ94 ♥AT95 ♦K75 mot Nords ♠T86 ♥– ♦964 ♣K9732 — ♥5 till stöld i Nord (DD 8
stick) i stället för att dra trumf med ♠Q (7).
Bara ärlig information: egen hand, träkarlen och spelade kort. Gäller tumregel-
spelet (fler kort kvar än Monte-Carlo-fönstret). Byggd på DD-mätning per
alternativ före bygge (fynd B-riggens dataset, `fyndt-utvardera.probe.test.ts`
kandidat T1d: 6 lägen bättre, 0 sämre på två dataset); facit
`play-bot-stold-korta-handen.test.ts`.
**Stjälhanden fullföljer** (helmätningen S9 visade att ledningen var värdelös
utan detta — stölden togs aldrig): (a) har partnern spelat en förlorare mot min
renons och "vinner" sticket bara tills motståndaren bakom mig lägger (partnerns
kort är inget säkert stick), **stjäl jag** i stället för att saka; partnerns
säkra vinnare stjäls aldrig. (b) En stöld är ett stick i sig: spelförarsidans
tredje hand som är renons **stjäl lågt** och går inte "upp med toppen" (§8.8 är
en färgregel, inte en stöldregel — frö 20260778: ♠J i stället för ♠5 lät
motståndarnas ♠T9 växa). *Frö 20260764, stick 2:* Syd ♥5, Väst ♥2 — Nord stjäl
med ♠2 (DD 10) i stället för att saka ♣2 (8).

### 8.13 Motspel: aldrig en färg till dubbelrenons (2026-11-13, felrapport #117)
Mot ett **trumfkontrakt** spelar försvararen aldrig ut en färg där **både
träkarlen och spelföraren är renons** och båda har trumf kvar. Då stjäl
spelföraren på den ena handen och **sakar en förlorare** på den andra — nästan
alltid ett skänkt stick. Regeln går före "fortsätt utspelsfärgen" (§8) och
gäller även reservutspelet ur längsta färgen: finns en annan färg att spela,
spelas den (trumf eller en sidofärg).
Spelförarens renons kan vara **visad** (hen har redan stulit eller sakat i
färgen) eller **räknad**: alla kort jag inte ser i färgen ryms i det partnern
lovat i budgivningen. *Exempel (2♠ av Nord, Väst öppnade 1♥):* Öst har själv
sex hjärter, partnern lovade fem, bordet hade en och Nord lade ♥A på utspelet —
tretton hjärter, så Nord är renons. Öst inne på ♠A spelar **inte** ♥2 (stöld
i handen, klöversak på bordet) utan byter färg; samma sak för Väst två stick
senare. Bara ärlig information: egen hand, träkarlen, spelade kort och
budgivningens löften. Gäller tumregelspelet (fler kort kvar än Monte-Carlo-
fönstret, där double-dummy-räkningen redan ser stölden). Facit
`play-bot-felrapport-117.test.ts`.

**Stöld på korta trumfhanden (2026-11-24, felrapport #134).** Samma förbud
gäller när **träkarlen är renons** i färgen och kom ner med **högst tre trumf**
— även om spelförarens renons inte är bevisad. Har spelföraren ett kort kvar i
färgen är det en förlorare som nu stjäls gratis på den korta trumfhanden; är
hen renons blir det stöld och sak. Färgen har inget mer att ge försvaret, så
försvararen byter färg. *Exempel (3♠ av Väst):* Nord spelar ut ♥8 från
♥K-10-8-5, Syd tar ♥A och vänder med hjärter till Nords kung; bordets ♥D-4 är
slut och bordet har ♠D-8-3. Nord spelar **inte** en tredje hjärter. Undantag:
partnern har **visat renons** i färgen och sitter efter bordet — då kan hon
stjäla över. Har bordet fyra trumf eller fler gäller regeln inte (då kan det
vara rätt att korta bordets trumf). Facit `play-bot-felrapport-134.test.ts`.

**Undantaget: ofarlig dubbelrenons (2026-12-25, felrapport #192, ägarbeslut).**
Stöld och sak är bara en gåva när saken tar bort en förlorare. Försvararen på
utspel spelar därför **hellre** dubbelrenonsen än öppnar spelförarens enda
sidofärg när alla fyra villkoren är uppfyllda:
1. spelförarens hand är **färdigräknad** färg för färg (visade renonser,
   budgivningens löften och antalet kort som är kvar);
2. spelförarens och träkarlens alla kort utanför trumf sitter i **en och samma
   färg, lika många i båda händerna**;
3. **ingen försvarare har lika många kort** i den färgen (annars stjäls sista
   ronden efter saken), och partnern har minst ett;
4. du håller inte färgens högsta kort (då tar du det).

*Exempel (6♠ av Syd):* spelföraren har rensat hjärter och klöver och släpper in
Väst, som har ♥K103 ♦104 kvar. Bordet har ♠8 ♦Akn82. Öst sakade på andra
trumfen (Syd hade fem spader), Syd har stulit hjärter och klövern är
färdigräknad — Syd har alltså ♠D och fyra ruter. Väst spelar **hjärter**:
saken ur en fyra-mot-fyra-färg ändrar ingenting, och spelföraren får själv
hitta ruterdamen. ♦10 hade löst färgen åt honom (knekten på, och nian och
åttan står efter kungen och esset). Är ett enda villkor inte uppfyllt gäller
förbudet som vanligt. Facit `play-bot-felrapport-192.test.ts`.

### 8.14 Motspel: esset i egen bjuden färg, sedan en till (2026-11-25, felrapport #134)
När utspelsfärgen är död enligt §8.13 och försvararen har **esset i en färg
hen själv bjudit** (naturligt, med fem kort eller fler), **dras esset** — och
nästa gång försvararen är inne **fortsätts färgen** med lägsta kortet.
Tanken: partnern kan vara kort i färgen och få en stöld (ägarbeslut
2026-11-25: "spela ruter ess och sen fortsätta i ruter"). *Exempel (3♠ av
Väst, Nord klev in med 2♦):* Nord har ♦A-7-5-3-2, bordet ♦K-9-4. Nord drar
♦A och spelar ♦2 — Syd hade singel ruter och stjäl. Regeln gäller inte om
partnern har visat renons i trumf. Bara ärlig information: egen hand och egna
bud. Facit `play-bot-felrapport-134.test.ts`.

### 8.15 Motspel: lika lång som bordet (2026-12-16, felrapport #154)
När du måste saka som försvarare och träkarlen har **tre kort eller fler** i en
färg där du har **lika många** och kan slå bordets lägsta: **behåll färgen** och
saka ur en annan. Annars blir bordets sista kort ett stick. Har du redan färre
kort än bordet gäller regeln inte, och ett kort som är färgens högsta ospelade
sakas aldrig för regelns skull. *4♠ av Nord: bordet har ♥A73 kvar, Väst ♥QT4 och
♣K7. Väst sakar klöver två gånger och behåller ♥QT4 — hjärterdamen tar ett stick
(förr gick ♥4 och bordets ♥7 blev det tolfte sticket).* Bara ärlig information:
egen hand och träkarlen.

### 8.16 Motspel: tre regler ur felrapporterna #160, #162 och #163 (2026-12-16)
**Vänta med trumftopparna bakom bordet (#160).** Har du trumfvinnare och
dessutom en lägre trumf som bara slås av trumf som ligger **synliga på bordet**,
drar du inte topparna — de springer inte bort. *Nord ♥AKT bakom bordets ♥J874:
drar Nord ess och kung blir bordets knekt stick över tian. Väntar Nord måste
spelföraren själv röra färgen och Nord får alla tre.*

**Dubbelrenons även sent i given (#162).** §8.13 gäller i alla lägen: aldrig en
färg där både träkarlen och spelföraren är renons (utom den färdigräknade,
ofarliga dubbelrenonsen i §8.13). Det räknas också när bordet
saknar trumf — då stjäl spelföraren i handen och bordet sakar en förlorare. Inte
ens partnerns sak (Lavinthal) lyds in i en dubbelrenons.

**Partnerns långfärg i sang spelas tillbaka (#163).** Har partnern **lovat fem
kort** i en färg i budgivningen och själv **spelat färgen**, spelar du den
tillbaka när du kommer in — före ett ensamt ess i en annan färg. Två kort kvar:
det högsta först; tre eller fler: det lägsta. *Syd för över till hjärter, spelar
♥2 till Nords dam: Nord spelar ♥T tillbaka, inte ♦A.*

**Handbilden läser konstgjorda bud rätt.** Överföringen över 1NT/2NT visar fem
kort i färgen ovanför (inte den bjudna), och Michaels-cuen visar 5-5. Förr lästes
*1NT–2♦* som ruter, och bottarna räknade partnerns hand fel i motspelet.
Facit: `play-bot-felrapport-160-163.test.ts`.

### 8.17 Motspel: färgbytet går till partnerns bjudna färg (2026-12-18, felrapport #166)
När utspelsfärgen är död enligt §8.13 och du måste byta färg: har **partnern
bjudit en färg** i budgivningen spelar du **den** — inte din egen längsta
sidofärg. Undantag: motståndarna har också bjudit färgen, eller träkarlen är
renons där och har trumf kvar. *3♣ av Nord, Öst klev in med 2♥: Väst har vunnit
två spaderstick och bordet är renons i spader. Väst spelar ♥T (från ♥T9) genom
spelförarens ♥K8 — två hjärterstick och en bet (förr ♦4 från ♦Q74 in i bordets
♦KT832).* Bara ärlig information: egen hand, träkarlen och buden.
Facit: `play-bot-felrapport-166.test.ts`.

### 8.18 Motspel: esset i andra hand mot lillslam (2026-12-22, felrapport #180)
Spelföraren leder ur handen mot träkarlen, jag sitter näst med esset, och **alla
honnörer i färgen (K–10) syns eller är spelade** — mina, bordets eller redan
fallna. Då har spelföraren inget att gissa: att krypa vinner inget stick, det ger
bara bort ett till. Mot **lillslam** tar jag esset. Finns en osedd honnör (damen
dold bakom bordets K-kn) står "andra hand lågt" kvar, och regeln gäller varken
mot utgång eller i trumffärgen. *6 sang av Väst: Väst spelar ♥6 mot bordets
♥KJ104, damen föll i första sticket. Nord med ♥A5 tar esset — tolv stick i
stället för tretton.* Regeln saknar direkt källstöd (Larry Cohen: esset i andra
hand är oftast fel, eftersom spelföraren ska få gissa); den gäller därför bara
när ingen gissning finns. Facit: `play-bot-felrapport-180.test.ts`.

### 8.19 Motspel: stöld i partnerns färg (2026-12-29, felrapport #202)
I ett **trumfkontrakt**: partnern har **lett en sidofärg och spelat högt, sedan
lågt** i den — en dubbelton. Är jag inne **räknar jag färgen**: är exakt **ett
kort osett** (inte i min hand, inte på bordet, inte spelat) hade partnern två
kort och är renons, och det sista kortet sitter hos spelföraren. Då spelar jag
färgen **till stöld**, före cash och före fortsättningen av utspelsfärgen.
- Stölden **räknas, den gissas inte**: med två eller fler osedda kort kan
  partnerns högt-lågt vara fyra kort, och regeln gäller inte. Lågt-högt visar
  udda antal — ingen stöld.
- Partnern måste **kunna ha trumf kvar**, och bordet får inte kunna stjäla före.
- **Kortet jag spelar är färgpreferens** (§8.1): min **högsta** hacka ber om den
  **högre** av de två andra färgerna tillbaka, min **lägsta** om den **lägre** —
  dit där jag har en säker ingång. Utan ingång lägger jag lägsta kortet.

*4♠ av Väst: Syd drar ♦A-K, byter till ♥kn (som står) och fortsätter ♥2 till
Nords kung. Nord har ♥764 kvar, bordet ♥10, och bara ♥A är osett. Nord spelar
**♥4** till Syds stöld — lägsta hjärtern ber om klöver, där Nord har esset.
Ägaren: "Tydlig signal till hjärter stöld."* Källor: högt-lågt från dubbelton ber
om stöld (Larry Cohen), kortet man ger stölden med är färgpreferens (bridgebum).
Facit: `play-bot-felrapport-202.test.ts`.

## 9. Ändringslogg
- **2027-01-02 — efter vårt straffpass: oavsett vem som öppnade + preferens på
  4-läget (§5.9, ägarbeslut vid genomgången av detaljvalen i #187).** Regeln
  "de spelar aldrig odubblat" gällde bara efter vår 1-öppning; nu också när de
  öppnade 1 i färg och vår dubbling av öppningsfärgen fick stå (förr passade
  Syd 2♣ med ♣AKQ, och en bot tog ut partnerns straffdubbling). Sista hand ger
  preferens till partnerns färg också på 4-läget med fyra kort (förr X på två
  små). Facit `auction-felrapport-187.test.ts`.
- **2026-12-31 — singel-ess/kung ger inga korthetspoäng efter Jacoby 2NT (§4.1,
  ägarbeslut vid genomgången av detaljvalen i #193).** Principen från 2026-12-28
  ("en singel A/K räknas inte två gånger") gällde bara mot öppnarens 3♥/3♠; nu
  gäller den mot alla öppnarens Jacoby-återbud. Byggt smalt: bara
  korthetspoängen för singel-A/K stryks, övriga stödpoäng står kvar. Facit
  `auction-felrapport-193.test.ts` (frö 20280063: 15 hp med singel-ess passar
  minimum 4♥).
- **2026-12-30 — straffdubblingen av deras 3 sang när partnern har utspelet
  (§7.11, ägarbeslut vid genomgången av detaljvalen i #203).** Fem säkra stick
  utan håll i deras färg dubblas också när partnern spelar ut, om sticken nås
  via min bjudna färg (en färg, esset där, partnern utan egen färg). Förr
  passade handen. 25+ tillsammans med partnerns öppning i färg står kvar
  (bekräftat). Facit `auction-felrapport-203.test.ts`.
- **2026-12-29 — straffdubbling av deras 3 sang (felrapport #203, §7.11,
  ägarbeslut).** Med 20+ hp själv, eller 25+ tillsammans med partnerns öppning,
  och håll i varje färg de visat dubblas deras 3 sang för straff. Fem säkra
  stick utanför deras färg räcker med färre poäng (utan håll bara med eget
  utspel). Förr saknades
  regeln: budhjälpen rådde pass med 20 hp och fyra ess, och en passad hand med
  6 hp flydde till 3 sang eftersom ingen dubblade. Facit
  `auction-felrapport-203.test.ts`.
- **2026-12-29 — stöld i partnerns färg (felrapport #202, §8.19 + §8.11 a).**
  Har partnern lett en sidofärg och spelat högt-lågt, och färgen är räknad (ett
  osett kort), spelas den till stöld; kortet är färgpreferens. Vinner bordet
  utspelsfärgen vad jag än lägger spelas partnerns bytesfärg i stället. Förr
  fortsattes utspelsfärgen rakt in i bordets mästare. Facit
  `play-bot-felrapport-202.test.ts`.
- **2026-12-28 — höjningen på tre kort bara i ozon (felrapport #195, §5.8,
  ägarbeslut).** Bjuder de vidare över partnerns påtvingade svar på din dubbling
  tävlar du med 18+ hp och tre kort bara i ozon — då också till 4♥/4♠. I zon
  passar du. Förr bjöds höjningen oavsett zon, men aldrig till utgång. Facit
  `auction-felrapport-188-195.test.ts`.
- **2026-12-28 — splinterns tak 13 hp + Jacoby-svararen räknar hp (§4.1,
  ägarbeslut, felrapport #193).** Splintern är den begränsade handens bud:
  14+ hp med en singel svarar Jacoby 2NT, en renons splintras fortfarande
  oavsett styrka. Mot öppnarens 3♥/3♠ (16+) räknar Jacoby-svararen hp:
  12–14 avslutar i 4M och öppnaren tar över, 15+ frågar själv. Rättat samtidigt:
  essfrågan efter splinterreläet gäller öppningsfärgen, inte kortfärgen.
  Facit `responses.test.ts`, `auction-felrapport-193.test.ts`,
  `auction-splinter-rkc-trumf.test.ts`.
- **2026-12-26 — tre kort i partnerns påtvingade färg (felrapport #195, §5.8,
  ägarbeslut).** Står svaret på din dubbling kvar passar du med tre kort.
  Bjuder de vidare över svaret tävlar du med billigaste höjningen på 18+ hp
  (ej krav). Förr passade handen alltid med tre kort.
- **2026-12-26 — en höjd högfärg viker aldrig för en lågfärg (felrapport #196,
  §6.1, ägarbeslut).** Rättar läsningen från 12-25, som lät essfrågan gälla
  rutern efter 1♦–1♠–2♠–3♦–4♦–4NT. Spadern är trumf: 3♦ är utgångsförsök, 4♦
  kontrollbud och 4NT frågar i spader. Budförklaringarna av 3♦, 4♦ och 4NT
  säger nu det.
- **2026-12-25 — felrapport #192: ofarlig dubbelrenons (§8.13, ägarbeslut).**
  Försvararen spelar hellre en färg till stöld och sak än öppnar spelförarens
  enda sidofärg, när spelförarens hand är färdigräknad, sidokorten sitter lika
  långt i en färg hos spelföraren och träkarlen, och ingen försvarare har lika
  många kort där. Förr förbjöd §8.13 dubbelrenonsen utan undantag (6♠: Väst
  vände ♦10 från ♦104 och löste rutern). `harmlessRuffSluffLead` i
  `play-bot.ts`. Lås: play-bot-felrapport-192.test.ts.
- **2026-12-25 — felrapport #197: de dubblar vår svaga tvåa (§7.8 b,
  ägarbeslut).** Med tre korts stöd och under 13 hp höjs spärren (3x) i stället
  för redubbling; XX behålls utan stöd och med 13+. Förr redubblade varje hand
  med 10+ hp. Lås: auction-felrapport-197.test.ts.
- **2026-12-25 — tre små rättningar (felrapport #188, #195, #196):** stöd-cuen
  i deras färg bjuds aldrig förbi utgången (§7.3) · partnerns svar på din
  dubbling lovar noll hp och fyra kort också när de redubblar eller bjuder
  vidare — ingen cue, ingen höjning på tre kort (§5.8) · svaret på essfrågan
  räknas i den färg budförklaringen anger när paret enats om två färger (§6.1).
- **2026-12-23 — öppnaren tar över som kapten med slamvärden (felrapport #189,
  §6.2, ägarbeslut):** utan fler kontrollbud under utgång räknar öppnaren egen
  hp mot partnerns visade minimum; 31+ och högst en okontrollerad sidofärg → 4NT
  i stället för avslut. Gäller alla kontrollbudsronder där svaret har ett
  uttalat golv. Förr: 2♣–2♥–3♥–4♣–4♥ med 24 hp, pass.
- **2026-12-23 — dubbling av ett kontrollbud/essfrågesvar är utspelsmarkering
  (felrapport #193, §6.2, ägarbeslut):** dubblarens partner passar (också över
  XX), den dubblade sidan bjuder vidare som om dubblingen inte fanns och
  redubblar aldrig för att spela där. Förr: XX ur sunt förnuft-lagret och flykt
  till 5♣ på 2 hp.
- **2026-12-23 — passad hands nya färg är naturlig och ej krav (felrapport #190,
  §5.2, ägarbeslut):** P–1♥–1♠–2♦–3♣ lästes som rondkrav och öppnaren rebjöd
  3♥; nu passar öppnaren med två eller fler kort i färgen.
- **2026-12-23 — 5 hp svarar med femkorts högfärg och kort i partnerns färg
  (felrapport #191, §4.1/§4.2, ägarbeslut):** exakt 5 hp, femkorts högfärg på
  1-läget och singel/renons i öppningsfärgen → 1♥/1♠ i stället för pass.
- **2026-12-23 — Gerber störd av ett inkliv (felrapport #194, §6.4, ägarbeslut):**
  kliver de in på 4-läget över vår Gerber-fråga svarar partnern pass = 0 ess,
  X = 1, billigaste budet = 2, nästa steg = 3; frågaren bjuder alltid vidare.
  Förr saknades regeln och svaret blev 5♣ "stöd i klöver" med tre ess.
- **2026-12-22 — mot slam: utspelet och esset (felrapport #180, §8.3, §8.18,
  ägarbeslut).** Mot 6/7 sang leds passivt, aldrig från en honnör om en färg utan
  finns · konstgjorda sangsvar (Stayman, överföring, Texas) räknas inte som
  motståndarnas färg vid utspelet · mot lillslam tar försvararen esset i andra
  hand när alla honnörer i färgen syns eller är spelade.
- **2026-12-22 — motspelet: fyra regler ur felrapporterna #175, #177 och #184
  (§8.3, §8.6, §8.7, §8.10, ägarbeslut).** Esset leds också i partnerns färg mot
  trumfkontrakt · tredje hand lägger högt över en osedd lucka (K-kn → K när
  damen inte ligger på bordet) · försvararen tar sina säkra stick när de räcker
  till bet, inte bara när ett fattas · avblockering under partnerns vinnare i
  hans visade långfärg i sang räcker att vinna på klart flest fördelningar.
- **2026-12-22 — de flyr efter vårt straffpass (felrapport #187, §5.9,
  ägarbeslut):** varje senare dubbling är straff, pass i första hand är krav
  t.o.m. 3-läget, sista hand passar aldrig. Första hand dubblar med fyra kort
  eller tre med två honnörer; sista hand med tre kort, annars preferens.
  Facit: `auction-felrapport-187.test.ts`.
- **2026-12-22 — öppnarens sena dubbling av deras utgång = straff (felrapport
  #186, §7.4):** 1♦–(2♣)–P–(2♦)–P–(3♣)–P–(5♣)–X lästes som återöppningsdubbling
  med krav, så partnern tog ut i 5♥ på 1 hp. Har öppnaren redan passat en gång
  och de bjuder utgång är dubblingen straff och partnern passar.
- **2026-12-22 — öppnarens dubbling = "välj högfärg" (felrapport #185, §7.4,
  ägarbeslut):** efter 1m–(y)–X–(z) dubblar öppnaren med 4-4 i högfärgerna i
  stället för att bjuda den ena. Negativ-dubblaren svarar med fyrkorts högfärg
  först (förr sang med stopp före en fyrkortsfärg) och svarar även över deras
  redubbling — förr pass utan regel, så 3♣ redubblat blev slutbud. Öppnaren
  höjde dessutom svaret till utgång på 11 hp; nu pass.
- **2026-12-21 — öppnarens svar med 2-2 i partnerns färger (felrapport #181,
  §7.8, ägarbeslut):** efter partnerns upplysningsdubbling över deras
  2-lägesinkliv bjuder öppnaren 2NT med stopp, annars egen färg igen, i stället
  för 3♣ på två kort. Dubblaren tar ut 2NT med femkortsfärg. Budlådan
  förklarade 2NT som "18–19 balanserad".
- **2026-12-21 — essvaret räknar bara VISAD trumflängd (felrapport #174, §6.1):**
  1♥–1♠–3♥–4NT besvarades 5♠ ("med trumfdam") utan dam: partnerns längd
  räknades som 3 fast hjärtern aldrig höjts, och sju egna blev "tio kända".
  Golvet 3 gäller nu bara när partnern höjt färgen eller trumfen är
  överenskommen; annars 0 (`partnerShownTrumpLength`).
- **2026-12-21 — reservraden höjer inte en avgjord auktion (felrapport #181,
  #182; §7.1, §7.8):** (1) partnerns utgångsbud i färg höjs aldrig ur
  reservraden `partner-färg` — beslutat pass, även dubblat (Nord bjöd 5♠ över
  4♠ X). (2) Advancerns hopp till utgång i egen färg är till spel, ingen
  fit-jump (inklivaren bjöd 5♦ över 4♠). (3) `partnerJumpOvercalled` gäller bara
  vår sidas första bud. (4) Dubblaren passar öppnarens svar på
  upplysningsdubblingen även när de dubblar det (Nord bjöd 5♣ över 3♣ X).
- **2026-12-21 — dubblad överföring efter 2NT-inklivet (felrapport #173, §7.7,
  ägarbeslut):** sangbjudaren fullföljer alltid, även dubblad (förr saknades
  regel och 3♦ dubblat kunde passas ut). Spärröppnarens partner dubblar deras
  överföring med 12+ hp = värden; öppnaren bjuder då om sin färg på 3-läget av
  skyldighet och dubblaren passar. Advancern "höjer" inte längre den fullföljda
  färgen över deras bud (Nord bjöd 4♥ på 6 hp). Ny modul `dubblad-overforing.ts`.
- **2026-12-21 — spärröppnaren är tyst tills partnern bjudit (felrapport #173,
  §3, ägarbeslut):** Väst dubblade 2NT på eget initiativ efter sin svaga 2♠.
  Budet kom ur resonemangslagret, inte ur en regel. Lagret tänker inte längre åt
  den som öppnat med svag tvåa eller spärr på tre-/fyrläget så länge partnern
  bara passat (`vardAttTanka` i `resonemang.ts`).
- **2026-12-21 — systems on även efter balanserande och dubblat 2NT-inkliv
  (felrapport #173, §7.7, ägarbeslut):** Nord satt kvar i 2NT dubblat med sex
  hjärter – systems on gällde bara det direkta, odubblade inklivet. Nu gäller
  överföringarna även i balansering (12–15) och som flykt efter dubbling;
  Puppet/3NT från 11 hp i balansering. Sexkortsfärg till utgång kräver nu poäng
  (5+ direkt, 8+ balansering; förr 4M oavsett). Den gamla regeln "11+ → 3NT"
  mot balanserande 2NT ersätts (12 hp med trekorts högfärg går via 3♣).
- **2026-12-21 — preferens efter överföring + andra färg (felrapport #183, §4.3,
  ägarbeslut):** efter 1NT–2♦–2♥–P–(2♠)–P–P–3♣ passade öppnaren med tre hjärter
  mot visade fem – regeln saknades. Nu 3 i överföringsfärgen med minst lika
  många kort där, annars pass.
- **2026-12-21 — inbjudan i öppnarens andra färg (tyck till #159, §5.2):** efter
  1♣–1♥–1♠–3♠ bjöd öppnaren 3NT på 13 hp – regeln saknades. Nu antar öppnaren
  med 14+ stödpoäng (4♠), annars pass.
- **2026-12-18 — dubbling + egen färg är inte krav (felrapport #170, §7.4,
  ägarbeslut):** advancern bjöd 1♠ på tre små och 3 hp över P–(1♣)–X–(P)–1♦–(P)–1♥.
  Nu: utan stöd pass med under 6 hp; med stöd 0–3 pass, 4–7 inbjudan, 8+ utgång
  (förr enkel höjning 0–3 och utgång från 7). Dubblaren hoppar en nivå med 20+ hp.
- **2026-12-18 — inkliv över vår 2NT-öppning (felrapport #169, ny §4.3c,
  ägarbeslut):** 2NT–(3♦) passades ut med 30 hp – regeln saknades. Nu: X =
  fyrkorts högfärg 5+ hp, 3♥/3♠ = femkortsfärg och krav, 3NT till spel, pass
  0–4 hp, och öppnaren väcker med X.
- **2026-12-18 — en förnekad kontroll stoppar slammen (felrapport #165, §6.2,
  ägarbeslut):** kaptenen frågade 4NT på poängen även när partnern hoppat över
  en färg i kontrollbudsronden och kaptenen själv saknade kontroll där. Nu
  stannar kaptenen i utgång utan kontroll eller kung i den förnekade färgen.
  Ändrar "man behöver inte ha alla kontroller för att bjuda 4NT" (2026-10-04) i
  just det läget; ett avslut i utgång förnekar ingenting. Det gamla låset frö
  20260932 (♣T3 mot förnekad klöver) bjuder nu 4♥ i stället för 6♥. Facit
  `auction-felrapport-165-nekad-kontroll.test.ts`.
- **2026-12-18 — fem felrapporter (#166, #167, #168, #171, #172):** (1) **#171,
  §6.2:** 4 i den satta lågfärgen lästes som "utgång", så kontrollbudet efter
  *1♥–2♦–3♦–4♦* passades och bottarna stannade i 4♥ med 36 hp — nu öppnar
  öppnaren kontrollbudsronden och 4-lägesbuden är kontrollbud. (2) **#172, §5.9
  (ägarbeslut):** höjning från den som passade öppningen visar under 6 hp —
  19+ bjuder in, annars pass. (3) **#167, §7.3:** partnerns ombud av en färg jag
  passat på är kämpande, inget hopp till utgång. (4) **#168, §4.1:** Jacoby 2NT
  är utgångskrav även över inkliv — 4M bjuds (strukturen med extra styrka är en
  öppen ägarfråga). (5) **#166, §8.17:** försvararens färgbyte går till
  partnerns bjudna färg. Facit `auction-felrapport-167-172.test.ts`,
  `play-bot-felrapport-166.test.ts`.
- **2026-12-17 — inklivarens återbud efter advancerns 1NT (felrapport #161, §7.1):**
  pass med jämn femkortsfärg · 2 i egen färg = sex kort, slutbud · 3 = sex bra kort
  och 14–16 hp, inbjudan · 4♥/4♠ = sju kort och 12+ hp · ny lägre färg = fyra kort,
  inte krav. Regeln saknades (♠AKJ9832 ♥– ♦K742 ♣Q5 passade 1NT).
- **2026-12-16 — motspelet (felrapport #160, #162, #163, §8.16):** trumftoppar
  bakom bordets synliga honnör dras inte · dubbelrenons undviks även sent i given
  och när bordet saknar trumf · partnerns bjudna och spelade femkortsfärg i sang
  spelas tillbaka · handbilden läser överföringar och Michaels som de färger de
  visar.
- **2026-12-16 — spärrens färgkvalitet (felrapport #148, §4.6):** 3-lägesspärr i
  första och andra hand kräver två av de tre högsta eller tre av de fem högsta
  honnörerna; tredje hand som förut. 3NT över 3♣/3♦ kräver honnör och två kort i
  partnerns färg samt stopp i alla tre sidofärgerna (förr räckte en jämn hand).
  Facit: `auction-felrapport-148-sparr.test.ts`.
- **2026-12-16 — tre ägarbeslut efter felrapporterna #151, #152 och #155:**
  **Lebensohl över deras 2♥/2♠** på vårt 1NT (§7.5) — 2NT = relä till 3♣, direkt
  färg på 3-läget = utgångskrav, "långsamt visar stopp", X = upplysning som
  öppnaren får straffpassa; ersätter värde-X:et, 3-lägesöverföringarna och den
  naturliga 2NT-inbjudan över högfärgsinkliven · **svararens pass och X över
  inklivet på stark 2♣** (§7.9) — pass = svag eller inget bra bud, X = straff,
  öppnarens färgbud efter passet är krav · **kravpass** (ny §7.10) — vi passar
  aldrig ut deras bud över vår frivilliga utgång odubblat. Källor: Bridgebum
  (Lebensohl, Strong 2♣), Wikipedia, Larry Cohen. Facit
  `auction-felrapport-152-lebensohl.test.ts`, `auction-felrapport-151-pass-x.test.ts`
  och `auction-felrapport-155-kravpass.test.ts`.
- **2026-12-16 — nio felrapporter (#145–#147, #149, #151, #153, #154, #157, #158):**
  DONT-bjudaren passar partnerns val (§7.6) · stöddubblarens preferens och
  negativ-dubblarens preferens även dubblat (§7.4) · Gerber besvaras alltid (§6.4) ·
  fritt färgbud över störd 2♣ är utgångskrav (§7.9) · preferensen efter
  återöppningsdubblingen bjuds bara in (§5.9) · sjukorts lågfärg med kortfärg passar
  inte 1NT (§5) · Michaels-bjudaren passar preferensen även i konkurrens (§7.2) ·
  försvararen håller lika många kort som bordet (§8.15). Facit
  `auction-felrapport-145-158.test.ts` och `play-bot-felrapport-154.test.ts`.
- **2026-12-13 — förklaringen av öppnarens cue i konkurrens (§5.8, rapport #144):**
  "extra styrka utan ett klart naturligt bud, lovar inget stöd — välj utgång" i
  stället för "stark höjning av partnerns färg". Budet är oförändrat. Facit
  `auction-felrapport-144.test.ts`.
- **2026-12-10 — kontrollbudet efter Bergen/Drury (§6.2, förslag #143):** en konstgjord
  höjning sätter trumfen, så 1♥–3♦–4♣ är ett kontrollbud som partnern svarar på
  (förr pass). Kontroll = ess, kung-dam, singel eller renons, oavsett längd. Facit
  `auction-felrapport-143.test.ts`.
- **2026-12-08 — förklaringen av X på konstgjorda sangsvar (§7.6):** "längd och
  honnörer i färgen" i stället för upplysnings-, negativ eller återöppningsdubbling.
  Facit `auction-x-sangsvar.test.ts`.
- **2026-12-08 — fem hål ur felrapporterna:** negativ-dubblarens slamport (§7.4) ·
  öppnarens svar på 5-5-inbjudan och deras X efter 1NT-svaret (§4.3) · hela systemet
  efter direkt 1NT-inkliv (§7.1) · den kooperativa dubblingens förklaring säger
  "längd eller honnörer". Facit `auction-fem-hal.test.ts`.
- **2026-12-08 — fyra ägarbeslut ur felrapporterna #135–#142:** 1NT–3♣/3♦ byggt
  (§4.3) · svaren på balanseringens 1NT tre hp högre och 3M på ny färg efter
  överföringen (§4.3/§7.1) · inkliv efter 2♣ och svar (§7.9) + Gerber efter
  negativ dubbling (§6.4) · längsta högfärgen mot DONT 2♥ (§7.6). Facit
  `auction-felrapport-135.test.ts` och motsvarande för de andra numren.
- **2026-12-08 — dubbling i splinterlinjen (§4.1, felrapport #136/#140):** deras X
  av splintern, reläet eller kortfärgen läses som pass, linjen fortsätter ostört.
  Facit `auction-felrapport-136-140.test.ts`.
- **2026-12-05 — färgpreferens efter attityden + motspelsträningen (§8.1/§8.5):**
  ägarbeslut 2 från 12-04 byggt: i trumf säger andra kortet i partnerns
  fortsatta färg vilken färg man vill ha (Lavinthals gränser, dam eller bättre).
  Bottarna ger, läser och lyder den; kortet läses inte längre som attityd en gång
  till. I sang inget. Facit `play-bot-fargpreferens.test.ts`. Samma dag: sidan
  Motspel (`/motspel`) med sex teman — utspel, attityd, räkning, sak, färgpreferens,
  fortsätt eller byt — där botens eget kort är facit.
- **2026-12-04 — fyra ägarbeslut om markeringar och utspel (§8.1/§8.3/§8.5/§8.7):**
  (1) utspelet läses bara i sang — mot trumf inte alls (oförändrat, nu i boken);
  (2) färgpreferens efter attityd byggs i träningssteget, boken säger ärligt att
  bottarna inte gör det än; (3) §8.7 hårddragningen (träkarlens sista kort →
  ta mästaren) gäller bara i trumf — i sang gav den ♥A framför Syds ♥K (frö
  20260828), facit `play-bot-satt-kontraktet.test.ts`; (4) längdgränsen för
  uppmuntran i sang, fyra kort, bekräftad.
- **2026-11-25 — esset i egen bjuden färg, sedan en till (§8.14, felrapport #134):**
  efter färgbytet i §8.13 valde Nord ♣6; ägarens besked är ruter ess och mer
  ruter (partnern kan vara kort). Ny regel för försvararen med ess i egen
  bjuden femkortsfärg. Facit `play-bot-felrapport-134.test.ts`.
- **2026-11-24 — 2M-inbjudans förklaring säger gränsen (§4.1, förslag #133):**
  texten "öppnaren passar med minimum, utgång med 15+" lästes som hp, och en
  12 hp-öppnare (15 med fördelning) undrade varför motorn bjöd 4♥. Regeln är
  oförändrad; förklaringarna säger nu "15+ med fördelning". Facit
  `auction-forslag-133.test.ts`.
- **2026-11-24 — ingen stöld på korta trumfhanden (§8.13, felrapport #134):**
  Nord spelade en tredje hjärter fast bordet var renons med tre trumf (3♠ av
  Väst, bricka 6) — bordet stal och spelföraren sakade en ruter. §8.13 gällde
  bara när BÅDA motståndarna var renons; nu räcker det att träkarlen är renons
  med högst tre trumf. Facit `play-bot-felrapport-134.test.ts`.
- **2026-11-24 — färgbytet i sang kräver en lucka (§8.5):** mätgivarna 20260752
  (♦K från K-D-kn-10-7, bytte till spader) och 20260798 (♣D-9-8 kvar, bytte till
  spelförarens ruter) gav spelföraren ett stick var. Nu byter utspelaren i sang
  bara när ett osett kort ligger mellan de två högsta korten i färgen, och
  bytesfärgen undviker färgen spelföraren själv spelat. Facit
  `markering-byt-farg.test.ts` ("TÄT färg").
- **2026-11-24 — utspelaren lyder partnerns avskräckning (§8.5, ägarbeslut):**
  trumfkontrakt = byt färg direkt (men ta träkarlens ensamma honnör med toppen);
  sang = byt efter honnörsutspel, fortsätt en hacka från lång färg. Bytesfärgen:
  egen sekvens, igenom bordets brutna honnörer / upp mot bordets svaghet, hellre
  objuden. `partnerAvskrackteUtspelet` (`signal-decode.ts`),
  `bytesfargEfterAvskrackning` (`play-bot.ts`), `ReasonedOpts.motstandarfarger`.
  Facit `markering-byt-farg.test.ts`.
- **2026-11-24 — bottarna läser uppmuntran och räkning (§8.5, inventeringen):**
  förr lästes bara "bevisligen lägsta kortet = ingen dam", med kända luckor
  (D-2, D-10-2). Nu kör läsaren samma regel som den som markerar
  (`foljBetydelse`/`foljKort` i `signals.ts`, delad med `defensiveFollowSignal`)
  på varje tänkt hand i Monte-Carlo-samplaren (`markeringStammer`,
  `SeatConstraint.markeringar`): en hand som hade lagt det motsatta kortet
  stryks. Läser attityd (dam+, kort färg i trumf, längd i sang) och räkning
  (jämnt/udda, aldrig i trumf); tvingade kort och mellankort läses inte. Bara de
  fem första sticken. Det gamla HP-taket är borttaget. Facit
  `markering-lasning.test.ts`.
- **2026-11-23 — ingen räkning i trumffärgen (§8.5, ägarbeslut):** med rättvänd
  markering började en dubbelton högt även i trumf — ♥9 ur 9-2 under
  spelförarens trumfess (frö 20260753), ♠8 ur 8-3 (frö 20260819). Nu följer
  försvararen med sitt lägsta i trumffärgen. Test: `markering-rattvand.test.ts`.
- **2026-11-23 — MARKERINGARNA ÄR RÄTTVÄNDA (§8.1, ägarbeslut):** boken och
  bottarna spelade omvänd markering sedan 2026-06-26. Fel riktning — nu gäller
  **högt = uppmuntrar, lågt = avskräcker** och **högt-lågt = jämnt antal**.
  Lavinthal-saken är orörd. Vänt på alla fyra ställen: kodarna (`signals.ts`),
  läsningen (`signal-decode.ts`: spelarens bevisligen lägsta kort förnekar dam+),
  rondgenomgångens förklaringar och bottarnas motiveringar. Test:
  `markering-rattvand.test.ts`.
- **2026-11-23 — uppmuntran med längd i sang (§8.5, ägarbeslut):** mot partnerns
  honnörsutspel i sang uppmuntrar fyra kort eller fler, oavsett honnörer
  (♣kn-6-4-3-2 mot ♣A → sexan; frö 20260828 där Väst gav upp en färg försvaret
  hade tio kort i). Fyra-kortsgränsen var Claudes förslag — bekräftad av
  ägaren 2026-12-04.
- **2026-11-23 — uppmuntran med honnör i kort färg (§8.5, ägarbeslut):** åttan
  ur D-8-2. Gardregeln sparade de två högsta korten, så bara tvåan var fri.
- **2026-11-23 — tian är topp av sekvens (§8.3, ägarbeslut):** tian spelas ut
  från 10-9-8 och 10-9-x. Förr krävdes knekt i toppen, och 10-9-8 gav åttan.
- **2026-11-23 — facit-lösaren: kort i det pågående sticket skiljer likvärdiga
  kort (appens dubbel-dummy-lösare, `dds.ts`):** två kort i samma hand räknades
  som likvärdiga när bara stickets egna kort låg emellan dem (♠K och ♠10 med ♠D
  i sticket) — lösaren prövade då bara det högre och missade att lägga under.
  Hittat när Monte-Carlo-jämförelsen mot den snabba lösaren gick isär.
  Test: `dds.test.ts`.
- **2026-11-23 — slaskkortet: fria hackor i kort färg utan honnör eller tia
  (§8.5, ägarbeslut):** i en färg på tre–fyra kort sparas de två högsta korten
  bara när färgen har en honnör eller tia att garda. Annars är alla hackor fria,
  så ♣8 ur 8-7-5 kan bära en hög markering (frö 20260752: Syd kunde förr inte
  be om spader). Test: `markering-gard-och-sak.test.ts`.
- **2026-11-23 — en låg sak är ett tips, ingen order (§8.5, mätningen efter
  markeringsinventeringen):** bara en HÖG Lavinthal-sak går före fortsättningen
  av utspelsfärgen. En låg sak ("den lägre färgen, eller ingenting") lyds först
  när utspelsfärgen inte har något att ge. Två givar i mätningen (frö 20260779,
  20260752) visade att försvararen annars övergav sin egen långa färg.
  Test: `markering-gard-och-sak.test.ts`.
- **2026-11-22 — gardregeln efter färglängd + Lavinthal-saken (§8.2/§8.5,
  ägarbeslut: "man offrar inte en oskyddad gard — har jag 10-8-6-5-4 väljer jag
  8").** Fem kort eller fler: honnörer och tian sparas, hackorna därunder är
  fria. Tre–fyra kort: de två högsta sparas som förr. Saken väljer mellan exakt
  två färger (i sang räknas inte utspelsfärgen), begär bara med dam eller högre,
  och läggs med ett kort som läsaren läser likadant (sjua+ högt, femma− lågt).
  Bara en hög sak lovar en dam. Tre fel i samma kort lagade: ♦4 ur 9-8-4-2 lagd
  som "högt" men läst som lågt, begäran utan honnörer, och styrkefärgen som aldrig
  gick att be om. Kod: `friaHackor` i `signals.ts`, `defenderFirstDiscardSignal`
  i `play-bot.ts`, `partnerLavinthalSak` i `signal-decode.ts`; facit
  `markering-gard-och-sak.test.ts`.
- **2026-11-22 — ett tvingat kort är ingen markering (§8.5,
  markeringsinventeringen).** Bottarna läste varje 8, 9 och 10 i partnerns färg
  som "ingen dam eller högre", även när kortet var spelarens lägsta (♥8 ur D-8).
  Nu krävs minst två osedda lägre kort i färgen. Kod: `oseddaLagre` i
  `signal-decode.ts`; facit `signal-decode-tvingat-kort.test.ts`.
- **2026-11-22 — damfrågan före kungfrågan (§6.1/§6.3, ägarbeslut: "damfrågan
  skall användas").** Med alla fem nyckelkort och okänd trumfdam ställs
  damfrågan först, på båda frågarvägarna. Nekad dam → lillslam; visad dam →
  storslam med tre av fyra kungar (egna sidokungar + den visade). Med damen
  hållen eller visad med 5♠ går frågaren direkt på 5NT. Finns ingen damfråga
  (lågfärgstrumf, hjärter efter 5♦) gäller 5NT och lillslam utan känd dam —
  utvidgningen till lågfärg är inte beslutad. Kod: `captainPlaceAfterRKC` +
  damsvarsgrenen i `slam-auction.ts`, `placeAfterKeycards`/`placeAfterQueen`
  i `rkc-asker-continuations.ts`. Lås: `slam-auction.test.ts`,
  `auction-slam-rkc-asker.test.ts`.
- **2026-11-22 — kungfrågan 5NT även när öppnaren frågar (§6.3) + utgångskravet
  står i störd inverterad (§4.2).** (1) Ägarens dom efter #129: "att kungfrågan
  missas är helt fel". Frågarvägen för öppnaren (`rkc-asker-continuations.ts`)
  sökte medvetet aldrig storslam och bjöd 6 i trumf med alla fem nyckelkort.
  Nu: alla fem entydigt → 5NT, och efter kungsvaret storslam med tre av fyra
  kungar, annars lillslam (6NT när kungfärgen ligger över 6 i trumf) — samma
  regel som kaptensvägen (ägarbeslut 2026-11-03). Rapportens giv: …4NT–5♠–5NT–
  6♦–7♣. **Ägarbeslut samma dag:** storslam kräver trumfdamen om paret inte
  har tio kända trumf — på BÅDA vägarna (frö 20270470 gick annars till 7♥ på
  K83 mot AJ64 med damen nekad). (3) Svararen efter öppnarens nya färg
  (ägarbeslut): höjning med fyra kort, annars trappan som efter pass/X; förr
  höjde kravvakten på tre kort och 3♠ passades ut med 28 hp. Ägaren bekräftade
  också kontrollhoppets krav (singel/renons + 5 i lågfärgen) och att ny färg
  kräver fem kort i lågfärgen. (2) Efter 3 i deras färg (utgångskrav) svarade partnern 4m och
  cue-bjudaren passade ut 4m med 28 hp i paret; nu 5m (raden
  `störd-inverterad-utgångskravet-står`). Lås: `auction-felrapport-129-131.test.ts`.
- **2026-11-22 — felrapport #129: störd inverterad lågfärgshöjning (§4.2,
  ägarstruktur).** Efter 1♣–2♣–(2♥) passade både öppnaren och svararen — 32 hp
  och elva klöver såldes ut i 2♥; läget saknade regel helt. Nu: öppnarens pass
  är krav (frågar efter stopp), X = 14–15 (inte straff), 2NT/3NT med stopp,
  ny fyrkortsfärg, 3m, 3 i deras färg = utgångskrav 16+, hopp i ny färg =
  kontrollbud. Svararen passar aldrig pass/X. Efter kontrollhoppet: billigaste
  kontrollen, sedan 4NT. Kod: `inverted-minor-contested.ts`, förklaringarna i
  `auction-meaning.ts` (`interpretInvertedContested`). Claudes antaganden
  (ägaren godkände förslagen a–d): gränserna pass 12–13 / X 14–15 / 3m 12–15,
  svararens trappa, bara 2-läget; därtill EGNA val som ägaren inte sett:
  kontrollhoppet kräver singel/renons och 5+ i lågfärgen, och den nya färgen
  kräver fem kort i lågfärgen. Lås: `auction-felrapport-129-131.test.ts`.
- **2026-11-22 — Tyck till #130: partnerns cue är krav även dubblat, också i
  sista kravvakten (ägarbeslut #107 från 2026-10-31).** Efter 2♦–(X)–3♦–(4♦ =
  cue)–X passade både dubblaren och cue-bjudaren, och paret spelade 4♦
  dubblat i motståndarnas färg. Vakten *krav-svar* släppte kravet så fort
  motståndaren bjöd något alls efter partnerns bud; nu står kravet kvar när
  det de gjorde var att DUBBLA ett cue i sin egen färg (svaret blir detsamma
  som odubblat, här 4♥). Ett naturligt kravbud som dubblas är oförändrat.
  Lås: `auction-felrapport-129-131.test.ts`.
- **2026-11-22 — felrapport #131: stört Minor Suit Stayman efter vårt 1NT-inkliv
  (§7.1, ägarbeslut).** Efter 1♥–1NT–P–2♠–(3♥) höjde inklivaren "partnerns
  spader" till 4♠ — budförklaringen läste 2♠ som MSS, men beslutet tappade
  betydelsen när de klev in. Nu: 3NT som slutbud med stopp i deras färg
  (`overcallerAfterDisturbedMSS`), och ett konstgjort systemsvar på 1NT-inklivet
  höjs aldrig med fit (`artificialAnswerToMy1NTOvercall` spärrar "tävla till
  fiten" och raden *partner-färg*). Utan stopp finns ingen regel än (pass).
  Lås: `auction-felrapport-129-131.test.ts`.
- **2026-11-16 — redubblingen på 1-läget (§7.8 i, ägarstruktur).** 1M–(X)–XX =
  exakt tre stöd, 8+ (förr 10+ oavsett form) och öppnarens trappa 2M/3M/4M;
  1m–(X)–XX = 8+ utan fyrkorts högfärg (förr 10+; fyrkorts högfärg bjuds nu 1♥/1♠
  över dubblingen — förr pass under 10 hp), straff-X och kravpass efter flykten
  (frö 20262689: 1♠ utpassat mot 22 hp); stödredubblingen 1x–(P)–1M–(X)–XX =
  exakt tre + svaren; utan stöd över 1M–(X) bjuds naturligt (1♠ / ny färg 10+ /
  1NT 8+). Efter 1x–(X)–1y läser `decideFromTable` dubblingen som ett pass, så
  den ostörda linjen fortsätter (förr 4♠ på 13 hp via konkurrensraden). Kod:
  `redubbling.ts` + åtta tabellrader (`xx-stöd-*`, `xx-lågfärg-*`, `stöd-xx*`),
  `contestedResponse`. Lås: redubbling.test.ts.
- **2026-11-16 — förslag #128: redubbling på 3-läget+ (§7.8 h, ägarstruktur).**
  Partnerns XX av vårt kontrakt på 3-läget eller högre = "vi spelar här" → pass
  (tabellraden `xx-vi-spelar-här` först i `auction-decide.ts`; förr 4♠XX → 5♠ →
  6♠ → 7♠ via kravsteget, och 1NT–3NT–(X)–XX → 4♣). Betydelselagret förklarar
  budet. Lås: redubbling.test.ts.
- **2026-11-15 — tre felrapporter + två förslag (#125, #126, #127, #122, #123).**
  *#125 (§6.1):* öppnarens 4NT efter svararens kontrollbud (2♣–2NT–3♦–4♠–4NT)
  lästes inte som essfråga — `slamTurn` tiger nu när icke-kaptenen frågat, så
  de stol-oberoende raderna svarar/placerar; `slamAskTrump` hoppar över
  kontrollbud (trumf = ruter, inte spader). *#126 (§7.4, ägarbeslut):*
  stöddubblingens fönster tål ett inkliv före svaret (`stodFonsterBud`);
  öppnaren med exakt tre stöd dubblar alltid, två äldre lås (pass / 2M på tre)
  omskrivna. *#127 (§7.9, ägarbeslut):* ny modul `strong-2c-contested.ts` —
  2♣-öppnaren passar aldrig ut inklivet (färg / sang / X), svararen bjuder
  alltid på X:et. *#122 (§4.2, ägarbeslut):* 1♦–3♣ = 7+ klöver under
  utgångskrav, till spel. *#123 (§7.1, ägarbeslut):* inklivaren tävlar 3M i ozon
  med 13+ på fem kort; advancern med fyra trumf tävlar alltid 3M; 3M över deras
  bud är aldrig en inbjudan (`advancerCompetesWithFourthTrump`).
  Lås: auction-felrapport-125-126.test.ts, auction-felrapport-127-forslag-122-123.test.ts.
- **2026-11-13 — tre ägarbeslut (felrapport #118, #119, #121).** *#121 (§3):*
  11 hp med femkorts högfärg öppnar alltid 1M i hand 1–3 oavsett zon (förr
  krävdes 12 startpoäng); fjärde hand följer regeln om 15; hand-modellen läser
  högfärgsöppningen som 11+. *#118 (§7.1):* har partnern passat är sexkortsfärg
  med 6–10 hp ett hoppinkliv (`overcall(…, partnerPassed)`). *#119 (§7.1):*
  cue-höjningen efter högfärgsinkliv är inte utgångskrav — pass / 3M (13–14) /
  andra cuen (15–18) / 4M; inklivarens svar `overcallerAnswersCueInvite`,
  cue-bjudarens stopp `secondCueBidderStops`; aldrig 3NT med singel/renons.
  Lås: auction-felrapport-118-121.test.ts.
- **2026-11-13 — fyra felrapporter (#116, #117, #120, #124).** *#116 (§5.9):*
  deras XX på partnerns återöppningsdubbling stängde svarsregeln → regellöst
  pass och 2♠XX spelades; nu svarar svararen som utan XX (3♥). *#117 (§8.13):*
  försvaret fortsatte utspelsfärgen till dubbelrenons två gånger; ny regel
  `ruffSluffSuits` (visad eller räknad renons). *#120 (§7.4):* öppnaren med
  sex ruter dubblade "visa din hand" över deras 3♥ med en osann förklaring;
  sex kort i lågfärgen bjuds nu om på 4-läget (4♦) och X-texten är rättad.
  *#124 (§7.8 b):* redubblarens straffdubbling förklarades som negativ
  dubbling när budet lästes ur auktionen; ny gren (0) i `interpretDouble`.
  Lås: auction-felrapport-116-124.test.ts, play-bot-felrapport-117.test.ts.
- **2026-11-10 — bottarna bjuder den sena cuen själva** (§7.2, ägarbeslut,
  uppföljning av #110): 4+/4+ i högfärgerna och 13+ hp i utpassningsläget efter
  (1m)–pass–(1NT)–pass–(pass). Facit `auction-felrapport-110.test.ts`.
- **2026-11-10 — sen cue efter deras 1NT-svar = båda högfärgerna, 4-4 och 13+
  (§7.2, ägarens struktur efter felrapport #110).** 1♣–P–1NT–P–P–2♣–P–**pass**:
  betydelselagret läste Michaels, men tabellen saknade rad (Michaels-läget kräver
  cuen direkt över öppningen). Ny rad *sen-cue* + `sen-cue-continuations.ts`:
  advancern passar aldrig (preferens 2M, lika → hjärter; cue 3m med 8+ och 3+
  stöd), inget spärrhopp; inklivaren passar preferensen, 3♥/3♠ = min/max efter
  cuen. Samma efter 1♦. Lås: auction-felrapport-110.test.ts.
- **2026-11-10 — tre trumf via 1NT fullföljer limithöjningen på stödpoäng
  (§4.1, felrapport #111).** 1♠–1NT–2♥–**pass** med ♠A73 ♥5 ♦T53 ♣KQT432: första
  svaret mätte handen i stödpoäng (10–11 → 1NT "höjer sedan till 2♠"), andra
  budet i rena hp (9 → "svag hand"). Nu samma mått (`limit3` i
  `responderRebidAfterSemiForcing1NT`): 2M efter ny färg, 3M efter rebjuden
  högfärg, dubbelanpassningen. Lås: auction-felrapport-111.test.ts.
- **2026-11-10 — spelförarsidans tredje hand: gratis överstickning (§8.8,
  felrapport #112).** ♠T mot ♠AQ42 med enbart ♠J ute → bordet la ♠2.
  `winOverBeatablePartner` avstod så fort andra hand följt färg; nu går den upp
  när sidan efteråt har fler säkra toppkort än det finns utestående kort.
  Lås: play-bot-felrapport-112.test.ts (med motvikten äkta mask).
- **2026-11-03 — storslam = fem nyckelkort + tre av fyra kungar; kaptenen frågar
  alltid 5NT med alla fem (§6.1/§6.3, ägarbeslut efter felrapport #109).**
  Förr: 5NT bara med säkrad trumfdam i storslamszon 37 (annars damfrågan i zon,
  annars 6). Nu: `captainPlaceAfterRKC` → 5NT så fort fem nyckelkort är
  entydiga; `captainAfterKingAnswer` räknar egna sidokungar + partnerns visade
  (≥ 2 → 7, annars 6; kungfärg över 6-trumf → 6NT). Sangvägen (§6.4/MSS) orörd.
  Lås: slam-auction.test.ts (tre fall), auction-felrapport-109.test.ts.
- **2026-11-03 — öppnarens färg två gånger efter 2♣-positivt = trumf, kaptenen
  frågar 4NT (§4.4, felrapport #109).** 2♣–2♠–3♣–3♠–4♣ → Syd (12 hp, ♣JT)
  bjöd 5♣ utan regel ("inbjudande hopp med fit"). Svararens tredje bud
  (`responderThirdDecision`) hade i 2♣-linjen bara raden "solid egen färg";
  ny rad: öppnarens färg rebjuden två gånger + 2+ kort → trumf, kaptensregeln
  mot 22 (`slamContextAfterThird`); slamgrenens läsare (prefix 5) ser samma
  trumf när fjärde budet är 4NT, så öppnaren svarar 5♦ och kaptenen placerar
  6♣. Facit `auction-felrapport-109.test.ts`.
- **2026-11-01 — 4m efter hoppskiftet över 1NT sätter trumfen; öppnaren passar
  aldrig partnerns kontrollbud (§5.1, felrapport #108).** 1♥–1NT–3♦–4♦–4♥–4♠ →
  Nord passade 4♠ (singel spader). Två läshål: slamgrenens läsare
  (`slamSituationSpecifik`/`slamContextFor`) kände bara hoppskiftet efter ett
  färgsvar ('hoppskift', 19+) — efter 1M–1NT heter det 'rebid: hoppskift' (16+)
  → 4♥ kom från reservregeln "krav – rebjuder egen färg" och 4♠ saknade rad;
  kontrollbudsläsaren (`kontrollbudslage`) läste 4♥ som utgång i egen högfärg
  fast trumfen redan satts med 4♦ — nu avgör betydelselagret (en sanning).
  Betydelsen av 4♦ = 'sätter trumfen (krav)' (förr "naturligt efter
  hoppskiftet"). Facit `auction-felrapport-108.test.ts`.
- **2026-10-31 — Stoppfrågan mot minimum-återbudet på rena hp med zon; pass på 4m
  (§7.4, ägarbeslut efter felrapport #107).** Negativ-dubblarens andra tur mot
  öppnarens billiga lågfärgssvar (12–14): 3NT/cue kräver 13 hp i ozon, 14 i zon
  (förr 13 stödpoäng — singel-K och en oviss 4-4-"fit" blåste 12 hp till 15);
  5m kräver 16 hp; nekat stopp → pass på 4m; på 3-läget ingen inbjudan (förr
  "inbjudande hopp" = 3♣ + två steg = 5♣). Minimum-läget läses ur auktionen
  (`minimumAfterNegativeDouble` i fit-raise.ts) och passet returneras uttryckligt
  så ingen senare tabellrad bjuder vidare; zonen trådad till `svararen-stört`/
  `negativ-dubblaren`. #100-låset omskrivet (principen låst med 14-hp-Nord;
  rapportens 11-hp-Nord → 3♣). Facit `auction-felrapport-107.test.ts`,
  `auction-felrapport-100.test.ts`.
- **2026-10-31 — Cuet är krav också när de dubblar det (§5.8, §7.4, felrapport
  #107).** Läsarna `partnerCueToAnswer`, `negativeDoublerCueSeat` och
  betydelsens stoppfråga krävde "bara pass sedan cuet" — en straffdubbling av
  cuet gav "pass (ingen regel)" och 3♠X av Öst (−4 på bricka 4). Nytt faktum
  `theirDoubleSinceLastContract` (EN motståndardubbling sedan senaste
  kontraktsbudet); svaret är detsamma som odubblat (4♣ utan stopp, dubblaren
  visar högfärgen på öppnarens cue). Facit `auction-felrapport-107.test.ts`.
- **2026-10-26 — Stöld i den korta trumfhanden först (§8.12, fynd T, NU
  "spelförarsidans ledningsval i trumfkontrakt").** Spelförarsidan på lead i
  trumf leder en riktig förlorare (≤9, ej säker vinnare) till stöld när partnern
  är renons, har trumf och inte fler än jag (och vi har trumfmajoritet) — före trumfdragning, cash och
  reservledning. Mätt offline (T1d): 82 → 75 stick på dagens motor, 89 → 82 på
  datasetet 2026-10-01, 0 lägen sämre. Facit `play-bot-stold-korta-handen.test.ts`.
- **2026-10-25 — Fortsättningen av utspelsfärgen tittar på bordet (§8.11,
  felrapport #105/#106).** Två vakter i regeln "fortsätt motspelets utspelsfärg":
  (a) bordet spelar näst och hans lägsta kort slår mitt högsta → lägsta kortet,
  spara honnören (♥2, inte ♥J, in i ensamt ♥A); (b) bordet spelar sist med
  färgens mästare + längd → led inte upp mot den, fortsätt partnerns bytesfärg
  (hjärter, inte ♠Q upp mot ♠AJ94; DD 1 mot 0). Facit
  `play-bot-fortsatt-utspelsfarg.test.ts` (DD-låset via bridge-dds).
- **2026-10-11 — Stöd i partnerns lågfärg (ägarbeslut).** Regeln: lovar
  partnerns bud 3+ (1♣/1♦) ska stödet lova 4+; lovar det 5+ (inkliv) räcker 3+.
  Stödsvepet (`STOD=1`, 20 000 givar) visade regeln redan uppfylld nästan
  överallt; ändrat: cuen efter 1m (4+ som höjning, annars 12+ utan stöd =
  utgångskrav; 10–11 utan stopp → 1NT), svaret på stöddubblingen (högfärgen före
  lågfärgen; 4M direkt med fem), stöddubblarens 3NT mot 4-3, höjning av det
  påtvingade svaret på återöppningsdubblingen (4+), kravets minimibud (4+ mot
  1m), preferensen efter 1♣–1♥–1♠ (två klöver → 1NT), rättelsen i §7.8 (d).
  Facit `auction-lagfargsstod.test.ts`. Auktionsdiff + DD-dom 20 000 givar —
  siffrorna i historiken.
- **2026-10-10 — Avblockering (§8.10, ägarens bricka 7).** Ny enfärgs-lösare
  `unblock.ts` efter bottens vanliga kortval (`botCardSmartReasoned`): mina
  olikvärda högre kort i färgen provas på alla fördelningar som hand-modellen
  tillåter, i tre ingångslägen, och byts in bara vid dominans (aldrig färre
  stick, ibland fler). Hand-modellen läser nu inklivets längd (enkelt/naturligt
  inkliv 5+, hoppinkliv 6+ i stället för 4+). Facit
  `play-bot-avblockering.test.ts` (bricka 7 + spelförarens ess under bordets
  kung + negativfallet utan inkliv). Mätriggen `avblock.probe.test.ts`
  (AVBLOCK=1) — siffrorna i historiken.
- **2026-10-10 — Felrapport #104 stick 1: spelförarens hold-up i sang (§8.9).**
  Ägaren: "ducka första sticket och håll på esset ett varv, standard för att
  störa kommunikationen." Ny regel `declarerHoldUp` (play-bot.ts, andra och
  tredje/fjärde hand): esset som enda stopp duckas i färgens första varv, aldrig
  som betstick. Facit `play-bot-spelforarens-holdup.test.ts` (DD-låst med
  bridge-dds: ♣6 10 stick, ♣A 7). Bevaka-raden struken. Mätt med speldiagnosen
  (200 givar) — siffrorna i historiken.
- **2026-10-10 — Felrapport #104 (ägarens skärmbild): spelförarsidans tredje hand
  "vann billigast" mot en dold hand bakom (§8.8).** Bordets ♦7 ur A74 över Nords
  ♦6 föll för Syds ♦8 — regeln "billigaste vinnaren" tog ingen hänsyn till den
  dolda fjärde handen. Nu: billigaste SÄKRA vinnaren (alla högre kort sedda),
  annars högsta. Facit `play-bot-spelforarens-tredje-hand.test.ts` (DD-låst);
  bevaka: Västs ♣A i stick 1 (spelförarens hold-up, DD −3) som `it.todo` i
  samma fil. Mätt med speldiagnosen (200 givar, före/efter) — siffrorna i
  historiken.
- **2026-10-10 — 5♥/5♠ är aldrig en slaminbjudan (§5.2, §4.1, §4.3b, §5.3, §6).**
  Ägarbeslut: "5 hjärter/spader är ett bud som inte skall användas som invit. Om
  man har tillräckligt med poäng så ska man essfråga." Kaptenen i kanske-zonen
  (31–32 mot partnerns visade minimum) bjöd förr 5M och partnern accepterade
  rakt till 6M utan esskontroll — i alla högfärgslägen (Jacoby minimum/sidofärg,
  stark 2♣, Puppet, Texas, splinter-relä, hopphöjning, NMF-fit; skannat 300 000
  frön: 422 sådana auktioner). Nu frågar kaptenen 4NT från 31 (strikt drivzon
  33 efter 2/1-höjningen) och placerar på nyckelkorten; `inviteOnly` (trumf =
  öppnarens första färg efter reverse) hindrar inte frågan (samma lösning som
  #94). Jacoby minimum (1M–2NT–4M) är därmed löst; 3-korts stöd i lågfärg efter
  2♣ står kvar som förut (4NT direkt i slamzon, ägarens "annars ser det bra
  ut"). Elva gamla lås uppdaterade (2♣-inbjudan, NMF-fit, reverse-höjning,
  2♣–3♦–3M fast arrival, Puppet/Texas, slamInvestigation). Facit
  `auction-5m-ingen-inbjudan.test.ts`. Mätt med auktionsdiff + DD-dom — siffrorna
  i historiken.
- **2026-10-09 — Kontrollbud före essfrågan, steg 5 budväg 2: 4m efter Minor
  Suit Stayman och inverterad minor sätter trumfen (§4.2, §4.3, §6.2).** Samma
  mönster som steg 4–5a: svararens 4m med 31+ ihop = "sätter trumfen (krav)",
  öppnaren öppnar kontrollbudsronden, kaptenen 4NT/5m. Förr accepterade
  öppnaren inbjudan rakt till 6m; i klar drivzon frågades 4NT utan kontrollbud.
  Skannern (STEG5=1) efter bygget: bara stark 2♣ kvar, som redan går via
  kontrollbud. Facit `auction-kontrollbud-steg5b.test.ts` (åtta frön). Mätt med
  auktionsdiff + DD-dom — siffrorna i historiken.
- **2026-10-09 — Gerber överallt där sang är etablerad utgång (§6.4, §6.8,
  §6.6).** Ägarbeslut: "Gerber går alltid före kvant och hoppbud … fullt aktivt
  i alla budgivningar där NT är etablerat som utgång." Förr fanns Gerber bara
  som hopp över 1NT/2NT-öppningen och 1NT-återbudet; över 2NT-återbudet
  svarade öppnaren inte (pass utan regel) och svararen frågade aldrig, över 3NT
  var 4♣ inte Gerber (lästes som kontrollbud/naturligt) och kaptenen hoppade
  rakt till 6NT (#42). Nu: tabellraden *gerber-sang* (kaptenen = vilken stol
  som helst: 33+ mot visat minimum → 4♣, 31–32 → kvantitativ 4NT) och den
  generiska Gerber-/kvantitativ-läsningen i `slamSituation`; betydelselagret
  läser 4♣ över 2NT/3NT som Gerber (utom med egen klöver två gånger) och
  räknar inte 3-korts-stödet på fjärde färg som satt trumf. Gamla lås
  uppdaterade: #42 (4♣ → 6NT), #29 (13 + 18 → 4NT; 15 + 18 → Gerber → 6NT),
  frö 20260743 (19 + 13 → 4NT → 6NT). Facit `auction-gerber-overallt.test.ts`.
  Mätt (auktionsdiff + DD-dom, siffror i historiken): fler slammar bjuds och de
  flesta står.
- **2026-10-09 — Felrapport #103: fjärde färg + 3-korts stöd, fyra kort räcker
  inte för 4M (§6.6).** Raden "fjärde färg: utgång i fit" bjöd 4♥ så fort
  öppnaren stödde — på rapportens giv en 4-3-fit (♥AQ65 mot ♥K94). Ägarbeslut:
  med bara fyra kort 3NT till spel (4M kräver 5+), 2NT = 18+ krav med
  slamintresse; öppnaren 3NT med minimum, 4NT med maximum; svararen 6NT på 33+.
  Betydelselagret läser alla fem buden. Facit `auction-felrapport-103.test.ts`.
- **2026-10-09 — Kontrollbud före essfrågan, steg 5 (budväg 1): 4m efter
  reverse/hoppskift sätter trumfen (§5.2, §6.2).** Skannern
  `slaminbjudan-4m.probe.test.ts` (STEG5=1) fann var 4m-inbjudningar med
  accept rakt till 6m fanns kvar: reverse/hoppskift var den klart största
  budvägen (stark 2♣ gick redan via kontrollbud + 4NT). Nu: 4m i en av
  öppnarens lågfärger = "sätter trumfen (krav)" med 31+ ihop, öppnaren öppnar
  kontrollbudsronden, kaptenen frågar 4NT/stannar i 5m; betydelselagret läser
  därefter varje nytt 4-lägesbud under 5m som kontrollbud — även i egen visad
  färg och i partnerns högfärg (hålet fanns också efter steg 4:s 1♣–1♥–3♣–4♣–4♥,
  som lästes "placerar utgången i hjärter"; lagat i samma svep). Facit
  `auction-kontrollbud-steg5.test.ts` (åtta frön), det gamla låset
  "hoppskift-driv frågar 4NT direkt" uppdaterat. Mätt: auktionsdiff +
  slamtabellens DD-dom + betydelsesvepet — siffrorna i historiken. Kvar: MSS,
  inverterad minor, störda lägen; sidofynd frö 20569345 (16 hp svarar 1NT på 1♦,
  `it.todo`).
- **2026-10-09 — Felrapport #102: mästaren är inget säkert stick mot en räknad
  renons (§8.7).** Försvarsregeln "ta det säkra stick som sätter kontraktet"
  kollade bara VISAD renons (sakning i färgen). På #102-given (4♥ av Väst,
  bricka 5) låg alla återstående ruter i Nords hand + träkarlen, så Väst var
  renons genom räkning — Nord tog ändå ♦K, Väst stal och kontraktet gick hem.
  Nu räknar regeln färgen (13 − spelade − egna − bordets = 0 osedda ⇒ renons)
  och Monte-Carlo väljer ♣T (bet). Facit `play-bot-satt-kontraktet.test.ts`
  ("Felrapport #102"), DD-låst med `doubleDummyDeclarerRemaining`.
- **2026-10-08 — Negativ dubbling enligt experterna (§7.4, §5.8).** Ägarbeslut
  efter källgenomgång (Cohen, Walker, Pavlicek, bridgebum, Wikipedia/BWS):
  1♣–(1♦)–X = båda högfärgerna 4-4, en ensam fyrkorts bjuds 1♥/1♠ (fyra kort)
  och öppnaren höjer den bara med fyra (facts-lagrets `freeBid.promised`);
  över 2-lägesinkliv kräver X 9+ hp; den tvetydiga 1♦–(2♣)–X lovar minst en
  högfärg → öppnaren bjuder utan hopp (13–15) eller cue:ar (16+, nya regler
  `cue efter negativ dubbling (krav)` / `svar på cue efter negativ dubbling`),
  fel högfärg rättas med preferens till öppningsfärgen (`negativ-dubblarens
  preferens (visar andra högfärgen)` / `svar på negativ dubbling (andra
  högfärgen)`). Bakgrund: stödsvepets frö 20265329; i 20 000 givar svarade
  öppnaren i fel högfärg 119 av 212 gånger på tvetydiga dubblingar. Facit
  `auction-negativ-x-experter.test.ts`. **DD-dom** (ny sond
  `auktionsdiff-dd.probe.test.ts`, DDDIFF=1: dömer varje ändrat slutkontrakt i
  auktionsdiffen med dubbeldummy): Cohens 9-golv kostade i snitt 9 poäng/giv
  på de 269 givar där 6–8 hp förr dubblade (115 bättre, 127 sämre) — källorna
  är delade (bridgebum 6, Pavlicek 7, Cohen 9–10); **ägarbeslut 2026-10-09:
  Pavliceks 7/9 efter svarets nivå** (7 när öppnaren kan svara på 2-läget, 9
  när svaret tvingas till 3-läget). Sidofynd: hand-
  modellen läste öppnarens "egen 5+ färg"-rebud som sex kort (`hand-model.ts`).
- **2026-10-08 — Stödsvepet: höjningar lovar sina trumf (§4.4, §5.1, §7.3,
  §7.4).** Ny sond `stodsvep.probe.test.ts` (`STOD=1`): varje stödbud i bot-
  auktionerna prövas mot facit (fit = 8 trumf: löftet = 8 − partnerns lovade
  längd, etikettspecifika löften för Jacoby/Bergen/Drury/inverterad) och mot
  förklaringstextens eget längdlöfte. Tre lögner lagade: (1) negativ-dubblaren
  accepterade öppnarens invit-hopp till 4M på 0–1 trumf (§7.4, nu fit-krav);
  (2) 1M–1NT–3M accepterades på singelton (§5.1, nu 2+ trumf); (3) 2♦-väntebudet
  räknades som ruterbud i fit-raise, så 2♣–2♦–2x–3♦ höjdes 5♦ på dubbelton
  (§4.4, konstgjorda bud är ingen färg). Ägarbeslut: dubblarens höjning/accept/
  utgång (upplysande och responsiv) kräver **4+ stöd mot ett påtvingat svar**
  (lovar 4); mot det fria svaret (alltid 5+) räcker tre (§7.3, §7.4); spärr-
  höjning av 3-spärren med två kort står; efter Ogust utan fit får signoff ske
  på 1+. Facit `auction-stodsvep.test.ts`. **Öppen fråga:** negativ dubbling med
  bara EN 4-korts högfärg (1♦–(2♣)–X med ♠T ♥KT97) läses av öppnaren som fyra
  spader.
- **2026-10-08 — Upprepad upplysningsdubbling + dubbling över deras spärr-
  höjning (§7.3, §7.6).** Ägarens provspel av stödsvepets 17+-fall: (1) efter
  partnerns påtvingade svar och deras rebud (1♠–X–P–2♥–2♠) dubblar dubblaren
  igen utan fit — lovar bara öppning (13+) och högst två i deras färg; partnern
  passar aldrig (lika långa → nästa färg, fem kort → samma färg igen, längre
  annan färg → den). Vakter: inte över utgång, inte efter deras XX-flykt, inte
  den starka enfärgshanden (X + egen färg), inte när partnerns andra X är en
  straffdubbling (auktionsdiffen gav 5♣/5♦ "svar" på straff-X av 4♠ — läget
  läses strikt: partnerns bud = exakt två X). (2) Över deras spärrhöjning i
  direkt läge: X = bra 13+ med fördelning (startpoäng), högst två i deras färg,
  ingen egen 5-kortsfärg (förr 14 hp); svararen hoppar 4M med 5+ högfärg, 7+ hp
  och kontroll (A/K/D/singel/renons) i deras färg. Nya regler i registret:
  `upprepad upplysningsdubbling` (krav 1 rond, alert), `svar på upprepad
  dubbling`. Facit `auction-upprepad-x.test.ts`; auktionsdiff 20 000 givar mot
  versionen före stödsvepet = bara de nya och stödsvepets regler.
- **2026-10-07 — Kontrollbud före essfrågan, steg 4: efter hopp i egen lågfärg
  (§6.2).** Ägarbeslut: 4m efter 1m–1M–3m = träff i trumf och föredrar färgen
  före sang — utgångskrav (3+ stöd, 15+ stödpoäng); öppnaren öppnar
  kontrollbudsronden, kaptenen frågar 4NT i slamzon eller stannar i 5m. Förr:
  15–16 → 4m som inbjudan med accept rakt till 6m utan ess- eller kontrollkoll,
  17+ → 4NT direkt. Dessutom principen "kontrollbud före essfrågan gäller i alla
  sammanhang" och "hoppa 4→6 utan essfråga är förbjudet" (§6.2). Betydelselagret:
  4m = "sätter trumfen (krav)" (förr "preferens"). Tre sidofynd ur
  auktionsdiffen, alla låsta i samma facit: (1) 1m–1NT–3m–4m är den svaga
  sangsvararens höjning, inte trumfsättning (öppnaren passar); (2) ett
  kontrollbud är ingen bjuden färg — facts-lagrets `agreedTrump` räknade
  öppnarens cue 4♥ + svararens 1♥ som "hjärter överenskommen" och damfrågan
  besvarades i fel färg (5♥ efter kaptenens 5♦-stopp); (3) kaptenen på 31–32
  med högst en okontrollerad sidofärg frågar 4NT hellre än ett 4♠-kontrollbud
  som stänger ute frågan (samma vakt som i 33+-zonen; förr 4♥–4♠–5♣–5♦ med
  tolv stick). Facit `auction-hopp-egen-farg.test.ts`; betydelsesvepet 0 på
  ostörda standardfrön; mätt mot föregående version med auktionsdiffen
  (50 000 givar) + `slamtabell-dd.probe.test.ts` — siffrorna i historiken.
- **2026-10-07 — Felrapport #101: ta det säkra stick som sätter kontraktet
  (§8.7).** Nord (bot) på utspel med tre stick tagna mot 4♠ och ♣Q som mästare
  (♣A/♣K borta, träkarlen följer) — Monte-Carlo röstade på ♥7 eller en låg klöver
  i stället för betsticket. Ny människoregel före MC i `botCardSmartReasoned`
  (`defenderCashesSettingTrick`, play-bot.ts): exakt ett stick kvar till bet +
  säkert stick (ärlig räkning: `isSureWinner`, träkarlen kan inte stjäla,
  spelföraren ej visad renons) → ta det. **Hårddragning samma dag (ägaren):** har
  träkarlen bara ett kort kvar i färgen får försvararen aldrig spela lågt i den
  från handen — mästaren tas även när det inte är betsticket. Facit
  `play-bot-satt-kontraktet.test.ts` (DD: ♣Q → 9, låg klöver → 10; samma läge med
  två stick tagna → ♣Q ändå).
- **2026-10-06 — Felrapport #100: 3NT lovar stopp i deras färg även med fit i
  partnerns lågfärg (§7.4).** Fit-höjningens minorgren gav 3NT på "balanserad
  + utgångsvärden" utan att se på deras färg (1♣–(1♦)–X–P–2♣–P–3NT på ♦64).
  Nu: stopp i varje färg de bjudit, annars cue i deras färg (frågan ställs en
  gång; partnern 3NT med stopp, annars färg), sist 5m. Cue-svaret bjuder aldrig
  sang utan stopp — rebjuder sin färg. Tre äldre facit uppdaterade (frön
  20260771, 20261351, 20261354: stoppfrågan före 5m, 3NT när partnern har
  stoppet). Facit `auction-felrapport-100.test.ts`.
- **2026-10-06 — Felrapport #96: bottarna läser människans markeringar och lyder
  partnerns Lavinthal-sak (§8.5).** Syds ♥7-sak på stick 1 (= spader) lästes
  aldrig; Nord fortsatte ruter där partnern var renons. `partnerLavinthalRequest`
  (signal-decode) avkodar partnerns första sak (7+ hög, ≤5 låg) exakt som
  encodern lägger den; `defenderFollowsPartnerLavinthal` (play-bot) spelar
  färgen, esset först. Attitydläsningen gäller nu också människans kort. Facit
  `play-bot-lavinthal-las.test.ts`.
- **2026-10-06 — Felrapport #98: redubblarens andra bud (§7.8 d).** Efter
  1♥–(X)–XX–(1♠)–P–(P) bjöd redubblaren 2♥ ("partnern har passat (minimum)") på
  14 stödpoäng. Ny rad: 13+ stödpoäng → 4M, 10–12 → 3M (öppnaren lyfter med
  14+), utan stöd 4+ bra kort i deras färg → straff-X (öppnaren passar; förr
  lästes X:et som negativ dubbling och öppnaren flydde till 2♣). Facit
  `auction-hojning-visad-langd.test.ts`.
- **2026-10-06 — Felrapport #99: 3-korts stöd med utgångsvärden över deras
  tvåfärgsinkliv (§7.8 e).** 1♠–(2NT) med ♠732 och 15 hp nådde bara 3♠ (ej
  krav). Nu 13+ stödpoäng → 4M direkt (ägarens "enkla vägen"; unusual vs
  unusual spelas fortfarande inte).
- **2026-10-06 — Felrapport #97: lågfärgsstöd i konkurrens kräver fyra kort
  (§7.8 e).** Svararens konkurrenshöjning över 1NT-inkliv och färginkliv samt
  höjningen över deras X krävde 3+ stöd oavsett färg; 1♦–(1NT) höjdes till 2♦
  på ♦J83. Nu 4+ i lågfärg (som ostört), 3+ i högfärg kvar. Cuen
  (limithöjning+) behåller 3+ — med fyrkortskrav passade 12 hp-händer utan
  annat bud (frö 20260769). Facit `auction-hojning-visad-langd.test.ts`; två
  seedade givar i `auction-upplysningsx-svar.test.ts` fick ett fjärde
  klöverkort så premissen (höjning över X) står kvar.
- **2026-10-04 — Kontrollbud före essfrågan, steg 3: efter hopphöjningen
  (§6.2).** Efter 1m–1M–3M (16–18, 4-korts stöd) gick kaptenen rakt på 4NT eller
  5M-inbjudan. Nu visar hen med slamintresse sin billigaste kontroll först (3♠
  över 3♥, annars på 4-läget); kontrollbudet etablerar utgången. Slamradens
  läsare tål nu motståndarnas dubbling av svaret (budraden fortsatte redan som
  ostörd, men partnern kände inte igen kontrollbudet — en giv slutade i 5♣, en
  annan passades i 4♦). Förklaringen: 3♠ efter 1x–1♥–3♥ är kontrollbud, inte
  utgångsförsök. Mätt mot steg 2, 200 000 givar: 261 ändrade budgivningar, 47
  ändrade slutkontrakt; DD: 21 slammar bjuds inte längre (14 gick bet, 7 stod),
  13 nya (7 står, 6 bet). Essfrågor efter kontrollbud: 1 353 av 2 918 → 1 504
  av 2 989.
- **2026-10-04 — Kontrollbud före essfrågan, steg 2: trumfen först i lågfärg
  (§6.2).** Efter 2♣ + positivt svar + öppnarens lågfärg på 3-läget gick
  svararen rakt på 4NT ("cue-utrymmet är trångt"). Nu sätter 4-korts stöd
  trumfen med 4m och öppnaren öppnar kontrollbudsronden. Ägarens regel "man
  behöver inte ha alla kontroller för att bjuda 4NT": kaptenen i klar slamzon
  frågar så snart hen inte har fler kontrollbud (förr stannade hen i utgång när
  en färg var ovisad eller överhoppad), frågar hellre än att bjuda ett
  kontrollbud som stänger ute 4NT i lågfärg, och bjuder 6m på kontrollerna när
  buden ändå passerat 4NT. Förklaringslagret: 2♣–3♣ är inget trumfstöd.
  "Kända trumf": stark 2♣ visar ingen klöver (räknades som svag tvåa, 6 kort).
  Mätt mot steg 1, 200 000 givar: 183 ändrade budgivningar, 127 ändrade
  slutkontrakt; DD: 73 nya slammar (57 står, 16 bet), 35 bjuds inte längre (16
  bet, 19 stod). Essfrågor efter kontrollbud: 1 213 av 2 826 → 1 353 av 2 918.
- **2026-10-04 — Kontrollbudets definition i slamraden (§6.2).** En kontroll =
  motståndarna kan inte ta två raka stick: ess, kung-dam, singel eller renons.
  Slamradens kontrollbudsrond räknade bara ess/renons ("första-rondskontroll"),
  så en hand med singel eller K-D hoppade över kontrollbudet och gick rakt på
  4NT (frö 20270550: 2♣–2♠–3♠–4NT med klöversingel). Nu samma definition som i
  cue-höjningen (`hasRealControl`); förklaringarna säger samma sak. Utan
  överenskommen trumf (kaptenens egen färg efter hoppskift) bjuds inga
  kontrollbud. Auktionsdiff 200 000 givar mot föregående version: 905 ändrade
  budgivningar, 239 ändrade slutkontrakt; double-dummy: 114 nya slammar (80 står,
  34 går bet), 71 bjuds inte längre (33 gick bet, 38 stod). Andelen essfrågor som
  föregås av ett kontrollbud: 886 av 2 675 → 1 213 av 2 826.
- **2026-10-04 — Ägarbesluten om 4NT-färgen och slamtabellen byggda fullt ut
  (§6.1).** (1) **Samma trumf för frågare och svarare.** Trumfsonden
  (`rkc-trumf.probe.test.ts`, 200 000 givar) fann 10 essfrågor av 2 412 där de
  två räknade olika färg: efter hoppskift frågade kaptenen i EGEN färg (#94)
  medan partnern svarade i hoppskiftets, och konkurrens-slammens placering läste
  trumfen ur partnerns stegsvar. Nu räknar kaptenen alltid i den färg partnern
  läser (`countIn`), placerar i egen färg bara när den bär sig själv, och
  trumfvakten (`rkcTrumfvakt`) stoppar en essfråga partnern skulle läsa som
  kvantitativ. Sonden: 0 av 2 338. **#94-given slutar nu i 6♥, inte 7♥** — svaret
  räknas i klöver, och vilket nyckelkort som saknas går inte att veta. (2)
  **Slamtabellen i båda vägarna.** Kaptenen-svararen bjöd förr 6 med fyra
  nyckelkort utan att titta på damen; nu frågar hen efter damen när det går
  (nekad → stanna), och när det inte går räcker 8 kända trumf för lillslam
  (ägarbeslut 2026-10-04). Tio kända trumf räknas som trumfdam av båda stolarna,
  även i slamradens svar. "Kända trumf" räknar partnerns EGEN färg som 4–5 (förr
  golv 3). Med alla fem nyckelkort i storslamszon söks storslammen via damfrågan
  (dam + sidokung → 7). Auktionsdiff 200 000 givar: 407 ändrade budgivningar, 141
  ändrade slutkontrakt; double-dummy: 94 lillslammar bjuds inte längre (46 gick
  bet, 48 stod — DD hittar alltid damen, så "stod" är överskattat), 9 nya (3
  står); 24 storslammar bjuds inte längre (5 gick bet, 19 stod — de byggde på
  "dam på längd"), 6 nya (alla står). Facit `auction-slamtabell.test.ts`;
  #94-facit uppdaterat.
- **2026-10-02 — Felrapport #95: trumfdam-frågan och slamfrågornas förklaringar
  (§6.1, §6.4, §6.5).** Rapporten: Syd frågar 4NT, får 5♣, ställer damfrågan 5♦ och
  Nord svarar riktigt 6♣ (dam + klöverkung) — men båda buden förklarades "placerar
  utgången i ruter/klöver". **Betydelselagret** läser nu hela sekvensen: damfrågan,
  de tre svaren (5-trumf = nej · 5NT = dam utan sidokung · färg = dam + kungen
  där) och slutbudet; trumfen tas ur 4NT-förklaringen själv (efter Jacoby 2NT
  lästes fel färg). Ägarens "se över alla variationer" kördes som betydelsesvepet
  över 100 000 givar: samma fel fanns i **Exclusion** (hoppet 5x lästes som "hoppbud,
  lång färg", stegsvaren som utgång), **Gerber** (4♥ = ett ess lästes som utgång
  när hjärter var svararens färg; kungfrågan 5♣ och dess svar saknades) och
  **RKC-svaret efter Jacoby** — alla lagade; elva regler fick kravnivå i registret.
  **Tre budfel i samma konvention** hittades med auktionsdiffen (30 000 givar,
  elva ändrade, alla här): (1) boten "frågade" damen över 5-trumf och efter
  5♥-svaret — nekandet var olagligt, partnern passade och frågebudet 5♠ spelades;
  nu regeln ovan. (2) Svararen läste trumfen efter sitt eget stegsvar (1♣-öppning
  + 5♣-svar = "klöver överenskommen") och passade damfrågan; trumfen förankras nu
  före svaret (`slamAskTrumpAtAnswer`, gäller även kungfrågan och rättelsen).
  (3) Damsvaret visade damen på 5+ egen längd; nu bara vid bevisad 10-korts fit.
  Facit `auction-interpret.test.ts` (#95 + granskningen),
  `auction-slam-rkc-asker.test.ts`. **Ägarbeslut samma dag:** (a) 4NT gäller
  alltid den senast ÄKTA bjudna färgen — konventioner och kontrollbud räknas inte;
  (b) slamtabellen i §6.1 (5 nyckelkort = alltid slam, 4 + dam = alltid slam, 4
  utan dam = sök slam utan tvång; fråga efter damen när det går). Byggt nu:
  frågaren bjuder lillslam med alla fem nyckelkort även när damen nekats.
  Svepet kördes därefter över en miljon givar (listan mättar; två Gerber-fel till
  lagade: 4NT-stoppet och kungfrågan efter svaret "3 ess"). Besluten byggdes
  fullt ut 2026-10-03 (posten ovan); kvar är svepets lista — `docs/bevaka.md`.
- **2026-09-30 — Hål D steg 2: cue-höjningens fortsättning i högfärg (§7.8 c,
  §6.10; ägarens struktur 2026-09-28).** Efter 1M–(inkliv)–cue svarar öppnaren
  ≤12 → 3M, 14–15 balanserad med stopp → 3NT, 13+ → billigaste äkta kontrollbud
  (ess/singel/renons/KQ, `hasRealControl`), ingen kontroll → 4M — aldrig hopp
  till utgång över ett kontrollbud (förr 3M/4M på 15-gränsen). Svararen cue:ar
  egen kontroll oavsett styrka, stannar i 4M, eller frågar 4NT (1430 RKC) med 16+
  när alla sidofärger är kontrollerade mellan oss; öppnaren svarar i stegen och
  passar avslutet. Betydelselagret härleder människans bud i sekvensen (3♠ =
  kontrollbud, 4NT = RKC i trumfen). Ny modul `cue-raise-continuations.ts` +
  läsaren `cue-raise-sequence.ts`; tabellraderna *öppnaren-stört*/*svararen-stört*
  frågar dem först; nya regler i registret (`svar på cue-höjning: kontrollbud`
  alertas). Facit `auction-cue-hojning-fortsattning.test.ts` (ägarens exempel, hp
  med kod — två av exempelhänderna var felräknade i anteckningen: 17 resp. 14 hp).
  Lågfärgens svar (3NT-vägen före 5m) orört.
- **2026-09-30 — Uteslutningsmetoden i RKC (§5.2/§6.1) + budhjälpen tänker.**
  (1) "0 eller 3" mot visade 16+ = 3 med visshet → storslamsvägen öppen
  (`slam-auction.ts` `partnerKeycardsFromAnswer`; #94-given når 7♥). (2)
  Budhjälpen till människan använder resonemangslagret när tabellen saknar regel
  (gul fyrkant i budlådan, "Budhjälpen tänker …"; `useGame.ts`
  `rekommendation`, `BiddingBox.tsx`; facit `useGame-budhjalp-resonemang.test.tsx`,
  `bidding-box.test.tsx`). Ingen systemregel — bara vem som får tänka.
- **2026-09-30 — Felrapport #93 + #94.** (#93, §7.1) Inklivaren när öppnaren
  bjuder vidare efter partnerns höjning: sexkorts inklivsfärg → 3M tävlande,
  18+ → 4M, annars pass (`overcall-continuations.ts`
  `overcallerCompetesAfterRaise`, ny regel `inklivaren tävlar till fiten (lagen
  om totala stick)`; facit `auction-inklivaren-tavlar-efter-hojning.test.ts`).
  Resonemangslagret hade bjudit X/3♥ här — det tänker bara åt bottarna, inte i
  budhjälpen. (#94, §5.2) Svararen med 6+ egen högfärg och 33+ mot hoppskiftets
  19 frågar 4NT direkt med egen färg som trumf (`auction-decide.ts`
  `slamContextFor` + `responderSecondDecision`; facit
  `auction-hoppskift-egen-farg-slam.test.ts`; rapportens giv når 6♥).
- **2026-09-29/30 — Felrapport #91 (§5.7, ägarens struktur).** New Minor Forcing är
  **utgångskrav, 13+ rena hp** (förr 11+ = inbjudan eller bättre). 11–12 med
  femkorts högfärg → 2NT; med sexkorts → 4M direkt; öppnaren på 2NT: pass (12)
  / 3NT (13–14) oavsett stöd. Passad hand: nya lågfärgen naturlig (5-4, 8+, ej
  krav), öppnaren väljer 2M med 3+ annars pass. Svararens placering efter NMF
  passar aldrig under utgång. Kod `responder-rebids.ts` (`NMF_GAME_FORCE_HP`,
  `passedHandNewMinor`, `responderPlaceAfterNMF`), `auction-decide.ts`
  (`openerThirdDecision`: 2NT-inbjudan + passad hands lågfärg), betydelselagret
  (`isNMF` opassad, `isPassedHandNewMinor`), registret (NMF + svaren =
  utgångskrav; nya regler `ny lågfärg (passad hand)`, `preferens (passad hands
  lågfärg)`). Facit `auction-nmf-utgangskrav.test.ts`; tre äldre facit
  uppdaterade (new-minor-forcing, auction-decide, motorbyte-facit frö 20270269).
- **2026-09-29 — Felrapport #92 (§7.5 + betydelselagret).** (1) Svaret på
  1NT-öppnarens återöppningsdubbling, 1NT–(2x)–P–(P)–X–(P): längsta färg
  utanför deras billigast, straffpass bara med längd + honnörer i deras färg
  (`nt-systems-on.ts` `answerOpenersReopeningDouble`; måttet delas med §5.9
  via `trapPassHolding`). (2) **Människans egna bud tolkas ur auktionen:**
  bordets etikett "eget bud" lästes av betydelselagret som en regel utan
  kravnivå, så partnern såg inget krav i ett avvikande bud — nu härleds
  betydelsen som för ett omärkt bud (`auction-meaning.ts` `EGET_BUD`). Facit
  `auction-svar-ateroppnings-x-1nt.test.ts`.
- **2026-09-28 — Läge 3-paketet (§4.1, §5.1, §5.2; ägarens beslut ur
  omvärderingsfrågan 2026-09-27/28).** (1) **Jacoby 2NT = 12+ hp och 3+ trumf**
  "hela tiden" (förr 4+ och 13+; formstarka 13+ stödpoäng som förut) — 3-korts
  stöd med utgångsvärden går Jacoby, inte 2/1 eller 1NT. (2) Efter 1M–1NT–2x:
  **2M = exakt 10–11 med tre trumf** (öppnaren passar med minimum, 4M med 15+
  Bergenpoäng); **den svaga handen får stanna** (ingen 2M-preferens på
  dubbelton); **4 i öppnarens andra lågfärg = dubbelanpassning** (3 trumf + 4+
  där med äkta kontroll: ess/singel/renons/KQ), utgångskrav — öppnaren 4M eller
  4♥-kontrollbud med 15+ och hjärterkontroll, svararen 4M. (3) **6-3-2-2 med
  18–19 återbjuder 2NT** (räknas som balanserad). (4) Lucka lagad: efter Jacoby
  och öppnarens sidofärgs-/kortfärgsbud placerar svararen utan slamzon 4M —
  förr bjöd kravvakten "ny färg" på 4-/5-läget. Mätt med Jacoby-sonden
  (`jacoby.probe.test.ts`, JACOBY=1) på 1 500 givar: 25 auktioner ändrade.
  Kod: `responses.ts`, `responder-rebids.ts`, `rebids.ts`, `auction-decide.ts`,
  `auction-meaning.ts`, `hand.ts` (`hasRealControl`), `rules.ts`. Facit
  `auction-lage3-paketet.test.ts` + uppdaterade `responses.test.ts`,
  `responder-rebids.test.ts`, `auction-slam-jumprebid.test.ts`.
- **2026-09-28 — Felrapport #90 (§7.1).** Inklivaren efter partnerns
  (kooperativa) dubbling av deras bud över inklivet, (2♦)–2♥–(3♦)–X–P–?:
  kort i deras färg (≤1) eller 6+ egen färg → drar ur (högfärgsutgång med 7+
  eller 6+ och 11+ hp, annars billigaste rebud); annars sitter kvar (straff).
  Nord ♠Q84 ♥KQJ8762 ♦— ♣Q97 passade förr 3♦ X, nu 4♥. Ny tabellrad
  `inklivaren-efter-partnerns-x` (`overcall-continuations.ts`
  `overcallerAfterAdvancersDouble`). Facit
  `auction-inklivaren-efter-advancerns-x.test.ts`.
- **2026-09-28 — Felrapport #88 (§7.4, ägarens struktur).** Öppnaren svarar på
  partnerns negativa dubbling även när fjärde hand bjudit vidare: 4-korts
  högfärg / 5+ egen färg / X "visa din hand" (3-läget och lägre); ny tabellrad
  `negativ-x-öppnaren-efter-deras-bud` (`contested-opening.ts`
  `answerNegativeDoubleOverTheirBid`), läsaren namnger båda buden. Facit
  `auction-negx-efter-deras-bud.test.ts`.
- **2026-09-28 — Felrapport #87 + #89.** (#87, §5.8) Öppnarens rond två när
  partnerns svar var TVINGAT av min egen återöppningsdubbling (1♦–(2♠)–P–(P)–
  X–(P)–3♣–(3♠)): ingen cue/utgångskrav mot ett svar som kan vara noll —
  Bergenpoäng 27+ → 5m (24+ → 4M), 21+ → inbjudande höjning, annars pass
  (`contested-continuations.ts` `openerRondTwoInCompetition`; facit
  `auction-opener-reopen-passed.test.ts`). (#89, spel) Monte-Carlo-lagret
  jämför alla kort på SAMMA samplade lägen (`monte-carlo.ts`; facit
  `play-bot-partner-vinner.test.ts`, `docs/bevaka.md`). #88 väntar ägarbesked.
- **2026-09-28 — Svagt hoppskift 1♥–2♠ + svararens semi-forcing 2♠ efter
  1♥–1♠–2♥ (§4.1, §5.2; ägarens struktur ur omvärderingsfrågan, läge 2).**
  Julibeslutet "inget svagt hoppskift" (felrapport #31) rivet för exakt 1♥–2♠:
  6+ ♠, 5–8 hp, ≤2 ♥ = spärr (öppnaren vidare bara med 16+/3 stöd eller 18+
  startpoäng/2 kort). Efter 1♥–1♠–2♥: 2♠ = 5+ ♠, 10+ hp, semi-forcing (förr
  läste läsaren "6+, högst 10" och motorn bjöd 2NT på ♠KQ953 ♥4 ♦KJ72 ♣Q84);
  2NT förnekar 3-stöd (3♥/4♥ med tre hjärter); 5-korts 6–9 passar. Öppnarens
  tredje bud (3♠/4♠/pass/3♥) + svararens placering. Kod: `responses.ts`,
  `rebids.ts` (`openerThirdAfterSemiForcingRebid`), `responder-rebids.ts`,
  `auction-decide.ts`, `auction-meaning.ts`, `rules.ts`. Facit
  `auction-svagt-hoppskift-2s.test.ts`. Omvärderingsfrågans övriga svar:
  golvet `pointsWithFloor` BEHÅLLS i svar och upplysnings-X (ägarsvar 2026-09-27
  rad 1, 2, 4, 5, 6) — bara öppnarens hoppåterbud (rad 3) är öppet.
- **2026-09-26 — Felrapport #85/#86: inklivaren efter advancerns enkla höjning
  (§7.1, ägarens struktur).** <16 pass · 16–17 med 4-korts sidofärg → ny färg =
  utgångsförsök (5+/4, ej krav) · 16–17 utan → 3M invit · 18+ → 4M; advancern
  3M = minimum/4M = maximum (`overcallerAfterSimpleRaise`,
  `advancerAnswersOvercallerTry`, `overcallerAfterTryAnswer`; betydelselagret
  läser alla fyra buden). Förr catch-all-2♠ + pass på 3♥ med 16 hp. Facit
  `auction-live.test.ts`.
- **2026-09-26 — Felrapport #84: offshape-X + öppnarens svar på konkurrenshöjningen
  (§7.3, §7.4h).** (1) Jämn öppningshand (12+, 4-3-3-3) med TRE kort i deras färg
  dubblar (`overcalls.ts` regel 4b; förr krävdes max 2 — ♠AKQ9 ♥QT4 ♦K82 ♣642
  passade 1♣). (2) Öppnaren efter partnerns konkurrenshöjning (6–9) passar under
  utgång, 18+ → utgång/2NT/3NT (`openerAfterCompetitiveRaise`; förr catch-all-2♠
  på 13 hp). (3) Efter deras X + partnerns pass + advancerns svar rebjuds 6+ färg
  (`openerRebidsAfterTheirDouble`). Facit `overcalls.test.ts`, `auction-live.test.ts`;
  frö 20261375 landar nu i 2♥, felrapport #23-given i 3♠ (ett steg upp, öppnaren
  rebjuder 7-korts klöver).
- **2026-09-25 — Advancern över partnerns 3-lägesinkliv över deras svaga tvåa
  (§7.7, ägarbeslut).** Ny färg = naturlig 5+/12+ som förnekar stöd; inklivaren
  3NT med stopp / utgång med 3-korts stöd / rebud / pass
  (`preempt-defense-continuations.ts`, betydelselagret). Facit `auction-live.test.ts`.
- **2026-09-25 — Sunt förnuft-svepet, tre hål byggda.** (1) Fritt bud på 3-läget
  från 12 hp, även lågfärg (§5.5, `contested-opening.ts`). (3) Advancern svarar
  partnerns balanserande 2NT över deras svaga tvåa: 11+ → 3NT, 6+ högfärg och
  8+ → 4M, annars pass (`preempt-defense-continuations.ts`). (4) Dubblaren
  återöppnar med 16+ när deras höjning passas runt (egen 5+ färg, annars X igen
  med kort i deras färg) och den starka dubblaren (17+) visar sin färg även över
  deras svaga tvåa (`double-continuations.ts`). Facit `auction-live.test.ts`
  (frön 20290750, 20291006, 20290022, 20290030).
- **2026-09-25 — Svararen efter vår svaga tvåa + deras inkliv (ägarens struktur,
  bricka 3).** 2NT = Ogust systems on (krav), 3NT = 18+ med stopp, ny färg =
  5+/12+ som förnekar 2-korts stöd (krav 1 rond), X på 3-läget = straff — även i
  andra ronden (§7.8 b, `contested-openings.ts`). Öppnarens Ogust-/nyfärgssvar
  och svararens placering spelas systems on över inklivet
  (`preempt-defense-continuations.ts`); betydelselagret läser sekvensen som ostört
  (`auction-meaning.ts`). Samma dag: X av deras 2-lägesinkliv = upplysning (två
  objudna lika långa ≥4-4, förnekar vår färg), öppnaren svarar med sin längsta;
  exakt två kort i vår färg → 3x tävlande. Facit `contested-openings.test.ts`,
  `auction-live.test.ts`, `auction-interpret.test.ts`.
- **2026-09-25 — Placering efter Ogust med fit och utgångsvärden (§4.5;
  tävlingsjämförelsen bricka 1).** 3+ stöd och 16+ (13+ mot maximum) → 5m/4M
  i stället för 3x-signoff (`responses-weak2.ts`); svararen placerar även när
  deras inkliv kom efter öppnarens Ogust-svar — ryms inte placeringen: utgång
  16+/tävlande 13+/pass (`preempt-defense-continuations.ts`). Facit
  `responses-weak2.test.ts`, `auction-live.test.ts`.
- **2026-09-25 — Felrapport #82 forts. (Ogust-vägen): partnerns kravbud besvaras
  alltid.** Faktumet `partnerSignedOff` läste 4♠-cuet som obestritt utgångsbud →
  Nord passade ut kravet igen. Nu: cue i deras färg ≠ utgång, krav ≠ avslut
  (`auction-facts.ts`); svag-två-cue-raden gäller även efter Ogust
  (`preempt-defense-continuations.ts`); ny sista rad *krav-svar (vakt)* i
  `auction-decide.ts` tvingar ett naturligt minimibud på varje kravbud från
  partnern som ingen rad tog (§5.5). Facit `auction-live.test.ts`.
- **2026-09-25 — Felrapport #83.** Tänkande lagrets systemfilter stryker nu alla
  konventionella bud (DONT/Stayman/överföring/relä, inte bara Michaels/ovanlig/cue)
  — Nord bjöd 2♥ "DONT" utan spader (`resonemang.ts`). Advancern väljer spader
  över partnerns DONT 2♥ med fler spader än hjärter (`dont.ts`, §7.6). Facit
  `resonemang.test.ts`, `dont.test.ts`, `auction-live.test.ts`.
- **2026-09-25 — Felrapport #78–#82 (fem rapporter).** (#81) Svararens sang med
  stopp över ett färginkliv graderad 1NT 8–10 / 2NT 11–12 (10–12 över 2-läget) /
  3NT 13+, 5-4-2-2 sangduglig (§7.8 h, `contested-opening.ts`). (#82) Svararen
  cue:ar deras inkliv med 3+ stöd och 13+ hp; öppnaren svarar cuet och passar
  aldrig (§7.8 b, `contested-openings.ts` + `preempt-defense-continuations.ts`,
  raden *svag2-fortsättning*; ägarbeslut samma dag: maximum utan stopp → 4m, inte 5m). (#80) Betydelselagret: inkliv förklaras ur sitsen
  (direkt / balansering = utpassningsläget / sent efter två visade färger), sent
  cue är inte Michaels, sen dubbling på 3-läget är straff/utspelsdirigerande,
  sang lovar stopp i "färger" (`auction-meaning.ts`). (#78/#79) Spelet: Monte-
  Carlo-lagret väljer lägsta kortet vid lika DD-poäng (`monte-carlo.ts`) och
  honnörsvakten sakar aldrig honnören själv (`play-bot.ts`). Facit
  `auction-live.test.ts`, `auction-interpret.test.ts`, `contested-openings.test.ts`,
  `play-bot-saka-honnor.test.ts`, `monte-carlo-vote.test.ts`.
- **2026-09-24 — Partnerns placerade utgång: den starka handen frågar 4NT (§6.2;
  ägarbeslut).** Öppnaren passade partnerns 4♥/4♠ oavsett styrka ("pass (ingen
  regel)", även med 21 hp). Nu 4NT vid 31+ mot partnerns ca 12 (ingen inbjudan,
  beslut på svaren) när den egna styrkan inte kunnat visas (`placeringsSituation` i `auction-decide.ts`).
  Betydelselagret läste 4♥ i 1♦–1♠–2♣–2♦–2♥–4♥ som kontrollbud — nu placering.
  Facit `auction-placering-4nt.test.ts`.
- **2026-09-24 — Den allmänna kontrollbudsregeln (§6.2; ägarbeslut).** Kontrollbuden
  fanns inkopplade budföljd för budföljd; varje budföljd utanför listan var ett hål.
  Kontrollbudssvepet (`KONTROLL=1 KONTROLL_N=3000`, `kontrollbud.probe.test.ts`):
  före passades 546 av 851 kontrollbud och 145 fick svar i fel färg; efter 0 pass, 0
  fel färg. Kod `kontrollbud.ts` (läget ur auktionen) + reserven
  `kontrollbudsSituation` i `auction-decide.ts` (tar också över när en specifik
  slamgren saknar svar); kaptenen passar aldrig ett kontrollbud över utgången (5M).
  Facit `kontrollbud.test.ts`.
- **2026-09-24 — Kontrollbud efter hopphöjningen passas aldrig (§6.2; ägarens
  rondgenomgång).** 1♣–1♥–3♥–4♣: öppnaren passade kontrollbudet i 60 av 60 händer
  ("pass (ingen regel)") och svarade 4♦ med 5♣/5♦/4♠ ur kravbudsreserven — cue-ronden
  var stängd eftersom hopphöjningen bara är en inbjudan. Nu öppnar ett kontrollbud i
  högfärgstrumf över 3M (under 4M) cue-ronden själv: öppnaren visar billigaste
  första-rondskontroll under utgång eller stannar i 4M. Kod `slam-auction.ts`
  (`cuePhaseTurn`, `slamTurn`), facit `auction-slam-jumpraise-cue.test.ts`. Kontrollbud
  ÖVER utgången (4♠ efter 3♥): partnern stannar i 5M (ägarbeslut — vill kaptenen
  vidare frågar hen hellre ess).
- **2026-09-22 — Sunt förnuft-lagret, hål 1: advancern över partnerns svaga
  hoppinkliv (§7.1; ägarbeslut).** Bakgrund: ägarens oro att motorn "reagerar
  svagt" — passar utan regel när ingen tabellrad träffar. Mätriggen
  `sunt-fornuft.probe.test.ts` (`SUNT=1`, 8 000 givar) klassar varje sådant pass;
  inga kravbud passas, men advancern över (1♠)–3♣ passade på 16–18 hp utan stöd
  och höjde till 4♣ på 18 hp med stopp. Nu: 3NT 15+ med stopp · ny färg 5+/15+
  (ej krav) · med stöd utan utgångsintresse pass (tävlar 4m först när de bjuder
  3x) · annars pass med motivering. Modul
  `advance-jump-overcall.ts` (raden *advance*), läsare i betydelselagret, facit
  `advance-jump-overcall.test.ts`. Plan + byggordning: `docs/sunt-fornuft-plan.md`.
- **2026-09-21 — Ovanlig 2NT: fortsättningen (§7.2; ägarbeslut — "ta så mycket
  från Michaels som går att anpassa" + fyra besked om lågfärgsfiten).** Förr kunde
  advancern aldrig visa värden (alltid lägsta preferens, 0 hp som 17 hp), valde den
  HÖGRE färgen vid lika längd, introducerade aldrig egen färg — och inklivaren
  **passade utan regel** efter den tvingade preferensen, även med 22 hp och 5-5.
  Nu hela Michaels-mönstret: preferens = avslut (lika → den billigare) · cue =
  utgångsintresse (8+ med hjärterfit; **11+** över deras högfärg, där cuen ligger
  över preferensnivån) · spärrhopp 4m · 5m direkt med 12+ · 3NT 15+ utan stöd ·
  egen sexkortsfärg bara med högst ett kort i båda. Inklivaren i lågfärg **16 /
  17–19 / 20+** (ägarbesked, elva stick), i hjärter 18+ → 4♥. Budförklaringarna
  rättade: **2NT står som krav**, 3♣/3♦/3♥ som **tvingad preferens** (förr "ny
  färg — naturligt, minst 4 kort"). Ny modul `unusual-2nt-continuations.ts`
  (krokar i raderna *advance*, *inkliv2*, *advance2*), läsare i betydelselagret,
  facit `unusual-2nt-continuations.test.ts`. Genomlyst: 8 000 budade givar
  (`DUMP_RANGE='20290001-20298000'` i `auktionsdump.probe.test.ts`), de ostörda
  2NT-auktionerna lästa. **Slam (ägarbesked samma dag):** poängen bekräftade (33+
  mot partnerns visade minimum) och vi på 4-läget → 4NT, systems on, även i lågfärg
  (`confirmedSlamAsk` i `competitive-slam.ts`; placeringen bjuder slammen när svaret
  gått förbi 5 i trumf). **Svararen över deras 2NT (ägarbeslut 09-22):** självbärande
  högfärg + 12+ → 4M (`contested-opening.ts`, regel "utgång på självbärande färg").
- **2026-09-22 — Ägarens live-fynd (tävlingsbricka 4): Michaels-fortsättningen
  (§7.2; bridgebum + ägarens besked).** (1♦)–P–P–2♦–P–2♠ och motorn ville bjuda
  **4♠** på 15 hp — till och med på 11 hp. Regeln saknades: reservlogiken
  ("höjning på visad längd") läste advancerns TVINGADE preferens som ett fritt bud
  med värden. Advancern kunde dessutom aldrig visa värden (alltid lägsta
  preferens), och buden förklarades som "höjning — du har stöd". Nu hela den
  ostörda strukturen: avslut (kan ha 0; lika längd → den billigare färgen) · cue
  = 8+ hp med 3+ stöd · spärrhopp 3M · 3NT · inklivaren efter avslutet t.o.m. 14
  pass / 15–17 inbjudan / 18+ utgång · advancern accepterar med 8+ · svaren på
  cuen. Kod `michaels-continuations.ts` (ny; raderna *advance*, *inkliv2*,
  *advance2*), betydelselagret `interpretMichaelsContinuation`, regelregistret, facit
  `michaels-continuations.test.ts`. Öppet: slamutredningen vid 16+ hos advancern.
  **Ny definition samma dag (ägarbeslut):** Michaels visar ALLTID de två högsta
  objudna färgerna (över en högfärg = andra högfärgen + RUTER), ovanlig 2NT de
  två lägsta — båda färgerna kända. **Rivet:** 3♣ pass-eller-rätta, inklivarens
  svar på det (frö 20272323) och den nyss byggda 2NT-frågan; högfärg + klöver
  kliver in naturligt. Inklivsvillkoret (`overcalls.ts`), advancerns kända färger
  (`advanceTwoSuiter`), inklivarens visade färger och betydelselagrets
  `michaelsSuits` följer definitionen. Avdraget för döda honnörer (#61) gäller
  oförändrat bara Michaels högfärg.
  **Egen sexkortsfärg** bara med högst ett kort i båda partnerns färger. **Slam =
  systems on:** den vanliga konkurrens-slamraden, med inklivarens starka cue-svar
  som visad extra. **Faktalagret rättat:** `agreedTrump` räknade Michaels-cuen +
  advancerns cue (båda i DERAS ruter) som "ruter överenskommen", så essfrågans svar
  räknade nyckelkort med fel trumf (♠K räknades inte) — en färg motståndarna bjöd
  först är nu aldrig vår trumf.
  **Bifynd:** förklaringstexten i gårdagens `nt-transfer-stord.ts` skrev "partnerns
  undefined" (fel symboluppslag) — rättat och låst med test.
- **2026-09-20 — Ägarens live-fynd (tävlingsbricka 5): störd överföring efter vårt
  1NT (§7.5; ägarens regler, svar på direkta frågor).** 1NT–(2♣)–2♥–(3♣) och
  öppnaren passade med ♠AKT9 och 16 hp — regeln saknades (även när 1NT var ostört:
  1NT–P–2♥–(3♣)), och utan spaderstöd "höjde" reservlogiken överföringsbudet till
  4♥. Nu: öppnaren med 3–4 korts stöd tävlar 3M under 16 / bjuder 4M med 16+
  (poäng med fördelning, oskyddade honnörer i deras färg borträknade — nytt mått
  `unguardedHonorsInTheirSuit`; ägarprincip 2026-09-21: "nedgradera aldrig" gäller
  bara öppningsläget — i en budgivning värderas handen om, upp och ner); utan stöd pass
  (straff-X med trumfstick kvar). Svararen: till spel → tyst; 8+ hp eller 10+ med
  fördelning → 4M. Fjärde hands X av överföringsbudet = systems on. Kod
  `nt-transfer-stord.ts` (ny, via raden *vårt-1nt-stört*), betydelselagret
  `interpretDisturbedTransfer`, facit `nt-transfer-stord.test.ts`. Ägarbeslut
  2026-09-21 på följdfrågorna: **öppnarens X = straff**; svararens **femkortshand
  med utgångsvärden efter öppnarens pass → 3NT** (sexkorts → 4M).
- **2026-09-20 — Ägarens live-fynd (tävlingsbricka 9): öppnarens tredje bud efter
  stört 1NT (§7.5).** 1NT–(2♣ DONT)–2♥–P–2♠–P–2NT–P och öppnaren (♠AT ♥AK98 ♦QT86
  ♣Q95) bjöd **4♥**. Regeln saknades: tabellraden för öppnarens tredje bud gäller
  bara när motståndarna varit tysta, och systems on-modulen hade bara de två nya
  vägarna (inbjudan efter värde-X, 3-lägesöverföringens utgångsval) — så
  reservlogiken läste transferbudet 2♥ som naturlig hjärter och "höjde med fit".
  Nu: öppnarens tredje bud **exakt som ostört** (`openerThirdBidIn1NTAuction` via
  det virtuella svaret — gäller även X = stulet bud), och 3NT efter fullföljd
  överföring = utgångsval (4M med 3+ stöd, som ostört #13). Här: 15 hp, två
  spader → **pass**. Kod `nt-systems-on.ts` (`openerThirdTurn`), facit i
  `nt-systems-on.test.ts`.
- **2026-09-18 — Felrapport #77: systems on + stulet bud efter vårt 1NT i konkurrens
  (§7.5; ägarens struktur, varje detalj ägarens svar på en direkt fråga).** 1NT–(2♣
  DONT)–? med ♠Q87 ♥KQT985 ♦Q2 ♣JT bjöd 2♥ "to play" — varje hand med 5+ färg fick
  samma tävlingsbud oavsett styrka. Ägaren: *systems on; X = budet motståndaren
  tog; här Texas 4♦*. **EN struktur mot alla inkliv**: X av 2♣ = Stayman, X av 2♦ =
  hjärteröverföring, över 2♥/2♠ X = 8+ med fyrkorts högfärg + överföring på 3-läget
  (3♦→♥, 3♥→♠), jämna vägen (2NT/3NT med stopp, annars pass och straff-X i andra
  ronden), XX = värden över deras X, Texas alltid kvar; öppnaren svarar stulet bud
  som ostört, värde-X med fit på lägsta nivå / annars 2NT-3NT, 3-lägesöverföringen
  med bara 3M, och återöppnar bara med 5+ högfärg på 2-läget. **Rivet:** Lebensohl-
  kärnan efter vårt 1NT (§7.5 gamla), värde-X:et mot DONT + öppnarens 2NT-relä
  (#43) och straffen på 2♥X (#39-facit), flykten över deras X (nu överföring/MSS).
  Fortsättningarna under störning fanns inte alls förr (öppnaren svarade 3NT på en
  överföring och 5♦ på Texas). Kod `nt-systems-on.ts` (ny), raden *vårt-1nt-stört*
  i `nt-defense-continuations.ts`, betydelselagret `interpretOur1NTContested`
  (virtualiserar historiken). Facit `nt-systems-on.test.ts`. Plan:
  `docs/1nt-systems-on-plan.md`.
- **2026-09-18 — Tredje hand högt generaliserad (§8.6; ägardirektiv, NU).**
  Regel A (underspela inte det osedda), B (övertar inte partnerns kort med ett
  likvärdigt), B2 (spendera inte garden över bordets honnör), C (spara mästaren
  direkt över bordets honnör — lagar även en regression från #75-fixen, som lät
  mästar-grenen gå före den gamla sang-grenens "lägsta honnören") och D (tvinga
  bordets honnör när allt är synligt). Kod `play-bot.ts`
  (`defenderThirdHandHigh`, `defenderWinOverVisibleDummy`). Facit
  `play-bot-third-hand.test.ts` ("T-serien regel A/B/B2/C/D", frön 20260770,
  20260819, 20260751, 20260776, 20260812, 20260885). Mätning: `docs/speldiagnos.md` T1.
- **2026-09-17 — Felrapport #76: ovanlig 2NT kräver 8+ hp (§7.2; ägarbeslut).**
  Nord (♠64 ♥T8432 ♦J ♣T9543 = 5-5 hjärter+klöver men **1 hp**) bjöd ovanlig 2NT
  över (1♦) — formen ensam triggade budet utan poängkrav, alldeles för aggressivt
  (tvingar partnern upp på 3-läget utan försvar/stickstyrka). Golv **8 hp** (flatt,
  ingen kungalån-relief i balansering); taket öppet (svag *eller* stark). Kod
  `overcalls.ts` (`overcall`, regel "ovanlig 2NT"). Facit `overcalls.test.ts`
  (1 hp passar + 8 hp-vakt bjuder 2NT), `auction-live.test.ts` (live-auktionen).
- **2026-09-17 — Felrapport #73: 4-korts högfärg + slamvärden går via NMF (håll
  lågt), och NMF:s min/max delas nu vid 12/13–14 (§5.7; ägarbeslut).** Förr hoppade
  en jämn 19–20 med 4-korts högfärg direkt 4NT kvantitativt — som avböjt strandade
  i den fula 4NT (ägaren: fel; håll budgivningen låg när utgång är känd). Nu bjuder
  den NMF (`2♦/2♣`) och utforskar: öppnarens NMF-svar delar min/max vid **12 /
  13–14** (13 = accept-värt, som 4NT-accepten; förr 13 = minimum), så svararen
  landar **3NT mot en död 12:a** men når **6NT mot 13–14**. #73: 1♣–1♠–1NT–2♦–2♥–
  3NT (par; DD: 6NT bet). Slam-facit (20 + 4 ess mot 13 → 6NT) bevarat via stöd-
  hoppet. Kod `rebids.ts` (`openerAnswerNMF` 13=max), `responder-rebids.ts`
  (`newMinorForcingBid` 4-korts-slamgren + `responderPlaceAfterNMF` slamsteg),
  `nt-slam.ts` (`gerberRebidFirstStep` lämnar 4-korts-högfärgshanden till NMF).
  Facit `new-minor-forcing.test.ts`, `auction-slam-1nt-rebid.test.ts`,
  `auction-decide.test.ts`, `motorbyte-facit.test.ts`.
- **2026-09-17 — Felrapport #74: reverse-tröskeln 16→17 startpoäng (§5.2;
  ägarbeslut).** 1♣–1♠ med ♠T3 ♥KJT7 ♦95 ♣AKQ82 = 13 hp 5-4 (16 startp.)
  reverserade 2♥ — för svag. Tröskeln höjd till 17 (de låsta revers-händerna
  ligger på 18–19, TP-steg E orört). Handen rebjuder då oklart-1NT:an (samma
  design som frö 20261317: NMF hittar 4-korts hjärtern om svararen har fit; här
  driver Syd 3NT — utgång i stället för det gamla 4♣). Kod `rebids.ts`, facit
  `rebids.test.ts` ("felrapport #74").
- **2026-09-17 — Felrapport #72: 6-korts högfärg svarar på 5 hp (§5.1; ägarbeslut).**
  Ostört sänks svarsgolvet från 6 till 5 hp när svararen har en 6+ korts högfärg
  — budgivningen hålls låg (1♠, inte hoppspärr). Den tävlande hoppspärren (när
  motståndet är inne) byggs separat. Kod `responses.ts` (`respondToMinor`), facit
  `responses.test.ts`.
- **2026-09-17 — Felrapport #71: öppnaren accepterar negativ-dubblarens 2NT-invit,
  + dubblaren väljer 2NT före minor-preferens (§7.4; ägarbeslut).** 1♣–(1♦)–X–1♥–
  P–2NT dog i 2NT (öppnaren passade 14 hp — ingen regel). Nu: en jämn dubblare med
  stopp bjuder 2NT (inte 3♣ på 3 hackor i öppnarens minor — 3NT slår 5m), och
  öppnaren accepterar med maximum (14+) → 3NT. Kod `contested-opening.ts`
  (`negativeDoublerContinues`, ny `openerAnswersNegativeInvit`), facit
  `auction-negx-invit.test.ts`.
- **2026-09-17 — Felrapport #70: fördelningsstark utgångshand hoppar 4M över dubblad
  spärr (§7.3; ägarbeslut).** 3♥–P–P–X–P med ♠K7432 ♥KJ92 ♦AJ98 ♣— (12 hp, 5
  spader, klöverrenons) bjöd 3♠ (balanseringsrabatten −3 → minimum). Nu: en 5+ korts
  högfärg + renons/singel + 11+ hp hoppar 4♠ (partnerns X lovar stöd; korthet är
  ruffvärde rabatten inte får radera). Platta händer utan korthet passar/inviterar
  som förr. Kod `doubles.ts` (`answerTakeoutDouble`), facit `doubles.test.ts`.
- **2026-09-16 — Felrapport #69: öppnaren hoppar 3NT med balanserad 18–19 efter
  negativ dubbling (§7.4; ägarbeslut).** `1♦–(2♣)–X–P` bjöd samma 2NT med 15 som
  med 19, öppnaren kunde inte visa styrkan och passade svararens 3♦ (missad
  utgång). Nu hoppar en BALANSERAD 18–19 med stopp i deras färg direkt till 3NT
  (både 3NT och 5♦ går hem DD). En obalanserad 18 (5-korts sidofärg) bjuder
  fortfarande 2NT. Kod `doubles.ts` (`openerAnswerNegativeDouble`), facit
  `auction-konkurrens-fortsattning.test.ts` ("felrapport #69").
- **2026-09-16 — Felrapport #68: öppnaren uppgraderar för singel över inverterad
  broms (§5.2; ägarbeslut).** `1♦–2♦–2♥(stopp)–3♦(broms)`: en 14 hp-hand med
  SINGEL i en sidofärg och 5-korts trumf i en 9-korts fit drev förr inte (rå hp
  ≤ 14 → pass). Nu läggs ruffvärde till (singel +2, renons +4; dubbelton och
  trumflängd räknas inte) → 14 + singel driver utgång (5♦ när 3NT är otäckt).
  Den platta 3-2-3-5:an passar fortfarande. Kod `rebids.ts`
  (`openerThirdBidAfterInvertedBrake`), facit `auction-decide.test.ts`.
- **2026-09-16 — Felrapport #66: öppnaren tävlar med egen 5+ färg i utpassnings-
  sitsen (§7.8/§5.9; ägarbeslut).** `1m–(inkliv)–P–P` tillbaka till öppnaren:
  förr täckte grenarna bara ≤1 i deras färg (→X), 6+ egen färg (→rebjud) och
  15+ (→X); en 14 hp-hand med 5-korts färg och 2 i deras färg föll mellan och
  sålde given. Nu: egen 5+ öppningsfärg OCH kort (≤2) i deras färg → bjud om den
  (pass är för billigt; korthet gör fit trolig). 3+ i deras färg säljer
  fortfarande. Kod `contested-continuations.ts` (`openerReopensBalancing`), facit
  `auction-opener-reopen-balancing.test.ts` ("felrapport #66").
- **2026-09-16 — Felrapport #61: döda honnörer i deras Michaels-färg diskonteras
  (§7.8 e; ägarbeslut).** `1♥–(2♥ Michaels)` med ♠Q9832 ♥AJ74 ♦T2 ♣Q9 hoppade
  till 4♥ (9 hp + två dubbletonger = 11 stödpoäng ≥ 10). Men ♠Q sitter i Västs
  visade 5-korts spaderfärg (under AK) och är död. Nu dras honnörspoängen i
  Michaels KÄNDA färg (över 1♥ = spader, över 1♠ = hjärter) bort innan höjningens
  styrka döms → 7 arbetande hp, 9 stödpoäng → **3♥ tävlande**, inte utgång.
  Avdraget gäller bara Michaels; ovanlig 2NT (båda minorerna) räknas som förr, så
  de äldre 2NT-låsen (frö 20262025/20263327) står orörda. Kod
  `contested-opening.ts` (`contestedResponse`, tvåfärgsgrenen), facit
  `auction-hojning-visad-langd.test.ts` ("frö felrapport #61").
- **2026-09-14 — Gambling 3NT ersätter "3NT = 25–27 balanserad" (§3.1, §4.4;
  ägarbeslut, ja på alla fem punkterna).** Stil: aggressiv (solid 7+ lågfärg med
  AKQ, inget A/K utanför, ingen renons, ingen 4-korts sidofärg), samma betydelse
  i alla sitsar. Svar v1: pass med håll · 4♣/5♣ pass-eller-rätta · 4M naturligt;
  öppnaren rättar till ruter. 25–27 balanserad flyttar in i 2♣-linjen
  (2♣–2♦–**3NT** = 25–27, **4NT** = 28–30; svararen 6NT/7NT mot visat minimum,
  annars pass) och över positivt 2NT bjuder öppnaren med 25+ slammen direkt
  (6NT/7NT). Försvar mot deras Gambling 3NT v1: naturlig 4M med bra 6+ färg och
  öppningsstyrka, annars pass. Utanför v1 → `docs/senare.md`. Kod
  `gambling-3nt.ts` (öppning/svar/rättelse/försvar), betydelselagret
  (`afterGambling3NT`; en 3NT-öppning är inte längre sangsystemets bas), facit
  `gambling-3nt.test.ts` (skrivet före bygget). Källa: bridgebum.com.
- **2026-09-13 — Motorbytet SLUTFÖRT: facit-kön tömd + de sista kända hålen
  (§4.3, §4.4, §5.8, §7.1, §7.3, §7.4, §7.6, §7.8; ägarbesked "liveproven är
  klara, gör klart budmotorn").** Elva regler, alla test-drivna (facit FÖRE fix:
  `motorbyte-facit.test.ts` blocken "slutförandet" + de gamla `it.todo`-posterna,
  `auction-2c-slam.test.ts`): (1) **`auctionForce`**: svararens färg på 2-läget
  efter en SANGöppning är aldrig ett naturligt rondkrav (transfer/Stayman/flykt)
  — förr "tvingades" öppnaren höja flykten `1NT–(X)–2♠` till 3♠ ur catch-allen
  (facit B, frö 20270254); flykten över deras X betyder nu **avslut**. (2)
  **DONT-dubblaren visar enfärgen själv** när partnerns relä uteblev (§7.6; frö
  20272187). (3) **Inklivarens preferens** mellan advancerns två färger (§7.1,
  pliktsvepet K2; frö 20263370). (4) **Svaret på återöppningsdubblingen** väljer
  aldrig en färg motståndarna bjudit — bara vår öppningsfärg får vara cue-bjuden
  av dem (§5.8; frö 20263370/20271622). (5) **Responsiv-dubblaren väger
  partnerns tvingade svar** (§7.4; facit C, frö 20271014) — och betydelsen av
  dubblarens färg efter partnerns responsiva X är "tvingat svar", inte "starkt
  återbud". (6) **Den starka dubblaren utan egen färg säljer inte given** (§7.3,
  M19 frö 20260952). (7) **Negativ-dubblaren accepterar öppnarens invit-hopp**
  med 8+ TP (§7.4; frö 20260797, bevaka 2026-09-12). (8) **Svag rymning 3M över
  partnerns 2NT-återbud i konkurrens** (§7.8 g; fältfynd 2026-09-10, ägarbeslut
  B). (9) **2♣-linjen: lillslam på solid egen färg** (§4.4; frö 20261372). (10)
  **Öppnarens svar på Smolen och 5-4-inbjudan efter 1NT–2♣–2♦** (§4.3; hål
  funnet i auktionsdiffen — förr "4♣ ny färg" ur catch-allen). (11) **Kikvakten
  skarp för hela auktionen** (`it.todo` struken — testet prövar redan varje
  bud). Kvar som SENARE: kontrerad checkback (NMF efter deras X, facit A i kön).
  Mätprotokoll + diffklassning: `docs/motorbyte-plan.md` loggen 2026-09-13.
- **2026-09-12 — Provspels-fynd ur systemrevisorn (2 systemfel, §4.2 + §7.3/7.4).**
  1000 givar bot-mot-bot mot DD-facit. (a) **Öppnarens svar på negativ dubbling
  rebjöd sang FÖRE sin egen 6-korts högfärg** (frö 20260797: 1♥–(2♦)–X–P, 17 hp +
  6 hjärter → 2NT, dog i sang fast 4♥ kall). Nytt steg i `openerAnswerNegativeDouble`
  ([doubles.ts](src/lib/engine/doubles.ts)): en 6-korts HÖGFÄRG rebjuds före
  sang (billigast/16+ hoppande); 6-korts lågfärg fortsatt efter sang. (b)
  **Inverterad minor: 2NT-återbudet krävde ingen stopp i objudna färger** (frö
  20260955: ♠J5 ♥A87 ♦762 ♣AQJ54 → 2NT utan ruterstopp, 3NT-bet fast 5♣ kall).
  Nu kräver `inverterad: 2NT` ([rebids.ts](src/lib/engine/rebids.ts)) stopp i
  ALLA objudna färger; annars stopp-visning (paret ser läckan och stannar i
  minorn). (c) **Michaels-cue i vår färg gjorde partnerns höjning till en
  "cue-höjning"** (frö 20260893: 1♠–(2♠ Michaels)–4♠ lästes som tvingande cue →
  öppnaren "återgick" till 5♠, bet, fast 4♠ kall). `partnerCueRaiseToAnswer`
  ([contested-continuations.ts](src/lib/engine/contested-continuations.ts))
  utesluter nu vår egen öppningsfärg som cue-strain (samma vakt som
  `partnerCueToAnswer` redan hade) → öppnaren passar utgångshöjningen. Facit:
  `auction-revisor-fynd-2026-09-12.test.ts`.
- **2026-09-12 — Dubblarens cue-höjning är krav; advancern svarar (§7.3; etapp 6
  live-prov, Bricka 9).** Efter upplysnings-X + advancerns högfärgsadvance på
  1-läget var dubblarens bud i motståndarnas färg (en cue = stark höjning, 17+)
  utan svar — `cueAfterOurDoubleToAnswer` kräver att alla våra bud före cuet är
  dubblingar, så när advancern redan bjudit en färg fanns inget läge → cuet
  passades ut (`1♣–X–1♠–2♣` blev kontrakt 2♣). Nya `advancerAnswersCueRaise` +
  `doublerPlacesAfterCueRaise` (rader `x-advancern`/`x-dubblaren`): advancern
  bekräftar 4+ i högfärgen (under 8 hp → billigaste, 8+ → hopp) eller styr om
  till NT (2NT/3NT), och dubblaren placerar minst utgång (4M/3NT). Ägarschema
  (cuet garanterar inte 4-korts advance; 8-hp-gränsen). Slam över advancerns
  maximum = SENARE. Facit: `auction-x-cue-raise.test.ts`.
- **2026-09-12 — RKC-frågaren placerar seat-agnostiskt; damfrågan avgör
  lillslam-mot-utgång (§6.1; etapp 6 live-prov, Bricka 14).** Slammaskineriet
  modellerade kaptenen (RKC-frågaren) som **svararen**. När den starka
  **öppnaren** drev slammen (2♣–2♦–2♠–4♠–4NT–5♦) matchade ingen slamrad → läget
  föll till **PASS**, och 5♥ lästes naturligt ("utgång i hjärter"). Ny modul
  `rkc-asker-continuations.ts` + tabellrad `rkc-frågare` (före `slam-forts`)
  placerar frågaren ur EN hand oavsett stol: saknas ett nyckelkort men
  trumfdamen inte är säkrad (ej hållen, ej bevisad 10-fit, ej 5♠-svar) bjuds
  **damfrågan** (billigaste icke-trumf), och på svaret **6-trumf** (dam visad)
  eller **utgång** (dam nekad); svararen besvarar damfrågan (`respondToQueenAsk`).
  Trumfen läses FÖRE frågan (inte globala `agreedTrump`, som förorenas av den
  konstgjorda 2♣-öppningen + partnerns 6♣-kungvisning). Vägen bjuder aldrig
  storslam (SENARE, `docs/bevaka.md`); den tvetydiga räkningen backas av
  svararens rättelse (`rkcCorrection`). Facit: `auction-slam-rkc-asker.test.ts`.
- **2026-09-12 — Öppnarens 5-4/2NT + svararens fortsättning efter fritt bud i
  konkurrens (§5.8; etapp 6 live-prov).** Tre ägarregler för `1♦–(2♣)–2♥–(P)`-
  typen: (1) det fria budets tolkning säger nu **5+** (inte 4+ — med 4 dubblar
  man); (2) öppnaren visar **2♠ = 5-4 utan stopp** i deras färg (inte längre ett
  17+-reverse) och **2NT = stopp**; (3) svararen fortsätter efter 2♠ med **3♥**
  (6+, hittar fiten), **3NT** (stopp + 12+) eller **2NT** (stopp, 10–11). Gatad
  till äkta fritt bud (återöppningsdubblingar orörda). Auktionsdiff 1 bot + 2
  avvik, alla samma slutkontrakt (bättre beskrivna auktioner); betydelsesvep
  0/0/0. Facit: `auction-komp-fritt-bud.test.ts`.
- **2026-09-12 — RKC-svarets trumfdam kräver bevisad 10-korts fit (§6.1; etapp 6
  live-prov).** Förr visade svararen trumfdamen (5♠) så fort hen hade **5+ egen
  trumf** — ett antagande om 10+ gemensamt även när partnern bara visat 3+
  (bricka: svarare 5, frågare 3 = känt 8, ej 10). Nu ersätter längden damen bara
  när paret BEVISLIGEN har 10+ (egen längd + partnerns *visade* längd, härledd med
  försiktiga golv); annars säger svararen sanningen (5♥, utan dam) och frågaren
  avgör på sin egen hand (`captainPlaceAfterRKC` räknar redan damen ur EGEN hand
  eller 5♠-svaret). Ärlig inferens — inget antagande utan grund. 0 ändrade bud i
  bot-auktionerna (revisorn oförändrad); 19 avvikelsegivar (konstlade 4NT-frågor)
  visar det ärliga 5♥. Facit: `auction-rkc-queen-honest.test.ts`.
- **2026-09-12 — Smolen/garbage efter Stayman över vårt 1NT-inkliv (§7.1; etapp 6
  live-prov).** Systems on över ett 1NT-inkliv saknade advancerns Stayman-rebud:
  efter 1NT-inkliv–2♣–2♦ (ingen högfärg) rekommenderade motorn PASS med en svag
  5-5-hand. Nu återanvänds samma maskineri som över en 1NT-öppning
  (`responderRebidIn1NTAuction`): **garbage** (svag 5-5 → 2 i bästa högfärg),
  **Smolen** (GF 5-4 → hopp i kortare högfärg), 3NT/utgång. Inbjudningshänder
  lämnas åt det befintliga lagret (ingen accept-rad ännu → skulle missa utgång),
  och transfer-fortsättningarna är oförändrade. Auktionsdiff 3 bot + 17 avvik,
  alla b (pass/dellek → utgång); revisorn 20,8 % · 270,48 (bättre än 270,54).
  Facit: `auction-1nt-overcall-smolen.test.ts`.
- **2026-09-12 — 2♣-öppnarens färgåterbud lovar 5+ (§3; etapp 6 live-prov).**
  Efter 2♣–2♦ bjöd koden längsta färgen men föll tillbaka på en **4-korts** färg
  för en 4-4-4-1-jätte, så "krav-färg" kunde visas på 4 kort (förklaringen sa
  "4+"). Nu: färgåterbudet lovar **5+** (som §3-tabellen alltid sagt); en
  treifärgad jätte utan 5-korts färg bjuder **2NT** i stället. Budneutralt för
  5+-händer (bara texten 4+→5+); 2 avvikelsegivar (4-4-4-1-jättar → 2NT). Facit:
  `auction-2c-rebid-5plus.test.ts`.
- **2026-09-11 — Systems on efter det direkta 2NT-inklivet över deras svaga
  tvåa/spärr (§7.7; etapp 6 live-prov).** Efter deras svaga tvåa och vårt
  naturliga 2NT-inkliv (15–18) svarar advancern som över en 2NT-öppning:
  3♦ = transfer till hjärter, 3♥ = transfer till spader, 3NT = till spel. Förr
  läste motorn advancerns 3♦ som "naturlig ruter" och rekommenderade pass — ett
  helt saknat svarslager. Inklivaren fullföljer (3M / super-accept 4M med 17–18 +
  3 stöd), advancern bjuder om (pass / 3NT med stopp / 4M med 6 kort). Bara det
  direkta inklivet (balanseringen 12–15 orörd). Auktionsdiff 4 bot + 18 avvik —
  alla där boten förr passade 2NT-inklivet, nu rätt kontrakt; revisorn 20,7 % ·
  270,54 (ej sämre). Facit: `auction-2nt-overcall-systemson.test.ts`.
- **2026-09-11 — Cue-rond efter kaptenens höjning av öppnarens andra högfärg
  (§6.2; etapp 6 live-prov).** Efter `1♥–2♦–2♠–3♠` (kaptenen höjer öppnarens nya
  högfärg → spader satt som trumf, utgångskrav) öppnar öppnaren cue-ronden, precis
  som efter en reverse + billig höjning. Förr kände slam-läsaren inte igen den här
  vägen till trumf-överenskommelse: motorn rekommenderade PASS på öppnarens
  kontrollbud (4♥) — ett kontrollbud får aldrig passas. Nu bjuder kaptenen med
  minimum utgång (4♠), med extra kontroller ett cue tillbaka, med drivvärden 4NT;
  ett nytt färgbud över partnerns cue är ett kontrollbud, inte en utgångsplacering.
  **Golv för driv förbi utgången:** eftersom öppnaren efter ett 2/1 bara visat
  minimum (12) kräver ett slamdriv fulla 33 (§5.2), inte den aggressivare
  cue-rondsgränsen 31 som gäller när partnern visat extra — annars överbjöds
  balanserade händer (frö 20270216: 6♥ bet 2, rätt = 4♥). Auktionsdiff 1 bot +
  7 avvik (alla a/b); revisorn 20,7 % · 270,57 (identisk). Facit: block "etapp 6"
  i `motorbyte-facit.test.ts`.
- **2026-09-11 — Motorbytet KLART & LIVE (etapp 5, `docs/motorbyte-plan.md`).**
  Hela det gamla manus-/detektorlagret är rivet: `auction.ts` skriver inte längre
  något manus och `auction-live.ts` har ingen detektorkedja (`open`-flaggan,
  `divergedFromLine`, `offBookResponse` borta). Budgivningen är nu EN
  beslutsfunktion per stol — `decideCall` frågar beslutstabellen
  `auction-decide.ts` (betydelse → fakta → val), samma beslut i budvisningen, vid
  bordet och i budlådan. Manusrivningen var **budneutral per konstruktion** (0
  ändrade bud, bevisat med auktions- och avvikelsedumpen); enda rule-ändringen var
  slutkärnans `avböjer inbjudan: rättelse` (se 2026-09-11-posten nedan).
  Arkitekturen bor nu i `docs/status.md` ("Budmotorns beslutsfunktion — tre steg i
  ett beslut"). Termerna off-book/on-book/manus är pensionerade.
- **2026-09-09 — Försvar mot 1NT flyttar in i beslutstabellen (§7.5; motorbytet
  etapp 4 familj 6, `docs/motorbyte-plan.md`).** DONT/naturligt inkliv mot deras
  1NT (raden *försvar-1nt*), advancern + rättelsen (*dont-advance*) och störningen
  över VÅRT 1NT — Lebensohl, värde-X, flykt (*vårt-1nt-stört*) — kommer nu ur
  beslutstabellen (`nt-defense-continuations.ts`) i stället för manuset och
  konkurrensdetektorerna. Reglerna (dont.ts/lebensohl.ts) är oförändrade. Bot mot
  bot: 0 ändrade bud. Avvikelsedumpen (människan öppnar): 250 givar där boten förr
  PASSADE deras 1NT nu försvarar det (via `decideCall`) — manusets försvarsrond
  fanns bara i den ostörda bot-linjen. Revisorn 20,7 % · 270,43 (oförändrad).
- **2026-09-09 — Aldrig negativ dubbling med stöd i partnerns öppnade högfärg
  (§7.4; ägarbeslut 2026-09-09, "Man får INTE bjuda negativ dubbel när man har
  stöd i partners öppnade högfärg").** `contestedResponse` prövade negativ
  dubbling FÖRE stödhöjningen, så med 3+ stöd i partnerns HÖGFÄRG doldes fiten
  bakom ett X (frö 20272221: 1♥–(3♣) med ♠KQT53 ♥742 gav X i stället för 3♥).
  Fixen gatar dubblingen bakom `openerMajorFit`: 3+ stöd → konkurrenshöjning
  (6–9) / cue (10+), aldrig X — stödet går före en sidofärg (även 4-korts
  högfärg). Minoröppning eller ≤2 i partnerns högfärg → negativ dubbling som
  förr. Fynd under familj 5:s grind (ägaren såg given i dev). Auktionsdiff: 51
  bot + 45 avvik ändrade bud, alla X → höjning/cue (klass b); revisorn 20,7 % ·
  270,43 (från 20,4 % · 270,85 = liten förbättring). Facit: svar-stört-blocket i
  `motorbyte-facit.test.ts`.
- **2026-09-08 — Öppnarens och svararens fortsättning när de stört flyttar in
  i beslutstabellen (§5.4, §5.5, §5.8, §5.9, §5.10, §7.3, §7.4; motorbytet
  etapp 4 familj 4, `docs/motorbyte-plan.md`).** Raderna *inkliv-över-svaret*
  (sandwich-sitsen: det sunda enkla inklivet över deras öppning + svar, ur
  RHO:s egen hand — manusets kik-rond ersatt av ett riktigt beslut),
  *öppnaren-stört* (svaret på cue-höjningen, §5.4 maximal dubbling, §5.10
  sangen efter minorhöjning, höjningen av det fria budet, §5.8 rond två, §5.9
  A/B återöppningen — och det nya: **återbudet utan stöd efter partnerns fria
  bud** (egen 6+, sang med stopp, ny färg utan reverse, reverse 17+, sist egen
  5-korts) samt **svaret på partnerns cue**) och *svararen-stört* (domen på
  maximal dubbling och 2NT-inbjudan, fortsättningen efter höjt fritt bud,
  cue-höjarens fortsättning — och det nya: **svaret på öppnarens
  återöppningsdubbling** (straffpass / längsta färg), **svaret på öppnarens
  cue**, **negativ-dubblarens 13+-cue**, **fortsättningen efter det fria budet**
  när öppnaren inte höjde). §5.8-fiten mäts mot vad svaret lovade (fritt
  högfärgsbud 5+, ostört 1-lägessvar 4+). Kunskapen i
  `contested-continuations.ts` + `overcallOfResponse` i `overcalls.ts`; tolv
  detektorer rivna ur `auction-live.ts`. Facit: `auction-etapp4-familj4.test.ts`
  + frö 20262632 i `motorbyte-facit.test.ts`.
- **2026-09-08 — När de stör vår öppning flyttar in i beslutstabellen (§7.4,
  §7.8 b/d/e, §5.7; motorbytet etapp 4 familj 3, `docs/motorbyte-plan.md`).**
  Raderna *svar-stört* (svararens första bud när LHO stört partnerns 1-läges
  färgöppning: negativ dubbling, fritt bud, cue, konkurrenshöjning, NT med
  stopp, K3-tabellen mot 1NT/tvåfärg, Jordan/XX/höjning mot deras X — samma
  beslut som manuset alltid tog i botauktionerna, nu även vid bordet där
  svararen förr föll till motorns sista utväg), *stöd-x* (exakt 3 stöd →
  X, bjuden på ett inkliv som faktiskt lagts), *stöd-x-svar* /
  *stöd-x-öppnaren*, *negativ-x-öppnaren* / *negativ-dubblaren* (höjning
  med fit, preferens, invit-fortsättning — och det nya: 13+ → 3NT, 2NT =
  10–12 mot sangsvaret), *jordan-öppnaren* / *jordan-svararen* — kunskapen i
  `contested-opening.ts`, höjningen i `fit-raise.ts`. Sex detektorer rivna.
  **Nya regler:** "Jordan 2NT" bara efter 1♥/1♠ — över 1♣/1♦ XX med 10+
  (§7.8 d); negativ-dubblarens utgång (§7.4); NMF gäller passad hand (§5.7).
  Tvåfärgsinklivet över vår öppning läses ur auktionen (2NT direkt = ovanlig,
  cue = Michaels), inte ur motståndarens regeletikett. **Rivet utan
  ersättning:** manusets stöddubblingsrond, som lade RHO:s inkliv över vårt
  svar bara när öppnaren hade exakt tre stöd (en kik i öppnarens hand) —
  RHO:s inkliv över svaret bjuds i botauktionerna först när öppnarens
  konkurrensåterbud finns i tabellen (familj 4).
- **2026-09-08 — Dubblingsfamiljen flyttar in i beslutstabellen (§7.3, §7.4,
  §7.8 f; motorbytet etapp 4 familj 2, `docs/motorbyte-plan.md`).** Raderna
  *dubbling* (X efter två bjudna färger ur `takeoutOfResponse` — även den
  vanliga 4-4:an, förr live-only), *x-svar* (advancerns tvungna eller fria
  svar; responsiv dubbling först, annars uttryckligt pass), *x-dubblaren*
  (svaret på cuet, höjningen av svaret vägd mot vad svaret visade, det starka
  återbudet och dess dom, 3NT över partnerns 2NT, straffdubbling, preferens/
  tävla) och *x-advancern* (stödstegen, domen på 3-hoppet, svaret på
  dubblarens cue, straffdubbling, preferens/tävla) — kunskapen i
  `double-continuations.ts`. Tio detektorer rivna. **Nya regler:** dubblaren
  höjer partnerns 2NT till 3NT med 14+ (frö 20270004); advancern svarar
  dubblarens cue efter sin responsiva X (frö 20270461); deras X av vårt svar =
  systems on i de ostörda raderna (även betydelselagret läser auktionen som
  ostörd). **Familjegräns:** deras FÄRGöppning krävs — DONT-X över 1NT stannar i
  det gamla lagret (det starka X-flödet slog förr till där av misstag: frö
  20271222/20271334 höjde en DONT-enfärg till utgång; frö 20272187 = facit åt
  familj 6). Auktionsdiffen 3000 givar: 32 ändrade bud (16 nya 4-4-dubblingar,
  3 st 3NT, 8 svar på dubblarens cue, 2 systems on, 4 DONT-fall); avvikelse-
  dumpen 79 ändrade (12 dubblingar, 17 responsiva X, ~45 systems on-återbud
  som förr gick till sista utvägen), olagliga tabellbud 0; revisorintervallet
  10 ändrade. Kommandon i planens §3.
- **2026-09-08 — Inkliv och advance flyttar in i beslutstabellen (§7.1–7.2;
  motorbytet etapp 4 familj 1, `docs/motorbyte-plan.md`).** Raderna *inkliv*
  (`overcall`: direkt sits + balansering, även passet), *advance*
  (`advanceOvercall` på 1- och 2-läget, `advanceTwoSuiter`, 1NT-inklivets
  systems on), *inkliv2* (inklivarens svar på cue-höjningen, stöd åt
  advancerns nya färg, 1NT-inklivets fullföljd, tvåfärgsinklivarens
  flykt/fortsättning) och *advance2* (preferens till inklivsfärgen, tävla till
  fiten, cue-bjudarens fortsättning) — kunskapen i `overcall-continuations.ts`.
  Konkurrens-slaminvitet (§6.10) blev tabellraden *konkurrens-slam* med samma
  företräde som förut (`competitive-slam.ts`). Tio detektorer rivna; kvar i
  det gamla lagret tills familj 2: dubblingsfamiljens lägen (all X på vår
  sida). Bokändringar: advancerns svar på ett **2-lägesinkliv** följer
  §7.1-tabellen (cue 11+/3+, höjning från 6 stödpoäng, ny färg 5+ 8+ på
  2-läget, 2NT 11+); advancerns nya färg på **billigaste nivån**;
  tvåfärgspreferens **även efter deras höjning** med uttalat spelrum för pass
  (4-läget: 4+ kort eller 8+ hp; 5-läget: båda); tvåfärgsinklivarens
  **flykt** när dubblad och **fortsättning i den starka zonen** (15+, eller
  13+ med 6-5). Bridge-reglerna (`legalCalls` m.fl.) bor nu i
  `auction-rules.ts`. Facit: `auction-etapp4-familj1.test.ts` +
  familj 1-blocket i `motorbyte-facit.test.ts`; familj 2 fick två nya facit
  (dubblarens fortsättning efter advancerns fria 2NT/cue — förr lästes de av
  misstag som tvåfärgsinkliv).
- **2026-09-08 — Lågfärgsfit i utgångskrav: 5m är utgången, inbjudan är
  kontrollbudet (§6.2; motorbytet §5b beslut 16, `docs/motorbyte-plan.md`).**
  Ägarbeslut 2026-09-05 på bok-mot-motor-fynd 16 — bekräftar linjen, inget
  bud ändras: kaptenen med 31–32 cue:ar billigast över 4m, partnern cue:ar
  tillbaka eller avslutar 5m, 33+ frågar 4NT direkt, utan billig kontroll
  5m. Boken fick meningen i §6.2; facit-blocket "§5b beslut 16" i
  `motorbyte-facit.test.ts` låser den. Enda kodtillägg: partnerns uttryckliga
  pass ur slamraden när kaptenen avslutar direkt i 5m (`slamTurn`; förr
  gamla lagrets pass).
- **2026-09-08 — Hopp till 4m efter 1m–2m′–2NT = trumf satt + slamdriv (§5.3;
  motorbytet §5b beslut 12, `docs/motorbyte-plan.md`).** Ägarbeslut
  2026-09-05 på bok-mot-motor-fynd 12: 1♦–2♣–2NT–4♦ / 1♣–2♦–2NT–4♣ = 4+ stöd,
  33+ mot visade 12, ingen sanghand; öppnaren öppnar cue-ronden (billigaste
  kontroll under 5m, annars 5m), kaptenen fortsätter (cue/4NT/avslut). Kod:
  betydelselagret `responderSecondAfter2over1` läser hoppet som
  '2/1: hopphöjning (slamdriv)' (nytt regelnamn, kravnivå slamintresse),
  tabellens slamrad (`slamSituation`, prefix 4 med `partnerStarts`, samma
  maskineri som reverse-höjningen §5b beslut 3 och splinterreläets svar §5b
  beslut 4). Boten bjuder själv fortfarande det billiga 3m (#58). Förr lästes
  4m som "stöd i kravet" och öppnarens svar låg i det gamla lagret. Facit:
  blocket "§5b beslut 12" i `motorbyte-facit.test.ts`.
- **2026-09-08 — Svararens nya färg på 3-läget efter 1M–1NT–2x = 6+ kort,
  10–11, inbjudan (§5.1; motorbytet §5b beslut 11, `docs/motorbyte-plan.md`).**
  Ägarbeslut 2026-09-05 på bok-mot-motor-fynd 11. Förr saknades regeln:
  boten bjöd 2NT eller passade med 6-kortsfärgen, betydelselagret gav null
  och öppnarens svar låg i det gamla lagret. Nu: svararen
  (`responderRebidAfterSemiForcing1NT`, `inviteSuit`) bjuder 3x med 6+, 10–11
  och under 3-korts stöd — efter både 2M-rebudet och en ny 2-lägesfärg (då
  är budet ett hopp; 2-lägesfärgen förblir den svaga, #59); öppnaren
  (`openerThirdBidAfterSemiForcing1NT`, raden tredje): pass = minimum med
  tolerans, 3M = 6+ utan tolerans, 4 i svararens högfärg = maximum 14–15 med
  3-korts stöd eller bra dubbelton, 3NT = maximum med håll i de objudna
  färgerna, 5m = maximum med 4-korts stöd utan håll; svararen passar (raden
  svar3). Betydelselagret läser 3x som 'inbjudan (ny färg)' och öppnarens
  svar. **Följd för felrapport #59:** brickans Nord (♠A ♥QJ943 ♦KJT852 ♣T,
  11 hp) bjuder nu 3♦ (inbjudan) i stället för 2♦ — 2♦ är kvar för svagare
  händer. Facit: blocket "§5b beslut 11" i `motorbyte-facit.test.ts`,
  `responder-rebids.test.ts` (#59-blocket omskrivet).
- **2026-09-07 — Naturliga 3♣/3♦ efter 2♣–2♦–2M, andra negativa = 2NT (§4.4;
  motorbytet §5b beslut 6, `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05
  på bok-mot-motor-fynd 5: 3♣ = 0–7 hp, 5+ klöver; 3♦ = 0–7, 5+ ruter;
  5-korts högfärg visas naturligt; 3+ stöd → 4M; den konstlade "jag har
  inget"-varningen (0–3, ingen fit, ingen 5-kortsfärg) är **2NT**. Förr var
  3♣ andra negativa i boken men motorn bjöd 3♣ naturligt med 4+ hp — samma
  bud, två betydelser (frö 20271509). Öppnarens fortsättning efter 2NT ligger
  nu i tabellen (raden tredje: `openerThirdAfterSecondNegative` — 4M med 6+
  trumf och 24+, 3M med 6+, annars andra 4-kortsfärgen naturligt, ej krav) och
  svararens placering i raden svar3 (`responderAfterSecondNegative`: pass,
  höjning med 3 trumf och 2+ hp, preferens). Förr låg öppnarens tredje bud
  i det gamla lagret. Betydelselagret: `isSecondNegative` läser 2NT, 3♣/3♦
  naturliga (0–7, 5+), öppnarens andra färg 'rebid: ny färg'. Facit: blocket
  "§5b beslut 6" i `motorbyte-facit.test.ts` + frö 20271509 (förr `it.todo`).
- **2026-09-07 — Passad hand över 1♥/1♠: Jacoby/Bergen/splinter AV, Drury på
  stödpoäng, 2NT naturlig inbjudan (§4.1, §6.7; motorbytet §5b beslut 9,
  `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på bok-mot-motor-fynd 9.
  Strukturen efter pass: 2♣/2♦ Drury = 10–12 **stödpoäng** (3 resp. 4+ trumf —
  4 trumf + kortfärg hamnar här, aldrig i splinter/Jacoby); 2M = 6–9 med 3+;
  3M = spärr 4+ under 6 (öppnaren 4M bara med 18+); 4M = 5+ trumf under 10
  stödpoäng; 2NT = naturlig inbjudan 11–12 balanserad utan stöd (öppnaren 3NT
  med 14+, 4M med 6+ trumf, 3M = minimum med 6+, annars pass); 3♣/3♦ =
  naturliga 6+, svaga (öppnaren passar, 3NT med 16+ jämn, 4M med 16+ och 6+
  trumf, egen färg igen med kort i partnerns färg). Kod: `respondToMajorPassed`
  (inget fall faller längre till Jacoby/Bergen/splinter),
  `openerRebidAfterPassedMajorResponse` (rebids.ts), svararens pass i
  responder-rebids.ts, betydelselagrets läsning (passad 3♣/3♦ = naturligt,
  3M = spärrhöjning, öppnarens svar). Förr föll passad hand utanför Drurys
  hp-fönster tillbaka på det vanliga schemat (frö 20271423: 3♦ Bergen limit,
  frö 20272394: 3♣ Bergen konstruktiv med 7 hp). Facit: blocket "§5b beslut 9"
  i `motorbyte-facit.test.ts`.
- **2026-09-07 — Passad hand i minor: inverterat AV, semi-forcing 1NT behålls
  (§4.1, §4.2 "Passad hand", §5.1, §6.7; motorbytet §5b beslut 5,
  `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på bok-mot-motor-fynd 4.
  Del A: passad hands 1NT över 1♥/1♠ är semi-forcing som förut — bara
  inskrivet (betydelselagrets text säger nu "passad hand", ingen motorändring).
  Del B: `pass–…–1m–2m` = **6–11, 4+ stöd, enkel höjning, ej krav**; 3m =
  svag under 6 med 5+ stöd; öppnaren avgör (12–14 pass · 15–17 jämn 2NT-
  inbjudan · 18+ med håll 3NT · 15+ ojämn äkta stopp i ny färg, krav 1 rond);
  svararen 3NT med 9+ på 2NT, 3NT med 10+ och håll på stopp-visningen, annars
  broms 3m; öppnaren driver efter bromsen bara med 18+. Kod:
  `respondToMinor(hand, m, passed)` (svaret), `openerRebidAfterPassedMinorRaise`
  + `openerThirdBidAfterPassedBrake` (rebids.ts), `responderRebidAfterPassedMinorRaise`
  (responder-rebids.ts), betydelselagrets läsning i alla fyra stolar, regel-
  namnen `passad höjning: 2NT/stopp-visning/3NT/broms` i registret. Förr
  spelade motorn inverterat även av passad hand (2m = 10+ krav) och 7–9 med
  stöd blev "gap-hand 1NT". Facit: blocket "§5b beslut 5" i
  `motorbyte-facit.test.ts`.
- **2026-09-07 — Rena steg i splinterreläet efter 1♠–3♥–3♠ (§4.1; motorbytet
  §5b beslut 4, `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på
  bok-mot-motor-fynd 3: kortfärgssvaret 3NT = kort ♣, 4♣ = kort ♦, 4♦ = kort
  ♥ (förr 4♣/4♦/4♥ i motorn, 3NT/4♣/4♥ i boken). 1♥–3♠–3NT-tabellen orörd.
  Kod: `responderRevealSplinterShortness` (stegen per trumf), betydelselagret
  (kortfärgsläsningen; splintern sätter nu trumfen i läsaren så svaret aldrig
  läses som kontrollbud). **Fortsättningen efter kortfärgssvaret** ligger nu i
  tabellen (slamraden, prefix 4): öppnaren öppnar cue-ronden med billigaste
  kontrollbud under 4M eller avslutar 4M — med K/D/J mittemot partnerns
  kortfärg nedvärderade (§4.1 "slöseri"); kaptenen räknar mot visade 12 och
  cue:ar/driver/avslutar. Förr låg fortsättningen i det gamla lagret (5♣/5♦ i
  kaptenens KORTA färg, pass på 4♥-svaret). Facit: blocket "§5b beslut 4" i
  `motorbyte-facit.test.ts`.
- **2026-09-07 — Ingen fjärde färg efter 2/1 (§5.3, §6.6; motorbytet §5b
  beslut 13, `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på
  bok-mot-motor-fynd 13: svararens nya färg efter 2/1 är naturlig (4+),
  utgångskravet räcker en gång. Förr spärrade motorn svararens 4-korts
  högfärg när den blev auktionens fjärde färg, betydelselagret läste budet
  som konstgjort (alert) och öppnarens svar låg i det gamla lagret. Nu:
  `responderRebidIn2over1Auction` (högfärgen visas alltid under 3NT, ny
  4-korts lågfärg efter egen 6+), betydelselagrets `isFourthSuit` undantar
  2/1, öppnarens svar `openerAnswerNaturalThirdSuit` (raden tredje, regeln
  '2/1: svar på ny färg'; betydelselagret läser det via
  `openerThirdAfter2over1`), svararens placering (raden svar3, '2/1:
  placerar utgång' — förr passade det gamla lagret öppnarens 2NT mitt i
  utgångskravet). Facit: blocket "§5b beslut 13" i `motorbyte-facit.test.ts`.
- **2026-09-06 — Fjärde färg gäller även efter reverse (§6.6; motorbytet §5b
  beslut 2, `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på
  bok-mot-motor-fynd 1: boken undantog reversen, motorn spelade fjärde färg
  där — motorns linje behålls (1♦–1♠–2♥–3♣ = konstlad håll-/beskrivnings-
  fråga i ett läge som redan är utgångskrav). Nytt i det nya lagret:
  öppnarens svar på fjärde färgen på 3-läget (`openerAnswerFourthSuit` med
  nivån; raden tredje) — förr rebjöd det gamla lagret alltid öppningsfärgen,
  och höjde fjärde färgen till 5♣ med fyra klöver. Facit: blocket "§5b
  beslut 2" i `motorbyte-facit.test.ts`.
- **2026-09-06 — Naket 4NT = essfråga i senast bjudna färg (§6.1; motorbytet
  §5b beslut 14, `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på
  bok-mot-motor-fynd 14. Förr teg öppnarens läsning efter reverse/hoppskift
  (kaptenen placerade själv), betydelselagret läste frågarens EGEN senaste
  färg, och boten kunde fråga naket 4NT för en annan färg än den senast
  bjudna. Nu: 4NT efter reverse/hoppskift = essfråga i reversens färg
  (`slamTrumpFromAuction`; öppnaren svarar ur tabellen), betydelselagret läser
  sidans senast bjudna färg (`askTrumpFallback`), och kaptenen frågar naket
  4NT bara i den senast bjudna färgen — fit i öppnarens första färg efter
  reverse går preferensvägen, egen solid färg efter 2♣ rebjuds naturligt
  (beslut 7). Facit: blocket "§5b beslut 14" i `motorbyte-facit.test.ts`.
- **2026-09-06 — 4♦ naturligt efter 2♣–3♦–3M; kontrollbud i ny färg sätter
  öppnarens högfärg (§4.4; motorbytet §5b beslut 7, `docs/motorbyte-plan.md`).**
  Ägarbeslut 2026-09-05 på bok-mot-motor-fynd 7: samma auktionsform hade två
  betydelser (4♦ = cue i 3♠-fallet, naturlig rebud via kravsteget i
  3♥-fallet). Nu: svararens rebud i egen färg är **alltid naturlig** (6+, eller
  5 i obalanserad hand / bra 5 i annat än 5-3-3-2; förnekar 3-stöd);
  **3+ stöd + slamintresse → kontrollbud i NY färg på 4-läget** (4♣ över
  3♥/3♠, 4♥ över 3♠) som sätter öppnarens högfärg — ny färg på 3-läget är
  naturlig; **3+ stöd utan kontrollbud att visa → 4M direkt** (fast arrival;
  5M-inbjudan finns inte i det läget); 33+ → 4NT direkt. Utan stöd och rebud:
  ny färg under 3NT, annars 3NT (öppnaren rättar till 4M med 6+ i högfärgen —
  ny regel i raden tredje). Kod: `slamContextFor`/`responderSecondDecision`/
  `openerThirdDecision` (`auction-decide.ts`), `SlamContext.noCueIn` +
  cue-golvet 3NT (`slam-auction.ts`), betydelselagret `impliedCueTrump` (egen
  visad färg aldrig cue; kontrollbudet sätter trumfen "på riktigt" så
  öppnarens cue i svararens färg läses som cue), registret (`rules.ts`:
  '2♣: rebud egen färg (GF)', 'rättelse till högfärg'). Facit: blocket
  "§5b beslut 7" i `motorbyte-facit.test.ts` (frön 20271084, 20271411,
  20271242).
- **2026-09-06 — Fast arrival efter reverse i högfärg (§6.6, §5; motorbytet
  §5b beslut 3, `docs/motorbyte-plan.md`).** Ägarbeslut 2026-09-05 på
  bok-mot-motor-fynd 2. Förr höjdes reversens högfärg billigast oavsett
  styrka ("ej krav" i motorn, "krav" i boken) och kaptenen frågade 4NT /
  inbjöd 5M direkt över reversen. Nu: **3M = stark** (4+ stöd, 12+
  stödpoäng, slamintresse, utgångskrav) — öppnaren öppnar cue-ronden med
  billigaste kontrollbud under utgång, även i egen färg, annars 4M; kaptenen
  cue:ar tillbaka / 4NT med 33+ och kontrollerna räknade / 4M, och över
  öppnarens 4M-avslut 4NT med 33+, 5M med 31–32. **4M = svag** (4+ stöd,
  ingen slamambition). Lågfärgsreverse oförändrad. Kod: `fourthSuit`
  (`responder-rebids.ts`, 3M/4M), `responderSecondDecision` (ingen slamport
  direkt över högfärgsreversen), `slamSituation` prefix 4 + `SlamSetup.
  partnerStarts` (öppnaren öppnar cue-ronden: `partnerFirstStep`, `slamTurn`,
  `cuePhaseTurn`), betydelselagret `reverseMajorRaise` (3M/4M-läsning,
  utgångskrav, kontrollbud i egen färg), registret i `rules.ts`. Facit:
  `motorbyte-facit.test.ts` "§5b beslut 3" (nio fall). Auktionsdiffen
  (`$env:DUMP_RANGE='20270001-20273000'; npx vitest run
  src/lib/engine/auktionsdump.probe.test.ts` + `node scripts/auktionsdiff.mjs`
  mot baslinjen på `b86d004`): 1 ändrad, klass b — frö 20272351 (fynd 14:s
  nakna 4NT efter reverse) går nu 3♥ → 3♠ → 4♣ → 4♦ → 4NT → 6♥, samma slam
  med trumfen satt. Avvikelsedumpen: 1 ändrad, klass b — frö 20270106
  (människans 1♠, botens 3♥ passades förr av öppnaren med 28 hp ihop; nu
  cue 3♠ → 4♥). Revisorn (`$env:REVISOR='1'; npx vitest run
  src/lib/engine/revisor.probe.test.ts`): rätt kontrakt 20,2 % ·
  snittförlust 268,83 — identiskt med beslut 1. Ägaren bekräftade
  **4+ stöd** 2026-09-06 (beslutstexten sa 3+; reversens färg är 4 kort).
- **2026-09-05 — Slam efter 1NT-återbudet: Gerber bara för den jämna handen
  utan färg, färgen går via NMF (§5.7, §6.4; motorbytet §5b beslut 1,
  `docs/motorbyte-plan.md`).** Ägarbeslut på bok-mot-motor-fynd 6 + 15. Förr
  frågade svararen med egen 6+ högfärg eller 5+ i öppnarens lågfärg **Gerber 4♣
  och placerade 6 i färgen**, och inbjöd 5M/4♦ direkt över sangen. Nu: **(1)**
  färg att visa → **New Minor Forcing** (får också bjudas med 5+ i öppnarens
  lågfärg + 19+ hp), och efter öppnarens svar utan stöd **3M = 6+, slamintresse,
  utgångskrav** (öppnaren 4M; kaptenen 4NT RKC med 33+, 5M med 31–32) eller
  **3m = 5+ stöd, slamintresse** (öppnaren 3NT-förslag / 4m; cue-ronden §6.2);
  **(2)** jämn hand utan färg, 21+ → Gerber 4♣ → 6NT; **(3)** 19–20 →
  kvantitativ 4NT; **(4)** annars 3NT. Dessutom: 6+ egen högfärg med
  utgångsvärden efter NMF utan stöd → **4M** (förr 3NT). Kod:
  `newMinorForcingBid` (lågfärgsvägen), `responderPlaceAfterNMF` (4M),
  `responderThirdDecision` (3M/3m), `openerFourthDecision` (4M / 3NT / 4m),
  `slamSituation` prefix 7, `gerberTurn` utan färgplacering (`familyAFitTrump`
  borttagen); betydelselagret läser 3M/3m/4M/3NT/4m och 5M över 1NT-återbudet
  som "till spel". Facit: `motorbyte-facit.test.ts` "§5b beslut 1" (frö
  20270949: 2♦ NMF → 3♥ → 4♥ → 5♥; frö 20261109: 2♦ → 2♥ → 3♣ → 4♣ → cue 4♥ →
  5♣). Auktionsdiffen (`$env:DUMP_RANGE='20270001-20273000'; npx vitest run
  src/lib/engine/auktionsdump.probe.test.ts` + `node scripts/auktionsdiff.mjs`
  mot baslinjen på `81ca5eb`): 4 ändrade bud, alla klass b (frö 20270949 NMF-
  vägen till samma 6♥; fröna 20272165, 20272519, 20272533: 6-korts högfärg →
  4♠ i stället för 3NT). Revisorn (`$env:REVISOR='1'; npx vitest run
  src/lib/engine/revisor.probe.test.ts`, 1000 givar, frö 20260721): rätt
  kontrakt 20,2 % · snittförlust 268,83 (förr 20,3 % · 268,55) — två givar:
  frö 20260897 (4♥ i stället för 3NT) och frö 20261109 (5♣ efter cue-ronden i
  stället för 3NT: 6♣ satt, men Nord har blott minimum och säger av —
  systemriktig miss). Känt hål kvar (SENARE): en människas direkta 4♦/5M över
  1NT-återbudet har ingen regel längre (boten passar); 5-korts högfärg + 21 utan
  fit efter NMF placerar 3NT (ingen sangslam-fråga i det läget).
- **2026-09-05 — Manuset för ostörda auktioner rivet (motorbytet etapp 3 familj 6,
  `docs/motorbyte-plan.md`).** Ingen regeländring i sig: varje bud vår sida
  lägger i en ostörd auktion tas nu ur beslutstabellen (egen hand + auktionen)
  även när motorn budar hela given själv — de sista tvåhandsförarna (Gerber
  över 1NT/2NT, slamsekvenserna) är borta. Två läsregler skrevs in på vägen
  (§4.4 "Så läser ÖPPNAREN kaptenens slambud"): efter 2♣–positivt–3y är
  **4NT essfrågan i y** och ett **kontrollbud i ny färg sätter y** — förr fick
  bara manuset (som såg båda händerna) den sekvensen rätt, med människan i
  någon av stolarna passades nyckelkortssvaret eller kravet improviserades.
  Kaptenen som frågat 4NT vet dessutom alltid själv vilken trumf hon menade och
  placerar därefter, även när trumfen inte syns i auktionen (reverse, §5.7).
  **En regeländring (§5.7):** efter 1m–1M–1NT frågar kaptenen med en egen
  självbärande färg ess med **Gerber 4♣** och placerar 6 i färgen; **4NT direkt
  över sang-återbudet är alltid kvantitativt** (den jämna 19–20-handen). Förr
  var samma 4NT både kvantitativ inbjudan och RKC — bara manuset, som såg båda
  händerna, kunde hålla isär dem (bok-mot-motor-fynd 6). Öppnaren dömer nu
  4NT på sin hand (6NT med 13–14, pass med 12) och svarar ess på 4♣.
- **2026-09-05 — Slamutredningen per stol (§5.7, §6.1–6.5; motorbytet etapp 3
  familj 5, `docs/motorbyte-plan.md`).** Varje tur i en slamsekvens (cue-ronden,
  4NT, nyckelkortssvaret, placeringen, 5NT, stoppbudet och rättelsen,
  inbjudan och partnerns dom, Gerber, Exclusion, MSS) tas nu ur EGEN hand +
  auktionen även vid bordet — förr fanns fortsättningarna bara i motorns manus,
  så med människan i kaptenstolen passades nyckelkortssvaret och Gerber-svaret
  bort. Fyra regler skärptes på vägen: (1) efter New Minor Forcing med visat
  3-korts stöd går bara **13+ (utgångskrav)** in i cue-ronden — 11–12 var en
  inbjudan och placerar som förut; (2) **5m efter partnerns 4m är utgången**,
  ingen slaminbjudan (partnern kan inte skilja dem; 4NT är essfrågan); (3)
  **4♣ över 1NT-återbudet är Gerber** (§6.4) — familj A:s klöverinbjudan i §5.7
  finns inte (4♦ finns kvar); (4) **4♣ är inte Gerber när en färg redan är
  trumf** (1♣–2♣–2NT–4♣ är en klöverhöjning). Dessutom: öppnarens val efter
  Smolen ligger nu i linjen även efter en 2NT-öppning (förr passades 3M).
- **2026-09-05 — Slam efter 1NT-återbudet, obalanserad del (§5.2/§5.7; motorbytet
  etapp 3 familj 4a).** Kaptenen med säker fit (6+ egen högfärg / 5+ i
  öppnarens minor) räknar nu **hp** mot visade 12–14, inte stödpoäng: ingen fit
  är bjuden, så kortfärger får inte lyfta värderingen (15 hp med 6-korts spader
  → New Minor Forcing som förut, inte slaminbjudan; 10 hp 6-5 → ingen 5♠).
  Porten slog förr bara till när återbudet var ett "riktigt" 1NT (12–14);
  reservfallet "oklart" dolde den. Facit: frö 20261317 (`auction-oklart-
  aterbud.test.ts`, 2026-08-07: "ärligt mot visade intervall = 4♥"), frö
  20272122 i `motorbyte-facit.test.ts`. Dessutom: efter 1M–2x(2/1) och
  öppnarens HÖJNING av svararens högfärg under utgång sätter svararen utgång
  4M (felrapport #27, nu i beslutstabellen).
- **2026-09-05 — Öppnarens återbud efter svararens nya färg över svag tvåa/
  spärr (§4.5/§4.6; motorbytet etapp 3 familj 3).** Svararens nya färg kan
  ligga högre än billigaste nivån (t.ex. 2♦–3♥, 3♣–4♦): öppnarens återbud
  ligger nu alltid ÖVER svaret (rebjuden färg billigast över; feature på
  svarets nivå), och höjningen med stöd + maximum går till **utgången, aldrig
  förbi** (2♠–3♥ med max → 4♥, inte 5♥; §4.5 "hopp" = hopp till utgång).
  Efter 2♣ med svar på 3NT eller högre passar öppnaren utan egen 5-färg
  (utgången är satt). Facit: `responses-weak2.test.ts`,
  `responses-preempt.test.ts`, `responses-2c.test.ts`, frö 20271048 i
  `motorbyte-facit.test.ts`.
- **2026-09-04 — Betydelselagret (motorbytet etapp 1, `docs/motorbyte-plan.md`).**
  Inga bud ändrade. Förklaringen av ett bud läses nu ur `auction-meaning.ts`,
  som kan hela den ostörda strukturen i §4–§6 ur auktionen ensam (samma
  funktion för bot och människa). Tre rättelser som syns för användaren:
  kravnivån för **superaccept** (§4.3) var 'ej krav' i registret men är
  'inbjudan'; öppnarens hopp **1x–1NT–3m** var märkt 'rebid: egen färg' (ej
  krav) men är 'hopp i egen färg (inbjudan)' (§5.2); svararens **3♥ efter
  1NT–2♥–2♠** (5-5, §4.3) var märkt 'utgång' men är utgångskrav. Åtta ställen
  där motorn och boken säger olika saker är listade i motorbytesplanens logg
  och avgörs av ägaren när familjen flyttar (etapp 3).
- **2026-09-04 — Felrapporterna #59 + #60 (§5.1, §6.1).** **(#59, bricka 6)**
  1♠–P–1NT–P–2♣–P–**P** med ♠A ♥QJ943 ♦KJT852 ♣T. Boken sa redan att en ny
  färg av svararen efter 1NT lovar 5+ kort och förnekar stöd, men regeln
  saknades i koden: svararen föll till "inget bättre → pass" och paret spelade
  2♣ på 4-1. 1NT var systemriktigt (9 hp räcker inte till 2-över-1); felet var
  passet. Ny regel `ny färg efter 1NT` (`responder-rebids.ts`): egen 5+ färg
  som ryms på 2-läget bjuds naturligt, svagt, till spel — 6+ kort före en
  2-korts preferens, 5 kort efter. Öppnaren passar
  (`openerThirdBidAfterSemiForcing1NT`, `rebids.ts`), och kravminnet
  (`auctionForce`, `auction-live.ts`) läser inte längre budet som rondkrav
  (förr "tvingades" öppnaren till 2♠ på 5-1). Tolkningslagret: öppnarens 2♣
  efter 1♠–1NT lästes som *Stayman* (partnerns 1NT var ett svar, inte en
  öppning) — nu "återbud i ny färg, 3+, ej krav"; svararens 2♦ förklaras som
  egen färg till spel. **(#60, bricka 9)** 1♥–(3♦)–4♦–P–4♥–P–4NT–P–5♣–P–5♥–
  P–**P** med ♠AK ♥AK876 ♦64 ♣A762 (fyra nyckelkort). Rättelsen över
  stoppbudet fanns bara i den kanoniska linjen (`slam-auction.ts`); i
  budlådan saknades den. Ny detektor `rkcSignoffCorrection`
  (`auction-live.ts`, regel `RKC: rättelse`): efter eget 5♣/5♦-svar och
  partnerns 5-trumf lyfter handen med det höga antalet (4 resp. 3) till
  6-trumf. Tolkningslagret läser nu hela essfrågesekvensen (stegsvaret,
  stoppbudet, rättelsen, frågarens lillslam) i stället för "naturlig
  klöver"/"utgångshöjning". Facit: `responder-rebids.test.ts` (#59 + hela
  bricka 6), `auction-live.test.ts` (#60 + 0/3-varianten),
  `auction-interpret.test.ts` (båda), `rules.test.ts`.
- **2026-09-03 — Felrapport #58: 2-över-1-kravet syntes inte (§4.2, §5.3).**
  Bricka 4: 1♦–P–2♣ (Syd, människan) –P– 2NT (Nord). Motorns egen linje hade
  valt inverterad 2♦ för Syds hand, så 2♣ avvek från linjen och Nords återbud
  byggdes av det generella off-book-svaret som ett SVARAR-bud ("2 sang –
  balanserad 11–12 hp, inget stöd", utan regel); tolkningslagret läste Syds
  2♣ som "ny färg, krav 1 rond" och Nords 2NT som "18–19, inbjuder utgång".
  Ägaren: "2 klöver är 2 över 1, dvs game forcing — buden framåt måste
  indikera det." Tre lagningar: **(a)** budlådan (`auction-live.ts`, ny
  detektor `openerRebidAfterPartnersTwoOverOne` före off-book-svaret) låter
  öppnaren göra sitt vanliga §5.3-återbud via `openerRebidAfter2over1` även
  när partnerns 2/1 avvek från linjen — 2NT = balanserad utan extra form
  (12–15), stöd = fit, ny färg = form — med regel och kravnivå; **(b)**
  tolkningslagret (`auction-interpret.ts`) känner igen ett äkta 2/1 (ostört,
  opassad svarare, ny lägre färg på 2-läget) och märker det och ALLA bud
  under utgång i den auktionen som **utgångskrav**; öppnarens 2NT efter 2/1
  förklaras som 12–15 i krav, inte 18–19 inbjudan; **(c)** regeltabellen
  (`rules.ts`) fick kravnivån för `rebid: 2NT (GF)`/`rebid: ny färg (GF)`.
  Dessutom: en felrapport som skickas mitt i budgivningen skriver nu
  "budgivning pågår" i stället för "given passades ut" (`felrapport.ts`).
  Facit: `auction-2over1-aterbud-offbook.test.ts`,
  `auction-interpret.test.ts` ("2-över-1 = utgångskrav"), `felrapport.test.ts`.
  **Ägarbeslut samma dag, ur samma giv:** "att sätta game force är viktigare
  än att kommunicera träff i färg." Med 12+ hp och 5+ i den andra lågfärgen
  går 2-över-1 nu FÖRE den inverterade höjningen (`responses.ts`,
  `respondToMinor`), och stödet visas i nästa rond: `2/1: försenat stöd` (3m
  med slamintresse, `responder-rebids.ts`) → öppnarens 3NT-förslag/4m
  (`openerAfterDelayedMinorSupport`, `rebids.ts`) → slamutredningen mot visade
  12 (`auction.ts`). Bricka 4 bjuds nu 1♦–2♣–2NT–3♦–4♦–4NT–5♠–6♦ (förr 2♦
  inverterad → 6♦ via den vägen; utan slamintresse 3NT). Boken §4.2, §5.3.
  Facit: `responses.test.ts` ("2-över-1 före inverterad") +
  `auction-2over1-aterbud-offbook.test.ts` (hela bricka 4).
- **2026-09-02 — Pliktsvepet K2 + K5 (§7.4, §5.8).** **K2:** negativ-dubblaren
  ger nu SVAG preferens (6–9 hp) till öppningsfärgen när partnerns tvingade
  svar landade i en färg med sämre stöd — advancer-preferensens kriterier
  (#56) återanvända i `negativeDoublerContinues` (`auction-live.ts`); svepet
  8 → 2 träffar (de två kvar: partnerns svarsfärg är minst lika lång).
  **K5:** `openerRaisesFreeBid` täcker nu fria lågfärgsbud på 2-läget (12–13
  → 3m, 14+ → 3NT med stopp / 4m) — förr blåste off-book-höjningen 5♣ på
  13 hp. Facit: `auction-negx-preferens.test.ts`, `auction-fritt-bud-minor.test.ts`.
- **2026-09-02 — Pliktsvepet K3: höjning på visad längd (§7.1, §7.8 e).**
  Svepet fann 92 av 1539 störda auktioner där en fit passades (kommandot i
  posten nedan). Tre hål: (a) advancern med 3-korts stöd för partnerns
  1-lägesinkliv — `fitLengthNeeded` krävde 4; nu `partnerSimpleOvercalled`
  → 3 kort = fit, enkel höjning från 6 hp, bara till 2-läget, aldrig hopp
  (`raiseWithFit`); balanseringstaket hindrade dessutom den enkla höjningen av
  ett 3-lägesinkliv (frö 20263212). (b) svararen över ett 1NT-inkliv: X =
  straff 10+, 2M med 3+ stöd 6–9. (c) svararen över ovanlig 2NT/Michaels:
  4+ stöd → 3M tävlande, 10+ stödpoäng → 4M; 3-korts + 10+ → 3M
  (`competitiveResponderAction` i `auction.ts` fick inklivets regelnamn).
  Ägarbeslut samma dag: 6 hp räcker för höjningen; 3M är tävlande, ej spärr.
  Efter fixen: 5 träffar kvar, alla balansinkliv där kungen redan är lånad.
  Facit: `auction-hojning-visad-langd.test.ts`.
- **2026-09-02 — Pliktsvepet K1: inklivaren svarar advancerns cue-höjning
  (§7.1).** Svepet `pliktsvep.probe.test.ts` (`$env:PLIKT='1'; npx vitest run
  src/lib/engine/pliktsvep.probe.test.ts`, 3000 givar från frö 20260721) fann
  12 av 1539 störda auktioner där inklivaren PASSADE partnerns cue när
  motståndarna låg tysta — cuet spelades i deras färg. Ny detektor
  `overcallerAnswersCueRaise` (`auction-live.ts`): 14+ totalpoäng → utgång
  (högfärg) / 3NT med stopp (lågfärg), annars billigaste återgång.
  `cueBidderRebidToAnswer` generaliserad så cue-bjudaren fullföljer även på
  inklivssidan (limit passar återgången, 13+ driver utgång). Facit:
  `auction-inklivaren-svarar-cue.test.ts`.
- **2026-09-02 — Felrapporterna #54–#57 (fyra fixar).** **(#55, §7.4/§5.5/§5.8)**
  den negativa dubblingen lovar exakt 4 i en högfärg som kan bjudas på
  1-läget; med 5+ bjuds färgen (`negativeDouble` i `doubles.ts` returnerar
  null, ny regel `fritt bud` i `competitiveResponderAction`, `auction.ts`;
  2-läget kräver 10 hp, 5-4 mot 2-lägesinkliv dubblar kvar). Fortsättningen:
  `openerRaisesFreeBid` (3-korts höjning, hp-skalan 12–15/16–18/19+),
  `responderAfterFreeBidRaise` (Bergen 14+/12–13), `openerAnswersFreeBidInvite`
  i `auction-live.ts`; §5.8-höjningen kräver 3 (inte 4) för ett fritt
  högfärgsbud; kravminnet läser inte längre öppnarens HÖJNING av svararens färg
  som reverse. **(#56, §7.1)** `advancerPrefersOvercallSuit`: preferens till
  inklivsfärgen när partnern visat två färger, oavsett poäng. **(#54, #57,
  tolkningslagret `auction-interpret.ts`)** öppningar på 2-/3-/4-läget förklaras
  som svag tvåa/spärr/stark 2♣ (inte "öppningshand"), och svaren på Stayman
  (2♦ = ingen 4-korts hf, 2♥/2♠) + fullföljd transfer/superaccept förklaras som
  konvention, inte färger. Facit: `auction-fritt-bud-svar.test.ts`,
  `auction-advancer-preferens.test.ts`, `doubles.test.ts` (#55),
  `auction-interpret.test.ts` (#54/#57).
- **2026-08-31 — 2♣-öppningens substanskrav (§4.4, ägarbeslut "Regel B").**
  Den distributionella 2♣:an (hp<22) öppnade förr på PLATT ≥8½ spelstick oavsett
  färg — den mest aggressiva högfärgssiffran applicerad även på lågfärg, vilket
  gav 2♣ på formstarka minimihänder (Grant Baze-fyndet: 11 hp 6-5 tvingades till
  utgångskrav) och på spärrhänder utan försvar (9 hp, 9-korts färg, 2 spelfasta
  stick). Nu (källor: K. Walker, bridgebum, Lawrence; mätning 20 000 givar i
  `tvaklover-oversyn.probe.test.ts`, frekvensen 1,6 % → 1,1 % ≈ verklighetens
  ~1 %): **9 spelstick (hög)/9½ (låg) OCH ≥3 spelfasta stick**, ELLER valven
  **≥8½ spelstick OCH ≥4 spelfasta stick** (räddar honnörs-/esstunga händer, t.ex.
  ägarens fixpunkt frö 20261050: 21 hp, tre ess). Ägarens andra fixpunkt frö
  20260220 (13 hp 6-5) öppnar nu 1♠. `quickTricks` ny i `evaluation.ts`; facit
  `openings-2c-substans.test.ts`; testfrö 20261372 (slamfacit) justerat ♦K↔♦A
  E/W så öppningshanden klarar de nya kraven (EW:s samlade kort oförändrade).
- **2026-08-18 — Checkback efter naturligt 2NT-återbud (systems on, §5.2).**
  Efter **1x–1y–2NT** (öppnaren 18–19 bal) bjöd svararen förr **blint 3NT**
  (`responderRebidColorAuction` case `'2NT (18–19)'` → `return 3NT`) och missade
  dolda högfärgsfitar. Ny behandling: **direkt 3♥/3♠** (egen 5-korts högfärg)
  söker öppnarens dolda 3-stöd (5-3, öppnaren höjer 4M annars 3NT); **3♣ =
  checkback** efter ett 1♠-svar med 4 hjärter frågar öppnarens dolda 4-korts
  hjärter (öppnaren kunde ej visa dem – 2♥ vore reverse) eller 3-stöd i spadern,
  och svararen placerar 4♥ (4-4) / 4♠ (5-3) / passar 3NT. **Scope-verifiering mot
  motorn:** efter ett 1♥-svar visar öppnaren en 4-korts spader billigt med 1♠, så
  2NT nekar båda högfärgerna → den dolda 4-4:an finns bara efter ett 1♠-svar (dold
  hjärter). Svararen lovar 5+ i sin färg hela vägen → ingen 4-3 (ägarbeslut
  2026-08-18: undvik 4-3). Tas on-book i `buildAuction` (behöver båda händerna;
  live-lagret replay:ar den stängda linjen precis som 1NT-auktionsblocken); nya
  `openerAnswer2NTCheckback` + `openerAnswer2NTMajorSeek` (`rebids.ts`) +
  `responderPlaceAfter2NTCheckback` (`responder-rebids.ts`). Facit FÖRE fix:
  `auction-2nt-checkback.test.ts` (svararens tre beslut, öppnarens svar, båda
  kanoniska linjerna når 4♥/4♥). Hela sviten grön.
- **2026-08-18 — Systems on över ett 1NT-INKLIV (§4.3/§7.1, uppföljning
  felrapport #53).** §7.1 lovade sedan tidigare att ett 1NT-inkliv "kör samma
  system som över en 1NT-öppning", men koden gjorde det bara över en 1NT-ÖPPNING:
  advancern passade och inklivaren fullföljde inte transfern/Stayman. Nu
  modellerar den kanoniska linjen (`auction.ts`, ny advancer-gren över
  `1NT-inkliv`) advancerns `respondTo1NT`-svar, och `auction-live.ts` fångar det
  off-book (budlådan): `advancerRespondsTo1NTOvercall` (advancern) +
  `overcallerAnswersAdvance` (inklivaren fullföljer via samma dispatch som över en
  öppning). Tolkningslagret (`auction-interpret.ts`) förklarar 2♣ = Stayman,
  2♦/2♥ = transfer, 2♠ = Minor Suit Stayman över partnerns natur-1NT. V1: den
  egna svarsronden är ostörd (RHO passade); vidare konkurrens över svaret är en
  känd förenkling. Facit: `auction-1nt-overcall-systemson.test.ts` +
  `auction-interpret.test.ts`.
- **2026-08-12 (speldiagnosen S3: cue-bud räknas inte som bjuden färg i
  utspelslogiken, §8.3)** – Trumfutspelsregeln ("motståndarna bjöd 3+ färger =
  korsruff-läge") triggade på frö 20260807 fast auktionen var en vanlig
  Jacoby-höjning: tredje "färgen" var kontrollbudet 4♥ (visar hjärteresset,
  ingen längd — och varje försvarare hör det i förklaringen).
  `analyzeAuctionForLead` (`play-bot.ts`) hoppar nu över bud vars regelnamn
  börjar på "cue" när partnerns/motståndarnas bjudna färger samlas — cue-färgen
  varken triggar korsruff-regeln eller undviks som "deras färg". Övriga
  konstgjorda bud (Stayman-klövern, transfers, Jacoby-kortfärg) räknas
  MEDVETET fortfarande (ofarligt för undvik-regeln; egen genomgång i
  `docs/senare.md` vid behov). Facit FÖRE fix: `play-bot.test.ts` ("fynd 6 –
  cue-bud räknas inte som bjuden färg"). Mätpunkt S3 i `docs/speldiagnos.md`.
- **2026-08-12 (felrapport #47)** – **Överklivaren säljer inte ut efter partnerns
  cue-höjning (kod §7.1).** Väst klev in 1♠ (♠AKQ8654), Öst cue-höjde 2♥ (spaderstöd),
  Syd konkurrerade 3♥ **innan** Väst hann svara cuet — och Väst **passade**, sålde
  given. `answerCueRaise`/`partnerCueRaiseToAnswer` täckte bara ÖPPNAREN i lugnt läge
  (bara pass efter cuet); det fanns ingen hanterare för **överklivaren** när
  motståndarna bjudit vidare → naket pass. Ny detektor `overcallerCompetesAfterCueRaise`
  (`auction-live.ts`): efter cue-höjning + konkurrens sätter överklivaren utgång med
  extra (egen 6+ svit eller 14+ hp), annars tävlar hon billigast i fiten — aldrig sälj
  ut under den (§7.1-tabellen "Överklivaren säljer inte heller ut …"). Facit FÖRE fix:
  `auction-live.test.ts` ("#47 – överklivaren tävlar efter cue-höjning + motståndarnas
  3♥", Väst → 4♠). Hela sviten grön (`npm test`), 0 regressioner.
- **2026-08-08 (F6: stark 17+ enfärg efter två bjudna färger + tvåfärgsinkliv i
  linjen, C5/C14)** – **Körordningens sista punkt.** **(C5)** Den starka
  enfärgshanden (17+ hp, egen 5+ objuden färg) upplysningsdubblar nu även när
  motståndarna bjudit TVÅ 1-lägesfärger (öppning + svar i ny färg, t.ex.
  1♦–P–1♥) och visar färgen på nästa varv (§7.3 "efter två bjudna färger").
  Hålet: den kanoniska linjen (`buildAuction`) modellerade aldrig ronden, så
  spelarens pass låg inbakat i linjen och live-detektorn (som bara gjorde 4-4)
  nåddes aldrig on-book. Handbedömningen delas nu av linjen och budlådan
  (`takeoutOfResponse` i `overcalls.ts`); fortsättningen (tvångssvar + starkt
  återbud) fanns redan och var tvåfärgsmedveten. 4-4-dubblingen förblir
  MEDVETET live-only (eget beslut, `docs/senare.md`). **(C14)** Verifierat att
  linjen aldrig passar ut ett ostört tvåfärgsinkliv — lagat i roten redan
  2026-07-04 (felrapport #14), revisionstabellens 🔴 var stale; nu låst med
  linjebyggstest. Facit `auction-stark-x-tva-farger.test.ts`, mätning M31
  (`docs/systemrevisorn.md`).
- **2026-08-08 (F5: 6-5-återbudet + 2♣-strain-valet verifierade, A3/E2)** –
  **Verifiering i spel med fyra fynd, alla lagade.** Probe över 4 000 seedade
  givar + kodspårning. **(A3)** 16+ 6-5-mönstret är sällsynt vid bordet (10
  händer/16 000, nästan alla öppnar 2♣ på spelstick); återbudsvägarna
  enhetslåsta — reversen efter 1-lägessvar och 2/1 fanns, men efter **1NT-
  svaret** gömdes högfärgen i 3m → ny reverse-gren i
  `openerRebidAfterLimitedResponse` (§3). **(E2)** 2♣-auktioner dog i 5♣/6♣
  trots 8+ högfärgsfit; tre rotorsaker: svararens egen minor sprängde 3NT
  förbi 4-korts högfärgen (`responderSecondBidAfter2C`, frö 20261040);
  kravstegen läste det konstgjorda 2♣ som bjuden klöver och valde billigast-
  först (`forcedMinimumBid`, frön 20262070/20261885 — nu högfärg före minor
  + 2♣ exkluderat); fit-räkningen räknade 2♣ som första klöverbudet så
  dubbelton höjde 4♣→5♣ (`fitLengthNeeded`, frö 20261885). §4.4. Facit
  `auction-65-rebid.test.ts` + `auction-2c-strain.test.ts`, mätning M30
  (`docs/systemrevisorn.md`).
- **2026-08-07 (F4: TP till §7-inkliven, D9)** – **Inklivsgolven läser
  totalpoäng.** §7-lagret räknade rå HP — form/fördelning nådde aldrig
  försvarsbesluten (D9 i revisionen). Nu läser golven för enkelt inkliv
  (8, bal. 5) och upplysnings-X (12/10, bal. 9/7) `max(hp, startpoäng)`, och
  advancerns fit-trösklar (cue 11+, fit-jump 10+) läser stödpoäng — additivt
  ovanpå "låna en kung" (TP = formspak, kungen = sitsspak). Två vakter:
  kvalitetsvakten (lyftet kräver 3+ av topp-5 i färgen — längdpoäng på
  skräpfärger räcker inte; frö 20261020) och spärrvakten (6+ färg med rå
  6–10 hp förblir hoppinkliv). Rå HP behålls i 1NT-fönstren, taket 16 och
  17+-styrningen. `overcalls.ts` (`overcall`/`advanceOvercall`), facit
  `overcall-tp.test.ts`, mätning M29 (`docs/systemrevisorn.md`). §7.1.
- **2026-08-07 (F3: advancer-rabatten generaliserad, C12)** – **Rabatt −3 för
  den som svarar på partnerns balansering — nu över ALLA öppningsnivåer (kod
  §7.1).** Fix 5a byggde rabatten enbart för svaga tvåor/spärrar; över deras
  1-lägesöppning värderade advancern fortfarande balanseringen som ett
  direktinkliv och räknade den lånade kungen en gång till. Två vägar lagade:
  **(1) höjningen av partnerns balansinkliv** (`partnerBalanced`/`raiseWithFit`,
  `auction-live.ts` — generaliserad från `partnerBalancedOverPreempt`, kravet
  "öppning på 2-läget+" borttaget): stödpoäng −3 + tak på 3-läget utan äkta
  utgångsvärden efter rabatten; **(2) svaret på partnerns balanserings-X**
  (`takeoutDoubleToAnswer` flaggar utpassningsmönstret, `answerTakeoutDouble`
  i `doubles.ts` graderar cue/hopp på hp −3). Direkt sits orörd
  (regressionsvakt i facitet). Ett gammalt facit uppdaterat i linje med nya
  systemet (frö 20261375: W:s 4♠-blås på 13 sp mot en 8 hp-balansering var
  själva felet — nu 2♠, given köps i 3♥). Facit FÖRE fix:
  `auction-advancer-rabatt.test.ts`. Hela sviten grön; mätning M28 i
  systemrevisorn.md.
- **2026-08-07 (B13: öppnarens återbud efter inverterad minorhöjning +
  cue-lägena)** – **Graderade återbud efter 1m–2m (kod §4.2).** Tre hål lagade:
  (1) "stopp" var 4+ korts LÄNGD utan honnörskrav (♠9642 visades som
  spaderstopp) — nu motorns äkta honnörsstopp, billigaste först; (2) en stark
  hand utan 4-korts sidofärg dog i "3m minimum, ej krav" (17 hp + 6m →
  utgångar på 27+ hp passades bort) — nu är 3m strikt 12–14 och 15+ bjuder
  ALLTID krav (utan äkta stopp: bästa sidofärgen som "fantomstopp", samma bud
  som stopp-visningen — styrkan visas i nästa bud); (3) svararen tvingades
  alltid till utgång efter en stopp-visning — nu bromsar 10–12 med 3m ("bara
  minimum"), öppnaren passar 12–14 och driver 15+ (3NT när egna handen täcker
  alla sidofärger, annars andra stoppen under 3NT, annars 5m). Dessutom
  **cue-ronden (§6.2) inkopplad i minorfiten och 2♣-grenen** (agreed trumf):
  i minortrumf cue:as först ÖVER 3NT (under = stopp-letande) och i klar
  drivzon (33+) frågas 4NT direkt (5m ligger över 4NT — cue-buden får inte äta
  frågeutrymmet; frö 20261469 visade tappet). Källa: bridgebum (inverted
  minors). Facit FÖRE fix: `auction-inverterad-rebud.test.ts`. Hela sviten
  grön; mätning M27 i systemrevisorn.md.
- **2026-08-07 (oklart-återbudet, systemfel #2: översyn + två fixar)** –
  Spanar-agentens fem frön KLASSADES före fix (ägarbeslut): 20261155 RÄTT
  (exakt par 3NT) · 20261492 RÄTT (systemriktigt pass, DD-smicker 4NT) ·
  20261228 medvetet-OK (1=4=5=3 kan inte visa hjärtern utan reverse-styrka —
  designen; par bara 3♥ EW). Två äkta fel lagade: **(1) 'oklart'-1NT:an
  routas nu som 1NT-återbud** i svararens dispatcher (kod §5.7) — förr nådde
  NMF-maskineriet aldrig dit, live-lagret improviserade och svararen PASSADE
  den framtvingade fortsättningen (frö 20261317: 8-korts hjärterfit begravd i
  3♣ med 27 hp — nu NMF → 4♥). **(2) Öppnaren rebjuder egen 5-korts färg i
  stället för en skev 1NT** när hen har singel/renons i svararens färg (kod
  §5.2 steg 6b; frö 20260878: 1=4=3=5 rebjöd 1NT med singel spader — nu 2♣).
  Facit FÖRE fix: `auction-oklart-aterbud.test.ts`. Hela sviten grön;
  mätning M26 i systemrevisorn.md.
- **2026-08-07 (2/1 GF: svararen visar högfärgen i återbudet, §9-löftet
  2026-08-06 infriat)** – **Egen 4-korts högfärg bjuds naturligt under 3NT i
  2/1-fortsättningen (kod §4.2/§5.3).** 2/1-regeln (5♣ före 4-korts högfärg
  över 1♦) höll tillbaka högfärgen — men `responderRebidIn2over1Auction`
  saknade grenen som visar den, så handen gick på 3NT/preferens och 4-4-fiten
  begravdes. Ny gren 3b: högfärgen visas när den är auktionens TREDJE färg;
  är tre färger bjudna är budet fjärde färg (§6.6) med konventionell mening
  och 3NT-med-håll gäller som förr (regressionen som lärde oss det: facit
  felrapport #4, 1♠–2♦–3♣ där 3♥ är fjärde färg). Prioritet (ägarbeslut
  2026-08-07): försenat stöd i öppnarens högfärg FÖRE egen högfärg (känd
  5-3-fit slår hypotetisk 4-4). Facit FÖRE fix:
  `auction-2over1-hogfargsaterbud.test.ts` (2♠/2♥ visas, prioritetsfallet,
  kanonisk giv når utgång). Hela sviten grön; mätning M25 i systemrevisorn.md.
- **2026-08-07 (starka återbud, systemfel #3: tre delfixar 4a/4b/4c)** –
  **Starka händer dör inte längre i delkontrakt i tre återbudslägen.**
  **(4a, kod §6.6)** Svararens 6-korts-rebud graderas: ≤10 billigast, 11–12
  hoppinvit, 13+ → fjärde färg (GF) så kravet placerar utgången (`fourthSuit`
  steg 2, `responder-rebids.ts`; frö 20261323: 16 hp + 6 hjärter rebjöd 2♥ →
  pass, 30 hp i 2♥ — nu 3NT). **(4b, kod §5.2)** Öppnarens tredje bud efter
  egen enkel höjning + svararens 3M-invit fanns inte (bara 1NT-auktionerna
  hade ett): ny `openerThirdBidAfterOwnRaise` (`rebids.ts`), 14+ stödpoäng
  accepterar (ägarbeslut 2026-08-07, aggressivare valet framför 15+; frö
  20260982: 15 hp + 4 trumf passade 3♥ — nu 4♥). **(4c, kod §5.2)** Öppnarens
  fortsättning efter egen reverse + partnerns preferens: ny
  `openerThirdBidAfterReverse` (`rebids.ts`), 17-minimum passar, 18+ driver
  (3NT med håll i objudna färgen + 2+ kort i partnerns färg, annars utgång i
  fiten; frö 20261111: 18 hp passade 3♣ — nu 5♣). Wiring i `auction.ts`
  (kanoniska linjens tredjebudsslot). Facit FÖRE fix:
  `auction-starka-aterbud.test.ts` (tre seedfall + tröskel-unitfall). Hela
  sviten grön; mätning M24 i systemrevisorn.md.
- **2026-08-07 (Jordan 2NT: öppnarens fortsättning, systemfel #4)** – **Öppnaren
  passar aldrig partnerns Jordan 2NT (kod §7.8d).** Spanar-agentens frö 20260739:
  `1♥–(X)–2NT[Jordan]` och öppnaren PASSADE med 14 hp (15 stödpoäng) och 9-korts
  fit — 28 hp ihop dog i 2NT. Jordan-igenkänningen fanns bara i tolkningslagret;
  ingen svarsregel. Nya `jordanToAnswer`/`jordanSignoffToAnswer`
  (`auction-live.ts`, forcedAnswers-kedjan, positionsexakt 1M→X→2NT) +
  `openerRebidAfterJordan2NT` (`rebids.ts`: ≤14 stödpoäng → 3M avslut, 15+ →
  4M; ägarbeslut 2026-08-07 "bara 3M/4M", stödpoängströskeln vald framför rå
  hp) + `jordanRaiseAfterSignoff` (`responder-rebids.ts`: Jordan-bjudaren höjer
  3M-avslutet till 4M med 13+, passar med ren limithöjning). Bjuder advancern
  över 2NT lämnas läget till konkurrensmaskineriet (Jordan är inbjudan, inte
  rondkrav i störd fortsättning). Källa: bridgebum jordan_2nt.php. Facit FÖRE
  fix: `auction-jordan-fortsattning.test.ts` (frö 20260739 → 4♥ + trösklarna).
  Hela sviten grön; mätning i systemrevisorn.md (M23).
- **2026-08-07 (splinterregeln: singel A/K är ingen splinterfärg, ägarregel +
  källor)** – **Svararen splintrar aldrig en singel A/K — handen svarar Jacoby
  2NT (kod §4.1).** Motivgiven 20260947 (ur hål D-facitstädningen): Väst ♠K
  ♥AJ942 ♦A653 ♣KQ6 (17 hp, 5-korts stöd) splintrade 3♠ på singel-KUNGEN.
  Splinterns budskap ("devalvera dina honnörer här, räkna ruffvärden") är
  falskt med en singel-A/K — honnören drar ett stick. Källor: bridgebum
  splinters.php ("avoid … if your singleton is a high honor", "a singleton
  king is an even worse holding than a singleton ace" → föredra Jacoby 2NT) +
  BBO-expertkonsensus. Singel-DAM får splintras (drar sällan ett stick själv;
  ägarbeslut 2026-08-07 efter källgenomgång), renons alltid. Ny
  `splinterShortSuits` (`responses.ts`) delas av splinterbeslutet OCH
  kortfärgsvisningen efter relät (`responder-rebids.ts`) så reveal aldrig
  pekar på en singel-K när en renons motiverade splintern. Fall-through:
  en 12-poängshand med blockerad splinter faller systemriktigt till Bergen
  limit (Jacoby är utgångskrav 13+). Facit FÖRE fix:
  `auction-splinter-block.test.ts` (unit + kanonisk giv: blockerad splinter →
  Jacoby → cue-rond → 6♠). Hela sviten grön; revisor-mätning frö 20260721 (se
  systemrevisorn.md).
- **2026-08-07 (etapp 7 hål D steg 1: slaminvit i konkurrens, ägarbeslut)** –
  **Kontroll-komplett 4NT i konkurrenslagret (kod §6.10).** Förskanningens mönster
  E (19 givar): fit funnen genom konkurrens, utgång nådd, sedan naket pass av den
  starka kaptenen. Nya `competitiveSlamTry` + `competitiveRKCPlace`
  (`auction-live.ts`): 17+ (eller 16+ med 3 kontroller) + högfärgsfit i konkurrens
  + förstarundskontroll i ALLA sidofärger + partnern har hoppat → 4NT (RKC); 6M
  bara vid entydigt svar, aldrig storslam. Ett tidigare v0-försök (poängtröskel
  utan kontrollkrav) blåste 8 utgångshänder till slam och revertades — poäng kan
  inte skilja kontroll-slam från utgångshand, därav den tighta grinden. Facit:
  `auction-slam-competition.test.ts` (frö 20260877 → 6♠). Facitstädning
  (ägarbeslut): 20260947 flyttad till splinterspåret (Jacoby-hand, motorn
  splintrade en singel-kung — lagas där), 20261274 struken (premiss stale efter
  2/1-regeln 2026-08-06), 20261272 parkerad med steg 2 (cue-frontend för
  kontroll-ofullständiga händer — kvarvarande ärlig kärna för liten för
  regressionsrisken, `docs/senare.md`). Revisor-mätning 2026-08-05 på exakt denna
  kod: noll regressioner (`$env:REVISOR='1'; npx vitest run
  src/lib/engine/revisor.probe.test.ts`, frö 20260721). Hela sviten grön.
- **2026-08-06 (fjärde färg: svararen placerar utgång, systemrevisorns fynd)** –
  **Svararen passar aldrig sin egen fjärde färg (krav) (kod §6.6).** Spanar-agenten
  hittade frö 20260743 (33 hp): svararen bjöd fjärde färg (2♦, utgångskrav) och
  PASSADE sedan öppnarens svar (2NT) → 33 hp dog i 2NT. `auctionForce` täcker
  medvetet inte fjärde färg, och det fanns ingen fortsättningsregel efter att fjärde
  färgen besvarats. Ny `placeGameAfterFourthSuit` (`auction-live.ts`): svararen
  placerar utgång — **3NT**, eller **4 i sin högfärg** om öppnaren höjde den. Grindad
  till MODESTA händer (<18 hp) — en stark hand (t.ex. felrapport #42:s 21 hp → 6NT)
  fortsätter slamvägen. Tänder på 7/1000 givar, alla → 3NT. Facit:
  `auction-fjarde-farg-fortsattning.test.ts`. Hela sviten grön, 0 regressioner.
- **2026-08-06 (2/1 före 4-korts högfärg över 1♦, ägarbeslut + källa)** – **Utgångs-
  kravshand med 5-korts klöver + 4-korts högfärg bjuder 2♣ före högfärgen (kod §4.2).**
  Grundpelaren i 2/1 = kortaste vägen till game force. Med 12+ och en 5-korts klöver
  bjuder svararen **2♣** (2-över-1 GF) i stället för 4-korts högfärgen på 1-läget.
  Valet 4-korts färg (1-läget) vs 5-korts färg (2-läget) avgörs av styrkan: 9–11 →
  1-läget, 12+ → 5-kortsfärgen. Källor: Couchman (2/1 – GF bjuder längsta först) +
  Porthcawl-tutorialen (uttrycklig 12+-tröskel). **Gäller bara över 1♦** (klövern
  måste till 2-läget); över 1♣ visas den längre rutern billigt på 1♦. Ny gren i
  `respondToMinor` (`responses.ts`, gated `opened==='diamonds'` + `maxMajor===4`).
  Motoranmärkning: den GAMLA texten "Bjud 4-korts hf först" var en förenkling som
  saknade längd/styrka-distinktionen — nu rättad. Facit FÖRE fix: `responses.test.ts`
  ("2/1 GF (2♣) före 4-korts spader"). Svararens ÅTERBUD efter 2♣ (visa högfärgen)
  tas separat. Hela sviten grön (utom pågående WIP-facit), 0 regressioner.
- **2026-08-05 (etablerad högfärgsfit → kontrollbud, ägarrapport)** – **4-läges
  sidobud läses som cue när trumf redan är bestämd (kod §6.2, bara förklaringstext).**
  I hål D-arbetet (giv 20261272) tolkade tolkningslagret ett mänskligt 4♣ som "stark
  höjning av partnerns **ruter**" (via cue-i-deras-färg-grenen) fast en 8-korts
  spaderfit redan fanns (min negativa dubbling visade båda högfärgerna, partnern
  valde 3♠). Med en **etablerad 8-korts högfärgsfit** är trumf bestämd, så ett nytt
  färgbud under utgång (4♣/4♦/4♥ när spader är trumf) är ett **kontrollbud** (cue) som
  visar första-rondskontroll + slamintresse — inte en färghöjning. Ny
  `establishedMajorFit` (`auction-interpret.ts`; högfärg båda bjudit naturligt ELLER
  vald efter egen negativ dubbling) → cue-gren före höjnings-/cue-i-deras-färg-grenarna.
  **Bara förklaringstexten** (tolkningslagret) — motorns budval oförändrat. Facit FÖRE
  fix: `auction-interpret.test.ts` ("etablerad högfärgsfit: 4-läges sidobud =
  kontrollbud"). Hela sviten grön, 0 regressioner.
- **2026-08-04 (utspel hål E + A + G + C + D)** – **Budstyrt utspel (kod §8.3).**
  Byggt mot `docs/utspel-teori.md`. **Hål E:** NT-färgvalet blev "längst OCH
  starkast" (`bestNtSuit`/`bestByLenStrengthMajor` i `play-bot.ts`) – längd primärt,
  vid lika styrka, vid lika högfärg. **Hål A:** utspelet var förr helt budblint
  (`botCardSmartReasoned` slängde `calls` på trick 1). Nu läser motspelarens utspel
  auktionen (`analyzeAuctionForLead` + `openingLeadWithAuction`): leder partnerns
  bjudna färg, undviker motståndarnas, och mot trumf **passivt**. **Hål G:** ess-
  regeln generaliserad till alla honnörsgafflar/tenasser (`unsafeToLead`) – boten
  leder inte bort från K-kn-x-x-x / A-D-x-x-x mot trumf (ägarens ursprungliga poäng).
  **Hål C:** trumfutspel (`trumpLeadCard`, 2/4→lägsta, 3→mitten) i korsruff-läge
  (3+ bjudna motståndarfärger) och som passiv utväg framför att bryta en tenass.
  **Hål D:** singel-för-ruff med korta trumf. Facit FÖRE fix: `play-bot.test.ts`
  ("utspel hål A+G – budgivningen styr", inkl. ägarens ♠KJ843 → ♦3 mot 4♥ men ♠3
  mot 3NT) + `signals.test.ts`. Budvägen gäller BARA `botCardSmart` (appens väg);
  `botCard`/`botCardReasoned` är budblinda som förr. Hela sviten grön (`npm test`),
  0 regressioner. Rekommenderad uppföljning: netto-A/B (`PLAYQ`-proben, git-stash)
  för aggregerad stickeffekt.
- **2026-08-04 (utspel hål B + F)** – **Inre sekvenser + ess-regeln överallt (kod
  §8.3).** Byggt mot den källförankrade teorin (`docs/utspel-teori.md`). **Hål B:**
  `honorLead` (`signals.ts`) kände förr bara igen topp-sekvenser (touch från högsta
  kortet) → K-kn-T-x föll till lågt spotkort. Nu känns även **inre/brutna sekvenser**
  igen: en hög honnör (kn+) med ett glapp ner till en sammanhängande löpa (≥2 kort,
  topp 10+) → led toppen av den inre löpan (Kkn10→kn, K109→10, D109→10, Akn10→kn,
  ADkn10→D, ADkn→D). **Hål F:** ess-regeln (underled aldrig ett ess mot trumf) gällde
  bara trick 1; kortvalet bröts ut till en gemensam `chooseLeadCard` som nu även
  mitt-i-given-utspelet ("jag är inne och leder ur längsta färgen") använder. Död
  `openingLead`-funktion borttagen. Facit FÖRE fix: `signals.test.ts` (inre sekvenser
  + negativa fall) och `play-bot.test.ts` (hål F mitt-i-given + NT-vakt). Hela sviten
  grön (`npm test`), 0 regressioner. Nästa: hål E (skilj NT-färgval) → hål A+G
  (budgivningen + tenass-undvikande).
- **2026-08-04 (utspelsbugg)** – **Underled aldrig ett ess på utspelet mot ett
  trumfkontrakt (kod §8.3, ägarrapport).** Boten valde utspel via ren
  längsta-färg-doktrin: ♣AQJxx (5-korts) föll till spotkortsutspel (5:e bästa) och
  ledde LÅGT under esset — förödande mot slam (spelförarens singel-kung blir gratis,
  esset dör oanvänt). Ny `openingLeadChoice` (`play-bot.ts`): mot färgkontrakt väljs
  den **längsta färg som inte kräver ett ess-underspel** (så en ♠KQJ2-sekvens vinner
  över att underleda ♣AQJxx); har varje färg ett oskyddat ess **cashas** esset i
  längsta färgen. **NT oförändrat** (klassisk längsta-färg-doktrin, ess-underspel OK).
  Facit FÖRE fix: `play-bot.test.ts` ("utspel mot trumfkontrakt – underled aldrig ett
  ess", 3 fall inkl. NT-vakten). Hela sviten grön (0 regressioner).
- **2026-08-04 (felrapport #43)** – **Öppnarens 2NT-relä efter partnerns värde-X
  över stört 1NT (kod §7.8 a, ägarbeslut).** Motorn saknade all logik för öppnarens
  fortsättning efter partnerns straff/värde-X → off-book-reservbud (bar pass) →
  missad utgång fast paret hade 28 hp. Ny logik (`answerNTValueDoubleOpener` +
  `answerNTValueDoubleDoubler`, `auction-live.ts`): mot ett **DONT**-inkliv beskriver
  öppnaren (5-korts färg, annars 2NT som förnekar 5-kort) och svararen placerar
  (pass 8–10 / 3NT 11+). **Enbart mot DONT** – mot ett naturligt inkliv står försvaret
  kvar (felrapport #39-facit skyddat, egen diskriminator-test). *(Riven 2026-09-18:
  X över deras 2-lägesbud är inte längre straff/värden — systems on + stulet bud,
  §7.5; facit-filen borttagen.)*
- **2026-08-04 (felrapport #45)** – **Negativ dubbling som visar BÅDA högfärgerna
  (kod §7.4, bara förklaringstext).** När motståndaren klev in i en lågfärg så att
  båda högfärgerna är objudna (1♣–(2♦)–X) och svararen har 4+ i båda, fastnade
  förklaringen på den första högfärgen ("4+ hjärter") fast handen visade båda.
  `negativeDouble` (`doubles.ts`) nämner nu **båda** högfärgerna (minst 4-4) i det
  läget. **Budet (X) oförändrat — bara texten** rättad. Facit: `doubles.test.ts`.
- **2026-08-03 (cue-bud återinförda, river 2026-07-07)** – **Kontrollbud i motorns
  slamutredning (kod §6.2, ägarbeslut).** 2026-07-07-beslutet att ta bort cue-ronden
  ("ingen kontrollkoll — lita på poängen") revs: cue-bud är expertspelets främsta
  slamverktyg och ren poängräkning missar kontrollberoende slam. Nya principen —
  när **utgång är etablerad (GF) + trumf agreed** cue:ar motorn fritt under utgång
  (en cue är gratis där), och flyttar poängomdömet till beslutet att gå **förbi**
  utgången (`cueSlamAuction` i `slam-auction.ts`, gated på `SlamContext.gameForcing`).
  Ärligt: varje hand cue:ar sina EGNA kontroller (billigaste första-rondskontroll
  uppåt, hoppa över = förneka) och läser partnerns visade. Stoppregel: högst en
  sidofärg utan första-rondskontroll + floor ≥ 31 → 4NT RKC (befintlig svans);
  annars avslut i utgång. Cue-bud **tillkommer bara** — saknas en gratis cue står de
  gamla portarna (driv 33+ / inbjudan 31–32) kvar. Inkopplat: **Jacoby 2NT** (on-book)
  + **New Minor Forcing → öppnarens fördröjda högfärgsstöd** (hål C, on-book, når 6♥
  på frö 20260932: `1♣–1♥–1NT–2♦–3♥–3♠–4♦–4NT–5♣–6♥`). Reverse/hoppskift/2♣ HÅLLS
  (inferrerad, ej agreed trumf → cue skulle läsas naturligt). En bugg fångad av
  facit-testerna: `cheapestFreeCue` re-cue:ade redan visad färg (6♣ blev 5♣) — fixad.
  Facit FÖRE fix: `auction-slam-cue.test.ts` + uppdaterat Jacoby-fall i
  `slam-auction.test.ts`. Mätning (`REVISOR=1 npx vitest run
  src/lib/engine/revisor.probe.test.ts`, frö 20260721, 1000 givar): par-avvikelse
  **270,74 → 270,69**, rätt kontrakt 18,8 % oförändrat, missad lillslam 81 → 80,
  **"för högt" oförändrat (37) — inga blåsta slammar**. Litet men rent netto; det
  mesta av posten ligger i ännu ej wire:ade lägen. Hela sviten grön.
- **2026-07-31 (etapp 7 hål 2)** – **Öppnarens slamtrevare efter svararens 3NT
  (kod, §6.9, mätspåret, ägarbeslut).** Systerfallet till felrapport #42, från den
  sida som SJÄLV har extra: efter `1m–1X–3m(invit-hopp)–3NT` saknade öppnaren en
  väg vidare och föll till det nakna passet (Fynd 1) — lillslammen försvann fast
  öppnaren hade en stark hand med löpande minor. Nu gör öppnaren med **19+ hp** en
  kvantitativ slamtrevare **4NT** (`openerTriesSlamAfter3NT`), och svararen lyfter
  till 6NT med ett maximum / fittande topphonnör i minoren, annars pass
  (`answerOpenerSlamTry`). Smal med flit (ägarbeslut 2026-07-31, "bara äkta extra"):
  en 16–18-hand går från öppnarens stol inte att skilja från en tunn 26-hp-slam
  som bara går på DD, så bara 19+ trevar. Ingen kontrollkoll, taket är 6NT.
  Förskanningen: posten "landade i 3NT" är 24 givar / 15 610 p men heterogen över
  ~5 familjer och mest DD-smicker — bara den 19+-delen är ärligt bjudbar. Mätning
  #21 (frö 20260721): par-avvikelse **271,24 → 270,74**, rätt kontrakt
  **18,7 → 18,8 %**, missad lillslam 82 → 81, **alla andra poster oförändrade, noll
  regressioner** (1 giv, frö 20261020, → exakt par 6NT). Facit-test FÖRE fix:
  `auction-3nt-stopp.test.ts` (huvudfall + tröskeln 19, svararens minimum-avböjande,
  renonsvakten). Hela sviten grön.
- **2026-07-30** – **LEBENSOHL EFTER VÅRT 1NT inkopplad (§7.5, Lager 1).** Den
  gamla skulden ("byggd men ej inkopplad", 0 träffar i svepet) är stängd: modulen
  `lebensohl.ts` skrevs om för det klassiska efter-1NT-läget och kopplades in i
  den levande budgivningen. **Steg noll:** motståndaren klivar nu in **naturligt**
  över 1NT med en stark enfärgshand (6+, 11–15) — annars DONT som förr (§7.6).
  Symmetriskt, så vårt eget DONT-försvar mot deras 1NT fick samma uppdelning
  (ägarbeslut 2026-07-30). Svararen spelar Lebensohl-kärnan (pass / naturligt
  2-läge / 2NT-relä / direkt 3-lägeskrav / direkt 3NT) och öppnaren fullföljer
  reläet med tvunget 3♣. Facit: `lebensohl.test.ts` + `auction-lebensohl-1nt.test.ts`;
  regelsvepet (frö 20260721) gick från 0 → 18 naturliga inkliv + hela
  Lebensohl-konversationen, DONT-posterna växte inte. Takeout-dubbling, slow-shows,
  cue-Stayman och Lebensohl mot konstgjorda inkliv är planerade nästa lager.
- **2026-07-30** – **Försvaret spelar TREDJE HAND HÖGT (§8.6, felrapport #34).**
  Tredje/fjärde-hand-grenen i `play-bot.ts` la förr billigaste vinnaren även när
  den DOLDA spelföraren spelade efter försvararen (Nord ♥5 → Öst tog billigt på
  ♥9). Ny gren (`thirdHandHonor`): är jag försvarare, partnern ledde och bara
  spelföraren (ej den öppna träkarlen) står bakom mig lägger jag min LÄGSTA honnör
  (10+) – snålar med sekvensen och behåller en gaffel över spelföraren (att spela
  esset "högt" krossar det på partnerns låga utspel). Saknar jag honnör står gamla
  regeln kvar. Guardat mot ruff i trumf (visad renons hos kvarvarande motståndare).
  Facit FÖRE fix: `play-bot-third-hand.test.ts` (DDS-låst klassisk finess: tredje
  hand lågt släpper spelföraren +1 stick + själva felrapportens giv). Netto
  (`play-establish.probe`, ESTABLISH=1, 40 seedade givar, frö 20260729):
  spelförarstick 374 → 374 (oförändrat, ingen giv bytte utfall), noll
  regressioner i hela sviten – mönstret är sällsynt i slumpgivar, men den
  rapporterade given är DDS-bevisat lagad. Detalj: `docs/bot-hjarna.md`.
- **2026-07-29 (Steg 5)** – **Bottarna LÄSER markeringar (§8.5).** `signal-decode.ts`
  fick `applySignalReads`: en avskräckande attityd på partnerns färg (högt
  spotkort 8/9/10, bot-motspelare som inte vann) sätter ett HP-tak (`suitHcpCeil`,
  ny i `hand-model.ts`) → samplaren undviker dam+ där. Inkopplat i
  `botCardSmartReasoned` (`opts.decodeSignals`, default på). Bara bottars
  markeringar (aldrig Syd). A/B-mätning (`play-quality.probe.test.ts`, gatad, 20
  seedade givar): netto −1 spelförarstick (bättre försvar), inom bruset –
  ägarbeslut att behålla på. Facit: `signal-decode.test.ts`.
- **2026-07-29** – **Bottarna LÄGGER markeringar i motspelet (§8.5, ny).**
  Encoders i `signals.ts` (UDCA attityd/räkning, Lavinthal) kopplades in i
  `play-bot.ts` via `defensiveSignalCard` (spare-/gardberäkning) + resolvern
  `defensiveFollowSignal`/`defenderFirstDiscardSignal`. Attityd på partnerns färg
  (uppmuntra: dam+ och/eller kort färg), räkning på motståndarens, Lavinthal på
  första saket. Gardregeln behåller de två högsta korten i 3+-färger. Uppmätt
  encode-kostnad (rena tumregler, 239 seedade givar): ~1190 markeringar,
  netto +10 stick åt spelföraren (~0,04/giv), värst +4 på en giv, inga grova
  blundrar – vaktat av `play-bot-signals-neutral.test.ts`. Facit:
  `signals-defense.test.ts` + `play-bot-signals.test.ts`. Att bottarna även
  **läser** markeringar (och att rondgenomgången förklarar dem) byggs separat.
- **2026-07-28 (kväll, etapp 7 hål 1)** – **Öppnarens suutrebid sa "minimum"
  med extra styrka (kod, §5.2, mätspåret).** Förskanningen av "missad lillslam"
  hittade två fel i SAMMA regel (`openerRebidAfter1LevelResponse` steg 5,
  rebids.ts): (a) **taket saknades** — fönstret var `p >= 16 && p <= 18`, så en
  19+-hand föll IGENOM det ned i minimibudet (frö 20261020: 20 hp / 23 TP
  rebjöd "2♣ minimum 12–15" och svararen passade korrekt med 10 hp; 6NT fanns),
  medan syskonfunktionen `openerRebidAfterSemiForcing1NT` haft 19+-rungen hela
  tiden; (b) **steget räknade rå hp** medan grannreglerna i samma funktion
  (reversen steg 3, hoppskiftet steg 4b) väger med `pointsWithFloor(...,
  'starting')` — en 15 hp-hand med 18–19 TP kallade sig därför minimum (frön
  20261279, 20261661, 20261136). Nu väger stegen startpoäng (golvade vid hp, så
  TP bara uppgraderar) och 19+ i HÖGfärg sätter utgången; en minor stannar på
  3-läget. Mätning #20 (samma frö): par-avvikelse **276,49 → 271,38**, rätt
  kontrakt **18,2 → 18,7 %**, missad lillslam −3 140, missad utgång −1 390,
  fel färg −600, netto **−5 110 p**. 11 givar flyttade, **alla till det bättre,
  noll regressioner** — fem blev exakt par. Facit-test FÖRE fix:
  `auction-lillslam-aterbudsstyrka.test.ts` (inkl. gränsvakter för äkta minimum
  och för att TP aldrig nedgraderar). Hela sviten grön.
- **2026-07-28 (kväll)** – **Kvantitativ höjning av partnerns naturliga 3NT
  (kod, §6.8, felrapport #42, ägarbeslut).** Auktionen
  `1♣–1♥–1♠–2♦–2♥–3♦–3NT` passades ut med **21 hp** mittemot öppningshanden
  (bricka 7; given gav 12 stick). Roten: slamportarna var inkopplade bara i den
  kanoniska linjens NAMNGIVNA mönster (Jacoby 2NT, inverterad minor,
  1NT-återbudet, MSS) — placerade partnern kontraktet i ett naturligt 3NT i en
  vanlig färgauktion fanns ingen kvantitativ höjning alls, så kaptenen passade.
  Nu gäller systemets egen kaptensregel även där: egen hand + partnerns visade
  minimum ≥ 33 → driv. Partnern har öppnat på 1-läget i en färg → visat minimum
  12 → tröskeln **21 hp → 6NT**; 20 eller mindre passar. Smal med flit: 3NT ska
  vara senaste budet, motståndarna tysta, ingen renons på egen hand.
  Sangöppningar behåller sina egna portar. Ingen kontrollkoll och storslam
  kräver visshet → taket är 6NT. Facit-test FÖRE fix:
  `auction-3nt-slamhojning.test.ts` (inkl. gränsvakterna 20 hp, ej-öppnande
  partner och renonshanden). Hela sviten grön.
- **2026-07-28 (kväll)** – **Sangsystemet gäller även off-book (kod, §4.3,
  felrapport #41).** Ägaren bjöd 1NT själv i budlådan och auktionen dog på
  fläcken (`1NT–P–P–P`) trots att partnern satt med 15 hp och 5-4 i minorerna
  (bricka 11). Roten: `respondTo1NT`/`respondTo2NT` och öppnarens återbud var
  BARA inkopplade i den kanoniska linjen — off-book gick svaret till det
  generella `offBookResponse`, som kräver att partnern visat en **färg**, och en
  sangöppning visar ingen. Samma hål åt andra hållet: öppnaren kunde inte
  besvara Stayman/transfer/MSS off-book (Stayman-2♣ lästes till och med som
  "krav – ny färg"). Nu kopplas §4.3/§4.4 in på båda sidor av bordet när
  sangöppningen är auktionens enda kontraktsbud och motståndarna är tysta
  (stör de äger §7.8 läget). Svarets betydelse läses ur **budet**, aldrig ur
  partnerns kort. Rapportens giv landar nu i 5♦ via Minor Suit Stayman i stället
  för 1NT. Facit-test FÖRE fix: `auction-sang-offbook.test.ts`. Hela sviten grön.
- **2026-07-28 (kväll)** – **17+ säljer aldrig given över deras 1-lägesöppning
  (kod, §7.1, felrapport #40, ägarbeslut).** Öst passade med **20 hp** över
  Nords 1♥ och given såldes på fläcken (bricka 1). Roten: `overcall` hade inget
  utlopp för 17+ när den enda långfärgen är **öppnarens egen** — den starka
  17+-regeln kräver en EGEN 5+ färg, upplysnings-X:et kräver korthet i deras
  färg, och naturliga inklivet är kapat vid 16. Handen föll rakt igenom till
  pass. Nu dubblar 17+ som sista utlopp, precis som §7.7-försvaret redan gör mot
  svaga tvåor och spärrar. Taket 16 på det naturliga inklivet är oförändrat.
  Ägarens formulering i rapporten: "jag ser hellre en dubbling". Facit-test FÖRE
  fix: `Felrapport #40` i `auction-live.test.ts` + enhetstester i
  `overcalls.test.ts` (inkl. gränsvakten att 16 hp fortfarande passar). Hela
  sviten grön.
- **2026-07-28** – **Försvaret mot deras höjda spärr (kod, §7.7, ETAPP 6
  hål 4, ägarbeslut).** Förskanningens sista hål: budlådan krävde exakt ETT
  kontraktsbud i historiken för ett inkliv, och §7.6/§7.7-försvaret modellerades
  bara direkt över själva öppningen — efter deras öppning + spärrhöjning
  (`2♠–P–3♠` / `1♣–P–3♣`) fanns ingen väg in alls. En 21-poängare passade ut
  `2♦–P–3♦` (frö 20261477), en 18-poängare `2♥–P–3♥` (frö 20261449). Nu väcker
  försvaret med spärrfönstren (`defendPreempt`) både direkt över höjningen och
  i balansering ("låna en kung": X 14→11, färg 13→10, offshape-X med 3 kort i
  deras färg — bara på 3-läget). Samtidigt fick `defendPreempt` taket 16 på
  naturliga inklivet och 17+-utloppet "sälj aldrig given → X" (samma som
  `defendWeakTwo` fick i hål 3). Tre justeringar efter första mätvarvet
  (Mätning #18): 3NT över den höjda spärren kräver 19 direkt / 16 balansering
  (16 direkt stod på Kx-håll och gick djupt bet — X:et tar över och landar på
  par, frö 20261045); kungen lånas INTE mot 4-lägesöppningar (frö 20261533);
  och advancerns tvingade svar på 3-läget+ väljer honnörsstarkare färg på lika
  längd (4♣ på A832 före 4♥ på J982, frö 20261680). Ägarbeslut: höjningar
  förbi 3-läget lämnas, och tunna fördelningsutgångar (6♣ på 19 hp, frö
  20260858) jagas INTE — gränsvakterna ligger i facit-testet. Målkontrakten
  DD-verifierade före fixen. Facit-test FÖRE fix:
  `auction-sparrhojning-svar.test.ts` + enhetstester i
  defense-conventional.test.ts. Hela sviten grön.
- **2026-07-27 (kväll, del 2)** – **Taket i försvaret mot svaga tvåor (kod,
  §7.7, ETAPP 6 hål 3).** `defendWeakTwo` hade cue (15+ 5-5), 2NT-fönstret
  (15–18/12–15), takeout-X och naturligt inkliv (10–16) — men inget utlopp
  uppåt: frö 20260767 (balanserad 21-poängare i balansering), 20261571 (17 hp
  med stark 6-korts klöver) och 20261582 (17 hp balanserad i balansering, ÖVER
  12–15-fönstret) passade alla ut deras svaga tvåa. Nu: **3NT till spel**
  (balanserad 19+ direkt / 16+ balansering, eller stark 6+ minor med två
  topphonnörer + stopp från 15) och **stark X (17+)** som sista utlopp — men
  X:et behåller prioritet när handen har kort i deras färg (flexiblare; på frö
  20260811 var X-vägen 250 p bättre än 3NT). Alla tre målen DD-verifierade:
  3NT ger 10 stick (430/430/630 ≈ par). Facit-test FÖRE fix:
  `auction-svagtva-tak.test.ts` + enhetstester i defense-conventional.test.ts.
  Hela sviten grön.
- **2026-07-27 (kväll)** – **Advancern svarar när de bjuder över upplysnings-X
  (kod, §7.3, ETAPP 6 hål 2).** Förskanningens andra hål: `takeoutDoubleToAnswer`
  kräver att partnerns X är senaste icke-pass — höjde motståndarna (1♣–X–2♣)
  eller redubblade de försvann svaret HELT (frö 20261519: advancern teg med 15
  hp; fem frön totalt: 20260759, 20260811, 20260934, 20261519, 20261521). Nu:
  `advancerFreeBidAfterDouble` (fritt värde-/formstyrt svar; XX = tvångsflykt
  via `answerTakeoutDouble`) + `doublerAnswersCue` (cue besvaras alltid,
  högfärgen först — felrapport #11:s facit styrde prioriteten) + vakten
  `doublerRaisesAdvance` (dubblarens höjning skalar mot vad svaret visade:
  hopp 9–11 → accept 15+, fritt ~6–9 → utgång 19+/invit 16–18, XX-flykt höjs
  aldrig) + två strukturvakter: dubblarens höjning av advancerns färg läses
  inte längre som "X + egen stark färg" (blastade utgång på 8 hp), och
  motståndarnas straff-X på vårt cue friar inte dubblaren från svarsplikten.
  Facit-test FÖRE fix: `auction-upplysningsx-svar.test.ts` + enhetstester i
  doubles.test.ts. Hela sviten grön.
- **2026-07-27** – **Stöddubblingen har fått en svarsväg (kod, §7.4, ETAPP 6
  hål 1).** Systemrevisorns förskanning av "billig offring" visade att svararen
  ALDRIG svarade på öppnarens stöddubbling: svarstvånget efter partnerns X
  stängdes av så fort vår sida bjudit ett kontraktsbud, och stöddubblingen hade
  ingen egen väg. Fem frön (20260884, 20261005, 20261274, 20261433, 20261658,
  1 470 p) lämnade motståndarna i 2-läget dubblat fast vår sida ägde utgång.
  Nu: `answerSupportDouble` + `supportDoublerRebid` (doubles.ts) med detektorer
  i auction-live.ts — svararen svarar naturligt efter styrka (13+ sätter
  utgången, 10–12 inbjuder, minimum bjuder billigast; pass BARA som medvetet
  straffpass med trumfstack), öppnaren accepterar inbjudan med 15+ och
  respekterar att svararens nya färg är rondkrav (§5.5). På de fem fröna nås nu
  5♦, 3NT, 4♠, 4♥ och 5♣ — alla DD-verifierade spelbara. Facit-test FÖRE fix:
  `auction-stoddubbling-svar.test.ts` + enhetstester i doubles.test.ts.
  Rondkravs-stresstestets täckningströskel sänkt 5 → 1 (åtta av nio träffar
  var symptom på just det här hålet). Hela sviten grön.
- **2026-07-25 (genomgång)** – **Lebensohl markerad som ej inkopplad (§7.5, ingen
  regeländring).** En full genomgång av repot visade att `lebensohl.ts` är byggd
  och enhetstestad men aldrig importeras av produktionskoden: ett svep där motorn
  bjöd 3 000 givar gav 0 Lebensohl-bud, medan t.ex. Ogust gav 29 och Drury 12.
  Boken beskrev alltså ett verktyg bordet inte kan. §7.5 har fått en tydlig ruta
  om det tills inkopplingen görs. Samtidigt: en **kopplingsvakt** i
  `src/docs-vakt.test.ts` gör att en budmodul aldrig mer kan tappa kontakten med
  appen utan att testsviten blir röd.
- **2026-07-24 (kväll)** – **Familj C-resten: hoppskift-fortsättningen + slamport
  efter reverse/hoppskift (kod, §5/§5.1, ETAPP 4).** Två delar. **(1)**
  Semi-forcing-hoppskiftets svar (`rebid: hoppskift`, visade 16+) prefererade
  blint 3M under utgång (öppnaren passade kravet) och kollade aldrig fit i
  hoppskiftets egen färg — revisorns frön 20260799 (`1♠–1NT–3♥–3♠–P` med
  K942 i hjärter, 4♥ fanns, tapp 1200), 20260765 (AJ974 → 3NT i st.f. 4♥)
  och 20261334 (KJ982 → 3NT utan spaderstopp). Nu: 4+ i hoppskiftets färg +
  ~8 stödpoäng → utgång i fiten (4♥ / minor: 3NT bara med håll i objudna,
  annars 5m); 3-korts M-preferens med utgångsvärden → 4M; svaga händer
  prefererar billigast som förut. **(2)** Ny slamport efter 1-lägessvarens
  REVERSE (visade 16) och HOPPSKIFT (visade 19) i `buildAuction`: kaptenen
  räknar sin hand mot visat minimum när trumf är säkrad på egen kunskap
  (4+ i andrafärgen / 3+ i förstafärgen som lovar 5+; 4+ mot hoppskiftets
  minoröppning) → driv 33+ (4NT RKC), inbjudan 31–32, annars dagens flöde.
  Facit-test FÖRE fix: `auction-hoppskift-slam.test.ts` (10 fall; syntetiska
  slamgivar DD-verifierade, 6♣ = 12 stick). Hela sviten grön, tsc rent.
- **2026-07-24** – **Slamzon utan trumf efter 2♣ + positivt svar (kod, §4.4,
  ETAPP 4 F1 familj B fix 2).** Kaptenen i slamzon (33+ mot visade 22) utan
  funnen trumf gjorde förr ingenting — linjen dog och live-lagret rebjöd
  färger tills auktionen stannade i utgång (revisorns frö 20261372:
  `2♣–3♣–3♥–4♣–4♥` med 14 hp + AKQJT3 hos svararen; 6♣/6NT hemma, DD 12
  stick). Nu: egen redan visad **6+ färg med minst två topphonnörer** =
  självbärande trumf → **4NT RKC** i den (nyckelkortsvakt mot spelstick-
  öppningar); **6NT direkt bara efter öppnarens 3NT-återbud** (styrkan visad
  BALANSERAD). Första utkastet bjöd 6NT även efter färg-återbud — DD-skannen
  av alla 2♣-slammar fångade frö 20261107 (öppnaren 13 hp spelstick-6-5 →
  6NT åtta stick, fyra bet) och regeln stramades åt med det fröet som vakt.
  Under 33 utan trumf: oförändrat flöde (avgränsning: ingen kvantitativ
  inbjudan i 31–32 utan trumf). Facit-test FÖRE fix: `auction-2c-slam.test.ts`
  utökad till 18 fall (frö 20261372 → 6♣, 3NT-återbudets 6NT-väg,
  under-zonen + 20261107-vakten). Hela sviten grön, tsc rent.
- **2026-07-24** – **Slam efter stark 2♣ + positivt svar (kod, §4.4, ETAPP 4
  F1 familj B fix 1).** Efter 2♣ och ett positivt svar fanns ingen on-book-
  fortsättning när en trumf hittats — linjen tog slut och live-lagret höjde
  bara till utgång eller blastade 5m (revisorns frön 20261101: `2♣–2♥–3♥–4♥`
  med 24+11 hp och 6♥ hemma; 20261050/20261469/20260830: blast till 5m förbi
  RKC). Nu kör `buildAuction` **kaptensmatten** (ärliga slamportar) när trumf
  är funnen — B1: öppnaren stödde svararens positiva färg; B2: svararen har
  3+ kort i öppnarens naturliga färgrebud (lovade 5+): svararen (kaptenen)
  räknar sin hand mot 2♣-öppningens **visade minimum 22** (stark balanserad
  22+ hp eller ~9+ spelstick ≈ samma spelvärde) → **driv 33+** (4NT RKC),
  **inbjudan 31–32** (5M respektive stödhöjningen 4m/5m; öppnaren dömer
  accepten på sina EGNA Bergenpoäng så spelstick-händernas längd räknas
  ärligt), annars sätts utgången (GF). Storslam kräver visshet som förut.
  Facit-test FÖRE fix: `auction-2c-slam.test.ts` (11 fall, inkl. inbjudan
  accept/avböj). Hela sviten grön, tsc rent.
- **2026-07-07 (kväll)** – **ÄRLIGA SLAMPORTAR (kod, §5.2, §5.7, §6, §6.2).**
  Ägarbeslut efter total-granskning: all slamutredning "tjuvkikade" — portarna
  räknade parets FAKTISKA sammanlagda poäng, nyckelkort och kontroller ur båda
  händerna. Nu beslutar varje hand ärligt: **kaptensregeln** (egen hand + visat
  minimum: ≥33 driv, 31–32 inbjudan — kvantitativ 4NT över sang, 5M/4m i trumf;
  partnern accepterar över blott minimum), **härledning** av nyckelkort/ess ur
  svaret + egen hand (tvetydighet: anta högt mot visad 15+, annars lågt +
  partner-rättelse), **storslam kräver visshet**, **kontroll-gaten och den
  automatiska cue-ronden borttagna** (ägarval: lita på poängen; §6.2 gäller
  fortfarande som konvention för manuella cue). `familyAFitTrump` läser bara
  svararens hand (6+ egen hf / 5+ i öppnarens minor; gömda 4-4-fits jagas ej).
  Berör `slam-auction.ts`, `nt-slam.ts`, `auction.ts` (`pairControlsSideSuits`
  borttagen). **Kända ärliga misser** (medvetna, test-låsta): #29-originalgiven
  stannar nu i 3NT (13 hp mot visade 16–18 = under zonen) och familj A-givens
  4-korts minorfit drivs inte (fiten går inte att veta). Slamfrekvens efter
  ändringen (probe 60 000 givar): lillslam ~1/120, storslam ~1/4300 — mänskligt.
  Facit: `slam-auction.test.ts` (omskriven, ärlig mekanik inkl. inbjudan +
  rättelse), `auction-slam-*.test.ts`, `nt-slam.test.ts`. 1090 test gröna.
- **2026-07-07** – **Slam efter öppnarens hopphöjning (kod, §5.2, F1 familj C).** En
  probe (300 000 givar, DD-lösta) visade att paret ofta stannade i **4M** trots
  slamvärden efter **1x–1M–3M** (öppnaren hopphöjer svararens högfärg, 16–18 + 4
  stöd) – slam-arsenalen var inte inkopplad i den formen (41 slamzon-stopp av 1 563
  hopphöjningar, många DD-verifierat kalla slammar). Trumfen är redan överenskommen,
  så `buildAuction` kopplar nu in `slamInvestigation` (svararens högfärg trumf, med
  cue-rond som Jacoby-fiten – INTE skipCueRound) efter hopphöjningen. Portar mot
  överbud: slamzon (**≥33 stödpoäng**), **≥4 nyckelkort** och `pairControlsSideSuits`
  (ess/korthet i varje sidofärg – motorn går deterministiskt vidare till 4NT, så
  gaten krävs som i #29). Utanför portarna står den vanliga kedjan kvar (svararen
  4M / pass). Facit `auction-slam-jumpraise.test.ts` (2 DD-verifierade givar:
  1♥–1♠–3♠ → 6♠ och 1♣–1♠–3♠ → 6♠, båda DD 13). Make-rate-probe (250 000 givar):
  hooken drev slam 328 ggr; av de DD-lösta (18 – resten för tunga att lösa) höll 16,
  2 bet med exakt ett stick (finess-slam) = **88,9 %**, i linje med #29-hooken.
  1089 test gröna, tsc rent. **Kvar i F1:** familj B (2♣), C:s systerfall reverse +
  hoppskift (störst men rörigare – ingen överenskommen trumf).
- **2026-07-07** – **Slam-quirken stängd: hängande cue (kod, F1 familj D).** Probe-
  given `1♥–2NT–4♥` (paret har alla fem nyckelkort + trumfdam, 7♥ kall/DD 13) dog
  förr i **4♠**: `slamInvestigation`s cue-rond lade svararens cue (4♠) UTAN att
  öppnaren kunde cue:a tillbaka (ingen kontroll ovanför spader) → två svararbud i rad
  = olaglig auktion → live-lagret föll av linjen och passade delkontraktet (den kända
  ~0,25 %-slam-quirken). Fix: cue-ronden läggs nu bara som ett **komplett par**
  (svarare + öppnare); saknas öppnarens cue-svar hoppas hela ronden över → rakt på
  4NT RKC. Nyckelkortsporten (≥4) skyddar ändå mot slam med två snabba förlorare.
  Probe (200 000 byggda auktioner): **0 kvarvarande "två-i-rad"** (var >0 före).
  Facit `auction-slam-jacoby-cue.test.ts` (→ 7♥) + uppdaterad regression i
  `slam-auction.test.ts`. 1087 test gröna, tsc rent.
- **2026-07-07** – **Slam efter 1NT-återbud, OBALANSERAD del (kod, §5.7, F1 familj
  A).** Fortsättning på jämn-delen nedan: en obalanserad svarare med en **färgfit**
  mittemot 1NT-återbudet driver nu **färgslam** i stället för 3NT. `familyAFitTrump`
  (`slam-auction.ts`) väljer trumf (6+ egen hf → den; annars 8+ korts hf-fit; annars
  8+ korts minorfit, öppnarens minor först); `buildAuction` kör då `slamInvestigation`
  (skipCueRound + `pairControlsSideSuits`-gate, som #29) → 4NT RKC → 6 i färgen.
  Self-limitar (≥33 stödpoäng, ≥4 nyckelkort). Facit: probe-givan ♠A ♥AKJT ♦KQT8
  ♣J854 (4-4-4-1, 9-korts klöverfit) → **6♣**, DD-verifierat 12 stick (`auction-slam-
  1nt-rebid.test.ts`). Make-rate-probe: färgslammarna som DD-löstes gick hem. 1086
  test gröna, tsc rent. **Kvar i F1:** familj B (2♣), C (hoppskift/reverse), D (Jacoby-
  läcka).
- **2026-07-07** – **Slam efter 1NT-återbud (kod, §5.7, F1 familj A).** En
  utforskningsprob (40 000 givar, DD-lösta) för att **bredda slam-utforskningen**
  visade att en svarare med slamvärden mittemot öppnarens 12–14 1NT-återbud bara
  blåste **3NT** – slam-arsenalen var inte inkopplad i den auktionsformen (den fanns
  bara för Jacoby 2NT, inverterad minor, hopp-återbud i minor, MSS och Gerber-över-
  2NT). Nu kopplar `buildAuction` in `gerberRebidInvestigation` (`nt-slam.ts`) efter
  `1m–1M–1NT`: en **jämn** svarare (ingen 5-korts färg) med **≥33 hp ihop** frågar
  ess med **Gerber 4♣** och placerar 6NT/7NT i stället för 3NT. Räknar FAKTISK
  kombinerad hp (öppnaren är ett spann 12–14) och stannar i 4NT om två ess saknas
  (återanvänder `buildGerberSequence`). 5-korts högfärg → NMF-vägen; obalans →
  färgslam (senare steg i F1). Facit `auction-slam-1nt-rebid.test.ts` (1♣–1♥–1NT
  → 6NT, DD-verifierat 12 stick). 1085 test gröna, tsc rent.
- **2026-07-07** – **Felrapport #33 + #32-budgivning.** (1) **#33 – advancern hoppar
  inte förbi utgång:** i `raiseWithFit` (`auction-live.ts`) räknades en "inbjudande
  hopp" som partnerns nivå + 2, så över partnerns 5♦ blåste boten **7♦** (grand slam
  på 28 hp). Nu kapas inbjudande/enkla höjningar vid utgångsnivån (högfärg 4, lågfärg
  5) och advancern **passar** när partnern redan nått utgång (slamvärden sköts av
  sp≥13-grenarna). Facit `auction-advancer-cap.test.ts`. (2) **#32 – 6-5-öppning
  (§3):** ägarregel — 6-korts lågfärg + 5-korts högfärg öppnar HÖGfärgen med 12–15,
  LÅGfärgen med 16+ (kan reverse:a in högfärgen). `openings.ts`; facit i
  `openings.test.ts`. (#32:s spelfel + #34:s försvar = uppskjutet spelmotor-spår.)
  1084 test gröna, tsc rent.
- **2026-07-07** – **Slam efter hopp-återbud i egen minor (kod, §6, felrapport #29).**
  #29: N ♣AQJT94 (19) öppnade 1♣, S svarade 1♠, N hoppade 3♣ (16–18, 6+ klöver);
  boten stannade i 3NT trots en KALL slam (6♣/6NT/7 = 13 stick DD). Nu driver paret
  mot slam: efter `1m–1M–3m` med svararens fit (3+ i minoren) kopplar `buildAuction`
  in `slamInvestigation` (minoren som trumf) → 4NT 1430 RKC → placering (6♣ på #29).
  Cue-ronden hoppas medvetet över här (`skipCueRound` – ingen explicit trumf-
  överenskommelse före frågan, en cue kunde bli olaglig). I stället en **kontroll-
  gate** (`pairControlsSideSuits`): paret måste ha ess eller korthet i VARJE sidofärg
  innan slam-blasten, annars kunde RKC bjuda slam med två snabba förlorare i en
  objuden färg (bevisat i probe). Slamzon-porten (≥33 stödpoäng) + nyckelkortsporten
  (≥4/5) hindrar överbud på icke-slamhänder. Probe: av lästa DD-lösta går ~85 %+ hem.
  Facit `auction-slam-jumprebid.test.ts` (#29 → 6♣). 1080 test gröna, tsc rent.
- **2026-07-07** – **Systems-on över 2♣–2♦–2NT (kod, §4.4).** Efter öppnarens
  2NT-återbud (22–24) använder svararen nu samma konventioner som mot en naturlig
  2NT-öppning – **Stayman (3♣) och transfers (3♦/3♥) + Texas** – för att hitta
  4-4- och 5-3-högfärgsfit i stället för att blint bjuda 3NT (samma dags tidigare fix).
  Svararen bjöd väntebudet 2♦ (0–7 hp), så poänggränserna sänks två steg (utgång
  redan från 3 hp; 22+3 = 25). Återanvänder det befintliga 2NT-svarsmaskineriet
  via en `openerMin`-parameter (default 20 → naturlig 2NT-öppning byte-identisk):
  `respondTo2NT` / `openerRebidAfter2NTResponse` / `responderRebidIn2NTAuction`
  (`responses-2nt.ts` + `responder-rebids.ts`), hopbyggda i `strong-2nt-systemson.ts`
  och inkopplade i `buildAuction`. Effekt: ~30 % av alla 2♣–2♦–2NT-auktioner når
  nu en högfärgsutgång (4♥/4♠) som förr blev 3NT; svaga 5-färger signar av i 3♥/3♠
  i stället för 2NT. Facit `auction-2c-gameforce.test.ts` (4-4 Stayman → 4♥, 5-4 →
  högfärgsutgång). 1079 test gröna, tsc rent.
- **2026-07-07** – **2♣-öppningen håller sitt utgångskrav i live-lagret (kod, §4.4).**
  En utforskningsprob (300 000 givar) visade att **~64 % av alla ostörda 2♣-
  öppningar dog i DELKONTRAKT** trots att 2♣ är ovillkorligt utgångskrav (82 % av
  stoppen hade 23+ hp = rena kravbrott). Roten: `auctionForce` (`auction-live.ts`)
  kände igen 2/1 och rondkrav men **inte den starka 2♣-öppningens game-force** –
  `buildAuction` bygger bara ett par bud av 2♣-linjen och överlämnar resten, som
  passades bort. Fix: (1) ny 2♣-gren i `auctionForce` (game-krav tills utgång;
  undantag `2♣–2♦–2NT` = inbjudande) → `honorForce` driver vidare i stället för
  pass. (2) `respondToStrong2NTRebid`: efter `2♣–2♦–2NT` (22–24) bjuder svararen
  **3NT med 3+ hp** (22+3 = utgång), passar bara med 0–2. Delkontrakt-andelen föll
  **63,9 % → 1,7 %** (resten legitima bustar / korrekta 23–24-stopp). Full systems-
  on (Stayman/transfer över 2NT-återbudet) medvetet uppskjuten. Facit:
  `auction-2c-gameforce.test.ts` (6 givar, röda före). 1077 test gröna, tsc rent.
- **2026-07-06** – **Stark jämn hand når utgång efter minorhöjning i konkurrens
  (kod + §3/§5.10, felrapport #30).** Ägarbeslut (båda vägarna). (1) **Öppnings-
  uppgradering:** en jämn 19-hand med startpoäng ≥20 (många ess/kvalitetsfärger)
  öppnar **2NT** i stället för 1 i färg (`openings.ts`; facit i `openings.test.ts`).
  Fixade den rapporterade given: ♠AJ84 ♥AQJ9 ♦986 ♣AK öppnar nu 2NT → 3NT.
  (2) **Återbudsfix:** när vår minor höjs i konkurrens visar öppnaren en stark
  sangduglig hand med stopp – **3NT** (20+) / **2NT-inbjudan** (18–19), och höjaren
  accepterar 3NT med ett maximum (`openerStrongNTAfterMinorRaise` +
  `answerOpenerNTInvite` i `auction-live.ts`; facit i
  `auction-opener-minor-raise-nt.test.ts`). 1071 test gröna, tsc rent.
- **2026-07-06** – **Svagt hoppskift avskaffat (kod + §4.1/§4.2, felrapport #31).**
  Ägarbeslut. Svararen hoppade förr till 2♥/2♠ med en svag 6-korts högfärg (t.ex.
  1♦–2♥). Ny grundregel: när partnern har öppnat håller svararen budgivningen LÅG
  och bjuder den nya färgen billigast på 1-läget (1♥/1♠, rondkrav) så partnern får
  utrymme att beskriva sin hand – ett hopp berövar t.ex. 1NT. `respondToMajor` +
  `respondToMinor` (`responses.ts`) faller nu ned till 1-lägessvaret; öppnarens
  hantering av ett MANUELLT hoppskift (om ägaren själv hoppar) lämnas orörd i
  `rebids.ts`/`auction-interpret.ts`. Facit: `responses.test.ts` (svaga 6-korts-
  händerna + #31-handen ♠7 ♥KT6432 ♦Q4 ♣A986 över 1♦ → 1♥). 1062 test gröna.
- **2026-07-05** – **Starka upplysningsdubblingen: game-hopp borttaget + flerronds-
  fortsättning byggd (kod, live).** Ägarbeslut. (1) Det starka återbudet hoppar inte
  längre rakt till utgång – det bjuder färgen **lägst** (rondkrav); ett game-hopp mot
  en partner med 0 hp kan bli katastrof. (2) Ny KONTROLLERAD fortsättning i
  `auction-live.ts`: partnern **tvångssvarar** återbudet (stödstege med 3-korts stöd,
  annars egen/näst längsta objudna färg), den starka handen **dömer game på TP**
  (6+ färg & **22+ TP** = hopp till 3-läget = utgångskrav, annars lägsta nivå),
  partnern svarar 3-hoppet (utgång m. 1–2 stöd / 3NT nekar). Regler i §7.3. Ordet
  "monster" bannlyst genomgående (ägarbeslut) → "stark hand". *Öppen finslipning:*
  den starka handens dom **efter en stödhöjning** (partnern visade fit) körs på en
  medvetet konservativ default – se 👀 Bevaka i CLAUDE.md.
- **2026-07-05** – **Störd budgivning nedskriven i läsbara sektioner (§5.4, §7.8).**
  Redaktionellt (ägarmandat: allt som bottarna gör ska gå att läsa på sidan) –
  **ingen kodändring**. Tre live-beteenden som förr bara låg i koden/ändringsloggen
  fick nu egna sektioner: **§5.4** öppnarens rond-2 i inklämt konkurrensläge
  (delbit 6: pass / 3M / X=game try / 4M + partnerns svar), **§7.8 (a+b)** svar när
  motståndarna stör vårt 1NT (DONT) eller vår svaga tvåa/spärr (delbit 4), och
  **§7.8 (c)** straffdubbla deras flykt efter vårt 1NT + XX (delbit 5).
- **2026-07-05** – **Takeout Double fick en egen sektion (§7.3).** Redaktionell
  omstrukturering (ägarbeslut) – **ingen kodändring, inget ändrat botbeteende**.
  All upplysningsdubbling (takeout) samlas nu i **§7.3 Takeout Double**: grundfallet
  efter en bjuden färg (max 2 i deras, 3+ i var och en av de tre objudna, 10+), den
  starka 17+-handen (dubbla först, visa egen färg sedan), fallet efter två bjudna färger (4-4 i de två
  objudna, 10+) och takeout mot svaga tvåor (12/13/10) och spärrar (14+). Övriga
  dubblingar (negativ, responsiv, stöd) flyttades till **§7.4**; Lebensohl→§7.5,
  DONT→§7.6, konventionella öppningar→§7.7 (takeout-raderna där ersatta med en
  hänvisning till §7.3). Sidan "Budsystem" läser boken direkt, så sektionen syns
  live efter push.
- **2026-07-05** – **Felrapporter #20/#22/#23 + takeout-utbyggnad (live).** Fyra
  felrapporter avklarade: **#20** DONT-advancern relä:ar 2♦ (pass-eller-rätta) i
  stället för att passa singel-klöver, och inklivaren rättar till sin högre färg;
  **#22** stark svarare (19+ hp) tar utgång även mittemot en minimum-Ogust (4M med
  fit, annars 3NT); **#21** stängd som "inget fel" (botens pass var sund bridge);
  **#23** en 17+ stark enfärgshand upplysningsdubblar och visar sedan sin färg via
  ett **starkt återbud** (se §7.3). Samtidigt byggd **tvåfärgs-takeout**
  (1♦–P–1♥–X = 4+4+ i objudna, §7.3) och en takeout-bugg lagad: advancern kunde
  förr svara i motståndarnas egen färg – nu utesluts alla bjudna färger. **Medvetet
  EJ byggt:** den rena starka 17+-enfärgshanden *efter två bjudna färger* (kräver
  ändring i buildAuction-linjen – framtida jobb). Hela sviten grön, tsc rent.
- **2026-07-04** – **Felrapportering i Budvisningen (mergepunkt `213d90e`, live).**
  Samma `FelrapportDialog` som i Spela kort är nu inkopplad i Budvisningen
  (`Spela.tsx`): knappen "Rapportera fel →" dyker upp så snart auktionen budats
  färdigt – man behöver inte spela klart korten (görs ändå aldrig här).
  Kontraktet härleds ur buden (`contractFromCalls`), inga stick följer med.
  Dialogen fick valfria `title`/`intro`/`categories` så Budvisningen visar
  bud-specifik text ("Rapportera fel i budgivningen" + `BIDDING_REPORT_CATEGORIES`:
  Felaktig budgivning / Fel budförklaring / Fel slutkontrakt / Annat) utan att
  röra Spela kort-varianten. UI/verktygsändring – ingen budregel påverkad; hela
  sviten grön.
- **2026-07-04** – **R1 Fynd #2 delbit 6: öppnarens rond-2 i inklämt konkurrens­läge**
  (hela sviten grön, gren `feat/opener-competition-round2`). Efter partnerns enkla
  högfärgshöjning i konkurrens (`1M–(inkliv)–2M–(deras inklämda bud)`) fattar
  öppnaren nu ett riktigt beslut i stället för att falla till den grova off-book-
  catch-allen: **pass** (dött minimum) · **3M** (minimum + 6:e trumfen, lagen om
  totala stick) · **X = MAXIMAL DUBBLING** (game try, ~15–17 – motståndarnas bud
  klämmer bort cue-budet så X blir game try, INTE straff i just det läget) · **4M**
  (utgång, 18+). Partnern svarar X:et **4M** (accept, 8+ stödpoäng) / **3M**
  (avböjer, minimum). Golven speglar den ostörda `openerRebidAfterSimpleRaise`
  (15+ game try, 18+ utgång). Skopat till det INKLÄMDA läget (cue hamnar över 3M).
  Två detektorer i `decideCall`, FÖRE `maybePenaltyDouble` (maximal-dubblingens
  kända avvägning: straffdubblingen ges medvetet upp där). Ägarbeslut 2026-07-04
  (rättad från ett felaktigt cue-förslag – 3♥ är olagligt under 3♠). Facit före
  fix: `auction-opener-competition.test.ts`. Kvar av #2: öppnarens rond-2 när
  partnern bjöd ny färg/1NT, balanseringens lättnad, bredare flerronds-konkurrens.
- **2026-07-04** – **Revision R4 (gren `audit/r4-dok-ai`): rättat Bergen 3♣-golvet
  i boken.** Boken angav tidigare **3♣ = 7–10** samtidigt som **3♦ = 10–12** →
  talet 10 låg i båda. Koden (`responses.ts`) placerar en exakt 10:a i **3♦
  (limit)**, så bokens rätta intervall är **3♣ = 7–9, 3♦ = 10–12**. Endast
  redaktionell rättelse (§4.1-tabellerna + översikten) – **ingen beteendeändring**.
  Fynd #1/#3/#4/#5 lagade (facit först). **Fynd #2 delbit 1: DONT (§7.5) mot deras
  1NT inkopplad** i den levande budlådan (var kodad men aldrig anropad). **Ägar-
  beslut:** golv **8 hp i direkt sits, 6 hp i balansering** + rätt form
  (5-4+ eller 6-korts). Advancerns relä (2♣ efter X) + X-arens rättelse byggda så
  en DONT-X aldrig spelas som straffdubbling. Kvar av #2: takeout/Lebensohl mot
  svaga/spärr, Mathe, konkurrens efter våra egna öppningar. 1635 tester gröna.
- **2026-07-02** – **Felrapport #2–4 lagade: kravbud får aldrig passas** (testsvit
  1507, commit `df5bf21`, live). Tre spelade givar där bottarna passade bort krav:
  (1) **öppnarens svar på negativ dubbling** byggt (`openerAnswerNegativeDouble`,
  §7.3 "öppnaren svarar som på en upplysningsdubbling": utlovad hf billigast /
  hopp 16+ / NT med stopp / egen 6+ färg – aldrig pass) + **advancern höjer
  partnerns hoppinkliv spärrande med 3-korts stöd** (hoppinkliv lovar 6+ kort);
  (2) **öppnarens svar på fjärde färg** byggt (`openerAnswerFourthSuit`, §6.6-
  prioriteten: stöd / extra längd 6-4·5-5 / NT med stopp / höjning – aldrig pass,
  undantagen respekteras); (3) **svararens fortsättning i 2/1 GF** byggd
  (`responderRebidIn2over1Auction`, §5.3: fast arrival, försenat stöd, NT med
  stopp, andrafärgshöjning – aldrig pass under utgång; facket saknades helt i
  `responderSecondBid`). Alla tre givarna facit-låsta exakt ur rapporterna.
  **Beslut:** /felrapporter lämnar alltid en STANDARDRAPPORT (vad hände /
  anledning / fix / test) – inskrivet i kommandofilen.
- **2026-07-02** – **Flakigt MC-slutspelstest stabiliserat** (testsvit 729, endast
  testfil – motorn orörd). 6-korts NT-testet i `play-bot-smart.test.ts` föll ~1
  gång av 10–20: Monte-Carlo-röstningen samplar via `Math.random` och med 60
  sampel valde den ibland fel kort av ren slumpvarians. Seedskanning (30 seedar):
  60 sampel föll för 3/30, **100 sampel för 0/30**. Fix: sampelbudget 60 → 100 +
  deterministisk seedad slumpström (mulberry32 via `vi.spyOn(Math, 'random')`,
  återställd i `afterEach`). Verifierat: testfilen 20/20 gröna körningar,
  `npm test` × 3 = 729 passed. Commit `5117d3f`.
- **2026-07-02** – **FAS 11 – tänj MC-fönstret + webworker (av huvudtråden)**
  (testsvit 727). **Uppmätt** (riktiga givar): Monte-Carlo tog redan ~2 s vid 7
  kort och 8+ s vid 8 kort – på huvudtråden fryser det fliken. Lösning: (1) MC
  flyttad till en **webworker** (`mc-worker.ts`) → gränssnittet fryser aldrig,
  visar "Bot-hjärnan räknar (Monte Carlo) …" och faller tillbaka på tumregeln vid
  timeout/fel; (2) **adaptiv budget** (`mcBudget`): färre kort = fler sampel
  (billigare, bättre), 8 kort = bantad budget (~3,7 s); (3) **MC-fönstret tänjt
  7 → 8 kort** (nu ofarligt av huvudtråden). `usesMonteCarlo` avgör om ett drag
  räknas i workern eller inline. Verifierad i webbläsaren (worker hämtas med rätt
  base-path, postMessage-rundtur 37 ms, inga fel). Facit i `play-bot-smart.test.ts`.
- **2026-07-02** – **FAS 11 – "Varför?"-knapp (botten förklarar sitt kortval)**
  (testsvit 721). `play-bot.ts` fick `botCardReasoned`/`botCardSmartReasoned` som
  ger SAMMA kort som förut + en klartextsmotivering: utspel (§8.3 topp av sekvens
  vs. 3:e/5:e bästa), "cashar säker vinnare", "andra hand lågt", "ruffar aldrig
  partnern", "vinner billigast", och Monte-Carlo-draget ("delade ut N troliga
  lägen … flest stick i snitt"). De gamla `botCard`/`botCardSmart` är tunna
  wrappers (oförändrat beteende, alla tester gröna). Inkopplat i `Play.tsx`: efter
  varje botdrag visas "Öst spelade 3♣. **Varför?**" → klick fäller ut motiveringen.
  Verifierad i webbläsaren. Facit i `play-bot.test.ts`.
- **2026-07-01** – **FAS 11 pt 50 – signalavkodning (öppningsutspelet → hand-modellen)**
  (testsvit 717). Ny `signal-decode.ts`: motspelaren *läser* botens öppningsutspel
  och matar in slutsatsen i hand-modellen så Monte-Carlo-samplaren delar ut de
  dolda händerna troligare. Två **vattentäta**, ärliga slutsatser: (1) **längd** –
  boten leder ur sin längsta färg och en 13-kortshand har alltid ≥4 i sin längsta
  → utspelsfärgen ≥4 kort; (2) **honnör** – bara när det utspelade kortet bevisligen
  är utspelarens högsta i färgen (alla högre kort syns för den agerande) och är en
  honnör → utspelaren håller den touchérande honnören under (A→A-K, K→K-D, D→D-kn,
  kn→kn-10). Undviker A-D-kn-fällan (kn som 3:e bästa). **Ingen tjuvkik:** bara
  bottars utspel avkodas (deterministisk §8.3), aldrig människans (Syd).
  Hand-modellen fick ett **per-färg-HP-spann** (`suitHcp`) som samplaren
  (`monte-carlo.satisfies`) nu upprätthåller → den avkodade honnören placeras
  faktiskt hos utspelaren. Inkopplat i `botCardSmart`. Facit i `signal-decode.test.ts`
  (e2e: samplaren tvingas ge Öst D♥ efter K♥-utspel med A♥ synlig).
- **2026-07-01** – **FAS 11 pt 47–49 – facit-granskning av `signals.ts` mot §8**
  (testsvit 711). Alla encoders lästa mot systemboken → **svaren matchar facit**
  (honnörsutspel topp-av-sekvens, 3:e/5:e spotutspel, UDCA omvänd attityd/räkning,
  Lavinthal-sak). **Ingen kodändring.** Låste 14 tidigare oskyddade facit-beteenden
  i `signals.test.ts`: inre/längre honnörssekvenser (K-Q-10→K, A-K-Q-J→A),
  topp-utan-sekvens-fallbacken (A-J-10-9 → spot 3:e bästa), längre spotfärger
  (7-korts→lägsta, 8-korts→3:e), samt dubbelton/singel-spare för attityd/räkning/
  Lavinthal. Känd förenkling (som Rusinow, §8.4): inre sekvenser under en glapp-topp
  leds inte som honnör utan faller till spot – noterad, ej byggd.
- **2026-07-01** – Budmotorn: **FAS 10 (försvarsbud §7)** facit-granskad + klar
  (testsvit 644). Alla §7-verktyg lästa mot systemboken → **svaren matchar facit**
  (inkliv/Michaels/ovanlig 2NT, upplysnings-/negativ-/responsiv-/stöddubbling,
  Lebensohl, DONT, Mathe, svaga tvåor, Multi, spärrar). **Byggd lucka:**
  `advanceTwoSuiter` (`overcalls.ts`) – advancerns svar på partnerns tvåfärgsinkliv
  (Michaels / ovanlig 2NT), som saknades helt. **Ägarbeslut** (se §7.2 ovan):
  preferens till den längsta av partnerns färger (lika → högfärgen), aldrig pass
  ostört, contested → pass tillåtet. Facit i `overcalls.test.ts`. **Nästa gång:**
  FAS 11 kortspel/motspel-förfining.
- **2026-07-01** – Budmotorn: **FAS 9 (passad hand: Drury)** klar (testsvit 635).
  Facit-granskning §6.7: Drury-basen (`responses-drury.ts`) matchar systemboken –
  ingen textändring behövdes. **Byggd lucka:** `responderAnswerDrury` – svararens
  (passade handen) placering efter öppnarens Drury-återbud, inkopplad i
  `responderSecondBid`. Auktionen dog förut vid öppnarens 3M-utgångsförsök.
  **Ägarbeslut:** acceptera 3M med **stödpoäng ≥ 11** (`max(hp, dummyPoints)`),
  annars pass; öppnarens 2M-signoff / 4M-utgång passas. Signoff-auktioner stängs
  nu med svararens pass. E2e `1♥–2♦–3♥–4♥`. **Nästa gång:** FAS 10 försvarsbud.
- **2026-07-01** – Budmotorn: **FAS 8 (slamsystemet)** klar (testsvit 630, commit
  `340028a`): MSS-slam, facit-granskning §6.1–6.5, Gerber över 2NT, Exclusion när
  renons rankar över trumf.
- **2026-07-01** – Budmotorn: **FAS 6 (minorsystem) + FAS 7 (svaga öppningar)**
  facit-granskade och kompletta (testsvit 612). FAS 6: minor-regeln facit-låst,
  **svararens fortsättning efter inverterad minor byggd** (mot 3NT), svaga
  hoppskift verifierade (**ägarbeslut: inget 1♦–3♣**, §4.2 ovan). FAS 7: svaga
  tvåor/Ogust verifierade, **öppnarens feature-visning på spärr byggd** (§4.6),
  **Regel 2-3-4 inkopplad som sårbarhets-/kvalitetsgrind på spärröppningen**
  (ägarbeslut, öppningsstruktur: topphonnörer A/K/Q i den långa färgen – 3-läget
  ej sårbar ≥1/sårbar ≥2, 4-läget valfri/≥1; 12 HP-golvet orört). Presshöjning
  över spärr avvisad (bara utgångsvärden). **Nästa gång:** FAS 8 slamsystemet.
- **2026-06-25** – Systembok skapad. Öppningsbud + minor-regeln nedskrivna.
- **2026-06-25** – Avsnitt 4.1 (Svar på 1♥/1♠) nedskrivet: höjningar, splinter
  (3-läge=singleton, 4-läge=renons), Jacoby 2NT, svagt hoppskift (endast 1♥–2♠),
  semi-forcing 1NT med fortsättningsnot.
- **2026-06-25** – Jacoby 2NT-fortsättningen nedskriven (öppnarens återbud,
  renons via 4-läget, svararens cue-bids). Källmaterial (PDF) tas ur repot;
  `*.pdf` ignoreras framåt.
- **2026-06-25** – Jacoby-valen bekräftade: sidofärg = minst ess/kung (Cohen),
  3NT = 14–15. **Nästa gång:** splinter-fortsättningen i §4.1 – öppnarens väg
  mot slutkontrakt efter en splinter (nedvärdera vid slöseri mittemot kortfärg;
  annars cue-bid / 1430 RKC). Avvaktar ev. referens från ägaren.
- **2026-06-26** – Beslut: **Bergen-höjningar** införda (standard: 3♣ = 7–10,
  3♦ = 10–12, 3 i högfärgen = spärr) och splintern flyttad till **tvetydig
  splinter** (3♠ över 1♥ / 3♥ över 1♠; relä visar kort färg). §4.1 omarbetad:
  höjningsprinciper, båda svarstabellerna samt Bergen- och splinterfortsättning
  med slamvärdering (nedvärdera honnörer mittemot kort; annars cue-bid / 1430
  RKC). Källa: bridgebum.com. **Nästa gång:** för in övningar i appen som
  tränar Bergen + tvetydig splinter (JSON under `src/data/exercises/`), eller
  fortsätt systemboken med §5 (öppnarens återbud).
- **2026-06-26** – **Bergen game try** tillagd i §4.1: efter enkel höjning
  (1♥–2♥ / 1♠–2♠) bjuder öppnaren konstgjort **2NT** som utgångsförsök och
  svararen beskriver minimum/maximum + form/kortfärg. Källa: bridgebum.com.
- **2026-06-26** – §4.1 kompletterad på svarssidan: **direkt 3NT** på 1♥/1♠
  (13–15 hp, balanserad, exakt 2 i högfärgen, till spel) samt not om att
  **balanserad inbjudan utan stöd** går via semi-forcing 1NT → 2NT (direkt 2NT
  är Jacoby).
- **2026-06-26** – §4.2 (svar på 1♣/1♦) nedskrivet: 4-korts högfärger upp, 1NT
  6–10 ej krav, **inverterade minorhöjningar** (1m–2m stark 10+ krav, 1m–3m svag
  spärr), 2/1 GF, svaga hoppskift, 2NT 11–12 inbjudan, 3NT 13–15. Öppnarens
  fortsättning efter stark höjning (stopp-visning → 3NT). Källa: bridgebum.com.
- **2026-06-26** – Förkortningar införda i löptext: **hf** = högfärg, **lf** =
  lågfärg (definierade i §2). Konventionsnamn (t.ex. "Inverterad minor", "Minor
  Suit Stayman", "Minor-regeln") behålls oförändrade.
- **2026-06-26** – §5 påbörjad: allmänna principer (styrkenivåer 12–15/16–18/19+,
  reverse, hoppskift, 2NT 18–19) och §5.1 öppnarens återbud efter semi-forcing
  1NT (1♥/1♠), inkl. pass-möjligheten. Källa: bridgebum.com. **Nästa gång:**
  §5.2 återbud efter 1-läges färgsvar (t.ex. 1♣–1♥) och i 2/1 GF-budgivning.
- **2026-06-26** – §5 utbyggd: §5.2 öppnarens återbud efter 1-läges färgsvar
  (stöd/hopphöjning, ny färg, NT-stege 1NT=12–14 / 2NT=18–19, reverse 16+,
  hoppskift 19+, splinter) och §5.3 principer i 2/1 GF (naturligt/lugnt, fast
  arrival). Källa: bridgebum.com. **Nästa gång:** 1NT-öppningens svar (Stayman,
  transfers m.m.) eller §6-konventionerna en i taget.
- **2026-06-26** – §4.3 (svar på 1NT) påbörjad: översikt + **Stayman** (2♣,
  öppnarens 2♦/2♥/2♠) och **Jacoby-transfer** (2♦→♥, 2♥→♠, superaccept,
  svararens fortsättning). Källa: bridgebum.com. **Nästa gång:** Texas, Smolen
  och Minor Suit Stayman (2♠ + 4-läget) i §4.3.
- **2026-06-26** – §4.3 färdig: **Smolen** (1NT–2♣–2♦–3♥/3♠ = 4-5 i hf),
  **Texas-transfer** (4♦/4♥, utgång utan slamintresse) och **Minor Suit
  Stayman** (2♠, 5-4+ minorer) tillagda; översiktens 3- och 4-läges-svar
  definierade. Källa: bridgebum.com. **Nästa gång:** stark 2♣, svaga tvåor
  eller §6-konventionerna.
- **2026-06-26** – §4.4 (svar på stark 2♣) nedskrivet med **2♦ väntebud**:
  positiva svar (8+, 5+ färg), öppnarens återbud (2NT 22–24, 3NT 28–30,
  naturliga färgrebud krav) och **andra negativa** (billigaste minor 0–3 hp).
  Källa: bridgebum.com. **Nästa gång:** svaga tvåöppningar (2♦/2♥/2♠) eller
  §6-konventionerna.
- **2026-06-26** – §4.4 utbyggd med **följdbud vid träff och miss**: slamletning
  efter positivt svar (cue-bid → 1430 RKC, enkel höjning = slamintresse) och
  landning efter negativt/andra negativa (lågt färgrebud = ej krav, möjligt
  delkontrakt). Med exempel-budgivningar. Källa: bridgebum.com.
- **2026-06-26** – §4.5 (svar på svaga tvåor 2♦/2♥/2♠) nedskrivet: pass,
  spärrhöjning, ny färg krav, samt **Ogust** på 2NT-frågan (steg 3♣–3NT,
  min/max 6–8/9–11 + färgkvalitet). Källa: bridgebum.com. **Nästa gång:**
  spärröppningar (3-/4-läget) eller §6-konventioner (1430 RKC, cue-bid).
- **2026-06-26** – §4.6 (svar på spärröppningar) nedskrivet: ny färg = krav,
  höjning = spärr, 3NT till spel, 4NT = 1430 RKC; öppnarens feature-återbud;
  regel om 2-3-4. **Nästa gång:** §6 slamverktyg (1430 RKC, cue-bid).
- **2026-06-26** – §6 påbörjad: §6.1 **1430 RKC Blackwood** (5 nyckelkort,
  4NT-svar 5♣/5♦/5♥/5♠, trumfdam- och kungfråga) och §6.2 **cue-bid /
  kontrollbud** (först-/andra-rondskontroll, billigaste först, leder in i RKC).
  Källa: bridgebum.com. **Nästa gång:** Gerber, Sjöbergs 5NT, fjärde färg krav,
  eller försvarsbud (§7).
- **2026-06-26** – §6.3 **Sjöbergs 5NT** vald som kungfråga (svaret visar
  *vilken* kung, inte antal) och ersätter standard-kungfrågan i §6.1 – vi kan
  inte ha båda på 5NT. Källa: svenskbridge.se (RKCB 1430).
- **2026-06-26** – §6.4 **Gerber** nedskrivet: 4♣ = ess-fråga endast som hopp
  direkt över naturlig NT (svar 4♦/4♥/4♠/4NT), 5♣ = kungfråga; mot färgkontrakt
  används RKC. Källa: bridgebum.com. **Nästa gång:** fjärde färg krav, Drury,
  Michaels eller försvarsbud (§7).
- **2026-06-26** – §6.5 **Exclusion Blackwood (5-läges-voidwood)** tillagd
  (avancerad/valfri): hopp till 5-läget i sidofärg efter trumffit = renons,
  frågar nyckelkort utom renonsfärgens ess (1430-steg). Scopad till 5-läget för
  att inte störa splinter/Jacoby (regel: splinter tidigt/Exclusion sent, cue
  kryper/Exclusion hoppar). Källa: bridgebum.com.
- **2026-06-26** – §6.6 **fjärde färg krav** nedskrivet: fjärde färgen =
  konstgjord, krav till utgång (GF), partnerns svarsprioritet (3-stöd → extra
  längd → NT med stopp), samt när den är av. Källa: bridgebum.com. **Nästa
  gång:** Drury, Michaels, upplysningsdubbling eller försvarsbud (§7).
- **2026-06-26** – §6.7 **Drury (tvåvägs Reverse)** nedskrivet: passad hand över
  1♥/1♠ i 3:e/4:e hand; 2♣ = limithöjning 3 stöd, 2♦ = 4+ stöd; öppnaren
  rebjuder högfärgen = lätt (signoff), annars riktig öppning. Källa:
  bridgebum.com. **Nästa gång:** Michaels, upplysningsdubbling eller §7.
- **2026-06-26** – §7 påbörjad (försvar/konkurrens). Beslut: **DONT** mot deras
  1NT, och vi antar **negativa, responsiva och stöddubblingar** samt
  **Lebensohl** (utöver kortet). §7.1 inkliv & svar (cue = limithöjning+,
  1NT-inkliv återanvänder 1NT-systemet), §7.2 tvåfärgsinkliv (Michaels + ovanlig
  2NT, två zoner), §7.3 dubblingar nedskrivna. **Nästa gång:** §7.4 Lebensohl,
  §7.5 DONT, §7.6 mot stark 1♣/Multi/svaga tvåor/spärrar.
- **2026-06-26** – §7 färdig: §7.4 **Lebensohl** (2NT-relä, direkt = GF, "slow
  shows" stopp), §7.5 **DONT** mot deras 1NT (X/2♣/2♦/2♥/2♠ + advancer), §7.6
  mot stark 1♣ (Mathe), svaga tvåor (+Lebensohl), Multi 2♦ och spärrar. Källa:
  bridgebum.com. **Nästa gång:** §8 markeringar & utspel.
- **2026-06-26** – §8 (markeringar & utspel) nedskrivet: **UDCA** (omvänd attityd
  + räkning, ~2 stick), **Lavinthal**-sak, **3:e/5:e** spotkort-utspel och
  **standard honnörsutspel** (top of sequence). Rusinow + Smith Echo bortvalda
  men noterade som möjliga uppgraderingar. Därmed är **§1–§8 ifyllda**.
- **2026-06-26** – Redaktionellt för webben: §1 rensad (parnamn borttaget, källa
  dold, Bas utökad) och dokumenttiteln avidentifierad. Termen *kast* →
  **saka/sak** (ett sak, flera sak; sakar/sakat). Honnörsutspel (§8.3) flaggat
  för översyn. Budsystem-sidan i appen döljer §9 men loggen behålls i filen.
- **2026-06-26** – Honnörsutspel rättat (§8.3): **ess** (inte kung) leds från
  A-K – äkta top of sequence. Gör topputspelen entydiga (A = A-K, K = K-D);
  tvetydighetsnoten borttagen.
- **2026-06-27** – Budmotorn: **M3 klar**. Svar på 1♣/1♦ (§4.2) och 1NT (§4.3)
  i koden, samt **öppnarens återbud efter alla svar** (punkt 1–9): semi-forcing
  1NT (§5.1), Bergen game try + Bergen-fortsättning + splinter-relä + Jacoby 2NT
  (§4.1), 2-över-1 (§5.3), inverterade minorhöjningar (§4.2) och 1NT-grenens
  fullföljanden (Stayman/Jacoby/Texas/MSS, §4.3). Spela-fliken bygger nu hela
  ostörda auktioner. Detta är **kod**, inte systemändringar – systemboken
  oförändrad. Arbetslista för resten: **`docs/arbetslista.md`** (punkt 1–32).
- **2026-06-27** – Budmotorn: **punkt 10–12** (svararens andra bud) i koden
  (`responder-rebids.ts`): preferens/fortsättning efter semi-forcing 1NT (§5.1),
  Smolen + fortsättning efter fullföljd transfer/Stayman (§4.3), samt fjärde färg
  krav (§6.6). Auktionerna växer nu till fyra bud (~40 % av givarna). Kod, inte
  systemändring. **Nästa gång:** punkt 13 – svar på stark 2♣ (§4.4).
- **2026-06-27** – Budmotorn: **punkt 13** (svar på stark 2♣, §4.4) i koden
  (`responses-2c.ts`): svararens **2♦ väntebud** (0–7) + positiva svar (2♥/2♠/
  3♣/3♦ med 5+ färg, 2NT balanserad), öppnarens återbud (**2NT** 22–24 / **3NT**
  28–30 / naturlig **krav-färg**) och svararens **andra negativa** (3♣ med 0–3).
  Inkopplat i auktionsbyggaren (2♣ är nu en svarbar öppning). Avgränsning:
  NT-stegen över öppnarens 2NT (22–24) tas senare (överlappar §4.3). Kod, inte
  systemändring. **Nästa gång:** punkt 14 – svar på svaga tvåöppningar + Ogust (§4.5).
- **2026-06-27** – Budmotorn: **punkt 14** (svar på svaga tvåor 2♦/2♥/2♠, §4.5) i
  koden (`responses-weak2.ts`): svararens **spärrhöjning**, **ny färg (krav)**,
  **2NT Ogust** + öppnarens stegsvar (3♣/3♦/3♥/3♠/3NT enligt min/max + topp-
  honnörer) och svararens placering av kontraktet. Inkopplat i auktionsbyggaren
  (2♦/2♥/2♠ är nu svarbara öppningar). Avgränsning: minorfärgens placering efter
  Ogust (utgång på 5-läget) förenklad och flaggad. Kod, inte systemändring.
  **Nästa gång:** punkt 15 – svar på spärröppningar 3-/4-läget (§4.6).
- **2026-06-27** – Budmotorn: **punkt 15** (svar på spärröppningar 3X/4X, §4.6) i
  koden (`responses-preempt.ts`): svararen som kapten – pass, **höjning till
  utgång** (fit), **ny färg (krav)**, **3NT till spel** (stopp i sidofärger), samt
  öppnarens återbud på krav-ny-färg (stöd/rebjuden färg). Inkopplat i
  auktionsbyggaren (3C/3D/3H/3S/4C/4D/4H/4S svarbara). Avgränsning: 4NT (1430 RKC)
  och cue mot slam tas i §6 (punkt 18–19). Kod, inte systemändring.
  **Nästa gång:** punkt 16 – svar på 2NT-öppning + hantera 3NT-öppning.
- **2026-06-28** – Budmotorn: **punkt 16** (svar på 2NT-öppning + hantera 3NT-
  öppning) i koden (`responses-2nt.ts`). Viktig skillnad mot 1NT: 2NT (20–21) är
  **utgångskrav** så fort svararen har ~5 hp, alltså **inga inbjudningsbud** och
  konventionerna ett steg upp. Schema: **3♣ Stayman**, **3♦/3♥ transfer** (svag =
  signoff i delkontrakt, 11+ = slamintresse), **4♦/4♥ Texas** (6-färg, ren
  utgång), **3♠ minorfråga** (5-4 minorer, slam), **3NT** till spel, **4NT
  kvantitativ**, **6NT**. Öppnaren fullföljer Stayman/transfer/Texas/minorfråga
  och accepterar kvantitativ 4NT med max. **3NT-öppningen** (25–27): svararen
  placerar kontraktet (pass / 4NT kvantitativ / 6NT). Inkopplat i auktions-
  byggaren (2NT och 3NT svarbara). Avgränsning: exakta slamverktyg (RKC/Gerber/
  storslam) hör till §6 (punkt 18–20). Kod, inte systemändring.
  **Nästa gång:** punkt 17 – Drury (svar på 1♥/1♠ endast som passad hand, §6.7).
- **2026-06-28** – Budmotorn: **punkt 17–20** (Drury + alla slamverktyg) i koden.
  **Punkt 17 Drury** (§6.7, `responses-drury.ts`): passad hand över 1♥/1♠ →
  2♣ (limithöjning 3 trumf) / 2♦ (4+ trumf); öppnaren signalar lätt öppning genom
  rebjuden högfärg, annars utgångsförsök/utgång. Inkopplat i `buildAuction` via
  passad-hand-detektering. **Punkt 18–20 slamverktyg** (§6.1–6.5, `slam.ts`):
  1430 RKC-svar, trumfdam-fråga, cue-bid (billigaste 1:a-rondskontroll), Sjöbergs
  5NT-kungfråga (vilken kung), Gerber ess-/kungfråga och Exclusion (nyckelkort
  utom renonsfärgens ess). Byggda som rena, testade motorfunktioner; full
  inkoppling i en växande auktion kräver ett djupare auktionslager (öppnarens/
  svararens 3:e–4:e bud) som tas separat. Kod, inte systemändring.
  **Nästa gång:** punkt 21 – försvarsbud §7 (inkliv + svar), eller hoppa till
  kortspelet (punkt 28–30, DDS-solver) om ägaren vill spela ut korten.
- **2026-06-28** – Budmotorn: **punkt 21–27** (hela §7 försvarsbud + störd
  budgivning) i koden. **21–22** inkliv & tvåfärgsinkliv (`overcalls.ts`): enkelt/
  1NT-inkliv, Michaels, ovanlig 2NT, upplysningsdubbling, hoppinkliv + advancer.
  **23** dubblingar (`doubles.ts`): negativ, responsiv, stöd (exakt 3) + svar på
  upplysnings-X. **24** Lebensohl (`lebensohl.ts`): 2NT-relä vs direkt 3-läge,
  cue=Stayman, slow-shows-stopp. **25** DONT (`dont.ts`) mot deras 1NT. **26**
  försvar mot konventionella/svaga (`defense-conventional.ts`): Mathe, svaga tvåor,
  Multi 2♦, spärrar. **27** störd budgivning i `buildAuction`: LHO kliver in på
  riktigt och svararen reagerar (negativ dubbling/konkurrenshöjning/NT/redubbling);
  störda givar förgrenar av från det ostörda flödet (en konkurrensrond modelleras).
  Kod, inte systemändring. **Nästa gång:** kortspelet (punkt 28–30) – DDS double-
  dummy-solver + spelläge + markeringar/utspel (§8).
- **2026-06-28** – Visuell omgång (UI): "Spela kort" ritas om till ett **grönt
  filtbord i Synrey-stil**. Ny `src/components/PlayingCard.tsx` (riktigt kortface
  + burgundy baksida med vit kant). Du sitter Syd nederst; korten ihoptryckta så
  bara hörn-index syns, spelbart kort lyfts vid hover. **Träkarlen** läggs upp
  prydligt (Öst/Väst staplad vertikalt, Nord i grupper). **Trumfen** alltid på
  spelförarens högra hand sett från Syd, och **färgordningen alternerar svart/röd**
  (cykeln ♠ ♦ ♣ ♥ roteras med trumfen, `orderedSuits`). Deployad och verifierad
  live. Ren UI, ingen systemändring. **Nästa gång:** budlådan (auktion i fyra
  kolumner + färgkodade budknappar), sedan DDS-solvern (punkt 28).
- **2026-06-28** – Visuell omgång (UI): **polerad auktionsvy** (`AuctionView`).
  Rutnät V N Ö S med **zon/sårbarhet** (sårbart par rött), **giv-markör** ("giv ●"
  + "(du)" på Syd), **färgkodade bud** (Pass grön, Dbl röd, Redbl blå via
  `BidLabel`) och **inramat slutkontrakt**. Inkopplad i budträningen
  (`BiddingSession`, med `exercise.vulnerability`) och i **Spela-fliken** (ny
  `turnsToCalls` återskapar hela medurs-budföljden inkl. motståndarpassar).
  Ren UI, ingen systemändring. **Nästa gång:** visa samma auktionsvy på
  **"Spela kort"-fliken** (se docs/arbetslista.md → Visuellt/UI), sedan budlådans
  budknappar / DDS-solvern (punkt 28).
- **2026-06-29** – UI + brygga: **auktionsvyn på "Spela kort"-fliken**. Ny modul
  `src/lib/engine/auction-contract.ts` är bryggan mellan budmotorn och kortspelet:
  `dealForPlay` letar fram en giv vars (ostörda) auktion budats **klart** (motorns
  `open: false`), `finalContract` plockar slutkontraktet (sista kontraktsbudet) +
  spelföraren (den i kontraktssidan som **först nämnde färgen**). Kortspelet
  använder nu detta i stället för den fristående `pickContract`-heuristiken, så
  **budföljden som visas matchar kontraktet man spelar** (verifierat: 1♦–1NT–2♦ →
  spelar 2♦ av Väst). `AuctionView` ligger i en hopfällbar panel. `turnsToCalls`
  flyttad till samma modul och delas nu av Spela- och Spela kort-fliken (mindre
  dubbelkod). Tester: `auction-contract.test.ts` (7 st, inkl. 100-givars-invariant
  att sista budet = kontraktet). Städning: tog bort död `suitOfCall`/`SUIT_OF_CALL`
  i `responses-weak2.ts` (tsc nu helt ren). Ren kod/UI, ingen systemändring.
  **Nästa gång:** budlådans budknappar, sedan DDS-solvern (punkt 28) + punkt 30.
- **2026-06-29** – Kortspel: **förfinade bot-tumregler** (`play-bot.ts`). Tre
  klassiska doktrinregler ersätter det tidigare "vinn alltid om du kan":
  (1) **andra hand lågt** – när motståndaren leder och botten är näst på tur läggs
  lågt (spar honnörer) i stället för att vinna direkt; (2) **ruffa aldrig partnerns
  vinnande stick** – ny `lowAvoidRuff` kastar hellre lågt i en sidofärg än trumfar
  ett stick partnern redan vinner (eller slösar trumf utan att vinna); (3) **utspel
  = topp av honnörssekvens** (KQJ→K, QJ10→Q, AK→A), annars lågt från längsta färgen
  (spotkort i rad som 7654 räknas inte som sekvens). Tredje/fjärde hand vinner
  fortfarande billigast möjligt. Tester: `play-bot.test.ts` (8 st). De befintliga
  hel-utspelningstesterna (13 giltiga stick) är oförändrade. Ren logik, ingen
  systemändring. **Nästa gång:** DDS-solvern (punkt 28) + punkt 30 (markeringar/utspel).
- **2026-06-29** – Punkt 30: **markeringar & utspel (§8)** som rena, testade
  encoders i ny `src/lib/engine/signals.ts`. **§8.3 honnörsutspel** (`honorLead`):
  topp av en sammanhängande honnörssekvens (AK→A, KQ→K, QJ→Q, JT→J, AK
  dubbelton→A). **§8.3 spotutspel** (`spotLead`): 3:e bästa vid jämn längd, 5:e
  (=lägsta) vid udda, dubbelton→högsta. **§8.1 UDCA omvänd** (`attitudeCard`/
  `countCard`): attityd lågt=gillar/högt=ogillar, räkning lågt-högt=jämnt/
  högt-lågt=udda. **§8.2 Lavinthal-sak** (`lavinthalDiscard`): högt=högre övriga
  färgen, lågt=lägre. `leadFromSuit` (honnör före spot) är **inkopplat i
  bottens utspel** (`play-bot.ts`); botten leder nu §8-korrekt (t.ex. 3:e bästa
  ur en jämn 4-korts färg i stället för lägsta). Att LÄSA signaler (full
  försvarsstrategi) hör ihop med DDS (punkt 28). Tester: `signals.test.ts` (23 st).
  Ren logik, ingen systemändring. **Nästa gång:** DDS-solvern (punkt 28) – sista
  kortspelspunkten.
- **2026-06-29** – Punkt 28 (DDS-solver): först **research** – npm-paketen
  `bridge-dds` (kraschar i `CalcDDtablePBN`: `RuntimeError: null function` i
  Chrome/V8) och `@bridge-tools/dd` (fel wasm-sökväg, oklart resultat) är båda
  TRASIGA som publicerade. Därför **egen double-dummy-solver i ren TypeScript**
  (`src/lib/engine/dds.ts`) – inga beroenden, ingen WebAssembly, funkar på Pages.
  Teknik: alfa-beta med **nollfönster-binärsök**, **transpositionstabell** och
  **likvärdiga-kort-reduktion**. **Korrekthet bevisad** mot ett oberoende orakel
  (ren minimax på `play.ts`) över ~2000 små givar + kända fulla givar + mitt-i-
  spelet-ställningar. **Inkopplat:** "Visa facit"-knapp på Spela kort som visar
  spelförarens stick med perfekt spel från nuvarande ställning
  (`doubleDummyDeclarerRemaining`). **Avgränsning (prestanda):** en ren JS-DDS
  klarar inte tunga 13-kortsgivar (särskilt sang) på rimlig tid, så facit har en
  **nodbudget** (fryser aldrig gränssnittet) och blir tillförlitligt en bit in i
  given (få kort = snabbt); på utspelet kan det visa "för tung". Tester:
  `dds.test.ts`. Totalt 379 tester gröna. Ingen systemändring.
- **2026-06-29** – Slamverktyg (Steg 1 av 5): **Sjöbergs 5NT (kungfråga)
  inkopplad i den växande auktionen** (`slam-auction.ts`). Efter en högfärgsfit
  via Jacoby 2NT, när paret har alla fem nyckelkort + trumfdam i storslamszon
  (≥37), frågar kaptenen nu kungar med **5NT** (§6.3) i stället för att chansa
  rakt på storslam: en visad sidokung (öppnaren bjuder 6 i sidofärg) ger det 13:e
  sticket → kaptenen lyfter till 7; ingen kung (öppnaren bjuder 6 i trumf) → man
  stannar korrekt i 6; två+ kungar (öppnaren bjuder 7 i trumf) → storslam direkt.
  Detta rättar samtidigt det gamla beteendet som bjöd storslam helt utan sidokung.
  Tester: `slam-auction.test.ts` (5 st). Totalt 380 tester gröna. Ingen
  systemändring (motorn följer redan dokumenterad §6.3). **Nästa gång:** Steg 2 –
  cue-bid-rond före RKC efter högfärgsfit (se arbetslistan).
- **2026-06-29** – Slamverktyg (Steg 2 av 5): **cue-bid-rond före RKC inkopplad**
  (`slam-auction.ts`, §6.2). Efter en högfärgsfit i slamzon visar paret nu
  kontroller INNAN 4NT: kaptenen (svararen) cue-buddar billigaste första-
  rondskontroll (ess/renons) uppåt med `cheapestCueBid`, öppnaren cue-buddar
  billigaste kontroll ovanför, sedan frågar kaptenen 4NT RKC. Saknas kontroll
  hoppas ronden över (rakt på 4NT, som förut). Exempel ur systemboken realiseras:
  1♠–2NT–3♠–4♦–4♥–4NT–… **Avgränsning:** en cue-rond modelleras (kontrollvisning
  för realism/lärande); slutkontraktet styrs fortfarande av nyckelkortsräkningen,
  så RKC fångar redan ett saknat ess. Tester: `slam-auction.test.ts` (6 st, inkl.
  full auktion 1♠–2NT–3♠–4♦–4♥–4NT–5♦–6♠). Totalt 381 tester gröna. Ingen
  systemändring. **Nästa gång:** Steg 3 – minor-fit-slam (1430 RKC efter minorfit).
- **2026-06-29** – Slamverktyg (Steg 3–5 av 5, klart): resten av slamvägarna
  inkopplade i växande auktioner.
  **Steg 3 minor-fit** (`auction.ts`): `slamInvestigation` (suit-agnostisk) körs nu
  även efter **inverterad minor** (klöver-/ruterfit i slamzon) → 1430 RKC växer
  fram (ex. 1♣–2♣–3♣–4NT–5♦–6♣).
  **Steg 4 Gerber** (ny `nt-slam.ts`): över en naturlig 1NT frågar en slamsäker
  balanserad hand (18+ hp, ingen högfärg/MSS) ess med **Gerber 4♣** (§6.4) →
  ess-svar → placerar 6NT, eller 4NT om två ess saknas, eller kungfråga 5♣ → 7NT
  i storslamszon (≈37+). Kvantitativ 4NT (16–17) ligger kvar i den vanliga kedjan.
  Avgränsning: Gerber kopplas in över 1NT; över 2NT används tills vidare
  kvantitativ 4NT/6NT.
  **Steg 5 Exclusion** (`slam-auction.ts`): efter en **splinter** där öppnaren
  visat slamintresse (splinter-relä) kan svararen med en **sidorenons** hoppa till
  5 i renonsfärgen (**Exclusion**, §6.5) och fråga nyckelkort utom esset där →
  placerar 6/7 i trumf (ex. 1♠–3♥–3♠–5♣–5♦–7♠). Trygga avgränsningar (motorn har
  båda händerna och förkalkylerar): triggas bara när renonsfärgen rankar UNDER
  trumf (håller budnivåerna lagliga) och när det är slamsäkert (≤1 nyckelkort
  saknas); annars fortsätter den vanliga auktionen.
  Tester: `slam-auction.test.ts` + nya `nt-slam.test.ts` (13 nya, totalt 394
  gröna). Ingen systemändring (följer §6.1–6.5). **Nästa gång:** budlådans
  budknappar (UI), eller DDS-webworker (punkt 28).
- **2026-06-29** – UI (Spela kort, Feature 1 av 3): **två-klicks fan-ut vid
  kortspel** (`Play.tsx`). När det är din tur väljer första klicket på ett kort
  dess FÄRG – den fanas ut (gles + lyft + lätt förstoring) och övriga färger tonas
  ned – och andra klicket på ett kort i den valda färgen spelar det. Minskar
  felklick när korten ligger ihoptryckta. Gäller både Syd och träkarlen Nord (när
  du är spelförare). Verifierat i webbläsaren (första klick väljer/fanar ut utan
  att spela; andra klick spelar). Ren UI, ingen systemändring. **Nästa:** Feature 3
  (klickbara bud + ALERT) och Feature 2 (stegbar omspelning).
- **2026-06-29** – Spela kort (Feature 2): **stegbar omspelning** av en
  färdigspelad giv (`src/components/PlayReplay.tsx`). När given är slut byts
  livebordet mot en omspelning: alla fyra händer ligger upplagda **sorterade i
  färg** (som vid bordet) i respektive väderstreck – Väst/Öst som **staplade
  vågräta färgrader** (Fun Bridge-stil): en rad per färg, med varje färgs högsta
  kort fullt synligt INÅT mot mitten (Öst åt vänster, Väst åt höger) och de lägre
  intuckade utåt – och man stegar stick för stick
  (⏮ ◀ Föregående · Stick X/13 + vem som vann · Nästa ▶ ⏭, eller klicka ett kort
  för att hoppa dit). Mitten visar det aktuella sticket mot rätt väderstreck med
  vinnaren inramad; det aktuella stickets kort gulmarkeras i varje hand.
  Budgivningspanelen fälls dessutom ut automatiskt när given är klar så
  budförklaringarna (klickbara, Feature 3) finns till hands. Samtidigt:
  **träkarlen läggs nu upp i Fun Bridge-stil** – sidoträkarlen (Ö/V) ritas som
  separata vertikala färgkolumner sida vid sida i stället för en enda lång kolumn
  (`DummyHand` i `Play.tsx`). Färg- och sorteringslogiken är utbruten till delad
  `src/lib/cardLayout.ts` (`bySuit`, `orderedSuits`), använd av både bordet och
  omspelningen. Verifierat live (sidoträkarl i kolumner; omspelning färgsorterad,
  stegning fungerar). Ren UI, ingen systemändring. 398 tester gröna.
- **2026-06-29** – Spela kort/Budvisning (Feature 3): **klickbara bud + ALERT**
  i auktionsvyn (`AuctionView`). Varje bud med en känd förklaring går nu att
  klicka → en ruta under rutnätet visar *plats + bud + motorns förklaring*.
  Konstgjorda (konventionella) bud får ett litet blått **A** (alert) och en
  ALERT-tagg i rutan. Bedömningen görs i ny `src/lib/engine/alerts.ts`
  (`isAlertRule` på budmotorns regelnamn: transfers, Stayman, Jacoby 2NT,
  splinter, Bergen, RKC/Sjöberg/Gerber/Exclusion, cue-bud, Drury, Michaels,
  ovanlig 2NT, DONT, Lebensohl, Ogust, Smolen, fjärde färg krav, konventionella
  dubblingar m.m.). `ResolvedCall` bär nu valfria `rule`/`explanation`, ifyllda
  av `turnsToCalls` (motståndarpassar lämnas tomma → ej klickbara). Verifierat
  live: 1♥–1NT visade alert-A + "1NT (semi-forcing)". Tester: `alerts.test.ts`.
  Totalt 398 gröna. Ren UI/databrygga, ingen systemändring.
- **2026-06-29** – Buggfix (slam-cue): ägaren hittade i appen en olaglig auktion
  `1♥–2NT–4♦–4♣–…` på Spela kort. Cue-ronden (Steg 2) la alltid kontrollbudet på
  4-läget från klöver utan att kolla att budet var **lagligt** (högre än
  föregående). När öppnaren rebjudit en Jacoby-sidofärg på 4-läget (4♦) blev
  svararens 4♣-cue otillåtet. Fix (`slam-auction.ts`): `slamInvestigation` tar nu
  emot öppnarens återbud (`lastCall`) och cue-buddar bara lagligt ovanför det
  (annars hoppas ronden över → rakt på 4NT). Dessutom **stannar motorn nu i
  utgång i stället för att fråga RKC när paret saknar två nyckelkort** (≤3 av 5) –
  då blev "stanna i 5 i trumf" tidigare ett bud under RKC-svaret (särskilt
  minorfit). Tester: 2 nya regressionstester (`slam-auction.test.ts`). Totalt 396
  gröna.
- **2026-07-01** – Felsökning "spela kort" (ägaren hittade en giv där V/Ö borde
  spela slam men stannade i 3NT). Rotorsak i budgivningen: **2♣-öppningen var helt
  HP-styrd** (≥22 hp), så en stark FÖRDELNINGShand (få hp men lång stark färg)
  öppnade 1 i färg och behandlades sedan som minimum. **Beslut (ägaren): inför
  spelstick.** Nytt värderingsmått `playingTricks` (`evaluation.ts`): topphonnörer
  (EKD=3, EK=2, ED=1½ …) + långa kort (+1 per kort utöver det tredje i en färg med
  ess/kung att köra hem den på). En hand med **≥ 8½ spelstick öppnar nu 2♣**
  (`openings.ts`, regel `stark 2♣`) även med hp < 22 – "nära utgång på egen hand".
  Den balanserade 22+-regeln ligger kvar orörd. Spelsticken visas i handvyn bredvid
  HP/TP (`HandView.tsx`). Tester: 5 nya spelsticks- + 2 nya öppningstester, on-book
  bevisat orört (493 gröna). **Sparat till senare** (ägarens prio): (a) startkare
  1-lägesåterbud/hoppskift när en stark hand ändå öppnat på 1-läget, (b) ärligt
  giv-facit (perfekt spel från utspelet, inte "härifrån"), (c) DDS-optimal
  spelföring så toppstick faktiskt tas. **Nästa gång:** punkt (a) budgivning.
- **2026-07-01** – Budmotorn (**FAS 5 punkt 19–22, NT-systemet**), test-låst:
  **Stayman** – lagade inbjudnings-5-4-luckan (1NT–2♣–2♦ med 5-4 hf + 8–9 hp
  visar nu 5-korts hf naturligt på 2-läget, inte 2NT) och byggde **garbage
  Stayman** (svag exakt 4-4 hf + kort klöver → 2♣, passar svaret). **Transfers** –
  kärnan verifierad; byggde **5-5-högfärgsschemat** (transferriktningen kodar
  styrkan: svag→2♣, inbj→2♦ sedan 2♠, GF→2♥ sedan 3♥). **Smolen + Texas**
  verifierade oförändrat rätt. Två SYSTEMBESLUT (garbage Stayman JA; 5-5-schemat)
  nedskrivna i §4.3. +15 tester (574 gröna). **Nästa gång:** punkt 24/25
  (2NT-systemet + 3NT-öppningen), sedan punkt 23 (Minor Suit Stayman-fortsättning).
- **2026-07-01** – Budmotorn (**FAS 5 punkt 24–25, 2NT/3NT**), test-låst:
  2NT-systemet (20–21) och 3NT-öppningen (25–27) verifierade rätt (turerna 1–3:
  GF-schema + öppnarens fullföljande + placering av kvantitativ 4NT). **Byggde
  svararens turn 4 efter 2NT** (`responderRebidIn2NTAuction`): minorfit→utgång,
  ingen fit→3NT, 5-4 hf efter 2NT–3♣–3♦→**Smolen över 2NT** (speglar 1NT-varianten),
  svag transfer→pass. 2NT-auktioner löser sig nu helt på systemlinjen. +7 tester
  (581 gröna). Kod, inte systemändring. **Nästa gång:** punkt 23 (Minor Suit
  Stayman-fortsättning – svararens turn 4; slam-grenen hör till FAS 8).
- **2026-07-01** – **FAS 8 påbörjad – facit-granskning §6.1–6.5.** Alla sex
  slamverktyg i `slam.ts` genomlästa mot systemboken: **inget fel i svaren**,
  koden matchar facit exakt (1430 RKC, trumfdamfråga, cue-bud, Sjöbergs 5NT,
  Gerber ess/kung, Exclusion). Två luckor i facit-LÅSNINGEN täppta med 6 nya
  tester (Gerber kungfrågan 0/1/3/4 kungar + Exclusion steg 3–4). Ingen
  systemändring, ingen kodändring (618 gröna). **Nästa gång:** punkt 1 MSS-slam
  (slamfortsättning cue/RKC efter Minor Suit Stayman-minorfit).
- **2026-07-01** – **FAS 8 punkt 1 – MSS-slam.** Slamfortsättning efter
  `1NT–2♠–3♣/3♦` (minorfit garanterad – svararen har 4+ i båda minorerna).
  Ny `mssMinorFitContinuation` (`slam-auction.ts`), inkopplad i `auction.ts`.
  **Ägarbeslut: NT om säkert, annars minor.** Öppnaren är balanserad → NT-slam
  ger mer poäng och slipper stjälning: NT-säkert (alla hf har A/K/Q + svararen
  saknar renons) → 6NT (33–36 hp) / 7NT (37+ via Sjöbergs kungfråga), för svagt
  → 3NT. NT osäkert (en hf gapar / svararrenons) → minor-slam via cue→1430 RKC
  (6/7-minor), för svagt → 5-minorutgång (kan stjäla). Hela slamarsenalen. Döda
  4-minor-grenen bort ur `responder-rebids.ts`. +3 tester (621 gröna). Kod, inte
  systemändring. **Nästa gång:** punkt 2 (Gerber över 2NT) eller punkt 3
  (Exclusion när renonsfärg rankar över trumf).
- **2026-07-03** – **TP-steg E + F (SYSTEMÄNDRING, ägarbeslut efter
  exempelhänder).** **E: reverse/hoppskift på TP** (§5-principerna): styrkan
  räknas i **max(hp, startpoäng)** – form lyfter in i reverse- (≥16) och
  hoppskiftszonen (≥19), aldrig under hp (bekräftat mot bridgebum: reverse =
  "16+ points"). Byggda luckor: **öppnarens hoppskift efter 1-lägessvar fanns
  inte** (en 19-poängare utan fit rebjöd "2♣ minimum, ej krav") – nytt fack
  `hoppskift` (utgångskrav) i `openerRebidAfter1LevelResponse`; **svararens
  fortsättning efter hoppskiftet** byggd (placera kontraktet, aldrig pass) +
  pass-vakt efter reverse utan preferens (→ 2NT kravsvar). Semi-forcing-grenens
  reverse/hoppskift (§5.1) på samma golv. **F: lättöppningar i 3:e/4:e hand**
  (nytt §3-avsnitt): 3:e hand 1M med 10–11 hp (sårbar 11) + bra 5+ högfärg
  (≥2 topphonnörer A/K/Q); aldrig lätt minor/1NT; Drury skyddar. 4:e hand
  **regeln om 15** (hp + spader ≥ 15 → öppna, annars passa ut; ingen spärr i
  4:e hand under golvet). `classifyOpening` fick `seatOrder`, positionen trådad
  i `buildAuction`. +16 tester, facit FÖRE fix (13 låsta fel bevisade), on-book
  orört (1528 gröna).
- **2026-07-20** – **Felrapporterna #35–#39 betade (nya spåret "budgivningen mot
  perfekt", etapp 1).** **#35 (fix):** `strongDoubleContext` pekade ut FEL
  dubblare när BÅDA i paret hade X som första bud (upplysnings-X + responsiv X)
  – den sista vann, så partnerns fitvisande 4♠ lästes som "starkt återbud" och
  den redan begränsade handen tvingades "stödhöja" till 5♠. Nu utser den FÖRSTA
  dubblingen i tid dubblaren, och stödstegen i `advanceStrongDoubleRebid` går
  ALDRIG förbi utgång (samma princip som #33). Facit
  `auction-balancer-respects-game.test.ts`. **#37 (SYSTEMBYGGE, nytt §4.3-
  avsnitt):** öppnarens svar på svararens INBJUDAN i en 1NT-auktion fanns inte
  i den kanoniska linjen → föll till off-book-svaret som bjöd 3NT ("utan stöd")
  mitt i en Stayman-hittad hjärterfit, med fel förklaring. Ny
  `openerThirdBidIn1NTAuction` (`rebids.ts`, inkopplad i `auction.ts`): accept
  = över blott minimum (16–17; en 15:a med femte trumf uppgraderar), täcker
  Stayman-fit 3M / Stayman 2NT / transfer 3M / transfer 2NT (med 3-korts
  preferensrättelse till 3M på minimum). Facit `auction-nt-invite.test.ts`.
  **#38 (fix):** `buildAuction` STÄNGDE auktionen när advancern passade ett
  1-läges enkelt inkliv → öppnaren i utpassningssitsen fick aldrig
  återöppningsfrågan och sålde given i 1♠ med 15 hp + 6-korts topp-klöver. Nu
  lämnas auktionen öppen (finish(true)) så `openerReopensBalancing` (§7.1
  flerronds del B) tävlar 2♣. Facit i `auction-opener-reopen-balancing.test.ts`.
  **#39 (INGET FEL – bottarna friade av DD-facit):** ägaren trodde Ö/V missade
  3NT när ägarens 2♥-inkliv över 1NT dubblades (värden) och passades ut som
  straff – men DD säger 3NT = 2 BET (7 stick) medan 2♥X = 2 bet = **+500 i
  zonen**; straffen var rätt och bäst. Beteendet test-låst i
  `contested-openings.test.ts`. (#36 = mobil-UI, ligger kvar öppen i SENARE.)
  tsc rent, hela sviten grön.
- **2026-07-21** – **SYSTEMREVISORN byggd (etapp 2 i "budgivningen mot
  perfekt"; ingen budregel ändrad).** Mätrigg som slumpar givar, låter motorn
  bjuda ALLA fyra händerna, DD-löser och jämför slutkontraktet mot riktig
  par-poäng → objektiv missprocent + topplista över misstyper, omkörbar efter
  varje förbättring (samma frö = samma givar). Kod: `revisor.ts` (logik,
  enhetstestad med fejkad DD), `revisor-dds.ts` (orakel: npm-paketet
  `bridge-dds` = Bo Haglunds riktiga lösare i WASM som rent dev-beroende —
  egna TS-lösaren klarar inte helgivar i volym), `revisor.probe.test.ts`
  (körningen, REVISOR-gated så deploygrinden aldrig kör den). Körinstruktion +
  baslinjemätningen ("Mätning #1") i `docs/systemrevisorn.md`. tsc rent, hela
  sviten grön.
- **2026-07-21** – **Fel färg-spåret fix 1: "5♣-ryckaren" lagad (§5.6,
  live-lagret).** Revisorns största misstyp analyserad (alla 148 "fel färg
  med bet"-givar, mönstertabell i `docs/systemrevisorn.md`); värsta buggen:
  öppnaren DROG partnerns 3NT-avslut till 5♣ efter Stayman (t.ex.
  1NT–2♣–2♦–3NT–5♣ på Q985) — live-lagrets `partnerLastSuit` läste
  konstgjorda Stayman-2♣/3♣ och överföringar som naturliga färger, och
  `raiseWithFit`s minorutgångsgren kunde inte bjuda 3NT (upptaget) → 5♣.
  Två vakter i `auction-live.ts`: (1) `isArtificialNTResponse` — 2♣/3♣/
  överföringar direkt över egen sidas 1NT/2NT är ingen färg att stödja,
  (2) `partnerGameBidStandsUnopposed` — offBookResponse rör aldrig partnerns
  obestridda utgångsbud. Facit-test FÖRE fix (3 revisorsfrön låsta bet-5♣):
  `auction-stayman-not-natural.test.ts`. On-book orört; hela sviten grön.
  Mätning efter fix: se `docs/systemrevisorn.md`.
- **2026-07-21** – **Fel färg-spåret fix 2: 2♣-kravets minimi-steg väljer
  finaste färgen (§4.4).** Två delfel ur revisorns buggfamilj 2: **(a)**
  efter `2♣–2♦–3♣/3♦` bjöd svararen utan stöd/5-korts färg blint **3NT** —
  även på 0–1 hp med 4-korts högfärg(er) → sang från FEL (tomma) hand och
  4-4-högfärgsfits hittades aldrig (frö 20260958: 3NT −400 fast 4♥ bara går
  en bet). Nu visar `responderSecondBidAfter2C` (`responses-2c.ts`) billigaste
  **4-korts högfärg under 3NT** (hjärter före spader); utan fit bjuder
  öppnaren sangen = rätt hand. **(b)** svararen höjde öppnarens TVINGADE
  klöver-ombud (kravets "rebjuder egen färg" lovar bara 5+) på **dubbelton**
  i stället för att rebjuda sin egen 6-korts spader (frö 20260737:
  2♣–2♦–3♣–3♠–4♣–**5♣** bet, fast 4♠+1 = par 650). Ny vakt i `raiseWithFit`
  (`auction-live.ts`): dubbelton-"fit" slår aldrig en egen redan visad 6+
  färg → kravlogiken rebjuder den (4♠). Facit-test FÖRE fix (båda frön +
  enhetsfall): `auction-2c-finest-suit.test.ts`. tsc rent, hela sviten grön.
  Mätning efter fix: se `docs/systemrevisorn.md` (Mätning #3).
- **2026-07-21** – **Fel färg-spåret fix 3: cue-höjning i minor → 3NT före 5m
  (NY §5.11).** Revisorns buggfamilj 3 (frön 20260805/20260769): efter
  partnerns cue-höjning av vår minoröppning återgick öppnaren ALLTID
  billigast i färgen på minimum — även med jämn hand OCH stopp i deras färg
  — och cue-bjudaren utan eget stopp blåste 5m (en/två bet), fast 3NT från
  öppnarens sida var hemma (9 stick, 600; stoppet ♣K2/♦KT satt hos öppnaren).
  Nu bjuder `answerCueRaise` (`auction-live.ts`) **3NT med jämn hand + stopp
  i deras cuade färg** (bara minorfit — 4M orörd; gäller även maximum: cuet
  driver ändå till utgång, det här väljer den bättre). Minimiåtergången 3m
  betyder därmed ärligt "ojämn/inget stopp" → cue-bjudarens 5m är ett
  informerat val. Facit-test FÖRE fix (båda frön + stopp/max-enhetsfall):
  `auction-cueraise-3nt.test.ts`. tsc rent, hela sviten grön. Mätning efter
  fix: se `docs/systemrevisorn.md` (Mätning #4).
- **2026-07-21** – **Fel färg-spåret fix 4: tre konkurrens-fortsättningar
  (§4.5/§7.4/§7.7).** Revisorns buggfamilj 4, tre delfel: **(a)** advancerns
  svar på partnerns tvåfärgs-cue över deras svaga tvåa valde längsta sidofärg
  med klöver som lika-vinnare → **4♣ på tre hackor** fast 3♥ fanns en nivå
  lägre (frö 20260733: 4♣ tre bet, 5♥ hemma). Nu avgör **billigaste nivån**
  vid lika längd (`answerWeakTwoCue`, `auction-live.ts`) → exakt par. **(b)**
  öppnaren svarade partnerns negativa dubbling med **sang på minimum** bara
  för att stoppet fanns (frö 20260763: 11 hp → 2NT två bet). Nu kräver sangen
  på 2-läget+ ~15+; utan nivåhöjning föredras i ordning **annan objuden 4+
  färg** (4-4-fiten hittas, frö 20261351) → **eget 5-korts återbud** (2♦) →
  sang-med-stopp som sista utväg (`openerAnswerNegativeDouble`, `doubles.ts`).
  Följdbuggar (kalibrerade i tre mät-iterationer med frö-diff): ett TVINGAT
  billigt ombud i en färg som inte 1M-öppnats lovar bara 5 → ingen
  dubbelton-fit (`fitLengthNeeded`, `auction-live.ts`; gick ombudet UPP en
  nivå = 6+, eller lovade 1♥/1♠-öppningen redan 5+, räknas dubbelton som
  fit), och en dubbelton-höjning av ett tvingat ombud kräver **utgångsvärden**
  (13+ sp, `raiseWithFit`) — enkla/inbjudande dubbelton-höjningar pressade
  bara upp partnerns minimum en nivå (frön 20260847/20261251). **(c)** svararen krävde med **ny färg på 3-läget på 13 hp** mot partnerns
  svaga 2♥ (frö 20260774: tvingat 3♥ en bet fast 2♥ stod). Nu kräver ny färg
  på 3-läget ~15+ (2-läget kvar från 11); 11–14 utan fit och utan billig färg
  **passar** (`respondToWeakTwo`, `responses-weak2.ts`) — given slutar i Ö/V:s
  4♠-offring två bet = exakt par. Facit-test FÖRE fix (alla tre frön +
  enhetsfall): `auction-konkurrens-fortsattning.test.ts`. tsc rent, hela
  sviten grön. Mätning efter fix: se `docs/systemrevisorn.md` (Mätning #5).
- **2026-07-22** – **Fel färg-spåret fix 5: de två exponerade luckorna
  (§7.3/§7.4/§7.7).** Revisorns buggfamilj 4 pekade ut två kända luckor som fix
  4 exponerade. **(5a) Balansering över deras svaga tvåor** (§7.3/§7.7): i
  utpassningsläget (2♥–P–P–?) fanns förr bara takeout-X:et (golv 10, max 2 kort
  i deras färg) → 2♥–P–P–P såldes. Nu gäller "låna en kung" fullt ut:
  naturligt inkliv som ryms på 2-läget från **7 hp** (frö 20260770: 2♠ på 8 hp
  → 3♠ = par 140), offshape-X med **upp till 3 kort** i deras färg (frö
  20261342: X på 10 hp jämn), 2NT = **12–15** med stopp
  (`defendWeakTwo`/`conventionalDefense`, `defense-conventional.ts`). Plus
  **advancer-rabatten**: den som höjer ett balansinkliv över deras 2-läges+
  öppning räknar stödpoäng **−3** och kapas vid 3-läget utan äkta
  utgångsvärden (`partnerBalancedOverPreempt`/`raiseWithFit`,
  `auction-live.ts`; detektorn heter sedan F3 2026-08-07 `partnerBalanced`
  och gäller alla öppningsnivåer) — utan den blåstes 2♠-balanseringen till 4♠ bet (och
  fix 4-fröet 20260774 offrar nu billigare: 3♠ en bet i st.f. 4♠ två).
  Regressionsvakt: 8 hp med perfekt form balanserar fortfarande INTE (frö
  20261248 — N/S:s DD-smickrade 4♥ jagas inte). **(5b) Negativ-dubblarens
  invit-fortsättning** (§7.4): 9–12-handen passade öppnarens tvingade färgsvar
  (frö 20261354: 2♠ stod fast 5♦ 600 var hemma). Ny detektor
  `negativeDoublerContinues` (`auction-live.ts`): invit-preferens med 3-korts
  stöd för öppningsfärgen (frö 20261139: 3♥ → 4♥-fiten), egen 5+ färg
  billigast (frö 20261354: 3♦ → öppnaren höjer 5♦ = par; 6-korts från 9 hp,
  frö 20261179: 2♥ i st.f. 2♦ bet), eller 2NT med stopp; fit för den svarade
  färgen → höjningslogiken går före. **Kravsemantik justerad:** X + egen färg
  är EJ krav (dubblarens ombud) — `competitionForce` tvingar inte längre
  öppnaren att rebjuda över det (stresstestets orakel speglat; tröskeln för
  täckningsbeviset 20 → 5). Facit-test FÖRE fix:
  `auction-balansering-svag2.test.ts` + `auction-negx-invit.test.ts`. tsc
  rent, hela sviten grön. Mätningar: se `docs/systemrevisorn.md` (Mätning
  #6 + #7).
- **2026-07-22** – **Fel färg-spåret fix 6: fyra mönster ur mönsterjakten
  (§5.5/§5.9/§5.11/§7.1).** Ny mönsterjakt i M7:s 130 kvarvarande fel
  färg-givar (`REVISOR_EXAMPLES=500`) gav fyra rotorsaker: **(1) 5♣-utgångs-
  blåsen mot passad partner** (frön 20261090/20261409/20261459): `raiseWithFit`
  blåste minorutgång på 13–16 stödpoäng fast partnern (öppnaren) just PASSAT i
  konkurrensen → nu tävlande höjning billigast, aldrig invit/utgång mot en
  partner som senast passade (§7.1). **(2) Höjning lästes som ny färg** (frö
  20261112): svararens 4♥ i en färg öppnaren redan bjudit tolkades som "ny
  färg = rondkrav" → öppnaren drog partnerns utgång till 5♦ bet; nu är en
  färg vår sida bjudit en HÖJNING och utgångsbud lämnar inget rondkrav
  (`auctionForce`/`competitionForce` + stress-oraklet, §5.5). **(3) Tävlade
  över deras utgång** (frö 20261375): "öppnaren tävlar efter partnerns pass"
  bjöd 5♥ på 6-korts färg över deras 4♠ (−500) → återöppningen går aldrig
  över deras utgång (§5.9). **(4) Cue-höjaren blåste 5m på limit-värden**
  (frö 20260906): cuet lovar limit+; med under 13 stödpoäng mot öppnarens
  minimum-återgång passas nu (§5.11) — med utgångsvärden drivs som förr.
  Facit-test FÖRE fix (alla frön + starkare motexempel):
  `auction-felfarg-fix6.test.ts`. tsc rent, hela sviten grön. Mätning #8:
  se `docs/systemrevisorn.md`.
- **2026-07-24** – **Etapp 5 (missad utgång) fix 1+2: två mekaniska luckor
  (§6.6, §5.1).** Revisorns näst största post angripen. **(1) Svararens höjning
  av öppnarens ANDRA färg graderades inte** (frön 20260748/20261646): `fourthSuit`
  returnerade alltid den BILLIGASTE höjningen så snart svararen hade 4+ kort i
  öppnarens rond-2-färg, så `1♣–1♥–1♠–2♠` bjöds både på 6 hp och på 13 — öppnaren
  passade på minimum och utgången försvann. Nu gäller systemets vanliga stege på
  **stödpoäng** (`pointsWithFloor(..., 'support')`): under 10 = billigaste höjning,
  10–12 = hopphöjning (inbjudan), 13+ = utgång. Gäller HÖGFÄRGS-fit i icke-reverse-
  sekvenser; minorhöjningen (redan på 3-läget) och höjningen efter en reverse
  (öppnaren 17+, billigaste höjning redan krav) är oförändrade (§6.6). **(2) Öppnaren
  besvarade inte svararens inbjudan efter semi-forcing 1NT** (frö 20260843): den
  kanoniska linjen slutade vid svararens 2NT/3M → off-book-lagret PASSADE, så en
  14-hand med AQT863 sålde given i 2NT fast 4♠ var hemma. Ny `openerThirdBidAfter
  SemiForcing1NT` (§5.1): 15+ Bergenpoäng accepterar utgång, 2NT rättas ALLTID till
  högfärgen när återbudet lovat sex kort (6-2 spelar bättre än sang), och 2NT efter
  en ny färg (5-4-handen) är äkta sanginbjudan (14+ hp → 3NT). Facit-test FÖRE fix:
  `auction-missad-utgang.test.ts` (18 fall). tsc rent, hela sviten grön.
  **Mätning #9+#10:** snitt-tapp 289,5 → **288,1 p/giv**, missad utgång
  158 givar/53 050 p → **153/51 040**, exakt par 16,8 % → **17,0 %**; enda posten
  som växte är "för högt" (+2 givar/580 p — priset för de nya inbjudningarna).
  Detaljer i `docs/systemrevisorn.md`.
- **2026-07-24** – **Etapp 5 fix 3: "bra 15" i sang (§4.3, ÄGARBESLUT).** Ägaren
  fick de två värderings-golven ur förskanningen som frågor. **(a) 3M-inviten på
  platt 12 hp: golvet BEHÅLLS** (frö 20260942 = DD-smickrad; att sänka köper
  utgångar och betalar med bet) — ingen kodändring. **(b) 1NT-öppnarens
  2NT-accept på 15: accepteras som "kvalitets-15"**, inte som generellt sänkt
  golv. Ny `notrumpPoints` (`evaluation.ts`): startpoäng **+1 för tät
  honnörsklump (A-K-D i samma färg)** och **utan flathets-avdraget** (det gäller
  färgkontrakt). Används av 1NT-öppnarens accept både på den direkta 2NT-inbjudan
  (`openerRebidAfter1NTResponse`) och efter Stayman/transfer
  (`openerThirdBidIn1NTAuction`, sangfallet). Platt quack-15 avböjer fortfarande.
  Facit: fyra fall i `auction-missad-utgang.test.ts` (frö 20260744 → 3NT).
  **Mätning #11:** snitt-tapp **288,0**, missad utgång **151/50 640**, exakt par
  **17,1 %**.

- **2026-08-12 — Speldiagnosen S0, fynd 1 (frö 20260772):** cue-svarets färg
  efter upplysningsdubbling lovar exakt FYRA kort — `fitLengthNeeded`
  (`auction-live.ts`) räknar inte längre ett cue-svar mot "två bud = 6+", så
  advancern höjer aldrig utgång på dubbelton mot visade fyra (4♥ på A9 gick
  sex bet). Ny gren B i `answerStrongDoubleGameForce` (Part 4): cue-advancerns
  dom efter dubblarens LÅGA andra återbud — 3-korts stöd → utgång i färgen;
  annars 12+ hp med stopp i deras färg(er) → 3NT. Paragraf §7.3
  ("Advancerns svar"). Facit: `auction-konkurrens-fortsattning.test.ts`
  (20260772-läget + hela auktionen → 3NT).
- **2026-09-11** – Motorbytet etapp 5 slutkärnan: ny intern kravnivåregel
  **`avböjer inbjudan: rättelse`** = *avslut*. Efter `1NT–2♥–2♠–2NT–3♠` och
  `1M–1NT–2M–2NT–3M` är öppnarens rättelse till den kända fiten / egna 6-korts
  högfärgen ett **avslut** (partnern passar), inte en preferens — så en catch-all
  aldrig kör över den och återöppnar en avgjord auktion. Budneutralt (samma bud,
  förklaringstexten oförändrad); §4.3/§5.1:s avböjande är nu formellt ett signoff.
  Kod, inte systemändring för spelaren.

- **2026-09-14** – **Ägarrapport, dagens tävling bricka 12 (§7.1):** advancern
  efter partnerns BALANSINKLIV får en egen tabellrad (`advance-balans`,
  `balancingAdvanceSeat` i overcall-continuations.ts) — förr föll sitsen till
  slutkärnans catch-all, som bjöd ny färg trots stöd (1♠ på ♠KQ42 ♥QJ32 mot
  partnerns 1♥ → 1♠ i en 4-2). Tre regler: (1) **fit utan höjning → pass,
  aldrig ny färg** (`advancerFitPass`, balancing-continuations.ts — ligger även
  i catch-allen `partnerSuitResponse` så advancern i konkurrens får samma
  vett); (2) **tävlande höjning till 2-läget** mot ett 1-lägesinkliv med 3+ stöd
  och 6+ hp när motståndarna bjudit vidare, oavsett rabatten (`raiseWithFit`,
  fit-raise.ts); (3) **inklivaren rättar till egen färg** med högst två kort i
  advancerns nya färg (`overcallerCorrectsToOwnSuit`, raden *inkliv2*). Facit:
  `auction-advancer-balansinkliv.test.ts` (bricka 12 exakt + varianter).
  Bricka 12 landar nu i 1♥ av N (`DUMP_TAVLING=2026-09-14:12 npx vitest run
  src/lib/engine/speldump.probe.test.ts`).

- **2026-09-15 — Puppet Stayman över 2NT (ägardirektiv, ny §4.3b):** 3♣ över
  2NT (och efter 2♣–2♦–2NT samt över vårt direkta 2NT-inkliv) frågar efter
  öppnarens **5-korts** högfärg först (3♥/3♠), sedan 4-korts (3♦ = minst en,
  3NT = ingen); efter 3♦ bjuder svararen högfärgen hen INTE har (3♥ = 4 spader,
  3♠ = 4 hjärter), 4♦ = båda (öppnaren väljer sin bättre), 4♣ = båda +
  slamintresse. Krav för 3♣: utgångsvärden + minst en 3-korts högfärg (ägar-
  beslut: inget annat). **Smolen över 2NT borta** (kvar över 1NT): 5♥4♠ går
  transfer + 3♠, 5♠4♥ går 3♣ + 4♦, 5-5 transfer + 4♥. Två luckor i den gamla
  motorn stängda: slamporten efter Puppet-fit (14 hp + 4-korts stannade i 4M;
  nu cue-runda under utgång / 4NT vid 33+ / 5M-inbjudan 31–32 efter 4♣) och 5-5
  i högfärgerna (hjärtern visades aldrig). Kod: `responses-2nt.ts`,
  `responder-rebids.ts`, `strong-2nt-systemson.ts`, `auction-decide.ts`
  (slamraderna), `auction-meaning.ts` (betydelserna + utgångskrav efter 3♣),
  `preempt-defense-continuations.ts` (inklivet), `rules.ts`. Facit
  `puppet-stayman.test.ts` (facit före fix). Plan: `docs/puppet-stayman-plan.md`.

- **2026-09-15 (kväll) — Puppet-sonden, fynd 1 (frö 20265815/20271194):** 4NT
  direkt över ett Puppet-svar lästes som essfråga (öppnaren svarade 5♦, en gång
  6♥ på 5-2). Nu: 4NT över 3♦/3♥/3♠/3NT = kvantitativt (öppnaren 6NT med max,
  annars pass); slam med stöd går via trumfsättningen **3♠ över 3♥ / 4♥ över 3♠**
  (öppnaren öppnar cue-ronden, `partnerStarts`). Sonden `puppet.probe.test.ts`
  (PUPPET=1): 282 givar via 2NT–3♣ ur 20 000, dömda mot DD-par; samma givar med
  gamla koden (git worktree 50a6be6, PUPPET_SEEDS): rätt kontrakt 44,0 % → 46,1 %,
  snittförlust 259,8 → 246,7 p/giv. Revisorn 1000 givar före/efter: 21,2 % · 267,52
  → 21,3 % · 267,45 (`REVISOR=1 npx vitest run src/lib/engine/revisor.probe.test.ts`).

- **2026-09-15 (kväll) — Puppet: slamvägarna kompletta (ägardirektiv "gör
  klart slamvägar"):** (1) 2♣–2♦–2NT har nu samma slamvägar som 2NT-öppningen
  — 4♣/placering → öppnarens 4M → 4NT RKC (33) / 5M-inbjudan (31–32), trumf-
  sättningen 3♠/4♥, kvantitativ 4NT efter öppnarens 3NT (ny tabellrad *svar4*);
  (2) efter öppnarens 3NT på högfärgsvisningen: 4NT kvantitativ (31–32) / 6NT
  (33+); (3) transfervägarna: exakt 5-korts jämn 11–12 → 4NT kvantitativ
  (öppnaren 6M med max + 3-korts stöd, 6NT med max, annars pass), 13+ → 6NT;
  6+ högfärg går alltid Texas (även med slamvärden) och frågar 4NT RKC över
  fullföljningen i slamzonen; 5♥4♠/5-5 efter öppnarens 4M → 4NT/5M; (4) över
  2NT-inklivet inga färgslamvägar (`slamRoutes=false`). Kod: `responses-2nt.ts`,
  `responder-rebids.ts`, `strong-2nt-systemson.ts`, `auction-decide.ts`
  (`puppetPlacedFit`/`puppetPlacedNoFit`, `ntLadderAfterNoFit`, slamraderna prefix
  5/7, raden *svar4*), `auction-meaning.ts`. Facit `puppet-stayman.test.ts`.
