// Felrapport #173 (2026-12-21, ägarbeslut): den som ÖPPNAT med ett spärrbud har
// beskrivit sin hand och vet ingenting om partnerns. Resonemangslagret får därför
// inte tänka fram ett eget bud åt spärröppnaren förrän partnern bjudit något annat
// än pass. I given dubblade Väst 2NT på eget initiativ efter sin svaga 2♠.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { borTanka, vardAttTanka } from './resonemang'

const giv = (dealer: Seat, zon: string, h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(h[s])])) as Deal['hands']
  const summa = (['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)
  expect(summa).toBe(40)
  for (const s of ['N', 'E', 'S', 'W'] as Seat[]) expect(hands[s]).toHaveLength(13)
  return { dealer, vulnerability: zon, hands } as unknown as Deal
}
const auktion = (dealer: Seat, bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)

const deal173 = giv('W', 'ns', {
  N: 'S:93 H:KJT732 D:Q98 C:94', E: 'S:52 H:A84 D:KJT7 C:AJ72',
  S: 'S:KJ4 H:Q9 D:A652 C:Q653', W: 'S:AQT876 H:65 D:43 C:KT8',
})

describe('spärröppnaren är tyst tills partnern bjudit', () => {
  it('#173: Väst tänker inte efter 2♠ – pass – pass – 2NT', () => {
    const h = auktion('W', '2S P P 2NT')
    expect(vardAttTanka(deal173, h, 'W')).toBe(false)
    expect(borTanka(deal173, h, 'W')).toBe(false)
  })

  it('även i nästa rond, så länge partnern bara passat', () => {
    expect(vardAttTanka(deal173, auktion('W', '2S P P 2NT P 3D P 3H'), 'W')).toBe(false)
  })

  it('när partnern bjudit får spärröppnaren tänka igen', () => {
    expect(vardAttTanka(deal173, auktion('W', '2S P 3S P'), 'W')).toBe(true)
    expect(vardAttTanka(deal173, auktion('W', '2S X XX 3H'), 'W')).toBe(true)
  })

  it('gäller också spärrar på treläget', () => {
    expect(vardAttTanka(deal173, auktion('W', '3S P P 4D'), 'W')).toBe(false)
  })

  it('en vanlig enlägesöppnare berörs inte', () => {
    expect(vardAttTanka(deal173, auktion('W', '1S P P 2H'), 'W')).toBe(true)
  })

  it('spärren gäller öppnaren, inte en spärrande inklivare eller motståndarna', () => {
    // Syd (12 hp) mot Västs spärr: tänker som förut.
    expect(vardAttTanka(deal173, auktion('W', '2S P P'), 'S')).toBe(true)
  })
})
