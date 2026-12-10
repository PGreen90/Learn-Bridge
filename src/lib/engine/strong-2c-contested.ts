// STÖRD STARK 2♣ — öppnaren passar aldrig ut inklivet (felrapport #127,
// ägarbeslut 2026-11-15; docs/budsystem.md §7.9).
//
//     Syd    Väst   Nord   Öst
//     pass   pass   2♣     2♠
//     pass   pass   ???            ← Nord ♠AQ ♥A ♦AKJT964 ♣A85 passade ut 2♠
//
// Hålet: efter 2♣–(inkliv) fanns ingen rad alls — både svararen och öppnaren
// föll till "pass (ingen regel)". Ägarens besked: "2♣-öppnaren får inte passa i
// detta läget. Bjud så naturligt det går, lång färg eller NT. Annars dubbel =
// tvingar partner att bjuda."
//
// Två kunskapsfunktioner, båda ur EN hand + auktionen (ärlig inferens):
//  · `strong2cOpenerActs`  — öppnarens andra tur: färg / sang / X, aldrig pass.
//  · `answerStrong2cDouble` — svararen på den dubblingen: bjuder alltid.
// Svararens FÖRSTA tur över inklivet (pass/X/ny färg) är inte beslutad än och
// lämnas orörd.

import type { Bid, Hand, Suit } from '../../types/bridge'
import { parseContractBid, SUIT_OF_LETTER, type AuctionFacts } from './auction-facts'
import { cheapestBidIn, legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { hcp, isBalanced, lengths } from './hand'
import { hasStopper } from './overcalls'
import type { Kunskap } from './overcall-continuations'
import { openerRebidAfter2C } from './responses-2c'
import { inklivEfter2cSvar } from './stort-som-ostort'
import { side } from './play'
import { tx } from '../../i18n/tx'

const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']

/** Deras senaste kontraktsbud som FÄRG (inte sang) på högst 4-läget — annars null. */
function theirSuitBid(f: AuctionFacts): { suit: Suit; level: number; bid: string } | null {
  const last = f.lastContract
  if (!last || side(last.seat) === side(f.seat)) return null
  const cb = parseContractBid(last.bid)
  if (!cb || cb.strain === 'NT' || cb.level > 4) return null
  return { suit: SUIT_OF_LETTER[cb.strain], level: cb.level, bid: last.bid }
}

/** Vår sidas enda kontraktsbud är 2♣ — eller 2♣ och väntebudet 2♦ före deras inkliv. */
function baraPassEllerVäntebud(f: AuctionFacts): boolean {
  return f.ourContractBids.length === 1 || (f.ourContractBids.length === 2 && inklivEfter2cSvar(f.history)?.svar === '2D')
}

/**
 * Öppnarens stol: jag öppnade 2♣ (vår sidas ENDA kontraktsbud), motståndarna
 * har klivit in i en färg (ev. höjt den), partnern har bara passat, ingen av
 * oss har dubblat, och bara pass ligger på deras senaste bud.
 */
export function strong2cOpenerContestedSeat(f: AuctionFacts): { suit: Suit; level: number; bid: string } | null {
  const open = f.opening
  if (!open || open.seat !== f.seat || open.level !== 2 || open.strain !== 'C') return null
  // Partnern har passat — eller bara lagt väntebudet 2♦ (konstgjort, säger inget
  // om ruter) före inklivet: samma plikt (felrapport #137/#141).
  if (!baraPassEllerVäntebud(f) || f.theirContractBids.length === 0) return null
  if (!f.quietSinceLastContract) return null
  if (f.history.some((c) => side(c.seat) === side(f.seat) && (c.bid === 'X' || c.bid === 'XX'))) return null
  if (f.history.filter((c) => c.seat === f.seat).length !== 1) return null // bara min andra tur
  return theirSuitBid(f)
}

/** Öppnarens andra bud över inklivet: lång färg, sang med stopp, annars X — aldrig pass. */
export function strong2cOpenerActs(hand: Hand, f: AuctionFacts): Kunskap | null {
  const their = strong2cOpenerContestedSeat(f)
  if (!their) return null
  const len = lengths(hand)
  const legal = legalCalls(f.history, f.seat)
  const dSym = SWE_SYM[letterOfSuit(their.suit)]
  const p = hcp(hand)

  // Längsta egna färg (inte deras); vid lika längd den högre.
  const egen = [...RANK_ORDER].reverse().filter((s) => s !== their.suit).sort((a, b) => len[b] - len[a])[0]
  const färgbud = (minLen: number): Kunskap | null => {
    if (len[egen] < minLen) return null
    const bud = cheapestBidIn(f.history, f.seat, letterOfSuit(egen))
    if (!bud) return null
    const nivå = Number(bud[0])
    // Fem kort bjuds högst på 4-läget, sex eller fler även på 5-läget.
    if (nivå > (len[egen] >= 6 ? 5 : 4)) return null
    return {
      call: bud,
      rule: f.ourContractBids.length === 2 ? 'rebid: krav-färg' : 'stört 2♣: egen färg', // efter 2♦: krav som ostört
      explanation: tx({ sv: `2♣-öppnaren passar aldrig ut deras ${prettyBid(their.bid)}: ${len[egen]} ${SWE_SYM[letterOfSuit(egen)]} → ${prettyBid(bud)} (naturligt).`, en: `The 2♣ opener never passes out their ${prettyBid(their.bid)}: ${len[egen]} ${SWE_SYM[letterOfSuit(egen)]} → ${prettyBid(bud)} (natural).` }),
    }
  }
  const sang = (): Kunskap | null => {
    if (!isBalanced(hand) || !hasStopper(hand, their.suit)) return null
    const bud = (p >= 25 ? ['3NT'] : ['2NT', '3NT']).find((b) => legal.includes(b as Bid))
    if (!bud) return null
    return {
      call: bud,
      rule: 'stört 2♣: sang',
      explanation: tx({ sv: `2♣-öppnaren passar aldrig ut deras ${prettyBid(their.bid)}: jämn hand med stopp i ${dSym} → ${bud} (naturligt).`, en: `The 2♣ opener never passes out their ${prettyBid(their.bid)}: balanced hand with a stopper in ${dSym} → ${bud} (natural).` }),
    }
  }

  // "Så naturligt det går, lång färg eller NT": den ojämna handen (eller sex+
  // kort) visar färgen; den jämna med stopp bjuder sang; femkortsfärgen utan
  // stopp bjuds; annars dubbling som tvingar partnern att bjuda.
  const k = (!isBalanced(hand) || len[egen] >= 6 ? färgbud(5) : null) ?? sang() ?? färgbud(5)
  if (k) return k
  if (!legal.includes('X')) return null
  return {
    call: 'X',
    rule: 'stört 2♣: dubbling',
    explanation: tx({ sv: `2♣-öppnaren passar aldrig ut deras ${prettyBid(their.bid)}: ingen lång färg och ingen sang att bjuda → X (tvingar partnern att bjuda).`, en: `The 2♣ opener never passes out their ${prettyBid(their.bid)}: no long suit and no notrump bid available → X (forces partner to bid).` }),
  }
}

/**
 * Svararens stol efter öppnarens dubbling: partnern öppnade 2♣, jag har bara
 * passat, partnerns senaste icke-pass är X på deras färgbud och bara pass har följt.
 */
export function strong2cDoubleToAnswer(f: AuctionFacts): { suit: Suit; level: number; bid: string } | null {
  const open = f.opening
  if (!open || open.seat !== f.partner || open.level !== 2 || open.strain !== 'C') return null
  if (!baraPassEllerVäntebud(f)) return null
  const last = f.lastNonPass
  if (!last || last.seat !== f.partner || last.bid !== 'X') return null
  if (f.history.some((c) => c.seat === f.seat && c.bid !== 'P' && c.bid !== '2D')) return null
  return theirSuitBid(f)
}

/** Svaret på 2♣-öppnarens dubbling: längsta färgen billigast — aldrig pass. */
export function answerStrong2cDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const their = strong2cDoubleToAnswer(f)
  if (!their) return null
  const len = lengths(hand)
  // Längsta färg utanför deras; vid lika längd den som bjuds billigast.
  const kandidater = RANK_ORDER.filter((s) => s !== their.suit)
    .map((s) => ({ s, bud: cheapestBidIn(f.history, f.seat, letterOfSuit(s)) }))
    .filter((x): x is { s: Suit; bud: Bid } => x.bud !== null)
    .sort((a, b) => len[b.s] - len[a.s] || legalCalls(f.history, f.seat).indexOf(a.bud) - legalCalls(f.history, f.seat).indexOf(b.bud))
  const val = kandidater[0]
  if (!val) return null
  return {
    call: val.bud,
    rule: 'svar på 2♣-öppnarens dubbling',
    explanation: tx({ sv: `Partnerns dubbling efter 2♣ tvingar mig att bjuda: längsta färgen (${len[val.s]} ${SWE_SYM[letterOfSuit(val.s)]}) → ${prettyBid(val.bud)}. Lovar ingenting.`, en: `Partner's double after 2♣ forces me to bid: longest suit (${len[val.s]} ${SWE_SYM[letterOfSuit(val.s)]}) → ${prettyBid(val.bud)}. Promises nothing.` }),
  }
}

