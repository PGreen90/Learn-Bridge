// FACIT FÖRE FIX — felrapport #152 (2026-12-15, avsändare okänd — rapporten
// saknar användarnamn): "På partnerns 1 NT öppning måste man på inkliv ( 2  sp i
// detta fall ) kunna bjuda på sh med 6 ko HJ + ett ess .hur fixa både stopp ,
// invit och krav ?  Mitt förslag är att införa Lebenzohl 2 NT i detta läget".
//
// Ägarbeslut 2026-12-16 — LEBENSOHL över deras 2♥/2♠ (över X/2♣/2♦ står systems
// on + stulet bud kvar). Källor: bridgebum.com/lebensohl_after_1nt.php,
// Wikipedia "Lebensohl", Larry Cohen.
//   · svag hand: 2NT → 3♣ → pass eller lägre färg = slutbud; 2♠ över 2♥ = slutbud
//   · direkt färg på 3-läget = utgångskrav, 5+ kort
//   · inbjudan: 2NT → 3♣ → färg som låg över deras
//   · långsamt visar stopp: direkt 3NT / direkt överbud = UTAN stopp,
//     via 2NT = MED stopp; överbudet = Stayman (fyra i den andra högfärgen)
//   · X = upplysningsdubbling 8+; öppnaren får straffpassa
// Hp räknade med kod.

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'
import { systemsOnResponse } from './nt-systems-on'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
}
const giv = (id: string, dealer: Seat, vul: Deal['vulnerability'], n: string, e: string, s: string, w: string): Deal =>
  ({ id, board: 1, dealer, vulnerability: vul, hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } })
const bud = (d: Deal, hist: string, seat: Seat) => decideCallTraced(d, H(d.dealer, hist), seat)
const hp = (h: string) => hcp(parseHand(h))
const svar = (h: string, their: string) => systemsOnResponse(parseHand(h), their).call

// En giv där bara EN hand spelar roll: resten av leken delas ut i tur och ordning.
const SUITS = ['S', 'H', 'D', 'C']
const RANKS = 'AKQJT98765432'.split('')
function medHand(seat: Seat, hand: string, dealer: Seat = 'N'): Deal {
  const used = new Set<string>()
  for (const part of hand.split(' ')) { const [s, r] = part.split(':'); if (r !== '-') for (const c of r) used.add(s + c) }
  const rest: string[] = []
  for (const s of SUITS) for (const r of RANKS) if (!used.has(s + r)) rest.push(s + r)
  const andra = ORDER.filter((x) => x !== seat)
  const högar: string[][] = andra.map(() => [])
  rest.forEach((c, i) => högar[i % 3].push(c))
  const h: Record<string, string> = { [seat]: hand }
  andra.forEach((x, i) => { h[x] = SUITS.map((su) => su + ':' + (högar[i].filter((c) => c[0] === su).map((c) => c[1]).join('') || '-')).join(' ') })
  return giv('lebensohl', dealer, 'none', h.N, h.E, h.S, h.W)
}

// Rapportens giv: Syd 1NT, Väst 2♠, Nord ♠53 ♥T97654 ♦T53 ♣AJ (5 hp, sex hjärter).
const RAPPORT = giv('rapport-152', 'E', 'ns', 'S:53 H:T97654 D:T53 C:AJ', 'S:A2 H:J8 D:J9862 C:9653', 'S:KQ6 H:A3 D:KQ74 C:Q874', 'S:JT9874 H:KQ2 D:A C:KT2')

describe('#152 — rapportens giv: sex hjärter och ett ess över deras 2♠', () => {
  it('hp med kod', () => {
    expect(ORDER.map((s) => hcp(RAPPORT.hands[s]))).toEqual([5, 6, 16, 13])
    for (const s of ORDER) expect(RAPPORT.hands[s]).toHaveLength(13)
  })
  it('Nord bjuder 2NT (Lebensohl) i stället för pass', () => {
    const t = bud(RAPPORT, 'P 1NT 2S', 'N')
    expect(t.call.bid).toBe('2NT')
    expect(t.call.rule).toBe('Lebensohl 2NT')
  })
  it('Syd bjuder alltid 3♣', () => {
    expect(bud(RAPPORT, 'P 1NT 2S 2NT P', 'S').call.bid).toBe('3C')
  })
  it('Nord visar hjärtern: 3♥ = slutbud', () => {
    expect(bud(RAPPORT, 'P 1NT 2S 2NT P 3C P', 'N').call.bid).toBe('3H')
  })
  it('Syd passar slutbudet — även med maximum', () => {
    expect(bud(RAPPORT, 'P 1NT 2S 2NT P 3C P 3H P', 'S').call.bid).toBe('P')
  })
})

