// Budmotorns fjärde del: öppnarens återbud efter ett 1-läges färgsvar (1x–1y),
// t.ex. 1♣–1♥, 1♦–1♠, 1♥–1♠. Härlett ur systemboken §5.2. Öppnaren beskriver
// styrka och form så att svararen kan placera kontraktet.
//
// Avgränsning: bara fallet då svararen visat en NY FÄRG på 1-läget. Återbud
// efter höjningar, NT-svar, 2/1 och transfers tas i ett senare steg – då stannar
// auktionen vid två bud tills vidare.

import type { Hand, Suit } from '../../types/bridge'
import { notrumpPoints, pointsWithFloor, startingPoints } from './evaluation'
import { hasRealControl, hcp, isBalanced, lengths, shape } from './hand'
import { hasStopper } from './overcalls'
import type { Major, ResponseResult } from './responses'
import { openerRebidAfter2C } from './responses-2c'
import { openerRebidAfterOgust, openerRebidAfterNewSuit, suitOfWeakTwo } from './responses-weak2'
import { openerRebidAfterPreemptNewSuit, preemptOf } from './responses-preempt'
import { openerRebidAfter2NTResponse } from './responses-2nt'
import { openerRebidAfterGambling3NT } from './gambling-3nt'
import { openerRebidAfterDrury } from './responses-drury'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades'] // stigande budrang
const rankOf = (s: Suit) => RANK.indexOf(s)
const SUIT_OF_CALL: Record<string, Suit> = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' }

/** Färgen i ett färgbud ("2D" → diamonds, "2NT"/"P" → null). */
function suitOfCall(call: string): Suit | null {
  const m = call.match(/^\d(C|D|H|S)$/)
  return m ? SUIT_OF_CALL[m[1]] : null
}

/** Snyggt bud med färgsymbol ("3D" → "3♦"). */
function pretty(call: string): string {
  const m = call.match(/^(\d)(C|D|H|S|NT)$/)
  if (!m) return call
  return m[2] === 'NT' ? `${m[1]}NT` : `${m[1]}${SYM[SUIT_OF_CALL[m[2]]]}`
}

/** Lägsta lagliga budet i färgen `s` ovanför ett bud i färgen `above`. */
function bidSuit(s: Suit, above: Suit): string {
  const level = rankOf(s) > rankOf(above) ? 2 : 3
  return `${level}${BID[s]}`
}

/** Längre minorn med minst `min` kort; lika → klöver (billigast). */
function betterMinor(len: Record<Suit, number>, min: number): Suit | null {
  const c = len.clubs >= min
  const d = len.diamonds >= min
  if (c && d) return len.diamonds > len.clubs ? 'diamonds' : 'clubs'
  if (c) return 'clubs'
  if (d) return 'diamonds'
  return null
}

/** Öppnarens återbud efter 1x–1y (svararen visade 4+ ny färg, 6+ hp). §5.2. */
export function openerRebidAfter1LevelResponse(hand: Hand, opened: Suit, responderSuit: Suit): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const rIsMajor = responderSuit === 'hearts' || responderSuit === 'spades'

  // 1. Stöd i svararens högfärg (4+) → höjning efter styrka.
  if (rIsMajor && len[responderSuit] >= 4) {
    if (p >= 19) return raise(responderSuit, 4, 'höjning till utgång', 'raise to game')
    if (p >= 16) return raise(responderSuit, 3, 'hopphöjning (inbjudan)', 'jump raise (invitational)')
    return raise(responderSuit, 2, 'enkel höjning', 'simple raise')
  }

  // 2. Visa en 4-korts högfärg billigt på 1-läget (1♣–1♦–1♥, 1♣–1♥–1♠ …).
  for (const s of ['hearts', 'spades'] as Suit[]) {
    if (s !== opened && s !== responderSuit && len[s] >= 4 && rankOf(s) > rankOf(responderSuit)) {
      return { call: `1${BID[s]}`, rule: 'ny färg (1-läget)', explanation: tx({ sv: `4+ ${SYM[s]} → 1${SYM[s]} (ny färg, krav 1 rond).`, en: `4+ ${SYM[s]} → 1${SYM[s]} (new suit, forcing one round).` }) }
    }
  }

  // 3. Reverse: 16+, en högre ny färg (4+) med längre första färg → 2 i den högre.
  // TP-steg E (ägarbeslut 2026-07-03): styrkan räknas i max(hp, startpoäng) –
  // form (längd/kvalitetsfärger) får LYFTA in i reverse-zonen, aldrig under hp.
  // Reverse-tröskeln: 17 startpoäng (felrapport #74). Formen får fortfarande LYFTA
  // in i zonen (TP-steg E), men en 13 hp 5-4-hand som bara når 16 är för svag för
  // ett reverse-krav — den rebjuder sin färg. De låsta revers-händerna (18–19
  // startpoäng) står orörda.
  const sp = pointsWithFloor(hand, null, 'starting')
  if (sp.points >= 17) {
    for (const z of RANK) {
      if (z !== opened && z !== responderSuit && rankOf(z) > rankOf(opened) && len[z] >= 4 && len[opened] > len[z]) {
        return { call: `2${BID[z]}`, rule: 'reverse', explanation: tx({ sv: `17+, längre ${SYM[opened]} + 4+ ${SYM[z]} → 2${SYM[z]} (reverse, krav).`, en: `17+, longer ${SYM[opened]} + 4+ ${SYM[z]} → 2${SYM[z]} (reverse, forcing).` }) }
      }
    }
  }

  // 4. Balanserad utan högfärg att visa: NT-stegen (15–17 hade öppnat 1NT).
  //    Ägarbeslut 2026-09-28 (läge 3): 6-3-2-2 med 18–19 "sträcker sig" till
  //    balanserad — 2NT visar styrkan, 3♦ hade bara sagt 16+ (♠KJ ♥Q8 ♦AKJ764 ♣K103).
  const sixThreeTwoTwo = shape(hand).join('') === '6322' && len[opened] === 6
  if (bal || (sixThreeTwoTwo && p >= 18 && p <= 19)) {
    if (p >= 18 && p <= 19) return { call: '2NT', rule: '2NT (18–19)', explanation: tx({ sv: `${bal ? 'Balanserad' : '6-3-2-2, räknas som balanserad'} (18–19 hp) → 2NT (inbjuder 3NT).`, en: `${bal ? 'Balanced' : '6-3-2-2, counts as balanced'} (18–19 HCP) → 2NT (invites 3NT).` }) }
    return { call: '1NT', rule: '1NT (12–14)', explanation: tx({ sv: `Balanserad (12–14 hp) → 1NT.`, en: `Balanced (12–14 HCP) → 1NT.` }) }
  }

  // 4b. Hoppskift i ny LÄGRE färg (§5.2): max(hp, startpoäng) ≥ 19 → utgångskrav.
  // TP-steg E: facket saknades helt – en 19-poängare utan fit rebjöd förut
  // "2♣ (minimum, ej krav)". Högre nya färger täcks av reversen (krav) ovan.
  if (sp.points >= 19) {
    let best: Suit | null = null
    for (const z of RANK) {
      if (z !== opened && z !== responderSuit && rankOf(z) < rankOf(opened) && len[z] >= 4) {
        if (best === null || len[z] > len[best]) best = z
      }
    }
    if (best) return { call: `3${BID[best]}`, rule: 'hoppskift', explanation: tx({ sv: `19+, 4+ ${SYM[best]} → 3${SYM[best]} (hoppskift, utgångskrav).`, en: `19+, 4+ ${SYM[best]} → 3${SYM[best]} (jump shift, game forcing).` }) }
  }

  // 5. Rebjuda egen 6-korts färg. ETAPP 7 hål 1 (missad lillslam): steget hade
  // TVÅ fel som båda fick öppnaren att kalla en stark hand för minimum.
  //  (a) TAKET SAKNADES: fönstret var `p >= 16 && p <= 18`, så en 19+-hand föll
  //      IGENOM det ned i minimibudet. Frö 20261020: 20 hp / 23 TP rebjöd
  //      "2♣ (minimum 12–15)" och svararen passade korrekt med 10 hp — 6NT
  //      fanns. Systerfunktionen `openerRebidAfterSemiForcing1NT` har haft
  //      19+-rungen hela tiden; det var ett glapp mellan två syskonstegar.
  //  (b) STEGET RÄKNADE RÅ HP: grannreglerna i samma funktion (reversen i
  //      steg 3, hoppskiftet i steg 4b) väger med `sp` = startpoäng golvade
  //      vid hp — bara suutrebidet räknade `hcp`. En 15 hp-hand med 18–19 TP
  //      (6-korts färg ger längdpoäng) kallade sig därför minimum: frön
  //      20261279, 20261661, 20261136. `pointsWithFloor` golvar vid hp, så den
  //      låsta regeln (TP får bara UPPGRADERA, aldrig nedgradera) hålls.
  // Högfärg på 19+ sätter utgången som hos syskonfunktionen; en minor stannar
  // på 3-läget — 5m är för högt att blåsa på en hand partnern inte hört om än.
  if (len[opened] >= 6) {
    const isMajor = opened === 'hearts' || opened === 'spades'
    if (sp.points >= 19 && isMajor) {
      return { call: `4${BID[opened]}`, rule: 'rebid: utgång', explanation: tx({ sv: `19+ med 6+ ${SYM[opened]} → 4${SYM[opened]} (till spel).`, en: `19+ with 6+ ${SYM[opened]} → 4${SYM[opened]} (to play).` }) }
    }
    if (sp.points >= 16) {
      const zon = sp.points >= 19 ? '19+, extra styrka' : '16–18'
      const zonEn = sp.points >= 19 ? '19+, extra strength' : '16–18'
      return { call: `3${BID[opened]}`, rule: 'hopp i egen färg (inbjudan)', explanation: tx({ sv: `6+ ${SYM[opened]} → 3${SYM[opened]} (${zon}, inbjudan).`, en: `6+ ${SYM[opened]} → 3${SYM[opened]} (${zonEn}, invitational).` }) }
    }
    return { call: `2${BID[opened]}`, rule: 'rebjuden färg', explanation: tx({ sv: `6+ ${SYM[opened]} → 2${SYM[opened]} (minimum 12–15).`, en: `6+ ${SYM[opened]} → 2${SYM[opened]} (minimum 12–15).` }) }
  }

  // 6. Ny lägre färg på 2-läget (naturlig, minimum, ej reverse): längst först.
  {
    let best: Suit | null = null
    for (const z of RANK) {
      if (z !== opened && z !== responderSuit && rankOf(z) < rankOf(opened) && len[z] >= 4) {
        if (best === null || len[z] > len[best]) best = z
      }
    }
    if (best) return { call: `2${BID[best]}`, rule: 'ny färg (2-läget)', explanation: tx({ sv: `Naturlig 4+ ${SYM[best]} → 2${SYM[best]} (minimum, ej krav).`, en: `Natural 4+ ${SYM[best]} → 2${SYM[best]} (minimum, non-forcing).` }) }
  }

  // 6b. Rebjud egen 5-korts färg hellre än en skev 1NT (systemfel #2, frö
  // 20260878): med singel/renons i SVARARENS färg ljuger 1NT om formen —
  // den egna 5-kortsfärgen är det ärliga minimibudet.
  if (len[opened] >= 5 && len[responderSuit] <= 1) {
    return { call: `2${BID[opened]}`, rule: 'rebjuden färg', explanation: tx({ sv: `5+ ${SYM[opened]} + korthet i ${SYM[responderSuit]} → 2${SYM[opened]} (minimum; 1NT vore skev).`, en: `5+ ${SYM[opened]} + shortness in ${SYM[responderSuit]} → 2${SYM[opened]} (minimum; 1NT would misdescribe the shape).` }) }
  }

  // 7. Reservfall: stöd i svararens minor, annars 1NT (flaggas som förenkling).
  if (!rIsMajor && len[responderSuit] >= 4) {
    const lvl = p >= 16 ? 3 : 2
    return { call: `${lvl}${BID[responderSuit]}`, rule: 'höjning av minor', explanation: tx({ sv: `4+ stöd → ${lvl}${SYM[responderSuit]} (höjning).`, en: `4+ support → ${lvl}${SYM[responderSuit]} (raise).` }) }
  }
  return { call: '1NT', rule: 'oklart', explanation: tx({ sv: `Motorn hittar inget tydligt återbud (förenkling).`, en: `The engine finds no clear rebid (simplification).` }), uncertain: true }
}

/** `ruleEn` = regelnamnet på engelska, för förklaringstexten (regeln själv är en nyckel). */
function raise(suit: Suit, level: number, rule: string, ruleEn: string): ResponseResult {
  return { call: `${level}${BID[suit]}`, rule, explanation: tx({ sv: `4+ stöd → ${level}${SYM[suit]} (${rule}).`, en: `4+ support → ${level}${SYM[suit]} (${ruleEn}).` }) }
}

// === Punkt 1: återbud efter semi-forcing 1NT (1♥/1♠–1NT), §5.1 ==============

