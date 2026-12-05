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
import { attitydUppgift, bedomAttityd, bedomKort, speltraningsgiv, uppgiftIStallning } from './speltraning'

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
    expect(u.signal!.hogt).toBe(true)
    expect(u.signal!.ja.rank).not.toBe(u.signal!.nej.rank)
  })

  it('utan något i färgen avskräcker Syd (lågt kort)', () => {
    const { st } = lage(UTAN)
    const u = attitydUppgift(st, [])!
    expect(u.signal!.hogt).toBe(false)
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

  it('tian offras inte för en markering; ett lågt kort säger nej = fel', () => {
    // Syd uppmuntrar med ♥9 ur A-10-9-5-2. ♥10 säger också ja men kan bli ett
    // stick (fel); ♥5 ligger närmare ♥2 än ♥9 och läses som avskräckning.
    const { st } = lage(MED_ESS)
    const u = attitydUppgift(st, [])!
    expect(u.facit.card).toEqual(c('H9'))
    const tia = bedomAttityd(u, c('HT'))
    expect(tia.betyg).toBe('fel')
    expect(tia.text).toMatch(/kan bli ett stick/)
    expect(bedomAttityd(u, c('H5')).betyg).toBe('fel')
    const lagt = bedomAttityd(u, c('H5'))
    expect(lagt.betyg).toBe('fel')
    expect(lagt.text).toMatch(/Ditt kort avskräcker/)
  })

  it('ett mellankort (lika långt till högt och lågt) är fel: otydligt för partnern', () => {
    const { st } = lage(MELLAN)
    const u = attitydUppgift(st, [])!
    expect(u.facit.card).toEqual(c('H5'))
    expect(u.signal!.ja).toEqual(c('H9'))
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

// ── De andra temana (2026-12-05) ────────────────────────────────────────────

/** Ett läge där Väst (spelförare i sang) leder från en given ställning. */
function vastLeder(h: Givhander, kort: string[]) {
  const deal = dealOf(h)
  const kontrakt: Contract = { declarer: 'W', strain: 'NT', level: 3 }
  let st = { ...startPlay(deal, kontrakt), leader: 'W' as Seat, toAct: 'W' as Seat }
  for (const k of kort) st = playCard(st, c(k))
  return st
}

describe('räkning', () => {
  it('Syd med fyra klöver visar jämnt (högt kort); ett lägre kort visar udda = fel', () => {
    // Väst drar ♣A, Nord ♣3, Öst ♣2 — Syd har ♣D-10-8-7.
    const st = vastLeder(UTAN, ['CA', 'C3', 'C2'])
    const u = uppgiftIStallning('rakning', st, [])!
    expect(u).not.toBeNull()
    expect(u.facit.reason).toMatch(/räkning/)
    expect(u.signal!.hogt).toBe(true)
    expect(u.facit.card).toEqual(c('C8'))
    expect(bedomKort(u, c('C8')).betyg).toBe('ratt')
    const udda = bedomKort(u, c('C7'))
    expect(udda.betyg).toBe('fel')
    expect(udda.text).toMatch(/udda/)
    expect(bedomKort(u, c('CQ')).text).toMatch(/kan bli ett stick/)
  })

  it('ingen räkning när partnern leder (det är attityd)', () => {
    const { st } = lage(UTAN)
    expect(uppgiftIStallning('rakning', st, [])).toBeNull()
  })
})

describe('sak (Lavinthal)', () => {
  it('Syd sakar på andra spaderrundan: facit är en §8.2-sak, och en honnör är fel', () => {
    const st = vastLeder(UTAN, ['SA', 'S2', 'S4', 'S7', 'SK', 'S5', 'SJ'])
    expect(st.toAct).toBe('S')
    const u = uppgiftIStallning('sak', st, [])!
    expect(u).not.toBeNull()
    expect(u.facit.reason).toMatch(/§8\.2/)
    expect(bedomKort(u, u.facit.card).betyg).toBe('ratt')
    expect(bedomKort(u, c('CQ')).text).toMatch(/honnör eller tian/)
  })

  it('i sang pekar saket bara mellan de två färger som inte är sakfärgen eller den spelade', () => {
    const st = vastLeder(UTAN, ['SA', 'S2', 'S4', 'S7', 'SK', 'S5', 'SJ'])
    const u = uppgiftIStallning('sak', st, [])!
    // ♥8 (högt) ur hjärter: kvar är ♣ och ♦ → ber om ruter, den högre.
    expect(bedomKort(u, c('H8')).text).toMatch(/ber om ruter/)
    // ♥2 (lågt) → klöver eller ingenting. Det är också botens sak: den har ♣D
    // och ber om klöver, den lägre färgen.
    expect(u.facit.card).toEqual(c('H2'))
    expect(u.facit.reason).toMatch(/ber om klöver/)
    // ♥5 säger samma sak med ett annat kort → halvvägs; ♦9 (högt ur ruter)
    // ber om hjärter → fel.
    expect(bedomKort(u, c('H5')).betyg).toBe('budskap')
    expect(bedomKort(u, c('D9')).betyg).toBe('fel')
  })

  it('ingen sak när Syd kan följa färg', () => {
    const st = vastLeder(UTAN, ['CA', 'C3', 'C2'])
    expect(uppgiftIStallning('sak', st, [])).toBeNull()
  })
})

describe('utspel', () => {
  it('rätt kort = rätt, samma färg = halvvägs, annan färg = fel', () => {
    const deal = dealOf(UTAN)
    const st = startPlay(deal, { declarer: 'E', strain: 'NT', level: 3 })
    expect(st.toAct).toBe('S')
    const u = uppgiftIStallning('utspel', st, [])!
    const f = u.facit.card
    expect(bedomKort(u, f).betyg).toBe('ratt')
    const sammaFarg = st.hands.S.find((k) => k.suit === f.suit && k.rank !== f.rank)!
    expect(bedomKort(u, sammaFarg).betyg).toBe('budskap')
    const annan = st.hands.S.find((k) => k.suit !== f.suit)!
    expect(bedomKort(u, annan).betyg).toBe('fel')
  })
})

describe('generatorn för varje tema', () => {
  it.each([
    ['utspel', 11],
    ['rakning', 11],
    ['sak', 23],
    ['fortsatt', 37],
  ])('%s (frö %i): Syd på tur, facit är botens kort, läget stämmer', (tema, fro) => {
    const u = speltraningsgiv(tema, mulberry32(fro))!
    expect(u, tema).not.toBeNull()
    expect(u.tema).toBe(tema)
    expect(u.state.toAct).toBe('S')
    expect(['E', 'W']).toContain(u.kontrakt.declarer)
    expect(bedomKort(u, u.facit.card).betyg).toBe('ratt')
    if (tema === 'utspel') expect(u.state.currentTrick).toHaveLength(0)
    if (tema === 'rakning') expect(u.facit.reason).toMatch(/räkning/)
    if (tema === 'sak') expect(u.facit.reason).toMatch(/§8\.2/)
    if (tema === 'fortsatt') {
      expect(u.state.completedTricks).toHaveLength(1)
      expect(u.state.completedTricks[0].winner).toBe('S')
      expect(u.partnerKort).toBeDefined()
    }
  }, 60000)
})
