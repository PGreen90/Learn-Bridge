// Budmotorns femte del: SVARARENS andra bud (turn 4), efter öppnarens återbud.
// Här beror budet på hela sekvensen, så varje gren har sin egen funktion och en
// dispatcher (responderSecondBid) väljer rätt. Byggs punkt för punkt enligt
// docs/arbetslista.md (10–12). Saknas en regel returneras null → auktionen
// stannar (som tidigare) tills regeln finns.

import type { Hand, Suit } from '../../types/bridge'
import { hasRealControl, hcp, isBalanced, lengths, suitHcp } from './hand'
import { pointsWithFloor } from './evaluation'
import { splinterShortSuits, type Major, type ResponseResult } from './responses'
import { responderSecondBidAfter2C } from './responses-2c'
import { responderPlaceAfterOgust, suitOfWeakTwo } from './responses-weak2'
import { responderAnswerDrury } from './responses-drury'
import { PUPPET } from './responses-2nt'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const rankOf = (s: Suit) => RANK.indexOf(s)

function suitOfCall(call: string): Suit | null {
  const m = call.match(/^\d(C|D|H|S)$/)
  return m ? ({ C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' } as Record<string, Suit>)[m[1]] : null
}

/** Snyggt bud med färgsymbol ("2D" → "2♦"). */
function pretty(call: string): string {
  const m = call.match(/^(\d)(C|D|H|S|NT)$/)
  if (!m) return call
  return m[2] === 'NT' ? `${m[1]}NT` : `${m[1]}${SYM[suitOfCall(call)!]}`
}

/** Lägsta lagliga budet i `suit` ovanför ett färgbud `refCall`. */
function bidAbove(suit: Suit, refCall: string): string {
  const refSuit = suitOfCall(refCall)
  const refLevel = parseInt(refCall[0], 10)
  const level = refSuit && rankOf(suit) > rankOf(refSuit) ? refLevel : refLevel + 1
  return `${level}${BID[suit]}`
}

/** Grov stopp-koll för NT: A, Kx, Qxx eller Jx10x+. */
function hasStopper(hand: Hand, suit: Suit): boolean {
  const ranks = hand.filter((c) => c.suit === suit).map((c) => c.rank)
  const n = ranks.length
  const has = (r: string) => ranks.includes(r as never)
  if (has('A')) return true
  if (has('K') && n >= 2) return true
  if (has('Q') && n >= 3) return true
  if (has('J') && has('10') && n >= 4) return true
  return false
}

/** Svararens andra bud. null = ingen regel för sekvensen än. */
export function responderSecondBid(openCall: string, response: ResponseResult, rebid: ResponseResult, hand: Hand, passed = false): ResponseResult | null {
  if (rebid.call === 'P') return null

  // Punkt 10 – efter semi-forcing 1NT (1♥/1♠–1NT–…).
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'semi-forcing 1NT') {
    return responderRebidAfterSemiForcing1NT(hand, openCall === '1H' ? 'hearts' : 'spades', rebid)
  }

  // Punkt 11 – 1NT-auktioner (Smolen + fortsättning efter transfer/Stayman).
  if (openCall === '1NT') {
    return responderRebidIn1NTAuction(response, rebid, hand)
  }

  // FAS 5 punkt 24 – 2NT-auktioner (placera kontraktet efter Stayman/transfer).
  if (openCall === '2NT') {
    return responderRebidIn2NTAuction(response, rebid, hand)
  }

  // Punkt 12 – färgauktioner efter ett 1-läges färgsvar (fjärde färg krav m.m.).
  if (['1C', '1D', '1H', '1S'].includes(openCall) && response.rule === 'ny färg (1-läget)') {
    const opened = suitOfCall(openCall)
    const responderSuit = suitOfCall(response.call)
    if (opened && responderSuit) return responderRebidColorAuction(hand, opened, responderSuit, rebid, passed)
  }

  // FAS 3 punkt 14 – svararen visar kortfärgen efter tvetydig splinter + relä.
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'tvetydig splinter' && rebid.rule === 'splinter-relä') {
    return responderRevealSplinterShortness(hand, openCall === '1H' ? 'hearts' : 'spades')
  }

  // FAS 3 punkt 15 – svararen svarar på Bergen game try (1M–2M–2NT).
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'enkel höjning' && rebid.rule === 'Bergen game try') {
    return responderAnswerBergenGameTry(hand, openCall === '1H' ? 'hearts' : 'spades')
  }

  // FAS 9 – svararen (passad hand) placerar kontraktet efter öppnarens Drury-
  // återbud (§6.7): accepterar/avböjer utgångsförsöket, annars passar signoff/utgång.
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'Drury') {
    return responderAnswerDrury(hand, openCall === '1H' ? 'hearts' : 'spades', rebid)
  }
  // §5b beslut 9 – passad hands begränsade svar (2NT-inbjudan, 3M-spärr, 3♣/3♦
  // svag): öppnaren har placerat kontraktet, svararen passar.
  if ((openCall === '1H' || openCall === '1S') && (response.rule === 'inbjudan' || response.rule === 'spärrhöjning' || response.rule === 'ny färg')) {
    return { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Öppnaren placerade kontraktet (${rebid.call}) mittemot mitt begränsade svar → pass.`, en: `Opener placed the contract (${rebid.call}) opposite my limited response → Pass.` }) }
  }

  // Punkt 13 – svararens andra bud efter stark 2♣ (andra negativa m.m.).
  if (openCall === '2C') {
    return responderSecondBidAfter2C(hand, response, rebid)
  }

  // Punkt 14 – svararen placerar kontraktet efter Ogust på svag tvåa.
  const weak = suitOfWeakTwo(openCall)
  if (weak && response.rule === 'Ogust') {
    return responderPlaceAfterOgust(hand, weak, rebid)
  }

  // FAS 6 punkt 27 – svararen placerar kontraktet efter inverterad minor.
  if ((openCall === '1C' || openCall === '1D') && response.rule.startsWith('inverterad minor')) {
    return responderRebidAfterInvertedMinor(hand, openCall === '1C' ? 'clubs' : 'diamonds', rebid)
  }
  // §5b beslut 5 – passad hands enkla minorhöjning (1m–2m, 6–11 ej krav):
  // svararen svarar på öppnarens inbjudan/stopp-visning.
  if ((openCall === '1C' || openCall === '1D') && response.rule === 'enkel höjning') {
    return responderRebidAfterPassedMinorRaise(hand, openCall === '1C' ? 'clubs' : 'diamonds', rebid)
  }

  // Felrapport #4 – svararens fortsättning i en 2/1 GF-auktion (§5.3). Utgång
  // är säkrad: svararen får ALDRIG passa under utgång.
  if (response.rule === '2-över-1 GF') {
    const opened = suitOfCall(openCall)
    const responderSuit = suitOfCall(response.call)
    if (opened && responderSuit) return responderRebidIn2over1Auction(hand, opened, responderSuit, rebid)
  }

  return null
}

// === Felrapport #4: svararens andra bud i en 2/1 GF-auktion, §5.3 ===========
//
// Efter ett 2-över-1-svar är UTGÅNG redan säkrad ("grundregel i hela systemet",
// ägarbeslut 2026-07-02) – svararen får aldrig passa under utgångsnivån.
// Naturligt och lugnt enligt §5.3, i prioritetsordning:
//   1. öppnaren bjöd 3NT → utgång nådd, pass,
//   2. öppnaren bjöd 2NT (balanserad) → höj till 3NT,
//   3. 3-korts stöd i öppnarens högfärg (5+ lovade) → sätt trumf
//      ("fast arrival": minimum går direkt i 4M, extra styrka kryper via 3M),
//   4. sang med stopp i de objudna färgerna → 3NT,
//   5. stöd (4+) i öppnarens andrafärg → höjning (krav, GF),
//   6. rebjud egen 6+ färg,
//   7. nödutväg: preferens till öppnarens första färg (pass är förbjudet).
export function responderRebidIn2over1Auction(
  hand: Hand,
  opened: Suit,
  responderSuit: Suit,
  rebid: ResponseResult,
): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)
  const rule = '2/1: fortsättning'

  // 1–2. Öppnaren bjöd sang.
  if (rebid.call === '3NT') {
    return { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Öppnaren bjöd 3NT (utgång nådd) → pass.`, en: `Opener bid 3NT (game reached) → Pass.` }) }
  }
  // 2a. Försenat stöd i öppnarens LÅGFÄRG (ägarbeslut 2026-09-03, felrapport
  // #58): 2/1 gick före den inverterade höjningen ("game force först, stödet
  // visas i nästa rond"). Efter öppnarens 2NT (12–15) sätter svararen trumf
  // med 3m BARA med slamintresse — stödpoäng + visat minimum når kanske-zonen
  // (31+, slamporten 2026-07-07); annars är 3NT den naturliga utgången även med
  // fit (4-4 i lågfärg spelar sällan bättre än sang).
  const openedMinor = opened === 'clubs' || opened === 'diamonds'
  if (rebid.call === '2NT' && openedMinor && len[opened] >= 4) {
    const { points: sp } = pointsWithFloor(hand, opened, 'support')
    if (sp + 12 >= 31) {
      return {
        call: `3${BID[opened]}`,
        rule: '2/1: försenat stöd',
        explanation: tx({
          sv: `4+ stöd i ${SYM[opened]} och slamintresse → 3${SYM[opened]} (trumf satt, utgångskrav).`,
          en: `4+ support in ${SYM[opened]} and slam interest → 3${SYM[opened]} (trumps agreed, game forcing).`,
        }),
      }
    }
  }
  if (rebid.call === '2NT') {
    return { call: '3NT', rule, explanation: tx({ sv: `Mittemot balanserad öppnare – utgångskravet fullföljs → 3NT.`, en: `Opposite a balanced opener – the game force is fulfilled → 3NT.` }) }
  }

  const openedMajor = opened === 'hearts' || opened === 'spades'
  const rebidSuit = suitOfCall(rebid.call)

  // 3. Försenat stöd i öppnarens högfärg (5+ lovade) → trumf satt.
  if (openedMajor && len[opened] >= 3) {
    // Fast arrival (§5.3): snabb utgång = minimum, långsam väg = extra styrka.
    const call = p >= 15 ? bidAbove(opened, rebid.call) : `4${BID[opened]}`
    const label = p >= 15
      ? { sv: `${pretty(call)} (trumf satt, extra styrka)`, en: `${pretty(call)} (trumps agreed, extra strength)` }
      : { sv: `4${SYM[opened]} (minimum — direkt till utgången)`, en: `4${SYM[opened]} (minimum — straight to game)` }
    return { call, rule, explanation: tx({ sv: `3+ stöd i ${SYM[opened]} → ${label.sv}.`, en: `3+ support in ${SYM[opened]} → ${label.en}.` }) }
  }

  // 3b. Egen 4-korts högfärg visas naturligt under 3NT (2026-08-07 — infriar
  // §9-löftet från 2/1-regeln 2026-08-06: 2♣ före högfärgen, högfärgen i
  // ÅTERBUDET). Efter det försenade stödet (känd 5-3-fit slår hypotetisk 4-4,
  // ägarbeslut) men FÖRE 3NT, så en 4-4-högfärgsfit aldrig begravs i sang.
  // BARA när högfärgen blir auktionens TREDJE färg: har öppnaren visat två
  // färger har hen nekat en 4-korts högfärg (openerRebidAfter2over1 bjuder den
  // före både 2NT och egen färg), så 3NT-med-håll går före. Blir högfärgen
  // FJÄRDE färg är den ändå NATURLIG (ingen fjärde färg efter 2/1 — §5b beslut
  // 13, ägarbeslut 2026-09-05) och bjuds i steg 6b när håll saknas.
  if (rebidSuit === null || rebidSuit === opened || rebidSuit === responderSuit) {
    for (const maj of ['hearts', 'spades'] as Suit[]) {
      if (maj !== opened && maj !== responderSuit && len[maj] >= 4) {
        const call = bidAbove(maj, rebid.call)
        if (parseInt(call[0], 10) <= 3) {
          return { call, rule, explanation: tx({ sv: `4+ ${SYM[maj]} → ${pretty(call)} (naturligt, utgångskrav – högfärgen visas i återbudet).`, en: `4+ ${SYM[maj]} → ${pretty(call)} (natural, game forcing – the major is shown on the rebid).` }) }
        }
      }
    }
  }

  // 4. Sang med stopp i de objudna färgerna.
  const bidSuits = new Set<Suit>([opened, responderSuit, ...(rebidSuit ? [rebidSuit] : [])])
  const unbid = RANK.filter((s) => !bidSuits.has(s))
  if (unbid.every((s) => hasStopper(hand, s))) {
    return { call: '3NT', rule, explanation: tx({ sv: `Stopp i ${unbid.map((s) => SYM[s]).join(' och ') || 'alla färger'} → 3NT (utgångskravet fullföljs).`, en: `Stoppers in ${unbid.map((s) => SYM[s]).join(' and ') || 'all suits'} → 3NT (the game force is fulfilled).` }) }
  }

  // 5. Stöd (4+) i öppnarens visade andrafärg → höjning (krav i GF).
  if (rebidSuit && rebidSuit !== opened && rebidSuit !== responderSuit && len[rebidSuit] >= 4) {
    const call = bidAbove(rebidSuit, rebid.call)
    return { call, rule, explanation: tx({ sv: `4+ stöd i ${SYM[rebidSuit]} → ${pretty(call)} (höjning, utgångskrav).`, en: `4+ support in ${SYM[rebidSuit]} → ${pretty(call)} (raise, game forcing).` }) }
  }

  // 6. Rebjud egen 6+ färg (extra längd).
  if (len[responderSuit] >= 6) {
    const call = bidAbove(responderSuit, rebid.call)
    return { call, rule, explanation: tx({ sv: `6+ ${SYM[responderSuit]} → ${pretty(call)} (extra längd, utgångskrav).`, en: `6+ ${SYM[responderSuit]} → ${pretty(call)} (extra length, game forcing).` }) }
  }

  // 6b. Ny 4+ färg under 3NT — auktionens fjärde färg, NATURLIG (ingen fjärde
  // färg efter 2/1, §5b beslut 13): 1♠–2♣–2♦–2♥ med fyra hjärter utan
  // hjärterhåll, 1♠–2♥–3♣–3♦ med fyra ruter. Hellre än en preferens på
  // dubbelton; högfärg före lågfärg.
  for (const s of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
    if (s !== opened && s !== responderSuit && s !== rebidSuit && len[s] >= 4) {
      const call = bidAbove(s, rebid.call)
      if (bidRankOf(call) < bidRankOf('3NT')) {
        return { call, rule, explanation: tx({ sv: `4+ ${SYM[s]} → ${pretty(call)} (naturlig ny färg, utgångskravet står).`, en: `4+ ${SYM[s]} → ${pretty(call)} (natural new suit, the game force stands).` }) }
      }
    }
  }

  // 7. Nödutväg: preferens till öppnarens första färg – kravet får aldrig passas.
  const call = bidAbove(opened, rebid.call)
  return { call, rule, explanation: tx({ sv: `Preferens till ${SYM[opened]} (2/1 är utgångskrav, pass förbjudet).`, en: `Preference to ${SYM[opened]} (2/1 is game forcing, Pass is not allowed).` }) }
}

