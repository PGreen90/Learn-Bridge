// FACIT — felrapport #136 + #140 (samma giv, Dagens MP% nr 129, giv 6, Öst giv,
// ÖV i zon). Hp räknade med kod, summa 40 och 13 kort per hand.
//     Öst    Syd    Väst   Nord
//     1♥     pass   3♠     pass      ← 3♠ = tvetydig splinter
//     3NT    pass   4♦     X         ← 3NT = relä, 4♦ = kort ruter
//     5♦ ???                         ← höjde partnerns SINGEL "med fit"
// Ostört bjöd Öst rätt (4♥, ♦Q mittemot kortheten är slöseri). Nords X fick
// slamraden att tiga, och 4♦ lästes som en ruterfärg. Dubblingen tar ingen
// budyta: splinterlinjen fortsätter som ostört (§4.1, samma princip som §7.8 f).

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const bud = (hands: Deal['hands'], dealer: Seat, auktion: string): string => {
  let i = ORDER.indexOf(dealer)
  const h = auktion.split(' ').map((b) => ({ seat: ORDER[i++ % 4], bid: b }) as ResolvedCall)
  return decideCall({ id: 'fr136', board: 6, dealer, vulnerability: 'ew', hands }, h, ORDER[i % 4]).bid
}
const D: Deal['hands'] = {
  N: parseHand('S:J854 H:Q94 D:AK42 C:53'), E: parseHand('S:AKQ H:AT732 D:Q753 C:7'),
  S: parseHand('S:T96 H:J D:JT96 C:QJ986'), W: parseHand('S:732 H:K865 D:8 C:AKT42'),
}

describe('felrapport #136/#140 – de dubblar i splinterlinjen', () => {
  it('händerna räknade med kod: 10 · 15 · 5 · 10 = 40', () => {
    expect(ORDER.map((s) => hcp(D[s]))).toEqual([10, 15, 5, 10])
    for (const s of ORDER) expect(D[s]).toHaveLength(13)
  })
  it('4♦ (kort ruter) dubblas → 4♥, aldrig 5♦', () => {
    expect(bud(D, 'E', '1H P 3S P 3NT P 4D X')).toBe('4H')
  })
  it('Väst passar 4♥, även dubblat', () => {
    expect(bud(D, 'E', '1H P 3S P 3NT P 4D X 4H P')).toBe('P')
    expect(bud(D, 'E', '1H P 3S P 3NT P 4D X 4H X')).toBe('P')
  })
  it('reläet dubblas → Väst visar ändå kortfärgen', () => {
    expect(bud(D, 'E', '1H P 3S P 3NT X')).toBe('4D')
  })
  it('splintern och kortfärgen dubblas båda → 4♥', () => {
    expect(bud(D, 'E', '1H P 3S X 3NT P 4D X')).toBe('4H')
  })
  it('spader: samma sak efter 1♠–3♥–3♠–4♣ (kort ruter) dubblat', () => {
    const sp: Deal['hands'] = { ...D, E: parseHand('S:AT732 H:AKQ D:Q753 C:7'), W: parseHand('S:K865 H:732 D:8 C:AKT42') }
    const ostört = bud(sp, 'E', '1S P 3H P 3S P 4C P')
    expect(ostört).toBe('4S')
    expect(bud(sp, 'E', '1S P 3H P 3S P 4C X')).toBe(ostört)
  })
})