/**
 * 2♣ – POSITIVT svar i färg – (inkliv), öppnarens tur (felrapport #137/#141,
 * ägarbeslut 2026-12-08): med stöd (3+) höjs partnerns färg precis som ostört —
 * straffdubblingen är bara för handen utan stöd. null = inget stöd, eller så har
 * deras bud tagit höjningen.
 */
export function strong2cOpenerSupports(hand: Hand, f: AuctionFacts): Kunskap | null {
  const l = inklivEfter2cSvar(f.history)
  if (!l || l.opener !== f.seat || f.history.length !== l.inkliv + 1 || !/^[23][CDHS]$/.test(l.svar) || l.svar === '2D') return null
  const k = openerRebidAfter2C(hand, { call: l.svar, rule: '2♣-positivt', explanation: '' })
  if (k.rule !== 'rebid: stöd (GF)' || !legalCalls(f.history, f.seat).includes(k.call as Bid)) return null
  return { call: k.call, rule: k.rule, explanation: k.explanation }
}

/** Svararens tur efter 2♣ – positivt svar – (inkliv) – X (straff, inget stöd) – pass. */
export function strong2cPenaltyXSeat(f: AuctionFacts): Suit | null {
  const l = inklivEfter2cSvar(f.history)
  if (!l || l.svar === '2D' || l.opener !== f.partner) return null
  if (f.history.length !== l.inkliv + 3 || f.history[l.inkliv + 1].bid !== 'X') return null
  return SUIT_OF_LETTER[f.history[l.inkliv].bid[1]]
}

/** 11+ (33 mot visade 22) med stopp i deras färg → 6NT; annars står straffdubblingen. */
export function strong2cAnswersPenaltyX(hand: Hand, f: AuctionFacts): Kunskap | null {
  const suit = strong2cPenaltyXSeat(f)
  if (!suit) return null
  return hcp(hand) >= 11 && hasStopper(hand, suit)
    ? { call: '6NT', rule: 'slamavslut', explanation: tx({ sv: `Minst 33 ihop mot partnerns visade 22 och stopp i ${SWE_SYM[letterOfSuit(suit)]} → 6NT (värt mer än boten).`, en: `At least 33 combined opposite partner's shown 22 and a stopper in ${SWE_SYM[letterOfSuit(suit)]} → 6NT (worth more than the penalty).` }) }
    : { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns dubbling är straff och vi når inte en säker sangslam → pass.`, en: `Partner's double is for penalty and we cannot reach a safe notrump slam → Pass.` }) }
}