export function openerRebidAfterSemiForcing1NT(hand: Hand, M: Major): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const lenM = len[M]
  const mBid = BID[M]
  const mSym = SYM[M]

  // 6+ enfärgshand efter styrka.
  if (lenM >= 6) {
    if (p >= 19) return { call: `4${mBid}`, rule: 'rebid: utgång', explanation: tx({ sv: `19+ med 6+ ${SYM[M]} → 4${mSym} (till spel).`, en: `19+ with 6+ ${SYM[M]} → 4${mSym} (to play).` }) }
    if (p >= 16) return { call: `3${mBid}`, rule: 'rebid: hopp (inbjudan)', explanation: tx({ sv: `6+ ${SYM[M]} → 3${mSym} (16–18, inbjudan).`, en: `6+ ${SYM[M]} → 3${mSym} (16–18, invitational).` }) }
    return { call: `2${mBid}`, rule: 'rebid: egen färg', explanation: tx({ sv: `6+ ${SYM[M]} → 2${mSym} (minimum 12–15).`, en: `6+ ${SYM[M]} → 2${mSym} (minimum 12–15).` }) }
  }
  // 18–19 balanserad.
  if (bal && p >= 18 && p <= 19) return { call: '2NT', rule: 'rebid: 2NT (18–19)', explanation: tx({ sv: `Balanserad (18–19 hp) → 2NT (inbjuder 3NT).`, en: `Balanced (18–19 HCP) → 2NT (invites 3NT).` }) }
  // Stark 5-4 (16+): reverse eller hoppskift. TP-steg E (ägarbeslut 2026-07-03):
  // styrkan räknas i max(hp, startpoäng) – form lyfter, aldrig under hp.
  const sp = pointsWithFloor(hand, null, 'starting')
  if (sp.points >= 16 && lenM >= 5) {
    if (M === 'hearts' && len.spades >= 4) return { call: '2S', rule: 'rebid: reverse', explanation: tx({ sv: `16+, 5-4 (♥-♠) → 2♠ (reverse, krav).`, en: `16+, 5-4 (♥-♠) → 2♠ (reverse, forcing).` }) }
    const m4 = betterMinor(len, 4)
    if (m4) return { call: `3${BID[m4]}`, rule: 'rebid: hoppskift', explanation: tx({ sv: `16+, 5-4 → 3${SYM[m4]} (hoppskift, krav).`, en: `16+, 5-4 → 3${SYM[m4]} (jump shift, forcing).` }) }
    if (M === 'spades' && len.hearts >= 4) return { call: '3H', rule: 'rebid: hoppskift', explanation: tx({ sv: `16+, 5-4 (♠-♥) → 3♥ (hoppskift, krav).`, en: `16+, 5-4 (♠-♥) → 3♥ (jump shift, forcing).` }) }
  }
  // Minimum balanserad → pass (1NT är semi-forcing).
  if (bal) return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Balanserad minimum → pass (1NT är semi-forcing).`, en: `Balanced minimum → Pass (1NT is semi-forcing).` }) }
  // Minimum 12–15 obalanserad: naturlig ny färg.
  if (M === 'spades' && len.hearts >= 4) return { call: '2H', rule: 'rebid: ny färg', explanation: tx({ sv: `Minimum 5-4 (♠-♥) → 2♥ (naturlig, ej krav).`, en: `Minimum 5-4 (♠-♥) → 2♥ (natural, non-forcing).` }) }
  const m = betterMinor(len, 4) ?? betterMinor(len, 3)
  if (m) return { call: `2${BID[m]}`, rule: 'rebid: ny färg', explanation: tx({ sv: `Minimum → 2${SYM[m]} (naturlig ny färg, 3+).`, en: `Minimum → 2${SYM[m]} (natural new suit, 3+).` }) }
  return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum → pass (1NT är semi-forcing).`, en: `Minimum → Pass (1NT is semi-forcing).` }) }
}

// === Punkt 2: återbud efter enkel höjning (1♥–2♥/1♠–2♠), Bergen game try =====

export function openerRebidAfterSimpleRaise(hand: Hand, M: Major): ResponseResult {
  // TP-steg C: öppnaren har en känd högfärgsfit → räkna BERGENPOÄNG (extra trumf,
  // sidofärger, korthet), men aldrig under hp ("nedgradera aldrig"). Form lyfter
  // alltså mot game try / utgång, men en platt minimihand stannar på hp-golvet.
  const { points: bp } = pointsWithFloor(hand, M, 'bergen')
  const mBid = BID[M]
  const mSym = SYM[M]
  if (bp >= 18) return { call: `4${mBid}`, rule: 'rebid: utgång', explanation: tx({ sv: `Utgångsvärden med fiten → 4${mSym} (utgång).`, en: `Game values with the fit → 4${mSym} (game).` }) }
  if (bp >= 15) return { call: '2NT', rule: 'Bergen game try', explanation: tx({ sv: `Utgångsförsök → 2NT (game try, krav).`, en: `Game try → 2NT (game try, forcing).` }) }
  return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum mittemot enkel höjning → pass (delkontrakt).`, en: `Minimum opposite a simple raise → Pass (partscore).` }) }
}

// === Punkt 3: återbud efter ett 2-över-1 GF-svar, §5.3 ======================

export function openerRebidAfter2over1(hand: Hand, opened: Suit, responder: Suit | null): ResponseResult {
  const len = lengths(hand)
  const bal = isBalanced(hand)
  // Kravet syns i texten (felrapport #58): partnerns 2-över-1 är utgångskrav.
  const mk = (call: string, rule: string, why: { sv: string; en: string }): ResponseResult => ({ call, rule, explanation: tx({
    sv: `${why.sv} → ${pretty(call)} (partnerns 2-över-1 är utgångskrav).`,
    en: `${why.en} → ${pretty(call)} (partner's 2-over-1 is game forcing).`,
  }) })

  if (responder) {
    // Stöd i svararens färg.
    if (len[responder] >= 4) return mk(bidSuit(responder, responder), 'rebid: stöd (GF)', { sv: `4+ stöd, sätter trumf`, en: `4+ support, sets trumps` })
    // Visa en ny 4-korts högfärg (billigast).
    for (const maj of ['hearts', 'spades'] as Suit[]) {
      if (maj !== opened && maj !== responder && len[maj] >= 4) return mk(bidSuit(maj, responder), 'rebid: ny färg (GF)', { sv: `naturlig 4+ ${SYM[maj]}`, en: `natural 4+ ${SYM[maj]}` })
    }
    // Rebjuda egen 6-korts färg.
    if (len[opened] >= 6) return mk(bidSuit(opened, responder), 'rebid: egen färg (GF)', { sv: `6+ ${SYM[opened]}`, en: `6+ ${SYM[opened]}` })
    // Balanserad utan extra form.
    if (bal) return mk('2NT', 'rebid: 2NT (GF)', { sv: 'balanserad utan extra form', en: 'balanced without extra shape' })
    // Ny 4-korts minor.
    for (const min of ['clubs', 'diamonds'] as Suit[]) {
      if (min !== opened && min !== responder && len[min] >= 4) return mk(bidSuit(min, responder), 'rebid: ny färg (GF)', { sv: `naturlig 4+ ${SYM[min]}`, en: `natural 4+ ${SYM[min]}` })
    }
    if (len[opened] >= 5) return mk(bidSuit(opened, responder), 'rebid: egen färg (GF)', { sv: `5+ ${SYM[opened]}`, en: `5+ ${SYM[opened]}` })
  }
  return { call: '3NT', rule: 'rebid: 3NT (GF)', explanation: tx({ sv: `Inget tydligt återbud → 3NT.`, en: `No clear rebid → 3NT.` }), uncertain: true }
}

/**
 * Öppnarens svar på svararens FÖRSENADE stöd i öppnarens lågfärg i en 2/1-
 * auktion (1m–2m'–2NT–3m, ägarbeslut 2026-09-03 / felrapport #58). Trumfen är
 * satt och auktionen är utgångskrav; svararen (kaptenen) har slamintresse och
 * räknar sedan mot 2NT:s visade 12. Öppnaren beskriver bara: alla sidofärger
 * täckta → 3NT som sangförslag (kaptenen får passa eller cue:a ovanför), annars
 * 4m (inget att tillägga, kravet står — cue-ronden ligger över 3NT, §6.2).
 */
/** `tag` namnger läget i regeln: '2/1' (försenat stöd) eller 'NMF' (partnerns 3m efter New Minor Forcing, §5b beslut 1). */
export function openerAfterDelayedMinorSupport(hand: Hand, m: Suit, tag: '2/1' | 'NMF' = '2/1'): ResponseResult {
  const side = RANK.filter((s) => s !== m)
  if (side.every((s) => hasStopper(hand, s))) {
    return { call: '3NT', rule: `${tag}: sangförslag`, explanation: tx({ sv: `Alla sidofärger täckta → 3NT (sangförslag; ${SYM[m]} är trumf om partnern går vidare).`, en: `All side suits stopped → 3NT (notrump suggestion; ${SYM[m]} is trump if partner bids on).` }) }
  }
  return { call: `4${BID[m]}`, rule: `${tag}: höjning (GF)`, explanation: tx({ sv: `3NT otäckt → 4${SYM[m]} (trumfen bekräftad, utgångskravet står).`, en: `3NT unstopped → 4${SYM[m]} (trump confirmed, the game force stands).` }) }
}

// === Punkt 4: återbud efter Bergen-höjningar, §4.1 ==========================

