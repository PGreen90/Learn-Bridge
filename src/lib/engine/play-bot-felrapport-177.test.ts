// FACIT FÖRE FIX — felrapport #177 (2026-12-20, Dagens IMP nr 141 giv 5,
// ThomasS45), ordagrant: "Att efter utspelet i sp inte ta sina stora sp till två
// bet förstår jag inte . Inte ens mormor kan missa detta 😂 spelföraren bör
// blockera sp utspelet , men denna gång hjälper det när utsoelaren har ingång på
// HJ ess" — 3NT av Väst. I stick 7 är Nord inne med ♠Q (mästare), ♠2 och ♥A;
// försvaret har tre stick och behöver fem. Före fixen: ♣J på alla frön (regeln
// "ta betsticket" gällde bara när EXAKT ett stick fattades) → hemgång.
// Ägarbeslut 2026-12-22: räcker mina säkra stick till bet tar jag dem (§8.7).
// Hp räknade med kod: 7/10/6/17.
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

describe('#177 — försvararen tar sina säkra stick när de räcker till bet (§8.7)', () => {
  const D: Deal = {
    id: '177', board: 5, dealer: 'N', vulnerability: 'ns',
    hands: { N: parseHand('S:QT952 H:A53 D:84 C:JT8'), E: parseHand('S:J H:KQ97 D:KJ97 C:9643'), S: parseHand('S:K64 H:T862 D:T532 C:K7'), W: parseHand('S:A873 H:J4 D:AQ6 C:AQ52') },
  }
  let seat: Seat = 'N'
  const calls = 'P P P 1NT P 2C P 2S P 3NT P P P'.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
  const K: Contract = { declarer: 'W', strain: 'NT', level: 3 }
  const SEX_STICK = 'ST SJ SK SA CA C8 C3 C7 DA D8 D7 D2 C2 CT C4 CK S6 S3 S5 HK S4 S7 S9 C6'
  const spela = (kort: string) => {
    let st = startPlay(D, K)
    for (const k of kort.split(' ')) st = playCard(st, c(k))
    return st
  }
  it('hp med kod', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([7, 10, 6, 17])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })
  it('stick 7: Nord tar ett säkert stick (♠Q eller ♥A) — inte ♣J', () => {
    const st = spela(SEX_STICK)
    expect(st.toAct).toBe('N')
    expect(st.tricksNS).toBe(3)
    for (const seed of FRÖN) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(['spades Q', 'hearts A'], `frö ${seed}: ${v.reason}`).toContain(`${v.card.suit} ${v.card.rank}`)
    }
  })
  it('stick 8: efter ♠Q fortsätter Nord med nästa säkra stick (♠2 eller ♥A)', () => {
    const st = spela(SEX_STICK + ' SQ H7 H2 S8')
    expect(st.toAct).toBe('N')
    for (const seed of FRÖN) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(['spades 2', 'hearts A'], `frö ${seed}: ${v.reason}`).toContain(`${v.card.suit} ${v.card.rank}`)
    }
  })
  it('vakt: utan säkra stick som räcker till bet gäller regeln inte (stick 5, Syd inne)', () => {
    // Syd har inga mästare — regeln får inte hitta på något; ♠6 står kvar.
    const st = spela('ST SJ SK SA CA C8 C3 C7 DA D8 D7 D2 C2 CT C4 CK')
    const v = botCardSmartReasoned(st, 'S', calls, { rng: mulberry32(7919) })
    expect(`${v.card.suit} ${v.card.rank}`).toBe('spades 6')
  })
})
