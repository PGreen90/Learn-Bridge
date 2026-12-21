// FACIT FÖRE FIX — tyck till #159 (Dagens MP nr 136 bricka 12, 2026-12-15, utan
// avsändarrad), ordagrant: "Br 12 MP : partnerns 3 sp  måste vara invit annars
// går man över 4 de fg  och då bör öh passa med min" — efter 1♣–1♥–1♠–3♠ bjöd
// öppnaren 3NT på 13 hp ("inget stöd för partnern", fast spadern var hens egen
// färg). Regeln saknades: öppnarens svar på inbjudan i sin ANDRA färg.
// Samma gräns som ägarbeslutet 2026-08-07 (§5.2): 14+ stödpoäng antar, annars pass.
// Given hämtad ur tävlingens lagrade giv; hp räknade med kod: N 13 · Ö 8 · S 11 · V 8.
import { describe, expect, it } from 'vitest'
import type { Deal, Seat } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { decideCall } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const deal = (N: string): Deal => ({
  id: 'b12', board: 12, dealer: 'W', vulnerability: 'ns',
  hands: { N: parseHand(N), E: parseHand('S:8 H:8642 D:Q3 C:KQJT93'), S: parseHand('S:KJ74 H:Q953 D:AJT C:76'), W: parseHand('S:AT93 H:AT7 D:98654 C:4') },
})
const H = (s: string): ResolvedCall[] => s.split(' ').map((bid, i) => ({ seat: ORDER[(3 + i) % 4], bid }) as ResolvedCall)
const AUKTION = H('P 1C P 1H P 1S P 3S P')

describe('tyck till #159 — öppnarens svar på inbjudan i sin andra färg (§5.2)', () => {
  it('den rapporterade given: 13 hp minimum passar 3♠', () => {
    const d = deal('S:Q652 H:KJ D:K72 C:A852')
    expect(ORDER.map((s) => hcp(d.hands[s]))).toEqual([13, 8, 11, 8])
    expect(decideCall(d, AUKTION, 'N').bid).toBe('P')
  })
  it('med extra (16 hp) antas inbjudan: 4♠', () => {
    // Motorn läser bara Nords hand; övriga händer är oförändrade.
    const stark: Deal = { ...deal('S:Q652 H:KJ D:K72 C:A852'), hands: { ...deal('S:Q652 H:KJ D:K72 C:A852').hands, N: parseHand('S:AQ52 H:K3 D:K72 C:A852') } }
    expect(hcp(stark.hands.N)).toBe(16)
    expect(decideCall(stark, AUKTION, 'N').bid).toBe('4S')
  })
})
