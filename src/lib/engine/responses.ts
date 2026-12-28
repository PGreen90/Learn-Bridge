// Budmotorns andra del: svararens första bud efter att partnern öppnat 1♥/1♠.
// Härlett ur systemboken §4.1. Prioriteringsordningen är det viktiga: vi testar
// fit-svaren först (splinter → Jacoby → Bergen), sedan färgsvar och NT.

import type { Bid, Forcing, Hand, Suit } from '../../types/bridge'
import { classifyFit, pointsWithFloor } from './evaluation'
import { hcp, isBalanced, lengths } from './hand'
import { tx } from '../../i18n/tx'

export type Major = 'hearts' | 'spades'
export type Minor = 'clubs' | 'diamonds'

export interface ResponseResult {
  /**
   * `rule` är budets STABILA identitet (kort regelnamn, t.ex. "Jacoby 2NT").
   * Skild från den användarvända `explanation`. Regelregistret (`rules.ts`)
   * nycklas på den och härleder kravnivå (`forcing`) + alert ur SAMMA regel –
   * målet med FAS 1.
   */
  call: Bid
  rule: string
  explanation: string
  uncertain?: boolean
  /** Budets kravnivå (§2). Frivilligt tills regelregistret fyllt i det. */
  forcing?: Forcing
}

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
// Färgsymbol för FÖRKLARINGSTEXTEN (budet motorn läser står kvar som BID-kod).
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }

function otherMajor(m: Major): Major {
  return m === 'hearts' ? 'spades' : 'hearts'
}

const ALL_SUITS: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']

/**
 * Har svararen en "riktigt svag" sidofärg (≤3 kort utan A/Kx/Qxx-stopp) vid
 * sidan av fitfärgen? Då är en direkt 3NT en gissning på att partnern håller
 * färgen – vi utforskar hellre via inverterad 2m och kan landa i 5m om paret
 * inte kan hålla alla färger. Ägarregel 2026-07-05: gå den inverterade vägen
 * bara med en svag färg (annars 3NT som förr).
 */
/**
 * Splintervärdiga kortfärger vid sidan av trumfen: renons alltid; singel bara
 * om kortet INTE är A eller K (ägarregel 2026-08-06, källa bridgebum: en
 * singel-A/K drar ett stick, så splinterns budskap "devalvera dina honnörer
 * här, räkna ruffvärden" blir falskt — handen beskrivs via Jacoby 2NT i
 * stället). Singel-DAM räknas som splintervärdig (drar sällan ett stick själv).
 * Delas av splinterbeslutet (respondToMajor) och kortfärgsvisningen efter
 * relät (responder-rebids.ts) så de aldrig pekar ut olika färger.
 */
/** Splinterns tak i hp (ägarbeslut 2026-12-28): 14+ hp med SINGEL svarar Jacoby 2NT (renons splintras alltid). */
export const SPLINTER_MAX_HP = 13

export function splinterShortSuits(hand: Hand, trump: Suit): Suit[] {
  const len = lengths(hand)
  return ALL_SUITS.filter((s) => {
    if (s === trump) return false
    if (len[s] === 0) return true
    if (len[s] !== 1) return false
    const rank = hand.find((c) => c.suit === s)!.rank
    return rank !== 'A' && rank !== 'K'
  })
}

function hasWeakSideSuit(hand: Hand, fit: Suit): boolean {
  return ALL_SUITS.some((s) => {
    if (s === fit) return false
    const cs = hand.filter((c) => c.suit === s)
    if (cs.length > 3) return false
    const has = (r: string) => cs.some((c) => c.rank === r)
    const stops = has('A') || (has('K') && cs.length >= 2) || (has('Q') && cs.length >= 3)
    return !stops
  })
}

/**
 * SVARSGOLVETS UNDANTAG (felrapport #191, ägarbeslut 2026-12-23, §4.1): exakt 5 hp
 * räcker för ett svar med en femkorts högfärg som går att bjuda på 1-läget OCH
 * singel eller renons i partnerns öppningsfärg. Passet lämnar annars partnern
 * i sin färg mot en kortfärg, och det är svararens enda chans att visa färgen.
 */
