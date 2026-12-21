// Felrapport #181 + #182 (2026-12-21): reservraden "höj partnerns färg" blåste upp
// två auktioner som redan var avgjorda.
// #182: Nord hoppinklev svagt 2♦, partnern bjöd SJÄLV 4♠ (utgång), de dubblade —
//       Nord höjde till 5♠. Partnerns utgångsbud lästes som ett hoppinkliv att
//       spärrhöja. Ett utgångsbud i färg höjs aldrig ur reservraden (5♥/5♠ är
//       aldrig inbjudan, ägarbeslut 2026-10-10).
// #181: Nord dubblade negativt över deras inkliv på partnerns svaga 2♦; partnerns
//       3♣ är ett tvingat svar (ej krav, kan vara två kort). De dubblade 3♣ —
//       Nord hoppade till 5♣. Svaret passas, även dubblat.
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
const bud = (deal: Deal, dealer: Seat, a: string, seat: Seat) => decideCallTraced(deal, auktion(dealer, a), seat)

const deal182 = giv('W', 'none', {
  N: 'S:T32 H:K7 D:QJ8652 C:42', E: 'S:J8 H:QJT9863 D:7 C:AJ7',
  S: 'S:AKQ7654 H:2 D:AT C:986', W: 'S:9 H:A54 D:K943 C:KQT53',
})
const deal181 = giv('S', 'all', {
  N: 'S:K83 H:AQ872 D:- C:QJT53', E: 'S:52 H:K4 D:T6532 C:8762',
  S: 'S:QJ6 H:J5 D:AJ9874 C:94', W: 'S:AT974 H:T963 D:KQ C:AK',
})

describe('reservraden höjer inte en avgjord auktion (felrapport #181, #182)', () => {
  it('#182: Nord passar partnerns 4♠ dubblat — inte 5♠', () => {
    const t = bud(deal182, 'W', '1C 2D X 4S X', 'N')
    expect(t.call.bid).toBe('P')
    expect(t.källa).not.toBe('pass (ingen regel)') // ett beslutat pass, inget att tänka på
  })

  it('#182: även odubblat passar Nord partnerns utgång', () => {
    expect(bud(deal182, 'W', '1C 2D X 4S P', 'N').call.bid).toBe('P')
  })

  it('#181: Nord passar partnerns tvingade 3♣ dubblat — inte 5♣', () => {
    const t = bud(deal181, 'S', '2D 2S X P 3C X', 'N')
    expect(t.call.bid).toBe('P')
    expect(t.källa).not.toBe('pass (ingen regel)')
  })

  it('#181: odubblat passar Nord som förut', () => {
    expect(bud(deal181, 'S', '2D 2S X P 3C P', 'N').call.bid).toBe('P')
  })
})