/** Budets rang i auktionsordning (1♣ = 0 … 7NT = 34). */
function bidRankOf(call: string): number {
  const order = ['C', 'D', 'H', 'S', 'NT']
  return (parseInt(call[0], 10) - 1) * 5 + order.indexOf(call.slice(1))
}

// === FAS 6 punkt 27: svararens fortsättning efter inverterad minor, §4.2 =====
// Efter den STARKA inverterade höjningen (1m–2m, 10+ krav) beskriver öppnaren sin
// hand (stopp-visning / 2NT / 3m minimum / 3NT 18–19). Svararen är nu kapten mot
// 3NT (systembok §4.2: "fortsätter mot 3NT, visar stopp i objudna färger"). Efter
// den SVAGA höjningen (1m–3m) passar öppnaren normalt; bjöd öppnaren ändå 3NT
// (18+) placerar svararen bara pass. Cue/RKC-slam på minorfiten = FAS 8.
export function responderRebidAfterInvertedMinor(hand: Hand, m: Suit, rebid: ResponseResult): ResponseResult | null {
  const p = hcp(hand)
  const mBid = BID[m]
  const mSym = SYM[m]
  const sideSuits = RANK.filter((s) => s !== m) // 3 objudna färger (2 hf + andra minorn)
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })

  switch (rebid.rule) {
    case 'inverterad: 3NT': // öppnaren 18–19 balanserad – utgång bjuden
    case 'rebid: 3NT': // öppnaren tog svaga höjningen till 3NT
      return pass({ sv: 'öppnaren bjöd 3NT (till spel), står', en: 'opener bid 3NT (to play), it stands' })

    case 'inverterad: 2NT':
      // Öppnaren 12–14 balanserad (ej krav). Den starka höjningen var 10+, så paret
      // har ≥ 22. Med utgångsvärden (11+) → 3NT; annars stannar 2NT.
      return p >= 11
        ? { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Utgångsvärden mittemot balanserad 12–14 → 3NT (till spel).`, en: `Game values opposite a balanced 12–14 → 3NT (to play).` }) }
        : pass({ sv: 'minimumhöjning mittemot 12–14 – 2NT räcker', en: 'minimum raise opposite 12–14 – 2NT is enough' })

    case 'inverterad: minimum': {
      // Öppnaren rebjöd minorn (3m): minimum UTAN stopp att visa. Med bara
      // inbjudan (10–12) stannar svararen i delkontrakt. Med utgångsvärden (13+)
      // MÅSTE vi till game: 3NT om vi själva kan hålla båda högfärgerna, annars
      // 5m (öppnaren saknar stopp → 3NT är osäker). Ägarregel 2026-07-05: chansa
      // inte 3NT med en osparrad högfärg – spela minorutgången.
      const majorsStopped = hasStopper(hand, 'hearts') && hasStopper(hand, 'spades')
      if (p < 13) return pass({ sv: 'öppnaren minimum – inbjudan, stannar i delkontrakt', en: 'opener minimum – invitational only, stays in partscore' })
      return majorsStopped
        ? { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Utgångsvärden med stopp i båda högfärgerna → 3NT (till spel).`, en: `Game values with stoppers in both majors → 3NT (to play).` }) }
        : { call: `5${mBid}`, rule: 'höjning till utgång', explanation: tx({ sv: `Utgångskrav utan stopp i högfärgerna → 5${mSym} (minorutgång; 3NT osäker).`, en: `Game forcing without major-suit stoppers → 5${mSym} (minor-suit game; 3NT is unsafe).` }), uncertain: true }
    }

    case 'inverterad: stopp-visning': {
      // Öppnaren visade en stopp i en sidofärg (krav, letar 3NT). B13
      // (2026-08-07): stopp-visningen lovar bara 12+ — med minimumhöjningen
      // (10–12) BROMSAR svararen med 3m ("bara minimum"); öppnaren passar med
      // 12–14 och driver med 15+ (öppnarens tredje bud). Med 13+ bjuder
      // svararen 3NT när de ÖVRIGA sidofärgerna är täckta; annars minorutgång.
      if (p <= 12) {
        return { call: `3${mBid}`, rule: 'inverterad: broms', explanation: tx({ sv: `Bara minimumhöjning (10–12) → 3${mSym} (broms; öppnaren driver med 15+).`, en: `Only a minimum raise (10–12) → 3${mSym} (brake; opener drives on with 15+).` }) }
      }
      const shown = suitOfCall(rebid.call)
      const remaining = sideSuits.filter((s) => s !== shown)
      if (remaining.every((s) => hasStopper(hand, s))) {
        return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Resterande sidofärger täckta → 3NT (till spel).`, en: `Remaining side suits stopped → 3NT (to play).` }) }
      }
      return { call: `5${mBid}`, rule: 'höjning till utgång', explanation: tx({ sv: `Utan stopp i alla sidofärger → 5${mSym} (minorutgång; 3NT osäker).`, en: `Without stoppers in all side suits → 5${mSym} (minor-suit game; 3NT is unsafe).` }), uncertain: true }
    }

    default:
      return null
  }
}

// === §5b beslut 5: svararens fortsättning efter passad hands ENKLA
// minorhöjning (§4.2 "Passad hand"). Höjningen lovade 6–11, ej krav; öppnaren
// passade med 12–14, bjöd 2NT (15–17, inbjudan), 3NT (18+) eller visade
// stopp (15+, krav 1 rond). Passad hand → aldrig slam. ========================
export function responderRebidAfterPassedMinorRaise(hand: Hand, m: Suit, rebid: ResponseResult): ResponseResult | null {
  const p = hcp(hand)
  const mBid = BID[m]
  const mSym = SYM[m]
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })

  switch (rebid.rule) {
    case 'passad höjning: 3NT':
      return pass({ sv: 'öppnaren bjöd 3NT (till spel), står', en: 'opener bid 3NT (to play), it stands' })

    case 'passad höjning: 2NT':
      // Öppnaren 15–17 balanserad, inbjudan. Med 9+ (24+ ihop) → 3NT.
      return p >= 9
        ? { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `9+ mittemot inbjudan 15–17 → 3NT (till spel).`, en: `9+ opposite the 15–17 invitation → 3NT (to play).` }) }
        : pass({ sv: 'under 9 mittemot inbjudan 15–17 – 2NT räcker', en: 'under 9 opposite the 15–17 invitation – 2NT is enough' })

    case 'passad höjning: stopp-visning': {
      // Öppnaren 15+ visade stopp (krav). Under 10 bromsar svararen med 3m;
      // med 10–11 bjuds 3NT när de ÖVRIGA sidofärgerna är täckta — annars broms
      // också (5m på 25 hp är för tunt; öppnaren driver själv med 18+).
      const shown = suitOfCall(rebid.call)
      const remaining = RANK.filter((s) => s !== m && s !== shown)
      if (p >= 10 && remaining.every((s) => hasStopper(hand, s))) {
        return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `10+ och resterande sidofärger täckta → 3NT (till spel).`, en: `10+ and the remaining side suits stopped → 3NT (to play).` }) }
      }
      return { call: `3${mBid}`, rule: 'passad höjning: broms', explanation: p >= 10
        ? tx({ sv: `10+ men utan håll i resten → 3${mSym} (broms; öppnaren driver med 18+).`, en: `10+ but no stoppers in the rest → 3${mSym} (brake; opener drives on with 18+).` })
        : tx({ sv: `Under 10 → 3${mSym} (broms; öppnaren driver med 18+).`, en: `Under 10 → 3${mSym} (brake; opener drives on with 18+).` }) }
    }

    default:
      return null
  }
}

// === FAS 3 punkt 14: svararen visar kortfärgen efter splinter-relä ==========
// Tvetydig splinter (singel/renons någonstans) → öppnaren relär → svararen visar
// VILKEN färg kortheten sitter i, UPP-THE-LINE (ägarens beslut 2026-07-01):
// lägsta lediga bud = lägsta möjliga kortfärg. Icke-trumffärgerna är alltid tre i
// rangordning (♣ < ♦ < ♥ < ♠), och de tre stegen är RENA STEG ovanför relät:
// efter 1♥–3♠–3NT 4♣ / 4♦ / 4♥, efter 1♠–3♥–3♠ 3NT / 4♣ / 4♦ (§5b beslut 4,
// ägarbeslut 2026-09-05: lägst möjligt hela vägen = mest rum för kontrollbud;
// förr 4♣/4♦/4♥ även där). En slamsäker renons fångas redan av Exclusion i
// auction.ts; hit når singlar (och renonser som inte var slamsäkra).
// Öppnarens slamvärdering på den visade kortfärgen (nedvärdera K/D mittemot) hör
// till FAS 4 punkt 18 – här stannar kedjan vid att kortfärgen är VISAD.
export function responderRevealSplinterShortness(hand: Hand, M: Major): ResponseResult | null {
  const len = lengths(hand)
  const nonTrump = RANK.filter((s) => s !== M) // 3 färger, stigande rang
  // SAMMA predikat som splinterbeslutet (splinterregeln 2026-08-07): en
  // singel-A/K är ingen splinterfärg, så reveal får aldrig peka på den när
  // en renons (eller splintervärdig singel) i annan färg motiverade splintern.
  const worthy = splinterShortSuits(hand, M)
  const shortSuit = nonTrump.find((s) => worthy.includes(s))
  if (!shortSuit) return null
  const stepCalls = M === 'hearts' ? ['4C', '4D', '4H'] : ['3NT', '4C', '4D']
  const call = stepCalls[nonTrump.indexOf(shortSuit)]
  const isVoid = len[shortSuit] === 0
  return {
    call,
    rule: 'splinter: kortfärg',
    explanation: tx({
      sv: `${isVoid ? 'renons' : 'singel'} i ${SYM[shortSuit]} → ${pretty(call)} (visar kortfärgen billigast först, utgångskrav med slamintresse).`,
      en: `${isVoid ? 'Void' : 'Singleton'} in ${SYM[shortSuit]} → ${pretty(call)} (shows the short suit, cheapest first; game forcing with slam interest).`,
    }),
  }
}

// === Jordan-bjudarens fortsättning efter öppnarens 3M-avslut, §7.3 ==========
// Jordan 2NT visade "limithöjning eller bättre". Öppnarens 3M är ett avslut mot
// limitdelen (10–12) — men en Jordan-bjudare med utgångsstyrka (13+ stödpoäng)
// får aldrig låta 3M dö (annars återuppstår systemfel #4 en nivå upp).

export function jordanRaiseAfterSignoff(hand: Hand, M: Major): ResponseResult {
  const { points: sp } = pointsWithFloor(hand, M, 'support')
  if (sp >= 13) {
    return { call: `4${BID[M]}`, rule: 'Jordan: höjning till utgång', explanation: tx({ sv: `Mer än limithöjning → 4${SYM[M]} (utgång).`, en: `More than a limit raise → 4${SYM[M]} (game).` }) }
  }
  return { call: 'P', rule: 'Jordan: pass på avslut', explanation: tx({ sv: `Ren limithöjning, öppnaren avböjde → pass.`, en: `Pure limit raise, opener declined → Pass.` }) }
}

// === FAS 3 punkt 15: svararens svar på Bergen game try (1M–2M–2NT) ==========
// Öppnaren har frågat med 2NT (game try, 15–17 Bergenpoäng). Svararen gjorde en
// enkel höjning (3 stöd, 6–9 stödpoäng) och beskriver nu enligt Bergens ÄKTA
// variant (ägarens beslut 2026-07-01): visa KORTHET upp-the-line så öppnaren kan
// värdera ruffvärdet, annars säg bara max/min i trumf.
//   3M         = platt minimum (6–7) → avböjer, öppnaren passar
//   4M         = platt maximum (8–9), ingen korthet → accepterar utgång
//   3 sidofärg = korthet (singel/renons) i den färgen (billigast först) → öppnaren
//                värderar; nyttig korthet mittemot öppnarens svaghet lyfter mot game
export function responderAnswerBergenGameTry(hand: Hand, M: Major): ResponseResult {
  const len = lengths(hand)
  const { points: sp } = pointsWithFloor(hand, M, 'support')
  const mBid = BID[M]
  const mSym = SYM[M]
  // Korthet visas upp-the-line (billigaste kortfärg) – varje sidofärg har ett eget
  // 3-lägesbud, alla under utgång 4M.
  const shortSuit = RANK.filter((s) => s !== M).find((s) => len[s] <= 1)
  if (shortSuit) {
    const isVoid = len[shortSuit] === 0
    return {
      call: `3${BID[shortSuit]}`,
      rule: 'game try: kortfärg',
      explanation: tx({
        sv: `${isVoid ? 'renons' : 'singel'} i ${SYM[shortSuit]} → 3${SYM[shortSuit]} (visar korthet, öppnaren värderar).`,
        en: `${isVoid ? 'Void' : 'Singleton'} in ${SYM[shortSuit]} → 3${SYM[shortSuit]} (shows shortness; opener evaluates).`,
      }),
    }
  }
  if (sp >= 8) return { call: `4${mBid}`, rule: 'game try: accepterar', explanation: tx({ sv: `Platt maximum → 4${mSym} (accepterar utgång).`, en: `Flat maximum → 4${mSym} (accepts game).` }) }
  return { call: `3${mBid}`, rule: 'game try: signoff', explanation: tx({ sv: `Platt minimum → 3${mSym} (avböjer).`, en: `Flat minimum → 3${mSym} (declines).` }) }
}

// === Punkt 10: svararens andra bud efter semi-forcing 1NT, §5.1 =============

export function responderRebidAfterSemiForcing1NT(hand: Hand, M: Major, rebid: ResponseResult): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const mBid = BID[M]
  const mSym = SYM[M]
  const call = rebid.call
  const rs = suitOfCall(call)
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })
  // Felrapport #111 (2026-11-09): limithöjningen med tre trumf mäts i STÖDPOÄNG —
  // samma mått som valde 1NT-vägen i första svaret (responses.ts: sp 10+ →
  // "1NT, höjer sedan till 2M"). Förr mättes andra budet i rena hp, så 9 hp +
  // singel gick via 1NT och passade sedan öppnarens andra färg.
  const limit3 = len[M] >= 3 && pointsWithFloor(hand, M, 'support').points >= 10

  if (call === 'P') return null
  if (call === `4${mBid}`) return pass({ sv: 'öppnaren bjöd utgång', en: 'opener bid game' })

  // §5b beslut 11 (2026-09-07): egen 6+ färg med 10–11 hp och utan 3-korts
  // stöd → ny färg på 3-LÄGET = naturlig inbjudan, ej krav (§5.1). Går före
  // 2NT-inbjudan och före den svaga 2-lägesfärgen (som är 5+, svag).
  const inviteSuit = (): ResponseResult | null => {
    if (p < 10 || p > 11 || len[M] >= 3) return null
    const s = RANK.filter((x) => x !== M && x !== rs && len[x] >= 6).sort((a, b) => len[b] - len[a] || rankOf(b) - rankOf(a))[0]
    if (!s) return null
    return { call: `3${BID[s]}`, rule: 'inbjudan (ny färg)', explanation: tx({ sv: `6+ ${SYM[s]}, 10–11 hp, inget stöd → 3${SYM[s]} (naturlig inbjudan, ej krav).`, en: `6+ ${SYM[s]}, 10–11 HCP, no support → 3${SYM[s]} (natural invitation, non-forcing).` }) }
  }

  // Öppnaren rebjöd sin högfärg (6+).
  if (call === `2${mBid}`) {
    if (limit3) return { call: `3${mBid}`, rule: 'inbjudan', explanation: tx({ sv: `3+ stöd → 3${mSym} (3-korts limithöjning).`, en: `3+ support → 3${mSym} (3-card limit raise).` }) }
    const inv = inviteSuit()
    if (inv) return inv
    if (p >= 11) return { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `Inbjudningsstyrka → 2NT (inbjudan).`, en: `Invitational strength → 2NT (invitation).` }) }
    return pass({ sv: 'preferens, minimum', en: 'preference, minimum' })
  }
  // Öppnarens hopp 3M = 6+ kort, inbjudan. Accepten kräver 8+ OCH två trumf
  // (8-korts fit) — stödsvepet 2026-10-08: 4♠ på singelton (frö 20263082).
  if (call === `3${mBid}`) {
    if (len[M] < 2) return pass({ sv: `ingen fit (${len[M]} ${mSym} mot partnerns sex)`, en: `no fit (${len[M]} ${mSym} opposite partner's six)` })
    return p >= 8 ? { call: `4${mBid}`, rule: 'accepterar', explanation: tx({ sv: `8+ och 2+ ${mSym} mot partnerns sex → 4${mSym} (accepterar).`, en: `8+ and 2+ ${mSym} opposite partner's six → 4${mSym} (accepts).` }) } : pass({ sv: 'minimum', en: 'minimum' })
  }

  // Öppnaren bjöd 2NT (18–19).
  if (call === '2NT') return p >= 7 ? { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Utgångsvärden mittemot 18–19 → 3NT.`, en: `Game values opposite 18–19 → 3NT.` }) } : pass({ sv: 'minimum balanserad', en: 'balanced minimum' })

  // Hoppskift (3♣/3♦, eller 3♥ över 1♠) – krav, öppnaren visade 16+. Svararen
  // PLACERAR (familj C, frön 20260799/20260765/20261334): fit i HOPPSKIFTETS
  // färg går före preferensen — med 4+ stöd och utgångsvärden på stödpoäng
  // sätts utgången i fiten (4♥; minor: 3NT bara med håll i de objudna
  // färgerna, annars 5m). En 3-korts högfärgspreferens med utgångsvärden
  // lyfts till 4M — förr stannade 3M-preferensen under utgång och öppnaren
  // passade kravet. Svaga händer prefererar billigast som förut.
  if (rebid.rule === 'rebid: hoppskift') {
    if (rs && len[rs] >= 4) {
      const sp = pointsWithFloor(hand, rs, 'support')
      if (sp.points >= 8) {
        if (rs === 'hearts') {
          return { call: '4H', rule: 'utgång', explanation: tx({ sv: `4+ stöd i ♥ → 4♥ (utgång i hoppskiftets färg).`, en: `4+ support in ♥ → 4♥ (game in the jump-shift suit).` }) }
        }
        const unbid = RANK.filter((s) => s !== M && s !== rs)
        if (unbid.every((s) => hasStopper(hand, s))) {
          return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `4+ stöd i ${SYM[rs]} men håll runtom → 3NT.`, en: `4+ support in ${SYM[rs]} but stoppers all around → 3NT.` }) }
        }
        return { call: `5${BID[rs]}`, rule: 'utgång', explanation: tx({ sv: `4+ stöd i ${SYM[rs]}, håll saknas för sang → 5${SYM[rs]} (utgång).`, en: `4+ support in ${SYM[rs]}, no stoppers for notrump → 5${SYM[rs]} (game).` }) }
      }
    }
    if (len[M] >= 3) {
      const spM = pointsWithFloor(hand, M, 'support')
      if (spM.points >= 8) {
        return { call: `4${mBid}`, rule: 'utgång', explanation: tx({ sv: `3+ stöd → 4${mSym} (utgång mot hoppskiftet).`, en: `3+ support → 4${mSym} (game opposite the jump shift).` }) }
      }
      return { call: `3${mBid}`, rule: 'preferens (GF)', explanation: tx({ sv: `3+ stöd → 3${mSym} (preferens, utgångskrav).`, en: `3+ support → 3${mSym} (preference, game forcing).` }) }
    }
    return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Ingen fit → 3NT.`, en: `No fit → 3NT.` }) }
  }
  // Reverse (2♠ över 1♥) – krav.
  if (rebid.rule === 'rebid: reverse') {
    if (len[M] >= 3) return { call: `3${mBid}`, rule: 'preferens (GF)', explanation: tx({ sv: `3+ stöd → 3${mSym} (preferens, krav).`, en: `3+ support → 3${mSym} (preference, forcing).` }) }
    return { call: '2NT', rule: 'krav-svar', explanation: tx({ sv: `Krav efter reverse → 2NT.`, en: `Forcing reply after the reverse → 2NT.` }) }
  }

  // Naturlig ny färg (2♣/2♦, eller 2♥ över 1♠) – ej krav.
  if (rs && rs !== M) {
    // Ägarbeslut 2026-09-28 (läge 3): 3-korts stöd med 10–11 → 2M (exakt 10–11,
    // "avancera långsamt" — 12+ gick Jacoby direkt). Öppnaren passar med
    // minimum, bjuder utgång med 15+ Bergenpoäng. Dubbelanpassning (4+ i
    // öppnarens andra färg med äkta kontroll) → 4 i den färgen, utgångskrav.
    if (limit3) {
      if (rs !== 'hearts' && rs !== 'spades' && len[rs] >= 4 && hasRealControl(hand, rs)) {
        return { call: `4${BID[rs]}`, rule: 'dubbelanpassning', explanation: tx({ sv: `3 ${SYM[M]} och 4+ ${SYM[rs]} med kontroll (ess/singel/KQ) → 4${SYM[rs]} (dubbelanpassning, utgångskrav — sätter ${SYM[M]} som trumf).`, en: `3 ${SYM[M]} and 4+ ${SYM[rs]} with a control (ace/singleton/KQ) → 4${SYM[rs]} (double fit, game forcing — sets ${SYM[M]} as trumps).` }) }
      }
      return { call: `2${mBid}`, rule: 'inbjudan (limithöjning)', explanation: tx({ sv: `3 stöd, exakt 10–11 → 2${mSym} (öppnaren går till utgång med 15+ med fördelning, annars pass).`, en: `3-card support, exactly 10–11 → 2${mSym} (opener bids game with 15+ including distribution, otherwise passes).` }) }
    }
    const inv = inviteSuit()
    if (inv) return inv
    if (len[rs] >= 4 && p <= 10) return pass({ sv: `stöd i ${SYM[rs]}`, en: `support in ${SYM[rs]}` })
    if (p >= 11 && bal) return { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `Balanserad inbjudan → 2NT.`, en: `Balanced invitation → 2NT.` }) }
    // Felrapport #59 (§5.1 "en ny färg av svararen efter 1NT lovar 5+ kort och
    // förnekar stöd" — regeln stod i boken men saknades här): egen 5+ färg som
    // ryms på 2-läget (över öppnarens återbud, under hennes högfärg) bjuds
    // naturligt, svagt och utan krav. 6+ kort går FÖRE en 2-korts preferens
    // (6-1 spelar bättre än 5-2), 5 kort efter. Längst först, lika → högst.
    const ownSuitAtTwo = (min: number): Suit | null =>
      RANK.filter((s) => s !== M && s !== rs && rankOf(s) > rankOf(rs) && rankOf(s) < rankOf(M) && len[s] >= min)
        .sort((a, b) => len[b] - len[a] || rankOf(b) - rankOf(a))[0] ?? null
    const newSuit = (s: Suit): ResponseResult => ({
      call: `2${BID[s]}`,
      rule: 'ny färg efter 1NT',
      explanation: tx({
        sv: `Egen färg utan stöd → 2${SYM[s]} (naturligt, 5+ kort – oftast 6 –, svag hand; partnern får passa).`,
        en: `Own suit without support → 2${SYM[s]} (natural, 5+ cards – usually 6 –, weak hand; partner may pass).`,
      }),
    })
    const six = ownSuitAtTwo(6)
    if (six) return newSuit(six)
    const five = ownSuitAtTwo(5)
    if (five) return newSuit(five)
    // Ägarbeslut 2026-09-28: den svaga handen "får stanna" — ingen 2M-preferens
    // på dubbelton (2M är nu exakt 10–11 med tre stöd); öppnarens andra färg står.
    return pass({ sv: 'svag hand utan egen färg — öppnarens andra färg står', en: `weak hand without a suit of its own — opener's second suit stands` })
  }

  return null
}

