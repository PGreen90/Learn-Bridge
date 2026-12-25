// FACIT FÖRE FIX — felrapport #192 (2026-12-22, avsändare ThomasS45, Veckans
// stjärntävling nr 7 giv 9, 6♠ av Syd). Ordagrant: "Efter inledning i kl skall
// inte fi vända med ru hjälp utan rätt är dubbelrenonsvända . Kanske för svårt
// för Robban".
// Ställningen i stick 9: spelföraren har rensat hjärter och klöver och släppt in
// Väst på ♣J. Väst ♥KT3 ♦T4, bordet ♠8 ♦AJ82, Syd ♠Q ♦K953, Öst ♥Q9 ♦Q76.
// Motorn vände ♦10 (§8.13 förbjöd hjärtern) — knekten på, och färgen var löst.
// Hjärtern ger stöld och sak, men saken tar inte bort någon förlorare: bordets
// och spelförarens alla sidokort sitter i ruter, fyra mot fyra, och ingen
// försvarare har fyra ruter. Väst kan räkna det: Öst sakade på andra trumfen
// (Syd fem spader), Syd stal hjärter, klövern är färdigräknad.
// Ägarbeslut 2026-12-25: det smala undantaget byggs (§8.13 c).
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { mulberry32 } from './deal'
import { hcp } from './hand'
import { playCard, startPlay, type Contract, type PlayState } from './play'
import { botCardReasoned, botCardSmartReasoned } from './play-bot'

const SU: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }
const c = (code: string): Card => ({ suit: SU[code[0]], rank: (code[1] === 'T' ? '10' : code[1]) as Rank })
const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
const mk = (id: string, N: string, E: string, S: string, W: string): Deal =>
  ({ id, board: 9, dealer: 'N', vulnerability: 'none', hands: { N: parseHand(N), E: parseHand(E), S: parseHand(S), W: parseHand(W) } }) as Deal
const spela = (deal: Deal, contract: Contract, kort: string): PlayState => {
  let st = startPlay(deal, contract)
  for (const k of kort.split(' ')) st = playCard(st, c(k))
  return st
}
const K: Contract = { declarer: 'S', strain: 'spades', level: 6 }
const CALLS = H('N', '1D P 1S P 2S P 6S P P P')
const ATTA_STICK = 'CQ C6 C2 CA SA S3 S5 S2 HA H2 H4 H6 S6 S7 SJ C9 H8 HJ ST H5 S4 S9 SK C3 CK C5 C4 CT C8 H7 C7 CJ'
const FRON = [1, 2, 3, 5, 8]

describe('#192 — ofarlig dubbelrenons spelas hellre än att öppna spelförarens enda färg', () => {
  const D = mk('192', 'S:KJ85 H:84 D:AJ82 C:K86', 'S:2 H:QJ976 D:Q76 C:9532', 'S:AQT64 H:A D:K953 C:A74', 'S:973 H:KT532 D:T4 C:QJT')
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([12, 5, 17, 6])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('stick 9: Väst spelar hjärter (dubbelrenons) — inte ruter', () => {
    const st = spela(D, K, ATTA_STICK)
    expect(st.toAct).toBe('W')
    for (const seed of FRON) {
      const v = botCardSmartReasoned(st, 'W', CALLS, { rng: mulberry32(seed * 7919) })
      expect(v.card.suit, `frö ${seed}: ${v.reason}`).toBe('hearts')
    }
  })
  it('tumregelspelet (utan bot-hjärnan) väljer också hjärtern', () => {
    const st = spela(D, K, ATTA_STICK)
    expect(botCardReasoned(st, 'W').card.suit).toBe('hearts')
  })
})

describe('#192 motvikt — förbudet står kvar när saken KAN hjälpa', () => {
  // Väst har fyra ruter (♦T764) mot bordets och spelförarens fyra: efter saken
  // kan fjärde ruterronden stjälas, så dubbelrenonsen är en gåva (§8.13).
  // Samma åtta stick är spelbara (Öst ♥QJT9763 ♦Q, Väst ♥K52 ♦T764).
  const D = mk('192b', 'S:KJ85 H:84 D:AJ82 C:K86', 'S:2 H:QJT9763 D:Q C:9532', 'S:AQT64 H:A D:K953 C:A74', 'S:973 H:K52 D:T764 C:QJT')
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('stick 9: Väst med fyra ruter spelar INTE hjärter', () => {
    const st = spela(D, K, ATTA_STICK)
    expect(st.toAct).toBe('W')
    for (const seed of FRON.slice(0, 2)) {
      const v = botCardSmartReasoned(st, 'W', CALLS, { rng: mulberry32(seed * 7919) })
      expect(v.card.suit, `frö ${seed}: ${v.reason}`).not.toBe('hearts')
    }
  })
})

describe('#192 motvikt — spelförarens hand är inte färdigräknad', () => {
  // Stick 8 hoppas över: Väst är inne redan efter sju stick i en konstruerad
  // variant där klövern inte är räknad — då gäller §8.13 som förut.
  // Spelas ♣K och ♣8 inte, vet Väst inte om Syds sidokort är ruter eller klöver.
  const D = mk('192c', 'S:KJ85 H:84 D:AJ82 C:K86', 'S:2 H:QJ976 D:Q76 C:9532', 'S:AQT64 H:A D:K953 C:A74', 'S:973 H:KT532 D:T4 C:QJT')
  it('efter stick 6 (Nord inne) och en ruter till Västs tia: Väst spelar inte hjärter', () => {
    // Nord spelar ♦2, Öst ♦6, Syd ♦3, Väst ♦T → Väst inne med klövern oräknad.
    const st = spela(D, K, 'CQ C6 C2 CA SA S3 S5 S2 HA H2 H4 H6 S6 S7 SJ C9 H8 HJ ST H5 S4 S9 SK C3 D2 D6 D3 DT')
    expect(st.toAct).toBe('W')
    const v = botCardSmartReasoned(st, 'W', CALLS, { rng: mulberry32(7919) })
    expect(v.card.suit, v.reason as string).not.toBe('hearts')
  })
})
