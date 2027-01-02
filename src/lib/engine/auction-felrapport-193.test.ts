// FACIT FÖRE FIX — felrapport #193 (2026-12-22, avsändare Green, Daily
// Matchpoints nr 143 giv 2). Ordagrant: "Här blev det galet".
// Auktionen: 1♥–P–2NT–P–3♥–P–3♠–P–4♦–X–XX–5♣–X, tio bet. Två fel:
//  · Väst (bot) redubblade det dubblade kontrollbudet 4♦ — sunt förnuft-lagret
//    läste XX som "vi spelar 4♦ redubblat".
//  · Nord (bot, 2 hp) läste Syds dubbling som en upplysningsdubbling och "flydde"
//    redubblingen till 5♣ på tre små.
// Ägarbeslut 2026-12-23 (§6.2): X av ett kontrollbud/essfrågesvar är
// utspelsmarkering (gärna straff) — partnern passar, också över XX. Sidan som
// blev dubblad redubblar aldrig för att spela där: den bjuder vidare som om
// dubblingen inte fanns. Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'
import { systemKandidater } from './resonemang'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const D193 = {
  id: 'rapport-193', board: 2, dealer: 'E', vulnerability: 'ns',
  hands: { N: parseHand('S:QT97542 H:75 D:9 C:T98'), E: parseHand('S:A8 H:AKQ42 D:AQT C:652'), S: parseHand('S:J63 H:96 D:KJ6432 C:Q7'), W: parseHand('S:K H:JT83 D:875 C:AKJ43') },
} as unknown as Deal
const H = (s: string, dealer: Seat = 'E'): ResolvedCall[] => s.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)
const FORE = '1H P 2NT P 3H P 3S P 4D'
const bud = (s: string, seat: Seat) => decideCallTraced(D193, H(s), seat).call.bid

describe('#193 — dubbling av ett kontrollbud är utspelsmarkering', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D193.hands[s]))
    expect(hp).toEqual([2, 19, 7, 12])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D193.hands[s]).toHaveLength(13)
  })
  it('Syds X förklaras som utspelsmarkering — partnern passar', () => {
    const h = H(`${FORE} X`)
    const m = meaningOf(h, h.length - 1)
    expect(m.rule).toBe('utspelsdubbling')
    expect(m.text).toMatch(/utspel/i)
    expect(m.forcing).toBe('ej-krav')
  })
  it('rapportens giv: Nord passar över redubblingen — inte 5♣', () => {
    expect(bud(`${FORE} X XX`, 'N')).toBe('P')
  })
  it('Nord passar också när de bjuder vidare över dubblingen', () => {
    expect(bud(`${FORE} X 4H`, 'N')).toBe('P')
    expect(bud(`${FORE} X P`, 'N')).toBe('P')
  })
  it('Väst bjuder som om dubblingen inte fanns — aldrig XX, aldrig pass', () => {
    const ostort = bud(`${FORE} P`, 'W')
    expect(ostort).not.toBe('P')
    expect(bud(`${FORE} X`, 'W')).toBe(ostort)
  })
  it('sunt förnuft-lagret har inte XX som kandidat på det dubblade kontrollbudet', () => {
    expect(systemKandidater(D193.hands.W, H(`${FORE} X`), 'W')).not.toContain('XX')
  })
  it('redubblar människan ändå sitter partnern inte kvar i 4♦ redubblat', () => {
    expect(bud(`${FORE} X XX P`, 'E')).toBe('4H') // tillbaka till trumfen
  })
  it('motvikt: deras XX över en ÄKTA upplysningsdubbling — advancern flyr fortfarande', () => {
    expect(bud('1H X XX', 'N')).not.toBe('P')
  })
})

