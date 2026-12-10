// Punkt 18–20: slamverktyg, systembok §6.1–6.5.
//
//   §6.1  1430 RKC Blackwood   – nyckelkortsfråga (4 ess + trumfkung)
//   §6.1  Trumfdam-fråga       – efter 5♣/5♦-svaret
//   §6.2  Cue-bid (kontrollbud)– billigaste första-rondskontroll uppåt
//   §6.3  Sjöbergs 5NT         – kungfråga (visar VILKEN kung)
//   §6.4  Gerber               – ess-fråga (4♣) över NT, kungfråga (5♣)
//   §6.5  Exclusion Blackwood  – nyckelkort utom esset i renonsfärgen
//
// Dessa är ask/svar-konventioner som lever djupt i en auktion (efter att trumf
// är överenskommen). De är byggda som rena motorfunktioner med egna tester –
// budmotorns "black box"-bitar. Att låta en slumpad auktion växa ända hit kräver
// ett djupare auktionslager (öppnarens/svararens 3:e–4:e bud) som tas separat;
// tills dess anropas de direkt (och av testerna). Nivåplacering antar det vanliga
// fallet: trumf överenskommen, 4NT/cue på 4-läget.

import type { Hand, Suit } from '../../types/bridge'
import { lengths } from './hand'
import type { ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const LETTER: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const rankIdx = (s: Suit) => RANK_ORDER.indexOf(s)
/** Bud med färgsymbol för förklaringstexten ("6C" → "6♣"); NT/pass oförändrade. */
function prettyBid(bid: string): string {
  const m = bid.match(/^([1-7])(C|D|H|S)$/)
  const L: Record<string, string> = { C: '♣', D: '♦', H: '♥', S: '♠' }
  return m ? `${m[1]}${L[m[2]]}` : bid
}

/** Budstege på 5-läget och uppåt (för steg-svar i Exclusion). */
const LADDER = [
  '5C', '5D', '5H', '5S', '5NT',
  '6C', '6D', '6H', '6S', '6NT',
  '7C', '7D', '7H', '7S', '7NT',
]
const callNStepsAbove = (start: string, n: number): string => LADDER[LADDER.indexOf(start) + n]

// === Kortvärderings-hjälpare ===============================================

const hasRank = (hand: Hand, suit: Suit, rank: string) => hand.some((c) => c.suit === suit && c.rank === rank)
export const countAces = (hand: Hand) => hand.filter((c) => c.rank === 'A').length
export const countKings = (hand: Hand) => hand.filter((c) => c.rank === 'K').length

/** Nyckelkort för RKC: de 4 essen + trumfkungen (0–5). */
export function keycards(hand: Hand, trump: Suit): number {
  return countAces(hand) + (hasRank(hand, trump, 'K') ? 1 : 0)
}

/**
 * Trumfdam "räknas" om man HÅLLER den, eller — när det gemensamma är KÄNT — om
 * paret bevisligen har 10+ trumf (`knownCombinedLen` = egen längd + partnerns
 * VISADE längd). Utan känt gemensamt (facit-tvåhandsföraren) står det gamla
 * längd-golvet (5+ egen). Live-prov 2026-09-12: "5+ egen" ensam ANTOG 10+ utan
 * grund — svararen visade en dam paret inte bevisats ha (partnern visade bara
 * 3+). Ärlig inferens kräver bevisad längd, inte ett antagande.
 */
export function hasTrumpQueen(hand: Hand, trump: Suit, knownCombinedLen?: number): boolean {
  if (hasRank(hand, trump, 'Q')) return true
  if (knownCombinedLen !== undefined) return knownCombinedLen >= 10
  return lengths(hand)[trump] >= 5
}

/** Första-rondskontroll i en färg: ess eller renons. */
export function firstRoundControl(hand: Hand, suit: Suit): boolean {
  return hasRank(hand, suit, 'A') || lengths(hand)[suit] === 0
}

// === §6.1 1430 RKC Blackwood ===============================================

/** Svar på 4NT (1430 RKC) givet överenskommen trumf. */
export function respondToRKC(hand: Hand, trump: Suit, knownCombinedLen?: number): ResponseResult {
  const kc = keycards(hand, trump)
  if (kc === 0 || kc === 3) return { call: '5D', rule: '1430 RKC', explanation: tx({ sv: `${kc} nyckelkort → 5♦ (0 eller 3).`, en: `${kc} keycards → 5♦ (0 or 3).` }) }
  if (kc === 1 || kc === 4) return { call: '5C', rule: '1430 RKC', explanation: tx({ sv: `${kc} nyckelkort → 5♣ (1 eller 4).`, en: `${kc} keycards → 5♣ (1 or 4).` }) }
  // kc === 2 || kc === 5
  return hasTrumpQueen(hand, trump, knownCombinedLen)
    ? { call: '5S', rule: '1430 RKC', explanation: tx({ sv: `${kc} nyckelkort MED trumfdam → 5♠.`, en: `${kc} keycards WITH the trump queen → 5♠.` }) }
    : { call: '5H', rule: '1430 RKC', explanation: tx({ sv: `${kc} nyckelkort utan trumfdam → 5♥.`, en: `${kc} keycards without the trump queen → 5♥.` }) }
}

/**
 * Damfrågan (§6.1): billigaste färgbud över ett TVETYDIGT nyckelkortssvar (5♣/5♦)
 * som ligger UNDER stoppbudet 5-trumf. null = ingen fråga finns:
 *  · svaret var 5♥/5♠ — det har redan nekat/visat damen;
 *  · billigaste steget ligger över 5-trumf (hjärter trumf, svar 5♦ → 5♠; all
 *    lågfärgstrumf) — partnern kan då inte neka i 5-trumf, så budet avgör
 *    ingenting och är INTE damfrågan, varken för frågaren eller svararen
 *    (felrapport #95-granskningen).
 */
export function queenAskBid(trump: Suit, answerBid: string): string | null {
  if (answerBid !== '5C' && answerBid !== '5D') return null
  const signoff = `5${LETTER[trump]}`
  const ask = ['5D', '5H', '5S'].find((b) => LADDER.indexOf(b) > LADDER.indexOf(answerBid) && b !== signoff)
  return ask && LADDER.indexOf(ask) < LADDER.indexOf(signoff) ? ask : null
}

/** Fyra nyckelkort, damen okänd och omöjlig att fråga efter: lillslam från så här många KÄNDA trumf (ägarbeslut 2026-10-04). */
export const SLAM_PÅ_FYRA_FRÅN_TRUMF = 8

/** Vad kaptenen gör efter nyckelkortssvaret — ägarens slamtabell (2026-10-02, §6.1). */
export type SlamVal = 'sök-storslam' | 'lillslam' | 'fråga-dam' | 'stanna'

/**
 * ÄGARENS SLAMTABELL (2026-10-02): fråga efter damen när det går.
 *   5 nyckelkort + dam → sök storslam · 5 utan dam → alltid lillslam
 *   4 + dam → alltid lillslam · 4 utan säkrad dam → "sök slam, inget måste":
 *     1. går damen att fråga efter → FRÅGA (svaret avgör: visad → slam, nekad →
 *        stanna; Bricka 14, ägarbeslut 2026-09-12);
 *     2. har svaret redan NEKAT damen (5♥) → stanna;
 *     3. går den inte att fråga efter → lillslam med 8+ KÄNDA trumf (ägarbeslut
 *        2026-10-04: "8 kända trumf räcker"), annars stanna.
 *   färre → stanna.
 * `damSäkrad` = hållen, visad i svaret (5♠) eller bevisad 10-korts fit — med tio
 * trumf i paret räknas damen som hållen, av båda stolarna.
 */
export function slamValEfterSvar(nyckelkort: number, damSäkrad: boolean, kändaTrumf: number, kanFråga: boolean, damNekad = false): SlamVal {
  if (nyckelkort >= 5) return damSäkrad ? 'sök-storslam' : 'lillslam'
  if (nyckelkort === 4) {
    if (damSäkrad) return 'lillslam'
    if (kanFråga) return 'fråga-dam'
    if (damNekad) return 'stanna'
    return kändaTrumf >= SLAM_PÅ_FYRA_FRÅN_TRUMF ? 'lillslam' : 'stanna'
  }
  return 'stanna'
}

/**
 * Svar på trumfdam-frågan (billigaste icke-trumf UNDER 5-trumf efter 5♣/5♦). §6.1.
 * `knownCombinedLen` som i `hasTrumpQueen`: längd ersätter damen bara vid
 * bevisad 10-korts fit (samma ärliga regel som i RKC-svaret).
 */
export function respondToQueenAsk(hand: Hand, trump: Suit, knownCombinedLen?: number): ResponseResult {
  if (!hasTrumpQueen(hand, trump, knownCombinedLen)) {
    return { call: `5${LETTER[trump]}`, rule: 'trumfdam: nej', explanation: tx({ sv: `ingen trumfdam → tillbaka till trumf (5${SYM[trump]}).`, en: `no trump queen → back to trumps (5${SYM[trump]}).` }) }
  }
  // Dam finns: visa billigaste sidokung, annars 5NT (dam utan sidokung).
  const kingSuit = RANK_ORDER.find((s) => s !== trump && hasRank(hand, s, 'K'))
  if (!kingSuit) return { call: '5NT', rule: 'trumfdam: ja, ingen sidokung', explanation: tx({ sv: 'trumfdam men ingen sidokung → 5NT.', en: 'trump queen but no side king → 5NT.' }) }
  const level = rankIdx(kingSuit) > rankIdx(trump) ? 5 : 6
  return { call: `${level}${LETTER[kingSuit]}`, rule: 'trumfdam: ja + kung', explanation: tx({ sv: `trumfdam + kung i ${SYM[kingSuit]} → ${level}${SYM[kingSuit]}.`, en: `trump queen + king in ${SYM[kingSuit]} → ${level}${SYM[kingSuit]}.` }) }
}

// === §6.2 Cue-bid (kontrollbud) ============================================

/**
 * Billigaste första-rondskontroll att cue-budda (uppåt), över ev. redan visad
 * färg. Antar att trumf är överenskommen och att cue-rundan ligger på 4-läget.
 * null = ingen (ny) kontroll att visa → man avstår (passar/avslutar/4NT).
 */
export function cheapestCueBid(hand: Hand, trump: Suit, aboveSuit: Suit | null = null): ResponseResult | null {
  for (const s of RANK_ORDER) {
    if (s === trump) continue
    if (aboveSuit && rankIdx(s) <= rankIdx(aboveSuit)) continue
    if (firstRoundControl(hand, s)) {
      return { call: `4${LETTER[s]}`, rule: 'cue-bid', explanation: tx({ sv: `första-rondskontroll i ${SYM[s]} → 4${SYM[s]}.`, en: `first-round control in ${SYM[s]} → 4${SYM[s]}.` }) }
    }
  }
  return null
}

// === §6.3 Sjöbergs 5NT (kungfråga) =========================================

/** Svar på Sjöbergs 5NT-kungfråga: visar VILKEN kung (billigaste först). §6.3. */
export function respondToKingAsk(hand: Hand, trump: Suit): ResponseResult {
  const kingSuits = RANK_ORDER.filter((s) => s !== trump && hasRank(hand, s, 'K'))
  if (kingSuits.length === 0) return { call: `6${LETTER[trump]}`, rule: 'Sjöberg 5NT', explanation: tx({ sv: `ingen sidokung → 6 i trumf (6${SYM[trump]}).`, en: `no side king → six of trumps (6${SYM[trump]}).` }) }
  if (kingSuits.length >= 2) return { call: `7${LETTER[trump]}`, rule: 'Sjöberg 5NT', explanation: tx({ sv: `två+ användbara kungar → 7 i trumf (7${SYM[trump]}).`, en: `two+ useful kings → seven of trumps (7${SYM[trump]}).` }) }
  const s = kingSuits[0]
  return { call: `6${LETTER[s]}`, rule: 'Sjöberg 5NT', explanation: tx({ sv: `kungen i ${SYM[s]} → 6${SYM[s]}.`, en: `the ${SYM[s]} king → 6${SYM[s]}.` }) }
}

// === §6.4 Gerber (ess-/kungfråga över NT) ==================================

/** Svar på Gerber 4♣ (ess-fråga över naturlig NT). §6.4. */
export function respondToGerber(hand: Hand): ResponseResult {
  const a = countAces(hand)
  if (a === 0 || a === 4) return { call: '4D', rule: 'Gerber', explanation: tx({ sv: `${a} ess → 4♦ (0 eller 4).`, en: `${a} aces → 4♦ (0 or 4).` }) }
  if (a === 1) return { call: '4H', rule: 'Gerber', explanation: tx({ sv: '1 ess → 4♥.', en: '1 ace → 4♥.' }) }
  if (a === 2) return { call: '4S', rule: 'Gerber', explanation: tx({ sv: '2 ess → 4♠.', en: '2 aces → 4♠.' }) }
  return { call: '4NT', rule: 'Gerber', explanation: tx({ sv: '3 ess → 4NT.', en: '3 aces → 4NT.' }) }
}

/** Svar på Gerber-kungfrågan 5♣ (efter ess-svaret). §6.4. */
export function respondToGerberKingAsk(hand: Hand): ResponseResult {
  const k = countKings(hand)
  if (k === 0 || k === 4) return { call: '5D', rule: 'Gerber kungfråga', explanation: tx({ sv: `${k} kungar → 5♦ (0 eller 4).`, en: `${k} kings → 5♦ (0 or 4).` }) }
  if (k === 1) return { call: '5H', rule: 'Gerber kungfråga', explanation: tx({ sv: '1 kung → 5♥.', en: '1 king → 5♥.' }) }
  if (k === 2) return { call: '5S', rule: 'Gerber kungfråga', explanation: tx({ sv: '2 kungar → 5♠.', en: '2 kings → 5♠.' }) }
  return { call: '5NT', rule: 'Gerber kungfråga', explanation: tx({ sv: '3 kungar → 5NT.', en: '3 kings → 5NT.' }) }
}

// === §6.5 Exclusion Blackwood (voidwood) ===================================

/** Nyckelkort för Exclusion: ess (utom renonsfärgens) + trumfkung. */
export function exclusionKeycards(hand: Hand, trump: Suit, voidSuit: Suit): number {
  const aces = hand.filter((c) => c.rank === 'A' && c.suit !== voidSuit).length
  return aces + (hasRank(hand, trump, 'K') ? 1 : 0)
}

/**
 * Svar på Exclusion (hopp till 5-läget i renonsfärgen). Steg-svar (1430-steg)
 * räknat över själva exclusion-budet 5{renonsfärg}. §6.5.
 */
export function respondToExclusion(hand: Hand, trump: Suit, voidSuit: Suit): ResponseResult {
  const kc = exclusionKeycards(hand, trump, voidSuit)
  const q = hasTrumpQueen(hand, trump)
  // Steg: 1=(1/4), 2=(0/3), 3=(2 utan dam), 4=(2 med dam).
  const step = kc === 1 || kc === 4 ? 1 : kc === 0 || kc === 3 ? 2 : q ? 4 : 3
  const call = callNStepsAbove(`5${LETTER[voidSuit]}`, step)
  return { call, rule: 'Exclusion', explanation: tx({ sv: `${kc} nyckelkort (esset i ${SYM[voidSuit]} borträknat)${q ? ' med trumfdam' : ''} → steg ${step} (${prettyBid(call)}).`, en: `${kc} keycards (not counting the ${SYM[voidSuit]} ace)${q ? ' with the trump queen' : ''} → step ${step} (${prettyBid(call)}).` }) }
}
