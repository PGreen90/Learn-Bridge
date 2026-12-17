// FACIT FÖRE FIX — felrapport #161 (2026-12-16, avsändare okänd), ordagrant:
// "Med 7 ko sp och bra kort kan man inte bjuda endast 2 så på p 1 NT . 3 eller
// jag bjuder 4 sp". Nord ♠AKJ9832 ♥– ♦K742 ♣Q5 klev in 1♠ över 1♣, partnern
// svarade 1NT och Nord bjöd 2♠. Regeln för inklivarens återbud efter partnerns
// 1NT saknades. Ägarbeslut 2026-12-17 (tabellen i §7.1):
//   pass            jämn hand, femkortsfärg
//   2 i egen färg   sex kort, minimum – slutbud
//   3 i egen färg   sex bra kort och 14–16 hp – inbjudan
//   4♥/4♠           sju kort och 12+ hp
//   ny lägre färg   fyra kort, inte krav
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
/** Nords hand + de 39 övriga korten utdelade i ordning (motorn läser bara Nords). */
const giv = (north: string): Deal => {
  const N = parseHand(north)
  const har = new Set(N.map((k) => k.suit + k.rank))
  const rest: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))).filter((k) => !har.has(k.suit + k.rank))
  return { id: 'f161', board: 8, dealer: 'W', vulnerability: 'none', hands: { N, E: rest.slice(0, 13), S: rest.slice(13, 26), W: rest.slice(26, 39) } }
}
const H = (s: string): ResolvedCall[] => {
  let seat: Seat = 'W'
  return s.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
const bud = (north: string, auktion = '1C 1S P 1NT P') => decideCall(giv(north), H(auktion), 'N')

describe('#161: inklivarens återbud efter partnerns 1NT', () => {
  it('rapportens giv: hp 13/5/9/13 och Nord bjuder 4♠', () => {
    const hp = ['S:AKJ9832 H:- D:K742 C:Q5', 'S:QT H:QJT8763 D:T985 C:-', 'S:74 H:52 D:Q3 C:AK98732', 'S:65 H:AK94 D:AJ6 C:JT64'].map((h) => hcp(parseHand(h)))
    expect(hp).toEqual([13, 5, 9, 13])
    expect(bud('S:AKJ9832 H:- D:K742 C:Q5')).toMatchObject({ bid: '4S', rule: 'inklivaren efter 1NT: utgång' })
  })

  it('jämn hand med femkortsfärg passar', () => {
    expect(hcp(parseHand('S:KQJ94 H:A73 D:K82 C:64'))).toBe(13)
    expect(bud('S:KQJ94 H:A73 D:K82 C:64')).toMatchObject({ bid: 'P', rule: 'inklivaren efter 1NT: pass' })
    expect(bud('S:AQ943 H:52 D:KJ82 C:64')).toMatchObject({ bid: 'P' }) // 5-4-2-2 räknas som jämn
  })

  it('sex kort och minimum → 2 i egen färg (slutbud)', () => {
    expect(hcp(parseHand('S:KJT943 H:A7 D:Q82 C:64'))).toBe(10)
    expect(bud('S:KJT943 H:A7 D:Q82 C:64')).toMatchObject({ bid: '2S', rule: 'inklivaren efter 1NT: slutbud' })
  })

  it('sex bra kort och 14–16 hp → 3 i egen färg (inbjudan)', () => {
    expect(hcp(parseHand('S:AKJ943 H:A7 D:K82 C:64'))).toBe(15)
    expect(bud('S:AKJ943 H:A7 D:K82 C:64')).toMatchObject({ bid: '3S', rule: 'inklivaren efter 1NT: inbjudan' })
  })

  it('14–16 hp men en tunn sexkortsfärg → bara 2', () => {
    expect(hcp(parseHand('S:Q98432 H:AK D:A82 C:Q4'))).toBe(15)
    expect(bud('S:Q98432 H:AK D:A82 C:Q4')).toMatchObject({ bid: '2S' })
  })

  it('sju kort men under 12 hp → 2 i egen färg', () => {
    expect(hcp(parseHand('S:QJ98732 H:A D:Q742 C:5'))).toBe(9)
    expect(bud('S:QJ98732 H:A D:Q742 C:5')).toMatchObject({ bid: '2S' })
  })

  it('sju hjärter och 12+ hp → 4♥', () => {
    expect(hcp(parseHand('S:5 H:AKQ9832 D:74 C:K52'))).toBe(12)
    expect(bud('S:5 H:AKQ9832 D:74 C:K52', '1D 1H P 1NT P')).toMatchObject({ bid: '4H', rule: 'inklivaren efter 1NT: utgång' })
  })

  it('fem-fyra med kortfärg → den lägre fyrkortsfärgen (inte krav)', () => {
    expect(hcp(parseHand('S:AQ943 H:5 D:KJ82 C:J64'))).toBe(11)
    expect(bud('S:AQ943 H:5 D:KJ82 C:J64')).toMatchObject({ bid: '2D', rule: 'inklivaren efter 1NT: ny färg' })
  })

  it('lågfärg: bra sjukortsfärg och 14–16 hp bjuder in med 3♦ (ingen lågfärgsutgång)', () => {
    expect(hcp(parseHand('S:A5 H:82 D:AKJ9432 C:K4'))).toBe(15)
    expect(bud('S:A5 H:82 D:AKJ9432 C:K4', '1C 1D P 1NT P')).toMatchObject({ bid: '3D', rule: 'inklivaren efter 1NT: inbjudan' })
  })
})
