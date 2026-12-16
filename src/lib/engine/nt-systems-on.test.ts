// SYSTEMS ON EFTER VÅRT 1NT I KONKURRENS — facit för ägarens spec 2026-09-18
// (felrapport #77, docs/1nt-systems-on-plan.md, systemboken §7.5). Varje test är
// ett av ägarens svar på en direkt fråga — inget här är Claudes gissning.

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { systemsOnResponse } from './nt-systems-on'

const svar = (hand: string, their: string) => systemsOnResponse(parseHand(hand), their)
const call = (seat: Seat, bid: string): ResolvedCall => ({ seat, bid } as ResolvedCall)

/** Nord öppnar 1NT (16 hp, 4 spader), Öst stör, Syd = handen under prov. */
function giv(S: string, N = 'S:KJ62 H:A6 D:KJ93 C:A84'): Deal {
  // Öst/Väst fylls med resten — bara N/S-händerna läses av besluten som provas.
  return {
    id: 't', board: 1, dealer: 'N', vulnerability: 'none',
    hands: { N: parseHand(N), E: parseHand('S:- H:- D:- C:-'), S: parseHand(S), W: parseHand('S:- H:- D:- C:-') },
  } as Deal
}

describe('felrapport #77 – Texas står kvar över deras inkliv', () => {
  const SYD = 'S:Q87 H:KQT985 D:Q2 C:JT' // 10 hp, sex hjärter
  it('1NT–(2♣)–4♦ = Texas (ägaren: "hade velat bjuda texas transfer dvs 4 ruter")', () => {
    expect(svar(SYD, '2C')).toMatchObject({ call: '4D', rule: 'Texas' })
  })
  it('öppnaren fullföljer 4♥ trots störningen (förr: 5♦)', () => {
    const d = giv(SYD)
    const r = decideCall(d, [call('N', '1NT'), call('E', '2C'), call('S', '4D'), call('W', 'P')], 'N')
    expect(r.bid).toBe('4H')
  })
  it('live: Syd bjuder 4♦ i rapportens auktion', () => {
    const d = giv(SYD)
    expect(decideCall(d, [call('N', '1NT'), call('E', '2C')], 'S').bid).toBe('4D')
  })
})

describe('stulet bud – X = budet de tog (2♣ och 2♦)', () => {
  it('deras 2♣: X = Stayman', () => {
    expect(svar('S:KJ82 H:AQ72 D:T3 C:J42', '2C')).toMatchObject({ call: 'X', rule: 'stulet bud: Stayman' })
  })
  it('deras 2♦: X = överföring till hjärter (även svag hand)', () => {
    expect(svar('S:872 H:KT985 D:Q2 C:T42', '2D')).toMatchObject({ call: 'X', rule: 'stulet bud: överföring' })
  })
  it('deras 2♣: överföringarna står kvar (2♦ = hjärter, 2♥ = spader)', () => {
    expect(svar('S:872 H:KT985 D:Q2 C:T42', '2C').call).toBe('2D')
    expect(svar('S:KT985 H:872 D:Q2 C:T42', '2C').call).toBe('2H')
  })
  it('öppnaren svarar Stayman-X som ostört (2♠ med fyra spader)', () => {
    const d = giv('S:KJ82 H:AQ72 D:T3 C:J42', 'S:AQ62 H:K6 D:KJ93 C:A84')
    const r = decideCall(d, [call('N', '1NT'), call('E', '2C'), call('S', 'X'), call('W', 'P')], 'N')
    expect(r.bid).toBe('2S')
  })
  it('öppnaren fullföljer överförings-X med 2♥', () => {
    const d = giv('S:872 H:KT985 D:Q2 C:T42')
    const r = decideCall(d, [call('N', '1NT'), call('E', '2D'), call('S', 'X'), call('W', 'P')], 'N')
    expect(r.bid).toBe('2H')
  })
  it('tappad Stayman under deras 2♦: jämna vägen (3NT med stopp, annars pass)', () => {
    expect(svar('S:KJ82 H:AQ72 D:QT3 C:J42', '2D').call).toBe('3NT') // stopp ♦QT3
    expect(svar('S:KJ82 H:AQ72 D:T3 C:Q42', '2D').call).toBe('P') // inget ruterstopp
  })
})