export function openerRebidAfterBergen(hand: Hand, M: Major, rule: string): ResponseResult {
  // TP-steg C: känd 4-korts-fit → räkna Bergenpoäng (aldrig under hp). En formstark
  // minimihand (t.ex. 11 hp + singel + 5 trumf = 15 Bergenp.) accepterar nu utgång
  // mittemot en limithöjning, där rå hp förut stannade lågt. Ägarens beslut.
  const { points: bp } = pointsWithFloor(hand, M, 'bergen')
  const mBid = BID[M]
  const mSym = SYM[M]
  const game: ResponseResult = { call: `4${mBid}`, rule: 'rebid: utgång', explanation: tx({ sv: `Utgångsvärden → 4${mSym} (utgång).`, en: `Game values → 4${mSym} (game).` }) }
  const stay: ResponseResult = { call: `3${mBid}`, rule: 'rebid: stanna', explanation: tx({ sv: `Minimum → 3${mSym} (stannar lågt).`, en: `Minimum → 3${mSym} (stays low).` }) }
  if (rule === 'Bergen konstruktiv') return bp >= 15 ? game : stay // svararen 7–10
  if (rule === 'Bergen limit') return bp >= 13 ? game : stay // svararen 10–12
  // Bergen spärr (svararen 0–6).
  return bp >= 18 ? game : { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum mittemot spärrhöjning → pass.`, en: `Minimum opposite a preemptive raise → Pass.` }) }
}

// === Punkt 5: återbud efter tvetydig splinter, §4.1 =========================

export function openerRebidAfterSplinter(hand: Hand, M: Major): ResponseResult {
  // TP-steg C: splinter är redan GF, så frågan är slam. Räkna Bergenpoäng (aldrig
  // under hp) – en formstark öppnare visar slamintresse även med hp en gnutta kort.
  const { points: bp } = pointsWithFloor(hand, M, 'bergen')
  if (bp >= 15) {
    const relay = M === 'hearts' ? '3NT' : '3S' // relä som frågar efter den korta färgen
    return { call: relay, rule: 'splinter-relä', explanation: tx({ sv: `Slamintresse → ${pretty(relay)} (relä, frågar efter kort färg).`, en: `Slam interest → ${pretty(relay)} (relay, asks for the short suit).` }) }
  }
  return { call: `4${BID[M]}`, rule: 'rebid: signoff', explanation: tx({ sv: `Olämplig för slam → 4${SYM[M]} (signoff).`, en: `Unsuitable for slam → 4${SYM[M]} (sign-off).` }) }
}

// === Punkt 6: återbud efter Jacoby 2NT, §4.1 ================================

export function openerRebidAfterJacoby2NT(hand: Hand, M: Major): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const mBid = BID[M]
  const mSym = SYM[M]
  // 1. 5-korts sidofärg (lägre i rang än trumf) → 4 i färgen.
  for (const s of RANK) {
    if (s !== M && rankOf(s) < rankOf(M) && len[s] >= 5) {
      return { call: `4${BID[s]}`, rule: 'Jacoby: sidofärg', explanation: tx({ sv: `5+ ${SYM[s]} → 4${SYM[s]} (sidofärg).`, en: `5+ ${SYM[s]} → 4${SYM[s]} (side suit).` }) }
    }
  }
  // 2. Kort färg (singleton/renons) → 3 i färgen.
  for (const s of RANK) {
    if (s !== M && len[s] <= 1) {
      return { call: `3${BID[s]}`, rule: 'Jacoby: kortfärg', explanation: tx({ sv: `Korthet i ${SYM[s]} → 3${SYM[s]} (singleton/renons).`, en: `Shortness in ${SYM[s]} → 3${SYM[s]} (singleton/void).` }) }
    }
  }
  // 3. 16+ slamintresse → 3 i trumf.
  if (p >= 16) return { call: `3${mBid}`, rule: 'Jacoby: slamintresse', explanation: tx({ sv: `16+ – slamintresse → 3${mSym} (frågar vidare).`, en: `16+ – slam interest → 3${mSym} (asks further).` }) }
  // 4. 14–15 balanserad → 3NT.
  if (bal && p >= 14) return { call: '3NT', rule: 'Jacoby: 3NT', explanation: tx({ sv: `Balanserad (14–15) → 3NT.`, en: `Balanced (14–15) → 3NT.` }) }
  // 5. Minimum → 4 i trumf (signoff).
  return { call: `4${mBid}`, rule: 'Jacoby: minimum', explanation: tx({ sv: `Minimum balanserad → 4${mSym} (signoff).`, en: `Minimum balanced → 4${mSym} (sign-off).` }) }
}

// === Jordan 2NT: öppnarens fortsättning, §7.3 ===============================
// 1M–(X)–2NT är limithöjning eller bättre (10+, 4+ stöd) — öppnaren passar
// ALDRIG (systemfel #4, frö 20260739: pass med 9-korts fit och 28 hp ihop).
// Ägarbeslut 2026-08-07: bara 3M/4M (inget ny färg-utgångsförsök), tröskeln i
// STÖDPOÄNG mot den kända fiten: ≤14 → 3M (avslut), 15+ → 4M.

export function openerRebidAfterJordan2NT(hand: Hand, M: Major): ResponseResult {
  const { points: sp } = pointsWithFloor(hand, M, 'support')
  const mBid = BID[M]
  const mSym = SYM[M]
  if (sp >= 15) {
    return { call: `4${mBid}`, rule: 'Jordan: utgång', explanation: tx({ sv: `Utgångsvärden mot limithöjningen (Jordan) → 4${mSym}.`, en: `Game values opposite the limit raise (Jordan) → 4${mSym}.` }) }
  }
  return { call: `3${mBid}`, rule: 'Jordan: minimum', explanation: tx({ sv: `Minimum → 3${mSym} (avslut; partnern går vidare med 13+).`, en: `Minimum → 3${mSym} (sign-off; partner bids on with 13+).` }) }
}

// === Systemfel #3 delfix 4b: öppnarens svar på 3M-inviten efter egen enkel
// höjning (1m–1M–2M–3M), §5.2. Öppnarens tredje bud saknades helt i
// färgauktioner → 15 hp + 4 trumf passade inviten (frö 20260982). Ägarbeslut
// 2026-08-07: 14+ stödpoäng mot fiten accepterar, annars pass.

export function openerThirdBidAfterOwnRaise(hand: Hand, M: Major): ResponseResult {
  const { points: sp } = pointsWithFloor(hand, M, 'support')
  if (sp >= 14) {
    return { call: `4${BID[M]}`, rule: 'inbjudan antagen', explanation: tx({ sv: `Med fjärde trumfen → 4${SYM[M]} (accepterar inviten).`, en: `With the fourth trump → 4${SYM[M]} (accepts the invitation).` }) }
  }
  return { call: 'P', rule: 'inbjudan avböjd', explanation: tx({ sv: `Minimum, inviten avböjs → pass.`, en: `Minimum, invitation declined → Pass.` }) }
}

// === Systemfel #3 delfix 4c: öppnarens fortsättning efter egen reverse när
// partnern PREFERERAR tillbaka (t.ex. 1♣–1♥–2♦–3♣), §5.2. Reversen (17+) är
// rondkrav men inte GF: 17-minimum får passa preferensen, 18+ driver till
// utgång — 3NT bara med håll i den objudna färgen OCH 2+ kort i partnerns
// färg, annars utgång i den prefererade fiten (frö 20261111: singel hjärter →
// 5♣, inte 3NT). Ägarbeslut 2026-08-07.

export function openerThirdBidAfterReverse(
  hand: Hand,
  first: Suit,
  responderSuit: Suit,
  reverseSuit: Suit,
  preferenceCall: string,
): ResponseResult {
  const p = hcp(hand)
  if (p <= 17) {
    return { call: 'P', rule: 'reverse: minimum', explanation: tx({ sv: `Reversens minimum → pass (preferensen står).`, en: `Minimum for the reverse → Pass (the preference stands).` }) }
  }
  const len = lengths(hand)
  const fourth = RANK.find((s) => s !== first && s !== responderSuit && s !== reverseSuit)!
  const prefLevel = parseInt(preferenceCall[0], 10)
  if (hasStopper(hand, fourth) && len[responderSuit] >= 2 && prefLevel <= 3) {
    return { call: '3NT', rule: 'reverse: 3NT', explanation: tx({ sv: `Håll i ${SYM[fourth]} → 3NT (utgång; reversen + extra).`, en: `Stopper in ${SYM[fourth]} → 3NT (game; reverse + extras).` }) }
  }
  const gameLevel = first === 'hearts' || first === 'spades' ? 4 : 5
  if (gameLevel > prefLevel) {
    const call = `${gameLevel}${BID[first]}`
    return { call, rule: 'reverse: utgång i fiten', explanation: tx({ sv: `För starkt för att passa preferensen → ${pretty(call)} (utgång).`, en: `Too strong to pass the preference → ${pretty(call)} (game).` }) }
  }
  return { call: 'P', rule: 'reverse: minimum', explanation: tx({ sv: `Ingen väg över preferensen → pass.`, en: `No way past the preference → Pass.` }) }
}

// === Punkt 7: återbud efter inverterade minorhöjningar, §4.2 ================

export function openerRebidAfterInvertedMinor(hand: Hand, m: Suit, strong: boolean): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const mSym = SYM[m]

  if (!strong) {
    // Svag spärrhöjning (0–6): pass om inte riktigt stark.
    if (p >= 18) return { call: '3NT', rule: 'rebid: 3NT', explanation: tx({ sv: `18+ hp – stark → 3NT (till spel).`, en: `18+ HCP – strong → 3NT (to play).` }) }
    return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum mittemot svag höjning → pass.`, en: `Minimum opposite a weak raise → Pass.` }) }
  }

  // Stark inverterad höjning (10+, krav) – paret söker 3NT. B13 (2026-08-07):
  // graderade återbud. "Stopp" är motorns ÄKTA honnörsstopp (A/Kx/Qxx/J10xx),
  // inte 4+ korts längd som förr, och 3m är STRIKT minimum 12–14 — en hand med
  // 15+ bjuder alltid krav så utgången aldrig passas bort (källa: bridgebum,
  // inverted minors; öppnarens nya färger är krav).
  if (bal && p >= 18) return { call: '3NT', rule: 'inverterad: 3NT', explanation: tx({ sv: `Balanserad (18–19) → 3NT.`, en: `Balanced (18–19) → 3NT.` }) }
  // 2NT LOVAR stopp i alla objudna färger — annars ljuger den om sangduglighet
  // (provspels-fynd frö 20260955: ♠J5 ♥A87 ♦762 ♣AQJ54 bjöd 2NT utan ruterstopp
  // → 3NT bet fast 5♣ var kall). Saknas en stoppar öppnaren i stället en färg
  // där hen HAR stopp (stopp-visning nedan), så paret ser var det läcker.
  const unbidStopped = RANK.every((s) => s === m || hasStopper(hand, s))
  if (bal && unbidStopped) return { call: '2NT', rule: 'inverterad: 2NT', explanation: tx({ sv: `Balanserad (12–14), stopp i alla objudna färger → 2NT (ej krav).`, en: `Balanced (12–14), stoppers in all unbid suits → 2NT (non-forcing).` }) }
  // Visa äkta stopp i en ny färg (billigast) – letar 3NT, krav.
  for (const s of RANK) {
    if (s !== m && rankOf(s) > rankOf(m) && hasStopper(hand, s)) return { call: `2${BID[s]}`, rule: 'inverterad: stopp-visning', explanation: tx({ sv: `Stopp i ${SYM[s]} → 2${SYM[s]} (letar 3NT, krav).`, en: `Stopper in ${SYM[s]} → 2${SYM[s]} (looking for 3NT, forcing).` }) }
  }
  for (const s of RANK) {
    if (s !== m && rankOf(s) < rankOf(m) && hasStopper(hand, s)) return { call: `3${BID[s]}`, rule: 'inverterad: stopp-visning', explanation: tx({ sv: `Stopp i ${SYM[s]} → 3${SYM[s]} (letar 3NT, krav).`, en: `Stopper in ${SYM[s]} → 3${SYM[s]} (looking for 3NT, forcing).` }) }
  }
  if (p <= 14) return { call: `3${BID[m]}`, rule: 'inverterad: minimum', explanation: tx({ sv: `Minimum (12–14) utan stopp → 3${mSym} (ej krav).`, en: `Minimum (12–14) without stoppers → 3${mSym} (non-forcing).` }) }
  // 15+ utan äkta sidostopp (sällsynt): tiger ALDRIG i 3m — bästa sidofärgen
  // (längd, sedan honnörsstyrka) bjuds som en VANLIG stopp-visning ("fantom-
  // stoppen", standardpraxis: ny färg är krav och kan undantagsvis sakna äkta
  // stopp). SAMMA bud och SAMMA regel som med stopp — partnern kan inte skilja
  // dem åt och ska inte kunna (ärliga portar); styrkan visas i NÄSTA bud
  // (öppnaren driver förbi svararens broms med 15+).
  let best: Suit | null = null
  for (const s of RANK) {
    if (s === m) continue
    if (best === null || len[s] > len[best] || (len[s] === len[best] && suitHcp(hand, s) > suitHcp(hand, best))) best = s
  }
  const call = bidSuit(best!, m)
  return { call, rule: 'inverterad: stopp-visning', explanation: tx({ sv: `Ingen äkta stopp att visa → ${pretty(call)} (bästa sidofärgen, letar 3NT, krav).`, en: `No genuine stopper to show → ${pretty(call)} (best side suit, looking for 3NT, forcing).` }) }
}

/** Honnörspoängen i EN färg (för valet av "stark sidofärg"-budet). */
function suitHcp(hand: Hand, suit: Suit): number {
  const pts: Record<string, number> = { A: 4, K: 3, Q: 2, J: 1 }
  return hand.filter((c) => c.suit === suit).reduce((sum, c) => sum + (pts[c.rank] ?? 0), 0)
}

/**
 * Öppnarens TREDJE bud efter svararens broms (1m–2m–ny färg–3m = "bara
 * minimum, 10–12"). B13: med 12–14 passar öppnaren (22–26 ihop, delkontraktet
 * står); med 15+ finns utgångsvärden (25+) och öppnaren driver — 3NT när egna
 * handen täcker alla tre sidofärgerna, annars en ANDRA stopp-visning under 3NT
 * om en finns, annars lågfärgsutgången 5m (3NT osäker utan täckning).
 */
