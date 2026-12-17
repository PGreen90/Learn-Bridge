// FACIT FÖRE FIX — felrapporterna #160, #162 och #163 (2026-12-16, Dagens MP%
// och Dagens IMP nr 137, avsändare okänd). Tre motspelsfel av botpartnern Nord.
//
// #160 (2♥ av Öst), ordagrant: "Med EKD10 kan man inte ta alla honörer när Kn
//   ligger på bordet ???" — Nord ♥AKQT bakom bordets ♥J8743 drog ♥A och ♥K; då
//   blev bordets knekt stick över tian. Väntar Nord får hen fyra trumfstick.
// #162 (3♣ av Öst), ordagrant: "På slutet ( 2 kort kvar ) kunde 3 kl betas med
//   HJ vända helt självklart" — felet låg tidigare: i stick 6 spelade Nord en
//   tredje hjärter när både bordet och spelföraren var renons (stöld + sak).
// #163 (2NT X av Väst), ordagrant: "Efter p visat minst 5 ko HJ och spelat liten
//   HJ måste väl han vända ngn gång HJ tillbaks . Vi hade ju 3 NT hemma" — Syd
//   visade fem hjärter (överföringen) och spelade ♥2 till Nords dam; Nord
//   cashade ♦A i stället för att spela hjärter tillbaka.
// Hp räknade med kod: #160 14/15/4/7 · #162 11/12/7/10 · #163 16/3/10/11.

import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand, type ResolvedCall } from '../bidding'
import { mulberry32 } from './deal'
import { hcp } from './hand'
import { playCard, startPlay, type Contract, type PlayState } from './play'
import { botCardSmartReasoned } from './play-bot'

const SU: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }
const c = (code: string): Card => ({ suit: SU[code[0]], rank: (code[1] === 'T' ? '10' : code[1]) as Rank })
const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const H = (dealer: Seat, s: string): ResolvedCall[] => {
  let seat = dealer
  return s.split(' ').map((b) => { const k = { seat, bid: b } as ResolvedCall; seat = ORDER[(ORDER.indexOf(seat) + 1) % 4]; return k })
}
const mk = (id: string, dealer: Seat, vul: Deal['vulnerability'], N: string, E: string, S: string, W: string): Deal =>
  ({ id, board: 1, dealer, vulnerability: vul, hands: { N: parseHand(N), E: parseHand(E), S: parseHand(S), W: parseHand(W) } })
const spela = (deal: Deal, contract: Contract, kort: string): PlayState => {
  let st = startPlay(deal, contract)
  for (const k of kort.split(' ')) st = playCard(st, c(k))
  return st
}
const FRON = [1, 2, 3, 5, 8]
const hp40 = (d: Deal, hp: number[]) => {
  expect(ORDER.map((s) => hcp(d.hands[s]))).toEqual(hp)
  expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}

describe('#160 — trumfhonnörer bakom bordets knekt dras inte', () => {
  const D = mk('160', 'S', 'all', 'S:T84 H:AKQT D:K984 C:Q5', 'S:AKQJ H:62 D:A73 C:J872', 'S:632 H:95 D:J62 C:KT943', 'S:975 H:J8743 D:QT5 C:A6')
  const K: Contract = { declarer: 'E', strain: 'hearts', level: 2 }
  const calls = H('S', 'P P 1D 1NT P 2D P 2H P P P')
  it('hp med kod', () => hp40(D, [14, 15, 4, 7]))
  it('stick 4: Nord (♥AKT kvar, bordet ♥J874) spelar inte trumf', () => {
    const st = spela(D, K, 'D2 DT DK DA C7 C9 CA C5 H3 HQ H2 H5')
    expect(st.toAct).toBe('N')
    for (const seed of FRON) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(v.card.suit, `frö ${seed}: ${v.reason}`).not.toBe('hearts')
    }
  })
})

describe('#162 — aldrig en färg till dubbelrenons, även sent i given', () => {
  const D = mk('162', 'N', 'ew', 'S:54 H:AK53 D:J87 C:KT96', 'S:K2 H:Q6 D:964 C:AQJ832', 'S:QJT73 H:J9842 D:K5 C:4', 'S:A986 H:T7 D:AQT32 C:75')
  const K: Contract = { declarer: 'E', strain: 'clubs', level: 3 }
  const calls = H('N', 'P 1C 2C X 2H 3C P P P')
  it('hp med kod', () => hp40(D, [11, 12, 7, 10]))
  it('stick 6: Nord spelar inte en tredje hjärter (bordet renons, spelföraren räknad renons)', () => {
    const st = spela(D, K, 'SQ S6 S5 SK CA C4 C5 C6 CQ S7 C7 CK HA H6 H4 H7 HK HQ H2 HT')
    expect(st.toAct).toBe('N')
    // Bot-hjärnan räknar tungt här: två frön och generös tidsgräns (deploygrinden).
    for (const seed of FRON.slice(0, 2)) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(v.card.suit, `frö ${seed}: ${v.reason}`).not.toBe('hearts')
    }
  }, 240_000)
})

describe('#163 — partnerns bjudna och spelade långfärg i sang spelas tillbaka', () => {
  const D = mk('163', 'N', 'ns', 'S:A654 H:QT4 D:AQ7 C:A96', 'S:T82 H:J3 D:J843 C:JT42', 'S:J73 H:AK862 D:62 C:Q83', 'S:KQ9 H:975 D:KT95 C:K75')
  const K: Contract = { declarer: 'W', strain: 'NT', level: 2 }
  const calls = H('N', '1NT P 2D 2NT P P X P P P')
  it('hp med kod', () => hp40(D, [16, 3, 10, 11]))
  it('stick 4: Nord (♥T4 kvar) spelar ♥T tillbaka — inte ♦A', () => {
    const st = spela(D, K, 'D7 D3 D6 D9 C5 C9 CT CQ H2 H5 HQ H3')
    expect(st.toAct).toBe('N')
    for (const seed of FRON) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(`${v.card.suit} ${v.card.rank}`, `frö ${seed}: ${v.reason}`).toBe('hearts 10')
    }
  })
  it('sent i given (sex kort kvar) spelas hjärtern också tillbaka', () => {
    const st = spela(D, K, 'D7 D3 D6 D9 C5 C9 CT CQ H2 H5 HQ H3 DA D4 D2 D5 DQ D8 C3 DK C7 CA C2 C8 SA S2 S7 S9')
    expect(st.toAct).toBe('N')
    for (const seed of FRON) {
      const v = botCardSmartReasoned(st, 'N', calls, { rng: mulberry32(seed * 7919) })
      expect(v.card.suit, `frö ${seed}: ${v.reason}`).toBe('hearts')
    }
  })
})