// Ägarbeslut 2026-12-16 (felrapport #152): över deras 2♥/2♠ ersätts värde-X:et,
// 3-lägesöverföringarna och den naturliga 2NT-inbjudan av LEBENSOHL. Hela
// strukturen låses i auction-felrapport-152-lebensohl.test.ts; här står de
// gamla typhänderna kvar med sina nya svar.
describe('deras 2♥/2♠ – Lebensohl (ersatte värde-X och 3-lägesöverföringen 2026-12-16)', () => {
  it('8–9 utan lång färg → X = upplysning (lovar inte längre fyrkorts högfärg)', () => {
    expect(svar('S:KJ82 H:72 D:KT3 C:Q742', '2H')).toMatchObject({ call: 'X', rule: 'Lebensohl: upplysningsdubbling' })
    expect(svar('S:72 H:KJ82 D:KT3 C:Q742', '2S').call).toBe('X')
  })
  it('femkorts högfärg och 8–9: över 2♥ inbjudan via 2NT, över 2♠ upplysningsdubbling', () => {
    expect(svar('S:KJ982 H:72 D:KT3 C:Q74', '2H').call).toBe('2NT') // sedan 3♠ = inbjudan
    expect(svar('S:72 H:KJ982 D:KT3 C:Q74', '2S').call).toBe('X') // hjärtern ligger under deras spader
  })
  it('svag hand (0–7) med fem spader över 2♥ → 2♠ (slutbud)', () => {
    expect(svar('S:KJ982 H:72 D:T43 C:874', '2H')).toMatchObject({ call: '2S', rule: 'stört 1NT: slutbud' })
  })
  it('stark tvåfärgshand i lågfärgerna visar sin färg direkt (2♠ är inte längre Minor Suit Stayman)', () => {
    expect(svar('S:A2 H:7 D:KQJ82 C:AQ742', '2H')).toMatchObject({ call: '3D', rule: 'stört 1NT: utgångskrav i färg' })
  })
  it('jämn hand: 8–9 → X; 10+ med stopp → 2NT (långsamt visar); 10+ utan stopp → direkt 3NT', () => {
    expect(svar('S:Q82 H:KT7 D:QT43 C:J74', '2H').call).toBe('X') // 8 hp
    expect(svar('S:Q82 H:KT7 D:KT43 C:Q74', '2H').call).toBe('2NT') // 10 hp, stopp ♥KT7
    expect(svar('S:Q82 H:743 D:KT43 C:KJ4', '2H').call).toBe('X') // 9 hp, inget stopp
    expect(svar('S:Q82 H:743 D:KT43 C:AJ4', '2H')).toMatchObject({ call: '3NT', rule: 'Lebensohl: 3NT utan stopp' }) // 10 hp
  })
  it('öppnaren svarar upplysningsdubblingen: fyra spader → 2♠', () => {
    const d = giv('S:Q982 H:72 D:AT3 C:Q742') // Nord har fyra spader
    const r = decideCall(d, [call('N', '1NT'), call('E', '2H'), call('S', 'X'), call('W', 'P')], 'N')
    expect(r.bid).toBe('2S')
  })
  it('öppnaren utan fyra spader: straffpass med tre hjärter och två honnörer, annars sang med stopp', () => {
    const straff = giv('S:Q982 H:72 D:AT3 C:Q742', 'S:K62 H:AJ6 D:KJ93 C:K84') // ♥AJ6
    expect(decideCall(straff, [call('N', '1NT'), call('E', '2H'), call('S', 'X'), call('W', 'P')], 'N')).toMatchObject({ bid: 'P', rule: 'stört 1NT: straffpass' })
    const min = giv('S:Q982 H:72 D:AT3 C:Q742', 'S:K62 H:A96 D:KJ93 C:KJ4') // 15 hp, ♥A96
    expect(decideCall(min, [call('N', '1NT'), call('E', '2H'), call('S', 'X'), call('W', 'P')], 'N').bid).toBe('2NT')
    const max = giv('S:Q982 H:72 D:AT3 C:Q742', 'S:K62 H:A96 D:KQ93 C:AJ4') // 17 hp
    expect(decideCall(max, [call('N', '1NT'), call('E', '2H'), call('S', 'X'), call('W', 'P')], 'N').bid).toBe('3NT')
  })
  it('direkt 3♥ över deras 2♠ = utgångskrav: öppnaren höjer med tre stöd', () => {
    const d = giv('S:72 H:KJ982 D:AT3 C:K74', 'S:K62 H:AQ6 D:KQ93 C:A84')
    expect(decideCall(d, [call('N', '1NT'), call('E', '2S')], 'S').bid).toBe('3H')
    expect(decideCall(d, [call('N', '1NT'), call('E', '2S'), call('S', '3H'), call('W', 'P')], 'N').bid).toBe('4H')
  })
})

describe('deras X – systems on, XX = värden', () => {
  it('Stayman, överföring och Texas som ostört', () => {
    expect(svar('S:KJ82 H:AQ72 D:T3 C:J42', 'X').call).toBe('2C')
    expect(svar('S:872 H:KT985 D:Q2 C:T42', 'X').call).toBe('2D')
    expect(svar('S:Q87 H:KQT985 D:Q2 C:JT', 'X').call).toBe('4D')
  })
  it('jämn hand 8+ utan systembud → XX (värden)', () => {
    expect(svar('S:Q82 H:KT7 D:KT43 C:Q74', 'X')).toMatchObject({ call: 'XX', rule: 'straff/värden' })
  })
})

