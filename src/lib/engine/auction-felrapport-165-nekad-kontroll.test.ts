// FACIT FÖRE FIX — felrapport #165 (2026-12-17, Veckans stjärntävling nr 6
// giv 1, avsändare okänd), ordagrant: "Kontrollbudgivning. Man bjuder
// kontroller nerifrån. Om tex hf är trumf och man kontrollbjuder 4 ru, så
// betyder detta att man förnekar kontroll i kl. Därmed får svarshanden inte gå
// vidare om han inte själv har kläverkontroll."
// Ägarbeslut 2026-12-18: bygg regeln. Har partnern FÖRNEKAT kontroll i en färg
// (hoppat över den med ett dyrare kontrollbud) och kaptenen själv saknar
// kontroll där, stannar kaptenen i utgång — motståndarna kan ta två raka stick.
// Ett avslut i utgång förnekar ingenting. Allt annat i slamporten är oförändrat.
// Den rapporterade given bjuds som förut (ingen kontroll hoppades över där).
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'
import { slamTurn, type SlamBid, type SlamSetup } from './slam-auction'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
const RANKS: Rank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']
const ensam = (seat: Seat, hand: string, dealer: Seat): Deal => {
  const mina = parseHand(hand)
  const har = new Set(mina.map((k) => k.suit + k.rank))
  const rest: Card[] = SUITS.flatMap((suit) => RANKS.map((rank) => ({ suit, rank }))).filter((k) => !har.has(k.suit + k.rank))
  const övriga = ORDER.filter((s) => s !== seat)
  const hands = { [seat]: mina, [övriga[0]]: rest.slice(0, 13), [övriga[1]]: rest.slice(13, 26), [övriga[2]]: rest.slice(26, 39) } as Deal['hands']
  return { id: 'ensam', board: 1, dealer, vulnerability: 'none', hands }
}
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}

// Hjärter trumf, utgångskrav, partnern (öppnaren) öppnar kontrollbudsronden över 3♥.
const SETUP: SlamSetup = { trump: 'hearts', lastCall: '3H', ctx: { partnerMin: 16, gameForcing: true }, partnerStarts: true }
const UTAN_KLÖVER = 'S:AK4 H:KQ52 D:KQ3 C:J72'
const MED_KLÖVER = 'S:AK4 H:KQ52 D:Q73 C:A72'
const kapten = (hand: string, sofar: SlamBid[]) => slamTurn('svarare', parseHand(hand), SETUP, sofar)

describe('#165: en förnekad kontroll som kaptenen saknar stoppar i utgång', () => {
  it('händerna: 18 hp utan klöverkontroll, 18 hp med klöveress', () => {
    expect(hcp(parseHand(UTAN_KLÖVER))).toBe(18)
    expect(hcp(parseHand(MED_KLÖVER))).toBe(18)
    for (const h of [UTAN_KLÖVER, MED_KLÖVER]) expect(parseHand(h)).toHaveLength(13)
  })
  it('partnern bjuder 4♦ (hoppar över 3♠ och 4♣): kaptenen utan klöverkontroll stannar i 4♥', () => {
    // Spader hoppades också över, men där har kaptenen själv ess-kung.
    expect(kapten(UTAN_KLÖVER, [{ role: 'öppnare', call: '4D' }])).toMatchObject({ call: '4H', rule: 'cue: avslut' })
  })
  it('samma läge MED klöverkontroll: essfrågan som förut', () => {
    expect(kapten(MED_KLÖVER, [{ role: 'öppnare', call: '4D' }])).toMatchObject({ call: '4NT' })
  })
  it('partnern bjuder 4♣ (klöver visad, bara 3♠ överhoppad): kontrollbudsronden fortsätter som förut', () => {
    expect(kapten(UTAN_KLÖVER, [{ role: 'öppnare', call: '4C' }])).toMatchObject({ call: '4D', rule: 'cue-bid' })
  })
  it('partnern avslutar direkt i 4♥: ett avslut förnekar ingenting — essfrågan som förut', () => {
    expect(kapten(UTAN_KLÖVER, [{ role: 'öppnare', call: '4H' }])).toMatchObject({ call: '4NT' })
  })
  it('kaptenen visar ändå sina egna kontroller under utgång (3♠ över partnerns 3♠-lösa 4♣ finns inte; 4♦ gör)', () => {
    // Spader trumf: partnern bjuder 4♦ (hoppar över 4♣). Kaptenen saknar klöverkontroll
    // men har hjärteress → visar 4♥ (gratis), och stannar sedan.
    const sp: SlamSetup = { trump: 'spades', lastCall: '3S', ctx: { partnerMin: 16, gameForcing: true }, partnerStarts: true }
    const hand = 'S:KQ52 H:A84 D:KQ3 C:J72'
    expect(hcp(parseHand(hand))).toBe(15)
    expect(slamTurn('svarare', parseHand(hand), sp, [{ role: 'öppnare', call: '4D' }])).toMatchObject({ call: '4H', rule: 'cue-bid' })
    expect(slamTurn('svarare', parseHand(hand), sp, [{ role: 'öppnare', call: '4D' }, { role: 'svarare', call: '4H' }, { role: 'öppnare', call: '4S' }])).toMatchObject({ call: 'P' })
  })
  it('vid bordet: 1♦–1♠–2♥–3♥–4♦ och Syd utan klöverkontroll bjuder 4♥', () => {
    const syd = 'S:AK54 H:KQ83 D:Q4 C:J73'
    expect(hcp(parseHand(syd))).toBe(15)
    expect(decideCall(ensam('S', syd, 'N'), H('N', '1D P 1S P 2H P 3H P 4D P'), 'S')).toMatchObject({ bid: '4H' })
  })
  it('kungen i den förnekade färgen räcker för att fråga (partnern kan ha damen)', () => {
    const medKung = 'S:AK4 H:KQ52 D:Q73 C:K72'
    expect(hcp(parseHand(medKung))).toBe(17)
    expect(kapten(medKung, [{ role: 'öppnare', call: '4D' }])).toMatchObject({ call: '4NT' })
  })
  it('den rapporterade given bjuds som förut: inget kontrollbud rymdes mellan 4♥ och 4♠', () => {
    const D: Deal = { id: '165', board: 1, dealer: 'N', vulnerability: 'none', hands: { N: parseHand('S:543 H:J4 D:AQ75 C:AT52'), E: parseHand('S:AT98 H:Q8765 D:JT6 C:9'), S: parseHand('S:KQJ62 H:AK9 D:K9 C:KQ3'), W: parseHand('S:7 H:T32 D:8432 C:J8764') } }
    expect(ORDER.map((s) => hcp(D.hands[s]))).toEqual([11, 7, 21, 1])
    expect(decideCall(D, H('N', 'P P 2NT P 3C P 3S P 4H P 4S P'), 'N')).toMatchObject({ bid: '4NT' })
  })
})
