# CLAUDE.md — rebidz (bridge-appen)
Läs den här filen först varje session. **Detta är kartan, inte detaljen** — all
detalj bor i `docs/` (börja i **`docs/README.md`**, som säger vilken fil som
svarar på vad).

## 🗺️ Projektkarta — NU / NÄST / SENARE / PARKERAT
> **Järnregel:** 🔵 NU innehåller **exakt en sak**. Inget annat rörs förrän den är
> klar. Kommer ägaren med en ny idé mitt i ett NU-jobb ska Claude **stoppa** och
> säga *"det hör hemma i SENARE — just nu är NU: X, den rör vi inte"*, och lägga idén i
> ⚪ SENARE. NÄST har max 3 saker. När NU blir klar: flytta upp en sak från NÄST,
> visa återstående punkter (regeln i `docs/arbetsrutiner.md`) och låt ägaren välja.

> **NÄSTA SESSION BÖRJAR MED** (2026-12-22): LOKALT FÖRST skills-stegen (historik 12-22); /felrapporter (olästa #188–#193); obekräftade detaljval (historik 12-16/17/18/21/22); NU = väljs av ägaren (engelskan KLAR & LIVE 12-10); stjärnveckan 12-21: se Givens historia; ägarfråga motspel: träkarlen stjäl utspelet (senare.md, förslag färgpreferens); kolla nattkedjan (`gh run list
> --limit 6`) — botspelet ska ha en `workflow_dispatch`-körning strax efter 23:05 UTC (väckningen, historik 12-02). Öppna ägarfrågor: 19+ efter cue-höjningen via andra cuen (§7.1) · sen cue efter 3m (§7.2) · stört 2♣ (§7.9): svararens första tur + är öppnarens färgbud krav · störd inverterad (§4.2): 3-läget · damfråga i lågfärgstrumf (§6.1) · stört MSS utan stopp · färgbytet (historik 11-24) · 1NT-svar med ♠AKJ6 (historik 11-26) · iakttagelserna i historik 11-15/11-22. Skills (`.agents/skills/`): nya ALDRIG utan
> granskning + ägarens ja — regeln i arbetsrutiner.md.

### 🔵 NU — väljs av ägaren (ur NÄST)
**Projekt engelska KLART & LIVE 2026-12-10** (v1.0.18 `78aaaac`, etapp 0–7,
`docs/sprak-plan.md`): språket efter webbläsaren, kontots språk står fast.
Stjärntävlingen (kodnamn `guld`, `docs/nasta-niva-plan.md`) är parallellt ägarsteg (live-prov).
Senast LIVE: v1.0.24 poäng per hand i genomgången · v1.0.23 #175–#187 (historik 12-22) · v1.0.21 #173–#183 · #165–#172 + givmallen (`67c9644`) · avsändarnamn (`d82677c`) · v1.0.20 #160–#163 (`3c9775b`) · v1.0.19 #145–#158 (`6ff79a2`).

**LIVE `2776fa5` (bok §6.1):** 4NT gäller alltid den senast ÄKTA bjudna färgen ·
slamtabellen: 5 nyckelkort = slam · 4 + dam = slam · 4 utan dam
= damfrågan, annars 8+ kända trumf · tio kända trumf = trumfdam.

**Senast LIVE (detalj `docs/historik.md`):** 2026-10-08/09 stödsvepet (STOD=1: höjningar
lovar sina trumf, 3 lögner + ägarbeslut A–D) · upprepad upplysningsdubbling + 3-läges-X
· negativ dubbling enligt experterna (§7.4; DD-dom `auktionsdiff-dd.probe`, DDDIFF=1) ·
#101 (§8.7: försvararen tar mästaren) · #96–#100 · fynd B "parets färg i sang" ·
Hål D steg 2 (öppna ägarfrågor: svararens val efter 3NT · öppnaren frågar aldrig 4NT
själv) · #91–#94, uteslutningsmetoden i RKC.

**Parallella ägarsteg (live-prov):** sunt förnuft-lagret · tredje hand högt (T-serien) ·
vänner-bordet = tävlingen · Gambling 3NT · budförklaringarnas ordval
(`docs/budforklaring-katalog.md`). Detalj: `docs/bevaka.md`.

---

**Levande låsningar ur avslutade etapper** (hela historiken: `docs/historik.md`):
- **Motorbytet är KLART & LIVE** (etapp 0–5, 2026-09-04…11): budmotorn är EN
  beslutsfunktion per stol — `decideCall` frågar beslutstabellen
  `auction-decide.ts` stol för stol. **Inget manus, ingen detektorkedja, ingen
  `open`-flagga kvar.** Ny budlogik byggs ALLTID som en tabellrad (läge ur fakta →
  kunskapsfunktion ur EN hand), aldrig i `auction.ts` (nu tunn `buildAuction`-
  hjälpare). Kikvakten bevisar ärlig inferens. Detaljer i `docs/motorbyte-plan.md`.
- **Tävlingen är KLAR & LIVE** (2026-08-11/12): konton → daglig 12-givarstävling
  → topplista. **MP är STANDARD (topp=100 %, snitt 50 %) — ändra INTE.**
  "Spela given igen" finns som övningsläge (räknas inte i MP%).
- **Realtidsborden är KLARA & LIVE** (Beslut B etapp 4, 2026-08-17/18):
  "Spela med vänner" — serverdomare med dolda händer, tre spelformer, närvaron
  (paus/bot-övertag/ägarbyte). ALLT bordsarbete: **`docs/bord-plan.md`**.
  Migrationerna `0007`+`0008` körda; felrapporten nås i alla lägen.
- **Speldiagnosen är byggd & vilande** (2026-08-12/14, S0–S5 = tretton fixar,
  MC-urfallet stängt; nattvakten kör förscreening varje kväll i Actions):
  rigg/probe/kommandon/principen "RÄTT, inte max stick" — allt i
  `docs/speldiagnos.md`. Nästa runda är en NU-kandidat.
- **Beslut B-masterplanen** (ägarbeslut 2026-08-08): konton → daglig tävling →
  realtidsbord (valfri mix människor/bottar). HELA planen — etapper 0–4,
  grindarna, GDPR/säkerhet — bor i **`docs/beslut-b-plan.md`** (läs den FÖRST
  vid allt Beslut B-arbete). Beslut tagna: Supabase · klassiska lösenord · EN
  12-givarstävling först · tävlingarna före borden. Stående regel: vid varje
  etappslut stannar Claude, visar läget och tar grindbesluten med ägaren.
  Etapp 0–2 + 4 klara; etapp 3 (härdningen) kvar — se NÄST.
- **Konkurrensplanen** (ägarbeslut 2026-07-29): rebidz konkurrerar med
  BBO/Funbridge/Synrey; Funbridge-modellen först, sv→en (Fas 5). Roadmap +
  hälsobild: **`docs/konkurrensplan.md`** (Fas 1-faceliften yta 1–4 + DAGENS
  GIV klara).
- **Kontrollbud ska ALLTID finnas** i slamutredningen ([[cue-bids-reinstated]],
  2026-08-03): vid utgång etablerad (GF) + agreed trumf cue:ar motorn fritt
  under utgång; poängomdömet ligger på att gå FÖRBI utgången.

**Klart tidigare** — allt i `docs/historik.md` (faceliften yta 1–4 · Lebensohl
lager 1 · utspelet hål A–G · etapp 7 "missad lillslam" · mätetapperna E1–E7,
B13, F1–F6 · stora granskningen · Beslut B etapp 0–2 · felrapporterna · M19).

> **ÄRLIG INFERENS (grundprincip, LIVE — styr ALLA bottbeslut, bud OCH spel):**
> bottarna tänker som människor — egen hand + vad budgivningen och spelet
> VISAT, aldrig dolda kort eller motorns facit; hellre systemriktig miss än
> kik. Slamporten: kaptensregeln 31+ mot visat minimum → 4NT (5♥/5♠ är ALDRIG
> inbjudan, ägarbeslut 2026-10-10; i sang kvantitativ 4NT 31–32, Gerber 33+);
> kontrollkoll bara i förnekad färg (§6.2); storslam = fem nyckelkort + tre av fyra kungar via
> 5NT (ägarbeslut 2026-11-03).
> Detalj: `docs/budsystem.md` §5.2/§5.7/§6 + `docs/bot-hjarna.md`.

### 👀 Bevaka i spel
**`docs/bevaka.md` är en VAKT sedan 2026-10-06:** bara rader med frö/giv +
måltestfil (`it.todo`), regeln i `docs/arbetsrutiner.md`. Just nu två: fynd D
(byt färg när spelföraren visat längd, frö 20260907) · #96 ♠8 (T-serien). Kända
hål utan giv: `docs/senare.md` "Ur bevaka-översynen".

### 🟢 NÄST (max 3, i ordning)
0. **/felrapporter** — börja varje session med öppna rapporter (ägarordning 2026-09-28).
1. **Övergångarnas finputs** — efter ägarens telefonprov (Safari ej provat); ▾/▸ i Nyheter · tiderna.
2. **Stjärntävlingens uppföljning** — siffrorna efter första veckan (bottarna, urvalet); kolla att vecka 1 frystes.

### ⚪ SENARE (rubriker — full beskrivning i `docs/senare.md`)
**vänner + bjud in med pushnotis** · speldiagnosens nästa runda · bordens kandidater (ångra/claim/ge upp) · **budförklarings-svepet** (betydelsesvepet rött på störda; lista i docs/senare.md) · FACELIFTEN forts. (inkl. tävlingsöversiktens mobil-layout) · fler skills + smal
subagent-användning · störda 1NT-auktioner nästa lager · spelmotor-kvalitet (tredje hand högt i trumf) · utspelsförfining ·
auto-facit på hela given i webworker · den
starka dubblaren säljer given i rond 2 · **svep: partnerskapsplikter i konkurrens**
(preferens/fritt bud/höjning på visad längd, ägarbeslut 2026-09-02 efter
felrapport #55–#56) · bot-hjärnans B2/Steg C · bredare försvarsinferens ·
rondgenomgångens per-kort-motivering · försvar mot stark 2♣ · claim nästa lager (delclaim "X stick") ·
**Gambling 3NT nästa lager** (låg prio,
småfix: 4♦-slamfråga · 4NT-svar · Klinger-försvar) · 2♣-öppningens bredare översyn forts.
(steg 1 substanskraven KLAR 2026-08-31; kvar: kravnivån + balanserad/
distributionell + 6-5-samspelet).

### 🅿️ PARKERAT (väg INTE in i beslut — full beskrivning i `docs/senare.md`)
DDS-facit på tunga fulla givar · §7-försvarets bredd i konkurrens · "framkalla slutbud"-väljaren ·
Mathe mot stark konstgjord 1♣.

## Arbetsrutiner (följ varje gång)
- **Vid sessionsstart:** följ 🟢-checklistan i `docs/arbetsrutiner.md`.
- **Vid sessionsslut:** följ 🔴-checklistan i `docs/arbetsrutiner.md`.
- **Sifferregeln:** en siffra får stå i ett levande dokument bara om kommandot
  som återskapar den står bredvid. Enda sanningen om testläget: kör `npm test`.
  Bakgrunden (och varför den gamla regeln var farlig) står i
  `docs/arbetsrutiner.md`. Vakten `src/docs-vakt.test.ts` kör i deploygrinden.

## Vad det här är
Interaktiv webbapp för att lära sig och spela bridge. Allt körs i webbläsaren,
gratis-hostat på Vercel. **Appen heter `rebidz` i gränssnittet — ALLTID GEMENER**
(ägarens namn 2026-07-02, bekräftat 2026-07-28: "gemener rakt igenom"; skriv
aldrig "RebidZ") — **repo och URL förblir `Learn-Bridge`** (medvetet, byt inte).
- **Designriktning (låst):** Synrey-inspirerat uttryck, **emerald-palett**, egen
  stil tillåten bortom Synrey. **Spader är SVARTA** (ägaröverride — ändra INTE
  tillbaka till konventionell färg). Läs de verkliga färgerna i `src/index.css`,
  anta dem inte.

## Vem jag bygger för
Ägaren har ingen programmeringsbakgrund, men är inte längre novis: efter
projektets resa erfaren & trygg (ägarens egna ord 2026-08-13).
- Förklara **nya** begrepp när de dyker upp — känt stoff behöver inte förklaras
  om. Större steg i taget är okej; stäm ändå av vid vägval.
- Styrningen är OFÖRÄNDRAD: fråga före push/commit/deploy, stanna vid
  grindbeslut, visa exempelhänder före ändringar i öppningsstrukturen.
- Du skriver ALL kod. Ägaren läser den inte. Optimera för korrekthet och för att
  DU lätt ska kunna underhålla den över tid.
- Ägaren vill ge **mänsklig input i konkreta budsituationer** — fråga hellre än
  gissa.
- Säg aldrig "monster" om en bra hand (ägarbeslut 2026-07-05) — skriv "stark hand".
- **Poäng/kortantal på händer som visas räknas ALLTID med kod** (`hcp(parseHand)`),
  aldrig i huvudet; summakoll 40/13 (ägarkrav 2026-09-28 efter tre felräkningar).
- **Kritisk motpart, inte medhållare:** säg emot när en idé är svag och motivera
  varför, var ärlig om egna fel, rikta kritiken dit det gäller. Men var kalibrerad:
  säg lika tydligt när ägaren har rätt. Ingen kritik för sakens skull.

## Hosting & deploy (viktiga låsningar)
- **Vercel**, projekt `learn-bridge`, team `rebidz` (Hobby/gratis). Publicering
  sker via **GitHub Actions** (`.github/workflows/ci-deploy.yml`); Vercels egen
  Git-auto-deploy är **frånkopplad** (2026-07-30). Ägaren kör ALDRIG
  bygg-kommandon själv. Live: **https://rebidz.com**.
- **Test-/typgrind före live (i GitHub Actions, inte `vercel.json`):** varje push
  till main kör `npx tsc && npm test` på ubuntu-latest och deployar till Vercel-
  produktion bara om allt är grönt. Rött test → ingen publicering. **Ändra aldrig
  bort grinden** — enda automatiska skyddet mellan kod och live. Flyttad hit
  2026-07-30 för att Vercels CPU-svultna byggare gav "myntkast"-röda deployer;
  `vercel.json` bygger nu bara (`npm run build`).
- **Vite `base` MÅSTE vara `/`** (Vercel serverar från roten), annars blir sidan
  blank. Låst av vaktestet `src/deploy-config.test.ts`.
- **Rollback:** varje funktion mergas med egen `--no-ff`-mergepunkt → backa med
  `git revert -m 1 <merge-sha>`. Vad som ligger live = senaste **Ready**-deployen i
  Vercel-dashboarden; det finns ingen tag i repot.
- GitHub Pages-workflowen är **inaktiverad** (`workflow_dispatch`-endast, filen
  kvar som referens).
- **Backend FINNS sedan Beslut B etapp 1–2 & 4 (2026-08-10…18):** Supabase
  (konton + tävlingsdata + borden, inkl. Realtime) + Vercel-serverfunktioner i
  `api-src/` (bundlas med esbuild). Nya backend-delar byggs bara enligt planen
  + grindarna i `docs/beslut-b-plan.md` (borden: `docs/bord-plan.md`).
  Hemligheter i `.env.local`/Vercels env — ALDRIG i git-spårade filer.

## Bridge-specifikt
- Budsystem: **2 över 1 (2/1)**, endast detta. Bygg inte flera system på en gång.
- **Målgrupp (2026-06-30): erfaren spelare** — en pålitlig, robust 2/1-partner och
  motståndare (inte nybörjarträning först).
- Givar och övningar ligger som **JSON i repot**, aldrig hårdkodade i komponenter.
- **Utgå alltid från typerna** i `src/types/bridge.ts` (Card, Hand, Deal,
  BiddingQuestion) — hitta inte på egna parallella former.
- **Double-dummy:** appens facit körs av vår **egen lösare i ren TypeScript**
  (`src/lib/engine/dds.ts`, inga beroenden — de utvärderade npm-paketen var
  trasiga i webbläsaren). Systemrevisorn använder däremot `bridge-dds` (WASM) som
  **dev-beroende** för mätningar. Full bakgrund: `docs/arbetslista.md` punkt 28.
- **Handvärdering:** HP/TP/stödpoäng/Bergen/spelstick — se `docs/handvardering.md`.
  **Låst regel:** en **12 HP-hand öppnar alltid** — TP får aldrig *nedgradera* en
  öppningshand, bara uppgradera (bra 11:a öppnar; 11 hp + femkorts högfärg öppnar
  alltid, ägarbeslut 2026-11-13) och nudga sang. TP-stegen A–F är
  färdigbyggda (`docs/tp-arbetslista.md`).
- **Spelstick (2026-07-01):** `playingTricks` i `evaluation.ts` — en hand med
  **≥ 8½ spelstick öppnar 2♣** även med HP < 22, så starka fördelningshänder inte
  tolkas som minimum.

## Budmotorn — innan du rör budlogik
- Motorn är **EN beslutsfunktion per stol**: `decideCall(deal, history, seat)`
  läser bara den egna handen + auktionen hittills och frågar beslutstabellen
  `auction-decide.ts` (`decideFromTable`: rad = läge ur fakta → kunskapsfunktion).
  Tre steg i beslutet: **betydelse** (`auction-meaning.ts`) → **fakta**
  (`auction-facts.ts`) → **val** (tabellen). Kontraktet "Budmotorns beslutsfunktion
  — tre steg i ett beslut" i **`docs/status.md`** avgör var ny logik hör hemma —
  läs den före budarbete.
  - Ny budlogik = **en ny tabellrad** (läge + kunskapsfunktion ur EN hand), aldrig
    en lapp i `auction.ts` (nu tunn `buildAuction`-hjälpare). Ärlig inferens:
    aldrig en annan hand — kikvakten (`kikvakt.test.ts`) bevisar det.
  - Ny **budförklaring** → betydelselagret `auction-meaning.ts`; `auction-interpret.ts`
    är en tunn läsare av det.
- Allt byggs **test-drivet** (`npm test`), facit-testet skrivs FÖRE fixen.
- **Varje regeländring skrivs in i BÅDA böckerna** (`docs/budsystem.md` +
  `docs/budsystem.en.md`, samma commit; paritetsvakten) i läsbar paragraf-form —
  Budsystem-sidan renderar dem live. §9 = ändringsloggen (bara svenska).
- Systemets hälsobild + körordning F1–F6: `docs/budsystem-revision.md`.
  Byggordning/arkiv: `docs/arbetslista.md`.

## Konkreta fakta (deploy & miljö)
- GitHub-repo: **PGreen90/Learn-Bridge** (publikt). Repo-namnet byts INTE.
- Reserv-URL: `learn-bridge-topaz.vercel.app`. Gamla
  `pgreen90.github.io/Learn-Bridge/` är ur bruk.
- `gh` CLI är inloggad som PGreen90 och är git credential helper → pusha via
  `git push`. **Fråga alltid ägaren före push/commit/deploy.**
- Node.js ligger i `C:\Program Files\nodejs\` (lägg först i PATH i nya shells —
  npm/node finns inte alltid på PATH automatiskt).

## Navigering (router)
HashRouter (adresser med `#`) eftersom det fungerar på statisk hosting. **Byt INTE
till BrowserRouter** utan SPA-rewrites i `vercel.json`. Ny skärm = ny fil i
`src/pages/` + `<Route>` i `App.tsx` + länk i `NAV` i `Layout.tsx`.

## Vad man INTE gör
- Bygg inga backend-delar utanför Beslut B-planens etapper och grindbeslut
  (`docs/beslut-b-plan.md`).
- Glöm aldrig Vite `base` = `/` (låst av vaktestet).
- Bygg inte alla budsystem på en gång — ett i taget.
- Lämna aldrig ägaren med ett tekniskt fel utan förklaring + nästa steg.
- Pusha/deploya aldrig utan att fråga ägaren först.
