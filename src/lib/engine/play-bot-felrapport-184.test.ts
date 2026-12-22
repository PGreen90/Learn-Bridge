// FACIT FÖRE FIX — felrapport #184 (2026-12-20, Dagens MP% nr 141 giv 11,
// ThomasS45), ordagrant: "P måste avblockering hj Kn på mitt ess . Nu gick det
// bet i alla fall då spelföraren tillät mig att komma in på kl Kn . Ledsen , men
// det är mkt fel idag 😂😂men god Jul 🎅🏻" — 3NT av Väst efter Syds svaga 2♥.
// I stick 4 tar Syd ♥A; Nord har ♥J6 kvar och bordet är renons. Före fixen: ♥6
// (avblockeringen krävde att knekten ALDRIG är sämre — Väst kan ha tian kvar).
// Ägarbeslut 2026-12-22 ("gör som Thomas och bridgebum säger"): partnern tar
// sitt stick i en färg där han visat längd → jag avblockerar när det vinner på
// klart flest fördelningar (§8.10). Källor: bridgebum.com/unblocking_play.php,
// ACBL (Harrington), Pavlicek. Hp räknade med kod: 8/5/10/17.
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
const K: Contract = { declarer: 'W', strain: 'NT', level: 3 }
const budgivning = (dealer: Seat, bud: string) => {
  let seat = dealer
  return bud.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
const giv = (h: Record<Seat, string>): Deal => ({
  id: '184', board: 11, dealer: 'S', vulnerability: 'none',
  hands: { N: parseHand(h.N), E: parseHand(h.E), S: parseHand(h.S), W: parseHand(h.W) },
})
const spela = (D: Deal, kort: string) => {
  let st = startPlay(D, K)
  for (const k of kort.split(' ')) st = playCard(st, c(k))
  return st
}

describe('#184 — avblockera under partnerns vinnare i hans visade långfärg (§8.10)', () => {
  const D = giv({ N: 'S:4 H:J64 D:K963 C:A5432', E: 'S:QJT9765 H:7 D:84 C:Q76', S: 'S:K32 H:AQT985 D:T C:J98', W: 'S:A8 H:K32 D:AQJ752 C:KT' })
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([8, 5, 10, 17])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('stick 4: Nord lägger ♥J under partnerns ♥A — inte ♥6', () => {
    const st = spela(D, 'H4 H7 HQ HK SA S4 S5 S2 S8 C2 S6 SK HA H2')
    expect(st.toAct).toBe('N')
    const calls = budgivning('S', '2H 3NT P P P')
    for (const seed of [1, 2, 3, 5, 8]) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('hearts J')
    }
  })
  it('vakt: utan visad längd hos partnern behålls knekten (Syd har inte bjudit)', () => {
    // Samma kort, men Syd passade: hjärtern kan sitta 4-5 hos Väst — knekten kan vara ett stopp.
    const st = spela(D, 'H4 H7 HQ HK SA S4 S5 S2 S8 C2 S6 SK HA H2')
    const calls = budgivning('S', 'P 1D P 1S P 3NT P P P')
    const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(7919) })
    expect(`${v.card.suit} ${v.card.rank}`, v.reason).toBe('hearts 6')
  })
})
