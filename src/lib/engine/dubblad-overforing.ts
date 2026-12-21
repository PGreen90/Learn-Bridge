// Dubblad överföring efter 2NT-inklivet över en svag tvåa (felrapport #173,
// ägarbeslut 2026-12-21, §7.7).
//   2♠ – (P) – P – (2NT) – P – (3♦) – X – (3♥) – 3♠ – (P) – P
// Spärröppnarens partner sitter bakom överföringen. Dubblingen av det konstgjorda
// budet visar VÄRDEN (12+ hp), inte ruter. Öppnaren är då skyldig att bjuda om
// sin färg på 3-läget (lovar inget extra — "vi har bara tävlat hit"), och
// dubblaren passar: värdena räckte inte till utgång.
// Allt läses ur auktionen + den egna handen (ärlig inferens).

import type { Bid, Hand, Seat } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { PARTNER } from './auction-facts'
import { legalCalls, SWE_SYM } from './auction-rules'
import { hcp } from './hand'
import { tx } from '../../i18n/tx'

export interface DubbladÖverföringLäge {
  opener: Seat
  partner: Seat
  /** Spärröppnarens färg. */
  our: 'D' | 'H' | 'S'
  /** Överföringens målfärg (deras). */
  target: 'H' | 'S'
  /** Index för överföringsbudet (3♦/3♥) i auktionen. */
  t: number
}

/** Värdedubblingens golv. */
export const DUBBLAD_ÖVERFÖRING_MIN = 12

/**
 * Läget ur buden: svag tvåa (2♦/2♥/2♠) som första bud, passad runt till deras
 * balanserande 2NT, öppnaren passar, deras överföring (3♦ → hjärter, 3♥ →
 * spader) till en annan färg än öppnarens. null = inte det här läget.
 */
export function dubbladÖverföringLäge(history: ResolvedCall[]): DubbladÖverföringLäge | null {
  const o = history.findIndex((c) => c.bid !== 'P')
  if (o < 0) return null
  const m = /^2([DHS])$/.exec(history[o].bid)
  if (!m) return null
  const b = history.slice(o + 1, o + 6).map((c) => c.bid as string)
  if (b.length < 5 || b[0] !== 'P' || b[1] !== 'P' || b[2] !== '2NT' || b[3] !== 'P') return null
  const target = b[4] === '3D' ? 'H' : b[4] === '3H' ? 'S' : null
  if (!target || target === m[1]) return null
  const opener = history[o].seat
  return { opener, partner: PARTNER[opener], our: m[1] as 'D' | 'H' | 'S', target, t: o + 5 }
}

/** Står `seat` i tur i något av strukturens tre lägen (dubblingen · återbudet · passet)? */
export function dubbladÖverföringSeat(history: ResolvedCall[], seat: Seat): 'dubbla' | 'återbud' | 'pass' | null {
  const l = dubbladÖverföringLäge(history)
  if (!l) return null
  const n = history.length
  if (n === l.t + 1) return seat === l.partner ? 'dubbla' : null
  if (history[l.t + 1].bid !== 'X') return null
  if (n === l.t + 3) return seat === l.opener ? 'återbud' : null
  if (n === l.t + 5 && seat === l.partner && history[l.t + 3].bid === `3${l.our}` && history[l.t + 4].bid === 'P') return 'pass'
  return null
}

/** Budet i strukturen, ur EGEN hand + läget. null = ingen regel här (övriga rader). */
export function dubbladÖverföring(hand: Hand, history: ResolvedCall[], seat: Seat): ResolvedCall | null {
  const fas = dubbladÖverföringSeat(history, seat)
  if (!fas) return null
  const l = dubbladÖverföringLäge(history)!
  const legal = legalCalls(history, seat)
  const vår = SWE_SYM[l.our]
  const deras = SWE_SYM[l.target]
  const överf = l.target === 'H' ? '3♦' : '3♥'
  if (fas === 'dubbla') {
    const p = hcp(hand)
    if (p < DUBBLAD_ÖVERFÖRING_MIN || !legal.includes('X' as Bid)) return null
    return {
      seat, bid: 'X', rule: 'dubblad överföring: värden',
      explanation: tx({
        sv: `${p} hp mot partnerns svaga tvåa → dubbling av deras konstgjorda ${överf} (överföring till ${deras}). Visar värden (${DUBBLAD_ÖVERFÖRING_MIN}+ hp), inte färgen. Partnern bjuder om sin ${vår}.`,
        en: `${p} HCP opposite partner's weak two → double of their artificial ${överf} (transfer to ${deras}). Shows values (${DUBBLAD_ÖVERFÖRING_MIN}+ HCP), not the suit. Partner rebids ${vår}.`,
      }),
    }
  }
  if (fas === 'återbud') {
    const bud = `3${l.our}` as Bid
    if (!legal.includes(bud)) return null // ryms inte på 3-läget → ingen skyldighet
    return {
      seat, bid: bud, rule: 'dubblad överföring: öppnarens återbud',
      explanation: tx({
        sv: `Partnern dubblade deras överföring och visade värden → jag bjuder om min färg, 3${vår}. Skyldighet: lovar varken extra längd eller styrka.`,
        en: `Partner doubled their transfer and showed values → I rebid my suit, 3${vår}. An obligation: promises neither extra length nor strength.`,
      }),
    }
  }
  return {
    seat, bid: 'P', rule: 'pass',
    explanation: tx({
      sv: `Jag visade mina värden med dubblingen och partnern bjöd om sin färg av skyldighet → pass. Värdena räcker inte till utgång mot en svag tvåa.`,
      en: `I showed my values with the double and partner rebid the suit as obliged → Pass. The values are not enough for game opposite a weak two.`,
    }),
  }
}
