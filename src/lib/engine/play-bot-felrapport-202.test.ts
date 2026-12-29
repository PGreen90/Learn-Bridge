// FACIT FÖRE FIX — felrapport #202 (2026-12-28, avsändare Green, Daily
// Matchpoints nr 149 giv 2, 4♠ av Väst). Ordagrant: "Jag vill ha en hjärter här.
// Byter tydligt från ruter till hjärter framgångsrikt. Tydlig signal till
// hjärter stöld".
// Syd drog ♦A-K, bytte till ♥kn (som stod) och fortsatte ♥2 till Nords kung.
// Nord (bot) spelade ♦6 i stick 5 — rakt in i bordets ensamma ♦D — i stället för
// en hjärter till Syds stöld.
// Orsak (sond 2026-12-29): "fortsätt utspelsfärgen" gick före allt annat; vakten
// §8.11 a såg att bordet vinner sticket men lade ändå lägsta rutern, och ingen
// regel läste partnerns högt-lågt i bytesfärgen.
// Ägarbeslut 2026-12-29 ("202. bra"): §8.19 stöld i partnerns färg + §8.11 a
// går till partnerns bytesfärg. Hp räknade med kod (summa 40).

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
  ({ id, board: 2, dealer: 'E', vulnerability: 'ns', hands: { N: parseHand(N), E: parseHand(E), S: parseHand(S), W: parseHand(W) } }) as Deal
const spela = (deal: Deal, kort: string): PlayState => {
  let st = startPlay(deal, K)
  for (const k of kort.split(' ')) st = playCard(st, c(k))
  return st
}
const hpKoll = (d: Deal, vantat: number[]) => {
  const hp = ORDER.map((s) => hcp(d.hands[s]))
  expect(hp).toEqual(vantat)
  expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}
const K: Contract = { declarer: 'W', strain: 'spades', level: 4 }
const CALLS = H('E', 'P P 1NT P 2C P 2S P 3S P 4S P P P')
const FYRA_STICK = 'D3 D9 DA D4 DK DJ D2 DT HJ H8 H9 H3 H2 HQ HK H5'
const FRON = [1, 2, 3, 5, 8]

describe('#202 — partnern spelade högt-lågt i sin bytesfärg: hjärter till stöld', () => {
  const D = mk('202', 'S:T6 H:K9764 D:8632 C:A8', 'S:KJ97 H:T53 D:QT9 C:K93', 'S:532 H:J2 D:AK75 C:T742', 'S:AQ84 H:AQ8 D:J4 C:QJ65')
  it('hp med kod', () => hpKoll(D, [7, 9, 8, 16]))
  it('stick 5: Nord spelar ♥4 — hjärter till stöld, lägsta kortet ber om klöver', () => {
    const st = spela(D, FYRA_STICK)
    expect(st.toAct).toBe('N')
    for (const seed of FRON) {
      const v = botCardSmartReasoned(st, 'N', CALLS, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('hearts 4')
      expect(v.reason).toMatch(/§8\.19/)
    }
  })
  it('tumregelspelet (utan bot-hjärnan) väljer också ♥4', () => {
    const v = botCardReasoned(spela(D, FYRA_STICK), 'N')
    expect(`${v.card.suit} ${v.card.rank}`, v.reason).toBe('hearts 4')
  })
})

describe('#202 — färgpreferensen: esset i den högre färgen ger högsta hjärtern', () => {
  // Ruter och klöver bytta mellan alla fyra händer: utspelsfärgen är klöver och
  // Nords ess sitter i ruter, den HÖGRE av de två andra färgerna → ♥7.
  const D = mk('202b', 'S:T6 H:K9764 D:A8 C:8632', 'S:KJ97 H:T53 D:K93 C:QT9', 'S:532 H:J2 D:T742 C:AK75', 'S:AQ84 H:AQ8 D:QJ65 C:J4')
  it('hp med kod', () => hpKoll(D, [7, 9, 8, 16]))
  it('stick 5: Nord spelar ♥7 (ber om ruter)', () => {
    const st = spela(D, 'C3 C9 CA C4 CK CJ C2 CT HJ H8 H9 H3 H2 HQ HK H5')
    expect(st.toAct).toBe('N')
    const v = botCardReasoned(st, 'N')
    expect(`${v.card.suit} ${v.card.rank}`, v.reason).toBe('hearts 7')
    expect(v.reason).toMatch(/§8\.19/)
  })
})

describe('#202 motvikt — stölden räknas, den gissas inte', () => {
  // Nord har bara fyra hjärter (♥4 hos Väst): två hjärter är osedda efter fyra
  // stick, så partnerns högt-lågt kan vara fyra kort. Ingen säker stöld — men
  // partnerns bytesfärg spelas ändå i stället för rutern in i bordets dam (§8.11).
  const D = mk('202c', 'S:T6 H:K976 D:8632 C:A85', 'S:KJ97 H:T53 D:QT9 C:K93', 'S:532 H:J2 D:AK75 C:T742', 'S:AQ84 H:AQ84 D:J4 C:QJ6')
  it('hp med kod', () => hpKoll(D, [7, 9, 8, 16]))
  it('två osedda hjärter: ingen stöldregel, men hjärter (partnerns bytesfärg)', () => {
    const v = botCardReasoned(spela(D, FYRA_STICK), 'N')
    expect(v.reason).not.toMatch(/§8\.19/)
    expect(v.card.suit, v.reason).toBe('hearts')
  })
  // Partnern spelade LÅGT-högt (♥2, sedan ♥kn) = udda antal: ingen stöld.
  it('lågt-högt i bytesfärgen: ingen stöldregel', () => {
    const D2 = mk('202d', 'S:T6 H:K9764 D:8632 C:A8', 'S:KJ97 H:T53 D:QT9 C:K93', 'S:532 H:J2 D:AK75 C:T742', 'S:AQ84 H:AQ8 D:J4 C:QJ65')
    // Stick 3: ♥2 till Västs åtta, Nords nia står. Stick 4: Nord ♥4, Öst ♥5, Syd ♥kn, Väst ♥D.
    // Stick 5: Väst ♣5 till Nords ess — Nord är inne igen.
    const st = spela(D2, 'D3 D9 DA D4 DK DJ D2 DT H2 H8 H9 H3 H4 H5 HJ HQ C5 CA C3 C2')
    expect(st.toAct).toBe('N')
    expect(botCardReasoned(st, 'N').reason).not.toMatch(/§8\.19/)
  })
})
