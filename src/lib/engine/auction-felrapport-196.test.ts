// FACIT — felrapport #196 (2026-12-23, avsändare Oliver, Veckans stjärntävling
// nr 7 giv 9). Ordagrant: "Visar 5hj på ess fråga placerad i ruter, jag sitter
// på 4 key cards." Rätt bud enligt rapporten: "Partner ska visa 5kl på ess
// fråga."
// Auktionen: 1♦–1♠–2♠–3♦–4♦–4NT. Förklaringen av 4NT sa "essfråga med ruter som
// trumf", men Nord (bot) räknade nyckelkorten i spader (♠K + ♦A = 2 utan dam →
// 5♥). Människan räknade i ruter som förklaringen sa, och hamnade i 7♠ två bet.
// ÄGARBESLUT 2026-12-26 (rättar Claudes läsning 12-25, som lät frågan gälla
// ruter): spadern är höjd och därmed trumf. 3♦ är ett utgångsförsök, 4♦ ett
// kontrollbud som antar försöket, och 4NT frågar i SPADER. Nords 5♥ var alltså
// rätt svar — felet var förklaringen, som sa ruter. En höjd högfärg viker
// aldrig för en lågfärg som trumf (§6.1).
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

describe('#196 — höjd högfärg är trumf: 4♦ är kontrollbud, 4NT frågar i spader', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D196.hands[s]))
    expect(hp).toEqual([12, 5, 17, 6])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D196.hands[s]).toHaveLength(13)
  })
  it('3♦ förklaras som utgångsförsök, inte som en ny färg', () => {
    const h = H('1D P 1S P 2S P 3D')
    const t = meaningOf(h, h.length - 1).text
    expect(t).toMatch(/utgångsförsök/)
    expect(t).not.toMatch(/ny färg/)
  })
  it('4♦ förklaras som kontrollbud med spader som trumf', () => {
    const h = H('1D P 1S P 2S P 3D P 4D')
    const m = meaningOf(h, h.length - 1)
    expect(m.rule).toBe('cue-bid')
    expect(m.text).toMatch(/Kontrollbud 4♦/)
    expect(m.text).toMatch(/spader är trumf/)
  })
  it('förklaringen av 4NT anger spader som trumf', () => {
    const h = H(FORE)
    expect(meaningOf(h, h.length - 1).text).toMatch(/spader som trumf/)
  })
  it('rapportens giv: Nord visar två nyckelkort utan dam i spader (5♥)', () => {
    const t = decideCallTraced(D196, H(`${FORE} P`), 'N').call
    expect(t.bid).toBe('5H')
  })
  it('svarets förklaring och svaret säger samma färg', () => {
    const h = H(`${FORE} P 5H`)
    expect(meaningOf(h, h.length - 1).text).toMatch(/spader som trumf/)
  })
})
