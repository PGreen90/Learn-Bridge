// Felrapport #181, del 2 (ägarbeslut 2026-12-21): öppnarens svar på partnerns
// upplysningsdubbling över deras 2-lägesinkliv på vår svaga tvåa, när öppnaren har
// HÖGST TVÅ kort i båda partnerns färger. Förr: "längsta av dem" = 3♣ på två kort.
// Nu: 2NT med stopp i deras färg, annars egen färg igen. Dubblaren tar ut 2NT med
// en femkortsfärg (lika → den billigare), passar annars.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'

const giv = (dealer: Seat, zon: string, h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(h[s])])) as Deal['hands']
  const summa = (['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)
  expect(summa).toBe(40)
  for (const s of ['N', 'E', 'S', 'W'] as Seat[]) expect(hands[s]).toHaveLength(13)
  return { dealer, vulnerability: zon, hands } as unknown as Deal
}
const auktion = (dealer: Seat, bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)
const bud = (deal: Deal, a: string, seat: Seat) => decideCallTraced(deal, auktion('S', a), seat)

const deal181 = giv('S', 'all', {
  N: 'S:K83 H:AQ872 D:- C:QJT53', E: 'S:52 H:K4 D:T6532 C:8762',
  S: 'S:QJ6 H:J5 D:AJ9874 C:94', W: 'S:AT974 H:T963 D:KQ C:AK',
})

describe('öppnarens svar med 2-2 i partnerns färger (felrapport #181)', () => {
  it('med stopp i deras färg → 2NT', () => {
    const t = bud(deal181, '2D 2S X P', 'S')
    expect(t.call.bid).toBe('2NT')
    expect(t.call.rule).toBe('svar på negativ dubbling: 2NT')
  })

  it('utan stopp → egen färg igen (3♦)', () => {
    const d = giv('S', 'all', {
      N: 'S:K83 H:AQ872 D:- C:QJT53', E: 'S:QJ H:K4 D:T6532 C:8762',
      S: 'S:652 H:J5 D:AJ9874 C:94', W: 'S:AT974 H:T963 D:KQ C:AK',
    })
    const t = bud(d, '2D 2S X P', 'S')
    expect(t.call.bid).toBe('3D')
    expect(t.call.rule).toBe('svar på negativ dubbling: egen färg')
    expect(bud(d, '2D 2S X P 3D P', 'N').call.bid).toBe('P')
  })

  it('med tre kort i en av färgerna gäller regeln som förut (3♥)', () => {
    const d = giv('S', 'all', {
      N: 'S:K83 H:AQ872 D:- C:QJT53', E: 'S:52 H:K4 D:T6532 C:8762',
      S: 'S:QJ H:J53 D:AJ9874 C:94', W: 'S:AT9764 H:T96 D:KQ C:AK',
    })
    const t = bud(d, '2D 2S X P', 'S')
    expect(t.call.bid).toBe('3H')
    expect(t.call.rule).toBe('svar på negativ dubbling')
  })

  it('dubblaren med 5-5 tar ut 2NT i den billigare färgen, öppnaren passar', () => {
    const t = bud(deal181, '2D 2S X P 2NT P', 'N')
    expect(t.call.bid).toBe('3C')
    expect(t.call.rule).toBe('negativ-dubblaren tar ut 2NT')
    const u = bud(deal181, '2D 2S X P 2NT P 3C P', 'S')
    expect(u.call.bid).toBe('P')
    expect(u.källa).not.toBe('pass (ingen regel)')
  })

  it('dubblaren med 4-4 passar 2NT', () => {
    const d = giv('S', 'all', {
      N: 'S:K832 H:AQ87 D:5 C:QJT5', E: 'S:5 H:K42 D:T632 C:87632',
      S: 'S:QJ6 H:J5 D:AJ9874 C:94', W: 'S:AT974 H:T963 D:KQ C:AK',
    })
    const t = bud(d, '2D 2S X P 2NT P', 'N')
    expect(t.call.bid).toBe('P')
    expect(t.källa).not.toBe('pass (ingen regel)')
  })

  it('betydelsen läses ur auktionen', () => {
    const a = auktion('S', '2D 2S X P 2NT P 3C')
    expect(meaningOf(a, 4).rule).toBe('svar på negativ dubbling: 2NT')
    expect(meaningOf(a, 4).text).not.toContain('18–19')
    expect(meaningOf(a, 6).rule).toBe('negativ-dubblaren tar ut 2NT')
    expect(meaningOf(auktion('S', '2D 2S X P 3D'), 4).rule).toBe('svar på negativ dubbling: egen färg')
  })
})
