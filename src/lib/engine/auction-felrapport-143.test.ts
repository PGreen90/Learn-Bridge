// FACIT — förslag #143 (Dagens IMP 130, bricka 2, Öst giv, NS i zon):
// P–1♥–P–3♦(Bergen limit)–P–4♣–P–? Nord passade partnerns kontrollbud och paret
// spelade 4♣ i en 2–2-fit. Ägarbeslut 2026-12-10 (gäller ALLA lägen): en
// kontroll = motståndarna kan inte ta två raka stick — ess, kung-dam, singel
// eller renons, oavsett längd (KDxxx och Exxx räknas). Finns kontrollen visas
// den, annars avslut i trumf. Ett kontrollbud passas aldrig. Systembok §6.2.
//
// Anledningen: en KONSTGJORD höjning (Bergen, Drury, tvetydig splinter) satte
// inte trumfen i kontrollbudsläsaren — den krävde att båda bjudit färgen.
import { describe, expect, it } from 'vitest'
import type { Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hasRealControl, hcp } from './hand'
import { sattFarg } from './kontrollbud'

const ORDER: Seat[] = ['E', 'S', 'W', 'N']
const hist = (a: string) => a.split(' ').map((bid, i) => ({ seat: ORDER[i % 4], bid }) as ResolvedCall)
const AUK = 'P 1H P 3D P 4C P'
const x = parseHand('S:432 H:432 D:432 C:5432')
/** Nords bud efter auktionen (Öst giv). Övriga händer är utfyllnad: motorn läser bara den egna. */
const nord = (hand: string, hp: number, a = AUK): string => {
  const n = parseHand(hand)
  expect([hcp(n), n.length]).toEqual([hp, 13])
  return decideCall({ id: 'f143', board: 2, dealer: 'E', vulnerability: 'ns', hands: { N: n, E: x, S: x, W: x } }, hist(a), 'N').bid
}

describe('förslag #143 — kontrollbudet efter Bergen-höjning passas aldrig', () => {
  it('given: Nord utan kontroll (ensamma kungar) → 4♥', () => {
    const hands = {
      N: parseHand('S:K654 H:K973 D:J7 C:K98'), E: parseHand('S:JT92 H:862 D:AQ54 C:J3'),
      S: parseHand('S:AQ H:AJT54 D:KT83 C:A7'), W: parseHand('S:873 H:Q D:962 C:QT6542'),
    }
    const all = Object.values(hands)
    expect([all.reduce((s, h) => s + hcp(h), 0), all.reduce((s, h) => s + h.length, 0)]).toEqual([40, 52])
    expect(hcp(hands.N)).toBe(10)
    expect(decideCall({ id: 'f143', board: 2, dealer: 'E', vulnerability: 'ns', hands }, hist(AUK), 'N').bid).toBe('4H')
  })

  it('ruteress → 4♦ (billigaste kontrollen)', () => expect(nord('S:J654 H:K973 D:A7 C:K98', 11)).toBe('4D'))
  it('kung-dam i lång färg (KDxxx) är kontroll → 4♦', () => expect(nord('S:Q6 H:K973 D:KQ654 C:98', 10)).toBe('4D'))
  it('singel ruter är kontroll → 4♦', () => expect(nord('S:KJ65 H:K973 D:7 C:KJ82', 11)).toBe('4D'))
  // Ägarbeslut 2026-12-10: kontroll bara ÖVER utgången (4♠ i hjärter) visas inte av
  // den begränsade handen — "stanna lågt, den starka handen avgör vart kontraktet
  // skall hamna, t.ex. med följande essfråga".
  it('spaderess i längd (Exxx), ingen ruterkontroll → 4♥ (stannar lågt)', () => expect(nord('S:A654 H:K973 D:J7 C:Q98', 10)).toBe('4H'))
  it('KDxxx i spader, ingen ruterkontroll → 4♥ (stannar lågt)', () => expect(nord('S:KQ654 H:K973 D:J7 C:J8', 10)).toBe('4H'))

  it('samma sak efter Bergen konstruktiv (1♥–3♣–4♦)', () => {
    expect(nord('S:K654 H:K973 D:J7 C:Q98', 9, 'P 1H P 3C P 4D P')).toBe('4H')
  })

  it('konstgjorda höjningar sätter trumfen', () => {
    const A = (s: string) => s.split(' ').map((c) => ({ seat: c[0], bid: c.slice(2) })) as ResolvedCall[]
    expect(sattFarg(A('S:1H W:P N:3D E:P'), 'S')?.trump).toBe('hearts') // Bergen limit
    expect(sattFarg(A('S:1S W:P N:3C E:P'), 'S')?.trump).toBe('spades') // Bergen konstruktiv
    expect(sattFarg(A('N:P E:P S:1H W:P N:2C E:P'), 'S')?.trump).toBe('hearts') // Drury
  })
})

describe('kontroll = ess, kung-dam, singel eller renons — oavsett längd (ägaren 2026-12-10)', () => {
  const k = (h: string) => hasRealControl(parseHand(h), 'spades')
  it('räknas', () => {
    for (const h of ['S:A H:KQJT9 D:AKQJ C:5432', 'S:A65432 H:K D:QJ5 C:J42', 'S:KQ H:AJT54 D:KT83 C:A7', 'S:KQ654 H:K973 D:J7 C:J8', 'S:7 H:AKQJT D:AKQ C:5432', 'S:- H:AKQJT D:AKQJ C:5432']) {
      expect(k(h)).toBe(true)
    }
  })
  it('räknas inte', () => {
    for (const h of ['S:K654 H:K973 D:J7 C:K98', 'S:KJ65 H:K973 D:7 C:KJ82', 'S:QJ6 H:K973 D:KQ65 C:98']) expect(k(h)).toBe(false)
  })
})
