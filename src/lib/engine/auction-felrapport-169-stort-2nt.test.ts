// FACIT FÖRE FIX — felrapport #169 (Dagens MP% nr 138 giv 7, avsändare PGreen90),
// ordagrant: "Både inklivet med 3 ru är vansinnigt , men får inte passas av
// någondera fi" — 2NT–(3♦) passades ut med 30 hp hos öppnarsidan.
// Regeln saknades: ingen struktur för inkliv över vår 2NT-öppning.
// Ägarbeslut 2026-12-18 (§4.3c): X = minst en fyrkorts högfärg 5+ hp ·
// 3♥/3♠ = femkortsfärg 5+ hp, krav · 3NT = spela · pass = 0–4 hp ·
// öppnaren väcker med X när inklivet passas runt.
// Hp på den rapporterade given räknade med kod: N 3 · Ö 9 · S 7 · V 21 (summa 40).
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const ensam = (seat: Seat, hand: string): Deal => {
  const mina = parseHand(hand)
  const har = new Set(mina.map((k) => k.suit + k.rank))
  const rest: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))).filter((k) => !har.has(k.suit + k.rank))
  const övriga = ORDER.filter((s) => s !== seat)
  const hands = { [seat]: mina, [övriga[0]]: rest.slice(0, 13), [övriga[1]]: rest.slice(13, 26), [övriga[2]]: rest.slice(26, 39) } as Deal['hands']
  return { id: 'ensam', board: 7, dealer: 'S', vulnerability: 'all', hands }
}
const H = (s: string): ResolvedCall[] => {
  let seat: Seat = 'S'
  return s.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
/** Stolens bud efter auktionen `s` (giv Syd), bara ur den egna handen. */
const bud = (seat: Seat, hand: string, s: string) => decideCall(ensam(seat, hand), H(s), seat).bid

const ÖST = 'S:K865 H:KT96 D:93 C:K96'
const VÄST = 'S:A42 H:AQ743 D:AQJ C:A8'

describe('felrapport #169 — inkliv över vår 2NT-öppning (§4.3c)', () => {
  it('den rapporterade given: X – 3♥ – 4♥', () => {
    expect(hcp(parseHand(ÖST))).toBe(9)
    expect(hcp(parseHand(VÄST))).toBe(21)
    expect(bud('E', ÖST, 'P 2NT 3D')).toBe('X')
    expect(bud('W', VÄST, 'P 2NT 3D X P')).toBe('3H')
    expect(bud('E', ÖST, 'P 2NT 3D X P 3H P')).toBe('4H')
    expect(bud('W', VÄST, 'P 2NT 3D X P 3H P 4H P')).toBe('P')
  })

  it('0–4 hp passar, och öppnaren väcker med X', () => {
    const svag = 'S:8654 H:T96 D:93 C:J962'
    expect(hcp(parseHand(svag))).toBeLessThanOrEqual(4)
    expect(bud('E', svag, 'P 2NT 3D')).toBe('P')
    expect(bud('W', VÄST, 'P 2NT 3D P P')).toBe('X')
    // Svararen tar ut i sin högfärg; öppnaren passar svaret.
    expect(bud('E', svag, 'P 2NT 3D P P X P')).toBe('3S')
    expect(bud('W', VÄST, 'P 2NT 3D P P X P 3S P')).toBe('P')
  })

  it('femkorts högfärg bjuds naturligt och är krav', () => {
    const fem = 'S:KJ865 H:T9 D:93 C:K962'
    expect(bud('E', fem, 'P 2NT 3D')).toBe('3S')
    expect(bud('W', VÄST, 'P 2NT 3D 3S P')).toBe('4S') // tre spader
    expect(bud('W', 'S:A4 H:AQ74 D:AQJ3 C:A82', 'P 2NT 3D 3S P')).toBe('3NT') // dubbelton
    expect(bud('E', fem, 'P 2NT 3D 3S P 3NT P')).toBe('P')
  })

  it('utan högfärg: 3NT', () => {
    expect(bud('E', 'S:865 H:T96 D:K93 C:K962', 'P 2NT 3D')).toBe('3NT')
  })

  it('öppnaren utan högfärg svarar 3NT på X; svararen rättar 3♥ till 3♠ med bara spader', () => {
    expect(bud('W', 'S:A42 H:AQ3 D:AQJ3 C:A82', 'P 2NT 3D X P')).toBe('3NT')
    const baraSpader = 'S:K865 H:T9 D:932 C:K962'
    expect(bud('E', baraSpader, 'P 2NT 3D')).toBe('X')
    expect(bud('E', baraSpader, 'P 2NT 3D X P 3H P')).toBe('3S')
    expect(bud('W', VÄST, 'P 2NT 3D X P 3H P 3S P')).toBe('3NT') // tre spader
    expect(bud('W', 'S:AQ42 H:AQ73 D:AQ C:A82', 'P 2NT 3D X P 3H P 3S P')).toBe('4S')
  })

  it('över 3♥ lovar X fyra spader', () => {
    const sp = 'S:K865 H:96 D:K932 C:962'
    expect(bud('E', sp, 'P 2NT 3H')).toBe('X')
    expect(bud('W', 'S:AQ42 H:A73 D:AQJ C:A82', 'P 2NT 3H X P')).toBe('3S')
    expect(bud('E', sp, 'P 2NT 3H X P 3S P')).toBe('4S')
    expect(bud('W', 'S:A42 H:AQ3 D:AQJ3 C:A82', 'P 2NT 3H X P')).toBe('3NT')
  })
})
