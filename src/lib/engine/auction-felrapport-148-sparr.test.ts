// Felrapport #148 (ägarbeslut 2026-12-16, efter källkoll): spärröppningen på
// 3-läget i 1:a och 2:a hand lovar en BRA färg — två av de tre högsta (A/K/Q)
// eller tre av de fem högsta honnörerna (A/K/Q/J/10). 3:e hand spärrar fritt
// som förut. Och 3NT över partnerns 3♣/3♦ kräver honnör + minst två kort i
// partnerns färg, stopp i alla tre sidofärgerna och 16+ hp.
import { describe, expect, it } from 'vitest'
import { parseHand } from '../bidding'
import { hcp } from './hand'
import { classifyOpening } from './openings'
import { respondToPreempt } from './responses-preempt'
import type { Suit } from '../../types/bridge'

const open = (h: string, seat: 1 | 2 | 3 | 4, vul = false) => classifyOpening(parseHand(h), vul, seat).call
const resp = (h: string, opened: Suit) => respondToPreempt(parseHand(h), opened, 3).call

describe('#148: 3-lägesspärr i 1:a/2:a hand lovar en bra färg', () => {
  const BRA: [string, string][] = [
    ['S:KQJ9764 H:83 D:T5 C:72', '3S'],
    ['S:82 H:AJT8765 D:94 C:63', '3H'], // A-J-10 = tre av de fem högsta
    ['S:5 H:93 D:KQT9843 C:J62', '3D'],
  ]
  for (const [h, bud] of BRA) {
    it(`${h} öppnar ${bud} i alla tre händerna`, () => {
      for (const seat of [1, 2, 3] as const) expect(open(h, seat)).toBe(bud)
    })
  }

  const TUNN: [string, string][] = [
    ['S:94 H:6 D:Q986432 C:KJ5', '3D'],
    ['S:A4 H:82 D:53 C:K976532', '3C'],
    ['S:T4 H:QT98632 D:A5 C:84', '3H'],
  ]
  for (const [h, bud] of TUNN) {
    it(`${h}: pass i 1:a och 2:a hand, ${bud} i 3:e`, () => {
      expect(open(h, 1)).toBe('P')
      expect(open(h, 2)).toBe('P')
      expect(open(h, 3)).toBe(bud)
    })
  }

  it('sårbar gäller fortfarande det gamla kravet på två topphonnörer', () => {
    expect(open('S:82 H:AJT8765 D:94 C:63', 1, true)).toBe('P')
    expect(open('S:KQJ9764 H:83 D:T5 C:72', 1, true)).toBe('3S')
  })

  it('4-läget (åtta kort) rörs inte', () => {
    expect(open('S:4 H:Q9865432 D:85 C:84', 1)).toBe('4H')
  })
})

describe('#148: 3NT över partnerns 3♣/3♦', () => {
  it('honnör + två kort i färgen, stopp överallt, 16+ → 3NT', () => {
    expect(hcp(parseHand('S:A84 H:KQ75 D:K65 C:KJ8'))).toBe(16)
    expect(resp('S:A84 H:KQ75 D:K65 C:KJ8', 'diamonds')).toBe('3NT')
    expect(resp('S:AJ4 H:KQ75 D:AJ62 C:K8', 'clubs')).toBe('3NT')
  })
  it('ingen honnör i partnerns färg → pass', () => {
    expect(hcp(parseHand('S:AK4 H:AQ75 D:65 C:KJ82'))).toBe(17)
    expect(resp('S:AK4 H:AQ75 D:65 C:KJ82', 'diamonds')).toBe('P')
  })
  it('en sidofärg utan stopp → pass', () => {
    expect(hcp(parseHand('S:AQ4 H:AKQ5 D:K6 C:8642'))).toBe(18)
    expect(resp('S:AQ4 H:AKQ5 D:K6 C:8642', 'diamonds')).toBe('P')
  })
  it('rapportens Nord (15 hp) passar 3♣', () => {
    expect(hcp(parseHand('S:K54 H:AK654 D:QJ8 C:Q6'))).toBe(15)
    expect(resp('S:K54 H:AK654 D:QJ8 C:Q6', 'clubs')).toBe('P')
  })
  it('högfärgsspärren är orörd: 3NT utan stöd som förut', () => {
    expect(resp('S:4 H:AQ75 D:AK65 C:KJ82', 'spades')).toBe('3NT')
  })
})
