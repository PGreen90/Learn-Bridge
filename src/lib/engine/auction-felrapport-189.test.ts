// FACIT FÖRE FIX — felrapport #189 (2026-12-22, avsändare ThomasS45, Dagens
// MP% nr 143 giv 9). Ordagrant: "Efter pos 2 HJ måste öh gå till slam . Nu satt
// trumfen 4-1 så en bet 😂".
// Auktionen: 2♣–P–2♥–P–3♥–P–4♣–P–4♥–P–P–P. Nord (bot, 24 hp) avslutade i
// utgång för att handen saknade kontrollbud under 4♥ — öppnaren räknade aldrig
// sin egen styrka, och svararen (8 mot visade 22 = 30) passade systemriktigt.
// Ägarbeslut 2026-12-23 (§6.2): kaptensregeln gäller även öppnaren i ALLA
// kontrollbudsronder — egen hand + partnerns visade minimum 31+ → 4NT i stället
// för avslut. Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const giv = (n: string, e: string) => ({
  id: 'rapport-189', board: 9, dealer: 'N', vulnerability: 'ew',
  hands: { N: parseHand(n), E: parseHand(e), S: parseHand('S:96 H:K7542 D:Q83 C:K93'), W: parseHand('S:Q852 H:3 D:A654 C:JT85') },
}) as unknown as Deal
const D189 = giv('S:AKJ H:AQ6 D:KJT97 C:AQ', 'S:T743 H:JT98 D:2 C:7642')
// Motvikten: samma giv med ♣Q flyttad till Öst → Nord har visat minimum (22).
const MINIMUM = giv('S:AKJ H:AQ6 D:KJT97 C:A2', 'S:T743 H:JT98 D:2 C:Q764')
const H = (s: string): ResolvedCall[] => s.split(' ').map((b, i) => ({ seat: seatAt('N', i), bid: b as Bid }) as ResolvedCall)
const FORE = '2C P 2H P 3H P 4C P'
const bud = (d: Deal, s: string, seat: Seat) => decideCallTraced(d, H(s), seat).call.bid

describe('#189 — öppnaren tar över som kapten med 31+ mot partnerns visade minimum', () => {
  it('hp med kod', () => {
    for (const [d, n, e] of [[D189, 24, 1], [MINIMUM, 22, 3]] as const) {
      const hp = ORDER.map((s) => hcp(d.hands[s]))
      expect(hp).toEqual([n, e, 8, 7])
      expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
      for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    }
  })
  it('rapportens giv: Nord (24 + visade 8 = 32) frågar 4NT — inte 4♥', () => {
    const t = decideCallTraced(D189, H(FORE), 'N').call
    expect(t.bid).toBe('4NT')
    expect(t.explanation).toMatch(/32/)
  })
  it('Syd svarar ett nyckelkort och Nord bjuder lillslammen', () => {
    expect(bud(D189, `${FORE} 4NT P`, 'S')).toBe('5C')
    expect(bud(D189, `${FORE} 4NT P 5C P`, 'N')).toBe('6H')
    expect(bud(D189, `${FORE} 4NT P 5C P 6H P`, 'S')).toBe('P')
  })
  it('motvikt: öppnaren med visat minimum (22 + 8 = 30) avslutar i utgång som förut', () => {
    expect(bud(MINIMUM, FORE, 'N')).toBe('4H')
    expect(bud(MINIMUM, `${FORE} 4H P`, 'S')).toBe('P')
  })
})
