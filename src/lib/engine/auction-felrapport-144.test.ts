// FACIT FÖRE FIX — rapport #144 (tyck-till 2026-12-10, avsändare okänd, Dagens
// IMP 2026-12-10 bricka 12, Väst giv, NS i zon). Inskickad text, ordagrant:
// "Sista brickan IMP så bjuder sh 3 ru som förklaras med cue , vilket måste vara
// i min fg HJ . Jag går ner i 3 HJ som är fel när sh endast har 2 ko HJ"
//
//     Väst   Nord   Öst    Syd
//     pass   1♣     1♦     1♥
//     2♦     3♦     pass   ?
//
// Nords 3♦ följer bok §5.8: öppnarens cue visar EXTRA utan ett klart naturligt
// bud och ber svararen välja utgång — den lovar inget stöd (Nord har ♥A2).
// Felet låg i FÖRKLARINGEN: den generiska cue-läsaren kallade budet "stark
// höjning av partnerns hjärter (minst limithöjning)". Spelaren litade på texten
// och bjöd 3♥. ÄGARBESLUT 2026-12-13: §5.8 står kvar, texten lagas.
// Hp räknade med kod: N 16 · E 9 · S 6 · W 9 = 40.

import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { meaningOf } from './auction-meaning'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const c = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return c })
}
const D: Deal = { id: 'rapport-144', board: 12, dealer: 'W', vulnerability: 'ns', hands: {
  N: parseHand('S:KT8 H:A2 D:K3 C:KQJ642'), E: parseHand('S:63 H:J876 D:AT854 C:A7'),
  S: parseHand('S:J92 H:KT95 D:Q97 C:853'), W: parseHand('S:AQ754 H:Q43 D:J62 C:T9') } }

describe('Rapport #144 — öppnarens cue i konkurrens lovar inget stöd (§5.8)', () => {
  it('hp räknade med kod, summa 40', () => {
    const hp = ORDER.map((s) => hcp(D.hands[s]))
    expect(hp).toEqual([16, 9, 6, 9])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(D.hands[s]).toHaveLength(13)
  })

  it('Nord bjuder 3♦ som förut (boken står kvar)', () => {
    const t = decideCallTraced(D, H('W', 'P 1C 1D 1H 2D'), 'N')
    expect(t.call.bid).toBe('3D')
  })

  it('förklaringen av 3♦: extra styrka och en fråga om utgång — ingen höjning av hjärtern', () => {
    const h = H('W', 'P 1C 1D 1H 2D 3D')
    const m = meaningOf(h, 5)
    expect(m.text).not.toMatch(/höjning/)
    expect(m.text).not.toMatch(/limit/)
    expect(m.text).toMatch(/lovar inget stöd/i)
    expect(m.text).toMatch(/3NT med stopp/)
    expect(m.forcing).toBe('krav-1-rond')
  })

  it('Syd med ruterstopp svarar 3NT', () => {
    const t = decideCallTraced(D, H('W', 'P 1C 1D 1H 2D 3D P'), 'S')
    expect(t.call.bid).toBe('3NT')
  })

  it('motvikt: ADVANCERNS cue är fortfarande en limithöjning av inklivarens färg', () => {
    const h = H('W', '1H 1S P 2H')
    expect(meaningOf(h, 3).text).toMatch(/limithöjning/)
  })

  it('motvikt: SVARARENS cue efter inkliv är fortfarande en höjning av öppnarens färg', () => {
    const h = H('W', 'P 1H 1S 2S')
    expect(meaningOf(h, 3).text).toMatch(/höjning/)
  })
})
