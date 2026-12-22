// Felrapport #185 (Green, ägarbeslut 2026-12-22): 1♦–(2♣)–X–(3♣)–?
// Öppnaren med 4-4 i de objudna högfärgerna dubblar = "välj högfärg" (förr 3♥,
// som riskerar en 4-3 när partnern har spadern). Negativ-dubblaren svarar med
// sin fyrkorts högfärg FÖRST — även över deras redubbling (förr pass utan regel
// → 3♣ redubblat blev slutbud).
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'

const giv = (h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(h[s])])) as Deal['hands']
  expect((['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)).toBe(40)
  for (const s of ['N', 'E', 'S', 'W'] as Seat[]) expect(hands[s]).toHaveLength(13)
  return { dealer: 'E', vulnerability: 'ns', hands } as unknown as Deal
}
const auktion = (bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt('E', i), bid: b as Bid }) as ResolvedCall)
const bud = (deal: Deal, a: string, seat: Seat) => decideCallTraced(deal, auktion(a), seat)

const deal185 = giv({
  N: 'S:Q843 H:J93 D:832 C:KQ8', E: 'S:K92 H:K42 D:Q94 C:JT76',
  S: 'S:AJ75 H:Q865 D:A765 C:9', W: 'S:T6 H:AT7 D:KJT C:A5432',
})

describe('felrapport #185: öppnarens dubbling = välj högfärg', () => {
  it('öppnaren med 4-4 i högfärgerna dubblar', () => {
    const t = bud(deal185, 'P 1D 2C X 3C', 'S')
    expect(t.call.bid).toBe('X')
    expect(t.call.rule).toBe('öppnarens dubbling (visa din hand)')
  })

  it('negativ-dubblaren svarar med sin fyrkorts högfärg', () => {
    expect(bud(deal185, 'P 1D 2C X 3C X P', 'N').call.bid).toBe('3S')
  })

  it('… även över deras redubbling (förr pass → 3♣ redubblat)', () => {
    const t = bud(deal185, 'P 1D 2C X 3C X XX', 'N')
    expect(t.call.bid).toBe('3S')
    expect(t.call.rule).toBe('visar handen efter öppnarens dubbling')
  })

  it('öppnaren passar högfärgen med stöd', () => {
    expect(bud(deal185, 'P 1D 2C X 3C X XX 3S P', 'S').call.bid).toBe('P')
  })

  it('med EN fyrkorts högfärg bjuder öppnaren den som förut', () => {
    const d = giv({
      N: 'S:Q843 H:J93 D:832 C:KQ8', E: 'S:K92 H:K42 D:Q94 C:JT76',
      S: 'S:AJ75 H:Q86 D:A765 C:92', W: 'S:T6 H:AT75 D:KJT C:A543',
    })
    expect(bud(d, 'P 1D 2C X 3C', 'S').call.bid).toBe('3S')
  })

  it('utan högfärg dubblar öppnaren som förut, och passar 3♠ med tre kort', () => {
    const d = giv({
      N: 'S:Q843 H:J93 D:832 C:KQ8', E: 'S:K92 H:K42 D:Q94 C:JT76',
      S: 'S:AJ7 H:Q86 D:A765 C:932', W: 'S:T65 H:AT75 D:KJT C:A54',
    })
    expect(bud(d, 'P 1D 2C X 3C', 'S').call.bid).toBe('X')
    expect(bud(d, 'P 1D 2C X 3C X P', 'N').call.bid).toBe('3S')
    expect(bud(d, 'P 1D 2C X 3C X P 3S P', 'S').call.bid).toBe('P')
  })

  it('betydelsen läses ur auktionen', () => {
    const a = auktion('P 1D 2C X 3C X XX 3S')
    expect(meaningOf(a, 5).text).toContain('båda högfärgerna')
    expect(meaningOf(a, 7).rule).toBe('visar handen efter öppnarens dubbling')
  })
})
