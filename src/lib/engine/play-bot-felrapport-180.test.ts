// FACIT FÖRE FIX — felrapport #180 (2026-12-20, Dagens IMP nr 141 giv 11,
// ThomasS45), ordagrant: "7 de tricken onödig medförts utspel från ess och
// dessutom krypa en gång till ☹️☹️☹️☹️☹️" — 6NT av Väst efter 2NT–3♣–3NT–6NT.
// Före fixen: Nord spelade ut ♥3 från ♥A53 (Östs konstgjorda 3♣ Stayman räknades
// som "motståndarnas färg" och strök klövern, kvar vann den starkaste
// trekortsfärgen) och kröp med ♥A en gång till i stick 5 mot bordets ♥KJ104
// med damen redan spelad → 13 stick. Ägarbeslut 2026-12-22 ("bygg båda"):
//  A. konstgjorda sangsvar räknas inte som bjuden färg + passivt utspel mot
//     slam i sang (aldrig från en honnör om en färg utan honnör finns);
//  B. mot lillslam tar försvararen sitt ess i andra hand när spelföraren inte
//     har något att gissa (alla honnörer i färgen syns eller är spelade).
// Källor (A): kwbridge.com/leads2.htm, funbridge.com/glossary-bridge/lead,
// Advancing in Bridge. (B) saknar direkt källa — logisk slutsats.
// Hp räknade med kod: 6/13/1/20.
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
const budgivning = (dealer: Seat, bud: string) => {
  let seat = dealer
  return bud.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
const D: Deal = {
  id: '180', board: 11, dealer: 'S', vulnerability: 'none',
  hands: { N: parseHand('S:Q82 H:A53 D:854 C:9763'), E: parseHand('S:A H:KJT4 D:QJT92 C:Q54'), S: parseHand('S:T96543 H:982 D:63 C:J2'), W: parseHand('S:KJ7 H:Q76 D:AK7 C:AKT8') },
}
const spela = (K: Contract, kort: string) => {
  let st = startPlay(D, K)
  for (const k of kort.split(' ').filter(Boolean)) st = playCard(st, c(k))
  return st
}
const SLAM: Contract = { declarer: 'W', strain: 'NT', level: 6 }
const slamBud = budgivning('S', 'P 2NT P 3C P 3NT P 6NT P P P')

describe('#180 — utspel mot slam i sang och esset i andra hand', () => {
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([6, 13, 1, 20])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('A: utspelet mot 6NT är passivt — en färg utan honnör, inte ♥3 från esset', () => {
    const st = spela(SLAM, '')
    expect(st.toAct).toBe('N')
    for (const seed of FRÖN) {
      const v = botCardSmartReasoned(st, 'N', slamBud, { rng: mulberry32(seed * 7919) })
      expect(['clubs', 'diamonds'], `frö ${seed}: ${v.card.rank} — ${v.reason}`).toContain(v.card.suit)
    }
  })
  it('A: Stayman-klövern räknas inte som motståndarnas färg mot 3NT heller', () => {
    // Samma hand mot 2NT–3♣–3NT: klövern är Nords längsta färg och får ledas.
    const st = spela({ declarer: 'W', strain: 'NT', level: 3 }, '')
    const v = botCardSmartReasoned(st, 'N', budgivning('S', 'P 2NT P 3C P 3NT P P P'), { rng: mulberry32(7919) })
    expect(v.card.suit, v.reason).toBe('clubs')
  })
  it('B: stick 5 — Nord tar ♥A när bordets ♥KJ104 inte ger någon gissning (damen spelad)', () => {
    const st = spela(SLAM, 'H3 H4 H8 HQ DA D4 D2 D3 DK D8 D9 D6 CA C9 C4 C2 H6')
    expect(st.toAct).toBe('N')
    for (const seed of FRÖN) {
      const v = botCardSmartReasoned(st, 'N', slamBud, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('hearts A')
    }
  })
  it('B vakt: syns inte damen kan spelföraren gissa — Nord kryper', () => {
    // Klöverutspel i stället: ♥Q är osedd när Väst spelar ♥6 mot bordets ♥KJ104.
    const st = spela(SLAM, 'C3 C4 CJ CA H6')
    const v = botCardSmartReasoned(st, 'N', slamBud, { rng: mulberry32(7919) })
    expect(v.card.rank, v.reason).not.toBe('A')
  })
  it('B vakt: mot utgång gäller regeln inte (andra hand lågt står kvar)', () => {
    const st = spela({ declarer: 'W', strain: 'NT', level: 3 }, 'H3 H4 H8 HQ DA D4 D2 D3 DK D8 D9 D6 CA C9 C4 C2 H6')
    const v = botCardSmartReasoned(st, 'N', budgivning('S', 'P 2NT P 3C P 3NT P P P'), { rng: mulberry32(7919) })
    expect(v.card.rank, v.reason).not.toBe('A')
  })
})