// === Punkt 11: svararens andra bud i 1NT-auktioner, §4.3 ====================

export function responderRebidIn1NTAuction(response: ResponseResult, rebid: ResponseResult, hand: Hand, svagare = 0): ResponseResult | null {
  // `svagare`: 3 när partnerns sang var balanseringens 11–14 (som i `respondTo1NT`).
  const p = hcp(hand) - svagare
  const len = lengths(hand)
  const sp = len.spades
  const he = len.hearts
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })

  switch (response.rule) {
    case 'Stayman': {
      // Garbage Stayman: 2♣ med 0–7 hp (per definition svag). Riktig Stayman
      // lovar 8+. 5-5 i högfärgerna: passa ett hf-svar (fit), men över 2♦
      // (ingen hf) bjud 2 i den bästa högfärgen. Annars (4-4-4-1) passa alltid.
      if (p <= 7) {
        if (sp === 5 && he === 5 && rebid.call === '2D') {
          const call = suitHcp(hand, 'spades') > suitHcp(hand, 'hearts') ? '2S' : '2H'
          return { call, rule: 'svararens signoff', explanation: tx({ sv: `5-5 i högfärgerna, svag → ${SYM[suitOfCall(call)!]} (bästa delfärg).`, en: `5-5 in the majors, weak → ${SYM[suitOfCall(call)!]} (better partscore suit).` }) }
        }
        return pass({ sv: 'garbage Stayman – bättre delkontrakt än 1NT', en: 'garbage Stayman – a better partscore than 1NT' })
      }
      if (rebid.call === '2D') {
        // Öppnaren förnekade 4-korts högfärg.
        if (((sp === 5 && he === 4) || (he === 5 && sp === 4)) && p >= 10) {
          const call = sp === 5 && he === 4 ? '3H' : '3S' // hoppa i den KORTARE högfärgen
          return { call, rule: 'Smolen', explanation: tx({ sv: `5-4 i högfärgerna → ${SYM[suitOfCall(call)!]} på 3-läget (Smolen, utgångskrav).`, en: `5-4 in the majors → ${SYM[suitOfCall(call)!]} at the 3 level (Smolen, game forcing).` }) }
        }
        // 5-4 i högfärgerna med inbjudningsstyrka (8–9): visa den LÅNGA
        // högfärgen naturligt på 2-läget (systembok §4.3), inte 2NT.
        if ((sp === 5 && he === 4) || (he === 5 && sp === 4)) {
          const call = sp === 5 ? '2S' : '2H'
          return { call, rule: 'inbjudan', explanation: tx({ sv: `5-4 i högfärgerna → ${SYM[suitOfCall(call)!]} (naturlig inbjudan).`, en: `5-4 in the majors → ${SYM[suitOfCall(call)!]} (natural invitation).` }) }
        }
        return p >= 10
          ? { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Utgångsvärden utan fit → 3NT.`, en: `Game values without a fit → 3NT.` }) }
          : { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `Inbjudan utan fit → 2NT.`, en: `Invitation without a fit → 2NT.` }) }
      }
      // Öppnaren visade en högfärg (2♥/2♠).
      const target = suitOfCall(rebid.call)
      if (target && len[target] >= 4) {
        return p >= 10
          ? { call: `4${BID[target]}`, rule: 'utgång', explanation: tx({ sv: `Utgångsvärden + fit → 4${SYM[target]}.`, en: `Game values + fit → 4${SYM[target]}.` }) }
          : { call: `3${BID[target]}`, rule: 'inbjudan', explanation: tx({ sv: `Inbjudan + fit → 3${SYM[target]}.`, en: `Invitation + fit → 3${SYM[target]}.` }) }
      }
      return p >= 10
        ? { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Utgångsvärden utan fit → 3NT.`, en: `Game values without a fit → 3NT.` }) }
        : { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `Inbjudan utan fit → 2NT.`, en: `Invitation without a fit → 2NT.` }) }
    }

    case 'Jacoby-transfer': {
      const target: Suit = response.call === '2D' ? 'hearts' : 'spades'
      const tBid = BID[target]
      const tSym = SYM[target]
      if (rebid.rule === 'superaccept') return { call: `4${tBid}`, rule: 'utgång', explanation: tx({ sv: `Accepterar superaccept → 4${tSym}.`, en: `Accepts the super-accept → 4${tSym}.` }) }
      // 5-5 i högfärgerna: transferriktningen kodade styrkan (ägarbeslut).
      // Transfer till ♥ (2♦) = inbjudan → visa 5-5 med 2♠; transfer till ♠ (2♥)
      // = GF → visa 5-5 med 3♥ (den andra högfärgen på 3-läget).
      if (len.hearts === 5 && len.spades === 5) {
        return target === 'hearts'
          ? { call: '2S', rule: 'inbjudan', explanation: tx({ sv: `5-5 i högfärgerna → 2♠ (inbjudan; öppnaren väljer).`, en: `5-5 in the majors → 2♠ (invitation; opener chooses).` }) }
          : // Var felmärkt 'utgång' (avslut) fast budet är utgångskrav — etiketten
            // rättad av betydelsesvepet 2026-09-04, samma bud.
            { call: '3H', rule: 'ny färg (GF)', explanation: tx({ sv: `5-5 i högfärgerna, utgångskrav → 3♥ (öppnaren väljer högfärg).`, en: `5-5 in the majors, game forcing → 3♥ (opener chooses the major).` }) }
      }
      if (len[target] >= 6) {
        if (p >= 10) return { call: `4${tBid}`, rule: 'utgång', explanation: tx({ sv: `Utgångsvärden, 6+ ${SYM[target]} → 4${tSym}.`, en: `Game values, 6+ ${SYM[target]} → 4${tSym}.` }) }
        if (p >= 8) return { call: `3${tBid}`, rule: 'inbjudan', explanation: tx({ sv: `6+ ${SYM[target]} → 3${tSym} (inbjudan).`, en: `6+ ${SYM[target]} → 3${tSym} (invitation).` }) }
        return pass({ sv: 'svag enfärgshand', en: 'weak one-suited hand' })
      }
      // Exakt 5-korts högfärg, balanserad.
      if (p >= 10) return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Utgångsvärden, 5 ${SYM[target]} → 3NT (öppnaren väljer 3NT/4 i färgen).`, en: `Game values, 5 ${SYM[target]} → 3NT (opener chooses 3NT or 4 of the suit).` }) }
      if (p >= 8) return { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `5 ${SYM[target]} → 2NT (inbjudan).`, en: `5 ${SYM[target]} → 2NT (invitation).` }) }
      return pass({ sv: 'svag, 5-korts högfärg', en: 'weak, 5-card major' })
    }

    case 'Texas':
      return pass({ sv: 'Texas – öppnaren fullföljde i utgång', en: 'Texas – opener completed the transfer at game' })

    case '2NT inbjudan':
    case '3NT till spel':
    case '4NT kvantitativ':
      return pass({ sv: 'kontraktet är satt', en: 'the contract is set' })

    case 'Minor Suit Stayman': {
      // FAS 5 punkt 23 + FAS 8. Svararen har 5-4+ i minorerna, GF/slam (13+).
      // Öppnaren har svarat: 3♣ = 4+ klöver, 3♦ = 4+ ruter (förnekar 4 klöver),
      // 2NT = ingen 4-korts minor (ej max), 3NT = ingen 4-korts minor (max).
      // No-fit-fallen placeras här; MINORFITEN (3♣/3♦) – inkl. hela slam-/NT-
      // placeringen – spelas tur för tur ur EN hand av `mssTurn` (slam-auction.ts)
      // via beslutstabellens rad *slam* (kaptenens första steg: `mssFirstStep`).
      if (rebid.call === '3NT') return pass({ sv: 'öppnaren visade max utan minorfit – 3NT står', en: 'opener showed a maximum without a minor fit – 3NT stands' })
      if (rebid.call === '2NT') return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Ingen minorfit → 3NT.`, en: `No minor fit → 3NT.` }) }
      return null // 3♣/3♦ minorfit: raden *slam* (mssFirstStep/mssTurn)
    }

    default:
      return null // övriga 1NT-sekvenser tas vid behov senare
  }
}