export function openerThirdBidAfterInvertedBrake(hand: Hand, m: Suit, shownSuit: Suit | null): ResponseResult {
  const p = hcp(hand)
  const side = RANK.filter((s) => s !== m)
  // Uppgradera för ÄKTA korthet i en känd 9-korts minorfit (felrapport #68):
  // en singel/renons i en sidofärg är ruffvärde som gör en 14:a värd ett driv.
  // Dubbelton räknas INTE (en platt 3-2-3-5 passar fortfarande), och trumflängd
  // räknas inte (den är redan förväntad) — bara singel (+2) / renons (+4).
  const len = lengths(hand)
  const shortnessLyft = side.reduce((sum, s) => sum + (len[s] === 0 ? 4 : len[s] === 1 ? 2 : 0), 0)
  const effektiv = p + shortnessLyft
  if (effektiv <= 14) {
    return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum (12–14) mot svararens broms → pass, delkontraktet står.`, en: `Minimum (12–14) opposite responder's brake → Pass, the partscore stands.` }) }
  }
  if (side.every((s) => hasStopper(hand, s))) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Alla sidofärger täckta → 3NT (utgång trots bromsen).`, en: `All side suits stopped → 3NT (game despite the brake).` }) }
  }
  // Andra stopp-visningen måste ligga ÖVER 3m och UNDER 3NT: bara färger med
  // högre rang än trumffärgen ryms (3♥/3♠ …); redan visad färg re-visas inte.
  for (const s of RANK) {
    if (s !== m && s !== shownSuit && rankOf(s) > rankOf(m) && hasStopper(hand, s)) {
      return { call: `3${BID[s]}`, rule: 'inverterad: stopp-visning', explanation: tx({ sv: `Stopp även i ${SYM[s]} → 3${SYM[s]} (driver mot 3NT, krav).`, en: `Stopper in ${SYM[s]} too → 3${SYM[s]} (driving toward 3NT, forcing).` }) }
    }
  }
  return { call: `5${BID[m]}`, rule: 'höjning till utgång', explanation: tx({ sv: `Utgångsvärden men 3NT otäckt → 5${SYM[m]} (lågfärgsutgång).`, en: `Game values but 3NT unstopped → 5${SYM[m]} (minor-suit game).` }) }
}

// === Passad hands ENKLA minorhöjning (§4.2 "Passad hand"; motorbytet §5b
// beslut 5, 2026-09-07): pass–…–1m–2m = 6–11, 4+ stöd, ej krav. Inverterat
// är AV för passad hand — öppnaren avgör om budgivningen går vidare. =========

/**
 * Öppnarens återbud efter passad hands enkla höjning (1m–2m, 6–11 ej krav):
 *   12–14 → pass (delkontraktet står; 25 nås inte utan max mot max),
 *   15–17 balanserad → 2NT (inbjudan, ej krav; svararen går vidare med 9+),
 *   18+ med håll i alla tre sidofärgerna → 3NT,
 *   15+ annars → billigaste äkta stopp i ny färg (krav 1 rond, letar 3NT) —
 *   samma stopp-språk som den inverterade höjningen men mot 6–11 i stället
 *   för 10+; saknas äkta stopp bjuds bästa sidofärgen ("fantomstoppen").
 */
export function openerRebidAfterPassedMinorRaise(hand: Hand, m: Suit): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const side = RANK.filter((s) => s !== m)
  // Gränsen 15 mäts i STARTPOÄNG golvade vid hp (som sanginbjudan i §4.2): en
  // bra 14:a (tior, 5-kortsfärg) får bjuda vidare mot partnerns möjliga 11,
  // en platt 14:a passar. Aldrig nedgradering.
  const sp = Math.max(p, startingPoints(hand).startingPoints)
  if (sp < 15) return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `12–14 mittemot partnerns enkla höjning (6–11, passad hand) → pass (delkontraktet står).`, en: `12–14 opposite partner's simple raise (6–11, passed hand) → Pass (the partscore stands).` }) }
  if (p >= 18 && side.every((s) => hasStopper(hand, s))) return { call: '3NT', rule: 'passad höjning: 3NT', explanation: tx({ sv: `18+ med håll i alla sidofärger mittemot höjningen (6–11) → 3NT (till spel).`, en: `18+ with all side suits stopped opposite the raise (6–11) → 3NT (to play).` }) }
  if (bal) return { call: '2NT', rule: 'passad höjning: 2NT', explanation: tx({ sv: `Balanserad 15–17 mittemot höjningen (6–11) → 2NT (inbjudan; partnern går vidare med 9+).`, en: `Balanced 15–17 opposite the raise (6–11) → 2NT (invitation; partner bids on with 9+).` }) }
  for (const s of RANK) {
    if (s !== m && rankOf(s) > rankOf(m) && hasStopper(hand, s)) return { call: `2${BID[s]}`, rule: 'passad höjning: stopp-visning', explanation: tx({ sv: `15+ med stopp i ${SYM[s]} → 2${SYM[s]} (letar 3NT mot höjningen, krav 1 rond).`, en: `15+ with a stopper in ${SYM[s]} → 2${SYM[s]} (looking for 3NT opposite the raise, forcing one round).` }) }
  }
  for (const s of RANK) {
    if (s !== m && rankOf(s) < rankOf(m) && hasStopper(hand, s)) return { call: `3${BID[s]}`, rule: 'passad höjning: stopp-visning', explanation: tx({ sv: `15+ med stopp i ${SYM[s]} → 3${SYM[s]} (letar 3NT mot höjningen, krav 1 rond).`, en: `15+ with a stopper in ${SYM[s]} → 3${SYM[s]} (looking for 3NT opposite the raise, forcing one round).` }) }
  }
  let best: Suit | null = null
  for (const s of side) {
    if (best === null || len[s] > len[best] || (len[s] === len[best] && suitHcp(hand, s) > suitHcp(hand, best))) best = s
  }
  const call = bidSuit(best!, m)
  return { call, rule: 'passad höjning: stopp-visning', explanation: tx({ sv: `15+ utan äkta stopp att visa → ${pretty(call)} (bästa sidofärgen, letar 3NT, krav 1 rond).`, en: `15+ without a genuine stopper to show → ${pretty(call)} (best side suit, looking for 3NT, forcing one round).` }) }
}

/**
 * Öppnarens TREDJE bud efter passad hands broms (1m–2m–ny färg–3m): med
 * 15–17 passar öppnaren (bromsen = under 10, eller utan håll — utgång är
 * inte säkrad); med 18+ driver hon: 3NT när egna handen täcker alla tre
 * sidofärgerna, annars en ANDRA stopp-visning under 3NT om en ryms, annars
 * lågfärgsutgången 5m. Samma trappa som den inverterade bromsen, tre poäng
 * högre (höjningen lovar 6, inte 10).
 */
export function openerThirdBidAfterPassedBrake(hand: Hand, m: Suit, shownSuit: Suit | null): ResponseResult {
  const p = hcp(hand)
  const side = RANK.filter((s) => s !== m)
  if (p <= 17) return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `15–17 mot partnerns broms (passad hand) → pass, delkontraktet står.`, en: `15–17 opposite partner's brake (passed hand) → Pass, the partscore stands.` }) }
  if (side.every((s) => hasStopper(hand, s))) return { call: '3NT', rule: 'passad höjning: 3NT', explanation: tx({ sv: `18+ och alla sidofärger täckta → 3NT (utgång trots bromsen).`, en: `18+ and all side suits stopped → 3NT (game despite the brake).` }) }
  for (const s of RANK) {
    if (s !== m && s !== shownSuit && rankOf(s) > rankOf(m) && hasStopper(hand, s)) {
      return { call: `3${BID[s]}`, rule: 'passad höjning: stopp-visning', explanation: tx({ sv: `18+ med stopp även i ${SYM[s]} → 3${SYM[s]} (driver mot 3NT, krav).`, en: `18+ with a stopper in ${SYM[s]} too → 3${SYM[s]} (driving toward 3NT, forcing).` }) }
    }
  }
  return { call: `5${BID[m]}`, rule: 'höjning till utgång', explanation: tx({ sv: `18+ men 3NT otäckt → 5${SYM[m]} (lågfärgsutgång).`, en: `18+ but 3NT unstopped → 5${SYM[m]} (minor-suit game).` }) }
}

// === Punkt 8: återbud efter begränsade/avslutande svar ======================

export function openerRebidAfterLimitedResponse(hand: Hand, response: ResponseResult, opened: Suit): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)
  const pass: ResponseResult = { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Inget mer att visa → pass.`, en: `Nothing more to show → Pass.` }) }

  switch (response.rule) {
    case '3NT till spel':
    case 'spärr till utgång':
      return pass
    case '2NT inbjudan': { // minoröppning, svararen 11–12 inbjuder
      // TP-steg C-3: acceptera sanginbjudan på STARTPOÄNG (5-korts färg, bra
      // ess/tior, längd lyfter en NT-hand som spelar bättre än sina råa HP),
      // golvat vid HP så en hand aldrig nedgraderas. Ingen kortfärg i NT.
      const ntp = Math.max(p, startingPoints(hand).startingPoints)
      return ntp >= 14 ? { call: '3NT', rule: 'accepterar inbjudan', explanation: tx({ sv: `Accepterar inbjudan → 3NT.`, en: `Accepts the invitation → 3NT.` }) } : pass
    }
    case '1NT':
    case 'gap-hand 1NT': {
      if (p >= 18 && bal) return { call: '3NT', rule: 'rebid: 3NT', explanation: tx({ sv: `18+ balanserad → 3NT.`, en: `18+ balanced → 3NT.` }) }
      // F5/A3 (6-5-regeln, felrapport #32): 16+ med 6-korts minor + 5-korts
      // högfärg öppnade minorn JUST för att kunna reverse:a in högfärgen — den
      // får inte gömmas i ett 3m-rebud (1NT förnekar 4-korts högfärg men kan
      // hålla 3: 5-3-fiten hittas bara via reversen). Samma styrkemått som
      // reversen efter 1-lägessvar (max(hp, startpoäng) ≥ 16).
      const sp = pointsWithFloor(hand, null, 'starting')
      const fiveMajor: Suit | null = len.spades === 5 ? 'spades' : len.hearts === 5 ? 'hearts' : null
      if (sp.points >= 16 && (opened === 'clubs' || opened === 'diamonds') && len[opened] >= 6 && fiveMajor) {
        return { call: `2${BID[fiveMajor]}`, rule: 'reverse', explanation: tx({ sv: `16+ reverse → 2${SYM[fiveMajor]} (visar ${SYM[fiveMajor]} vid sidan av ${SYM[opened]}).`, en: `16+ reverse → 2${SYM[fiveMajor]} (shows ${SYM[fiveMajor]} alongside ${SYM[opened]}).` }) }
      }
      // Regeln var felmärkt 'rebid: egen färg' (ej krav) fast budet är hoppet
      // med inbjudan (§5.2) — hittat av betydelsesvepet 2026-09-04. Bara etiketten
      // ändrad, samma bud.
      if (p >= 16 && len[opened] >= 6) return { call: `3${BID[opened]}`, rule: 'hopp i egen färg (inbjudan)', explanation: tx({ sv: `6+ ${SYM[opened]} → 3${SYM[opened]} (16+, inbjudan).`, en: `6+ ${SYM[opened]} → 3${SYM[opened]} (16+, invitational).` }) }
      // Felrapport #157: sjukorts lågfärg med singel eller renons spelar aldrig
      // 1NT — fördelningen bär handen upp till inbjudan (16+ startpoäng) även
      // under 16 hp. (Förr pass på ♠— ♥K953 ♦KT ♣AKT8654.)
      const kort = RANK.some((s) => len[s] <= 1)
      if ((opened === 'clubs' || opened === 'diamonds') && len[opened] >= 7 && kort && sp.points >= 16) {
        return { call: `3${BID[opened]}`, rule: 'hopp i egen färg (inbjudan)', explanation: tx({ sv: `${len[opened]} ${SYM[opened]} och en kortfärg — handen spelar inte sang. Fördelningen ger inbjudningsstyrka (${sp.points} startpoäng) → 3${SYM[opened]} (inbjudan).`, en: `${len[opened]} ${SYM[opened]} and a short suit — the hand does not play notrump. The shape gives invitational strength (${sp.points} starting points) → 3${SYM[opened]} (invitational).` }) }
      }
      return pass
    }
    case 'svagt hoppskift': {
      // Partnerns spärr (1♥–2♠: 6+ kort, 5–8 hp, högst två i min färg; ägarens
      // struktur 2026-09-28): jag går vidare bara med 3+ stöd och 16+, eller
      // med två kort och 18+ startpoäng ("18+ TP med 2 spader kan partnern
      // bjuda 4♠"). Allt annat passar — spärren är till spel.
      const s = suitOfCall(response.call)
      if (s) {
        const isMajor = s === 'hearts' || s === 'spades'
        const sp = pointsWithFloor(hand, null, 'starting')
        if (len[s] >= 3 && p >= 16) {
          return isMajor
            ? { call: `4${BID[s]}`, rule: 'rebid: utgång', explanation: tx({ sv: `3+ stöd och 16+ mot partnerns spärr → 4${SYM[s]} (utgång).`, en: `3+ support and 16+ opposite partner's preempt → 4${SYM[s]} (game).` }) }
            : { call: '3NT', rule: 'rebid: 3NT', explanation: tx({ sv: `Stark → 3NT.`, en: `Strong → 3NT.` }) }
        }
        if (isMajor && len[s] === 2 && sp.points >= 18) {
          return { call: `4${BID[s]}`, rule: 'rebid: utgång', explanation: tx({ sv: `Två ${SYM[s]} men 18+ startpoäng mot partnerns spärr (6+ kort) → 4${SYM[s]} (utgång).`, en: `Two ${SYM[s]} but 18+ starting points opposite partner's preempt (6+ cards) → 4${SYM[s]} (game).` }) }
        }
      }
      return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Partnerns spärr (5–8 hp, 6+ kort) är till spel — under 16 med stöd / 18 startpoäng utan → pass.`, en: `Partner's preempt (5–8 HCP, 6+ cards) is to play — under 16 with support / 18 starting points without → Pass.` }) }
    }
    default:
      return pass
  }
}

/**
 * Öppnarens tredje bud efter partnerns SEMI-FORCING rebud av sin högfärg
 * (1♥–1♠–2♥–2♠; ägarens struktur 2026-09-28, §5.2): 2♠ lovar 5+ spader och
 * 10+ hp. Mitt 2♥ visade 6+ hjärter och 12–15. Med tre spader: 3♠ på 12–13,
 * 4♠ på 14–15. Med högst två: pass på 12–13, 3♥ på 14–15 (inbjudan) — partnern
 * placerar (pass / 4♥ med två hjärter / 3NT).
 */
