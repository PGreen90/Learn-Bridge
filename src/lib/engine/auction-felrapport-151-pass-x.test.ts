// FACIT FÖRE FIX — felrapport #151, resten (ägarbeslut 2026-12-16, "Skola 1"):
// vår starka 2♣ störs av ett färginkliv, svararens FÖRSTA tur.
//   · pass  = svag hand eller inget bra bud (öppnaren passar aldrig ut inklivet)
//   · X     = straff
//   · egen färg = fem kort och styrka som ett positivt svar ostört (8+), utgångskrav
//   · öppnarens färgbud efter svararens pass = krav för en rond
// Källa för skolan: bridgebum.com/strong_2c.php. Hp räknade med kod (summa 40).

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
const giv = (id: string, n: string, e: string, s: string, w: string): Deal =>
  ({ id, board: 1, dealer: 'N', vulnerability: 'none', hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } })
const bud = (d: Deal, hist: string, seat: Seat) => decideCallTraced(d, H('N', hist), seat)
const summa40 = (d: Deal, vantat: number[]) => {
  expect(ORDER.map((s) => hcp(d.hands[s]))).toEqual(vantat)
  expect(vantat.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}

// Rapportens giv: Syd ♠73 ♥J985 ♦32 ♣AKT52 (8 hp, fem klöver).
const RAPPORT = giv('rapport-151', 'S:AJT65 H:A D:AKQJ C:QJ9', 'S:Q84 H:KQ7632 D:T6 C:74', 'S:73 H:J985 D:32 C:AKT52', 'S:K92 H:T4 D:98754 C:863')
// Svag svarare (1 hp, fem små klöver).
const SVAG = giv('151-svag', 'S:AJT65 H:A D:AKQJ C:QJ9', 'S:Q84 H:KQ7632 D:T6 C:AK', 'S:73 H:J985 D:32 C:T8652', 'S:K92 H:T4 D:98754 C:743')
// Straffhand: ♥QJT95 bakom inklivaren, ingen egen färg.
const STRAFF = giv('151-straff', 'S:AKJ65 H:- D:AKQJ C:QJ92', 'S:Q84 H:AK7632 D:T6 C:A7', 'S:73 H:QJT95 D:32 C:K865', 'S:T92 H:84 D:98754 C:T43')
// 7 hp utan femkortsfärg och utan stopp: väntar med pass, har spaderstöd.
const VANTAR = giv('151-vantar', 'S:AJT65 H:A D:AKQJ C:QJ9', 'S:Q84 H:KQ7632 D:T6 C:A7', 'S:K73 H:J98 D:432 C:KT52', 'S:92 H:T54 D:9875 C:8643')
// 9 hp jämn med hjärterstopp.
const SANG = giv('151-sang', 'S:AJT65 H:A D:AKQJ C:QJ9', 'S:Q84 H:K97632 D:T6 C:A7', 'S:K73 H:QJ8 D:432 C:KT52', 'S:92 H:T54 D:9875 C:8643')

describe('#151 resten — svararens första tur över inklivet på 2♣ (skola 1)', () => {
  it('hp med kod', () => {
    summa40(RAPPORT, [22, 7, 8, 3])
    summa40(SVAG, [22, 14, 1, 3])
    summa40(STRAFF, [21, 13, 6, 0])
    summa40(VANTAR, [22, 11, 7, 0])
    summa40(SANG, [22, 9, 9, 0])
  })
  it('rapportens hand: fem klöver och 8 hp → fritt 3♣ (utgångskrav)', () => {
    const t = bud(RAPPORT, '2C 2H', 'S')
    expect(t.call.bid).toBe('3C')
    expect(t.källa).toMatch(/stört-2♣-svararen/)
  })
  it('svag hand passar — med en regel, inte "ingen regel"', () => {
    const t = bud(SVAG, '2C 2H', 'S')
    expect(t.call.bid).toBe('P')
    expect(t.källa).toMatch(/stört-2♣-svararen/)
  })
  it('7 hp utan femkortsfärg och utan stopp väntar med pass', () => {
    expect(bud(VANTAR, '2C 2H', 'S').call.bid).toBe('P')
  })
  it('längd och honnörer i deras färg → X (straff), och öppnaren låter den stå', () => {
    expect(bud(STRAFF, '2C 2H', 'S').call.bid).toBe('X')
    const t = bud(STRAFF, '2C 2H X P', 'N')
    expect(t.call.bid).toBe('P')
    expect(t.källa).not.toMatch(/ingen regel/)
  })
  it('jämn hand 8+ med stopp → 2NT (naturligt, utgångskrav) och öppnaren bjuder vidare', () => {
    expect(bud(SANG, '2C 2H', 'S').call.bid).toBe('2NT')
    expect(bud(SANG, '2C 2H 2NT P', 'N').call.bid).not.toBe('P')
  })
})

describe('#151 resten — öppnarens färgbud efter svararens pass är krav', () => {
  it('öppnaren bjuder 2♠ efter pass–pass (som förut)', () => {
    expect(bud(SVAG, '2C 2H P P', 'N').call.bid).toBe('2S')
  })
  it('den svaga svararen passar inte 2♠ — visar sin klöver', () => {
    const t = bud(SVAG, '2C 2H P P 2S P', 'S')
    expect(t.call.bid).toBe('3C')
    expect(t.källa).not.toMatch(/ingen regel/)
  })
  it('svararen med tre spader höjer till utgång', () => {
    expect(bud(VANTAR, '2C 2H P P 2S P', 'S').call.bid).toBe('4S')
  })
})

describe('#151 resten — förklaringarna', () => {
  it('pass: svag hand eller inget bra bud, öppnaren bjuder igen', () => {
    const m = meaningOf(H('N', '2C 2H P'), 2)
    expect(m.rule).toBe('stört 2♣: svararens pass')
    expect(m.text).toMatch(/svag hand eller inget bra bud/)
  })
  it('X: straffdubbling, inte kooperativ', () => {
    const m = meaningOf(H('N', '2C 2H X'), 2)
    expect(m.rule).toBe('stört 2♣: straffdubbling')
    expect(m.text).toMatch(/^Straffdubbling/)
    expect(m.text).not.toMatch(/Kooperativ/)
  })
  it('2NT: naturligt positivt med stopp, utgångskrav', () => {
    const m = meaningOf(H('N', '2C 2H 2NT'), 2)
    expect(m.text).toMatch(/stopp/)
    expect(m.forcing).toBe('utgangskrav')
  })
  it('öppnarens 2♠ efter pass–pass är krav', () => {
    const m = meaningOf(H('N', '2C 2H P P 2S'), 4)
    expect(m.forcing).not.toBe('ej-krav')
    expect(m.text).toMatch(/spader/)
  })
})