// === FAS 5 punkt 24: svararens andra bud efter en 2NT-öppning ================
// 2NT (20–21) är GF-schema (inga inbjudningsbud). Efter Puppet Stayman/transfer
// placerar svararen kontraktet på utgångsnivå (ägardirektiv 2026-09-15,
// `docs/puppet-stayman-plan.md`):
//  · efter 3♦ (öppnaren har en 4-korts, ingen 5-korts): bjud den högfärg du
//    INTE har (3♥ = 4 spader, 3♠ = 4 hjärter) så öppnaren blir spelförare;
//    4♦ = båda (öppnaren väljer, fit garanterad), 4♣ = båda + slamintresse;
//    utan 4-korts (letade 5-3) sangtrappan (3NT / 4NT / 6NT);
//  · efter 3♥/3♠ (5-korts): 4M med 3+ stöd (slamporten ligger i beslutstabellen),
//    annars sangtrappan; efter 3NT: pass / 4NT kvantitativ / 6NT;
//  · efter transfer: 3♠ = 5♥ + 4♠ (utgångskrav under 3NT), 4♥ = 5♠ + 5♥
//    (öppnaren väljer), 4M med 6+, annars 3NT (öppnaren väljer 3NT / 4M).
// Minorfråga/slam = §6. `openerMin` = 20 (2NT-öppning), 22 (2♣–2♦–2NT), 16 (2NT-inkliv).
export function responderRebidIn2NTAuction(response: ResponseResult, rebid: ResponseResult, hand: Hand, openerMin = 20, slamRoutes = true): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)
  const sp = len.spades
  const he = len.hearts
  const game = 25 - openerMin // svag transfer (signoff) under utgångsstyrka
  const slamInvite = 31 - openerMin
  const slam = 33 - openerMin
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })
  const ntLadder = (why: { sv: string; en: string }): ResponseResult => {
    if (p >= slam) return { call: '6NT', rule: '6NT till spel', explanation: tx({ sv: `${why.sv}; slamzon → 6NT.`, en: `${why.en}; slam zone → 6NT.` }) }
    if (p >= slamInvite) return { call: '4NT', rule: '4NT kvantitativ', explanation: tx({ sv: `${why.sv}; slaminbjudan → 4NT (kvantitativ).`, en: `${why.en}; slam invitation → 4NT (quantitative).` }) }
    return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `${why.sv} → 3NT.`, en: `${why.en} → 3NT.` }) }
  }

  switch (response.rule) {
    case PUPPET.ask: {
      if (rebid.call === '3D') {
        // Öppnaren har minst en 4-korts högfärg, ingen 5-korts.
        if (sp >= 4 && he >= 4) {
          if (p >= slamInvite && slamRoutes) return { call: '4C', rule: PUPPET.bothSlam, explanation: tx({ sv: `Båda högfärgerna och slamintresse → 4♣ (öppnaren bjuder sin högfärg på 4-läget).`, en: `Both majors and slam interest → 4♣ (opener bids the 4-card major at the 4 level).` }) }
          return { call: '4D', rule: PUPPET.both, explanation: tx({ sv: `Båda högfärgerna → 4♦ (öppnaren bjuder sin 4-korts högfärg — fiten är garanterad).`, en: `Both majors → 4♦ (opener bids the 4-card major — the fit is guaranteed).` }) }
        }
        if (sp >= 4) return { call: '3H', rule: PUPPET.fourSpades, explanation: tx({ sv: `4 spader → 3♥ (Puppet: bjuder högfärgen jag inte har; öppnaren bjuder 4♠ med 4 spader, annars 3NT).`, en: `4 spades → 3♥ (Puppet: bids the major I don't hold; opener bids 4♠ with 4 spades, otherwise 3NT).` }) }
        if (he >= 4) return { call: '3S', rule: PUPPET.fourHearts, explanation: tx({ sv: `4 hjärter → 3♠ (Puppet: bjuder högfärgen jag inte har; öppnaren bjuder 4♥ med 4 hjärter, annars 3NT).`, en: `4 hearts → 3♠ (Puppet: bids the major I don't hold; opener bids 4♥ with 4 hearts, otherwise 3NT).` }) }
        return ntLadder({ sv: 'Ingen 4-korts högfärg (letade en 5-3-fit)', en: 'No 4-card major (was looking for a 5-3 fit)' })
      }
      if (rebid.call === '3NT') {
        if (p >= slam) return { call: '6NT', rule: '6NT till spel', explanation: tx({ sv: `Ingen högfärgsfit; slamzon → 6NT.`, en: `No major fit; slam zone → 6NT.` }) }
        if (p >= slamInvite) return { call: '4NT', rule: '4NT kvantitativ', explanation: tx({ sv: `Ingen högfärgsfit; slaminbjudan → 4NT (kvantitativ).`, en: `No major fit; slam invitation → 4NT (quantitative).` }) }
        return pass({ sv: 'öppnaren har ingen högfärg, 3NT står', en: 'opener has no major, 3NT stands' })
      }
      // Öppnaren visade en 5-korts högfärg (3♥/3♠).
      const target = suitOfCall(rebid.call)
      if (target && len[target] >= 3) {
        // Slamvärden (31+ mot visade minimum): sätt trumfen med den andra
        // högfärgen (3♠ över 3♥, 4♥ över 3♠) — öppnaren öppnar cue-ronden eller
        // stannar i 4M. Aldrig 4NT direkt: det är kvantitativt (sondens fynd).
        if (p >= slamInvite && slamRoutes) {
          const call = target === 'hearts' ? '3S' : '4H'
          return { call, rule: PUPPET.agree, explanation: tx({ sv: `3+ stöd i partnerns 5-korts ${SYM[target]} och slamvärden → ${call === '3S' ? '3♠' : '4♥'} (sätter ${SYM[target]} som trumf, slamintresse; partnern visar en kontroll eller stannar i 4${SYM[target]}).`, en: `3+ support for partner's 5-card ${SYM[target]} and slam values → ${call === '3S' ? '3♠' : '4♥'} (sets ${SYM[target]} as trumps, slam interest; partner shows a control or stops in 4${SYM[target]}).` }) }
        }
        return { call: `4${BID[target]}`, rule: 'utgång', explanation: tx({ sv: `3+ stöd i partnerns 5-korts ${SYM[target]} → 4${SYM[target]} (utgång).`, en: `3+ support for partner's 5-card ${SYM[target]} → 4${SYM[target]} (game).` }) }
      }
      return ntLadder({ sv: 'Ingen fit i partnerns 5-korts högfärg', en: `No fit in partner's 5-card major` })
    }

    case 'transfer (2NT)': {
      const target: Suit = response.call === '3D' ? 'hearts' : 'spades'
      // Svag (signoff i delkontrakt) → passa den fullföljda transfern.
      if (p < game) return pass({ sv: 'svag – transfern var ett signoff i delkontrakt', en: 'weak – the transfer was a partscore sign-off' })
      if (len[target] >= 6) return { call: `4${BID[target]}`, rule: 'utgång', explanation: tx({ sv: `6+ ${SYM[target]} → 4${SYM[target]} (utgång).`, en: `6+ ${SYM[target]} → 4${SYM[target]} (game).` }) }
      if (target === 'hearts' && sp >= 4) return { call: '3S', rule: PUPPET.transferFourSpades, explanation: tx({ sv: `5 ♥ och 4 ♠ → 3♠ (naturligt, utgångskrav: öppnaren väljer 4♠ / 4♥ / 3NT).`, en: `5 ♥ and 4 ♠ → 3♠ (natural, game forcing: opener chooses 4♠ / 4♥ / 3NT).` }) }
      if (target === 'spades' && he >= 5) return { call: '4H', rule: PUPPET.transferFiveHearts, explanation: tx({ sv: `5 ♠ och 5 ♥ → 4♥ (öppnaren väljer 4♥ eller 4♠).`, en: `5 ♠ and 5 ♥ → 4♥ (opener chooses 4♥ or 4♠).` }) }
      // Exakt 5-korts högfärg: slamzon → 6NT; slaminbjudan → 4NT kvantitativ
      // (öppnaren: 6M med max och 3-korts stöd, 6NT med max, annars pass);
      // annars 3NT (öppnaren väljer 3NT eller 4 i färgen).
      if (slamRoutes && p >= slam) return { call: '6NT', rule: '6NT till spel', explanation: tx({ sv: `5 ${SYM[target]}, jämn hand i slamzonen → 6NT.`, en: `5 ${SYM[target]}, balanced hand in the slam zone → 6NT.` }) }
      if (slamRoutes && p >= slamInvite) return { call: '4NT', rule: '4NT kvantitativ', explanation: tx({ sv: `5 ${SYM[target]}, jämn hand med slaminbjudan → 4NT (kvantitativ; öppnaren bjuder 6${SYM[target]} med maximum och 3-korts stöd, 6NT med maximum, passar annars).`, en: `5 ${SYM[target]}, balanced hand with a slam invitation → 4NT (quantitative; opener bids 6${SYM[target]} with a maximum and 3-card support, 6NT with a maximum, otherwise passes).` }) }
      return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `5 ${SYM[target]} → 3NT (öppnaren väljer 3NT/4 i färgen).`, en: `5 ${SYM[target]} → 3NT (opener chooses 3NT or 4 of the suit).` }) }
    }

    default:
      return null // Texas/minorfråga/3NT/4NT/6NT är redan placerade (minorfråga-slam = §6)
  }
}

