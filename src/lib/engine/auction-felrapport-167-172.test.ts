// FACIT FÖRE FIX — felrapporterna #167, #168, #171 och #172 (2026-12-17/18).
// Alla fyra sågs falla mot motorn före fixen (probe 2026-12-18): 4♠ / 3♥ utpassat /
// pass på kontrollbudet / 4♠.
//
// #167 (Dagens IMP nr 138 giv 6, avsändare okänd), ordagrant: "Efter pass i
//   förhand kan inte utgång vara aktuellt utan mina 2 sp är kämpande . Sedan
//   kanske x varit ett bättre  bud , men det försvarar inte 4 så" — Nord
//   dubblade 1♦, passade partnerns fria 1♠ och hoppade sedan till 4♠ på 12 hp
//   när partnern bara bjöd om färgen.
// #168 (Dagens IMP nr 138 giv 8, avsändare okänd), ordagrant: "2 NT svaret är ju
//   utg krav med 4+ stöd och sedan passar öh på 3 HJ ??" — 1♥–2NT (Jacoby)–(3♦)
//   passades ut i 3♥ med 26 hp och nio trumf.
// #171 (Daily Matchpoints nr 139 giv 3, avsändare Green), ordagrant: "Datorn
//   passar på kontrollbud. Ser även ut som att det har hänt för gunnar och co"
//   — 1♥–2♦–3♦–4♦–4♠ passades; bottarna själva stannade i 4♥ med 36 hp.
// #172 (Daily Matchpoints nr 139 giv 5, avsändare Green), ordagrant: "Syd passar
//   i första vändan = under 6 poäng. Nord skall förstå att syd bara är inne och
//   stör budgivningen. Tävlar till två nivå. Nord skall passa av på två nivå om
//   inte superstark hand" — Nord hoppade till 4♠ på 15 hp.
// Hp räknade med kod: #167 12/8/8/12 · #168 4/13/10/13 · #171 20/2/16/2 · #172 15/12/2/11.
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'
import { kontrollbudslage } from './kontrollbud'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const mk = (id: string, dealer: Seat, vul: Deal['vulnerability'], N: string, E: string, S: string, W: string): Deal =>
  ({ id, board: 1, dealer, vulnerability: vul, hands: { N: parseHand(N), E: parseHand(E), S: parseHand(S), W: parseHand(W) } })
/** En hand på stolen `seat` + de 39 övriga korten utdelade i ordning (motorn läser bara den egna). */
const ensam = (seat: Seat, hand: string, dealer: Seat, vul: Deal['vulnerability']): Deal => {
  const mina = parseHand(hand)
  const har = new Set(mina.map((k) => k.suit + k.rank))
  const rest: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))).filter((k) => !har.has(k.suit + k.rank))
  const övriga = ORDER.filter((s) => s !== seat)
  const hands = { [seat]: mina, [övriga[0]]: rest.slice(0, 13), [övriga[1]]: rest.slice(13, 26), [övriga[2]]: rest.slice(26, 39) } as Deal['hands']
  return { id: 'ensam', board: 1, dealer, vulnerability: vul, hands }
}
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
const hp40 = (d: Deal, hp: number[]) => {
  expect(ORDER.map((s) => hcp(d.hands[s]))).toEqual(hp)
  expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}
/** Bottarna bjuder hela given själva. */
const botar = (d: Deal): string => {
  const h: ResolvedCall[] = []
  let seat = d.dealer
  while (h.length < 4 || !h.slice(-3).every((c) => c.bid === 'P')) {
    h.push(decideCall(d, h, seat))
    seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]
    if (h.length > 40) break
  }
  return h.map((c) => c.bid).join(' ')
}

describe('#167: partnerns ombud av en färg jag redan passat på är bara kämpande', () => {
  const D = mk('167', 'E', 'ew', 'S:K62 H:QT87 D:K C:KJ543', 'S:Q7 H:A5432 D:QT632 C:2', 'S:J843 H:KJ D:J87 C:Q987', 'S:AT95 H:96 D:A954 C:AT6')
  it('hp med kod', () => hp40(D, [12, 8, 8, 12]))
  it('Nord passar 2♠ — inte 4♠', () => {
    expect(decideCall(D, H('E', 'P P 1D X 1H 1S P P 2D 2S P'), 'N')).toMatchObject({ bid: 'P' })
  })
})

