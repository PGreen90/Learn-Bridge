// EFTER VÅRT STRAFFPASS — felrapport #187, ägarbeslut 2026-12-22; bok §5.9.
//
//     Väst   Nord   Öst    Syd
//     pass   1♠     2♥     pass
//     pass   X      pass   pass     ← straffpass: dubblingen står
//     3♦     ???                    ← förr 3♠ på "egen 6+ färg" med ♦KQ105
//
// När vår sida öppnade, en av oss dubblade och partnern lät dubblingen stå
// (straffpass) är handen vår. Flyr de till en ny färg t.o.m. 3-läget:
//  · varje dubbling från oss är STRAFF
//  · första hand: X med fyra kort i flyktfärgen, eller tre med två honnörer ·
//    egen 6+ färg med högst singel i flyktfärgen bjuds om (vill inte försvara) ·
//    annars pass = KRAV
//  · sista hand (efter partnerns kravpass) passar aldrig: X med 3+ kort, annars
//    preferens till partnerns färg (2+; på 4-läget fyra kort), annars egen 5+
//    färg, annars X
// De spelar aldrig odubblat under 4-läget.
//
// Ägarbeslut 2027-01-02 (detaljvalen): regeln gäller också när DE öppnade 1 i
// färg och vi dubblade öppningsfärgen (direkt, balanserande eller efter deras
// enkla höjning) — varje upplysningsdubbling från oss som partnern lät stå.
// Dubblingar av konstgjorda bud och av svararens nya färg räknas inte hit.
//
// Läget läses ur auktionen (delas av beslutstabellen och betydelselagret);
// valet görs ur EN hand (ärlig inferens).

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { parseContractBid, PARTNER, SUIT_OF_LETTER } from './auction-facts'
import { cheapestBidIn, legalCalls, prettyBid, SWE_SYM } from './auction-rules'
import { lengths } from './hand'
import type { Kunskap } from './overcall-continuations'
import { side } from './play'
import { tx } from '../../i18n/tx'

export interface EfterStraffpassLäge {
  roll: 'första' | 'sista'
  /** Deras flyktbud. */
  their: { bid: string; strain: string; suit: Suit; level: number }
}

const HONNÖRER = ['A', 'K', 'Q', 'J', 'T']

/** Läget "de flyr efter vårt straffpass" för `seat` — annars null. */
export function efterStraffpassLäge(history: ResolvedCall[], seat: Seat): EfterStraffpassLäge | null {
  const öppning = history.find((c) => parseContractBid(c.bid))
  if (!öppning) return null
  const ö = parseContractBid(öppning.bid)!
  if (ö.level !== 1) return null
  const deÖppnade = side(öppning.seat) !== side(seat)
  if (deÖppnade && ö.strain === 'NT') return null
  // Senaste straffpasset: vår X, deras pass, partnerns pass.
  let sp = -1
  for (let i = history.length - 3; i >= 0; i--) {
    if (history[i].bid === 'X' && side(history[i].seat) === side(seat) && history[i + 1].bid === 'P' && history[i + 2].bid === 'P') { sp = i + 2; break }
  }
  if (sp < 0) return null
  // Dubblingen gällde ett färgbud från dem.
  const dubblat = [...history.slice(0, sp - 1)].reverse().find((c) => parseContractBid(c.bid))
  if (!dubblat || side(dubblat.seat) === side(seat) || parseContractBid(dubblat.bid)!.strain === 'NT') return null
  // De öppnade: bara dubblingen av öppningsfärgen själv (1x eller höjningen 2x)
  // är säkert en upplysningsdubbling av ett naturligt bud.
  if (deÖppnade) {
    const d = parseContractBid(dubblat.bid)!
    if (d.strain !== ö.strain || d.level > 2) return null
  }
  const sedan = history.slice(sp + 1)
  // Sedan dess: de har bjudit, vi har bara passat eller dubblat, ingen redubbling.
  if (sedan.some((c) => c.bid === 'XX' || (side(c.seat) === side(seat) && c.bid !== 'P' && c.bid !== 'X'))) return null
  const flykter = sedan.map((c, i) => ({ c, i })).filter((x) => parseContractBid(x.c.bid))
  if (flykter.length === 0) return null
  const sista = flykter[flykter.length - 1]
  const tb = parseContractBid(sista.c.bid)!
  if (tb.strain === 'NT' || tb.level > 3) return null
  const efter = sedan.slice(sista.i + 1)
  let roll: EfterStraffpassLäge['roll']
  if (efter.length === 0) roll = 'första'
  else if (efter.length === 2 && efter.every((c) => c.bid === 'P')) roll = 'sista'
  else return null
  return { roll, their: { bid: sista.c.bid, strain: tb.strain, suit: SUIT_OF_LETTER[tb.strain], level: tb.level } }
}