// === New Minor Forcing (§5.7) ================================================
// Efter 1m–1M(1-läget)–1NT kan öppnarens 1NT dölja 3-korts stöd i svararens
// högfärg (eller en egen 4-korts högfärg). Med en 5-korts högfärg + UTGÅNGS-
// värden (13+ rena hp — ägarbeslut 2026-09-29, felrapport #91; förr 11+ =
// inbjudan eller bättre) bjuder svararen den OANVÄNDA lågfärgen konstgjort &
// tvingande och frågar efter den dolda passningen, i stället för att gissa sang
// och tappa en 5-3-fit. Inbjudningshanden (11–12) går 2NT, med sexkorts
// högfärg 4M direkt; PASSAD hand bjuder lågfärgen naturligt
// (`passedHandNewMinor`). Efter 1♥–1♠–1NT är båda lågfärgerna lediga → bjud den starkare
// (mest hp, antyder stopp); vid lika den billigaste (klöver). Ägarbeslut 2026-07-05.
/**
 * Slamzonen mot öppnarens 1NT-återbud räknad i hp (§5.2): 19 + visade 12 = 31.
 * Styr både NMF-vägen för handen med färg (§5b beslut 1) och kaptenens
 * färgvisning efter öppnarens NMF-svar (3M / 3m).
 */
