// FACIT — felrapport #142 (Väst giv, ingen i zon): 1NT–P–P–2♥–P–? med
// ♠T963 ♥AK3 passade. Ägarbeslut 2026-12-08: advancern väljer alltid sin
// LÄNGSTA högfärg mot DONT 2♥ (♥+♠, 5-4+); lika långa → pass (§7.6).
import { describe, expect, it } from 'vitest'
import { parseHand } from '../bidding'
import { advanceDONT } from './dont'
import { meaningOf } from './auction-meaning'

const svar = (h: string) => advanceDONT(parseHand(h), '2H').call

describe('felrapport #142 – längsta högfärgen mot DONT 2♥', () => {
  it('fyra spader och tre hjärter → 2♠', () => expect(svar('S:T963 H:AK3 D:T854 C:A7')).toBe('2S'))
  it('tre spader och två hjärter → 2♠', () => expect(svar('S:T96 H:A3 D:T854 C:A742')).toBe('2S'))
  it('lika långa → pass', () => {
    expect(svar('S:T96 H:AK3 D:T854 C:A74')).toBe('P')
    expect(svar('S:T9 H:A3 D:T8543 C:A742')).toBe('P')
  })
  it('fler hjärter → pass', () => expect(svar('S:T9 H:AK3 D:T854 C:A742')).toBe('P'))
  it('budförklaringen lovar 5-4, som boken', () => {
    const h = [{ seat: 'W', bid: '1NT' }, { seat: 'N', bid: 'P' }, { seat: 'E', bid: 'P' }, { seat: 'S', bid: '2H' }]
    const t = meaningOf(h as never, 3).text
    expect(t).toContain('5–4')
    expect(t).not.toContain('4–4')
  })
})