describe('#152 — svararens första bud över 2♥/2♠', () => {
  it('svag hand med sex klöver → 2NT, och passar sedan 3♣', () => {
    const h = 'S:42 H:762 D:54 C:QJT876'
    expect(hp(h)).toBe(3)
    expect(svar(h, '2S')).toBe('2NT')
    expect(bud(medHand('S', h), '1NT 2S 2NT P 3C P', 'S').call.bid).toBe('P')
  })
  it('svag hand med fem spader över 2♥ → 2♠ (slutbud)', () => {
    const h = 'S:KJ982 H:72 D:T43 C:874'
    expect(hp(h)).toBe(4)
    expect(svar(h, '2H')).toBe('2S')
  })
  it('inbjudan med fem spader över 2♥ → 2NT, sedan 3♠', () => {
    const h = 'S:KJ982 H:72 D:KT3 C:Q74'
    expect(hp(h)).toBe(9)
    expect(svar(h, '2H')).toBe('2NT')
    expect(bud(medHand('S', h), '1NT 2H 2NT P 3C P', 'S').call.bid).toBe('3S')
  })
  it('utgångskrav med fem kort: direkt på 3-läget', () => {
    expect(hp('S:KJ982 H:72 D:AT3 C:K74')).toBe(11)
    expect(svar('S:KJ982 H:72 D:AT3 C:K74', '2H')).toBe('3S')
    expect(svar('S:72 H:KJ982 D:AT3 C:K74', '2S')).toBe('3H')
    expect(hp('S:72 H:K3 D:AT3 C:KJ9842')).toBe(11)
    expect(svar('S:72 H:K3 D:AT3 C:KJ9842', '2S')).toBe('3C')
  })
  it('långsamt visar stopp: jämn 10+ MED stopp → 2NT och sedan 3NT', () => {
    const h = 'S:Q82 H:KT7 D:KT43 C:Q74'
    expect(hp(h)).toBe(10)
    expect(svar(h, '2H')).toBe('2NT')
    expect(bud(medHand('S', h), '1NT 2H 2NT P 3C P', 'S').call.bid).toBe('3NT')
  })
  it('jämn 10+ UTAN stopp → direkt 3NT', () => {
    const h = 'S:Q82 H:743 D:KT43 C:AJ4'
    expect(hp(h)).toBe(10)
    expect(svar(h, '2H')).toBe('3NT')
  })
  it('10+ med fyra i den andra högfärgen UTAN stopp → direkt överbud (Stayman)', () => {
    const h = 'S:KJ82 H:72 D:AT3 C:Q742'
    expect(hp(h)).toBe(10)
    expect(svar(h, '2H')).toBe('3H')
  })
  it('10+ med fyra i den andra högfärgen MED stopp → 2NT och sedan överbudet', () => {
    const h = 'S:KJ82 H:K72 D:A3 C:T742'
    expect(hp(h)).toBe(11)
    expect(svar(h, '2H')).toBe('2NT')
    expect(bud(medHand('S', h), '1NT 2H 2NT P 3C P', 'S').call.bid).toBe('3H')
  })
  it('8–9 utan femkortsfärg → X (upplysning) — även den jämna handen med stopp', () => {
    expect(hp('S:KJ82 H:72 D:KT3 C:Q742')).toBe(9)
    expect(svar('S:KJ82 H:72 D:KT3 C:Q742', '2H')).toBe('X')
    expect(hp('S:Q82 H:KT7 D:QT43 C:J74')).toBe(8)
    expect(svar('S:Q82 H:KT7 D:QT43 C:J74', '2H')).toBe('X')
  })
  it('svag hand utan lång färg passar', () => {
    expect(svar('S:Q82 H:743 D:T943 C:J74', '2H')).toBe('P')
  })
  it('över 2♣/2♦ står systems on + stulet bud kvar', () => {
    expect(svar('S:KJ82 H:Q72 D:KT3 C:742', '2C')).toBe('X')
    expect(svar('S:Q82 H:KT7 D:QT43 C:J74', '2D')).toBe('2NT')
  })
})

