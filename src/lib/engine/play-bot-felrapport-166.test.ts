// FACIT FÖRE FIX — felrapport #166 (2026-12-17, Dagens IMP nr 138 giv 1,
// avsändare okänd), ordagrant: "Varför vänder inte R med HJ i partnerns fg till
// bet ??" — 3♣ av Nord. Öst hade klivit in med 2♥. Väst vann de två första
// sticken i spader, bytte sedan färg (bordet renons i spader, §8.13) — men till
// ♦4 från ♦Q74 in i bordets ♦KT832 i stället för partnerns bjudna hjärter.
// ♥T genom spelförarens ♥K8 ger två hjärterstick: en bet. Före fixen: ♦4 på alla frön.
// Hp räknade med kod: 14/7/7/12.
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

describe('#166 — färgbytet går till partnerns bjudna färg (§8.17)', () => {
  const D: Deal = {
    id: '166', board: 1, dealer: 'N', vulnerability: 'none',
    hands: { N: parseHand('S:87 H:K8 D:A65 C:AQJT42'), E: parseHand('S:T94 H:AQ7542 D:J9 C:63'), S: parseHand('S:62 H:J63 D:KT832 C:K87'), W: parseHand('S:AKQJ53 H:T9 D:Q74 C:95') },
  }
  let seat: Seat = 'N'
  const calls = '1C 2H P P 3C P P P'.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
  const K: Contract = { declarer: 'N', strain: 'clubs', level: 3 }
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([14, 7, 7, 12])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('stick 3: Väst byter till ♥T — inte ♦4', () => {
    let st = startPlay(D, K)
    for (const k of 'ST S6 SJ S7 SA S8 S9 S2'.split(' ')) st = playCard(st, c(k))
    expect(st.toAct).toBe('W')
    for (const seed of [1, 2, 3, 5, 8]) {
      const v = botCardSmartReasoned(st, 'W', calls, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('hearts 10')
    }
  })
})
