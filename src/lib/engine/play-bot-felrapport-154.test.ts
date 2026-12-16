// FACIT FÖRE FIX — felrapport #154 (2026-12-14, Dagens IMP nr 135, giv 4,
// 4♠ av Nord, avsändare okänd). Inskickad text, ordagrant: "Att fi kastar HJ
// med 4 ko är fel , när kl finns att saka"
//
// Väst ♠T ♥QT94 ♦K985 ♣KJ74 sitter bakom bordets (Syd) ♥A732. Efter stick 7
// (♥2–♥9–♥J–♥5) har bordet ♥A73 kvar och Väst ♥QT4 + ♣K7. På Nords trumfdrag
// sakade Väst ♥4 i stick 9 — då faller ♥Q under ♥K och ♥A och bordets ♥7 blir
// det tolfte sticket. Med hjärtern behållen (lika många som bordet) får
// försvaret ett hjärterstick.
//
// Hålet: honnörsvakten såg "skyddsvärd honnör" i BÅDA färgerna (♥Q och ♣K),
// gav upp och lät lägsta kortet gå — ♥4. Den vägde inte in det som syns: bordet
// har tre hjärter kvar och bara två små klöver.
// Hp räknade med kod: N 15 · E 10 · S 6 · W 9 = 40.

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
const RAPPORT: Deal = { id: 'felrapport-154', board: 4, dealer: 'W', vulnerability: 'all', hands: {
  N: parseHand('S:KJ753 H:KJ6 D:AQJ3 C:3'), E: parseHand('S:A96 H:85 D:T764 C:AQT2'),
  S: parseHand('S:Q842 H:A732 D:2 C:9865'), W: parseHand('S:T H:QT94 D:K985 C:KJ74') } }
const contract: Contract = { declarer: 'N', strain: 'spades', level: 4 }
const calls = H('W', 'P 1S P 3C P 4S P P P')
const spela = (kort: string): PlayState => { let st = startPlay(RAPPORT, contract); for (const k of kort.split(' ')) st = playCard(st, c(k)); return st }
const FRON = [1, 2, 3, 5, 8]
// Stick 1–8 som i rapporten, sedan ♠7 från Nord och ♣2 från Öst i stick 9.
const TILL_STICK_9 = 'D6 D2 DK DA S3 S6 SQ ST S2 D5 SK SA D4 C5 D8 DQ SJ S9 S4 D9 D3 D7 S8 C4 H2 H9 HJ H5 DJ DT C6 CJ S7 C2 C8'

describe('Felrapport #154 — försvararen behåller lika många kort som bordet i bordets långfärg', () => {
  it('hp räknade med kod, summa 40', () => {
    const hp = ORDER.map((s) => hcp(RAPPORT.hands[s]))
    expect(hp).toEqual([15, 10, 6, 9])
    expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
    for (const s of ORDER) expect(RAPPORT.hands[s]).toHaveLength(13)
  })

  it('stick 9: Väst (♥QT4 ♣K7) mot bordets ♥A73 sakar en klöver, aldrig hjärter', () => {
    const st = spela(TILL_STICK_9)
    expect(st.toAct).toBe('W')
    for (const seed of FRON) {
      const val = botCardSmartReasoned(st, 'W', calls, { rng: mulberry32(seed * 7919) })
      expect(val.card.suit, `frö ${seed}: ${val.reason}`).toBe('clubs')
    }
  })

  it('stick 10: med ♥QT4 ♣K kvar går klövern — hjärtern hålls lika lång som bordets', () => {
    const st = spela(TILL_STICK_9 + ' C7 S5 H8 C9')
    expect(st.toAct).toBe('W')
    for (const seed of FRON) {
      const val = botCardSmartReasoned(st, 'W', calls, { rng: mulberry32(seed * 7919) })
      expect(val.card.suit, `frö ${seed}: ${val.reason}`).toBe('clubs')
    }
  })
})
