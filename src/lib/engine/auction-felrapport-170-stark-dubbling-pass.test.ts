// FACIT FÖRE FIX — felrapport #170 (Dagens MP% nr 138 giv 9, avsändare PGreen90),
// ordagrant: "Efter X och 1 HJ kan inte p bjuda 1 sp utan pass" — Nord bjöd 1♠
// på ♠T72 och 3 hp över partnerns dubbling + egen färg; det slutade i 3♠ dubblat.
// Ägarbeslut 2026-12-18 (§7.4): dubbling + egen färg är INTE krav. Advancern
// passar alltid med under 6 hp utan stöd; med stöd (3+): 8+ hp hoppar till
// utgång, 4–7 hp bjuder in, 0–3 hp passar.
// Hp på den rapporterade given räknade med kod (scripts/givmall.mjs): N 3 · Ö 14 · S 16 · V 7.
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const ensam = (hand: string): Deal => {
  const mina = parseHand(hand)
  const har = new Set(mina.map((k) => k.suit + k.rank))
  const rest: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))).filter((k) => !har.has(k.suit + k.rank))
  return { id: 'ensam', board: 9, dealer: 'N', vulnerability: 'ew', hands: { N: mina, E: rest.slice(0, 13), S: rest.slice(13, 26), W: rest.slice(26, 39) } }
}
const AUKTION: ResolvedCall[] = 'P 1C X P 1D P 1H P'.split(' ').map((bid, i) => ({ seat: ORDER[i % 4], bid }) as ResolvedCall)
/** Nords bud över partnerns dubbling + 1♥, bara ur den egna handen. */
const nord = (hand: string) => ({ bid: decideCall(ensam(hand), AUKTION, 'N').bid, hp: hcp(parseHand(hand)) })

describe('felrapport #170 — dubbling + egen färg är inte krav (§7.4)', () => {
  it('den rapporterade handen (3 hp, ♥Q7) passar 1♥', () => {
    expect(nord('S:T72 H:Q7 D:J962 C:5432')).toEqual({ bid: 'P', hp: 3 })
  })
  it('utan stöd: under 6 hp passar alltid, 6+ hp bjuder vidare', () => {
    expect(nord('S:QT72 H:Q7 D:J962 C:543')).toEqual({ bid: 'P', hp: 5 })
    const medVärden = nord('S:KT72 H:Q7 D:K962 C:543')
    expect(medVärden.hp).toBe(8)
    expect(medVärden.bid).not.toBe('P')
  })
  it('dubblaren hoppar en nivå med 20+ hp, annars lägsta nivå', () => {
    const hist: ResolvedCall[] = 'P 1C X P 1D P'.split(' ').map((bid, i) => ({ seat: ORDER[i % 4], bid }) as ResolvedCall)
    const syd = (hand: string) => {
      const mina = parseHand(hand)
      const har = new Set(mina.map((k) => k.suit + k.rank))
      const rest: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))).filter((k) => !har.has(k.suit + k.rank))
      const deal: Deal = { id: 'ensam', board: 9, dealer: 'N', vulnerability: 'ew', hands: { S: mina, N: rest.slice(0, 13), E: rest.slice(13, 26), W: rest.slice(26, 39) } }
      return { bid: decideCall(deal, hist, 'S').bid, hp: hcp(mina) }
    }
    expect(syd('S:AK4 H:AKJ432 D:AQ8 C:4')).toEqual({ bid: '2H', hp: 21 })
    expect(syd('S:A94 H:AKJ432 D:AQ8 C:4')).toEqual({ bid: '1H', hp: 18 })
  })
  it('med tre hjärter: 0–3 pass, 4–7 inbjudan, 8+ utgång', () => {
    expect(nord('S:T72 H:Q74 D:J962 C:543')).toEqual({ bid: 'P', hp: 3 })
    expect(nord('S:T72 H:Q74 D:K962 C:543')).toEqual({ bid: '3H', hp: 5 })
    expect(nord('S:T72 H:Q74 D:KQ62 C:543')).toEqual({ bid: '3H', hp: 7 })
    expect(nord('S:K72 H:Q74 D:K962 C:543')).toEqual({ bid: '4H', hp: 8 })
  })
})
