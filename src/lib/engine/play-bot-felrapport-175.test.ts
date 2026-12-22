// FACIT FÖRE FIX — felrapport #175 (2026-12-20, Dagens IMP nr 141 giv 2,
// ThomasS45), ordagrant: "Vi kan inte få spela 3 HJ xx , utan båda måste gå i
// 3 sp . Sedan utspel liten sp från ess och partnern sätter inte i k är
// ofattbart . Ser att utspel liten från ess är ganska vanligt i färgspel borde
// vara helt förbjudet . Förekommer mkt sällsynta fall där detta är rätt , men
// det kan man bortse ifrån i förhållande till de gånger det är fel"
// 3♥ redubblat av Nord. Före fixen: Öst spelade ut ♠6 från ♠A965 (partnerns
// färg gick förbi regeln "underled aldrig ett ess mot trumf", §8.3) och Väst
// lade ♠J från ♠KJ843 med bordets singel-sjua lagd (§8.6 sa "lägsta honnören").
// Ägarbeslut 2026-12-22 ("Thomas och BB rätt"): esset leds, och tredje hand
// lägger knekten bara när damen ligger på bordet — annars kungen. Källor:
// larryco.com (3rd hand play), rpbridge.net/4k00.htm, bridgehands.com
// (Third Hand High), pi.math.cornell.edu/~belk/Leads.htm.
// Hp räknade med kod: 14/9/4/13. (Budgivningen lagades 12-21.)
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { mulberry32 } from './deal'
import { hcp } from './hand'
import { playCard, startPlay, type Contract } from './play'
import { botCardSmartReasoned } from './play-bot'

const SU: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }
const c = (code: string): Card => ({ suit: SU[code[0]], rank: (code[1] === 'T' ? '10' : code[1]) as Rank })
const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const FRÖN = [1, 2, 3, 5, 8]
const giv = (h: Record<Seat, string>): Deal => ({
  id: '175', board: 2, dealer: 'E', vulnerability: 'ns',
  hands: { N: parseHand(h.N), E: parseHand(h.E), S: parseHand(h.S), W: parseHand(h.W) },
})
let seat: Seat = 'E'
const calls = 'P P 1S 2H 2S 3H X XX P P P'.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
const K: Contract = { declarer: 'N', strain: 'hearts', level: 3, doubled: 'XX' }
const spela = (D: Deal, kort: string) => {
  let st = startPlay(D, K)
  for (const k of kort.split(' ').filter(Boolean)) st = playCard(st, c(k))
  return st
}

describe('#175 — ess i partnerns färg leds, tredje hand lägger kungen från K-kn', () => {
  const D = giv({ N: 'S:QT2 H:KT654 D:6 C:AKQ3', E: 'S:A965 H:93 D:AJ872 C:92', S: 'S:7 H:A82 D:943 C:T87654', W: 'S:KJ843 H:QJ7 D:KQT5 C:J' })
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([14, 9, 4, 13])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('utspelet: Öst leder ♠A i partnerns färg — inte ♠6 under esset', () => {
    const st = spela(D, '')
    expect(st.toAct).toBe('E')
    for (const seed of FRÖN) {
      const v = botCardSmartReasoned(st, 'E', calls, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('spades A')
    }
  })
  it('tredje hand: Väst lägger ♠K från ♠KJ843 när damen inte syns på bordet', () => {
    const st = spela(D, 'S6 S7')
    expect(st.toAct).toBe('W')
    for (const seed of FRÖN) {
      const v = botCardSmartReasoned(st, 'W', calls, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('spades K')
    }
  })
  it('vakt: ligger damen på bordet läggs knekten (masken mot bordet)', () => {
    // Bordet (Syd) får ♠Q7, Nord ♠T2 + en klöver till: Väst sitter över damen.
    const D2 = giv({ N: 'S:T2 H:KT654 D:6 C:AKQ43', E: 'S:A965 H:93 D:AJ872 C:92', S: 'S:Q7 H:A82 D:943 C:T8765', W: 'S:KJ843 H:QJ7 D:KQT5 C:J' })
    for (const s of ORDER) expect(D2.hands[s]).toHaveLength(13)
    const st = spela(D2, 'S6 S7')
    const v = botCardSmartReasoned(st, 'W', calls, { rng: mulberry32(7919) })
    expect(`${v.card.suit} ${v.card.rank}`, v.reason).toBe('spades J')
  })
  it('vakt: sammanhängande honnörer — lägsta av sekvensen står kvar (K-D → D)', () => {
    const D3 = giv({ N: 'S:JT2 H:KT654 D:6 C:AKQ3', E: 'S:A965 H:93 D:AJ872 C:92', S: 'S:7 H:A82 D:943 C:T87654', W: 'S:KQ843 H:QJ7 D:KQT5 C:J' })
    for (const s of ORDER) expect(D3.hands[s]).toHaveLength(13)
    const st = spela(D3, 'S6 S7')
    const v = botCardSmartReasoned(st, 'W', calls, { rng: mulberry32(7919) })
    expect(`${v.card.suit} ${v.card.rank}`, v.reason).toBe('spades Q')
  })
})
