// Spelträningen (NU 2026-12-04): temat "Attityd på partnerns utspel". Facit är
// botens eget kort; bedömningen har tre utfall (ägarbeslut 12-04 "rätt färg
// räcker halvvägs", för attityd: "rätt budskap, se kortvalet").
import { describe, expect, it } from 'vitest'
import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import { parseHand } from '../bidding'
import { mulberry32 } from './deal'
import { hcp } from './hand'
import { playCard, startPlay, type Contract } from './play'
import { botCardSmartReasoned } from './play-bot'
import { attitydUppgift, bedomAttityd, speltraningsgiv } from './speltraning'

const SU: Record<string, Suit> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }
const c = (k: string): Card => ({ suit: SU[k[0]], rank: (k[1] === 'T' ? '10' : k.slice(1)) as Rank })

function dealOf(hands: Record<Seat, string>): Deal {
  return {
    id: 't', dealer: 'W', vulnerability: 'none', board: 1,
    hands: { N: parseHand(hands.N), E: parseHand(hands.E), S: parseHand(hands.S), W: parseHand(hands.W) },
  }
}

type Givhander = Record<Seat, string>
const VAST = 'S:AKT9863 H:8 D:A74 C:A5'
/** Syd har ♥A + fem hjärter → uppmuntrar. */
const MED_ESS: Givhander = { N: 'S:52 H:KQJ4 D:QJ52 C:J43', E: 'S:QJ4 H:763 D:K83 C:K962', S: 'S:7 H:AT952 D:T96 C:QT87', W: VAST }
/** Syd har fem små hjärter → avskräcker. */
const UTAN: Givhander = { N: 'S:52 H:KQJ4 D:QJ52 C:J43', E: 'S:QJ4 H:763 D:K83 C:K962', S: 'S:7 H:T9852 D:T96 C:QT87', W: 'S:AKT9863 H:A D:A74 C:A5' }
/** Som UTAN men Syd har ♥9-8-5-4-2 och Nord ♥K-D-kn-10. */
const LIKA: Givhander = { N: 'S:52 H:KQJT D:QJ52 C:J43', E: 'S:QJ4 H:763 D:K83 C:K962', S: 'S:7 H:98542 D:T96 C:QT87', W: 'S:AKT9863 H:A D:A74 C:A5' }
/** Syd har en enda hjärter → inget val. */
const SINGEL: Givhander = { N: 'S:52 H:KQJT954 D:QJ C:J4', E: 'S:QJ4 H:763 D:K83 C:K962', S: 'S:7 H:2 D:T9652 C:QT8753', W: 'S:AKT9863 H:A8 D:A74 C:A' }
/** Syd har ♥9-7-5 → avskräcker med ♥5; ♥7 ligger mitt emellan. */
const MELLAN: Givhander = { N: 'S:52 H:KQJ4 D:QJ52 C:J43', E: 'S:QJ4 H:863 D:K83 C:K962', S: 'S:7 H:975 D:T964 C:QT875', W: 'S:AKT9863 H:AT2 D:A7 C:A' }
const GIVAR = { MED_ESS, UTAN, LIKA, SINGEL, MELLAN }

/** 4♠ av Väst. Nord spelar ut ♥K, träkarlen (Öst) lägger ♥3, Syd följer. */
function lage(h: Givhander) {
  const deal = dealOf(h)
  const kontrakt: Contract = { declarer: 'W', strain: 'spades', level: 4 }
  let st = startPlay(deal, kontrakt)
  st = playCard(st, c('HK'))
  st = playCard(st, c('H3'))
  return { deal, st }
}

describe('lägena i testerna är riktiga givar', () => {
  it.each(Object.entries(GIVAR))('%s: 13 kort per hand, hela leken, 40 hp', (_namn, h) => {
    const deal = dealOf(h)
    const seats: Seat[] = ['N', 'E', 'S', 'W']
    for (const s of seats) expect(deal.hands[s], s).toHaveLength(13)
    const alla = new Set(seats.flatMap((s) => deal.hands[s].map((k) => `${k.suit}${k.rank}`)))
    expect(alla.size).toBe(52)
    expect(seats.reduce((sum, s) => sum + hcp(deal.hands[s]), 0)).toBe(40)
  })
})

