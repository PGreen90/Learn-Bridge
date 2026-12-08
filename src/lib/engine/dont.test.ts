import { describe, expect, it } from 'vitest'
import { parseHand } from '../bidding'
import { dontOvercall, advanceDONT } from './dont'

const d = (n: string) => dontOvercall(parseHand(n)).call

describe('dontOvercall – DONT mot deras 1NT (§7.5)', () => {
  it('enfärgshand (hjärter 6+) → X', () => {
    expect(d('S:32 H:KQ9876 D:K32 C:32')).toBe('X')
  })
  it('klöver + högre färg → 2♣', () => {
    expect(d('S:32 H:KQ43 D:32 C:KQ542')).toBe('2C')
  })
  it('ruter + högre färg → 2♦', () => {
    expect(d('S:32 H:KQ43 D:KQ542 C:32')).toBe('2D')
  })
  it('hjärter + spader → 2♥', () => {
    expect(d('S:KQ43 H:KQ542 D:32 C:32')).toBe('2H')
  })
  it('svag spader-enfärgare → 2♠', () => {
    expect(d('S:KQ9876 H:32 D:K32 C:32')).toBe('2S')
  })
  it('ingen en-/tvåfärgshand → pass', () => {
    expect(d('S:QJ3 H:QJ3 D:QJ3 C:J32')).toBe('P')
  })
})

describe('advanceDONT', () => {
  it('svar på X → 2♣ (relä)', () => {
    expect(advanceDONT(parseHand('S:432 H:432 D:5432 C:432'), 'X').call).toBe('2C')
  })

  // Felrapport #20: efter 2♣ (klöver + högre) fick advancern ALLTID pass, även
  // med singel klöver → misfit. Nu: stöd i klöver passar, utan stöd relä 2♦.
  it('2♣ med singel klöver → 2♦ (pass-eller-rätta, ej pass)', () => {
    // Nord i bricka 12: ♠JT97 ♥J732 ♦9862 ♣K – 1 klöver.
    expect(advanceDONT(parseHand('S:JT97 H:J732 D:9862 C:K'), '2C').call).toBe('2D')
  })
  it('2♣ med klöverstöd (3+) → pass', () => {
    expect(advanceDONT(parseHand('S:J97 H:J72 D:982 C:K843'), '2C').call).toBe('P')
  })
  it('2♦ utan ruterstöd → 2♥ (pass-eller-rätta)', () => {
    expect(advanceDONT(parseHand('S:KJ97 H:KJ72 D:2 C:9843'), '2D').call).toBe('2H')
  })
})

// Felrapport #83 (2026-09-25): efter partnerns 2♥ (hjärter + spader) passade
// advancern med ♠AKJT9 ♥A3 — "stöd antas". Med fler spader än hjärter (eller
// högst två hjärter) väljs spader: 2♠ till spel.
describe('advanceDONT efter 2♥ (hjärter + spader) – välj den längre högfärgen', () => {
  it('♠AKJT9 ♥A3 → 2♠', () => {
    expect(advanceDONT(parseHand('S:AKJT9 H:A3 D:64 C:T876'), '2H').call).toBe('2S')
  })
  // Ägarbeslut 2026-12-08 (felrapport #142): längsta högfärgen även med tre hjärter.
  it('fyra spader och tre hjärter → 2♠', () => {
    expect(advanceDONT(parseHand('S:AKJT H:A32 D:64 C:T876'), '2H').call).toBe('2S')
  })
  it('två hjärter men lika kort i spader → pass (ingen bättre plats)', () => {
    expect(advanceDONT(parseHand('S:A3 H:K2 D:QT764 C:T876'), '2H').call).toBe('P')
  })
})
