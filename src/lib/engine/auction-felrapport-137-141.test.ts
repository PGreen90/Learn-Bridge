// FACIT — felrapport #137 + #141 (samma giv, Syd giv, alla i zon). Hp räknade
// med kod: 22 · 6 · 11 · 1 = 40. Ägarbeslut 2026-12-08 (§7.9, §6.4):
//  a) 2♣–2♦–(2♥): 2NT = 22–24, 3NT = 25–27, sedan 2NT-systemet som ostört.
//  b) 2♣–3♦–(3♥): 4♦ med stöd som ostört; X bara utan stöd. Efter X: 6NT med
//     11+ och stopp (33 ihop), annars pass.
//  c) 1♦–(1♥)–X–P–1NT: Gerber som ostört.
import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const D: Deal['hands'] = {
  N: parseHand('S:AT84 H:KQJ D:KQ73 C:AK'), E: parseHand('S:KJ2 H:8 D:T65 C:QT9754'),
  S: parseHand('S:Q76 H:A96 D:AJ982 C:62'), W: parseHand('S:953 H:T75432 D:4 C:J83'),
}
const hist = (dealer: Seat, a: string) => a.split(' ').map((bid, k) => ({ seat: ORDER[(ORDER.indexOf(dealer) + k) % 4], bid }) as ResolvedCall)
const bud = (dealer: Seat, a: string, hand?: string): string => {
  const h = hist(dealer, a)
  const seat = ORDER[(ORDER.indexOf(dealer) + h.length) % 4]
  const hands = hand ? { ...D, [seat]: parseHand(hand) } : D
  return decideCall({ id: 'fr137', board: 7, dealer, vulnerability: 'all', hands }, h, seat).bid
}
const betyder = (dealer: Seat, a: string) => { const h = hist(dealer, a); return meaningOf(h, h.length - 1) }

describe('felrapport #137/#141 – de stör efter 2♣ och svar', () => {
  it('händerna räknade med kod', () => {
    expect(ORDER.map((s) => hcp(D[s]))).toEqual([22, 6, 11, 1])
    for (const s of ORDER) expect(D[s]).toHaveLength(13)
  })
  it('a) 22 → 2NT, 25 → 3NT', () => {
    expect(bud('N', '2C P 2D 2H')).toBe('2NT')
    expect(bud('N', '2C P 2D 2H', 'S:AQT4 H:KQJ D:KQ73 C:AK')).toBe('2NT') // 24
    expect(bud('N', '2C P 2D 2H', 'S:AKT4 H:KQJ D:KQ73 C:AK')).toBe('3NT') // 25
  })
  it('a) sedan 2NT-systemet: samma bud som ostört, hela vägen', () => {
    for (const f of ['2NT P', '2NT P 3C P', '2NT P 3C P 3D P', '2NT P 3D P', '2NT P 3H P']) {
      expect(bud('N', `2C P 2D 2H ${f}`), f).toBe(bud('N', `2C P 2D P ${f}`))
    }
    expect(bud('N', '2C P 2D 2H 2NT P', 'S:J9752 H:63 D:K82 C:642')).toBe('3H')
  })
  it('a) förklaringen säger 22–24, och 3♣ är Puppet Stayman', () => {
    expect(betyder('N', '2C P 2D 2H 2NT').text).toContain('22–24')
    expect(betyder('N', '2C P 2D 2H 2NT P 3C').text).toContain('Puppet')
  })
  it('a) jämn hand utan stopp → X som tvingar (§7.9), svararen bjuder', () => {
    expect(bud('N', '2C P 2D 2H', 'S:AKQ4 H:72 D:AKQ3 C:AK4')).toBe('X')
    expect(bud('N', '2C P 2D 2H X P', 'S:J975 H:63 D:K82 C:6432')).not.toBe('P')
    expect(betyder('N', '2C P 2D 2H X').forcing).toBe('krav-1-rond')
  })
  it('b) fyra ruter → 4♦, och linjen fortsätter som ostört', () => {
    expect(bud('N', '2C P 3D 3H')).toBe('4D')
    expect(bud('N', '2C P 3D 3H 4D P')).toBe(bud('N', '2C P 3D P 4D P'))
    expect(bud('N', '2C P 3D 3H 4D P 4NT P')).toBe(bud('N', '2C P 3D P 4D P 4NT P'))
  })
  it('b) utan stöd straffdubblar öppnaren som förut', () => {
    expect(bud('N', '2C P 3D 3H', 'S:AQT4 H:AKQ7 D:K3 C:AQ4')).toBe('X')
  })
  it('b) efter X: 11 med hjärterstopp → 6NT, svagare eller utan stopp → pass', () => {
    expect(bud('N', '2C P 3D 3H X P')).toBe('6NT')
    expect(bud('N', '2C P 3D 3H X P', 'S:Q76 H:A96 D:KJ982 C:62')).toBe('P')
    expect(bud('N', '2C P 3D 3H X P', 'S:A76 H:964 D:AJ982 C:Q2')).toBe('P')
  })
  it('c) 1♦–(1♥)–X–P–1NT: 22 → 4♣, hela dialogen', () => {
    expect(bud('S', '1D 1H X P 1NT P')).toBe('4C')
    expect(bud('S', '1D 1H X P 1NT P 4C P')).toBe('4S') // två ess
    expect(bud('S', '1D 1H X P 1NT P 4C P 4S P')).toBe('6NT')
    expect(bud('S', '1D 1H X P 1NT P 4C P 4S P 6NT P')).toBe('P')
  })
  it('c) 20 → 4NT (öppnaren 6NT med 13+), 16 → 3NT som förut', () => {
    expect(bud('S', '1D 1H X P 1NT P', 'S:AT84 H:KQJ D:KQ73 C:AJ')).toBe('4NT') // 20
    expect(bud('S', '1D 1H X P 1NT P 4NT P')).toBe('P')
    expect(bud('S', '1D 1H X P 1NT P 4NT P', 'S:Q7 H:A96 D:AK98 C:J652')).toBe('6NT')
    expect(bud('S', '1D 1H X P 1NT P', 'S:AT84 H:KQJ D:K973 C:K6')).toBe('3NT')
  })
  it('c) förklaringarna', () => {
    expect(betyder('S', '1D 1H X P 1NT P 4C').rule).toBe('Gerber')
    expect(betyder('S', '1D 1H X P 1NT P 4C P 4S').text).toContain('2 ess')
    expect(betyder('S', '1D 1H X P 1NT P 4NT').rule).toBe('4NT kvantitativ')
  })
})
