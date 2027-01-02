// Felrapport #187 (ThomasS45, 2026-12-22; ägarbeslut samma dag, bok §5.9):
// P–1♠–(2♥)–P–(P)–X–(P)–P [straffpass]–(3♦). Efter vårt straffpass är varje
// senare dubbling straff och pass är krav t.o.m. 3-läget — de spelar aldrig
// odubblat. Förr bjöd öppnaren 3♠ på "egen 6+ färg" med ♦KQ105 bakom flykten.
import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { hcp } from './hand'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'

const SEATS = ['N', 'E', 'S', 'W'] as Seat[]
const giv = (h: Record<Seat, string>): Deal => {
  const hands = Object.fromEntries(SEATS.map((s) => [s, parseHand(h[s])])) as Deal['hands']
  expect(SEATS.reduce((a, s) => a + hcp(hands[s]), 0)).toBe(40)
  for (const s of SEATS) expect(hands[s]).toHaveLength(13)
  expect(new Set(SEATS.flatMap((s) => hands[s].map((c) => c.suit + c.rank))).size).toBe(52)
  return { dealer: 'W', vulnerability: 'ns', hands } as unknown as Deal
}
const auktion = (bud: string): ResolvedCall[] =>
  bud.split(' ').map((b, i) => ({ seat: seatAt('W', i), bid: b as Bid }) as ResolvedCall)
const bud = (deal: Deal, a: string, seat: Seat) => decideCallTraced(deal, auktion(a), seat).call.bid

// Rapportens giv: Nord har ♦KQ105 bakom flykten.
const deal187 = giv({
  N: 'S:KJ9853 H:2 D:KQT5 C:T5', E: 'S:Q4 H:KQT74 D:J C:AKJ76',
  S: 'S:- H:AJ865 D:972 C:Q9843', W: 'S:AT762 H:93 D:A8643 C:2',
})
// Nord utan ruterhåll (♦105), Syd tre hackor i ruter.
const dealKrav = giv({
  N: 'S:KJ9853 H:2 D:T5 C:KQT5', E: 'S:Q4 H:KQT74 D:KJ C:AJ76',
  S: 'S:- H:AJ865 D:972 C:98432', W: 'S:AT762 H:93 D:AQ8643 C:-',
})
// Som ovan men Syd har bara två ruter och två spader → preferens.
const dealPref = giv({
  N: 'S:KJ9853 H:2 D:T5 C:KQT5', E: 'S:Q H:KQT74 D:KJ2 C:AJ76',
  S: 'S:42 H:AJ865 D:97 C:9843', W: 'S:AT76 H:93 D:AQ8643 C:2',
})
// Nord skev: sju spader och singel ruter → bjuder om färgen.
const dealSkev = giv({
  N: 'S:KJ98532 H:2 D:5 C:KQT5', E: 'S:Q4 H:KQT74 D:KJ C:AJ76',
  S: 'S:- H:AJ865 D:972 C:98432', W: 'S:AT76 H:93 D:AQT8643 C:-',
})
const A = 'P 1S 2H P P X P P 3D'

describe('felrapport #187: efter vårt straffpass — straffdubbling och kravpass', () => {
  it('öppnaren straffdubblar flykten med ♦KQ105 (inte 3♠)', () => {
    expect(bud(deal187, A, 'N')).toBe('X')
  })
  it('dubblingen betyder straff och är inget krav; partnern sitter kvar', () => {
    const m = meaningOf(auktion(`${A} X`), 9)
    expect(m.rule).toBe('efter straffpass: straffdubbling')
    expect(m.forcing).toBe('ej-krav')
    expect(bud(deal187, `${A} X P`, 'S')).toBe('P')
  })
  it('utan håll i flyktfärgen passar öppnaren — och passet är krav', () => {
    expect(bud(dealKrav, A, 'N')).toBe('P')
    const m = meaningOf(auktion(`${A} P`), 9)
    expect(m.rule).toBe('efter straffpass: kravpass')
    expect(m.forcing).toBe('krav-1-rond')
  })
  it('sista hand efter kravpasset: X med tre kort i flyktfärgen', () => {
    expect(bud(dealKrav, `${A} P P`, 'S')).toBe('X')
    expect(bud(dealKrav, `${A} P P X P`, 'N')).toBe('P')
  })
  it('sista hand med två kort i flyktfärgen: preferens till partnerns färg', () => {
    expect(bud(dealPref, `${A} P P`, 'S')).toBe('3S')
  })
  it('skev hand (sju spader, singel i flyktfärgen) bjuder om sin färg', () => {
    expect(bud(dealSkev, A, 'N')).toBe('3S')
  })
  it('vakt: flykt till 4-läget är inget kravpassläge', () => {
    expect(meaningOf(auktion('P 1S 2H P P X P P 4D P'), 9).rule).not.toBe('efter straffpass: kravpass')
  })
  it('vakt: återöppningsdubblingen själv är oförändrad (upplysning, krav)', () => {
    expect(meaningOf(auktion('P 1S 2H P P X'), 5).rule).toBe('öppnarens återöppningsdubbling (partnern passade)')
  })
})