export function openerThirdAfterSemiForcingRebid(hand: Hand, M: Major, respSuit: Suit): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const max = p >= 14
  if (len[respSuit] >= 3) {
    return max
      ? { call: `4${BID[respSuit]}`, rule: 'rebid: utgång', explanation: tx({ sv: `Tre ${SYM[respSuit]} och 14–15 mot partnerns semi-forcing 2${SYM[respSuit]} (5+ kort, 10+) → 4${SYM[respSuit]}.`, en: `Three ${SYM[respSuit]} and 14–15 opposite partner's semi-forcing 2${SYM[respSuit]} (5+ cards, 10+) → 4${SYM[respSuit]}.` }) }
      : { call: `3${BID[respSuit]}`, rule: 'rebid: stöd', explanation: tx({ sv: `Tre ${SYM[respSuit]} men minimum (12–13) mot partnerns semi-forcing 2${SYM[respSuit]} → 3${SYM[respSuit]} (ej krav, partnern bjuder utgång med 12).`, en: `Three ${SYM[respSuit]} but minimum (12–13) opposite partner's semi-forcing 2${SYM[respSuit]} → 3${SYM[respSuit]} (non-forcing, partner bids game with 12).` }) }
  }
  if (max) {
    return { call: `3${BID[M]}`, rule: 'rebid: egen färg (inbjudan)', explanation: tx({ sv: `Högst två ${SYM[respSuit]} men 14–15 med 6+ ${SYM[M]} → 3${SYM[M]} (inbjudan — partnern placerar).`, en: `At most two ${SYM[respSuit]} but 14–15 with 6+ ${SYM[M]} → 3${SYM[M]} (invitation — partner places the contract).` }) }
  }
  return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum (12–13) och högst två ${SYM[respSuit]} mot partnerns semi-forcing 2${SYM[respSuit]} → pass.`, en: `Minimum (12–13) and at most two ${SYM[respSuit]} opposite partner's semi-forcing 2${SYM[respSuit]} → Pass.` }) }
}

// === Punkt 9: öppnarens fullföljanden efter 1NT-svar, §4.3 ==================

export function openerRebidAfter1NTResponse(response: ResponseResult, hand: Hand, svagare = 0): ResponseResult | null {
  // `svagare`: 3 när sangen var balanseringens 11–14 (som i `respondTo1NT`).
  const p = hcp(hand) + svagare
  const len = lengths(hand)

  switch (response.rule) {
    case 'Stayman':
      if (len.hearts >= 4) return { call: '2H', rule: 'Stayman-svar', explanation: tx({ sv: '4+ ♥ → 2♥.', en: `4+ ♥ → 2♥.` }) }
      if (len.spades >= 4) return { call: '2S', rule: 'Stayman-svar', explanation: tx({ sv: '4 ♠ (förnekar 4 ♥) → 2♠.', en: `4 ♠ (denies 4 ♥) → 2♠.` }) }
      return { call: '2D', rule: 'Stayman-svar', explanation: tx({ sv: 'ingen 4+ högfärg → 2♦.', en: `no 4+ major → 2♦.` }) }
    case 'Jacoby-transfer': {
      const target: Suit = response.call === '2D' ? 'hearts' : 'spades'
      if (len[target] >= 4 && hcp(hand) >= 17) return { call: `3${BID[target]}`, rule: 'superaccept', explanation: tx({ sv: `4+ stöd + max → 3${SYM[target]} (superaccept).`, en: `4+ support + maximum → 3${SYM[target]} (super-accept).` }) }
      return { call: `2${BID[target]}`, rule: 'fullföljd transfer', explanation: tx({ sv: `fullföljer transfern → 2${SYM[target]}.`, en: `completes the transfer → 2${SYM[target]}.` }) }
    }
    case 'Texas': {
      const target: Suit = response.call === '4D' ? 'hearts' : 'spades'
      return { call: `4${BID[target]}`, rule: 'fullföljd Texas', explanation: tx({ sv: `fullföljer Texas → 4${SYM[target]}.`, en: `completes Texas → 4${SYM[target]}.` }) }
    }
    case 'Minor Suit Stayman':
      if (len.clubs >= 4) return { call: '3C', rule: 'MSS-svar', explanation: tx({ sv: '4+ ♣ → 3♣.', en: `4+ ♣ → 3♣.` }) }
      if (len.diamonds >= 4) return { call: '3D', rule: 'MSS-svar', explanation: tx({ sv: '4+ ♦ (förnekar 4 ♣) → 3♦.', en: `4+ ♦ (denies 4 ♣) → 3♦.` }) }
      return p >= 17 ? { call: '3NT', rule: 'MSS-svar', explanation: tx({ sv: 'ingen 4+ minor, max → 3NT.', en: `no 4+ minor, maximum → 3NT.` }) } : { call: '2NT', rule: 'MSS-svar', explanation: tx({ sv: 'ingen 4+ minor → 2NT.', en: `no 4+ minor → 2NT.` }) }
    case '2NT inbjudan': {
      // TP-steg C-3: 1NT-öppning (15–17), svararen inbjuder kvantitativt med 2NT.
      // Acceptera på SANGPOÄNG (ägarbeslut 2026-07-24: "bara som kvalitets-15") –
      // en 15:a med 5-korts färg, bra ess/tior eller en tät honnörsklump (AKQ)
      // spelar som en 16:a och accepterar; en platt quack-15:a avböjer. Golvat
      // vid HP. Frö 20260744: ♠T72 ♥A83 ♦QT97 ♣AKQ = 15 hp → 3NT (600 fanns).
      const ntp = Math.max(p, notrumpPoints(hand) + svagare)
      return ntp >= 16 ? { call: '3NT', rule: 'accepterar inbjudan', explanation: tx({ sv: `Accepterar inbjudan → 3NT.`, en: `Accepts the invitation → 3NT.` }) } : { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum → pass.`, en: `Minimum → Pass.` }) }
    }
    case '3NT till spel':
      return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'till spel → pass.', en: `to play → Pass.` }) }
    case '4NT kvantitativ':
      return p >= 17 ? { call: '6NT', rule: 'accepterar slaminbjudan', explanation: tx({ sv: `Maximum → 6NT.`, en: `Maximum → 6NT.` }) } : { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum → pass.`, en: `Minimum → Pass.` }) }
    default:
      return null
  }
}

// === Dispatcher: öppnarens andra bud =======================================

/** Öppnarens återbud givet öppningsbud + svararens svar. null = ingen regel än. */
export function openerSecondBid(openCall: string, response: ResponseResult, hand: Hand): ResponseResult | null {
  if (response.call === 'P') return null

  // §4.5 – svag tvåöppning (2♦/2♥/2♠).
  const weak = suitOfWeakTwo(openCall)
  if (weak) {
    switch (response.rule) {
      case 'Ogust':
        return openerRebidAfterOgust(hand, weak)
      case 'ny färg (krav)': {
        const ns = suitOfCall(response.call)
        return ns ? openerRebidAfterNewSuit(hand, weak, ns, parseInt(response.call[0], 10)) : null
      }
      case 'spärrhöjning':
      case '3NT till spel':
        return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Öppnaren passar (svararens bud är begränsat).', en: `Opener passes (responder's bid is limited).` }) }
      default:
        return null
    }
  }

  // §4.6 – spärröppning (3X/4X).
  const preempt = preemptOf(openCall)
  if (preempt) {
    switch (response.rule) {
      case 'ny färg (krav)': {
        const ns = suitOfCall(response.call)
        return ns ? openerRebidAfterPreemptNewSuit(hand, preempt.suit, ns, parseInt(response.call[0], 10)) : null
      }
      case 'höjning till utgång':
      case '3NT till spel':
        return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Öppnaren passar (kaptenen har placerat kontraktet).', en: `Opener passes (the captain has placed the contract).` }) }
      default:
        return null
    }
  }

  // §5.2 – svararen visade ny färg på 1-läget.
  if (response.rule === 'ny färg (1-läget)' && /^1(D|H|S)$/.test(response.call)) {
    const opened = suitOfCall(openCall)
    const responderSuit = suitOfCall(response.call)
    if (opened && responderSuit) return openerRebidAfter1LevelResponse(hand, opened, responderSuit)
  }

  if (openCall === '1H' || openCall === '1S') {
    return rebidAfterMajorResponse(openCall === '1H' ? 'hearts' : 'spades', response, hand)
  }
  if (openCall === '1C' || openCall === '1D') {
    return rebidAfterMinorResponse(openCall === '1C' ? 'clubs' : 'diamonds', response, hand)
  }
  if (openCall === '1NT') {
    return openerRebidAfter1NTResponse(response, hand)
  }
  if (openCall === '2C') {
    return openerRebidAfter2C(hand, response)
  }
  if (openCall === '2NT') {
    return openerRebidAfter2NTResponse(response, hand)
  }
  if (openCall === '3NT') {
    return openerRebidAfterGambling3NT(response, hand)
  }
  return null
}

function rebidAfterMajorResponse(M: Major, response: ResponseResult, hand: Hand): ResponseResult | null {
  switch (response.rule) {
    case 'semi-forcing 1NT':
      return openerRebidAfterSemiForcing1NT(hand, M)
    case 'enkel höjning':
      return openerRebidAfterSimpleRaise(hand, M)
    case '2-över-1 GF':
      return openerRebidAfter2over1(hand, M, suitOfCall(response.call))
    case 'Bergen konstruktiv':
    case 'Bergen limit':
    case 'Bergen spärr':
      return openerRebidAfterBergen(hand, M, response.rule)
    case 'tvetydig splinter':
      return openerRebidAfterSplinter(hand, M)
    case 'Jacoby 2NT':
      return openerRebidAfterJacoby2NT(hand, M)
    case 'Drury':
      return openerRebidAfterDrury(hand, M)
    case 'inbjudan': // passad hands naturliga 2NT (§6.7, §5b beslut 9)
    case 'spärrhöjning': // passad hands 3M (4+ trumf under 6)
    case 'ny färg': // passad hands 3♣/3♦ (6+ färg, svag)
      return openerRebidAfterPassedMajorResponse(hand, M, response)
    case 'svagt hoppskift':
    case '3NT till spel':
    case 'spärr till utgång':
      return openerRebidAfterLimitedResponse(hand, response, M)
    default:
      return null
  }
}

/**
 * Öppnarens återbud på passad hands begränsade svar över 1♥/1♠ (§6.7; §5b
 * beslut 9): 2NT (naturlig inbjudan, 11+ jämn utan stöd) → 3NT med 14+ (4M med
 * 6+ trumf), 3M med minimum och 6+ trumf (avböjer), annars pass; 3M (spärr,
 * under 6) → 4M bara med 18+; 3♣/3♦ (6+ färg, svag) → pass med minimum, 3NT
 * med 16+ balanserad, 4M med 16+ och 6+ trumf.
 */
export function openerRebidAfterPassedMajorResponse(hand: Hand, M: Major, response: ResponseResult): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const six = len[M] >= 6
  const pass: ResponseResult = { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum mittemot partnerns begränsade svar (passad hand) → pass.`, en: `Minimum opposite partner's limited response (passed hand) → Pass.` }) }
  switch (response.rule) {
    case 'inbjudan':
      if (p >= 14) {
        return six
          ? { call: `4${BID[M]}`, rule: 'accepterar inbjudan', explanation: tx({ sv: `14+ med 6+ ${SYM[M]} → 4${SYM[M]} (accepterar inbjudan).`, en: `14+ with 6+ ${SYM[M]} → 4${SYM[M]} (accepts the invitation).` }) }
          : { call: '3NT', rule: 'accepterar inbjudan', explanation: tx({ sv: `14+ mittemot 2NT-inbjudan (11+) → 3NT.`, en: `14+ opposite the 2NT invitation (11+) → 3NT.` }) }
      }
      if (six) return { call: `3${BID[M]}`, rule: 'rebid: stanna', explanation: tx({ sv: `Minimum med 6+ ${SYM[M]} → 3${SYM[M]} (avböjer inbjudan).`, en: `Minimum with 6+ ${SYM[M]} → 3${SYM[M]} (declines the invitation).` }) }
      return pass
    case 'spärrhöjning':
      if (p >= 18) return { call: `4${BID[M]}`, rule: 'rebid: utgång', explanation: tx({ sv: `18+ mittemot spärrhöjningen → 4${SYM[M]} (utgång).`, en: `18+ opposite the preemptive raise → 4${SYM[M]} (game).` }) }
      return pass
    case 'ny färg': {
      if (p >= 16 && six) return { call: `4${BID[M]}`, rule: 'rebid: utgång', explanation: tx({ sv: `16+ med 6+ ${SYM[M]} → 4${SYM[M]} (utgång).`, en: `16+ with 6+ ${SYM[M]} → 4${SYM[M]} (game).` }) }
      if (p >= 16 && isBalanced(hand)) return { call: '3NT', rule: 'rebid: 3NT', explanation: tx({ sv: `16+ balanserad mittemot partnerns långa lågfärg → 3NT.`, en: `16+ balanced opposite partner's long minor → 3NT.` }) }
      // Kort i partnerns lågfärg (singel/renons) → egen färg rebjuds hellre än
      // att sitta i partnerns 3m: 6+ trumf, eller 5+ med renons. Ej krav.
      const minor = suitOfCall(response.call)
      const short = minor ? len[minor] : 13
      if (six && short <= 1) return { call: `3${BID[M]}`, rule: 'rebid: egen färg', explanation: tx({ sv: `6+ ${SYM[M]} och kort i partnerns ${SYM[minor!]} → 3${SYM[M]} (egen färg, ej krav).`, en: `6+ ${SYM[M]} and short in partner's ${SYM[minor!]} → 3${SYM[M]} (own suit, non-forcing).` }) }
      if (len[M] >= 5 && short === 0) return { call: `3${BID[M]}`, rule: 'rebid: egen färg', explanation: tx({ sv: `Renons i partnerns ${SYM[minor!]} → 3${SYM[M]} (egen färg, ej krav).`, en: `Void in partner's ${SYM[minor!]} → 3${SYM[M]} (own suit, non-forcing).` }) }
      return pass
    }
    default:
      return pass
  }
}

