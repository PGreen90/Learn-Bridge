// GERBER STÖRD AV ETT INKLIV (felrapport #194, ägarbeslut 2026-12-23, §6.4).
// Vår sidas 4♣ är Gerber och motståndaren direkt efter frågan kliver in på
// 4-läget (4♦/4♥/4♠). Svaren räknas då från inklivet — ägarens struktur,
// "fokus på slammen, inte på att dubbla motståndet":
//
//   pass = 0 ess · X = 1 ess · billigaste budet = 2 · nästa steg = 3 · steget därefter = 4
//
// Frågaren läser svaret och placerar som i ostörd Gerber (4 sang stannar när
// två ess saknas · 5♣ kungfråga · 6 sang). Han passar aldrig ut deras inkliv
// och straffpassar aldrig X — båda är svar, inte förslag.
//
// EN läsare för beslutstabellen (auction-decide.ts, raden *gerber-störd*) och
// betydelselagret (auction-meaning.ts), så bud och förklaring aldrig går isär.
// Läser bara auktionen; frågan om 4♣ ÄR Gerber ställs till betydelselagret via
// `arGerber`.

import type { Hand, Seat } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { countAces } from './slam'
import { gerberTurn } from './nt-slam'
import type { SlamBid, SlamTurn } from './slam-auction'
import { tx } from '../../i18n/tx'

const PARTNER: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' }
const STRAINS = ['C', 'D', 'H', 'S', 'NT']
const rang = (bid: string): number => {
  const m = /^([1-7])(C|D|H|S|NT)$/.exec(bid)
  return m ? (Number(m[1]) - 1) * 5 + STRAINS.indexOf(m[2]) : -1
}
const budAv = (r: number): string => `${Math.floor(r / 5) + 1}${STRAINS[r % 5]}`
const INKLIV = ['4D', '4H', '4S']
/** Ostörda Gerber-svaret för samma antal ess — så frågarens räkning kan delas med `gerberTurn`. */
const OSTORT = ['4D', '4H', '4S', '4NT']

export interface StordGerber {
  /** Den som frågade 4♣. */
  asker: Seat
  /** Platsen för 4♣ i auktionen; inklivet står på +1, svaret på +2. */
  idx: number
  inkliv: string
  /** Svarsbuden i ordning: index = antal ess (0 = P, 1 = X, 2–4 = stegen över inklivet). */
  svar: string[]
  /** Antal ess svaret visade — null så länge svaret inte är avgivet. */
  ess: number | null
  /** Vår sidas bud efter svaret (frågarens placering, kungsvaret …), pass borträknade. */
  efter: ResolvedCall[]
}

/**
 * Läget "Gerber störd av ett inkliv" ur auktionen, eller null. Efter svaret
 * får motståndarna bara passa — bjuder de igen gäller inte strukturen längre.
 */
export function stordGerber(history: ResolvedCall[], arGerber: (idx: number) => boolean): StordGerber | null {
  let idx = -1
  for (let i = history.length - 2; i >= 1; i--) if (history[i].bid === '4C') { idx = i; break }
  if (idx < 0 || !INKLIV.includes(history[idx + 1].bid)) return null
  const asker = history[idx].seat
  if (history[idx + 1].seat === PARTNER[asker] || history[idx + 1].seat === asker) return null
  const inkliv = history[idx + 1].bid
  const r = rang(inkliv)
  const svar = ['P', 'X', budAv(r + 1), budAv(r + 2), budAv(r + 3)]
  const svarCall = history[idx + 2]
  let ess: number | null = null
  if (svarCall) {
    ess = svar.indexOf(svarCall.bid)
    if (ess < 0) return null
  }
  const rest = history.slice(idx + 3)
  if (rest.some((c) => c.seat !== asker && c.seat !== PARTNER[asker] && c.bid !== 'P')) return null
  if (rest.some((c) => c.bid === 'X' || c.bid === 'XX')) return null
  if (!arGerber(idx)) return null
  return { asker, idx, inkliv, svar, ess, efter: rest.filter((c) => (c.seat === asker || c.seat === PARTNER[asker]) && c.bid !== 'P') }
}

/** Svaret på den störda frågan ur egen hand. */
export function svaraStordGerber(hand: Hand, g: StordGerber): SlamTurn {
  const a = countAces(hand)
  const call = g.svar[a]
  const ink = g.inkliv.replace('D', '♦').replace('H', '♥').replace('S', '♠')
  const vad = a === 0 ? tx({ sv: 'pass', en: 'Pass' }) : a === 1 ? 'X' : call
  return {
    role: 'öppnare', call, rule: 'Gerber',
    explanation: tx({
      sv: `${a} ess → ${vad}. De störde Gerber med ${ink}: pass = 0 ess, X = 1, billigaste budet = 2, nästa steg = 3.`,
      en: `${a} ${a === 1 ? 'ace' : 'aces'} → ${vad}. They overcalled ${ink} over Gerber: Pass = 0 aces, X = 1, cheapest bid = 2, next step = 3.`,
    }),
  }
}

/**
 * En tur i den störda dialogen EFTER svaret, ur EN hand: frågarens placering,
 * partnerns pass på den, kungfrågan och dess svar. Räkningen är ostörd Gerbers
 * (`gerberTurn`) — bara svaret översätts, och stoppet flyttas dit det är lagligt.
 */
export function stordGerberTur(seat: Seat, hand: Hand, partnerMin: number, g: StordGerber): SlamTurn | null {
  if (g.ess === null) return null
  const jagFragar = seat === g.asker
  const svarBud = g.svar[g.ess]
  if (g.efter.length === 0) {
    if (!jagFragar) return null
    // Fyra ess hos partnern (steget över 3 ess): alla ess finns, kungfrågan ryms inte → 6 sang.
    if (g.ess === 4) return { role: 'svarare', call: '6NT', rule: 'slamavslut', explanation: tx({ sv: 'alla ess → 6NT.', en: 'all the aces → 6NT.' }) }
    const t = gerberTurn('svarare', hand, partnerMin, [{ role: 'svarare', call: '4C' }, { role: 'öppnare', call: OSTORT[g.ess] }])
    if (!t) return null
    const tak = Math.max(rang(g.inkliv), rang(svarBud))
    if (t.rule === 'Gerber: stannar' && rang('4NT') <= tak) {
      // 4 sang är redan passerat: partnerns eget 4 sang-svar passas, annars 5 sang.
      const stopp = svarBud === '4NT' ? 'P' : '5NT'
      return { ...t, call: stopp, explanation: tx({ sv: `två ess saknas → stannar (${stopp === 'P' ? 'pass på 4NT' : '5NT'}).`, en: `two aces missing → stops (${stopp === 'P' ? 'Pass on 4NT' : '5NT'}).` }) }
    }
    if (t.call === '5C' && rang('5C') <= tak) return { role: 'svarare', call: '6NT', rule: 'slamavslut', explanation: tx({ sv: 'alla ess → 6NT.', en: 'all the aces → 6NT.' }) }
    return t
  }
  const sofar: SlamBid[] = [
    { role: 'svarare', call: '4C' }, { role: 'öppnare', call: OSTORT[Math.min(g.ess, 3)] },
    ...g.efter.map((c): SlamBid => ({ role: c.seat === g.asker ? 'svarare' : 'öppnare', call: c.bid })),
  ]
  return gerberTurn(jagFragar ? 'svarare' : 'öppnare', hand, partnerMin, sofar)
}
