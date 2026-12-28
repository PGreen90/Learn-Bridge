// FACIT FÖRE FIX — fynd under splintertaket (2026-12-28). Öppnaren tar över
// som kapten efter den tvetydiga splintern (#189) och frågar 4NT direkt efter
// kortfärgssvaret: 1♥–3♠–3NT–4♦–4NT. Trumfläsaren `slamAskTrump` tog då "den
// senast bjudna färgen" = KORTFÄRGEN (4♦ är ett konstgjort svar på reläet), så
// svaret räknades i ruter och öppnaren placerade lillslammen i 6♦ — mot
// partnerns singel. Trumfen är satt av splintern: öppningsfärgen.
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { auctionFacts } from './auction-facts'
import { decideCallTraced } from './auction-live'
import { hcp } from './hand'
import { slamAskTrump } from './slam-answer-continuations'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const GIV = {
  id: 'splinter-rkc', board: 2, dealer: 'E', vulnerability: 'ns',
  hands: { N: parseHand('S:JT9764 H:75 D:932 C:T9'), E: parseHand('S:A8 H:AKQ42 D:AQT C:652'), S: parseHand('S:Q2 H:96 D:KJ8654 C:Q87'), W: parseHand('S:K53 H:JT83 D:7 C:AKJ43') },
} as unknown as Deal
const H = (s: string, dealer: Seat = 'E'): ResolvedCall[] => s.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)
const bud = (s: string, seat: Seat) => decideCallTraced(GIV, H(s), seat).call.bid

describe('essfrågan efter splinterreläet gäller öppningsfärgen, inte kortfärgen', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(GIV.hands[s]))
    expect(hp).toEqual([1, 19, 8, 12])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(GIV.hands[s]).toHaveLength(13)
  })
  it('vägen dit: splinter, relä, kortfärg, öppnaren frågar', () => {
    expect(bud('1H P', 'W')).toBe('3S')
    expect(bud('1H P 3S P', 'E')).toBe('3NT')
    expect(bud('1H P 3S P 3NT P', 'W')).toBe('4D')
    expect(bud('1H P 3S P 3NT P 4D P', 'E')).toBe('4NT')
  })
  it('båda läser hjärter som trumf i essfrågan', () => {
    const h = H('1H P 3S P 3NT P 4D P 4NT P')
    expect(slamAskTrump(auctionFacts(h, 'W'))).toBe('hearts')
    const s = H('1S P 3H P 3S P 4C P 4NT P')
    expect(slamAskTrump(auctionFacts(s, 'W'))).toBe('spades')
  })
  it('öppnaren räknar nyckelkorten i hjärter — aldrig 6♦', () => {
    expect(bud('1H P 3S P 3NT P 4D P 4NT P', 'W')).toBe('5C') // ♣A = 1 nyckelkort
    // Öst: ♠A ♥A ♥K ♦A = 4 i hjärter + partnerns 1 = alla fem → kungfrågan
    // (§6.3). Med ruter som trumf räknades ♥K bort → "ett saknas" → 6♦.
    expect(bud('1H P 3S P 3NT P 4D P 4NT P 5C P', 'E')).toBe('5NT')
    expect(bud('1H P 3S P 3NT P 4D P 4NT P 5C P 5NT P', 'W')).toBe('7H') // ♠K + ♣K
    expect(bud('1H P 3S P 3NT P 4D P 4NT P 5C P 5NT P 7H P', 'E')).toBe('P')
  })
  it('deras kontraktsbud före splintern → ingen splintertrumf', () => {
    const h = H('1H 2C 3S P 3NT P 4D P 4NT P')
    expect(slamAskTrump(auctionFacts(h, 'W'))).not.toBe('hearts')
  })
})