function rebidAfterMinorResponse(m: Suit, response: ResponseResult, hand: Hand): ResponseResult | null {
  switch (response.rule) {
    case '2-över-1 GF':
      return openerRebidAfter2over1(hand, m, suitOfCall(response.call))
    case 'inverterad minor':
      return openerRebidAfterInvertedMinor(hand, m, true)
    case 'svagt hopp: 7+ klöver':
      // 1♦–3♣ (förslag #122): sjukorts klöver under utgångskrav, till spel.
      return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Partnerns 3♣ är till spel (7+ klöver, under utgångskrav) → pass.', en: `Partner's 3♣ is to play (7+ clubs, short of game-forcing values) → Pass.` }) }
    case 'inverterad minor, svag':
      return openerRebidAfterInvertedMinor(hand, m, false)
    case 'enkel höjning': // passad hand: 2m = 6–11, ej krav (§5b beslut 5)
      return openerRebidAfterPassedMinorRaise(hand, m)
    case 'svagt hoppskift':
    case '1NT':
    case 'gap-hand 1NT':
    case '2NT inbjudan':
    case '3NT till spel':
      return openerRebidAfterLimitedResponse(hand, response, m)
    default:
      return null
  }
}

// === Fjärde färg krav (§6.6): öppnarens svar ================================
//
// Svararens bud i den FJÄRDE färgen (1♣–1♥–1♠–2♦ osv.) är konstgjort och
// UTGÅNGSKRAV – öppnaren får aldrig passa (felrapport #3: auktionen dog på
// öppnarens pass). Svarsprioriteten kommer rakt ur systemboken §6.6:
//   1. visa 3-korts stöd i svararens högfärg,
//   2. rebjuda en färg för extra längd (6-4 / 5-5),
//   3. bjuda NT med stopp i fjärde färgen,
//   4. (sällan) höja fjärde färgen med 4 kort.
// Nödutväg (inget av ovan): billigaste återbud av öppningsfärgen – svara MÅSTE man.

/** Enkel stoppkontroll: A, Kx, Qxx eller Jxxx i färgen. */
function stopperIn(hand: Hand, suit: Suit): boolean {
  const cards = hand.filter((c) => c.suit === suit)
  const has = (r: string) => cards.some((c) => c.rank === r)
  if (has('A')) return true
  if (has('K') && cards.length >= 2) return true
  if (has('Q') && cards.length >= 3) return true
  if (has('J') && cards.length >= 4) return true
  return false
}

/**
 * Öppnarens svar på svararens fjärde färg-krav. `opened`/`second` = öppnarens
 * två visade färger, `responderSuit` = svararens första färg, `fourth` = den
 * konstgjorda fjärde färgen, `fourthLevel` = nivån den bjöds på (2 i bokens
 * grundmönster 1x–1y–1z–2w; 3 efter en reverse, 1♦–1♠–2♥–3♣ — §5b beslut 2,
 * 2026-09-06: fjärde färg är konstlad även efter reverse). Returnerar ALLTID
 * ett bud.
 */
export function openerAnswerFourthSuit(
  hand: Hand,
  opened: Suit,
  second: Suit,
  responderSuit: Suit,
  fourth: Suit,
  fourthLevel: 2 | 3 = 2,
): ResponseResult {
  const len = lengths(hand)
  const rule = 'svar på fjärde färg'
  // Billigaste nivån över fjärde färgen.
  const cheap = (s: Suit) => (rankOf(s) > rankOf(fourth) ? fourthLevel : fourthLevel + 1)
  const nt = `${fourthLevel}NT`

  // 1. Tre-korts stöd i svararens högfärg (5+ lovade i sammanhanget).
  if ((responderSuit === 'hearts' || responderSuit === 'spades') && len[responderSuit] >= 3) {
    const call = `${cheap(responderSuit)}${BID[responderSuit]}`
    return { call, rule, explanation: tx({ sv: `3+ stöd i partnerns ${SYM[responderSuit]} → ${pretty(call)} (svar på fjärde färgen).`, en: `3+ support for partner's ${SYM[responderSuit]} → ${pretty(call)} (answer to fourth suit forcing).` }) }
  }

  // 2. Extra längd: 6+ i öppningsfärgen (6-4) eller 5+ i andrafärgen (5-5).
  if (len[opened] >= 6) {
    const call = `${cheap(opened)}${BID[opened]}`
    return { call, rule, explanation: tx({ sv: `6+ ${SYM[opened]} → ${pretty(call)} (extra längd, svar på fjärde färgen).`, en: `6+ ${SYM[opened]} → ${pretty(call)} (extra length, answer to fourth suit forcing).` }) }
  }
  if (len[second] >= 5) {
    const call = `${cheap(second)}${BID[second]}`
    return { call, rule, explanation: tx({ sv: `5-5 i ${SYM[opened]}/${SYM[second]} → ${pretty(call)} (extra längd, svar på fjärde färgen).`, en: `5-5 in ${SYM[opened]}/${SYM[second]} → ${pretty(call)} (extra length, answer to fourth suit forcing).` }) }
  }

  // 3. NT med stopp i fjärde färgen (2NT ligger alltid över ett 2-lägesbud).
  if (stopperIn(hand, fourth)) {
    return { call: nt, rule, explanation: tx({ sv: `Stopp i ${SYM[fourth]} → ${nt} (svar på fjärde färgen${nt === '2NT' ? ', mot 3NT' : ': håll, till spel'}).`, en: `Stopper in ${SYM[fourth]} → ${nt} (answer to fourth suit forcing${nt === '2NT' ? ', toward 3NT' : ': stopper, to play'}).` }) }
  }

  // 4. Höj fjärde färgen med 4 kort (visar äkta fit i den – sällsynt).
  if (len[fourth] >= 4) {
    const call = `${fourthLevel + 1}${BID[fourth]}`
    return { call, rule, explanation: tx({ sv: `4+ ${SYM[fourth]} → ${pretty(call)} (höjning av fjärde färgen).`, en: `4+ ${SYM[fourth]} → ${pretty(call)} (raise of the fourth suit).` }) }
  }

  // Nödutväg: billigaste återbud av öppningsfärgen (kravet får aldrig passas).
  const call = `${cheap(opened)}${BID[opened]}`
  return { call, rule, explanation: tx({ sv: `Inget stopp och ingen extra form – ${pretty(call)} (fjärde färgen är krav, pass förbjudet).`, en: `No stopper and no extra shape – ${pretty(call)} (fourth suit is forcing, Pass not allowed).` }) }
}

/**
 * Öppnarens svar på svararens NATURLIGA nya färg efter 2/1 (1♠–2♣–2♦–2♥:
 * 4+ hjärter, utgångskravet står — ingen fjärde färg efter 2/1, §5b beslut
 * 13, 2026-09-07). `opened`/`second` = mina två färger, `responderSuit` =
 * partnerns 2/1-färg, `third` = partnerns nya färg, `thirdCall` = budet.
 * Alla fyra färger är nu bjudna, så "håll" är inget krav för sangen.
 * Prioritet: höj med fyra · 6+ i öppningsfärgen · 5+ i andrafärgen · sang
 * med jämn hand (ingen singel/renons) · preferens till partnerns färg med 3+
 * · annars billigaste sang (kravet får aldrig passas).
 */
export function openerAnswerNaturalThirdSuit(
  hand: Hand,
  opened: Suit,
  second: Suit,
  responderSuit: Suit,
  third: Suit,
  thirdCall: string,
): ResponseResult {
  const len = lengths(hand)
  const rule = '2/1: svar på ny färg'
  const above = (s: Suit): string => {
    const lvl = parseInt(thirdCall[0], 10)
    return rankOf(s) > rankOf(third) ? `${lvl}${BID[s]}` : `${lvl + 1}${BID[s]}`
  }
  const nt = `${parseInt(thirdCall[0], 10)}NT`
  if (len[third] >= 4) {
    const call = above(third)
    return { call, rule, explanation: tx({ sv: `4+ stöd i partnerns ${SYM[third]} → ${pretty(call)} (höjning, utgångskravet står).`, en: `4+ support for partner's ${SYM[third]} → ${pretty(call)} (raise, the game force stands).` }) }
  }
  if (len[opened] >= 6) {
    const call = above(opened)
    return { call, rule, explanation: tx({ sv: `6+ ${SYM[opened]} → ${pretty(call)} (extra längd, utgångskravet står).`, en: `6+ ${SYM[opened]} → ${pretty(call)} (extra length, the game force stands).` }) }
  }
  if (second !== opened && len[second] >= 5) {
    const call = above(second)
    return { call, rule, explanation: tx({ sv: `5+ ${SYM[second]} → ${pretty(call)} (extra längd, utgångskravet står).`, en: `5+ ${SYM[second]} → ${pretty(call)} (extra length, the game force stands).` }) }
  }
  if (RANK.every((s) => len[s] >= 2)) {
    return nt === '3NT'
      ? { call: '3NT', rule: 'utgång', explanation: tx({ sv: `Jämn hand utan extra längd → 3NT (utgång, alla färger bjudna).`, en: `No shortness and no extra length → 3NT (game, all suits bid).` }) }
      : { call: nt, rule, explanation: tx({ sv: `Jämn hand utan extra längd → ${nt} (naturlig sang, alla färger bjudna, utgångskravet står).`, en: `No shortness and no extra length → ${nt} (natural notrump, all suits bid, the game force stands).` }) }
  }
  if (len[responderSuit] >= 3) {
    const call = above(responderSuit)
    return { call, rule, explanation: tx({ sv: `3+ stöd i partnerns ${SYM[responderSuit]} → ${pretty(call)} (preferens, utgångskravet står).`, en: `3+ support for partner's ${SYM[responderSuit]} → ${pretty(call)} (preference, the game force stands).` }) }
  }
  return nt === '3NT'
    ? { call: '3NT', rule: 'utgång', explanation: tx({ sv: `Ingen fit och ingen extra längd → 3NT (utgång).`, en: `No fit and no extra length → 3NT (game).` }) }
    : { call: nt, rule, explanation: tx({ sv: `Ingen fit och ingen extra längd → ${nt} (utgångskravet står, pass förbjudet).`, en: `No fit and no extra length → ${nt} (the game force stands, Pass not allowed).` }) }
}

// === Svar på New Minor Forcing (§5.7) ========================================
// Öppnaren rebjöd 1NT (12–14 bal) och hör NMF (svararens konstgjorda 2♣/2♦).
// Prioritet (Root/Pavlicek): 1) 4-korts ANDRA högfärg (jagar 4-4) · 2) 3-korts
// stöd i svararens högfärg (minimum enkel / maximum hopp) · 3) NT med stopp i den
// OBJUDNA färgen · 4) höj NMF-lågfärgen med 4 kort · 5) rebjud egen färg (nödutväg
// – NMF är krav, pass förbjudet). max = 14 hp (öppnaren visade redan 12–14).
export function openerAnswerNMF(
  hand: Hand,
  opened: Suit,
  responderMajor: Suit,
  nmfMinor: Suit,
  unbidSuit: Suit,
): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const rule = 'svar på New Minor Forcing'
  // Min/max delas vid 12 / 13–14 (felrapport #73, ägarbeslut 2026-09-17): en
  // 1NT-återbjudare som ACCEPTERAR en inbjudan har 13–14, en död 12:a avböjer.
  // Samma tröskel som den kvantitativa 4NT-accepten (13), så svararens starka
  // hand kan skilja "död 12" (→ utgång) från "13–14" (→ slam) via NMF. Förr var
  // maximum 14 (13 visades som minimum), vilket gömde accept-värda 13-händer.
  const max = p >= 13
  const styrka = max ? 'maximum' : 'minimum'
  // Billigaste nivån över NMF-budet (som ligger på 2-läget).
  const cheap = (s: Suit) => (rankOf(s) > rankOf(nmfMinor) ? 2 : 3)
  const otherMajor: Suit = responderMajor === 'hearts' ? 'spades' : 'hearts'

  // 1) 4-korts ANDRA högfärg (ej öppningsfärgen – den är redan visad): billigast,
  //    utan min/max (ett hopp här åt upp utrymmet svararens minor-höjning behöver).
  //    Svararens slamhand som möter detta antar minimum (håller lågt, felrapport #73).
  if (otherMajor !== opened && len[otherMajor] >= 4) {
    const call = `${cheap(otherMajor)}${BID[otherMajor]}`
    return { call, rule, explanation: tx({ sv: `4+ ${SYM[otherMajor]} → ${pretty(call)} (visar den andra högfärgen på NMF).`, en: `4+ ${SYM[otherMajor]} → ${pretty(call)} (shows the other major over NMF).` }) }
  }

  // 2) 3-korts stöd i svararens högfärg: minimum enkel, maximum hopp.
  if (len[responderMajor] >= 3) {
    const level = max ? 3 : cheap(responderMajor)
    const call = `${level}${BID[responderMajor]}`
    return { call, rule, explanation: tx({ sv: `3+ stöd i ${SYM[responderMajor]} (${styrka}) → ${pretty(call)} (5-3-fit hittad).`, en: `3+ support for ${SYM[responderMajor]} (${styrka}) → ${pretty(call)} (5-3 fit found).` }) }
  }

  // 3) Sang med stopp i den objudna färgen: minimum 2NT, maximum 3NT.
  if (stopperIn(hand, unbidSuit)) {
    const call = max ? '3NT' : '2NT'
    return { call, rule, explanation: tx({ sv: `Stopp i ${SYM[unbidSuit]} (${styrka}) → ${call} (ingen dold högfärgspassning).`, en: `Stopper in ${SYM[unbidSuit]} (${styrka}) → ${call} (no hidden major fit).` }) }
  }

  // 4) Höj NMF-lågfärgen med 4 kort (naturligt, förnekar allt ovan).
  if (len[nmfMinor] >= 4) {
    const call = `3${BID[nmfMinor]}`
    return { call, rule, explanation: tx({ sv: `4+ ${SYM[nmfMinor]} → ${pretty(call)} (ingen högfärgspassning eller stopp – naturlig höjning).`, en: `4+ ${SYM[nmfMinor]} → ${pretty(call)} (no major fit or stopper – natural raise).` }) }
  }

  // 5) Nödutväg: rebjud öppningsfärgen (NMF är krav – pass förbjudet).
  const call = `${cheap(opened)}${BID[opened]}`
  return { call, rule, explanation: tx({ sv: `Inget av ovan – ${pretty(call)} (NMF är krav, pass förbjudet).`, en: `None of the above – ${pretty(call)} (NMF is forcing, Pass not allowed).` }) }
}

