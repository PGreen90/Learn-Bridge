// FACIT — felrapport #135 (Syd giv, ÖV i zon): 1NT–3NT med ♣KQJ9762 och singel
// hjärter, hjärtern gick igenom; 6♣ står. Hp räknade med kod: 14 · 5 · 15 · 6.
// Ägarbeslut 2026-12-08 (§4.3): 3♣/3♦ = 6+ kort, utgångskrav med slamintresse —
// 10+ med singel/renons, 14+ utan. Öppnaren: 3NT = båda högfärgerna stoppade,
// 3♥/3♠ = stopp bara där, 4m = ingen.
import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'
import { respondTo1NT } from './responses-nt'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const N = 'S:A76 H:Q D:Q6 C:KQJ9762'
const S = 'S:KQJ5 H:93 D:AJ543 C:A5'
const hist = (a: string) => a.split(' ').map((bid, k) => ({ seat: ORDER[(2 + k) % 4], bid }) as ResolvedCall)
const deal = (n: string, s: string): Deal => ({ id: 'fr135', board: 3, dealer: 'S', vulnerability: 'ew', hands: { N: parseHand(n), S: parseHand(s), E: parseHand('S:T982 H:AJT72 D:97 C:83'), W: parseHand('S:43 H:K8654 D:KT82 C:T4') } })
const bud = (a: string, n = N, s = S) => { const h = hist(a); return decideCall(deal(n, s), h, ORDER[(2 + h.length) % 4]).bid }
/** Nord–Syds hela budgivning från `start`, motståndarna passar. */
const linje = (start: string, n = N, s = S): string => {
  const a = start.split(' ')
  while (a.slice(-3).join(' ') !== 'P P P' && a.length < 40) a.push(a.length % 2 === 0 ? bud(a.join(' '), n, s) : 'P')
  return a.filter((_, k) => k % 2 === 0).join(' ')
}
const svar = (h: string) => respondTo1NT(parseHand(h), 0, true).call

describe('felrapport #135 – 3♣/3♦ mot 1NT', () => {
  it('händerna räknade med kod', () => {
    expect([hcp(parseHand(N)), hcp(parseHand(S))]).toEqual([14, 15])
    expect([parseHand(N).length, parseHand(S).length]).toEqual([13, 13])
  })
  it('given: 3♣ – 3♠ (inget hjärterstopp) – 4♣ – … – 6♣', () => {
    const l = linje('1NT P')
    expect(l.startsWith('1NT 3C 3S 4C')).toBe(true)
    expect(l).toMatch(/6C P( P)?$/)
  })
  it('vilka händer: 10+ med singel/renons, 14+ utan', () => {
    expect(svar('S:A76 H:2 D:Q62 C:KQ9762')).toBe('3C') // 11, singel
    expect(svar('S:A76 H:32 D:Q6 C:KQ9762')).toBe('3NT') // 11, ingen singel
    expect(svar('S:A76 H:K2 D:K6 C:KQ9762')).toBe('3C') // 15
    expect(svar('S:A76 H:2 D:KQ9762 C:Q62')).toBe('3D')
    expect(svar('S:876 H:2 D:862 C:KQ9762')).toBe('P') // svag passar som förut
    expect(svar('S:A765 H:2 D:Q6 C:KQ9762')).toBe('2C') // fyra spader → Stayman
  })
  it('öppnarens fyra svar', () => {
    expect(bud('1NT P 3C P', N, 'S:KQJ5 H:A93 D:AJ54 C:75')).toBe('3NT')
    expect(bud('1NT P 3C P')).toBe('3S')
    expect(bud('1NT P 3C P', N, 'S:93 H:KQJ5 D:AJ543 C:A5')).toBe('3H')
    expect(bud('1NT P 3D P', N, 'S:J32 H:93 D:AK43 C:AKJ5')).toBe('4D') // 16
  })
  it('utan slamvärden: pass på 3NT, 3NT med eget stopp i luckan, annars 5m', () => {
    const svag = 'S:A76 H:2 D:Q62 C:KQ9762'
    expect(bud('1NT P 3C P 3NT P', svag)).toBe('P')
    expect(bud('1NT P 3C P 3H P', svag)).toBe('3NT') // luckan är spader, ♠A håller
    expect(bud('1NT P 3C P 3S P', 'S:2 H:J54 D:KQ2 C:KQ9762')).toBe('5C')
    expect(bud('1NT P 3D P 4D P', 'S:K76 H:2 D:QJ9762 C:KQ2')).not.toBe('P')
  })
  it('3NT med 16+: 4♣ sätter trumfen (inte Gerber), öppnaren visar kontroll', () => {
    const stark = 'S:A76 H:K2 D:K6 C:AQ9762' // 16
    expect(bud('1NT P 3C P 3NT P', stark)).toBe('4C')
    expect(meaningOf(hist('1NT P 3C P 3NT P 4C'), 6).rule).toBe('sätter trumfen (krav)')
    expect(bud('1NT P 3C P 3NT P 4C P', stark, 'S:KQJ5 H:A93 D:AJ54 C:75')).toBe('4D')
  })
  it('förklaringarna: 3♠ är stopp, inte en spaderfärg', () => {
    expect(meaningOf(hist('1NT P 3C'), 2).forcing).toBe('utgangskrav')
    expect(meaningOf(hist('1NT P 3C P 3S'), 4).text).toContain('stopp i spader')
    expect(meaningOf(hist('1NT P 3C P 3S P 4C'), 6).forcing).toBe('utgangskrav')
  })
})
