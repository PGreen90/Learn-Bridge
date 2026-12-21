// Felrapport #174 (Oliver, 2026-12-20): 1♥ – 1♠ – 3♥ – 4NT – 5♠.
// Nord svarade "två nyckelkort MED trumfdam" utan hjärterdam. Regeln "tio kända
// trumf = damen räknas som hållen" (§6.1) räknade partnerns längd som 3 fast
// partnern aldrig stött hjärtern — 4NT gäller bara den senast äkta bjudna färgen
// och lovar ingen längd (Syd hade renons). Sju egna + noll visade = sju kända.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'

const giv = (dealer: Seat, zon: string, h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(h[s])])) as Deal['hands']
  const summa = (['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)
  expect(summa).toBe(40)
  for (const s of ['N', 'E', 'S', 'W'] as Seat[]) expect(hands[s]).toHaveLength(13)
  return { dealer, vulnerability: zon, hands } as unknown as Deal
}
const auktion = (dealer: Seat, bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)

describe('essvaret visar inte en trumfdam på partnerns ovisade längd (felrapport #174)', () => {
  it('Nord svarar 5♥ — två nyckelkort UTAN trumfdam', () => {
    const deal = giv('W', 'ns', {
      N: 'S:KQ H:AKJ9762 D:T C:752', E: 'S:743 H:Q85 D:Q964 C:984',
      S: 'S:AJ952 H:- D:AJ32 C:AKJ6', W: 'S:T86 H:T43 D:K875 C:QT3',
    })
    const t = decideCallTraced(deal, auktion('W', 'P 1H P 1S P 3H P 4NT P'), 'N')
    expect(t.call.bid).toBe('5H')
  })

  it('när partnern HÖJT färgen räknas stödet som förut — tio kända trumf visar damen', () => {
    // Nord sju hjärter utan dam, Syd höjde till 3♥ (3+ stöd) före essfrågan.
    const deal = giv('W', 'ns', {
      N: 'S:KQ H:AKJ9762 D:T C:752', E: 'S:743 H:5 D:Q964 C:Q9843',
      S: 'S:AJ952 H:Q84 D:AJ3 C:AK', W: 'S:T86 H:T3 D:K8752 C:JT6',
    })
    const u = decideCallTraced(deal, auktion('W', 'P 1H P 1S P 2H P 3H P 4H P 4NT P'), 'N')
    expect(u.call.bid).toBe('5S')
  })
})
