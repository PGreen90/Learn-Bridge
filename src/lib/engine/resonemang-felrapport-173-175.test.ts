// Felrapport #173 + #175 (2026-12-21): resonemangslagret kunde inte läsa sina EGNA
// bud. Filtret krävde att TABELLEN återskapade varje bud vid bordet — men ett bud
// som lagret tänkt fram (Västs dubbling av 2NT, Nords redubbling) ger tabellen
// aldrig. Då stämde ingen slumpad hand, och boten passade blint: Nord satt kvar i
// 2NT dubblat med sex hjärter, Öst lät 3♥ redubblat spelas.
// Lagat: ett bud tabellen saknar regel för stämmer när det är ett bud systemet
// tillåter med handen (systemKandidater) — samma mått som lagret självt bjuder på.
import { beforeAll, describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { resoneraBot } from './resonemang'
import { computeOracle, getDds } from './revisor-dds'
import type { DDSolver } from './revisor'

let oracle: (d: Deal) => DDSolver
beforeAll(async () => {
  const dds = await getDds()
  oracle = (d) => computeOracle(dds, d).solve
})

const giv = (dealer: Seat, zon: string, h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries((['N', 'E', 'S', 'W'] as Seat[]).map((s) => [s, parseHand(h[s])])) as Deal['hands']
  const summa = (['N', 'E', 'S', 'W'] as Seat[]).reduce((a, s) => a + hcp(hands[s]), 0)
  expect(summa).toBe(40)
  for (const s of ['N', 'E', 'S', 'W'] as Seat[]) expect(hands[s]).toHaveLength(13)
  return { dealer, vulnerability: zon, hands } as unknown as Deal
}
const auktion = (dealer: Seat, bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)

describe('lagret läser sina egna bud (felrapport #173, #175)', () => {
  // Nord har sedan samma dag en TABELLREGEL här (systems on efter 2NT-inklivet,
  // 3♦ = överföring) och tänker inte längre i det här läget. Kvar att låsa för
  // lagret: Västs tänkta dubbling går att läsa — händer som stämmer hittas.
  it('#173: Västs tänkta dubbling av 2NT går att läsa (händer hittas)', () => {
    const deal = giv('W', 'ns', {
      N: 'S:93 H:KJT732 D:Q98 C:94', E: 'S:52 H:A84 D:KJT7 C:AJ72',
      S: 'S:KJ4 H:Q9 D:A652 C:Q653', W: 'S:AQT876 H:65 D:43 C:KT8',
    })
    const r = resoneraBot(deal, auktion('W', '2S P P 2NT X'), 'N', oracle)
    expect(r.hander).toBeGreaterThan(0)
  }, 120_000)

  it('#175: Öst låter inte 3♥ redubblat spelas — 3♠ i den höjda färgen', () => {
    const deal = giv('E', 'ns', {
      N: 'S:QT2 H:KT654 D:6 C:AKQ3', E: 'S:A965 H:93 D:AJ872 C:92',
      S: 'S:7 H:A82 D:943 C:T87654', W: 'S:KJ843 H:QJ7 D:KQT5 C:J',
    })
    const r = resoneraBot(deal, auktion('E', 'P P 1S 2H 2S 3H X XX'), 'E', oracle)
    expect(r.hander).toBeGreaterThan(0)
    expect(r.val).toBe('3S')
  }, 120_000)
})
