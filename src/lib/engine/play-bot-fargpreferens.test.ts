// Färgpreferens efter attityd (§8.1, ägarbeslut 2026-12-04 "byggs i
// träningssteget", byggd 2026-12-05). I trumfkontrakt: när partnern fortsätter
// sin färg och jag redan visat attityd i den, säger mitt andra kort vilken färg
// jag vill ha — högt = den högre av de två andra (inte trumf, inte färgen
// själv), lågt = den lägre eller ingenting. Samma gränser som Lavinthal-saken:
// sjua+ är högt, femma− lågt, och bara en färg med dam eller bättre begärs.
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand } from '../bidding'
import { hcp } from './hand'
import { buildHandModel } from './hand-model'
import { playCard, startPlay, type Contract } from './play'
import { botCardSmartReasoned } from './play-bot'
import { applySignalReads } from './signal-decode'

const SU: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }
const c = (k: string): Card => ({ suit: SU[k[0]], rank: (k[1] === 'T' ? '10' : k.slice(1)) as Rank })
const dealOf = (h: Record<Seat, string>): Deal => ({
  id: 't', dealer: 'W', vulnerability: 'none', board: 1,
  hands: { N: parseHand(h.N), E: parseHand(h.E), S: parseHand(h.S), W: parseHand(h.W) },
})

/** Syd har ♦K-D: vill ha ruter, den HÖGRE av ruter/klöver. */
const RUTER = { N: 'S:52 H:AK84 D:J52 C:J943', E: 'S:QJ4 H:QJ2 D:8643 C:KQ6', S: 'S:7 H:9653 D:KQ97 C:8752', W: 'S:AKT9863 H:T7 D:AT C:AT' }
/** Samma men ruter och klöver bytta: Syd vill ha klöver, den LÄGRE. */
const KLOVER = { N: 'S:52 H:AK84 D:J943 C:J52', E: 'S:QJ4 H:QJ2 D:KQ6 C:8643', S: 'S:7 H:9653 D:8752 C:KQ97', W: 'S:AKT9863 H:T7 D:AT C:AT' }
/** Syd har ingen dam i ruter eller klöver: ingenting att be om. */
const INGET = { N: 'S:52 H:AK84 D:KQ2 C:Q943', E: 'S:QJ4 H:QJ2 D:8643 C:KJ6', S: 'S:7 H:9653 D:J975 C:8752', W: 'S:AKT9863 H:T7 D:AT C:AT' }

const K4S: Contract = { declarer: 'W', strain: 'spades', level: 4 }

/** Nord drar ♥A (Öst ♥2, Syd ♥3, Väst ♥7) och fortsätter ♥K, Öst ♥J. */
function andraRundan(h: Record<Seat, string>) {
  let st = startPlay(dealOf(h), K4S)
  for (const k of ['HA', 'H2', 'H3', 'H7', 'HK', 'HJ']) st = playCard(st, c(k))
  return st
}

describe('givarna är riktiga', () => {
  it.each(Object.entries({ RUTER, KLOVER, INGET }))('%s: 52 kort, 40 hp', (_n, h) => {
    const d = dealOf(h as Record<Seat, string>)
    const seats: Seat[] = ['N', 'E', 'S', 'W']
    expect(new Set(seats.flatMap((s) => d.hands[s].map((k) => k.suit + k.rank))).size).toBe(52)
    expect(seats.reduce((a, s) => a + hcp(d.hands[s]), 0)).toBe(40)
  })
})

describe('Syd ger färgpreferens på andra rundan av partnerns färg', () => {
  it('♦K-D → högt kort (♥9) ber om ruter', () => {
    const st = andraRundan(RUTER)
    expect(st.toAct).toBe('S')
    const val = botCardSmartReasoned(st, 'S', [])
    expect(val.card).toEqual(c('H9'))
    expect(val.reason).toMatch(/färgpreferens/)
    expect(val.reason).toMatch(/ruter/)
  })

  it('♣K-D → lågt kort (♥5) ber om klöver', () => {
    const st = andraRundan(KLOVER)
    const val = botCardSmartReasoned(st, 'S', [])
    expect(val.card).toEqual(c('H5'))
    expect(val.reason).toMatch(/klöver/)
  })

  it('inget att be om → lägsta kortet, som inte lovar något', () => {
    const st = andraRundan(INGET)
    const val = botCardSmartReasoned(st, 'S', [])
    expect(val.card).toEqual(c('H5'))
    expect(val.reason).toMatch(/ingen färg att be om/)
  })

  it('i sang ges ingen färgpreferens (tre andra färger — kortet vore tvetydigt)', () => {
    let st = startPlay(dealOf(RUTER), { declarer: 'W', strain: 'NT', level: 3 })
    for (const k of ['HA', 'H2', 'H3', 'H7', 'HK', 'HJ']) st = playCard(st, c(k))
    expect(botCardSmartReasoned(st, 'S', []).reason).not.toMatch(/färgpreferens/)
  })
})

describe('Nord läser och lyder färgpreferensen', () => {
  function tredjeSticket(h: Record<Seat, string>, syd: string) {
    let st = andraRundan(h)
    st = playCard(st, c(syd))
    st = playCard(st, c('HT'))
    return st
  }

  it('Syds höga ♥9 → Nord byter till ruter', () => {
    const st = tredjeSticket(RUTER, 'H9')
    expect(st.toAct).toBe('N')
    const val = botCardSmartReasoned(st, 'N', [])
    expect(val.card.suit).toBe('diamonds')
    expect(val.reason).toMatch(/färgpreferens/)
  })

  it('kortet läses inte som attityd en gång till', () => {
    const st = tredjeSticket(RUTER, 'H9')
    const model = applySignalReads(buildHandModel([], {}), st, 'N')
    const hjarter = (model.S.markeringar ?? []).filter((m) => m.card.suit === 'hearts')
    expect(hjarter.map((m) => m.card.rank)).toEqual(['3'])
  })
})
