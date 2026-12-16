// KRAVPASS (forcing pass) — felrapport #155, ägarbeslut 2026-12-16; bok §7.10.
//
//     Syd    Väst   Nord   Öst
//     pass   1♠     3♦     pass
//     pass   3♠     pass   4♥
//     5♦     ???                  ← förr passades offringen ut odubblad
//
// När vår sida öppnade och bjöd utgång FRIVILLIGT och de bjuder över är handen
// vår: vi passar aldrig ut dem odubblade.
//  · första hand: X = straff · pass = krav (lämnar valet till partnern) ·
//    bud = vill spela högre
//  · sista hand (efter partnerns kravpass) passar aldrig: X, eller bjuder
//    vidare med extra längd och korthet i deras färg
// Gäller inte när vår utgång var spärr eller offring: spärröppning, svararens
// direkta hopp till 4 i öppnarens högfärg, eller när de bjöd utgång före oss.
//
// Läget läses ur auktionen (delas av beslutstabellen och betydelselagret);
// valet görs ur EN hand (ärlig inferens).

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { parseContractBid, SUIT_OF_LETTER } from './auction-facts'
import { legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { lengths } from './hand'
import type { Kunskap } from './overcall-continuations'
import { side } from './play'
import { tx } from '../../i18n/tx'

export interface KravpassLäge {
  roll: 'första' | 'sista'
  /** Deras bud över vår utgång. */
  their: { bid: string; suit: Suit; level: number }
  /** Vår utgång och vem av oss som först bjöd dess färg (null = sang). */
  utgång: string
  trumf: Suit | null
  trumfFörst: Seat | null
}

const ärUtgång = (level: number, strain: string) =>
  (strain === 'NT' && level === 3) || ((strain === 'H' || strain === 'S') && level === 4) || ((strain === 'C' || strain === 'D') && level === 5)
const minstUtgång = (level: number, strain: string) =>
  (strain === 'NT' && level >= 3) || ((strain === 'H' || strain === 'S') && level >= 4) || ((strain === 'C' || strain === 'D') && level >= 5)

/** Kravpassläget för `seat` givet auktionen hittills — annars null. */
export function kravpassLäge(history: ResolvedCall[], seat: Seat): KravpassLäge | null {
  const bud = history.map((c, i) => ({ c, i, cb: parseContractBid(c.bid) })).filter((x) => x.cb)
  if (bud.length < 3) return null
  const öppning = bud[0]
  if (side(öppning.c.seat) !== side(seat)) return null
  // Bara riktiga öppningar: 1-läget, 2♣ och 2NT — inte svaga tvåor eller spärrar.
  const ö = öppning.cb!
  if (!(ö.level === 1 || (ö.level === 2 && (ö.strain === 'C' || ö.strain === 'NT')))) return null

  const sista = bud[bud.length - 1]
  if (side(sista.c.seat) === side(seat)) return null
  const våra = bud.filter((x) => side(x.c.seat) === side(seat))
  const vår = våra[våra.length - 1]
  if (vår.i > sista.i || !ärUtgång(vår.cb!.level, vår.cb!.strain)) return null
  const tb = sista.cb!
  if (tb.strain === 'NT') return null
  // Deras bud över utgången är det enda sedan vi bjöd den.
  if (bud.filter((x) => x.i > vår.i).length !== 1) return null
  // De bjöd utgång före oss → vår utgång kan vara tävlan eller offring.
  if (bud.some((x) => x.i < vår.i && side(x.c.seat) !== side(seat) && minstUtgång(x.cb!.level, x.cb!.strain))) return null
  // Spärrhöjningen: svararens direkta hopp till 4 i öppnarens högfärg.
  if (våra.length === 2 && vår.c.seat !== öppning.c.seat && vår.cb!.strain === ö.strain && ö.level === 1 && (ö.strain === 'H' || ö.strain === 'S')) return null
  // Ingen av oss har dubblat mellan utgången och nu.
  const sedan = history.slice(sista.i + 1)
  let roll: KravpassLäge['roll']
  if (sedan.length === 0) roll = 'första'
  else if (sedan.length === 2 && sedan.every((c) => c.bid === 'P')) roll = 'sista'
  else return null
  if (history.slice(vår.i + 1, sista.i).some((c) => c.bid !== 'P')) return null

  const trumf = vår.cb!.strain === 'NT' ? null : SUIT_OF_LETTER[vår.cb!.strain]
  const först = trumf ? våra.find((x) => x.cb!.strain === vår.cb!.strain)!.c.seat : null
  return { roll, their: { bid: sista.c.bid, suit: SUIT_OF_LETTER[tb.strain], level: tb.level }, utgång: vår.c.bid, trumf, trumfFörst: först }
}

/** Vårt bud ett steg över deras, i vår trumf — bara på 5-läget (aldrig slam på chans). */
function vidare(l: KravpassLäge, history: ResolvedCall[], seat: Seat): Bid | null {
  if (!l.trumf) return null
  const b = `5${letterOfSuit(l.trumf)}` as Bid
  return legalCalls(history, seat).includes(b) ? b : null
}

/** Valet i kravpassläget, ur EN hand. */
export function kravpassVal(hand: Hand, history: ResolvedCall[], seat: Seat): Kunskap | null {
  const l = kravpassLäge(history, seat)
  if (!l) return null
  const len = lengths(hand)
  const iDeras = len[l.their.suit]
  const dSym = SWE_SYM[letterOfSuit(l.their.suit)]
  const deras = prettyBid(l.their.bid)
  const tSym = l.trumf ? SWE_SYM[letterOfSuit(l.trumf)] : ''
  const kanDubbla = legalCalls(history, seat).includes('X')
  // "Extra längd": ett kort mer än jag lovat — sex om jag själv bjöd färgen
  // först, fyra om jag stödde partnerns färg.
  const extra = l.trumf ? len[l.trumf] >= (l.trumfFörst === seat ? 6 : 4) : false
  const upp = vidare(l, history, seat)

  if (l.roll === 'första') {
    if (iDeras === 0 && extra && upp) {
      return { call: upp, rule: 'kravpass: bjuder vidare', explanation: tx({ sv: `Vi bjöd utgång och de bjuder över med ${deras}: renons i ${dSym} och ${len[l.trumf!]} ${tSym} → ${prettyBid(upp)} (vill spela högre).`, en: `We bid game and they bid on with ${deras}: void in ${dSym} and ${len[l.trumf!]} ${tSym} → ${prettyBid(upp)} (wants to play higher).` }) }
    }
    if (iDeras <= 1) {
      return { call: 'P', rule: 'kravpass', explanation: tx({ sv: `Vi bjöd utgång och de bjuder över med ${deras}: ${iDeras === 0 ? 'renons' : 'singel'} i ${dSym} → pass (krav). Partnern dubblar eller bjuder vidare — vi passar aldrig ut dem odubblade.`, en: `We bid game and they bid on with ${deras}: ${iDeras === 0 ? 'void' : 'singleton'} in ${dSym} → Pass (forcing). Partner doubles or bids on — we never pass them out undoubled.` }) }
    }
    if (!kanDubbla) return null
    return { call: 'X', rule: 'kravpass: straffdubbling', explanation: tx({ sv: `Vi bjöd utgång och de bjuder över med ${deras}: ${iDeras} kort i ${dSym}, inget som talar för att bjuda högre → X (straff).`, en: `We bid game and they bid on with ${deras}: ${iDeras} cards in ${dSym}, nothing that suggests bidding higher → X (penalty).` }) }
  }
  // Sista hand efter partnerns kravpass: aldrig pass.
  if (iDeras <= 1 && extra && upp) {
    return { call: upp, rule: 'kravpass: bjuder vidare', explanation: tx({ sv: `Partnerns pass över ${deras} är krav: ${iDeras === 0 ? 'renons' : 'singel'} i ${dSym} och ${len[l.trumf!]} ${tSym} (extra längd) → ${prettyBid(upp)}.`, en: `Partner's pass over ${deras} is forcing: ${iDeras === 0 ? 'void' : 'singleton'} in ${dSym} and ${len[l.trumf!]} ${tSym} (extra length) → ${prettyBid(upp)}.` }) }
  }
  if (!kanDubbla) return null
  return { call: 'X', rule: 'kravpass: straffdubbling', explanation: tx({ sv: `Partnerns pass över ${deras} är krav och jag har inget extra att bjuda vidare på → X (straff). Vi passar aldrig ut dem odubblade.`, en: `Partner's pass over ${deras} is forcing and I have nothing extra to bid on with → X (penalty). We never pass them out undoubled.` }) }
}