// Ägarbeslut 2026-12-28 (detaljgenomgången av #193): "rätt bud från väst är att
// bjuda färgen till utgång 4hj, kontroll i spader och ruter är redan visat och
// väst behöver signalera att hen ej kan essfråga (detta indikerar en jacoby 2NT
// med lågt poängrange)". Efter Jacoby 2NT räknar svararen sin hand i HP (inte
// stödpoäng) när hen avgör om hen själv frågar ess: singelkungen räknades förr
// två gånger (3 hp + 3 för singeln → 16 stödpoäng + 16 = 32 → 4NT). Mot 3♥
// (16+): 12–14 hp avslutar i 4♥, 15+ frågar själv. Öppnaren tar över (#189).
describe('#193 — Jacoby-svararen räknar hp inför essfrågan (ägarbeslut 2026-12-28)', () => {
  it('Väst (12 hp) avslutar i 4♥ — med och utan dubblingen', () => {
    expect(bud(`${FORE} P`, 'W')).toBe('4H')
    expect(bud(`${FORE} X`, 'W')).toBe('4H')
  })
  it('Öst (19 hp) tar över och frågar 4NT — med och utan dubblingen', () => {
    expect(bud(`${FORE} P 4H P`, 'E')).toBe('4NT')
    expect(bud(`${FORE} X 4H P`, 'E')).toBe('4NT')
  })
  it('motvikt: med 15 hp frågar Jacoby-svararen själv (15 + 16 = 31)', () => {
    const D15 = {
      ...D193,
      hands: { ...D193.hands, S: parseHand('S:J63 H:96 D:J86432 C:Q7'), W: parseHand('S:K H:JT83 D:K75 C:AKJ43') },
    } as unknown as Deal
    const hp = ORDER.map((s) => hcp(D15.hands[s]))
    expect(hp).toEqual([2, 19, 4, 15])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    expect(decideCallTraced(D15, H(`${FORE} P`), 'W').call.bid).toBe('4NT')
  })
  // Splintertaket 13 hp (ägarbeslut 2026-12-28) skickar 14+ hp med en LITEN
  // singel till Jacoby. Den kortfärgen är ingen dubbelräkning: stödpoängen
  // gäller som vanligt (14 hp + singel = 17+, mot 16 → slamzon → 4NT).
  it('undantag: 14 hp med liten singel räknar kortfärgen och frågar själv', () => {
    const D14 = {
      ...D193,
      hands: { N: parseHand('S:JT97 H:75 D:J9632 C:87'), E: D193.hands.E, S: parseHand('S:6432 H:96 D:K854 C:QT9'), W: parseHand('S:KQ5 H:JT83 D:7 C:AKJ43') },
    } as unknown as Deal
    const hp = ORDER.map((s) => hcp(D14.hands[s]))
    expect(hp).toEqual([2, 19, 5, 14])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D14.hands[s]).toHaveLength(13)
    const b = (s: string, seat: Seat) => decideCallTraced(D14, H(s), seat).call.bid
    expect(b('1H P', 'W')).toBe('2NT') // för stark för splintern
    expect(b('1H P 2NT P', 'E')).toBe('3H')
    expect(b('1H P 2NT P 3H P', 'W')).toBe('3S')
    expect(b('1H P 2NT P 3H P 3S P', 'E')).toBe('4D')
    expect(b('1H P 2NT P 3H P 3S P 4D P', 'W')).toBe('4NT')
  })
})

// Detaljval bekräftat av ägaren 2026-12-31 ("Ja, bygg fråga 2"): principen "en
// singel A/K får inte räknas två gånger" gäller ALLA Jacoby-fortsättningar, inte
// bara mot öppnarens 3M. Frö 20280063 (giv N, ÖV i zon): Öst visar minimum med
// 4♥. Väst (15 hp, singel ♣A) räknade förr 19 stödpoäng (esset OCH singeln)
// + 12 = 31 → 4NT. Nu ger singel-esset inga korthetspoäng → pass. Smalt byggt:
// bara korthetspoängen för singel-A/K stryks, resten av stödpoängen står kvar.
describe('#193 — singel-A/K ger inga korthetspoäng i någon Jacoby-fortsättning (ägarbeslut 2026-12-31)', () => {
  const MIN = {
    id: 'fro-20280063', board: 1, dealer: 'N', vulnerability: 'ew',
    hands: { N: parseHand('S:T983 H:- D:K753 C:97532'), E: parseHand('S:A5 H:AKJ73 D:T6 C:T864'), S: parseHand('S:K642 H:965 D:J82 C:KQJ'), W: parseHand('S:QJ7 H:QT842 D:AQ94 C:A') },
  } as unknown as Deal
  // Motvikt: samma fördelning och 15 hp, men singeln är LITEN — stödpoängen gäller.
  const LITEN = {
    ...MIN,
    hands: { N: parseHand('S:T983 H:- D:K753 C:A9732'), E: MIN.hands.E, S: parseHand('S:7642 H:965 D:982 C:KQJ'), W: parseHand('S:KQJ H:QT842 D:AQJ4 C:5') },
  } as unknown as Deal
  const AUKTION = 'P 1H P 2NT P 4H P'
  it('hp med kod', () => {
    for (const [d, facit] of [[MIN, [3, 12, 10, 15]], [LITEN, [7, 12, 6, 15]]] as const) {
      const hp = ORDER.map((s) => hcp(d.hands[s]))
      expect(hp).toEqual(facit)
      expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
      for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
    }
  })
  it('Väst (15 hp, singel-ess) passar öppnarens minimum 4♥ — inte 4NT', () => {
    expect(decideCallTraced(MIN, H(AUKTION, 'N'), 'W').call.bid).toBe('P')
  })
  it('motvikt: 15 hp med LITEN singel frågar fortfarande 4NT', () => {
    expect(decideCallTraced(LITEN, H(AUKTION, 'N'), 'W').call.bid).toBe('4NT')
  })
})
