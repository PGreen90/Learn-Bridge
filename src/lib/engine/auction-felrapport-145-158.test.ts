// FACIT FÖRE FIX — felrapporterna #145–#147, #149, #151, #153, #157 och #158
// (2026-12-11…15, avsändare okänd — rapporterna saknar användarnamn). Åtta lägen
// där rapporten själv säger vilket bud som var fel och vad som borde ha hänt.
// Inskickad text citeras ordagrant vid varje giv. Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { parseContractBid } from './auction-facts'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
}
const giv = (id: string, dealer: Seat, vul: Deal['vulnerability'], n: string, e: string, s: string, w: string): Deal =>
  ({ id, board: 1, dealer, vulnerability: vul, hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } })
const hp = (d: Deal) => ORDER.map((s) => hcp(d.hands[s]))
const bud = (d: Deal, hist: string, seat: Seat) => decideCallTraced(d, H(d.dealer, hist), seat)
const summa40 = (d: Deal, vantat: number[]) => {
  expect(hp(d)).toEqual(vantat)
  expect(vantat.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}

// ---------------------------------------------------------------------------
// #145 — "Att inklivaren bjuder 4 sp på priffen 2 sp är helt vansinnigt med så
// dåliga kort". (1NT)–2♥ DONT (♥+♠) – 2♠ (partnerns val) – ?  Nord 9 hp.
const D145 = giv('rapport-145', 'N', 'none', 'S:AQ94 H:Q9872 D:43 C:J5', 'S:72 H:65 D:A972 C:KQ932', 'S:T653 H:KJ D:QJT65 C:76', 'S:KJ8 H:AT43 D:K8 C:AT84')

describe('#145 — DONT-bjudaren passar partnerns val', () => {
  it('hp med kod', () => summa40(D145, [9, 9, 7, 15]))
  it('Nord bjuder 2♥ (DONT) och Syd väljer 2♠ som förut', () => {
    expect(bud(D145, 'P P P 1NT', 'N').call.bid).toBe('2H')
    expect(bud(D145, 'P P P 1NT 2H P', 'S').call.bid).toBe('2S')
  })
  it('Nord passar 2♠ — valet lovar inga poäng', () => {
    expect(bud(D145, 'P P P 1NT 2H P 2S P', 'N').call.bid).toBe('P')
  })
  it('syster: 2♣ (♣+♦) och partnerns relä 2♦ → pass, inte 3♦', () => {
    const d = giv('rapport-145b', 'N', 'none', 'S:43 H:J5 D:AQ94 C:Q9872', 'S:KJ87 H:T32 D:72 C:AT65', 'S:T652 H:KQ987 D:JT65 C:-', 'S:AQ9 H:A64 D:K83 C:KJ43')
    expect(hp(d).reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    expect(bud(d, 'P P P 1NT', 'N').call.bid).toBe('2C')
    expect(bud(d, 'P P P 1NT 2C P', 'S').call.bid).toBe('2D')
    expect(bud(d, 'P P P 1NT 2C P 2D P', 'N').call.bid).toBe('P')
  })
})

// ---------------------------------------------------------------------------
// #146 — "Man kan inte bjuda ud på 5 ko HJ o 2 ko sp och sedan passa på 2 sp som
// visar 4 ko ???" 1♦–(2♣)–X–P–2♠–(X)–?  Nord ♠84 ♥QT986 ♦A74.
const D146 = giv('rapport-146', 'N', 'ns', 'S:84 H:QT986 D:A74 C:QJ7', 'S:JT6 H:AJ42 D:9652 C:82', 'S:KQ52 H:753 D:KJT83 C:A', 'S:A973 H:K D:Q C:KT96543')

describe('#146 — negativ-dubblaren sitter inte kvar i partnerns högfärg på två kort', () => {
  it('hp med kod', () => summa40(D146, [9, 6, 13, 12]))
  it('odubblat ger Nord preferens 3♦ som förut', () => {
    expect(bud(D146, 'P P 1D 2C X P 2S P', 'N').call.bid).toBe('3D')
  })
  it('dubblat: samma preferens 3♦ — aldrig pass i 2♠ dubblat', () => {
    expect(bud(D146, 'P P 1D 2C X P 2S X', 'N').call.bid).toBe('3D')
  })
  it('motvikt: med fyra spader lämnar Nord inte spadern (ingen preferens till ruter)', () => {
    const d = giv('rapport-146b', 'N', 'ns', 'S:8643 H:QT98 D:A7 C:QJ7', 'S:JT H:AJ642 D:9652 C:82', 'S:KQ52 H:753 D:KJT83 C:A', 'S:A97 H:K D:Q4 C:KT96543')
    for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    expect(parseContractBid(bud(d, 'P P 1D 2C X P 2S X', 'N').call.bid)?.strain ?? 'S').toBe('S')
  })
})

// ---------------------------------------------------------------------------
// #147 — "Efter 1 kl - 1sp och sedan 2 HJ och 3 HJ måste öh priffa till 3 sp".
// 1♣–1♠–(2♦)–X (stöd)–(3♦)–3♥–?  Nord ♠752 ♥K4: tre spader, två hjärter.
const D147 = giv('rapport-147', 'N', 'ew', 'S:752 H:K4 D:AJ4 C:AT872', 'S:Q94 H:T53 D:KQ6 C:Q643', 'S:KJT83 H:QJ972 D:3 C:J9', 'S:A6 H:A86 D:T98752 C:K5')

describe('#147 — stöddubblaren ger preferens när partnern visar en andra färg', () => {
  it('hp med kod', () => summa40(D147, [12, 9, 8, 11]))
  it('Nord stöddubblar som förut', () => {
    expect(bud(D147, '1C P 1S 2D', 'N').call.bid).toBe('X')
  })
  it('Nord med tre spader och två hjärter → 3♠ (preferens), aldrig 4♣', () => {
    expect(bud(D147, '1C P 1S 2D X 3D 3H P', 'N').call.bid).toBe('3S')
  })
  it('motvikt: fyra hjärter → höjer hjärtern', () => {
    const d = giv('rapport-147b', 'N', 'ew', 'S:752 H:K864 D:A4 C:AT87', 'S:Q94 H:T53 D:KQ6 C:Q643', 'S:KJT83 H:QJ972 D:3 C:J9', 'S:A6 H:A D:JT98752 C:K52')
    for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    expect(bud(d, '1C P 1S 2D X 3D 3H P', 'N').call.bid).toBe('4H')
  })
})

// ---------------------------------------------------------------------------
// #149 — "Gerber tolkas fel". 2♣–2♦–2NT–3♦–3♥–3NT–4♣ förklaras som Gerber,
// men Nord svarade 5♣ ("placerar utgången").
const D149 = giv('rapport-149', 'E', 'ew', 'S:83 H:KJT53 D:J3 C:T954', 'S:J9652 H:86 D:AT5 C:832', 'S:AK7 H:AQ9 D:Q64 C:AKJ7', 'S:QT4 H:742 D:K9872 C:Q6')
const GERBER = 'P 2C P 2D P 2NT P 3D P 3H P 3NT P 4C P'

describe('#149 — Gerber över 3NT besvaras när förklaringen säger Gerber', () => {
  it('hp med kod', () => summa40(D149, [5, 5, 23, 7]))
  it('4♣ förklaras som Gerber', () => {
    const h = H('E', GERBER)
    expect(meaningOf(h, h.length - 2).rule).toBe('Gerber')
  })
  it('Nord utan ess svarar 4♦ — inte 5♣', () => {
    expect(bud(D149, GERBER, 'N').call.bid).toBe('4D')
  })
  it('frågaren läser svaret som ess, inte som ruterfärg (aldrig 5♦)', () => {
    const b = bud(D149, GERBER + ' 4D P', 'S').call.bid
    expect(['4NT', '6NT']).toContain(b)
  })
  it('svaret förklaras som Gerber-svar', () => {
    const h = H('E', GERBER + ' 4D')
    expect(meaningOf(h, h.length - 1).text).toMatch(/Gerber/)
  })
})

// ---------------------------------------------------------------------------
// #151 — "Öppn budet 2 kl är ju artificiellt, vilket måste vara i minnet när
// partnern bjuder 3 kl på inkliv 2 HJ. Fick pass ????"
const D151 = giv('rapport-151', 'N', 'none', 'S:AJT65 H:A D:AKQJ C:QJ9', 'S:Q84 H:KQ7632 D:T6 C:74', 'S:73 H:J985 D:32 C:AKT52', 'S:K92 H:T4 D:98754 C:863')

describe('#151 — 2♣-öppnaren passar aldrig partnerns fria bud över inklivet', () => {
  it('hp med kod', () => summa40(D151, [22, 7, 8, 3]))
  it('Nord bjuder vidare över 3♣ (utgångskrav) — aldrig pass', () => {
    const t = bud(D151, '2C 2H 3C P', 'N')
    expect(t.call.bid).not.toBe('P')
    expect(t.källa).not.toMatch(/ingen regel/)
  })
  it('3♣ förklaras som en egen klöverfärg — ingen höjning av det konstgjorda 2♣', () => {
    const h = H('N', '2C 2H 3C')
    const m = meaningOf(h, 2)
    expect(m.text).not.toMatch(/^Höjning|du har stöd/)
    expect(m.text).toMatch(/klöver/)
    expect(m.forcing).toBe('utgangskrav')
  })
  it('Syds budhjälp höjer aldrig den konstgjorda klövern', () => {
    const t = bud(D151, '2C 2H', 'S')
    expect(t.call.explanation ?? '').not.toMatch(/Stöd för partnerns ♣/)
  })
})

// ---------------------------------------------------------------------------
// #153 — "När inte sh kan bjuda 2 HJ första gången, kan inte öppn.handen bjuda
// 4 HJ efter ud. Men invitbud ok, som i detta fallet sh accepterar."
const D153 = giv('rapport-153', 'S', 'ew', 'S:AK8 H:T6542 D:AKQ C:K3', 'S:J965432 H:AK D:72 C:A8', 'S:QT H:QJ7 D:8543 C:T952', 'S:7 H:983 D:JT96 C:QJ764')

describe('#153 — preferensen efter återöppningsdubblingen är ingen höjning', () => {
  it('hp med kod', () => summa40(D153, [19, 12, 5, 4]))
  it('Nord återöppnar med X som förut', () => {
    expect(bud(D153, 'P P 1H 1S P P', 'N').call.bid).toBe('X')
  })
  it('Nord 19 hp mot partnerns passade hand → 3♥ (inbjudan), inte 4♥', () => {
    expect(bud(D153, 'P P 1H 1S P P X P 2H P', 'N').call.bid).toBe('3H')
  })
  it('Syd med tre trumf och toppen av sitt pass (5 hp) accepterar → 4♥', () => {
    expect(bud(D153, 'P P 1H 1S P P X P 2H P 3H P', 'S').call.bid).toBe('4H')
  })
  it('motvikt: 16 hp passar preferensen', () => {
    const d = giv('rapport-153b', 'S', 'ew', 'S:A98 H:T6542 D:AKQ C:K3', 'S:KJ65432 H:AK D:72 C:A8', 'S:QT H:QJ7 D:8543 C:T952', 'S:7 H:983 D:JT96 C:QJ764')
    expect(hcp(d.hands.N)).toBe(16)
    expect(bud(d, 'P P 1H 1S P P X P 2H P', 'N').call.bid).toBe('P')
  })
  it('motvikt: en DIREKT konkurrenshöjning (6–9) höjs fortfarande till utgång', () => {
    expect(bud(D153, 'P P 1H 1S 2H P', 'N').call.bid).toBe('4H')
  })
})

// ---------------------------------------------------------------------------
// #158 — "För hårt att bjuda 4 HJ, då mina 2 HJ är endast proffs i hö och kan
// vara blank". (1♦)–2♦ Michaels–(X)–2♥–(2♠)–?  Nord 11 hp, 6-5.
const D158 = giv('rapport-158', 'E', 'all', 'S:KQJT52 H:KQT96 D:5 C:8', 'S:643 H:AJ74 D:J98 C:K95', 'S:- H:53 D:QT763 C:AT6432', 'S:A987 H:82 D:AK42 C:QJ7')

describe('#158 — Michaels-bjudaren passar preferensen även i konkurrens', () => {
  it('hp med kod', () => summa40(D158, [11, 9, 6, 14]))
  it('Nord bjuder Michaels som förut', () => {
    expect(bud(D158, 'P P 1D', 'N').call.bid).toBe('2D')
  })
  it('Nord 11 hp efter partnerns 2♥ och deras 2♠ → pass, inte 4♥', () => {
    expect(bud(D158, 'P P 1D 2D X 2H 2S', 'N').call.bid).toBe('P')
  })
  it('motvikt: 18 hp bjuder fortfarande utgång', () => {
    const d = giv('rapport-158b', 'E', 'all', 'S:AKQT5 H:AKQT9 D:52 C:8', 'S:643 H:J74 D:J98 C:K975', 'S:2 H:653 D:QT763 C:AT64', 'S:J987 H:82 D:AK4 C:QJ32')
    expect(hcp(d.hands.N)).toBe(18)
    for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    expect(bud(d, 'P P 1D 2D X 2H 2S', 'N').call.bid).toBe('4H')
  })
})

// ---------------------------------------------------------------------------
// #157 — "Öh kan inte passa på 1 NT utan skall bjuda 3 kl".
// 1♣–(X)–1NT–?  Nord ♠— ♥K953 ♦KT ♣AKT8654.
const D157 = giv('rapport-157', 'N', 'ns', 'S:- H:K953 D:KT C:AKT8654', 'S:A72 H:AQ762 D:Q952 C:Q', 'S:Q54 H:JT4 D:AJ73 C:932', 'S:KJT9863 H:8 D:864 C:J7')

describe('#157 — sjukorts lågfärg och renons passar inte partnerns 1NT', () => {
  it('hp med kod', () => summa40(D157, [13, 14, 8, 5]))
  it('efter deras dubbling: 1♣–(X)–1NT → 3♣', () => {
    expect(bud(D157, '1C X 1NT P', 'N').call.bid).toBe('3C')
  })
  it('ostört: 1♣–1NT → 3♣', () => {
    expect(bud(D157, '1C P 1NT P', 'N').call.bid).toBe('3C')
  })
  it('motvikt: jämn minimihand passar 1NT som förut', () => {
    const d = giv('rapport-157b', 'N', 'ns', 'S:K4 H:K953 D:KT5 C:AT86', 'S:A72 H:AQ762 D:Q92 C:Q5', 'S:Q53 H:JT4 D:AJ73 C:932', 'S:JT986 H:8 D:864 C:KJ74')
    for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    expect(bud(d, '1C P 1NT P', 'N').call.bid).toBe('P')
  })
})
