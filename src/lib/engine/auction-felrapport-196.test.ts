// FACIT — felrapport #196 (2026-12-23, avsändare Oliver, Veckans stjärntävling
// nr 7 giv 9). Ordagrant: "Visar 5hj på ess fråga placerad i ruter, jag sitter
// på 4 key cards." Rätt bud enligt rapporten: "Partner ska visa 5kl på ess
// fråga."
// Auktionen: 1♦–1♠–2♠–3♦–4♦–4NT. Förklaringen av 4NT sa "essfråga med ruter som
// trumf" (§6.1: den senast äkta bjudna färgen), men Nord (bot) räknade
// nyckelkorten i spader (♠K + ♦A = 2 utan dam → 5♥). Människan räknade i ruter
// som förklaringen sa, och hamnade i 7♠ två bet. Före fixen svarade motorn 5♥
// (visat med sond 2026-12-25). Svaret räknas nu i den färg förklaringen anger.
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const D196 = {
  id: 'rapport-196', board: 9, dealer: 'N', vulnerability: 'none',
  hands: { N: parseHand('S:KJ85 H:84 D:AJ82 C:K86'), E: parseHand('S:2 H:QJ976 D:Q76 C:9532'), S: parseHand('S:AQT64 H:A D:K953 C:A74'), W: parseHand('S:973 H:KT532 D:T4 C:QJT') },
} as unknown as Deal
const H = (s: string): ResolvedCall[] => s.split(' ').map((b, i) => ({ seat: seatAt('N', i), bid: b as Bid }) as ResolvedCall)
const FORE = '1D P 1S P 2S P 3D P 4D P 4NT'

describe('#196 — svaret på essfrågan räknas i den färg förklaringen anger', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D196.hands[s]))
    expect(hp).toEqual([12, 5, 17, 6])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D196.hands[s]).toHaveLength(13)
  })
  it('förklaringen av 4NT anger ruter som trumf', () => {
    const h = H(FORE)
    expect(meaningOf(h, h.length - 1).text).toMatch(/ruter som trumf/)
  })
  it('rapportens giv: Nord visar ETT nyckelkort i ruter (5♣) — inte 5♥', () => {
    const t = decideCallTraced(D196, H(`${FORE} P`), 'N').call
    expect(t.bid).toBe('5C')
  })
  it('svarets förklaring och svaret säger samma färg', () => {
    const h = H(`${FORE} P 5C`)
    expect(meaningOf(h, h.length - 1).text).toMatch(/ruter som trumf/)
  })
})