// === Svar på CHECKBACK efter naturligt 2NT-återbud (systems on, §5.2) ========
// Öppnaren rebjöd 2NT (18–19 bal) och hör svararens 3♣ = konstgjord checkback:
// svararen har 5+ spader + 4 hjärter (bjöd 1♠) och jagar (a) öppnarens DOLDA
// 4-korts hjärter (den enda högfärg hen inte kunde visa billigt – 2♥ vore reverse)
// och (b) 3-stöd i spadern (5-3). Prioritet (Root/Pavlicek): den dolda 4-korts
// högfärgen FÖRST (jagar 4-4), sedan 3-stöd i svararens färg, annars 3NT. En 4-3
// är utesluten – svararen lovade 5+ i sin färg (ägarbeslut 2026-08-18: undvik 4-3).
export function openerAnswer2NTCheckback(hand: Hand, responderMajor: Suit): ResponseResult {
  const other: Suit = responderMajor === 'hearts' ? 'spades' : 'hearts'
  const len = lengths(hand)
  const rule = 'svar på 2NT-checkback'
  // 1) Dold 4-korts ANDRA högfärg → visa den (4-4-fit).
  if (len[other] >= 4) {
    return { call: `3${BID[other]}`, rule, explanation: tx({ sv: `4+ ${SYM[other]} → 3${SYM[other]} (visar den dolda andra högfärgen på checkback).`, en: `4+ ${SYM[other]} → 3${SYM[other]} (shows the hidden other major over checkback).` }) }
  }
  // 2) 3-korts stöd i svararens (5+) högfärg → visa 5-3-fiten.
  if (len[responderMajor] >= 3) {
    return { call: `3${BID[responderMajor]}`, rule, explanation: tx({ sv: `3+ stöd i ${SYM[responderMajor]} → 3${SYM[responderMajor]} (5-3-fit hittad).`, en: `3+ support for ${SYM[responderMajor]} → 3${SYM[responderMajor]} (5-3 fit found).` }) }
  }
  // 3) Varken 4-4 eller 5-3 → 3NT.
  return { call: '3NT', rule, explanation: tx({ sv: `Varken 4+ ${SYM[other]} eller 3-stöd i ${SYM[responderMajor]} → 3NT.`, en: `Neither 4+ ${SYM[other]} nor 3-card support for ${SYM[responderMajor]} → 3NT.` }) }
}

// === Svar på DIREKT 3♥/3♠ efter naturligt 2NT-återbud (5-3-jakt, §5.2) =======
// Svararen rebjöd sin EGNA högfärg (3♥/3♠) och lovar 5+ kort – jagar öppnarens
// dolda 3-korts stöd (5-3). Öppnaren höjer till utgång med 3-stöd, annars 3NT.
export function openerAnswer2NTMajorSeek(hand: Hand, responderMajor: Suit): ResponseResult {
  const len = lengths(hand)
  const rule = 'svar på 2NT-återbud (5-3-jakt)'
  if (len[responderMajor] >= 3) {
    return { call: `4${BID[responderMajor]}`, rule, explanation: tx({ sv: `3+ stöd i ${SYM[responderMajor]} → 4${SYM[responderMajor]} (5-3-fit hittad).`, en: `3+ support for ${SYM[responderMajor]} → 4${SYM[responderMajor]} (5-3 fit found).` }) }
  }
  return { call: '3NT', rule, explanation: tx({ sv: `Bara 2 ${SYM[responderMajor]} → 3NT (ingen 5-3-fit).`, en: `Only 2 ${SYM[responderMajor]} → 3NT (no 5-3 fit).` }) }
}

// === Öppnarens TREDJE bud: svara svararens inbjudan i en 1NT-auktion ========
// (felrapport #37). Efter 1NT–2♣ (Stayman) eller 1NT–2♦/2♥ (transfer) kan
// svararens ANDRA bud vara en inbjudan (3M med fit, 2NT utan, 3M med 6+ färg).
// Den kanoniska linjen slutade förr vid svararens andra bud → öppnarens svar
// föll till det generella off-book-svaret, som bjöd 3NT "utan stöd" mitt i en
// Stayman-hittad fit. Ägarprincip (ärliga portar): accept = ÖVER blott minimum
// (1NT = 15–17 → accept 16–17); en 15:a med FEMTE trumf uppgraderar (extra
// trumf + stöldvärde). Returnerar null för inbjudningsformer som inte hanteras
// än (5-4-naturliga 2M-inbjudan m.fl.) → auktionen lämnas öppen som förut.