/**
 * Partnern straffdubblade deras flykt (läget ovan) och nästa hand passade: jag
 * sitter kvar. Utan den här spärren läste svarsraderna dubblingen som en ny
 * upplysning och tog ut den.
 */
export function sitterKvarEfterStraffdubbling(history: ResolvedCall[], seat: Seat): Kunskap | null {
  const n = history.length
  if (n < 2 || history[n - 1].bid !== 'P' || history[n - 2].bid !== 'X' || history[n - 2].seat !== PARTNER[seat]) return null
  const l = efterStraffpassLäge(history.slice(0, n - 2), PARTNER[seat])
  if (!l) return null
  return {
    call: 'P', rule: 'efter straffpass: sitter kvar',
    explanation: tx({ sv: `Partnerns dubbling av ${prettyBid(l.their.bid as Bid)} är straff (vi lät vår förra dubbling stå) → pass.`, en: `Partner's double of ${prettyBid(l.their.bid as Bid)} is for penalty (we left our previous double in) → Pass.` }),
  }
}

/** Valet efter vårt straffpass, ur EN hand. */
export function efterStraffpassVal(hand: Hand, history: ResolvedCall[], seat: Seat): Kunskap | null {
  const l = efterStraffpassLäge(history, seat)
  if (!l) return null
  const legal = legalCalls(history, seat)
  if (!legal.includes('X' as Bid)) return null
  const len = lengths(hand)
  const iDeras = len[l.their.suit]
  const honnörer = hand.filter((c) => c.suit === l.their.suit && HONNÖRER.includes(c.rank)).length
  const deras = prettyBid(l.their.bid as Bid)
  const dSym = SWE_SYM[l.their.strain]
  const theirStrains = new Set(history.filter((c) => side(c.seat) !== side(seat)).map((c) => parseContractBid(c.bid)?.strain).filter(Boolean))
  const budI = (strain: string, maxNivå = 3): Bid | null => {
    const b = cheapestBidIn(history, seat, strain)
    return b && legal.includes(b) && parseContractBid(b)!.level <= maxNivå ? b : null
  }
  const färger = (who: Seat) => [...new Set(history.filter((c) => c.seat === who).map((c) => parseContractBid(c.bid)?.strain).filter((s): s is string => !!s && s !== 'NT' && !theirStrains.has(s)))]

  if (l.roll === 'första') {
    if (iDeras >= 4 || (iDeras === 3 && honnörer >= 2)) return {
      call: 'X', rule: 'efter straffpass: straffdubbling',
      explanation: tx({ sv: `Vi lät vår dubbling stå för straff och de flyr till ${deras}: ${iDeras} kort${iDeras === 3 ? ' med två honnörer' : ''} i ${dSym} → X (straff).`, en: `We left our double in for penalty and they run to ${deras}: ${iDeras} cards${iDeras === 3 ? ' with two honors' : ''} in ${dSym} → X (penalty).` }),
    }
    if (iDeras <= 1) for (const st of färger(seat)) {
      const b = budI(st)
      if (b && len[SUIT_OF_LETTER[st]] >= 6) return {
        call: b, rule: 'efter straffpass: bjuder egen färg',
        explanation: tx({ sv: `De flyr till ${deras}: ${iDeras === 0 ? 'renons' : 'singel'} i ${dSym} och ${len[SUIT_OF_LETTER[st]]} ${SWE_SYM[st]} → ${prettyBid(b)} (vill hellre spela än försvara).`, en: `They run to ${deras}: ${iDeras === 0 ? 'void' : 'singleton'} in ${dSym} and ${len[SUIT_OF_LETTER[st]]} ${SWE_SYM[st]} → ${prettyBid(b)} (would rather play than defend).` }),
      }
    }
    return {
      call: 'P', rule: 'efter straffpass: kravpass',
      explanation: tx({ sv: `Vi lät vår dubbling stå för straff och de flyr till ${deras}: för lite i ${dSym} för att dubbla själv → pass (krav). Partnern dubblar eller bjuder — de spelar aldrig odubblat.`, en: `We left our double in for penalty and they run to ${deras}: too little in ${dSym} to double myself → Pass (forcing). Partner doubles or bids — they never play undoubled.` }),
    }
  }
  // Sista hand efter partnerns kravpass: aldrig pass.
  if (iDeras < 3) {
    for (const st of färger(PARTNER[seat])) {
      // Preferens: två kort räcker t.o.m. 3-läget; på 4-läget krävs fyra
      // (ägarbeslut 2027-01-02 — förr X "utan bättre bud" på två små).
      const b = budI(st, 4)
      if (b && len[SUIT_OF_LETTER[st]] >= (parseContractBid(b)!.level === 4 ? 4 : 2)) return {
        call: b, rule: 'efter straffpass: bjuder i stället för att dubbla',
        explanation: tx({ sv: `Partnerns pass över ${deras} är krav: bara ${iDeras} kort i ${dSym}, men ${len[SUIT_OF_LETTER[st]]} i partnerns ${SWE_SYM[st]} → ${prettyBid(b)} (preferens).`, en: `Partner's pass over ${deras} is forcing: only ${iDeras} cards in ${dSym}, but ${len[SUIT_OF_LETTER[st]]} in partner's ${SWE_SYM[st]} → ${prettyBid(b)} (preference).` }),
      }
    }
    for (const st of ['S', 'H', 'D', 'C'].filter((s) => !theirStrains.has(s)).sort((a, b) => len[SUIT_OF_LETTER[b]] - len[SUIT_OF_LETTER[a]])) {
      const b = budI(st)
      if (b && len[SUIT_OF_LETTER[st]] >= 5) return {
        call: b, rule: 'efter straffpass: bjuder i stället för att dubbla',
        explanation: tx({ sv: `Partnerns pass över ${deras} är krav: bara ${iDeras} kort i ${dSym} och ${len[SUIT_OF_LETTER[st]]} ${SWE_SYM[st]} → ${prettyBid(b)}.`, en: `Partner's pass over ${deras} is forcing: only ${iDeras} cards in ${dSym} and ${len[SUIT_OF_LETTER[st]]} ${SWE_SYM[st]} → ${prettyBid(b)}.` }),
      }
    }
  }
  return {
    call: 'X', rule: 'efter straffpass: straffdubbling',
    explanation: tx({ sv: `Partnerns pass över ${deras} är krav${iDeras >= 3 ? ` och jag har ${iDeras} kort i ${dSym}` : ' och jag har inget bättre bud'} → X (straff). De spelar aldrig odubblat.`, en: `Partner's pass over ${deras} is forcing${iDeras >= 3 ? ` and I hold ${iDeras} cards in ${dSym}` : ' and I have no better bid'} → X (penalty). They never play undoubled.` }),
  }
}
