// FACIT — felrapport #138 + #139 (samma giv, Öst giv, NS i zon). Hp räknade med
// kod: 13 · 17 · 9 · 1 = 40.
//     Öst    Syd    Väst   Nord
//     1♦     pass   pass   1NT       ← balansering = 11–14
//     pass   2♥     pass   2♠
//     X      3♣     pass   5♣ ???    ← tre spader mot visade fem
// Ägarbeslut 2026-12-08: mot 11–14 är 11–12 inbjudan och 13+ utgång (3 hp högre
// än mot 15–17); ny färg på 3-läget efter överföringen är utgångskrav, och
// öppnaren visar trekortsstöd med 3♠/3♥, annars 3NT (§4.3/§7.1).
import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const D: Deal['hands'] = {
  N: parseHand('S:AJ5 H:KT2 D:QJ7 C:QT98'), E: parseHand('S:Q6 H:A5 D:AK532 C:KJ73'),
  S: parseHand('S:KT983 H:Q4 D:T4 C:A654'), W: parseHand('S:742 H:J98763 D:986 C:2'),
}
const bud = (hand: string | null, dealer: Seat, auktion: string): string => {
  let i = ORDER.indexOf(dealer)
  const h = auktion.split(' ').map((b) => ({ seat: ORDER[i++ % 4], bid: b }) as ResolvedCall)
  const seat = ORDER[i % 4]
  const hands = hand ? { ...D, [seat]: parseHand(hand) } : D
  return decideCall({ id: 'fr138', board: 2, dealer, vulnerability: 'ns', hands }, h, seat).bid
}
const BAL = '1D P P 1NT P'

describe('felrapport #138/#139 – systems on efter 1NT i balansering (11–14)', () => {
  it('händerna räknade med kod', () => {
    expect(ORDER.map((s) => hcp(D[s]))).toEqual([13, 17, 9, 1])
    for (const s of ORDER) expect(D[s]).toHaveLength(13)
  })
  it('Nord visar trekortsstödet: 3♠, med och utan deras X', () => {
    expect(bud(null, 'E', `${BAL} 2H P 2S X 3C P`)).toBe('3S')
    expect(bud(null, 'E', `${BAL} 2H P 2S P 3C P`)).toBe('3S')
  })
  it('utan trekortsstöd → 3NT', () => {
    expect(bud('S:A5 H:KT42 D:QJ7 C:QT98', 'E', `${BAL} 2H P 2S X 3C P`)).toBe('3NT')
  })
  it('utgångskravet passas inte: 3♠ → 4♠', () => {
    expect(bud('S:KQ983 H:Q4 D:T4 C:AK54', 'E', `${BAL} 2H P 2S P 3C P 3S P`)).toBe('4S')
  })
  it('Syds 9 hp: överför och passar 2♠, även dubblat', () => {
    expect(bud(null, 'E', BAL)).toBe('2H')
    expect(bud(null, 'E', `${BAL} 2H P 2S P`)).toBe('P')
    expect(bud(null, 'E', `${BAL} 2H P 2S X`)).toBe('P')
  })
  it('jämn hand utan högfärg: 10 pass · 11–12 2NT · 13 3NT', () => {
    expect(bud('S:K83 H:Q42 D:T54 C:AJ54', 'E', BAL)).toBe('P')
    expect(bud('S:K83 H:K42 D:T54 C:AJ54', 'E', BAL)).toBe('2NT')
    expect(bud('S:K83 H:A42 D:J54 C:AJ54', 'E', BAL)).toBe('3NT')
  })
  it('1NT-budaren dömer inbjudan på 11–14: 13 ja, 11 nej', () => {
    expect(bud(null, 'E', `${BAL} 2NT P`)).toBe('3NT')
    expect(bud('S:AJ5 H:K32 D:Q73 C:J982', 'E', `${BAL} 2NT P`)).toBe('P')
    expect(bud(null, 'E', `${BAL} 2H P 2S P 2NT P`)).toBe('4S')
  })
  it('efter överföringen: 11 med fem spader → 2NT, 13 → 3NT (välj utgång) → 4♠', () => {
    expect(bud('S:KQ983 H:Q4 D:T43 C:A54', 'E', `${BAL} 2H P 2S P`)).toBe('2NT')
    expect(bud('S:KQ983 H:Q4 D:J43 C:AQ5', 'E', `${BAL} 2H P 2S P`)).toBe('3NT')
    expect(bud(null, 'E', `${BAL} 2H P 2S P 3NT P`)).toBe('4S')
  })
  it('efter Stayman: 11 med fit → 3♠ (inbjudan), 13 → 4♠', () => {
    expect(bud('S:KQ83 H:Q4 D:T432 C:A54', 'E', `${BAL} 2C P 2S P`)).toBe('3S')
    expect(bud('S:KQ83 H:Q4 D:J432 C:AQ5', 'E', `${BAL} 2C P 2S P`)).toBe('4S')
  })
  it('samma svar efter vår 1NT-öppning: tre spader → 3♠, annars 3NT', () => {
    expect(bud('S:AJ5 H:KQ2 D:KJ7 C:QT98', 'N', '1NT P 2H P 2S P 3C P')).toBe('3S')
    expect(bud('S:A5 H:KQ42 D:KJ7 C:KT98', 'N', '1NT P 2H P 2S P 3C P')).toBe('3NT')
    expect(bud('S:AQ983 H:Q4 D:T4 C:AJ54', 'N', '1NT P 2H P 2S P 3C P 3S P')).toBe('4S')
  })
  it('direkt 1NT-inkliv (15–18) har kvar de vanliga gränserna', () => {
    expect(bud('S:K83 H:Q42 D:T54 C:AJ54', 'N', '1D 1NT P')).toBe('3NT')
  })
})
