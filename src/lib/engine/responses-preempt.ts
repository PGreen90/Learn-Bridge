// Budmotorns svar på partnerns spärröppning på 3- eller 4-läget (7+/8+ korts
// färg, svag). Härlett ur systemboken §4.6. Svararen är KAPTEN och beslutar
// oftast direkt – pass är vanligast.
//
//   1. respondToPreempt          – svararens bud (pass, höjning, ny färg, 3NT)
//   2. openerRebidAfterPreemptNewSuit – öppnarens svar på krav-ny-färg
//
// Avgränsning: 4NT (1430 RKC) och cue-bid mot slam hör till §6 (slamverktyg,
// punkt 17–18) och tas där – tills dess passar/avslutar svararen.

import type { Hand, Rank, Suit } from '../../types/bridge'
import { hcp, isBalanced, lengths } from './hand'
import type { ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const rankOf = (s: Suit) => RANK.indexOf(s)
const SUIT_OF_CALL: Record<string, Suit> = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' }
const isMajor = (s: Suit) => s === 'hearts' || s === 'spades'

/** Tolkar en spärröppning ("3H" → hearts, level 3). null om det inte är en spärr. */
export function preemptOf(call: string): { suit: Suit; level: number } | null {
  const m = call.match(/^([34])(C|D|H|S)$/)
  return m ? { suit: SUIT_OF_CALL[m[2]], level: parseInt(m[1], 10) } : null
}

/** Grov stopp-koll för NT: A, Kx, Qxx eller J10xx. */
function hasStopper(hand: Hand, suit: Suit): boolean {
  const ranks = hand.filter((c) => c.suit === suit).map((c) => c.rank)
  const n = ranks.length
  const has = (r: Rank) => ranks.includes(r)
  if (has('A')) return true
  if (has('K') && n >= 2) return true
  if (has('Q') && n >= 3) return true
  if (has('J') && has('10') && n >= 4) return true
  return false
}

/** Har färgen en yttre topphonnör (A eller K)? Grund för "feature"-visning. */
function topHonor(hand: Hand, suit: Suit): boolean {
  const ranks = hand.filter((c) => c.suit === suit).map((c) => c.rank)
  return ranks.includes('A') || ranks.includes('K')
}

/** Längsta sidofärgen (≠ trumf) med minst `min` kort; lika → högst rankad. */
function longestSide(len: Record<Suit, number>, opened: Suit, min: number): Suit | null {
  let best: Suit | null = null
  for (const s of RANK) {
    if (s === opened || len[s] < min) continue
    if (best === null || len[s] > len[best] || (len[s] === len[best] && rankOf(s) > rankOf(best))) best = s
  }
  return best
}

function levelAbove(suit: Suit, refSuit: Suit, refLevel: number): number {
  return rankOf(suit) > rankOf(refSuit) ? refLevel : refLevel + 1
}

// === 1. Svararens svar på en spärröppning ==================================

/** Vad svarar man på partnerns spärröppning 3X/4X? Systembok §4.6. */
export function respondToPreempt(hand: Hand, opened: Suit, level: number): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const support = len[opened]
  const sym = SYM[opened]
  const bid = BID[opened]
  const pass: ResponseResult = { call: 'P', rule: 'spärr-pass', explanation: tx({ sv: `Ingen utgång → pass (spärren är redan högt).`, en: `No game → Pass (the preempt is already high).` }) }

  // 4-läget: nästan ingen plats. Slam via 4NT/cue tas i §6 → tills dess pass.
  if (level >= 4) return pass

  // 3-läget. Krav-värden för att flytta: ~16+ hp.
  if (p < 16) {
    // Utgång ändå med stark fit i högfärg (lång trumf täcker svaghet).
    if (isMajor(opened) && support >= 4 && p >= 13) {
      return { call: `4${bid}`, rule: 'höjning till utgång', explanation: tx({ sv: `13+ hp med lång fit → 4${sym} (utgång).`, en: `13+ HCP with a long fit → 4${sym} (game).` }) }
    }
    return pass
  }

  // 16+ : kaptenen letar utgång.
  // Fit i öppnarens högfärg → utgång.
  if (isMajor(opened) && support >= 2) {
    return { call: `4${bid}`, rule: 'höjning till utgång', explanation: tx({ sv: `16+ hp med fit → 4${sym} (utgång).`, en: `16+ HCP with a fit → 4${sym} (game).` }) }
  }
  // Egen stark 5+ sidofärg → ny färg, krav 1 rond.
  const side = longestSide(len, opened, 5)
  if (side) {
    const lvl = levelAbove(side, opened, 3)
    return { call: `${lvl}${BID[side]}`, rule: 'ny färg (krav)', explanation: tx({ sv: `16+ hp med 5+ ${SYM[side]} → ${lvl}${SYM[side]} (naturlig, krav 1 rond).`, en: `16+ HCP with 5+ ${SYM[side]} → ${lvl}${SYM[side]} (natural, forcing one round).` }) }
  }
  // 3NT till spel: stopp i sidofärgerna, räknar med öppnarens långa färg.
  const sideSuits = RANK.filter((s) => s !== opened)
  // Felrapport #148 (ägarbeslut 2026-12-16): över 3♣/3♦ bygger 3NT på att
  // partnerns färg GÅR — honnör (A/K/Q) och minst två kort i den, och stopp i
  // alla tre sidofärgerna. Annars står spärren bäst själv.
  if (!isMajor(opened)) {
    const ranks = hand.filter((c) => c.suit === opened).map((c) => c.rank)
    const honnör = ranks.includes('A') || ranks.includes('K') || ranks.includes('Q')
    if (support >= 2 && honnör && sideSuits.every((s) => hasStopper(hand, s))) {
      return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `16+ hp, honnör i ${sym} och stopp i sidofärgerna → 3NT (öppnarens långfärg ger stick).`, en: `16+ HCP, an honor in ${sym} and side-suit stoppers → 3NT (opener's long suit provides tricks).` }) }
    }
    return pass
  }
  if (isBalanced(hand) || sideSuits.every((s) => hasStopper(hand, s) || len[s] <= 2)) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `16+ hp med stopp i sidofärgerna → 3NT (öppnarens långfärg ger stick).`, en: `16+ HCP with side-suit stoppers → 3NT (opener's long suit provides tricks).` }) }
  }
  return pass
}

