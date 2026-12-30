// FACIT FÖRE FIX — felrapport #203 (2026-12-28, avsändare Green, Daily
// Matchpoints nr 149 giv 12, övning). Ordagrant: "Två fel. Öst skall inte bjuda
// 3NT här, pass rätt bud. Men som det blev så måste syd dubbla för straff".
// P–P–P–2NT–3♠–X–3NT: Öst (6 hp, passad hand) flydde till 3 sang, och budhjälpen
// rådde Syd (20 hp, fyra ess) att passa.
// Orsak (sond 2026-12-29): tabellen saknade regel i båda lägena, så buden kom ur
// resonemangslagret. Syds X ströks av spärren "säkra försvarsstick" (4,0 av 5 —
// bara toppstick från ess räknas), och eftersom ingen dubblade 3 sang i
// simuleringen såg Östs flykt billig ut (−308 mot −517 för pass).
// Ägarbeslut 2026-12-29: "resonemanget kan också tänka 'vad behövs till att
// klara 3NT, samt har jag stopp i den långa färgen som motståndet har visat'
// sitter jag med 20 poäng så bör partner ha 2-5 utan problem, detta blir alltid
// straff om jag har något som helst stopp i den långa färgen".
// Hp räknade med kod (summa 40).

import { beforeAll, describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { hcp } from './hand'
import { resoneraBot } from './resonemang'
import { computeOracle, getDds } from './revisor-dds'
import type { DDSolver } from './revisor'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const mk = (dealer: Seat, vul: string, n: string, e: string, s: string, w: string) => ({ id: 'rapport', board: 12, dealer, vulnerability: vul, hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } }) as unknown as Deal
const auktion = (d: Deal, s: string) => s.split(' ').map((b, i) => ({ seat: seatAt(d.dealer, i), bid: b as Bid }) as ResolvedCall)
const svar = (d: Deal, s: string, seat: Seat) => decideCallTraced(d, auktion(d, s), seat).call
const hpKoll = (d: Deal, vantat: number[]) => {
  const hp = ORDER.map((s) => hcp(d.hands[s]))
  expect(hp).toEqual(vantat)
  expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}

const D203 = mk('W', 'ns', 'S:KJ H:Q873 D:K97 C:T932', 'S:93 H:J942 D:J84 C:KJ85', 'S:AT7 H:A65 D:AQ3 C:AQ74', 'S:Q86542 H:KT D:T652 C:6')
// Samma läge, men Syd saknar håll i deras spader (♠T73).
const UTAN_HALL = mk('W', 'ns', 'S:KJ H:Q873 D:K97 C:T932', 'S:A9 H:J942 D:J84 C:K875', 'S:T73 H:AK5 D:AQ3 C:AQJ4', 'S:Q86542 H:T6 D:T652 C:6')
// Syd har håll men bara 15 hp, och partnern har inte visat något.
const FOR_SVAG = mk('W', 'ns', 'S:KJ H:Q873 D:K74 C:T932', 'S:93 H:J942 D:AJ8 C:KQ85', 'S:AT7 H:A65 D:Q93 C:AJ74', 'S:Q86542 H:KT D:T652 C:6')

describe('#203 — deras 3 sang straffdubblas med poängen och håll i deras långa färg', () => {
  it('hp med kod', () => {
    hpKoll(D203, [9, 6, 20, 5])
    hpKoll(UTAN_HALL, [9, 9, 20, 2])
    hpKoll(FOR_SVAG, [9, 11, 15, 5])
  })

  it('Syd (20 hp, ♠A-10-7) dubblar 3 sang — straff', () => {
    const c = svar(D203, 'P P P 2NT 3S X 3NT', 'S')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling')
  })

  it('passar Syd ändå dubblar Nord: 9 hp mot partnerns 2 sang, ♠K-kn bakom', () => {
    expect(svar(D203, 'P P P 2NT 3S X 3NT P P', 'N').bid).toBe('X')
  })

  it('dubblingen står: ingen bjuder vidare', () => {
    expect(svar(D203, 'P P P 2NT 3S X 3NT X', 'W').bid).toBe('P')
    expect(svar(D203, 'P P P 2NT 3S X 3NT X P', 'N').bid).toBe('P')
    expect(svar(D203, 'P P P 2NT 3S X 3NT X P P', 'E').bid).toBe('P')
  })

  it('motvikt: utan håll i deras spader ingen dubbling ur tabellen', () => {
    expect(svar(UTAN_HALL, 'P P P 2NT 3S X 3NT', 'S').bid).not.toBe('X')
  })

  it('motvikt: 15 hp och en tyst partner räcker inte', () => {
    expect(svar(FOR_SVAG, 'P P P 1C 3S P 3NT', 'S').bid).not.toBe('X')
  })
})