describe('pass först, straff-X i andra ronden · öppnarens återöppning', () => {
  it('jämn 9 hp utan stopp passar 2♣, och dubblar när budet kommer tillbaka', () => {
    const d = giv('S:Q82 H:K43 D:KT43 C:742') // 8 hp, inget klöverstopp
    expect(decideCall(d, [call('N', '1NT'), call('E', '2C')], 'S').bid).toBe('P')
    const h = [call('N', '1NT'), call('E', '2C'), call('S', 'P'), call('W', '2D'), call('N', 'P'), call('E', 'P')]
    expect(decideCall(d, h, 'S')).toMatchObject({ bid: 'X', rule: 'straff-X (andra ronden)' })
  })
  // Ägarbeslut 2026-09-18 (mätning: blinda straff-X dubblade hem deras 2♠, −870/−470):
  // straff-X i andra ronden kräver 8+ hp OCH minst tre kort i färgen de spelar.
  it('straff-X kräver 3+ kort i deras färg: 9 hp men dubbelton ruter → pass, inte X', () => {
    const d = giv('S:K82 H:KJ43 D:T4 C:Q432') // 9 hp, bara två ruter
    const h = [call('N', '1NT'), call('E', '2C'), call('S', 'P'), call('W', '2D'), call('N', 'P'), call('E', 'P')]
    expect(decideCall(d, h, 'S').bid).toBe('P')
  })
  it('öppnaren passar 1NT–(2♦)–P–P utan femkorts högfärg', () => {
    const d = giv('S:Q82 H:743 D:T43 C:J742')
    expect(decideCall(d, [call('N', '1NT'), call('E', '2D'), call('S', 'P'), call('W', 'P')], 'N').bid).toBe('P')
  })
  it('öppnaren återöppnar med femkorts högfärg på 2-läget', () => {
    const d = giv('S:Q82 H:743 D:T43 C:J742', 'S:KJ962 H:A6 D:KJ9 C:A84')
    expect(decideCall(d, [call('N', '1NT'), call('E', '2D'), call('S', 'P'), call('W', 'P')], 'N').bid).toBe('2S')
  })
})

// Ägarens live-fynd 2026-09-20 (tävlingsbricka 9): 1NT–(2♣ DONT)–2♥–P–2♠–P–2NT–P
// och öppnaren bjöd 4♥ — raden för öppnarens tredje bud kräver tysta
// motståndare, så reservlogiken läste transferbudet 2♥ som NATURLIG hjärter.
// Systems on gäller hela vägen: öppnarens tredje bud exakt som ostört.
describe('öppnarens tredje bud efter deras inkliv – exakt som ostört', () => {
  const efterTransferInvit = (N: string) => {
    const d = giv('S:KJ985 H:Q62 D:9 C:K642', N)
    const h = [call('N', '1NT'), call('E', '2C'), call('S', '2H'), call('W', 'P'), call('N', '2S'), call('E', 'P'), call('S', '2NT'), call('W', 'P')]
    return decideCall(d, h, 'N')
  }
  it('bricka 9: 15 hp, två spader → PASS (inte 4♥ – 2♥ var en transfer)', () => {
    expect(efterTransferInvit('S:AT H:AK98 D:QT86 C:Q95').bid).toBe('P')
  })
  it('minimum med 3-korts spader → rättar till 3♠', () => {
    expect(efterTransferInvit('S:AT3 H:AK98 D:QT8 C:Q95').bid).toBe('3S')
  })
  it('maximum utan spaderstöd → 3NT · maximum med 3-korts spader → 4♠', () => {
    expect(efterTransferInvit('S:AT H:AK98 D:KQ86 C:Q95').bid).toBe('3NT')
    expect(efterTransferInvit('S:AT3 H:AK98 D:KQ8 C:Q95').bid).toBe('4S')
  })
  it('3NT efter fullföljd transfer = utgångsval: 3-korts spader → 4♠, två → pass (som ostört, felrapport #13)', () => {
    const d = (N: string) => giv('S:KJ985 H:Q62 D:A9 C:K64', N)
    const h = [call('N', '1NT'), call('E', '2C'), call('S', '2H'), call('W', 'P'), call('N', '2S'), call('E', 'P'), call('S', '3NT'), call('W', 'P')]
    expect(decideCall(d('S:AT3 H:AK98 D:QT8 C:Q95'), h, 'N').bid).toBe('4S')
    expect(decideCall(d('S:AT H:AK98 D:QT86 C:Q95'), h, 'N')).toMatchObject({ bid: 'P', rule: 'rebid: pass' })
  })
  it('stulet bud: X = Stayman över 2♣, 2♥-svar, 3♥-inbjudan → minimum passar, maximum 4♥', () => {
    const h = [call('N', '1NT'), call('E', '2C'), call('S', 'X'), call('W', 'P'), call('N', '2H'), call('E', 'P'), call('S', '3H'), call('W', 'P')]
    expect(decideCall(giv('S:K985 H:Q962 D:9 C:K642', 'S:AT H:AK98 D:QT86 C:Q95'), h, 'N').bid).toBe('P')
    expect(decideCall(giv('S:K985 H:Q962 D:9 C:K642', 'S:AT H:AK98 D:KQ86 C:Q95'), h, 'N').bid).toBe('4H')
  })
})