describe('#152 — öppnarens svar', () => {
  const O = (h: string, hist: string) => bud(medHand('N', h), hist, 'N').call.bid
  it('2NT → alltid 3♣', () => {
    expect(O('S:A83 H:K54 D:AQ76 C:K92', '1NT 2S 2NT P')).toBe('3C')
    expect(O('S:AQ3 H:KQ54 D:AQ76 C:92', '1NT 2H 2NT P')).toBe('3C')
  })
  it('X: straffpass med fyra kort i deras färg', () => {
    expect(O('S:A8 H:KJ54 D:AQ76 C:K92', '1NT 2H X P')).toBe('P')
  })
  it('X: straffpass med tre kort och två honnörer', () => {
    expect(O('S:A82 H:KJ5 D:AQ76 C:K92', '1NT 2H X P')).toBe('P')
  })
  it('X: fyra i den andra högfärgen bjuds billigast', () => {
    expect(O('S:AJ82 H:K5 D:AQ76 C:K92', '1NT 2H X P')).toBe('2S')
    expect(O('S:K5 H:AJ82 D:AQ76 C:K92', '1NT 2S X P')).toBe('3H')
  })
  it('X: utan högfärg — sang med stopp, annars lågfärg', () => {
    expect(O('S:A82 H:K52 D:AQ76 C:K92', '1NT 2H X P')).toBe('2NT')
    expect(O('S:A82 H:752 D:AKJ6 C:KQ2', '1NT 2H X P')).toBe('3D')
  })
  it('direkt överbud (Stayman utan stopp): fyra spader → 3♠, annars 3NT med stopp', () => {
    expect(O('S:AJ82 H:K5 D:AQ76 C:K92', '1NT 2H 3H P')).toBe('3S')
    expect(O('S:A82 H:K52 D:AQ76 C:K92', '1NT 2H 3H P')).toBe('3NT')
  })
  it('direkt 3NT (utan stopp): öppnaren med stopp passar, utan stopp flyr till lågfärg', () => {
    expect(O('S:A82 H:K52 D:AQ76 C:K92', '1NT 2H 3NT P')).toBe('P')
    expect(O('S:A82 H:752 D:AKJ6 C:KQ2', '1NT 2H 3NT P')).toBe('4D')
  })
  it('utgångskrav i högfärg: tre stöd → 4M, annars 3NT', () => {
    expect(O('S:A82 H:K52 D:AQ76 C:K92', '1NT 2H 3S P')).toBe('4S')
    expect(O('S:A8 H:KJ52 D:AQ76 C:Q92', '1NT 2H 3S P')).toBe('3NT')
  })
  it('inbjudan 3♠ via 2NT: maximum med stöd → 4♠, minimum passar', () => {
    expect(O('S:A82 H:K52 D:AQ76 C:KJ2', '1NT 2H 2NT P 3C P 3S P')).toBe('4S')
    expect(O('S:A82 H:K52 D:AJ76 C:Q92', '1NT 2H 2NT P 3C P 3S P')).toBe('P')
  })
})

describe('#152 — förklaringarna', () => {
  const M = (hist: string) => { const h = H('N', hist); return meaningOf(h, h.length - 1) }
  it('2NT är ett relä till 3♣', () => {
    const m = M('1NT 2S 2NT')
    expect(m.rule).toBe('Lebensohl 2NT')
    expect(m.text).toMatch(/3♣/)
    expect(m.forcing).toBe('krav-1-rond')
  })
  it('direkt 3♥ över 2♠ = utgångskrav, via 2NT = slutbud', () => {
    expect(M('1NT 2S 3H').forcing).toBe('utgangskrav')
    expect(M('1NT 2S 2NT P 3C P 3H').forcing).toBe('avslut')
  })
  it('3♠ via 2NT över 2♥ = inbjudan', () => {
    expect(M('1NT 2H 2NT P 3C P 3S').forcing).toBe('inbjudan')
  })
  it('direkt 3NT förnekar stopp, långsamt lovar stopp', () => {
    expect(M('1NT 2H 3NT').text).toMatch(/utan stopp/)
    expect(M('1NT 2H 2NT P 3C P 3NT').text).toMatch(/med stopp/)
  })
  it('överbudet är Stayman', () => {
    expect(M('1NT 2H 3H').text).toMatch(/Stayman/)
    expect(M('1NT 2H 2NT P 3C P 3H').text).toMatch(/Stayman/)
  })
  it('X är upplysning, och 2♠ över 2♥ är slutbud', () => {
    expect(M('1NT 2H X').text).toMatch(/[Uu]pplysningsdubbling/)
    expect(M('1NT 2H 2S').forcing).toBe('avslut')
  })
})