describe('attitydUppgift — läget och facit', () => {
  it('facit är botens eget kort och en attitydmarkering', () => {
    const { st } = lage(MED_ESS)
    const u = attitydUppgift(st, [])!
    expect(u).not.toBeNull()
    const bot = botCardSmartReasoned(st, 'S', [])
    expect(u.facit.card).toEqual(bot.card)
    expect(u.facit.reason).toMatch(/^Markering \(§8\.1\): jag lägger/)
  })

  it('med ♥A ovanför partnerns kung uppmuntrar Syd (högt kort)', () => {
    const { st } = lage(MED_ESS)
    const u = attitydUppgift(st, [])!
    expect(u.uppmuntra).toBe(true)
    expect(u.ja.rank).not.toBe(u.nej.rank)
  })

  it('utan något i färgen avskräcker Syd (lågt kort)', () => {
    const { st } = lage(UTAN)
    const u = attitydUppgift(st, [])!
    expect(u.uppmuntra).toBe(false)
    expect(u.facit.card).toEqual(c('H2'))
  })

  it('inget läge när Syd inte har något val (en enda hacka)', () => {
    const { st } = lage(SINGEL)
    expect(attitydUppgift(st, [])).toBeNull()
  })
})

describe('bedomAttityd — tre utfall', () => {
  it('facitkortet är rätt', () => {
    const { st } = lage(UTAN)
    const u = attitydUppgift(st, [])!
    expect(bedomAttityd(u, u.facit.card).betyg).toBe('ratt')
  })

  it('motsatt budskap är fel', () => {
    const { st } = lage(UTAN)
    const u = attitydUppgift(st, [])!
    expect(bedomAttityd(u, c('H9')).betyg).toBe('fel')
  })

  it('ett annat lågt kort ger halvvägs (rätt budskap, se kortvalet)', () => {
    // Syd avskräcker med ♥2 ur 9-8-5-4-2; ♥4 är också lågt men inte lägst.
    const { st } = lage(LIKA)
    const u = attitydUppgift(st, [])!
    expect(u.facit.card).toEqual(c('H2'))
    expect(bedomAttityd(u, c('H4')).betyg).toBe('budskap')
    expect(bedomAttityd(u, c('H9')).betyg).toBe('fel')
  })

  it('ett högt kort med samma budskap ger halvvägs; ett lågt säger nej = fel', () => {
    // Syd uppmuntrar med ♥9 ur A-10-9-5-2. ♥10 säger också ja men är en gard;
    // ♥5 ligger närmare ♥2 än ♥9 och läses som avskräckning.
    const { st } = lage(MED_ESS)
    const u = attitydUppgift(st, [])!
    expect(u.facit.card).toEqual(c('H9'))
    expect(bedomAttityd(u, c('HT')).betyg).toBe('budskap')
    const lagt = bedomAttityd(u, c('H5'))
    expect(lagt.betyg).toBe('fel')
    expect(lagt.text).toMatch(/Ditt kort avskräcker/)
  })

  it('ett mellankort (lika långt till högt och lågt) är fel: otydligt för partnern', () => {
    const { st } = lage(MELLAN)
    const u = attitydUppgift(st, [])!
    expect(u.facit.card).toEqual(c('H5'))
    expect(u.ja).toEqual(c('H9'))
    const b = bedomAttityd(u, c('H7'))
    expect(b.betyg).toBe('fel')
    expect(b.text).toMatch(/mellankort/)
  })

  it('att ta sticket när boten markerar är fel', () => {
    const { st } = lage(MED_ESS)
    const u = attitydUppgift(st, [])!
    const b = bedomAttityd(u, c('HA'))
    expect(b.betyg).toBe('fel')
    expect(b.text).toMatch(/tog över partnerns stick/)
  })
})

describe('speltraningsgiv — motorn delar tills läget uppstår', () => {
  it('ger ett attitydläge med Väst som spelförare och Syd på tur', () => {
    const u = speltraningsgiv('attityd', mulberry32(7))!
    expect(u).not.toBeNull()
    expect(u.kontrakt.declarer).toBe('W')
    expect(u.state.toAct).toBe('S')
    expect(u.state.currentTrick.map((p) => p.seat)).toEqual(['N', 'E'])
    expect(u.facit.reason).toMatch(/^Markering \(§8\.1\): jag lägger/)
  }, 60000)

  it('okänt tema → null', () => {
    expect(speltraningsgiv('finns-inte', mulberry32(1))).toBeNull()
  })
})
