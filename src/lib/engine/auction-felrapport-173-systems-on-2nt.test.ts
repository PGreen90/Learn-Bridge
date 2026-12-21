// Felrapport #173, ägarbeslut 2026-12-21 (§7.7): systems on efter vårt 2NT-inkliv
// över deras svaga tvåa gäller ÄVEN det balanserande 2NT:t (12–15) och ÄVEN när
// de dubblar 2NT (då bara överföringarna, som flykt). Förr gällde det bara det
// direkta, odubblade inklivet — Nord satt kvar i 2NT dubblat med sex hjärter.
// Gränserna ligger tre hp högre mot det balanserande inklivet: utgångsvärden
// 11+ (direkt 9+), sexkortsfärg till utgång 8+ (direkt 5+). Ingen super-accept
// i balansering eller efter dubbling.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Hand, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { hcp } from './hand'
import { decideCallTraced } from './auction-live'
import { decideFromTable } from './auction-decide'
import { auctionFacts } from './auction-facts'
import { meaningOf } from './auction-meaning'

const auktion = (bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt('W', i), bid: b as Bid }) as ResolvedCall)
/** Tabellens bud för stolen i tur (giv Väst) med handen `hand`. */
const val = (hand: string, bud: string) => {
  const h = auktion(bud)
  const p = parseHand(hand) as Hand
  expect(p).toHaveLength(13)
  return { call: decideFromTable(p, auctionFacts(h, seatAt('W', h.length)), false)?.call, hp: hcp(p) }
}

describe('systems on efter 2NT-inklivet: balansering och efter dubbling (#173)', () => {
  const H = { N: 'S:93 H:KJT732 D:Q98 C:94', E: 'S:52 H:A84 D:KJT7 C:AJ72', S: 'S:KJ4 H:Q9 D:A652 C:Q653', W: 'S:AQT876 H:65 D:43 C:KT8' }
  const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(H[s as keyof typeof H])])) as Deal['hands']
  const deal = { dealer: 'W', vulnerability: 'ns', hands } as unknown as Deal

  it('#173: Nord flyr 2NT dubblat med överföring, Syd fullföljer, Nord passar 3♥', () => {
    expect((['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)).toBe(40)
    const n = decideCallTraced(deal, auktion('2S P P 2NT X'), 'N').call
    expect(n.bid).toBe('3D')
    expect(n.rule).toBe('2NT-inkliv: transfer')
    const s = decideCallTraced(deal, auktion('2S P P 2NT X 3D P'), 'S').call
    expect(s.bid).toBe('3H')
    expect(decideCallTraced(deal, auktion('2S P P 2NT X 3D P 3H P'), 'N').call.bid).toBe('P')
  })

  it('#173 utan dubblingen: Nord överför ändå (balanserande 2NT, systems on)', () => {
    expect(decideCallTraced(deal, auktion('2S P P 2NT P'), 'N').call.bid).toBe('3D')
  })

  it('balansering: 11+ hp med trekorts högfärg → 3♣ Puppet; utan → 3NT; 10 hp → pass', () => {
    const a = val('S:K93 H:QJ2 D:984 C:AJ73', '2D P P 2NT P')
    expect(a.hp).toBe(11)
    expect(a.call?.bid).toBe('3C')
    const b = val('S:K9 H:Q2 D:J984 C:AJ732', '2D P P 2NT P')
    expect(b.hp).toBe(11)
    expect(b.call?.bid).toBe('3NT')
    const c = val('S:K93 H:QJ2 D:984 C:KJ73', '2D P P 2NT P')
    expect(c.hp).toBe(10)
    expect(c.call?.bid ?? 'P').toBe('P')
  })

  it('efter dubbling: bara överföringarna — värden utan femkorts högfärg bjuder varken 3♣ eller 3NT', () => {
    const a = val('S:K93 H:QJ2 D:984 C:AJ73', '2D P P 2NT X')
    expect(['3C', '3NT']).not.toContain(a.call?.bid ?? 'P')
    expect(val('S:KJ932 H:Q2 D:984 C:J73', '2D P P 2NT X').call?.bid).toBe('3H')
  })

  it('direkt inkliv dubblat: överföringen gäller som flykt', () => {
    expect(val('S:93 H:KJT73 D:Q98 C:942', '2S 2NT X').call?.bid).toBe('3D')
  })

  it('fullföljning: ingen super-accept i balansering eller efter dubbling; kvar direkt odubblat', () => {
    const max15 = 'S:KJ4 H:Q92 D:AK52 C:Q65'
    expect(hcp(parseHand(max15))).toBe(15)
    expect(val(max15, '2S P P 2NT P 3D P').call?.bid).toBe('3H')
    const max17 = 'S:KJ4 H:Q92 D:AK52 C:KJ5'
    expect(hcp(parseHand(max17))).toBe(17)
    expect(val(max17, '2S 2NT P 3D P').call?.bid).toBe('4H')
    expect(val(max17, '2S 2NT X 3D P').call?.bid).toBe('3H')
  })

  it('advancerns ombud: sexkortsfärg till utgång kräver 5+ hp direkt, 8+ i balansering', () => {
    const svag = val('S:93 H:JT7532 D:Q98 C:94', '2S 2NT P 3D P 3H P')
    expect(svag.hp).toBe(3)
    expect(svag.call?.bid).toBe('P')
    const fem = val('S:93 H:KJ7532 D:J98 C:94', '2S 2NT P 3D P 3H P')
    expect(fem.hp).toBe(5)
    expect(fem.call?.bid).toBe('4H')
    const sex = val('S:93 H:KJT732 D:Q98 C:94', '2S P P 2NT P 3D P 3H P')
    expect(sex.hp).toBe(6)
    expect(sex.call?.bid).toBe('P')
    const atta = val('S:93 H:KJT732 D:K98 C:J4', '2S P P 2NT P 3D P 3H P')
    expect(atta.hp).toBe(8)
    expect(atta.call?.bid).toBe('4H')
  })

  it('budförklaringen: 3♦ efter dubblat balanserande 2NT läses som överföring', () => {
    const h = [...auktion('2S P P 2NT X'), { seat: 'N', bid: '3D' } as ResolvedCall]
    expect(meaningOf(h, 5).rule).toBe('2NT-inkliv: transfer')
  })
})
