// Felrapport #186 (ThomasS45, 2026-12-22): 1♦–(2♣)–P–(2♦)–P–(3♣)–P–(5♣)–X.
// Öppnaren har redan passat en gång och dubblar sedan deras frivilligt bjudna
// utgång: det är STRAFF, ingen återöppningsdubbling. Partnern (1 hp) passar —
// förr lästes X:et som takeout med krav och Nord tog ut i 5♥.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'

const SEATS = ['N', 'E', 'S', 'W'] as Seat[]
const giv = (dealer: Seat, h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries(SEATS.map((s) => [s, parseHand(h[s])])) as Deal['hands']
  expect(SEATS.reduce((a, s) => a + hcp(hands[s]), 0)).toBe(40)
  for (const s of SEATS) expect(hands[s]).toHaveLength(13)
  return { dealer, vulnerability: 'none', hands } as unknown as Deal
}
const auktion = (dealer: Seat, bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)

const deal186 = giv('S', {
  N: 'S:T432 H:T876 D:J853 C:3', E: 'S:K86 H:KQJ94 D:QT C:AT7',
  S: 'S:75 H:A3 D:AK974 C:K842', W: 'S:AQJ9 H:52 D:62 C:QJ965',
})
const A186 = '1D 2C P 2D P 3C P 5C X'

describe('felrapport #186: öppnarens sena dubbling av deras utgång är straff', () => {
  it('dubblingen betyder straff och är inget krav', () => {
    const m = meaningOf(auktion('S', A186), 8)
    expect(m.rule).toBe('straffdubbling')
    expect(m.forcing).toBe('ej-krav')
    expect(m.text).toContain('Straffdubbling')
  })
  it('partnern passar straffdubblingen (tar inte ut i 5♥)', () => {
    expect(decideCallTraced(deal186, auktion('S', `${A186} P`), 'N').call.bid).toBe('P')
  })
  it('vakt: återöppningsdubblingen på låg nivå är oförändrad', () => {
    expect(meaningOf(auktion('S', '1D 2C P P X'), 4).rule).toBe('öppnarens återöppningsdubbling (partnern passade)')
  })
  it('vakt: dubbling av deras spärrutgång direkt (öppnaren har inte passat) är fortfarande återöppning', () => {
    expect(meaningOf(auktion('S', '1H 4S P P X'), 4).rule).toBe('öppnarens återöppningsdubbling (partnern passade)')
  })
})