export function kortMedHogfarg(hand: Hand, opened: Suit): boolean {
  if (hcp(hand) !== 5) return false
  const len = lengths(hand)
  if (len[opened] > 1) return false
  return opened === 'spades' ? false : opened === 'hearts' ? len.spades >= 5 : len.hearts >= 5 || len.spades >= 5
}

/** Vad svarar man på partnerns 1♥/1♠ (ostörd, ohöjd hand)? */
export function respondToMajor(hand: Hand, opened: Major): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  // Gemensam fitklassificering (FAS 3 punkt 11) styr fit-grenarna. `hasFourPlus`
  // är Bergen-/Jacoby-grinden: de får STRUKTURELLT aldrig fyras med bara 3 stöd.
  const fit = classifyFit(hand, opened)
  const support = fit.trumps
  const other = otherMajor(opened)
  const shortness = splinterShortSuits(hand, opened).length > 0
  const M = BID[opened]
  const MSYM = opened === 'hearts' ? '♥' : '♠'

  // STÖDPOÄNG (TP-steg B, ägarens beslut 2026-06-30): vid fit räknar svararen
  // stödpoäng (Bergen: singel +3 m. 4 trumf, dubbel +1 …) i stället för rå hp –
  // MEN aldrig under hp (en hand nedgraderas aldrig av sin form). Korthet/längd
  // får alltså LYFTA en höjning över inbjudan→utgång-gränsen (t.ex. 11 hp + singel
  // + 4 trumf → splinter), men en platt övervärderad hand stannar på hp-golvet.
  const { points: sp } = pointsWithFloor(hand, opened, 'support')

  // ---- Svagt hoppskift 1♥–2♠ (ägarens struktur 2026-09-28; river julibeslutet
  //      2026-07-06/felrapport #31 för EXAKT denna följd — över 1♣/1♦ svarar en
  //      svag 6-korts högfärg fortfarande billigast på 1-läget). 6+ spader, 5–8
  //      hp, högst två hjärter: spärren säger "kort i din färg", stänger Väst
  //      från ett balanserande 1-lägesinkliv och partnern går bara vidare med
  //      18+ startpoäng (två spader) eller 16+ med tre (rebids.ts). ----
  if (opened === 'hearts' && len.spades >= 6 && len.hearts <= 2 && p >= 5 && p <= 8) {
    return { call: '2S', rule: 'svagt hoppskift', explanation: tx({ sv: `6+ ♠, 5–8 hp, högst två ♥ → 2♠ (svagt hoppskift, spärr — ej krav).`, en: `6+ ♠, 5–8 HCP, at most two ♥ → 2♠ (weak jump shift, preemptive — non-forcing).` }) }
  }

  if (p < 6 && !kortMedHogfarg(hand, opened)) return { call: 'P', rule: 'pass', explanation: tx({ sv: `För svagt för att svara → pass.`, en: `Too weak to respond → Pass.` }) }

  // ---- Fit: 4+ stöd (stödpoäng styr nivån). Bergen/Jacoby/splinter bor HÄR –
  //      grinden `fit.hasFourPlus` garanterar att de aldrig når 3-stödshänder. ----
  if (fit.hasFourPlus) {
    // SPLINTERTAKET (ägarbeslut 2026-12-28): splintern är den BEGRÄNSADE handens
    // bud — högst 13 hp. Den beskriver handen i ett bud och lämnar värderingen
    // till öppnaren; en starkare hand med kortfärg (14+ hp) vill själv styra
    // mot slam och går via Jacoby 2NT (källor: bridgebum splinters.php "the
    // values for game, and game only"; Wikipedia "narrow HCP range").
    // RENONSEN är undantagen: den splintras alltid (§4.1) — med en renons är
    // 4NT oläsbart, och Exclusion (§6.5) växer bara fram ur splinterlinjen.
    const renons = splinterShortSuits(hand, opened).some((s) => len[s] === 0)
    if (sp >= 12 && shortness && (p <= SPLINTER_MAX_HP || renons)) {
      const call = opened === 'hearts' ? '3S' : '3H'
      const sym = opened === 'hearts' ? '3♠' : '3♥'
      return {
        call,
        rule: 'tvetydig splinter',
        explanation: renons && p > SPLINTER_MAX_HP
          ? tx({ sv: `4+ stöd + renons → ${sym} (tvetydig splinter, utgångskrav; en renons splintras oavsett styrka).`, en: `4+ support + a void → ${sym} (ambiguous splinter, game forcing; a void is splintered whatever the strength).` })
          : tx({ sv: `4+ stöd + kortfärg, högst ${SPLINTER_MAX_HP} hp → ${sym} (tvetydig splinter, utgångskrav).`, en: `4+ support + shortness, at most ${SPLINTER_MAX_HP} HCP → ${sym} (ambiguous splinter, game forcing).` }),
      }
    }
    if (shortness && p > SPLINTER_MAX_HP) {
      // Singel (ej A/K) över taket. Svagare kortfärgshänder (under 12 stödpoäng)
      // faller vidare till Bergen som förr.
      return { call: '2NT', rule: 'Jacoby 2NT', explanation: tx({ sv: `4+ stöd, ${SPLINTER_MAX_HP + 1}+ hp med singel — för stark för splintern → 2NT (Jacoby, utgångskrav).`, en: `4+ support, ${SPLINTER_MAX_HP + 1}+ HCP with a singleton — too strong for the splinter → 2NT (Jacoby, game forcing).` }) }
    }
    // Ägarbeslut 2026-09-28 (läge 3-paketet): Jacoby 2NT = 12+ HP "hela tiden"
    // (formstarka 13+ stödpoäng som förut). Sonden visade att 12 STÖDpoäng
    // släppte igenom 9 hp-händer (frö 20270727) — hp-golvet är ägarens.
    if (p >= 12 || sp >= 13) {
      return { call: '2NT', rule: 'Jacoby 2NT', explanation: tx({ sv: `4+ stöd, 12+ hp, ingen splintervärdig kortfärg → 2NT (Jacoby, utgångskrav).`, en: `4+ support, 12+ HCP, no splinter-worthy shortness → 2NT (Jacoby, game forcing).` }) }
    }
    if (support === 4) {
      if (sp >= 10) return { call: '3D', rule: 'Bergen limit', explanation: tx({ sv: `4 stöd (limithöjning) → 3♦ (Bergen).`, en: `4-card support (limit raise) → 3♦ (Bergen).` }) }
      if (sp >= 7) return { call: '3C', rule: 'Bergen konstruktiv', explanation: tx({ sv: `4 stöd (konstruktiv, 7–10) → 3♣ (Bergen).`, en: `4-card support (constructive, 7–10) → 3♣ (Bergen).` }) }
      return { call: `3${M}`, rule: 'Bergen spärr', explanation: tx({ sv: `4 stöd (svag) → 3${MSYM} (Bergen, spärrhöjning).`, en: `4-card support (weak) → 3${MSYM} (Bergen, preemptive raise).` }) }
    }
    // 5+ stöd, ej GF
    if (sp <= 9) return { call: `4${M}`, rule: 'spärr till utgång', explanation: tx({ sv: `5+ stöd (svag) – spärr → 4${MSYM}.`, en: `5+ support (weak) – preempt → 4${MSYM}.` }) }
    return { call: '3D', rule: 'Bergen limit', explanation: tx({ sv: `5+ stöd → 3♦ (limithöjning).`, en: `5+ support → 3♦ (limit raise).` }), uncertain: true }
  }

  // ---- 3-korts stöd (stödpoäng styr; korthet lyfter mot limithöjning) ----
  if (support === 3) {
    // Ägarbeslut 2026-09-28 (läge 3-paketet): Jacoby 2NT lovar 3+ trumf och 12+
    // hp "hela tiden" — 3-korts stöd med utgångsvärden går Jacoby, inte 2/1
    // eller 1NT ("öppnar upp budgivningsmöjligheter"; 2♣ på tre kort ljuger mer).
    if (p >= 12) return { call: '2NT', rule: 'Jacoby 2NT', explanation: tx({ sv: `3 stöd, 12+ hp → 2NT (Jacoby, utgångskrav; lovar 3+ trumf).`, en: `3-card support, 12+ HCP → 2NT (Jacoby, game forcing; promises 3+ trumps).` }) }
    if (sp <= 9) return { call: `2${M}`, rule: 'enkel höjning', explanation: tx({ sv: `3 stöd (6–9) → 2${MSYM} (enkel höjning).`, en: `3-card support (6–9) → 2${MSYM} (simple raise).` }) }
    return { call: '1NT', rule: 'semi-forcing 1NT', explanation: tx({ sv: `3-korts stöd med 10–11 → 1NT (semi-forcing), höjer sedan till 2${MSYM}.`, en: `3-card support with 10–11 → 1NT (semi-forcing), then raises to 2${MSYM}.` }) }
  }

  // ---- Ny färg på 1-läget: bara spader över 1♥ ----
  // Ägarbeslut 2026-07-06 (felrapport #31): håll budgivningen LÅG och bjud den
  // nya färgen billigast (rondkrav) → partnern får utrymme att beskriva sin hand.
  // Sedan 2026-09-28 gäller det över 1♥ bara händer som INTE passar spärren ovan
  // (9+ hp, tre hjärter eller kortare spader): 6-korts spader med 9 hp svarar 1♠.
  if (opened === 'hearts') {
    if (len.spades >= 4) return { call: '1S', rule: 'ny färg (1-läget)', explanation: tx({ sv: `4+ ♠ → 1♠ (krav 1 rond).`, en: `4+ ♠ → 1♠ (forcing one round).` }) }
  }

  // ---- 2-över-1 GF med en 5+ färg ----
  if (p >= 12) {
    const s5 = bestSuit(len, opened, 5)
    if (s5) return { call: `2${BID[s5]}`, rule: '2-över-1 GF', explanation: tx({ sv: `12+ hp med 5+ ${SYM[s5]} → 2${SYM[s5]} (2-över-1, utgångskrav).`, en: `12+ HCP with 5+ ${SYM[s5]} → 2${SYM[s5]} (2-over-1, game forcing).` }) }
  }

  // ---- 3NT: 13–15 balanserad, exakt 2 i öppningsfärgen, ingen 4-korts annan högfärg ----
  if (isBalanced(hand) && p >= 13 && p <= 15 && support <= 2 && len[other] < 4) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Balanserad (13–15) utan fit → 3NT (till spel).`, en: `Balanced (13–15), no fit → 3NT (to play).` }) }
  }

  // ---- 2-över-1 med en 4-korts färg (tunnare – flaggas) ----
  if (p >= 12) {
    const s4 = bestSuit(len, opened, 4)
    if (s4) return { call: `2${BID[s4]}`, rule: '2-över-1 GF', explanation: tx({ sv: `12+ hp med 4+ ${SYM[s4]} → 2${SYM[s4]} (2-över-1, utgångskrav).`, en: `12+ HCP with 4+ ${SYM[s4]} → 2${SYM[s4]} (2-over-1, game forcing).` }), uncertain: true }
  }

  // ---- Semi-forcing 1NT (6–11, inget bättre) ----
  if (p <= 11) return { call: '1NT', rule: 'semi-forcing 1NT', explanation: tx({ sv: `6–11 hp utan fit eller 2/1 → 1NT (semi-forcing).`, en: `6–11 HCP, no fit and no 2/1 → 1NT (semi-forcing).` }) }

  // ---- Kvar: 12+ utan tydlig fortsättning → flaggas ----
  return { call: '1NT', rule: 'oklart', explanation: tx({ sv: `Motorn hittar inget tydligt svar (förenkling).`, en: `The engine finds no clear response (simplification).` }), uncertain: true }
}

/** Vad svarar man på partnerns 1♣/1♦ (ostörd, ohöjd hand)? Systembok §4.2. */
/**
 * Svararens första bud på 1♣/1♦. `passed` = svararen är PASSAD hand (§4.2
 * "Passad hand", motorbytet §5b beslut 5, 2026-09-07): inverterat är AV —
 * 2m = enkel höjning 6–11 (ej krav), 3m = svag höjning under 6 med 5+ stöd,
 * inga 2-över-1 (kravet finns inte i en passad hand).
 */
export function respondToMinor(hand: Hand, opened: Minor, passed = false): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const support = len[opened]
  const bal = isBalanced(hand)
  // TP-steg C-2 (FAS 4): minorfit siktar oftast 3NT, där en singel är en NACKDEL
  // (ingen stopp). Därför lyfter minorhöjningar på LÄNGD + SIDOFÄRG men ALDRIG på
  // korthet: måttet är `bergenPoints{notrump}` (extra trumf + sidofärger, ingen
  // kortfärg), golvat vid HP så en hand aldrig nedgraderas. Balanserade sang-
  // placeringar (3NT/2NT) står kvar på rå HP – de är stopp-/HP-styrda.
  const mp = pointsWithFloor(hand, opened, 'bergen', { notrump: true }).points
  const m = BID[opened]
  const msym = opened === 'clubs' ? '♣' : '♦'
  const otherMinor: Minor = opened === 'clubs' ? 'diamonds' : 'clubs'
  const oBID = BID[otherMinor]
  const osym = otherMinor === 'clubs' ? '♣' : '♦'

  // ---- Svag spärrhöjning (inverterad minor, svag): 5+ stöd, 0–6 hp ----
  // Passad hand: under 6 (6–11 är den enkla höjningen 2m, §5b beslut 5).
  if (support >= 5 && (passed ? p <= 5 : p <= 6)) {
    return { call: `3${m}`, rule: 'inverterad minor, svag', explanation: passed
      ? tx({ sv: `Under 6 hp, 5+ stöd (passad hand) → 3${msym} (svag spärrhöjning).`, en: `Under 6 HCP, 5+ support (passed hand) → 3${msym} (weak preemptive raise).` })
      : tx({ sv: `0–6 hp, 5+ stöd → 3${msym} (svag spärrhöjning).`, en: `0–6 HCP, 5+ support → 3${msym} (weak preemptive raise).` }) }
  }

  // Svarsgolvet: 6 hp – MEN sänkt till 5 hp med en 6+ korts högfärg (felrapport
  // #72, ägarbeslut 2026-09-16): en lång högfärg är för värdefull att gömma, och
  // budgivningen hålls låg (1♥/1♠, inte hoppspärr — den gäller bara i konkurrens).
  const sixMajor = len.hearts >= 6 || len.spades >= 6
  if (p < 6 && !(p === 5 && sixMajor) && !kortMedHogfarg(hand, opened)) return { call: 'P', rule: 'pass', explanation: tx({ sv: `För svagt för att svara → pass.`, en: `Too weak to respond → Pass.` }) }

  // ---- Svagt hoppskift AVSKAFFAT (ägarbeslut 2026-07-06, felrapport #31) ----
  // Tidigare hoppade svararen till 2♥/2♠ med en svag 6-korts högfärg. Men när
  // partnern har öppnat håller vi budgivningen LÅG: bjud den nya färgen billigast
  // på 1-läget (rondkrav) så partnern får utrymme att beskriva sin hand vidare –
  // ett hopp berövar t.ex. 1NT. En svag 6-korts högfärg faller därför direkt ned
  // till 1-lägessvaret nedan (1♥/1♠).

  // ---- 2-över-1 GF FÖRE 4-korts högfärg (ägarbeslut 2026-08-06, giv 20261274) ----
  // Grundpelaren i 2/1 = kortaste vägen till game force. Med UTGÅNGSKRAVSHAND
  // (12+) och 5+ i den ANDRA minorn sätts GF direkt med 2/1-minorn (2♣/2♦) i
  // stället för att först bjuda en 4-korts högfärg på 1-läget (bara rondkrav).
  // Villkoret `maxMajor === 4` gör att en 5-korts högfärg fortfarande går på
  // 1-läget, och att hela grenen bara rör just "4-korts högfärg mot längre minor"
  // (händer utan 4-korts högfärg når 2/1-minorn längre ned som förr). En senare
  // 4-4-högfärgsfit är fortfarande nåbar via partnerns återbud.
  {
    // GÄLLER BARA ÖVER 1♦: klövern kan bara visas på 2-läget (2♣), så valet står
    // mellan 4-korts högfärg (1-läget) och 5-korts klöver (2-läget) — och med 12+
    // väljer man 5-kortsfärgen (källa: standard 2/1, se §9). Över 1♣ visas den
    // längre RUTERN billigt på 1-läget (1♦), så regeln gäller inte där.
    const maxMajor = Math.max(len.hearts, len.spades)
    if (!passed && opened === 'diamonds' && p >= 12 && len[otherMinor] >= 5 && maxMajor === 4) {
      return {
        call: `2${oBID}`,
        rule: '2-över-1 GF',
        explanation: tx({
          sv: `12+ hp, 5+ ${SYM[otherMinor]} → 2${osym} (2-över-1, sätter utgångskrav direkt före 4-korts högfärgen).`,
          en: `12+ HCP, 5+ ${SYM[otherMinor]} → 2${osym} (2-over-1, sets up game force at once, ahead of the 4-card major).`,
        }),
      }
    }
  }

  // ---- 4-korts högfärg på 1-läget (längst först, lika → hjärter billigast), 6+ hp ----
  {
    const major = pickMajorToBid(len)
    if (major) {
      const sym = major === 'spades' ? '♠' : '♥'
      return { call: `1${BID[major]}`, rule: 'ny färg (1-läget)', explanation: tx({ sv: `4+ ${SYM[major]} → 1${sym} (högfärg upp, krav 1 rond).`, en: `4+ ${SYM[major]} → 1${sym} (shows the major, forcing one round).` }) }
    }
  }

  // Härefter: ingen biudbar 4-korts högfärg.

  // ---- 1♦–3♣: SJU+ klöver, under utgångskrav (förslag #122, ägarbeslut 2026-11-15) ----
  // ♠987 ♥Q96 ♦— ♣AQJ8742 svarade 1NT och spelade sang med renons: "extrem
  // fördelning och lång klöver — i NT kan detta vara riktigt dåligt". 2♣ är
  // utgångskrav (12+), så sjukortsfärgen får ett eget bud: 3♣, till spel.
  // Sexkorts klöver bjuder 1NT som förut (ägarbeslut 2026-07-06 står kvar där).
  if (opened === 'diamonds' && len.clubs >= 7 && p <= 11) {
    return { call: '3C', rule: 'svagt hopp: 7+ klöver', explanation: tx({ sv: `7+ ♣, under utgångskrav (${p} hp), ingen 4-korts högfärg → 3♣ (till spel — sang vore fel med så lång färg).`, en: `7+ ♣, short of game-forcing values (${p} HCP), no 4-card major → 3♣ (to play — notrump would be wrong with such a long suit).` }) }
  }

  // ---- Passad hand: ENKEL höjning 2m med 4+ stöd, 6–11 (§5b beslut 5) ----
  // Inverterat är AV för passad hand: 2m är ej krav, öppnaren avgör om
  // budgivningen går vidare (§4.2 "Passad hand"). Före 2NT/1NT — stödet visas
  // först; 2-över-1 finns inte (kravet kan inte finnas i en passad hand).
  // (En passad hand med 12+ finns bara hos människan: jämn 12–15 går till sang
  // nedan, ojämn eller 16+ med stöd höjer enkelt hellre än att bli "oklart".)
  if (passed && support >= 4 && (p <= 11 || !bal || p >= 16)) {
    return { call: `2${m}`, rule: 'enkel höjning', explanation: tx({ sv: `6–11 hp, 4+ stöd, ingen 4-korts högfärg (passad hand) → 2${msym} (enkel höjning, ej krav).`, en: `6–11 HCP, 4+ support, no 4-card major (passed hand) → 2${msym} (simple raise, non-forcing).` }) }
  }

  // ---- 2-över-1 GF FÖRE inverterad höjning (ägarbeslut 2026-09-03, felrapport #58) ----
  // "Att sätta game force är viktigare än att kommunicera träff i färg — har vi
  // ett utgångskrav hinner vi visa färger senare." Med 12+ hp och 5+ i den ANDRA
  // lågfärgen sätts utgångskravet direkt med 2/1 (stödet visas i nästa rond).
  // Den inverterade höjningen (bara rondkrav) behåller 10–11-händerna och
  // utgångshänder utan egen 5-kortsfärg. Samma princip som 2026-08-06 (2/1
  // före 4-korts högfärg): kortaste vägen till game force. Ligger även före
  // den direkta 3NT:n — en hand med egen 5-kortsfärg beskrivs, gissar inte.
  if (len[otherMinor] >= 5 && p >= 12) {
    // Passad hand (människan): samma bud, men naturligt och ej krav — ett
    // utgångskrav kan inte finnas i en passad hand (betydelselagret läser det så).
    if (passed) return { call: `2${oBID}`, rule: 'ny färg (2-läget)', explanation: tx({ sv: `Passad hand med 5+ ${SYM[otherMinor]} → 2${osym} (naturligt, ej krav).`, en: `Passed hand with 5+ ${SYM[otherMinor]} → 2${osym} (natural, non-forcing).` }) }
    return {
      call: `2${oBID}`,
      rule: '2-över-1 GF',
      explanation: tx({
        sv: `12+ hp med 5+ ${SYM[otherMinor]} → 2${osym} (2-över-1, utgångskrav; stöd visas i nästa rond).`,
        en: `12+ HCP with 5+ ${SYM[otherMinor]} → 2${osym} (2-over-1, game forcing; support is shown next round).`,
      }),
    }
  }

  // ---- Stark inverterad höjning: 4+ stöd, 10+ TP (längd/sidofärg lyfter) ----
  // (Opassad hand — passad hand höjde enkelt ovan; en passad 12+ faller till sang.)
  if (!passed && support >= 4 && mp >= 10) {
    // Balanserad utgångshand → 3NT direkt BARA om vi själva kan hålla alla
    // sidofärger. Har vi en riktigt svag färg utforskar vi via inverterad 2m i
    // stället (kan landa i 5m när 3NT inte är säkert). Ägarregel 2026-07-05.
    if (bal && p >= 13 && p <= 15 && !hasWeakSideSuit(hand, opened)) {
      return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Balanserad (13–15), alla färger hållna → 3NT (till spel).`, en: `Balanced (13–15), all suits stopped → 3NT (to play).` }) }
    }
    return { call: `2${m}`, rule: 'inverterad minor', explanation: tx({ sv: `4+ stöd, ingen högfärg → 2${msym} (inverterad minor, krav).`, en: `4+ support, no major → 2${msym} (inverted minor raise, forcing).` }) }
  }

  // ---- 3NT till spel: 13–15 balanserad, ingen högfärg ----
  if (bal && p >= 13 && p <= 15) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Balanserad (13–15) utan högfärg → 3NT (till spel).`, en: `Balanced (13–15), no major → 3NT (to play).` }) }
  }

  // ---- 2NT inbjudan: 11–12 balanserad, stopp, ingen högfärg ----
  if (bal && p >= 11 && p <= 12) {
    return { call: '2NT', rule: '2NT inbjudan', explanation: tx({ sv: `Balanserad (11–12), ingen högfärg → 2NT (inbjudan).`, en: `Balanced (11–12), no major → 2NT (invitational).` }) }
  }

  // ---- Gap-handen: 7–9 TP med stöd men utan högfärg (för svagt för inverterad) → 1NT ----
  if (support >= 4 && mp >= 7 && mp <= 9) {
    return { call: '1NT', rule: 'gap-hand 1NT', explanation: tx({ sv: `Stöd men utan högfärg (för svagt för inverterad) → 1NT.`, en: `Support but no major (too weak for an inverted raise) → 1NT.` }) }
  }

  // ---- 1NT naturlig: 6–10 hp, ingen högfärg ----
  if (p <= 10) {
    return { call: '1NT', rule: '1NT', explanation: tx({ sv: `6–10 hp utan högfärg → 1NT (naturligt, ej krav).`, en: `6–10 HCP, no major → 1NT (natural, non-forcing).` }) }
  }

  // ---- Kvar: 11+ utan tydlig fortsättning → flaggas ----
  return { call: '1NT', rule: 'oklart', explanation: tx({ sv: `Motorn hittar inget tydligt svar (förenkling).`, en: `The engine finds no clear response (simplification).` }), uncertain: true }
}

/** Vilken 4-korts högfärg bjuds på 1-läget: längst först, lika längd → hjärter (billigast). */
function pickMajorToBid(len: Record<Suit, number>): Major | null {
  const h = len.hearts >= 4
  const s = len.spades >= 4
  if (h && s) return len.spades > len.hearts ? 'spades' : 'hearts'
  if (h) return 'hearts'
  if (s) return 'spades'
  return null
}

/** Längsta biudbara 2/1-färgen (under öppningsfärgen) med minst `min` kort. */
function bestSuit(len: Record<Suit, number>, opened: Major, min: number): Suit | null {
  const candidates: Suit[] = opened === 'spades' ? ['hearts', 'diamonds', 'clubs'] : ['diamonds', 'clubs']
  let best: Suit | null = null
  for (const s of candidates) {
    if (len[s] >= min && (best === null || len[s] > len[best])) best = s
  }
  return best
}