export const NMF_SLAM_ZONE_HP = 19
/** NMF är utgångskrav: 13+ rena hp (ägarbeslut 2026-09-29, felrapport #91). */
export const NMF_GAME_FORCE_HP = 13

function newMinorForcingBid(hand: Hand, opened: Suit, responderSuit: Suit, p: number): ResponseResult | null {
  if (responderSuit !== 'hearts' && responderSuit !== 'spades') return null // NMF jagar en HÖGfärgsfit
  const len = lengths(hand)
  // §5b beslut 1 (ägarbeslut 2026-09-05): också handen med 5+ kort i öppnarens
  // LÅGFÄRG och slamvärden (19+ hp = 31 mot visade 12) går via NMF — den höjer
  // lågfärgen efteråt (3m = stöd, slamintresse, utgångskrav). Slam med känd
  // färg går aldrig via 4♣ (Gerber är den jämna handen utan färg, §5.7).
  const minorRoute = (opened === 'clubs' || opened === 'diamonds') && len[opened] >= 5 && p >= NMF_SLAM_ZONE_HP
  // SLAMZONS-handen med bara en 4-korts högfärg (felrapport #73, ägarbeslut
  // 2026-09-17): utgång är känd, så håll budgivningen LÅG via NMF i stället för
  // att hoppa 4NT kvantitativt. NMF utforskar öppnarens dolda 3-stöd / 4-korts
  // andra högfärg och visar samtidigt min/max (13+ = accept-värd), så svararen
  // landar 3NT mot en död 12 men når 6NT mot ett 13–14-maximum. Bara med
  // slamvärden (19+); en ren utgångshand (13–18) bjuder 3NT som förut.
  const slamZoneFourCard = len[responderSuit] === 4 && p >= NMF_SLAM_ZONE_HP
  if (!minorRoute && !slamZoneFourCard) {
    if (len[responderSuit] < 5) return null // 5-3-fit kräver 5-korts högfärg
    if (p < NMF_GAME_FORCE_HP) return null // utgångskrav
  }

  const freeMinors = (['clubs', 'diamonds'] as Suit[]).filter((m) => m !== opened && m !== responderSuit)
  if (freeMinors.length === 0) return null
  const nmfMinor = freeMinors.length === 1
    ? freeMinors[0]
    : suitHcp(hand, 'diamonds') > suitHcp(hand, 'clubs') ? 'diamonds' : 'clubs'

  const call = `2${BID[nmfMinor]}`
  const explanation = len[responderSuit] >= 5
    ? tx({
        sv: `5+ ${SYM[responderSuit]}, 13+ hp – ${pretty(call)} = New Minor Forcing (konstgjort, utgångskrav): frågar öppnarens dolda 3-stöd i ${SYM[responderSuit]} eller egen 4+ högfärg.`,
        en: `5+ ${SYM[responderSuit]}, 13+ HCP – ${pretty(call)} = New Minor Forcing (artificial, game forcing): asks for opener's hidden 3-card support in ${SYM[responderSuit]} or another 4+ card major.`,
      })
    : minorRoute
      ? tx({
          sv: `5+ ${SYM[opened]} och slamvärden – ${pretty(call)} = New Minor Forcing (konstgjort, utgångskrav): frågar öppnarens hand och höjer sedan ${SYM[opened]} (§5.7).`,
          en: `5+ ${SYM[opened]} and slam values – ${pretty(call)} = New Minor Forcing (artificial, game forcing): asks about opener's hand, then raises ${SYM[opened]} (§5.7).`,
        })
      : tx({
          sv: `4-korts ${SYM[responderSuit]} och slamvärden – ${pretty(call)} = New Minor Forcing (konstgjort, utgångskrav): utgång är känd, så budgivningen hålls låg och utforskar öppnarens hand (min/max) innan slammen placeras.`,
          en: `4-card ${SYM[responderSuit]} and slam values – ${pretty(call)} = New Minor Forcing (artificial, game forcing): game is known, so the bidding stays low and explores opener's hand (min/max) before the slam is placed.`,
        })
  return { call, rule: 'New Minor Forcing', explanation }
}

/**
 * PASSAD hands nya lågfärg efter 1x–1M–1NT (ägarens regel 2026-09-29,
 * felrapport #91): en passad hand kan inte ha utgångskrav, så lågfärgen är
 * NATURLIG — 5+ i högfärgen, 4+ i lågfärgen, 8+ hp, ej krav. Partnern väljer
 * mellan färgerna och stannar lågt. Under 8 hp är handen tyst (vi spelar 1NT).
 */
function passedHandNewMinor(hand: Hand, opened: Suit, responderSuit: Suit, p: number): ResponseResult | null {
  if (responderSuit !== 'hearts' && responderSuit !== 'spades') return null
  const len = lengths(hand)
  if (len[responderSuit] < 5 || p < 8) return null
  const minor = (['clubs', 'diamonds'] as Suit[])
    .filter((m) => m !== opened && len[m] >= 4)
    .sort((a, b) => len[b] - len[a])[0]
  if (!minor) return null
  const call = `2${BID[minor]}`
  return { call, rule: 'ny lågfärg (passad hand)', explanation: tx({ sv: `Passad hand: 5+ ${SYM[responderSuit]} och 4+ ${SYM[minor]}, 8+ hp → ${pretty(call)} (naturligt, ej krav – partnern väljer färg och stannar lågt).`, en: `Passed hand: 5+ ${SYM[responderSuit]} and 4+ ${SYM[minor]}, 8+ HCP → ${pretty(call)} (natural, non-forcing – partner picks a suit and stays low).` }) }
}