// === 2. Öppnarens svar på krav-ny-färg =====================================

/**
 * Öppnarens återbud efter svararens krav-ny-färg över en spärr. §4.6.
 * `responderLevel` = nivån svararen bjöd den nya färgen på (standard: billigaste
 * nivån; en människa kan hoppa, t.ex. 3♣–4♦, och återbudet måste ligga över).
 */
export function openerRebidAfterPreemptNewSuit(hand: Hand, opened: Suit, newSuit: Suit, responderLevel = levelAbove(newSuit, opened, 3)): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const pass = (why: string): ResponseResult => ({ call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `${why} → pass.`, en: `${why} → Pass.` }) })

  // Stöd (3+) i svararens färg → sätt utgång (eller passa om den redan är nådd).
  if (len[newSuit] >= 3) {
    const gameLevel = isMajor(newSuit) ? 4 : 5
    if (responderLevel >= gameLevel) return pass(tx({ sv: `stöd i ${SYM[newSuit]}, utgång redan nådd`, en: `support in ${SYM[newSuit]}, game already reached` }))
    return { call: `${gameLevel}${BID[newSuit]}`, rule: 'rebid: stöd', explanation: tx({ sv: `3+ stöd i ${SYM[newSuit]} → ${gameLevel}${SYM[newSuit]} (utgång).`, en: `3+ support in ${SYM[newSuit]} → ${gameLevel}${SYM[newSuit]} (game).` }) }
  }

  // Maximum spärr (~9–11) UTAN stöd → visa en "feature" (yttre A/K) i en sidofärg
  // som ryms billigast över svararens bud och under egen utgång (systembok §4.6).
  // Visas upp-the-line (billigaste sidofärg med A/K, samma nivå = högre rankad än
  // svararens färg). Minimum eller ingen billig feature → rebjuden färg nedan.
  const ownGameForFeature = isMajor(opened) ? 4 : 5
  if (p >= 9 && responderLevel < ownGameForFeature) {
    for (const s of RANK) {
      if (s === opened || s === newSuit) continue
      if (rankOf(s) <= rankOf(newSuit)) continue // bara samma nivå (ingen dyr hopp-feature)
      if (topHonor(hand, s)) {
        return { call: `${responderLevel}${BID[s]}`, rule: 'rebid: feature', explanation: tx({ sv: `Maximum spärr, yttre honnör i ${SYM[s]} → ${responderLevel}${SYM[s]} (feature, visar sidohonnör).`, en: `Maximum preempt, outside honor in ${SYM[s]} → ${responderLevel}${SYM[s]} (feature, shows a side honor).` }) }
      }
    }
  }

  // Ingen passning: rebjuda egen färg billigast om det ryms under/på utgång.
  const ownLevel = rankOf(opened) > rankOf(newSuit) ? responderLevel : responderLevel + 1
  const ownGame = isMajor(opened) ? 4 : 5
  if (ownLevel <= ownGame) {
    return { call: `${ownLevel}${BID[opened]}`, rule: 'rebid: egen färg', explanation: tx({ sv: `Minimum, ingen passning → ${ownLevel}${SYM[opened]} (rebjuden färg).`, en: `Minimum, no fit → ${ownLevel}${SYM[opened]} (rebids own suit).` }) }
  }
  return pass(tx({ sv: 'minimum, inget bättre', en: 'minimum, nothing better' }))
}