describe('#168: Jacoby 2NT är utgångskrav även när de kliver in', () => {
  const D = mk('168', 'W', 'none', 'S:Q96 H:92 D:9 C:Q876542', 'S:K874 H:KQT76 D:Q86 C:K', 'S:J53 H:8 D:KJT7532 C:AJ', 'S:AT2 H:AJ543 D:A4 C:T93')
  it('hp med kod', () => hp40(D, [4, 13, 10, 13]))
  it('öppnaren bjuder 4♥ över 3♦', () => {
    expect(decideCall(D, H('W', '1H P 2NT 3D'), 'W')).toMatchObject({ bid: '4H' })
  })
  it('passar öppnaren ändå bjuder svararen 4♥ — inte 3♥', () => {
    expect(decideCall(D, H('W', '1H P 2NT 3D P P'), 'E')).toMatchObject({ bid: '4H' })
  })
  it('och på svararens 3♥ höjer öppnaren till 4♥', () => {
    expect(decideCall(D, H('W', '1H P 2NT 3D P P 3H P'), 'W')).toMatchObject({ bid: '4H' })
  })
  it('ostört är allt som förut', () => {
    expect(botar(D)).toBe('1H P 2NT P 4H P P P')
  })
})

describe('#171: 4m i den satta lågfärgen öppnar kontrollbudsronden (1♥–2♦–3♦–4♦)', () => {
  const D = mk('171', 'S', 'ew', 'S:- H:A4 D:AKT652 C:AKQT6', 'S:8653 H:J963 D:J3 C:875', 'S:AKQ H:KQ872 D:Q874 C:9', 'S:JT9742 H:T5 D:9 C:J432')
  it('hp med kod', () => hp40(D, [20, 2, 16, 2]))
  it('4♠ efter 4♦ läses som kontrollbud med ruter som trumf', () => {
    const h = H('S', '1H P 2D P 3D P 4D P 4S P')
    expect(kontrollbudslage(h, 'N')).toEqual({ trump: 'diamonds', cueIndex: 8 })
  })
  it('Nord passar inte kontrollbudet 4♠', () => {
    expect(decideCall(D, H('S', '1H P 2D P 3D P 4D P 4S P'), 'N').bid).not.toBe('P')
  })
  it('öppnaren visar sin billigaste kontroll över 4♦', () => {
    expect(decideCall(D, H('S', '1H P 2D P 3D P 4D P'), 'S')).toMatchObject({ bid: '4H', rule: 'cue-bid' })
  })
  it('Nord passar inte heller 4♥ — det är ett kontrollbud, ingen placering', () => {
    expect(decideCall(D, H('S', '1H P 2D P 3D P 4D P 4H P'), 'N').bid).not.toBe('P')
  })
  it('bottarna når slam i ruter på egen hand', () => {
    expect(botar(D)).toMatch(/ [67]D P P P$/)
  })
})

describe('#172: höjning från den som passade öppningen tävlar bara', () => {
  const D = mk('172', 'N', 'ns', 'S:KQJ82 H:KQ763 D:- C:AT2', 'S:AT953 H:5 D:AJT C:K983', 'S:64 H:8 D:Q96432 C:7654', 'S:7 H:AJT942 D:K875 C:QJ')
  const A = '1S P P 2H P P 2S P'
  it('hp med kod', () => hp40(D, [15, 12, 2, 11]))
  it('Nord passar 2♠ — inte 4♠', () => {
    expect(decideCall(D, H('N', A), 'N')).toMatchObject({ bid: 'P' })
  })
  it('19+ hp bjuder in med 3♠', () => {
    const stark = 'S:AKQ82 H:AK63 D:- C:KJ32'
    expect(hcp(parseHand(stark))).toBe(20)
    expect(decideCall(ensam('N', stark, 'N', 'ns'), H('N', A), 'N')).toMatchObject({ bid: '3S', rule: 'inbjudan mot passad höjning' })
  })
  it('den passade handen svarar på inbjudan: tre trumf och 4–5 hp → 4♠, annars pass', () => {
    const topp = 'S:J64 H:82 D:K9643 C:765'
    expect(hcp(parseHand(topp))).toBe(4)
    expect(decideCall(ensam('S', topp, 'N', 'ns'), H('N', A + ' 3S P'), 'S')).toMatchObject({ bid: '4S' })
    expect(decideCall(D, H('N', A + ' 3S P'), 'S')).toMatchObject({ bid: 'P' })
  })
})
