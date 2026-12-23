// FACIT FÖRE FIX — felrapport #191 (2026-12-22, avsändare ThomasS45, Veckans
// stjärntävling nr 7 giv 7). Ordagrant:
//   "Att inte N bjuder 2 sp på S D är fel . Då hittar man sitt så kontrakt"
// Auktionen var 1♥–P–P–(2♣)–X–(3♣)–P–P–P: 2♠ fanns aldrig, men 1♠ fanns i
// Nords FÖRSTA tur. Ägarbeslut 2026-12-23 (§5.1): 5 hp räcker för ett svar med
// femkorts högfärg och singel eller renons i partnerns bjudna färg — "min enda
// chans att visa att jag har en färg; bjuder jag inte nu kommer jag aldrig in".
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { respondToMajor, respondToMinor } from './responses'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const D191: Deal = {
  id: 'rapport-191', board: 7, dealer: 'S', vulnerability: 'all',
  hands: { N: parseHand('S:K8752 H:9 D:8764 C:QT3'), E: parseHand('S:QJ3 H:KJ6 D:Q5 C:AK642'), S: parseHand('S:AT96 H:AQT53 D:A92 C:8'), W: parseHand('S:4 H:8742 D:KJT3 C:J975') },
}
const H = (s: string): ResolvedCall[] => {
  let seat: Seat = 'S'
  return s.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
}

describe('#191 — 5 hp, femkorts högfärg och kort i partnerns färg svarar', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D191.hands[s]))
    expect(hp).toEqual([5, 16, 14, 5])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D191.hands[s]).toHaveLength(13)
  })
  it('rapportens giv: Nord svarar 1♠ på 1♥ — inte pass', () => {
    expect(decideCallTraced(D191, H('1H P'), 'N').call.bid).toBe('1S')
  })
  it('renons i partnerns färg räknas också', () => {
    expect(respondToMajor(parseHand('S:K8752 H:- D:98764 C:QT3'), 'hearts').call).toBe('1S')
  })
  it('över en lågfärgsöppning: singel i partnerns klöver, fem hjärter → 1♥', () => {
    expect(respondToMinor(parseHand('S:Q43 H:K8752 D:8764 C:9'), 'clubs').call).toBe('1H')
  })
  // Motvikter — undantaget är smalt.
  it('två kort i partnerns färg → pass som förr', () => {
    expect(respondToMajor(parseHand('S:K8752 H:92 D:876 C:QT3'), 'hearts').call).toBe('P')
  })
  it('bara fyra spader → pass', () => {
    expect(respondToMajor(parseHand('S:K875 H:9 D:87642 C:QT3'), 'hearts').call).toBe('P')
  })
  it('4 hp → pass (golvet är 5)', () => {
    expect(respondToMajor(parseHand('S:K8752 H:9 D:8764 C:JT3'), 'hearts').call).toBe('P')
  })
  it('1♠-öppning: femkorts hjärter kan inte visas på 1-läget → pass', () => {
    expect(respondToMajor(parseHand('S:9 H:K8752 D:8764 C:QT3'), 'spades').call).toBe('P')
  })
})
