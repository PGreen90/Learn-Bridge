// Öppnarens preferens efter överföring + svararens andra färg i konkurrens
// (felrapport #183, ägarbeslut 2026-12-21, §4.3).
//   1NT – (P) – 2♦/2♥ – (P) – 2♥/2♠ – (P) – P – (balansering) – P – (P) – 3x – (P) – ?
// Svararen passade den fullföljda överföringen (svag hand) och bjuder efter deras
// balansering en ANDRA färg på 3-läget: fem i överföringsfärgen, fyra+ i den nya.
// Öppnaren väljer: minst lika många kort i överföringsfärgen → 3 i den (preferens),
// fler i andra färgen → pass. Inget hopp, ingen inbjudan — svararen är begränsad.
// Allt läses ur auktionen + den egna handen (ärlig inferens).

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { PARTNER, SUIT_OF_LETTER } from './auction-facts'
import { legalCalls, SWE_SYM } from './auction-rules'
import { lengths } from './hand'
import { side } from './play'
import { tx } from '../../i18n/tx'

type L = 'C' | 'D' | 'H' | 'S'
const RANG: Record<L, number> = { C: 0, D: 1, H: 2, S: 3 }

export interface TransferPreferensLäge {
  opener: Seat
  responder: Seat
  /** Överföringsfärgen (svararens visade femkortsfärg). */
  major: 'H' | 'S'
  /** Svararens andra färg, eller null om den inte är bjuden än. */
  andra: L | null
  /** Antal bud i auktionen fram till och med svararens andra färg (index + 1). */
  andraIndex: number | null
}

/**
 * Läget ur buden: vårt 1NT som första bud, ostörd överföring som fullföljs och
 * passas, sedan deras balansering som passas runt till svararen. `us` = en stol
 * på öppnarsidan. null = inte det här läget.
 */
export function transferPreferensLäge(history: ResolvedCall[], us: Seat): TransferPreferensLäge | null {
  const i = history.findIndex((c) => c.bid !== 'P')
  if (i < 0 || history[i].bid !== '1NT' || side(history[i].seat) !== side(us)) return null
  const b = history.slice(i).map((c) => c.bid as string)
  // 1NT P 2♦/2♥ P 2♥/2♠ P P <balansering> P P <3x>
  const major = b[2] === '2D' && b[4] === '2H' ? 'H' : b[2] === '2H' && b[4] === '2S' ? 'S' : null
  if (!major || b[1] !== 'P' || b[3] !== 'P' || b[5] !== 'P' || b[6] !== 'P') return null
  if (!b[7] || b[7] === 'P' || b[8] !== 'P' || b[9] !== 'P') return null
  const opener = history[i].seat
  const bas = { opener, responder: PARTNER[opener], major } as const
  if (b.length === 10) return { ...bas, andra: null, andraIndex: null }
  const m = /^3([CDHS])$/.exec(b[10])
  const deras = /^\d([CDHS])$/.exec(b[7])?.[1]
  if (!m || m[1] === major || m[1] === deras || RANG[m[1] as L] > RANG[major]) return null
  return { ...bas, andra: m[1] as L, andraIndex: i + 11 }
}

/** Öppnarens val direkt efter svararens andra färg (deras pass emellan), annars null. */
export function transferPreferens(hand: Hand, history: ResolvedCall[], seat: Seat): ResolvedCall | null {
  const l = transferPreferensLäge(history, seat)
  if (!l || !l.andra || seat !== l.opener) return null
  if (history.length !== l.andraIndex! + 1 || history[history.length - 1].bid !== 'P') return null
  const len = lengths(hand)
  const iM = len[SUIT_OF_LETTER[l.major] as Suit]
  const iA = len[SUIT_OF_LETTER[l.andra] as Suit]
  const M = SWE_SYM[l.major], A = SWE_SYM[l.andra]
  const bud = `3${l.major}` as Bid
  if (iM >= iA && legalCalls(history, seat).includes(bud)) {
    return {
      seat, bid: bud, rule: 'transfer: preferens',
      explanation: tx({
        sv: `Partnern har visat fem ${M} (överföringen) och fyra+ ${A}, svag hand. Jag har ${iM} ${M} och ${iA} ${A} → 3${M} (preferens, minst lika många i femkortsfärgen).`,
        en: `Partner has shown five ${M} (the transfer) and four+ ${A}, a weak hand. I hold ${iM} ${M} and ${iA} ${A} → 3${M} (preference, at least as many in the five-card suit).`,
      }),
    }
  }
  return {
    seat, bid: 'P' as Bid, rule: 'pass',
    explanation: tx({
      sv: `Partnern har visat fem ${M} och fyra+ ${A}, svag hand. Jag har fler ${A} (${iA}) än ${M} (${iM}) → pass, 3${A} spelas.`,
      en: `Partner has shown five ${M} and four+ ${A}, a weak hand. I hold more ${A} (${iA}) than ${M} (${iM}) → Pass, 3${A} is played.`,
    }),
  }
}
