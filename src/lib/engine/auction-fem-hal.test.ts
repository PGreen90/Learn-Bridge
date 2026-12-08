// FACIT — fem hål som sågs under felrapporterna #135–#142 (ägaren 2026-12-08:
// "Laga de fem hålen också"). Systembok §4.3, §7.1, §7.4.
import { describe, expect, it } from 'vitest'
import type { Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const hist = (a: string) => a.split(' ').map((bid, i) => ({ seat: ORDER[i % 4], bid }) as ResolvedCall)
/** Budet med `hand` efter auktionen (Nord giv). Övriga händer är utfyllnad: motorn läser bara den egna. */
const bud = (hand: string, hp: number, a: string): string => {
  const h = hist(a)
  const seat = ORDER[h.length % 4]
  const min = parseHand(hand)
  expect([hcp(min), min.length]).toEqual([hp, 13])
  const x = parseHand('S:432 H:432 D:432 C:5432')
  return decideCall({ id: 'femhal', board: 1, dealer: 'N', vulnerability: 'none', hands: { N: x, E: x, S: x, W: x, [seat]: min } }, h, seat).bid
}
const text = (a: string) => { const h = hist(a); return meaningOf(h, h.length - 1).text }

describe('1. negativ-dubblaren med slamstyrka', () => {
  const N = 'S:AT84 H:KQJ D:KQ73 C:AK'
  it('fit och 31+ ihop → 4NT, sedan efter nyckelkorten', () => {
    expect(bud(N, 22, '1D 2H X P 3D P')).toBe('4NT')
    expect(bud(N, 22, '1D 2H X P 3D P 4NT P 5C P')).toBe('6D')
    expect(bud(N, 22, '1D 2H X P 3D P 4NT P 5D P')).toBe('P')
  })
  it('utan fit: 6NT med 33 ihop', () => expect(bud('S:AT84 H:KQJ D:K7 C:AKQ3', 22, '1D 2H X P 3D P')).toBe('6NT'))
  it('under slamzonen: 3NT som förut', () => expect(bud('S:AQ84 H:A43 D:K5 C:J652', 14, '1D 2H X P 3D P')).toBe('3NT'))
})

describe('2. 1NT–2♦–2♥–2♠ = 5-5, inbjudan', () => {
  const A = '1NT P 2D P 2H P 2S P'
  it('maximum: utgång i den längsta, lika långa → 4♥', () => {
    expect(bud('S:AJ5 H:KQ2 D:KJ7 C:QT98', 16, A)).toBe('4H')
    expect(bud('S:AJ54 H:KQ2 D:KJ7 C:QT9', 16, A)).toBe('4S')
  })
  it('minimum: pass, 3♥ med längre hjärter', () => {
    expect(bud('S:AJ5 H:KJ2 D:KJ7 C:QT98', 15, A)).toBe('P')
    expect(bud('S:A5 H:KJ2 D:KJ75 C:QJT8', 15, A)).toBe('3H')
  })
})

// Samma tre svar ostört över direkt inkliv (3) och när de dubblar vår linje (4).
for (const [namn, a] of [['3. direkt 1NT-inkliv + överföring', '1D 1NT P 2H P 2S P'], ['4. 1NT–2♥–2♠–(X)', '1NT P 2H P 2S X']]) {
  describe(namn, () => {
    it('7 pass · 9 inbjudan · 11 välj utgång', () => {
      expect(bud('S:KT983 H:74 D:T43 C:A65', 7, a)).toBe('P')
      expect(bud('S:KT9832 H:4 D:T43 C:A65', 7, a)).toBe('P')
      expect(bud('S:KT983 H:Q4 D:T4 C:A654', 9, a)).toBe('2NT')
      expect(bud('S:KQ983 H:Q4 D:T4 C:A654', 11, a)).toBe('3NT')
    })
  })
}
describe('3–4. öppnaren/inklivaren svarar', () => {
  it('inklivaren dömer inbjudan', () => expect(bud('S:A5 H:KJ2 D:KJ75 C:KJT8', 16, '1D 1NT P 2H P 2S P 2NT P')).toBe('3NT'))
  it('efter X: 3♠ med tre spader på ny färg, även om den dubblas', () => {
    const N = 'S:AJ5 H:KQ2 D:KJ7 C:QT98'
    expect(bud(N, 16, '1NT P 2H P 2S X 3C P')).toBe('3S')
    expect(bud(N, 16, '1NT P 2H P 2S X 3C X')).toBe('3S')
    expect(bud(N, 16, '1NT P 2H P 2S X 2NT P')).toBe('4S')
    expect(bud(N, 16, '1NT P 2H P 2S X P P')).toBe('P')
  })
  it('förklaringen är den ostörda', () => {
    for (const b of ['2NT', '3C', '3C P 3S']) expect(text(`1NT P 2H P 2S X ${b}`)).toBe(text(`1NT P 2H P 2S P ${b}`))
  })
})

it('5. X av splinterns kortfärg lovar inte korthet', () => {
  const t = text('1H P 3S P 3NT P 4D X')
  expect(t).toContain('längd eller honnörer i ruter')
  expect(t).not.toContain('oftast kort')
})
