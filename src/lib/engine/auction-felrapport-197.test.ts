// FACIT — felrapport #197 (2026-12-25, avsändare Fernstedt, Dagens MP% nr 145
// giv 1). Ordagrant: "Det första förslaget när jag ska bjuda är redubbel, men jag
// tycker inte det är rätt. Partner har öppnat en svag hand, så det finns ingen
// mening med att jag visar stöd eller poäng. Det är bättre då att bjuda 3 ruter
// om man vill bjuda något, eftersom motståndarna har dubblat så vill jag ta bort
// utrymme för dem att bjuda."
// Auktionen: 2♦–(X)–?. Syd har ♠JT93 ♥J8 ♦A94 ♣AJ53 (11 hp, tre ruter).
// Ägarbeslut 2026-12-25: hon har rätt — med stöd höjs spärren, redubblingen
// passar handen utan stöd. Före fixen: XX "redubbling (värden)" från 10 hp
// oavsett stöd. Gränsen 13+ med stöd → XX är inte bekräftad av ägaren (samma
// gräns som den starka höjningen mot ett färginkliv, §7.8 b).
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { answerPreemptInterference } from './contested-openings'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const D197 = {
  id: 'rapport-197', board: 1, dealer: 'N', vulnerability: 'none',
  hands: { N: parseHand('S:Q H:Q742 D:KQ8653 C:96'), E: parseHand('S:7542 H:AKT D:JT C:KQT8'), S: parseHand('S:JT93 H:J8 D:A94 C:AJ53'), W: parseHand('S:AK86 H:9653 D:72 C:742') },
} as unknown as Deal
const H = (s: string): ResolvedCall[] => s.split(' ').map((b, i) => ({ seat: seatAt('N', i), bid: b as Bid }) as ResolvedCall)

describe('#197 — de dubblar vår svaga tvåa: med stöd höjs spärren, ingen redubbling', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D197.hands[s]))
    expect(hp).toEqual([9, 13, 11, 7])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D197.hands[s]).toHaveLength(13)
  })
  it('rapportens giv: Syd (11 hp, tre ruter) höjer till 3♦ — inte XX', () => {
    const t = decideCallTraced(D197, H('2D X'), 'S')
    expect(t.källa).toBe('tabell:svag2-fortsättning')
    expect(t.call).toMatchObject({ bid: '3D', rule: 'spärrhöjning' })
  })
  it('12 hp med tre korts stöd höjer också', () => {
    const hand = parseHand('S:QT93 H:J8 D:A94 C:AJ53')
    expect(hcp(hand)).toBe(12)
    expect(answerPreemptInterference(hand, 'diamonds', 'X', 2)).toMatchObject({ call: '3D', rule: 'spärrhöjning' })
  })
  it('motvikt: 11 hp UTAN stöd (två ruter) redubblar som förut', () => {
    const hand = parseHand('S:JT93 H:J82 D:A9 C:AJ53')
    expect(hcp(hand)).toBe(11)
    expect(answerPreemptInterference(hand, 'diamonds', 'X', 2)).toMatchObject({ call: 'XX', rule: 'redubbling (värden)' })
  })
  it('motvikt: 13+ hp med stöd redubblar — vi äger handen', () => {
    const hand = parseHand('S:KQ93 H:J8 D:A94 C:AJ53')
    expect(hcp(hand)).toBe(15)
    expect(answerPreemptInterference(hand, 'diamonds', 'X', 2)).toMatchObject({ call: 'XX', rule: 'redubbling (värden)' })
  })
  it('motvikt: spärr på 3-läget är oförändrad — 11 hp redubblar', () => {
    const hand = parseHand('S:AJ8653 H:K8 D:QJ32 C:4')
    expect(hcp(hand)).toBe(11)
    expect(answerPreemptInterference(hand, 'hearts', 'X', 3)).toMatchObject({ call: 'XX', rule: 'redubbling (värden)' })
  })
})