// === ETAPP 5 FIX 2: öppnarens TREDJE bud efter semi-forcing 1NT, §5.1 ========
//
// Sekvensen 1♥/1♠–1NT–<återbud>–<svararens inbjudan> slutade förr i den
// kanoniska linjen → öppnarens svar föll till off-book-lagret, som PASSADE.
// En 14-hand med AQT863 sålde alltså given i 2NT fast 4♠ var hemma
// (frö 20260843, docs/systemrevisorn.md etapp 5).
//
// Stegen (ägarprincipen "accept = över blott minimum"): 2♠-återbudet lovade
// 6+ kort och 12–15 (16–18 hoppar, 19+ bjuder utgång), svararens inbjudan
// visar 10–12 → utgång kräver ~15 BERGENPOÄNG (samma mått som övriga
// högfärgsaccepter, `pointsWithFloor(..., 'bergen')`; jfr 18 mot en enkel
// höjning som är fyra poäng svagare).
//
// 2NT-inbjudan mot ett 6-korts återbud rättas ALLTID till högfärgen: 1NT-
// svararen har högst två kort i färgen, men 6-2 spelar bättre än sang på en
// hand utan sidostyrka. Efter en NY FÄRG (5-4-handen) är 2NT-inbjudan äkta
// sang: accept = 14+ hp → 3NT, annars pass.
export function openerThirdBidAfterSemiForcing1NT(
  hand: Hand,
  M: Major,
  rebid: ResponseResult,
  second: ResponseResult,
): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)
  const mBid = BID[M]
  const mSym = SYM[M]
  const { points: bp } = pointsWithFloor(hand, M, 'bergen')

  // 3M = svararens limithöjning efter mitt 2M-rebud (6+), eller 2M efter min
  // nya färg = exakt 10–11 med tre stöd (ägarbeslut 2026-09-28, läge 3).
  if (second.call === `3${mBid}` || (second.call === `2${mBid}` && second.rule.startsWith('inbjudan'))) {
    if (bp >= 15) return { call: `4${mBid}`, rule: 'accepterar inbjudan', explanation: tx({ sv: `15+ med fördelning (hp plus längd och korthet) mittemot partnerns 3-korts stöd (10–11) → 4${mSym}.`, en: `15+ with distribution (HCP plus length and shortness) opposite partner's 3-card support (10–11) → 4${mSym}.` }) }
    return { call: 'P', rule: 'pass', explanation: tx({
      sv: `Under 15 med fördelning → passar partnerns ${second.call === `2${mBid}` ? `2${mSym} (3 stöd, 10–11)` : `inbjudan (3${mSym})`}.`,
      en: `Under 15 with distribution → passes partner's ${second.call === `2${mBid}` ? `2${mSym} (3-card support, 10–11)` : `invitation (3${mSym})`}.`,
    }) }
  }
  // Dubbelanpassning (ägarbeslut 2026-09-28): partnerns 4 i min andra färg = 3
  // trumf + 4+ i andrafärgen med äkta kontroll, utgångskrav med min högfärg som
  // trumf. Minimum (≤14) → 4M; 15+ med hjärterkontroll (ess/singel/renons/KQ)
  // under 4♠ → kontrollbud, annars 4M.
  if (second.rule === 'dubbelanpassning') {
    const cueSuit: Suit | null = M === 'spades' && hasRealControl(hand, 'hearts') ? 'hearts' : null
    if (bp >= 15 && cueSuit) return { call: `4${BID[cueSuit]}`, rule: 'kontrollbud', explanation: tx({ sv: `Extra (15+) mot partnerns dubbelanpassning → 4${SYM[cueSuit]} (kontrollbud i ${SYM[cueSuit]}).`, en: `Extras (15+) opposite partner's double fit → 4${SYM[cueSuit]} (control bid in ${SYM[cueSuit]}).` }) }
    return { call: `4${mBid}`, rule: 'utgång', explanation: tx({ sv: `Partnerns dubbelanpassning satte ${SYM[M]} som trumf${bp >= 15 ? ', inget kontrollbud under utgång att visa' : ', minimum'} → 4${mSym}.`, en: `Partner's double fit set ${SYM[M]} as trumps${bp >= 15 ? ', no control bid below game to show' : ', minimum'} → 4${mSym}.` }) }
  }

  // Svararens EGEN färg efter 1NT (§5.1, felrapport #59): till spel — svag
  // hand, 5+ kort, förnekar stöd. Vi har redan visat minimum → pass.
  if (second.rule === 'ny färg efter 1NT') {
    const s = suitOfCall(second.call)
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns egen ${s ? SYM[s] : 'färg'} efter 1 sang är till spel (svag hand, 5+ kort) → pass.`, en: `Partner's own ${s ? SYM[s] : 'suit'} after 1NT is to play (weak hand, 5+ cards) → Pass.` }) }
  }

  // §5b beslut 11 (2026-09-07): partnerns NYA FÄRG PÅ 3-LÄGET = 6+ kort, 10–11,
  // inbjudan, förnekar 3-korts stöd. Pass = minimum med tolerans (2+ kort);
  // 3M = 6+ egen färg utan tolerans; 4 i partnerns högfärg = maximum (14–15)
  // med 3-korts stöd eller bra dubbelton (A/K/Q); 3NT = maximum med håll
  // runtom (de två objudna färgerna). Lågfärg: 3NT med håll, 5m med 4+ stöd.
  if (second.rule === 'inbjudan (ny färg)') {
    const s = suitOfCall(second.call)
    if (!s) return null
    const n = len[s]
    const honourDoubleton = n === 2 && hand.some((c) => c.suit === s && (c.rank === 'A' || c.rank === 'K' || c.rank === 'Q'))
    const unbid = RANK.filter((x) => x !== M && x !== s)
    const max = p >= 14
    if (n <= 1) return len[M] >= 6
      ? { call: `3${mBid}`, rule: 'rebid: egen färg', explanation: tx({ sv: `Ingen tolerans för partnerns ${SYM[s]} (högst en) → 3${mSym} (rättelse, 6+ ${SYM[M]}, ej krav).`, en: `No tolerance for partner's ${SYM[s]} (at most one) → 3${mSym} (correction, 6+ ${SYM[M]}, non-forcing).` }) }
      : { call: 'P', rule: 'pass', explanation: tx({ sv: `Ingen tolerans men ingen sjätte ${SYM[M]} → pass på partnerns inbjudan.`, en: `No tolerance but no sixth ${SYM[M]} → Pass over partner's invitation.` }) }
    if (max) {
      const isMajor = s === 'hearts' || s === 'spades'
      if (isMajor && (n >= 3 || honourDoubleton)) return { call: `4${BID[s]}`, rule: 'accepterar inbjudan', explanation: tx({ sv: `Maximum (14–15) med ${n >= 3 ? '3-korts stöd' : 'bra dubbelton'} i ${SYM[s]} → 4${SYM[s]}.`, en: `Maximum (14–15) with ${n >= 3 ? '3-card support' : 'a good doubleton'} in ${SYM[s]} → 4${SYM[s]}.` }) }
      if (unbid.every((x) => hasStopper(hand, x))) return { call: '3NT', rule: 'accepterar inbjudan', explanation: tx({ sv: `Maximum (14–15) med håll runtom → 3NT.`, en: `Maximum (14–15) with all suits stopped → 3NT.` }) }
      if (!isMajor && n >= 4) return { call: `5${BID[s]}`, rule: 'accepterar inbjudan', explanation: tx({ sv: `Maximum (14–15) med 4-korts stöd i ${SYM[s]}, håll saknas för sang → 5${SYM[s]}.`, en: `Maximum (14–15) with 4-card support for ${SYM[s]}, no stoppers for notrump → 5${SYM[s]}.` }) }
    }
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `${max ? 'Maximum men varken fit eller håll runtom' : 'Minimum med tolerans (2+ kort)'} → pass på partnerns inbjudan.`, en: `${max ? 'Maximum but neither a fit nor all suits stopped' : 'Minimum with tolerance (2+ cards)'} → Pass over partner's invitation.` }) }
  }

  if (second.call !== '2NT') return null

  // 2NT efter vårt 2M-återbud (6+ kort): rätta alltid till färgen.
  if (rebid.call === `2${mBid}` && len[M] >= 6) {
    if (bp >= 15) return { call: `4${mBid}`, rule: 'accepterar inbjudan', explanation: tx({ sv: `Utgångsvärden med 6+ ${SYM[M]} → 4${mSym} (utgång).`, en: `Game values with 6+ ${SYM[M]} → 4${mSym} (game).` }) }
    return { call: `3${mBid}`, rule: 'avböjer inbjudan: rättelse', explanation: tx({ sv: `Minimum – 6+ ${SYM[M]} spelar bättre än sang → 3${mSym}.`, en: `Minimum – 6+ ${SYM[M]} play better than notrump → 3${mSym}.` }) }
  }

  // 2NT efter en ny färg (5-4-handen): äkta sanginbjudan.
  if (suitOfCall(rebid.call) && rebid.call !== `2${mBid}`) {
    if (p >= 14) return { call: '3NT', rule: 'accepterar inbjudan', explanation: tx({ sv: `Maximum → 3NT.`, en: `Maximum → 3NT.` }) }
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Minimum → passar sanginbjudan.`, en: `Minimum → passes the notrump invitation.` }) }
  }

  return null
}

export function openerThirdBidIn1NTAuction(
  response: ResponseResult,
  rebid: ResponseResult,
  second: ResponseResult,
  hand: Hand,
  svagare = 0, // 3 när sangen var balanseringens 11–14 (som i `respondTo1NT`)
): ResponseResult | null {
  const p = hcp(hand) + svagare
  const len = lengths(hand)

  /**
   * Accepterar öppnaren en inbjudan mot trumffärgen `trump` (null = sang)?
   * Sangaccepten räknar SANGPOÄNG (ägarbeslut 2026-07-24, samma "bra 15"-regel
   * som den direkta 2NT-inbjudan i `openerRebidAfter1NTResponse`).
   */
  const accepts = (trump: Suit | null): boolean =>
    p >= 16 || (p === 15 && trump !== null && len[trump] >= 5) || (trump === null && notrumpPoints(hand) + svagare >= 16)

  const acceptGame = (call: string, why: { sv: string; en: string }): ResponseResult =>
    ({ call, rule: 'accepterar inbjudan', explanation: tx({
      sv: `Maximum (${svagare ? '13–14' : '16–17'}) – ${why.sv} → ${pretty(call)}.`,
      en: `Maximum (${svagare ? '13–14' : '16–17'}) – ${why.en} → ${pretty(call)}.`,
    }) })
  const decline = (why: { sv: string; en: string }): ResponseResult =>
    ({ call: 'P', rule: 'pass', explanation: tx({
      sv: `Minimum${svagare ? '' : ' (15)'} – ${why.sv} → passar inbjudan.`,
      en: `Minimum${svagare ? '' : ' (15)'} – ${why.en} → passes the invitation.`,
    }) })

  // ---- Stayman (1NT–2♣) ----------------------------------------------------
  if (response.rule === 'Stayman') {
    const shown = suitOfCall(rebid.call) // vår visade högfärg (2♥/2♠), null vid 2♦
    // Svararen höjde vår högfärg till 3-läget = inbjudan MED fit (4-4+).
    if (shown && second.call === `3${BID[shown]}`) {
      return accepts(shown)
        ? acceptGame(`4${BID[shown]}`, { sv: `accepterar inbjudan med fiten i ${SYM[shown]}`, en: `accepts the invitation with the ${SYM[shown]} fit` })
        : decline({ sv: `fiten i ${SYM[shown]} räcker inte utan extra styrka`, en: `the ${SYM[shown]} fit is not enough without extra strength` })
    }
    // 2NT = inbjudan UTAN fit (vår högfärg passade inte / vi svarade 2♦).
    if (second.call === '2NT') {
      return accepts(null)
        ? acceptGame('3NT', { sv: 'accepterar den balanserade inbjudan', en: 'accepts the balanced invitation' })
        : decline({ sv: 'ingen fit och ingen extra styrka', en: 'no fit and no extra strength' })
    }
    // Smolen (svararen 5-4 i högfärgerna, utgångskrav) efter vårt 2♦: 3♥ = 5
    // spader + 4 hjärter, 3♠ = 5 hjärter + 4 spader. 4 i femkortsfärgen med 3+
    // stöd (5-3-fiten), annars 3NT. Förr fanns svaret bara efter 2NT-öppningen
    // → efter 1NT föll öppnaren till catch-allen ("4♣ ny färg"; motorbytets
    // slutförande 2026-09-13, avvikelsedumpen 20270151).
    if (rebid.call === '2D' && (second.call === '3H' || second.call === '3S')) {
      const five: Suit = second.call === '3H' ? 'spades' : 'hearts'
      const call = len[five] >= 3 ? `4${BID[five]}` : '3NT'
      return {
        call, rule: 'väljer utgång efter Smolen',
        explanation: len[five] >= 3
          ? tx({
              sv: `Smolen: partnern har 5 ${SYM[five]} och 4 i den andra högfärgen – 3+ stöd → ${pretty(call)} (5-3-fiten).`,
              en: `Smolen: partner has 5 ${SYM[five]} and 4 in the other major – 3+ support → ${pretty(call)} (the 5-3 fit).`,
            })
          : tx({
              sv: `Smolen: partnern har 5 ${SYM[five]} och 4 i den andra högfärgen – utan 3-korts stöd → 3NT.`,
              en: `Smolen: partner has 5 ${SYM[five]} and 4 in the other major – without 3-card support → 3NT.`,
            }),
      }
    }
    // Naturlig 2M efter vårt 2♦ = 5-4 i högfärgerna (5 i den bjudna), inbjudan:
    // 3+ stöd → 4M med maximum, annars pass; utan stöd → 3NT med maximum.
    if (rebid.call === '2D' && (second.call === '2H' || second.call === '2S')) {
      const five: Suit = second.call === '2H' ? 'hearts' : 'spades'
      if (len[five] >= 3) {
        return accepts(five)
          ? acceptGame(`4${BID[five]}`, { sv: `accepterar inbjudan med 3-korts stöd i partnerns 5-korts ${SYM[five]}`, en: `accepts the invitation with 3-card support for partner's 5-card ${SYM[five]}` })
          : decline({ sv: `3-korts stöd i ${SYM[five]} men ingen extra styrka`, en: `3-card support for ${SYM[five]} but no extra strength` })
      }
      return accepts(null)
        ? acceptGame('3NT', { sv: 'accepterar den naturliga inbjudan utan fit', en: 'accepts the natural invitation without a fit' })
        : decline({ sv: 'ingen fit och ingen extra styrka', en: 'no fit and no extra strength' })
    }
    return null
  }

  // ---- Jacoby-transfer (1NT–2♦/2♥) -----------------------------------------
  if (response.rule === 'Jacoby-transfer') {
    const target: Suit = response.call === '2D' ? 'hearts' : 'spades'
    // 3M = inbjudan med 6+ korts högfärg (8–9): 2-korts stöd = säkrad 8-korts fit.
    if (second.call === `3${BID[target]}`) {
      return accepts(target)
        ? acceptGame(`4${BID[target]}`, { sv: `accepterar inbjudan mot partnerns 6+ ${SYM[target]}`, en: `accepts the invitation opposite partner's 6+ ${SYM[target]}` })
        : decline({ sv: `partnerns 6+ ${SYM[target]} till trots – inget extra`, en: `despite partner's 6+ ${SYM[target]} – nothing extra` })
    }
    // 2♦–2♥–2♠ = 5-5 i högfärgerna, inbjudan (8–9): åttakortsfiten är säker, välj
    // den längsta. Maximum → utgång; minimum → pass på 2♠, 3♥ med längre hjärter.
    if (target === 'hearts' && second.call === '2S') {
      const m: Suit = len.spades > len.hearts ? 'spades' : 'hearts'
      if (accepts(m)) return acceptGame(`4${BID[m]}`, { sv: `partnern visade 5-5 i högfärgerna, ${SYM[m]} är min bästa`, en: `partner showed 5-5 in the majors, ${SYM[m]} is my better one` })
      return len.hearts > len.spades
        ? { call: '3H', rule: 'avböjer inbjudan: rättelse', explanation: tx({ sv: `Minimum${svagare ? '' : ' (15)'} – partnern visade 5-5 i högfärgerna och mina hjärter är längre → 3♥ (till spel).`, en: `Minimum${svagare ? '' : ' (15)'} – partner showed 5-5 in the majors and my hearts are longer → 3♥ (to play).` }) }
        : decline({ sv: 'partnern visade 5-5 i högfärgerna, spaderfiten räcker på 2-läget', en: 'partner showed 5-5 in the majors, the spade fit is enough at the two level' })
    }
    // Ny färg på 3-läget = utgångskrav (felrapport #138/#139, 2026-12-08).
    // 2♥–2♠–3♥ är 5-5 i högfärgerna: välj den längsta. Annars 5+ i högfärgen
    // och 4+ i den bjudna: trekortsstödet visas med 3M, utan stöd 3NT.
    if (target === 'spades' && second.call === '3H') {
      const m: Suit = len.spades > len.hearts ? 'spades' : 'hearts'
      return { call: `4${BID[m]}`, rule: 'väljer högfärgsutgång', explanation: tx({ sv: `Partnern visade 5-5 i högfärgerna → 4${SYM[m]} (min längsta).`, en: `Partner showed 5-5 in the majors → 4${SYM[m]} (my longer one).` }) }
    }
    if (/^3[CDHS]$/.test(second.call) && !(target === 'hearts' && second.call === '3S')) {
      return len[target] >= 3
        ? { call: `3${BID[target]}`, rule: 'stöd efter transfer (krav)', explanation: tx({ sv: `Partnern visade 5+ ${SYM[target]} och en sidofärg (utgångskrav); tre kort i ${SYM[target]} → 3${SYM[target]} (trumfen satt, 5-3-fit).`, en: `Partner showed 5+ ${SYM[target]} and a side suit (game forcing); three cards in ${SYM[target]} → 3${SYM[target]} (trumps set, 5-3 fit).` }) }
        : { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Partnern visade 5+ ${SYM[target]} och en sidofärg (utgångskrav); utan 3-stöd → 3NT.`, en: `Partner showed 5+ ${SYM[target]} and a side suit (game forcing); without 3-card support → 3NT.` }) }
    }
    // 2NT = inbjudan med exakt 5-korts högfärg, balanserad: välj färg efter fit.
    if (second.call === '2NT') {
      const fit = len[target] >= 3
      if (accepts(null)) {
        return fit
          ? acceptGame(`4${BID[target]}`, { sv: `accepterar inbjudan och väljer 5-3-fiten i ${SYM[target]}`, en: `accepts the invitation and chooses the 5-3 fit in ${SYM[target]}` })
          : acceptGame('3NT', { sv: `accepterar inbjudan utan 3-stöd i ${SYM[target]}`, en: `accepts the invitation without 3-card support for ${SYM[target]}` })
      }
      // Minimum MED fit: rätta till 3M (5-3-fiten spelar bättre än 2NT).
      if (fit) {
        return { call: `3${BID[target]}`, rule: 'avböjer inbjudan: rättelse',
          explanation: tx({ sv: `Minimum${svagare ? '' : ' (15)'} – avböjer men rättar till 5-3-fiten i ${SYM[target]} → 3${SYM[target]}.`, en: `Minimum${svagare ? '' : ' (15)'} – declines but corrects to the 5-3 fit in ${SYM[target]} → 3${SYM[target]}.` }) }
      }
      return decline({ sv: 'ingen fit och ingen extra styrka', en: 'no fit and no extra strength' })
    }
    return null
  }

  return null
}
