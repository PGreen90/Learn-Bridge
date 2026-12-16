// FACIT FÖRE FIX — felrapport #155 (2026-12-15, avsändare okänd — rapporten
// saknar användarnamn): "Fi kan inte låta oss spela offring utan att straffdubbla".
// Ägarbeslut 2026-12-16 — KRAVPASS: när vår sida öppnade och bjöd utgång
// frivilligt och de bjuder över får vi inte passa ut dem odubblade.
//   · första hand: X = straff · pass = krav (lämnar valet) · bud = vill högre
//   · sista hand passar aldrig: X, eller bjuder vidare med extra längd och
//     korthet i deras färg
// Gäller inte när vår utgång var spärr eller offring. Hp räknade med kod.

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
const giv = (id: string, dealer: Seat, vul: Deal['vulnerability'], n: string, e: string, s: string, w: string): Deal =>
  ({ id, board: 1, dealer, vulnerability: vul, hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } })
const bud = (d: Deal, hist: string, seat: Seat) => decideCallTraced(d, H(d.dealer, hist), seat)
const summa40 = (d: Deal, vantat: number[]) => {
  expect(ORDER.map((s) => hcp(d.hands[s]))).toEqual(vantat)
  expect(vantat.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}

// Rapportens giv: ÖV öppnade 1♠ och bjöd 4♥, Syd offrade 5♦ — som passades ut.
const RAPPORT = giv('rapport-155', 'S', 'ew', 'S:A8 H:T5 D:KJT943 C:JT8', 'S:T H:AQJ764 D:2 C:97643', 'S:7652 H:832 D:AQ85 C:Q2', 'S:KQJ943 H:K9 D:76 C:AK5')
const RAPPORT_BUD = 'P 1S 3D P P 3S P 4H 5D'
// Kravpasset: Syd har singel i deras färg (pass = krav), Nord två ruter (X).
const K1 = giv('155-k1', 'N', 'none', 'S:AQ4 H:KQJ87 D:93 C:K52', 'S:J6 H:52 D:AKJT84 C:A96', 'S:K873 H:A964 D:5 C:QJ43', 'S:T952 H:T3 D:Q762 C:T87')
// Samma läge, men Nord har sex hjärter och singel ruter → bjuder vidare.
const K2 = giv('155-k2', 'N', 'none', 'S:AQ4 H:KQJ872 D:3 C:K52', 'S:J6 H:5 D:AKJT984 C:A96', 'S:K873 H:A964 D:5 C:QJ43', 'S:T952 H:T3 D:Q762 C:T87')
const K_BUD = '1H 2D 3D 4D 4H 5D'

describe('#155 — kravpass: vi passar inte ut deras offring odubblad', () => {
  it('hp med kod', () => {
    summa40(RAPPORT, [9, 7, 8, 16])
    summa40(K1, [15, 13, 10, 2])
    summa40(K2, [15, 13, 10, 2])
  })
  it('rapporten: Väst (två ruter, 16 hp) straffdubblar 5♦', () => {
    const t = bud(RAPPORT, RAPPORT_BUD, 'W')
    expect(t.call.bid).toBe('X')
    expect(t.källa).toMatch(/kravpass/)
  })
  it('rapporten: Öst låter partnerns straffdubbling stå', () => {
    expect(bud(RAPPORT, RAPPORT_BUD + ' X P', 'E').call.bid).toBe('P')
  })
  it('första hand med singel i deras färg passar — kravpass', () => {
    const t = bud(K1, K_BUD, 'S')
    expect(t.call.bid).toBe('P')
    expect(t.källa).toMatch(/kravpass/)
  })
  it('sista hand passar aldrig: två ruter → X', () => {
    const t = bud(K1, K_BUD + ' P P', 'N')
    expect(t.call.bid).toBe('X')
    expect(t.källa).toMatch(/kravpass/)
  })
  it('sista hand med extra längd och korthet bjuder vidare → 5♥', () => {
    expect(bud(K2, K_BUD + ' P P', 'N').call.bid).toBe('5H')
  })
})

describe('#155 — kravpasset gäller inte spärr eller offring', () => {
  it('spärrhöjningen 1♠–(2♥)–4♠–(5♥): inget kravpass', () => {
    const t = bud(K1, '1S 2H 4S 5H', 'N')
    expect(t.källa).not.toMatch(/kravpass/)
  })
  it('spärröppningen 4♥–(5♦): inget kravpass', () => {
    expect(bud(K1, '4H 5D', 'S').källa).not.toMatch(/kravpass/)
  })
  it('de bjöd utgång före oss (1♥–(4♠)–5♥–(5♠)): inget kravpass', () => {
    expect(bud(K1, '1H 4S 5H 5S', 'N').källa).not.toMatch(/kravpass/)
  })
})

describe('#155 — förklaringarna', () => {
  it('passet är krav', () => {
    const h = H('N', K_BUD + ' P')
    const m = meaningOf(h, h.length - 1)
    expect(m.rule).toBe('kravpass')
    expect(m.forcing).toBe('krav-1-rond')
  })
  it('dubblingen är straff', () => {
    const h = H('S', RAPPORT_BUD + ' X')
    const m = meaningOf(h, h.length - 1)
    expect(m.rule).toBe('kravpass: straffdubbling')
    expect(m.text).toMatch(/^Straffdubbling/)
  })
  it('sista hands dubbling efter kravpasset', () => {
    const h = H('N', K_BUD + ' P P X')
    expect(meaningOf(h, h.length - 1).rule).toBe('kravpass: straffdubbling')
  })
})