// Svararens PLACERING efter öppnarens NMF-svar (§5.7, steg 3). NMF är
// UTGÅNGSKRAV (ägarbeslut 2026-09-29, felrapport #91) — svararen passar aldrig
// under utgång. Öppnarens svar visade min/max (hopp/3NT = maximum; används av
// slamräkningen). Terminala bud: stöd → 4M; 6+ egen högfärg → 4M; annars 3NT.
export function responderPlaceAfterNMF(
  hand: Hand,
  responderMajor: Suit,
  otherMajor: Suit,
  _nmfMinor: Suit,
  opened: Suit,
  _unbidSuit: Suit,
  answer: { level: number; strain: string },
): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const rule = 'placering efter NMF'
  const openerMax = answer.level >= 3 // hopp / 3NT = maximum
  const rM = BID[responderMajor]
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule, explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })
  // §5b beslut 1 (2026-09-05, "rebjud färgen"): 6+ egen högfärg utan visat stöd
  // → 4M med utgångsvärden, inte 3NT — öppnarens sang lovar 2+ kort, så fiten
  // är säker på egen hand. Slamhanden (19+) har redan visat färgen med 3M i
  // `responderThirdDecision` innan placeringen når hit.
  const ownSix: ResponseResult | null = len[responderMajor] >= 6
    ? { call: `4${rM}`, rule, explanation: tx({ sv: `6+ ${SYM[responderMajor]} (öppnarens sang lovar 2+ kort) → utgång 4${SYM[responderMajor]}.`, en: `6+ ${SYM[responderMajor]} (opener's notrump promises 2+ cards) → game in 4${SYM[responderMajor]}.` }) }
    : null

  // Slamvärden (19+, felrapport #73): NMF-utforskningen är klar och öppnarens
  // svarsnivå har visat min (billigt = död 12) eller max (hopp/3NT = accept-värd
  // 13–14). Svararen räknar sina hp + öppnarens golv (13 vid max, annars 12) mot
  // 33: når slam mot ett maximum, stannar i utgång (nedan) mot en död 12:a. En
  // 5-3-fit i egen 5-korts högfärg spelas som 6M, annars balanserad 6NT.
  if (p >= NMF_SLAM_ZONE_HP && !ownSix && len[opened] < 5) {
    const total = p + (openerMax ? 13 : 12)
    if (total >= 33) {
      if (answer.strain === rM && len[responderMajor] >= 5) {
        return { call: `6${rM}`, rule, explanation: tx({ sv: `5-3-fit i ${SYM[responderMajor]} + slamzon (${total}) → 6${SYM[responderMajor]}.`, en: `5-3 fit in ${SYM[responderMajor]} + slam zone (${total}) → 6${SYM[responderMajor]}.` }) }
      }
      return { call: '6NT', rule, explanation: tx({ sv: `Slamzon (${total} mot öppnarens ${openerMax ? 'maximum 13–14' : 'minimum'}) → 6NT.`, en: `Slam zone (${total} opposite opener's ${openerMax ? 'maximum 13–14' : 'minimum'}) → 6NT.` }) }
    }
    // total < 33 → utgång via placeringen nedan (3NT / 4M).
  }

  // 1) Öppnaren visade STÖD i din högfärg → 5-3-fit.
  if (answer.strain === rM) {
    return { call: `4${rM}`, rule, explanation: tx({ sv: `5-3-fit i ${SYM[responderMajor]}${openerMax ? ' + öppnarens maximum' : ''} → utgång 4${SYM[responderMajor]}.`, en: `5-3 fit in ${SYM[responderMajor]}${openerMax ? ` + opener's maximum` : ''} → game in 4${SYM[responderMajor]}.` }) }
  }

  // 2) Öppnaren visade den ANDRA högfärgen (4 kort, minimum).
  if (otherMajor !== opened && answer.strain === BID[otherMajor]) {
    if (len[otherMajor] >= 4) {
      return { call: `4${BID[otherMajor]}`, rule, explanation: tx({ sv: `4-4-fit i ${SYM[otherMajor]} → utgång.`, en: `4-4 fit in ${SYM[otherMajor]} → game.` }) }
    }
    if (ownSix) return ownSix
    return { call: '3NT', rule, explanation: tx({ sv: `Utgångskrav, ingen högfärgsfit → 3NT.`, en: `Game forcing, no major fit → 3NT.` }) }
  }

  // 3) Öppnaren bjöd sang (2NT minimum / 3NT maximum).
  if (answer.strain === 'NT') {
    if (ownSix) return ownSix
    if (answer.level >= 3) return pass({ sv: 'öppnaren bjöd redan 3NT', en: 'opener already bid 3NT' })
    return { call: '3NT', rule, explanation: tx({ sv: `Utgångskrav → 3NT.`, en: `Game forcing → 3NT.` }) }
  }

  // 4) Öppnaren höjde NMF-lågfärgen / rebjöd egen färg (ingen högfärgspassning).
  // NMF-lågfärgen är konstgjord: svararen passar ALDRIG här (felrapport #91 —
  // 3♣ passades med två små klöver och sex spader).
  if (ownSix) return ownSix
  return { call: '3NT', rule, explanation: tx({ sv: `Utgångskrav, ingen högfärgsfit → 3NT.`, en: `Game forcing, no major fit → 3NT.` }) }
}

// Svararens PLACERING efter öppnarens svar på 3♣-CHECKBACK (§5.2). Svararen har
// 5+ spader + 4 hjärter. Visade öppnaren sin dolda ANDRA högfärg (3♥ = 4 hjärter)
// finns 4-4-fiten → utgång där. Visade öppnaren 3-stöd i vår färg (3♠) är det en
// 5-3-fit → utgång där. Bjöd öppnaren 3NT (ingen fit) står 3NT → pass.
export function responderPlaceAfter2NTCheckback(hand: Hand, responderMajor: Suit, answer: ResponseResult): ResponseResult {
  const len = lengths(hand)
  const other: Suit = responderMajor === 'hearts' ? 'spades' : 'hearts'
  const rule = 'placering efter 2NT-checkback'
  const ansSuit = suitOfCall(answer.call)
  // Öppnaren visade sin dolda andra högfärg → 4-4-fit i den.
  if (ansSuit === other && len[other] >= 4) {
    return { call: `4${BID[other]}`, rule, explanation: tx({ sv: `4-4-fit i ${SYM[other]} → utgång 4${SYM[other]}.`, en: `4-4 fit in ${SYM[other]} → game in 4${SYM[other]}.` }) }
  }
  // Öppnaren visade 3-stöd i vår färg → 5-3-fit.
  if (ansSuit === responderMajor && len[responderMajor] >= 5) {
    return { call: `4${BID[responderMajor]}`, rule, explanation: tx({ sv: `5-3-fit i ${SYM[responderMajor]} → utgång 4${SYM[responderMajor]}.`, en: `5-3 fit in ${SYM[responderMajor]} → game in 4${SYM[responderMajor]}.` }) }
  }
  return { call: 'P', rule, explanation: tx({ sv: `Öppnaren nekade högfärgsfit, 3NT står → pass.`, en: `Opener denied a major fit, 3NT stands → Pass.` }) }
}

// === Punkt 12: svararens andra bud i färgauktioner (fjärde färg krav), §6.6 ==

export function responderRebidColorAuction(hand: Hand, opened: Suit, responderSuit: Suit, rebid: ResponseResult, passed = false): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)
  const y = responderSuit
  const yMaj = y === 'hearts' || y === 'spades'
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })
  const ntLadder = (): ResponseResult => (p >= 13
    ? { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Utgångsvärden → 3NT.`, en: `Game values → 3NT.` }) }
    : p >= 11
      ? { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `Inbjudan → 2NT.`, en: `Invitation → 2NT.` }) }
      : pass({ sv: 'minimum', en: 'minimum' }))

  switch (rebid.rule) {
    // Öppnaren höjde svararens färg.
    case 'höjning till utgång':
      return pass({ sv: 'öppnaren bjöd utgång', en: 'opener bid game' })
    case 'hopphöjning (inbjudan)':
      return p >= 8 ? { call: `4${BID[y]}`, rule: 'accepterar', explanation: tx({ sv: `Accepterar → 4${SYM[y]}.`, en: `Accepts → 4${SYM[y]}.` }) } : pass({ sv: 'minimum', en: 'minimum' })
    case 'enkel höjning':
      if (yMaj) {
        if (p >= 13) return { call: `4${BID[y]}`, rule: 'utgång', explanation: tx({ sv: `Utgångsvärden → 4${SYM[y]}.`, en: `Game values → 4${SYM[y]}.` }) }
        if (p >= 11) return { call: `3${BID[y]}`, rule: 'inbjudan', explanation: tx({ sv: `Inbjudan → 3${SYM[y]}.`, en: `Invitation → 3${SYM[y]}.` }) }
        return pass({ sv: 'minimum', en: 'minimum' })
      }
      return ntLadder()
    case 'höjning av minor':
      return ntLadder()

    // Öppnaren visade balanserat eller egen färg.
    case '2NT (18–19)': {
      // Systems on (checkback) mot öppnarens 18–19 bal (§5.2). Öppnarens 2NT
      // NEKADE 4-stöd i vår färg OCH en billigt visbar 4-korts högfärg (hade hen
      // 4 spader efter vårt 1♥ hade hen bjudit 1♠). Den ENDA dolda högfärgen är
      // därför hjärter som öppnaren inte kunde visa efter vårt 1♠-svar (2♥ vore
      // reverse). Dolda fitar: (a) öppnarens 3-stöd i vår 5-korts högfärg (5-3)
      // → direkt 3♥/3♠; (b) 4-4 i hjärter efter ett 1♠-svar → 3♣ checkback.
      if (yMaj) {
        // Efter 1♠-svar med 4 hjärter (⇒ 5+ spader, annars 1♥ upp): 3♣ jagar
        // öppnarens dolda 4-korts hjärter (4-4) OCH 3-stöd i spader (5-3).
        if (y === 'spades' && len.hearts === 4) {
          return { call: '3C', rule: '2NT-checkback', explanation: tx({ sv: `5+ ♠ + 4 ♥ → 3♣ (checkback: frågar öppnarens dolda 4+ ♥ eller 3-stöd i ♠).`, en: `5+ ♠ + 4 ♥ → 3♣ (checkback: asks for opener's hidden 4+ ♥ or 3-card ♠ support).` }) }
        }
        // Egen 5+ högfärg utan sidohögfärg att jaga → direkt 3♥/3♠ (5-3).
        if (len[y] >= 5) {
          return { call: `3${BID[y]}`, rule: '2NT-återbud (5-3-jakt)', explanation: tx({ sv: `5+ ${SYM[y]} → 3${SYM[y]} (söker öppnarens dolda 3-stöd, 5-3).`, en: `5+ ${SYM[y]} → 3${SYM[y]} (looks for opener's hidden 3-card support, 5-3).` }) }
        }
      }
      // Ingen högfärg att jaga → placering mot 18–19.
      return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Mittemot 18–19, ingen högfärgsfit att jaga → 3NT.`, en: `Opposite 18–19, no major fit to look for → 3NT.` }) }
    }
    case 'oklart': // 1NT-reservfallet (§5.2 steg 7) — behandlas som 1NT-återbud
    // (systemfel #2, frö 20261317: utan detta nåddes aldrig NMF och svararen
    // lämnades att passa den framtvingade fortsättningen).
    case '1NT (12–14)': {
      // Ägarens struktur 2026-09-29 (felrapport #91): NMF = utgångskrav (13+
      // rena hp, 5-korts högfärg). Inbjudningshanden 11–12: sexkorts högfärg →
      // 4M direkt (1NT lovar 2+ kort), annars 2NT. Passad hand: nya lågfärgen
      // är naturlig (5-4, 8+, ej krav).
      if (yMaj && len[y] >= 6 && p >= 11 && p < NMF_GAME_FORCE_HP) {
        return { call: `4${BID[y]}`, rule: 'utgång', explanation: tx({ sv: `6+ ${SYM[y]} och 11–12 hp mot partnerns 1NT (lovar 2+ ${SYM[y]}) → 4${SYM[y]} direkt.`, en: `6+ ${SYM[y]} and 11–12 HCP opposite partner's 1NT (promises 2+ ${SYM[y]}) → 4${SYM[y]} directly.` }) }
      }
      if (passed) {
        const natural = passedHandNewMinor(hand, opened, y, p)
        if (natural) return natural
        return ntLadder()
      }
      const nmf = newMinorForcingBid(hand, opened, y, p)
      if (nmf) return nmf
      return ntLadder()
    }
    case 'rebjuden färg': {
      // Efter 1♥–1♠–2♥ (öppnaren 6+ hjärter, 12–15) — ägarens struktur
      // 2026-09-28 (omvärderingsfrågan läge 2): 2NT (11–12) FÖRNEKAR 3-korts
      // stöd, så tre hjärter höjs i stället (3♥ inbjudan / 4♥ med 13+); 2♠ =
      // 5+ spader och 10+ hp, SEMI-FORCING (öppnaren passar bara med 12–13 och
      // högst två spader); 5-korts spader med 6–9 passar ("vi har visat våra
      // händer till bästa förmåga"). 13+ med fem spader utan hjärterstöd går
      // sangtrappan som förut (3NT).
      const openedMajor = opened === 'hearts' || opened === 'spades'
      if (openedMajor && yMaj && len[opened] >= 3) {
        if (p >= 13) return { call: `4${BID[opened]}`, rule: 'utgång', explanation: tx({ sv: `3+ stöd i partnerns rebjudna ${SYM[opened]} (6+ kort) och utgångsvärden → 4${SYM[opened]}.`, en: `3+ support for partner's rebid ${SYM[opened]} (6+ cards) and game values → 4${SYM[opened]}.` }) }
        if (p >= 11) return { call: `3${BID[opened]}`, rule: 'inbjudan', explanation: tx({ sv: `3+ stöd i partnerns rebjudna ${SYM[opened]} (6+ kort), 11–12 → 3${SYM[opened]} (inbjudan).`, en: `3+ support for partner's rebid ${SYM[opened]} (6+ cards), 11–12 → 3${SYM[opened]} (invitation).` }) }
      }
      if (openedMajor && yMaj && len[y] >= 5 && p >= 10 && p <= 12) {
        return { call: `2${BID[y]}`, rule: 'rebjuden färg (semi-forcing)', explanation: tx({ sv: `5+ ${SYM[y]} och 10+ hp → 2${SYM[y]} (semi-forcing: öppnaren passar bara med minimum och högst två ${SYM[y]}).`, en: `5+ ${SYM[y]} and 10+ HCP → 2${SYM[y]} (semi-forcing: opener passes only with a minimum and at most two ${SYM[y]}).` }) }
      }
      if (len[opened] >= 2 && p <= 10) return pass({ sv: `preferens ${SYM[opened]}`, en: `preference ${SYM[opened]}` })
      if (p <= 9) return pass({ sv: 'minimum', en: 'minimum' })
      return ntLadder()
    }
    case 'hopp i egen färg (inbjudan)':
      return p >= 8 ? { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Accepterar → 3NT.`, en: `Accepts → 3NT.` }) } : pass({ sv: 'minimum', en: 'minimum' })

    // Öppnaren visade en NY färg → fjärde färg krav blir aktuellt.
    case 'ny färg (1-läget)':
    case 'ny färg (2-läget)':
    case 'reverse': {
      const second = suitOfCall(rebid.call)
      if (second) return fourthSuit(hand, opened, y, second, rebid)
      return null
    }

    // Öppnarens hoppskift (1x–1y–3z, TP-steg E) är UTGÅNGSKRAV – svararen får
    // ALDRIG passa: placera kontraktet (fast arrival, öppnaren har visat styrkan).
    case 'hoppskift': {
      const second = suitOfCall(rebid.call)
      const fourth = second ? RANK.find((s) => s !== opened && s !== y && s !== second) : undefined
      if ((opened === 'hearts' || opened === 'spades') && len[opened] >= 3) {
        return { call: `4${BID[opened]}`, rule: 'utgång', explanation: tx({ sv: `3+ stöd → 4${SYM[opened]} (utgång mot hoppskiftet).`, en: `3+ support → 4${SYM[opened]} (game opposite the jump shift).` }) }
      }
      if (yMaj && len[y] >= 6) {
        return { call: `4${BID[y]}`, rule: 'utgång', explanation: tx({ sv: `6+ ${SYM[y]} → 4${SYM[y]}.`, en: `6+ ${SYM[y]} → 4${SYM[y]}.` }) }
      }
      if (fourth && hasStopper(hand, fourth)) {
        return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Stopp i ${SYM[fourth]} → 3NT.`, en: `Stopper in ${SYM[fourth]} → 3NT.` }) }
      }
      if (second && len[second] >= 4) {
        return { call: `5${BID[second]}`, rule: 'utgång', explanation: tx({ sv: `4+ stöd i ${SYM[second]} → 5${SYM[second]}.`, en: `4+ support in ${SYM[second]} → 5${SYM[second]}.` }) }
      }
      return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Utgångskrav utan bättre bud → 3NT (förenkling).`, en: `Game forcing with no better bid → 3NT (simplification).` }) }
    }

    default:
      return null // 'oklart' m.m.
  }
}

/** Svararens val när tre färger är bjudna: fit, egen färg, fjärde färg (krav) eller preferens. */
function fourthSuit(hand: Hand, x: Suit, y: Suit, second: Suit, rebid: ResponseResult): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const fourth = RANK.find((s) => s !== x && s !== y && s !== second)!

  // 1. Fit i öppnarens andra färg — GRADERAD efter stödpoäng (etapp 5 fix 1,
  // §6.6): under 10 = billigaste höjning, 10–12 = hopphöjning (inbjudan),
  // 13+ = utgång. Förr sa en 13-hand samma 2♠ som en 6-hand → öppnaren passade
  // på minimum och utgången försvann (frön 20260748/20261646).
  // Undantag (oförändrat): efter en REVERSE har öppnaren 17+ och den billigaste
  // höjningen är redan krav — då tas inget utrymme; och en MINORhöjning ligger
  // redan på 3-läget, så den graderas inte uppåt (utgång i minor kräver 11 stick;
  // med utgångsvärden går vägen via 3NT/fjärde färg nedan).
  if (len[second] >= 4) {
    const call = bidAbove(second, rebid.call)
    const secondIsMajor = second === 'hearts' || second === 'spades'
    // §5b beslut 3 (ägarbeslut 2026-09-05, fast arrival efter REVERSE i högfärg):
    // efter en reverse går paret nästan alltid till utgång, så höjningen delas —
    // billig höjning 3M = egna öppningsvärden (12+ stödpoäng), slamintresse,
    // utgångskrav (öppnaren öppnar 4-läget med kontrollbud); hopp till 4M = den
    // svagare handen, ingen slamambition. Ingen delkontrakts-escape behövs.
    // Lågfärgsreverse (1♣–1♥–2♦) höjs billigast som förut.
    if (secondIsMajor && rebid.rule === 'reverse') {
      const sp = pointsWithFloor(hand, second, 'support')
      if (sp.points >= 12) {
        return { call, rule: 'reverse: höjning (stark)', explanation: tx({ sv: `4+ stöd i ${SYM[second]} och egna öppningsvärden → ${pretty(call)} (utgångskrav, slamintresse — partnern cue:ar på 4-läget).`, en: `4+ support in ${SYM[second]} and opening values of my own → ${pretty(call)} (game forcing, slam interest — partner cuebids at the 4 level).` }) }
      }
      return { call: `4${BID[second]}`, rule: 'reverse: utgång', explanation: tx({ sv: `4+ stöd i ${SYM[second]} utan slamambition → 4${SYM[second]} (fast arrival efter reversen).`, en: `4+ support in ${SYM[second]} with no slam ambitions → 4${SYM[second]} (fast arrival after the reverse).` }) }
    }
    if (secondIsMajor && rebid.rule !== 'reverse') {
      const sp = pointsWithFloor(hand, second, 'support')
      const level = parseInt(call[0], 10)
      if (sp.points >= 13 && level < 4) {
        return {
          call: `4${BID[second]}`,
          rule: 'utgång',
          explanation: tx({ sv: `4+ stöd i ${SYM[second]} → 4${SYM[second]} (utgång).`, en: `4+ support in ${SYM[second]} → 4${SYM[second]} (game).` }),
        }
      }
      if (sp.points >= 10 && level + 1 < 4) {
        const jump = `${level + 1}${BID[second]}`
        return {
          call: jump,
          rule: 'hopphöjning (inbjudan)',
          explanation: tx({ sv: `4+ stöd i ${SYM[second]} → ${pretty(jump)} (inbjudan).`, en: `4+ support in ${SYM[second]} → ${pretty(jump)} (invitation).` }),
        }
      }
    }
    return { call, rule: 'höjning', explanation: tx({ sv: `4+ stöd i ${SYM[second]} → ${pretty(call)}.`, en: `4+ support in ${SYM[second]} → ${pretty(call)}.` }) }
  }
  // 2. Egen 6-korts färg — GRADERAD (systemfel #3 delfix 4a, ägarbeslut
  // 2026-08-07): ≤10 = billigaste rebud (minimum), 11–12 = hoppinvit, 13+
  // faller VIDARE till steg 3 så fjärde färg-kravet placerar utgången. Förr
  // sa en 16-poängare samma billiga 2♥ som en 6-poängare → öppnaren passade
  // och 30 hp dog i 2♥ (frö 20261323).
  if (len[y] >= 6) {
    const call = bidAbove(y, rebid.call)
    if (p <= 10) {
      return { call, rule: 'rebjuden färg', explanation: tx({ sv: `6+ ${SYM[y]} → ${pretty(call)}.`, en: `6+ ${SYM[y]} → ${pretty(call)}.` }) }
    }
    const level = parseInt(call[0], 10)
    if (p <= 12) {
      if (level + 1 <= 3) {
        const jump = `${level + 1}${BID[y]}`
        return { call: jump, rule: 'rebjuden färg (inbjudan)', explanation: tx({ sv: `6+ ${SYM[y]} → ${pretty(jump)} (hoppinvit).`, en: `6+ ${SYM[y]} → ${pretty(jump)} (jump invitation).` }) }
      }
      return { call, rule: 'rebjuden färg', explanation: tx({ sv: `6+ ${SYM[y]} → ${pretty(call)} (utrymmet medger inget hopp).`, en: `6+ ${SYM[y]} → ${pretty(call)} (no room to jump).` }) }
    }
    // 13+: utgångsstyrka — gå fjärde färg-vägen (steg 3) i stället för att
    // rebjuda billigt och riskera pass.
  }
  // 3. GF utan naturligt bud → 3NT med stopp, annars fjärde färg krav.
  if (p >= 12) {
    if (bal && hasStopper(hand, fourth)) return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Stopp i ${SYM[fourth]} → 3NT.`, en: `Stopper in ${SYM[fourth]} → 3NT.` }) }
    const call = bidAbove(fourth, rebid.call)
    return { call, rule: 'fjärde färg krav', explanation: tx({ sv: `Utgångskrav utan naturligt bud → ${pretty(call)} (fjärde färg, krav).`, en: `Game forcing with no natural bid → ${pretty(call)} (fourth suit forcing).` }) }
  }
  // 4. Inbjudan balanserad.
  if (bal && p >= 11) return { call: '2NT', rule: 'inbjudan', explanation: tx({ sv: `Balanserad inbjudan → 2NT.`, en: `Balanced invitation → 2NT.` }) }
  // 5. Preferens till öppnarens första färg, annars pass.
  // Visade öppnaren sin andra färg på 1-LÄGET (1♣–1♥–1♠) är första färgen inte
  // känd längre — 1♣ kan vara tre kort — så en svag hand med bara två kort där
  // bjuder 1NT (6–10, ingen fit) i stället för preferens på en möjlig 5-kortsfit
  // (ägarbeslut 2026-10-11). Efter 1♦–1♥–2♣ (5+/4+) står preferensen på två kort.
  if (rebid.rule === 'ny färg (1-läget)' && len[x] === 2 && p <= 10) {
    return { call: '1NT', rule: '1NT (6–10)', explanation: tx({ sv: `6–10 hp utan fit — öppnarens ${SYM[x]} kan vara tre kort, så ingen preferens på två → 1NT.`, en: `6–10 HCP without a fit — opener's ${SYM[x]} may be only three cards, so no preference with two → 1NT.` }) }
  }
  if (len[x] >= 2) {
    const call = bidAbove(x, rebid.call)
    return { call, rule: 'preferens', explanation: tx({ sv: `Preferens → ${pretty(call)}.`, en: `Preference → ${pretty(call)}.` }) }
  }
  // En reverse är krav 1 rond – får aldrig passas (TP-steg E gör reverser
  // vanligare, så hålet täpps): utan preferens → 2NT som kravsvar.
  if (rebid.rule === 'reverse') {
    return { call: '2NT', rule: 'krav-svar', explanation: tx({ sv: `Krav efter reverse, ingen preferens → 2NT.`, en: `Forcing reply after the reverse, no preference → 2NT.` }) }
  }
  return { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Inget bättre → pass.`, en: `Nothing better → Pass.` }) }
}

/**
 * Svararens fjärde steg efter 1NT–överföring–2M–ny färg (utgångskrav)–**3M**
 * (tre kort, trumfen satt): 4M, eller 4NT (essfråga) med slamvärden mot sangens
 * minimum (31+ ihop). null = öppnaren bjöd något annat.
 */
export function placeAfterTransferSupport(transfer: string, support: string, hand: Hand, svagare = 0): ResponseResult | null {
  const m: Suit = transfer === '2D' ? 'hearts' : 'spades'
  if (support !== `3${BID[m]}`) return null
  return hcp(hand) - svagare >= 16
    ? { call: '4NT', rule: '1430 RKC', explanation: tx({ sv: `Trumfen ${SYM[m]} är satt och slamvärden finns → 4NT (frågar nyckelkort).`, en: `${SYM[m]} agreed as trumps and slam values present → 4NT (asks for keycards).` }) }
    : { call: `4${BID[m]}`, rule: 'utgång', explanation: tx({ sv: `Partnern visade tre ${SYM[m]} → 4${SYM[m]} (5-3-fiten).`, en: `Partner showed three ${SYM[m]} → 4${SYM[m]} (the 5-3 fit).` }) }
}
