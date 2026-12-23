// FACIT FÖRE FIX — felrapport #194 (2026-12-23, avsändare Green, Daily
// Matchpoints nr 144 giv 1). Ordagrant:
//   "Väst skall inte bjuda med en poäng. Partner tolkar sedan min gerber
//    essfråga om att jag har bjudit klöver naturligt. Fel. Naturlig fortsättning
//    efter störd budgivning i detta fallet är svar på gerber 0/1/2/3 ess med
//    pass 0, X 1, spader 2, 5Nt 3 ess"
// Ägarbeslut samma dag (§6.4): över ett inkliv på Gerber svarar partnern
// PASS = 0 ess · X = 1 · billigaste budet = 2 · nästa steg = 3 ("5Nt" var en
// felskrivning för 4 sang). Fokus är slammen, inte straffet.
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
}
const giv = (n: string, s: string, e = 'S:8752 H:94 D:K95 C:K754', w = 'S:T6 H:T87652 D:7432 C:J'): Deal =>
  ({ id: 'rapport-194', board: 1, dealer: 'N', vulnerability: 'none', hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } })
const bud = (d: Deal, hist: string, seat: Seat) => decideCallTraced(d, H('N', hist), seat).call.bid

const NORD = 'S:A943 H:A3 D:AQT C:T932'
const SYD = 'S:KQJ H:KQJ D:J86 C:AQ86'
const D194 = giv(NORD, SYD)
const STORD = '1NT P 4C 4H'

describe('#194 — Gerber störd av ett inkliv: pass 0 · X 1 · steg 2 · steg 3', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D194.hands[s]))
    expect(hp).toEqual([14, 6, 19, 1])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D194.hands[s]).toHaveLength(13)
  })
  it('rapportens giv: Nord med tre ess svarar 4 sang — inte 5♣', () => {
    expect(bud(D194, STORD, 'N')).toBe('4NT')
  })
  it('Syd läser tre ess och bjuder 6 sang', () => {
    expect(bud(D194, STORD + ' 4NT P', 'S')).toBe('6NT')
  })
  it('Nord passar på placeringen', () => {
    expect(bud(D194, STORD + ' 4NT P 6NT P', 'N')).toBe('P')
  })
  // Svarsstegen — Nords hand varieras, bara essen räknas.
  it('0 ess → pass', () => expect(bud(giv('S:K943 H:K3 D:KQT C:KJ32', SYD), STORD, 'N')).toBe('P'))
  it('1 ess → X', () => expect(bud(giv('S:A943 H:K3 D:KQT C:KJ32', SYD), STORD, 'N')).toBe('X'))
  it('2 ess → 4♠ (billigaste budet)', () => expect(bud(giv('S:A943 H:A3 D:KQT C:J932', SYD), STORD, 'N')).toBe('4S'))
  it('över 4♠ flyttas stegen: 2 ess → 4 sang, 3 ess → 5♣', () => {
    expect(bud(giv('S:A943 H:A3 D:KQT C:J932', SYD), '1NT P 4C 4S', 'N')).toBe('4NT')
    expect(bud(D194, '1NT P 4C 4S', 'N')).toBe('5C')
  })
  // Frågaren läser svaret. Syd: ett ess (♣A).
  it('pass = 0 ess: två ess saknas → frågaren stannar i 4 sang (passar aldrig ut 4♥)', () => {
    expect(bud(D194, STORD + ' P P', 'S')).toBe('4NT')
  })
  it('X = 1 ess: två ess saknas → 4 sang, aldrig straffpass', () => {
    expect(bud(D194, STORD + ' X P', 'S')).toBe('4NT')
  })
  it('4♠ = 2 ess: ett ess saknas → 6 sang', () => {
    expect(bud(D194, STORD + ' 4S P', 'S')).toBe('6NT')
  })
  it('svararen passar på frågarens 4 sang-stopp', () => {
    expect(bud(giv('S:A943 H:K3 D:KQT C:KJ32', SYD), STORD + ' X P 4NT P', 'N')).toBe('P')
  })
  it('förklaringarna: svaren läses som Gerber-svar', () => {
    for (const [svar, ess] of [['P', /0 ess/], ['X', /1 ess/], ['4S', /2 ess/], ['4NT', /3 ess/]] as const) {
      const h = H('N', `${STORD} ${svar}`)
      const m = meaningOf(h, h.length - 1)
      expect(m.text).toMatch(/Gerber/)
      expect(m.text).toMatch(ess)
    }
  })
  it('motvikt: ostörd Gerber svarar som förr (4 sang = 3 ess)', () => {
    expect(bud(D194, '1NT P 4C P', 'N')).toBe('4NT')
  })
})
