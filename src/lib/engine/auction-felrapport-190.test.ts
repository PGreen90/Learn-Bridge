// FACIT FÖRE FIX — felrapport #190 (2026-12-22, avsändare ThomasS45, Veckans
// stjärntävling nr 7 giv 3). Ordagrant:
//   "När svarshanden bjuder 3 kl bör öh acceptera kl som trumf . Sh skulle nog
//    friffat i HJ direkt
//    Omöjlig att stoppa i tid"
// Auktionen: P–P–1♥–P–1♠–P–2♦–P–3♣ från en PASSAD hand. Motorn läste 3♣ som
// "ny färg, krav 1 rond" och öppnaren rebjöd 3♥ (tre bet). Ägarbeslut
// 2026-12-23 (§5.2): en passad hand kan inte ha utgångskrav — dess nya färg i
// andra ronden är naturlig och ej krav, och öppnaren PASSAR 3♣.
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const giv = (n: string): Deal => ({
  id: 'rapport-190', board: 3, dealer: 'S', vulnerability: 'none',
  hands: { N: parseHand(n), E: parseHand('S:QT8 H:JT987 D:AJT5 C:4'), S: parseHand('S:KJ732 H:Q D:- C:QJT8765'), W: parseHand('S:A654 H:K5 D:9872 C:K93') },
})
const H = (s: string): ResolvedCall[] => {
  let seat: Seat = 'S'
  return s.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
}
const D190 = giv('S:9 H:A6432 D:KQ643 C:A2')
const PASSAD = 'P P 1H P 1S P 2D P 3C P'

describe('#190 — passad hands nya färg är naturlig och ej krav', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D190.hands[s]))
    expect(hp).toEqual([13, 8, 9, 10])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D190.hands[s]).toHaveLength(13)
  })
  it('3♣ förklaras som naturligt och ej krav', () => {
    const h = H(PASSAD)
    const m = meaningOf(h, 8)
    expect(m.forcing).toBe('ej-krav')
    expect(m.text).toMatch(/passad hand/)
  })
  it('rapportens giv: öppnaren passar 3♣ — inte 3♥', () => {
    expect(decideCallTraced(D190, H(PASSAD), 'N').call.bid).toBe('P')
  })
  it('motvikt: opassad hand — 3♣ är fortfarande krav, öppnaren passar inte', () => {
    const d: Deal = { ...D190, dealer: 'N' }
    let seat: Seat = 'N'
    const h = '1H P 1S P 2D P 3C P'.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
    expect(meaningOf(h, 6).forcing).not.toBe('ej-krav')
    expect(decideCallTraced(d, h, 'N').call.bid).not.toBe('P')
  })
})