// Detaljval avgjorda av ägaren 2027-01-02 ("Ja, bygg 2 och 3"):
//  · Regeln gäller varje upplysningsdubbling från oss som partnern lät stå,
//    också när DE öppnade (direkt eller balanserande dubbling av öppningsfärgen,
//    också efter deras enkla höjning). Förr: bara efter vår 1-öppning — Syd
//    passade 2♣ med ♣AKQ och en bot i Nord tog ut Syds dubbling till 2♠.
//  · Sista hand får ge preferens till partnerns färg också på 4-läget, med
//    FYRA kort där. Förr: X "utan bättre bud" på två små i flyktfärgen.
// De öppnar 1♥, Syd balanserar med X, Nord (♥KQJ109) låter den stå, Öst flyr.
const dealBal = giv({
  N: 'S:K63 H:KQJT9 D:874 C:T5', E: 'S:984 H:- D:J653 C:987432',
  S: 'S:QJT7 H:65 D:KT92 C:AKQ', W: 'S:A52 H:A87432 D:AQ C:J6',
})
// Vi öppnar 1♣; Syd har fyra klöver och två ruter bakom kravpasset.
const dealFyr = giv({
  N: 'S:AQ42 H:3 D:J84 C:AKJ75', E: 'S:K93 H:KQT974 D:K5 C:Q6',
  S: 'S:J7 H:AJ865 D:92 C:T943', W: 'S:T865 H:2 D:AQT763 C:82',
})
// Som ovan men Syd har bara tre klöver → dubblar som förut.
const dealTre = giv({
  N: 'S:AQ42 H:3 D:J84 C:AKJ75', E: 'S:K93 H:KQT974 D:K5 C:Q6',
  S: 'S:J75 H:AJ865 D:92 C:T94', W: 'S:T86 H:2 D:AQT763 C:832',
})
const B = '1H P P X P P 2C'

describe('#187 detaljval: regeln gäller oavsett vem som öppnade (ägarbeslut 2027-01-02)', () => {
  it('balanseringsdubblingen står, de flyr: Syd straffdubblar med ♣AKQ', () => {
    expect(bud(dealBal, B, 'S')).toBe('X')
    expect(meaningOf(auktion(`${B} X`), 7).rule).toBe('efter straffpass: straffdubbling')
  })
  it('partnern sitter kvar — tar inte ut dubblingen', () => {
    expect(bud(dealBal, `${B} X P`, 'N')).toBe('P')
  })
  it('Syds pass är krav; Nord i sista hand passar aldrig', () => {
    expect(meaningOf(auktion(`${B} P`), 7).rule).toBe('efter straffpass: kravpass')
    expect(bud(dealBal, `${B} P P`, 'N')).toBe('X')
  })
  it('också den direkta dubblingen och dubblingen av deras enkla höjning', () => {
    expect(meaningOf(auktion('1H X P P 2C P'), 5).rule).toBe('efter straffpass: kravpass')
    expect(meaningOf(auktion('1H P 2H X P P 3C P'), 7).rule).toBe('efter straffpass: kravpass')
  })
  it('vakt: dubbling av ett konstgjort bud (överföring) är inget straffpassläge', () => {
    expect(meaningOf(auktion('1NT P 2D X P P 2H P'), 7).rule).not.toBe('efter straffpass: kravpass')
  })
  it('vakt: dubbling av svararens nya färg räknas inte hit', () => {
    expect(meaningOf(auktion('1D P 1S X P P 2D P'), 7).rule).not.toBe('efter straffpass: kravpass')
  })
})

describe('#187 detaljval: preferens på 4-läget med fyra kort (ägarbeslut 2027-01-02)', () => {
  const C = 'P 1C 2H P P X P P 3D P P'
  it('fyra klöver och två ruter: 4♣, inte X', () => {
    expect(bud(dealFyr, C, 'S')).toBe('4C')
  })
  it('motvikt: tre klöver → X som förut', () => {
    expect(bud(dealTre, C, 'S')).toBe('X')
  })
  it('motvikt: på 3-läget räcker två kort som förut', () => {
    expect(bud(dealPref, `${A} P P`, 'S')).toBe('3S')
  })
})
