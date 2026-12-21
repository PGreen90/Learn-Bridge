// Felrapport #183 (ägarbeslut 2026-12-21): efter 1NT – överföring – fullföljd – pass
// balanserar motståndarna, och svararen bjuder en ANDRA färg på 3-läget (svag hand:
// fem i överföringsfärgen, fyra+ i den nya). Öppnaren ger preferens: minst lika
// många kort i överföringsfärgen → 3 i den; fler i andra färgen → pass. Aldrig hopp.
// Förr saknades regeln och öppnaren passade 3♣ med tre hjärter mot visade fem.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Hand, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { hcp } from './hand'
import { decideCallTraced } from './auction-live'
import { decideFromTable } from './auction-decide'
import { auctionFacts } from './auction-facts'
import { meaningOf } from './auction-meaning'

const auktion = (dealer: Seat, bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)
const val = (hand: string, h: ResolvedCall[], seat: Seat) => decideFromTable(parseHand(hand) as Hand, auctionFacts(h, seat), false)?.call

describe('öppnarens preferens efter överföring + svararens andra färg (#183)', () => {
  const H183 = auktion('N', '1NT P 2D P 2H P P 2S P P 3C P')

  it('#183: tre hjärter, tre klöver → 3♥ (given ur rapporten)', () => {
    const h = { N: 'S:AKT4 H:A32 D:K75 C:K63', E: 'S:53 H:KT4 D:T98 C:QJ874', S: 'S:87 H:QJ987 D:63 C:AT95', W: 'S:QJ962 H:65 D:AQJ42 C:2' }
    const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(h[s as keyof typeof h])])) as Deal['hands']
    expect((['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)).toBe(40)
    const deal = { dealer: 'N', vulnerability: 'ew', hands } as unknown as Deal
    const t = decideCallTraced(deal, H183, 'N')
    expect(t.call.bid).toBe('3H')
    expect(t.call.rule).toBe('transfer: preferens')
  })

  it('dubbelton hjärter, fyra klöver → pass', () => {
    const r = val('S:AKT4 H:A3 D:K75 C:K632', H183, 'N')
    expect(r?.bid).toBe('P')
  })

  it('dubbelton i båda → 3♥, den visade femkortsfärgen', () => {
    expect(val('S:AJT4 H:A3 D:KJ752 C:K6', H183, 'N')?.bid).toBe('3H')
  })

  it('maximum med fyra hjärter hoppar inte — 3♥', () => {
    expect(val('S:AK4 H:AK32 D:K75 C:J63', H183, 'N')?.bid).toBe('3H')
  })

  it('spegelvänt: överföring till spader, andra färg 3♦ → 3♠ med tre spader', () => {
    const h = auktion('N', '1NT P 2H P 2S P P 3C P P 3D P')
    expect(val('S:A32 H:AKT4 D:K75 C:K63', h, 'N')?.bid).toBe('3S')
    expect(val('S:A3 H:AKT4 D:K752 C:K63', h, 'N')?.bid).toBe('P')
  })

  it('budförklaringarna: svararens andra färg och öppnarens preferens', () => {
    const h = [...H183, { seat: 'N', bid: '3H' } as ResolvedCall]
    expect(meaningOf(h, 10).rule).toBe('transfer: andra färg i konkurrens')
    expect(meaningOf(h, 12).rule).toBe('transfer: preferens')
  })

  it('utan balansering (ostört 1NT–2♦–2♥–3♣) rörs inte', () => {
    const h = auktion('N', '1NT P 2D P 2H P 3C P')
    expect(val('S:AKT4 H:A32 D:K75 C:K63', h, 'N')?.rule).not.toBe('transfer: preferens')
  })
})
