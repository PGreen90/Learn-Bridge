// Felrapport #173, del 3 (ägarbeslut 2026-12-21): överföringen efter 2NT-inklivet
// DUBBLAS av spärröppnarens partner.
//   2♠ – P – P – 2NT – P – 3♦ – X – ?
// 1. Sangbjudaren fullföljer ALLTID överföringen, även dubblad (pass hade betytt
//    "hellre 3♦ dubblat än 3♥").
// 2. Dubblingen av det konstgjorda budet visar värden (12+ hp), inte ruter.
// 3. Spärröppnaren är då SKYLDIG att bjuda om sin färg på 3-läget (lovar inget
//    extra), och dubblaren passar — värdena räckte inte till utgång.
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
const bud = (deal: Deal, dealer: Seat, a: string, seat: Seat) => decideCallTraced(deal, auktion(dealer, a), seat)

const deal173 = giv('W', 'ns', {
  N: 'S:93 H:KJT732 D:Q98 C:94', E: 'S:52 H:A84 D:KJT7 C:AJ72',
  S: 'S:KJ4 H:Q9 D:A652 C:Q653', W: 'S:AQT876 H:65 D:43 C:KT8',
})

describe('dubblad överföring efter 2NT-inklivet (felrapport #173)', () => {
  it('Öst dubblar 3♦ med 13 hp — värden', () => {
    const t = bud(deal173, 'W', '2S P P 2NT P 3D', 'E')
    expect(t.call.bid).toBe('X')
    expect(t.call.rule).toBe('dubblad överföring: värden')
  })

  it('Syd fullföljer alltid — 3♥ med bara två hjärter', () => {
    const t = bud(deal173, 'W', '2S P P 2NT P 3D X', 'S')
    expect(t.call.bid).toBe('3H')
    expect(t.call.rule).toBe('2NT-inkliv: fullföljd transfer')
  })

  it('Väst är skyldig att bjuda om sin färg — 3♠', () => {
    const t = bud(deal173, 'W', '2S P P 2NT P 3D X 3H', 'W')
    expect(t.call.bid).toBe('3S')
    expect(t.call.rule).toBe('dubblad överföring: öppnarens återbud')
  })

  it('Väst bjuder 3♠ även om Syd skulle passa dubblingen', () => {
    expect(bud(deal173, 'W', '2S P P 2NT P 3D X P', 'W').call.bid).toBe('3S')
  })

  it('Nord (6 hp) och Öst passar 3♠ — hela budgivningen slutar där', () => {
    expect(bud(deal173, 'W', '2S P P 2NT P 3D X 3H 3S', 'N').call.bid).toBe('P')
    const t = bud(deal173, 'W', '2S P P 2NT P 3D X 3H 3S P', 'E')
    expect(t.call.bid).toBe('P')
    expect(t.call.explanation).toContain('skyldighet')
  })

  it('Öst under 12 hp dubblar inte', () => {
    // Öst ♦K → ♦4 hos Syd i utbyte (Öst 10 hp, Syd 15).
    const d = giv('W', 'ns', {
      N: 'S:93 H:KJT732 D:Q98 C:94', E: 'S:52 H:A84 D:JT72 C:AJ72',
      S: 'S:KJ4 H:Q9 D:AK65 C:Q653', W: 'S:AQT876 H:65 D:43 C:KT8',
    })
    expect(bud(d, 'W', '2S P P 2NT P 3D', 'E').call.bid).not.toBe('X')
  })

  it('utan Östs dubbling gäller spärren: Väst bjuder inte om på eget initiativ', () => {
    expect(bud(deal173, 'W', '2S P P 2NT P 3D P 3H', 'W').call.bid).toBe('P')
  })

  it('öppnarens återbud ryms inte på 3-läget → ingen skyldighet (2♥, överföring till spader)', () => {
    const d = giv('W', 'ns', {
      N: 'S:KJT732 H:93 D:Q98 C:94', E: 'S:A84 H:52 D:KJT7 C:AJ72',
      S: 'S:Q9 H:KJ4 D:A652 C:Q653', W: 'S:65 H:AQT876 D:43 C:KT8',
    })
    expect(bud(d, 'W', '2H P P 2NT P 3H', 'E').call.bid).toBe('X')
    expect(bud(d, 'W', '2H P P 2NT P 3H X', 'S').call.bid).toBe('3S')
    expect(bud(d, 'W', '2H P P 2NT P 3H X 3S', 'W').call.rule).not.toBe('dubblad överföring: öppnarens återbud')
  })

  it('betydelsen läses ur auktionen', () => {
    const a = auktion('W', '2S P P 2NT P 3D X 3H 3S')
    expect(meaningOf(a, 6).rule).toBe('dubblad överföring: värden')
    expect(meaningOf(a, 7).rule).toBe('2NT-inkliv: fullföljd transfer')
    expect(meaningOf(a, 8).rule).toBe('dubblad överföring: öppnarens återbud')
  })
})