// Ägarens breddning 2026-12-29: "Ser framför mig att jag har 5 säkra stick utanför
// deras färg. Jag eller partner har utspelet och jag tar 5. Då kan poängintervallet
// vara lite lägra". Syd ♥AKQJ62 + ♦A = sju säkra stick utanför spadern.
const FEM_STICK = mk('S', 'none', 'S:53 H:874 D:9872 C:QT83', 'S:A2 H:T93 D:KQJ4 C:AKJ5', 'S:K7 H:AKQJ62 D:A3 C:742', 'S:QJT9864 H:5 D:T65 C:96')
// Samma, men Syd saknar håll i spader (♠K hos Öst).
const FEM_UTAN_HALL = mk('S', 'none', 'S:53 H:874 D:9872 C:QT83', 'S:AK H:T93 D:KQJ4 C:AKJ5', 'S:72 H:AKQJ62 D:A3 C:742', 'S:QJT9864 H:5 D:T65 C:96')
// Bara fyra säkra stick utanför spadern (♥AKQ + ♦A) och 17 hp.
const FYRA_STICK = mk('S', 'none', 'S:53 H:J74 D:9872 C:QT83', 'S:A2 H:T93 D:KQJ4 C:AKJ5', 'S:K7 H:AKQ862 D:A3 C:742', 'S:QJT9864 H:5 D:T65 C:96')

describe('#203 breddning — fem säkra stick utanför deras färg räcker med färre poäng', () => {
  it('hp med kod', () => {
    hpKoll(FEM_STICK, [2, 18, 17, 3])
    hpKoll(FEM_UTAN_HALL, [2, 21, 14, 3])
    hpKoll(FYRA_STICK, [3, 18, 16, 3])
  })
  it('17 hp, spaderhåll och sju säkra stick: X', () => {
    const c = svar(FEM_STICK, '1H 3S P 3NT', 'S')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling')
  })
  it('utan håll men MED utspelet: jag tar mina stick direkt → X', () => {
    expect(svar(FEM_UTAN_HALL, '1H 3S P 3NT', 'S').bid).toBe('X')
  })
  it('utan håll, partnern spelar ut, men sticken finns i MIN BJUDNA färg: X', () => {
    // Ägarbeslut 2026-12-30 ("Båda två är X"): partnern spelar ut min färg.
    const c = svar(FEM_UTAN_HALL, '1H P P 3S P 3NT P P', 'S')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling')
  })
  it('motvikt: fyra säkra stick och 16 hp räcker inte', () => {
    expect(svar(FYRA_STICK, '1H 3S P 3NT', 'S').bid).not.toBe('X')
  })
})

// Ägarbeslut 2026-12-30 ("Båda två är X"): partnern har utspelet, jag saknar
// håll, men de fem sticken finns i färgen jag själv bjudit — partnern spelar ut
// den. Syd 14 hp, ♥A-K-D-kn sjätte + ♦E; Väst bjuder 3 sang direkt.
const PARTNERN_UT = mk('S', 'none', 'S:J843 H:874 D:9872 C:53', 'S:KQT96 H:5 D:QJT64 C:T9', 'S:72 H:AKQJ62 D:A3 C:742', 'S:A5 H:T93 D:K5 C:AKQJ86')
// Samma händer, men Syd har ALDRIG bjudit sin hjärter (Öst spärrar först).
const OBJUDEN = mk('E', 'none', 'S:53 H:874 D:9872 C:QT83', 'S:AK H:T93 D:KQJ4 C:AKJ5', 'S:72 H:AKQJ62 D:A3 C:742', 'S:QJT9864 H:5 D:T65 C:96')
// Syd har bjudit hjärter men saknar esset där: utspelet tar inte in handen.
const UTAN_ESS = mk('S', 'none', 'S:J843 H:874 D:9872 C:53', 'S:QT96 H:52 D:T643 C:972', 'S:72 H:KQJT6 D:AKQ C:AK4', 'S:AK5 H:A93 D:J5 C:QJT86')

describe('#203 — partnern har utspelet: X när sticken finns i min bjudna färg', () => {
  it('hp med kod', () => {
    hpKoll(PARTNERN_UT, [1, 8, 14, 17])
    hpKoll(OBJUDEN, [2, 21, 14, 3])
    hpKoll(UTAN_ESS, [1, 2, 22, 15])
  })
  it('1♥–(3 sang)–pass–pass: Syd dubblar, partnern spelar ut hjärter', () => {
    const c = svar(PARTNERN_UT, '1H 3NT P P', 'S')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling')
  })
  it('motvikt: färgen är objuden — partnern kan inte veta, ingen dubbling', () => {
    expect(svar(OBJUDEN, '3S P 3NT P P', 'S').bid).not.toBe('X')
  })
  it('motvikt: esset saknas i min bjudna färg — ingen dubbling', () => {
    expect(svar(UTAN_ESS, '1H 3NT P P', 'S').bid).not.toBe('X')
  })
  it('motvikt: partnern har bjudit en egen färg — ingen dubbling', () => {
    expect(svar(PARTNERN_UT, '1H 1NT 2S 3NT', 'S').bid).not.toBe('X')
  })
})

describe('#203 — Öst flyr inte till 3 sang', () => {
  let oracle: (d: Deal) => DDSolver
  beforeAll(async () => {
    const dds = await getDds()
    oracle = (d) => computeOracle(dds, d).solve
  })
  it('Öst (6 hp, passad hand) passar partnerns dubblade 3♠', () => {
    const r = resoneraBot(D203, auktion(D203, 'P P P 2NT 3S X'), 'E', oracle)
    expect(r.val, r.forklaring).toBe('P')
  }, 180_000)
})
