// ENGELSKA SVEPET (språkplanen etapp 4) — motorns spärrhake.
//
// Motorn budar ett fält givar med språket satt till engelska. För varje bud
// läses ytorna spelaren möter: förklaringen till budet (call.explanation),
// tolkningslagrets text för budet och den systemiska tolkningen (det
// motståndarnas bud visar), plus rubriken (regelnamnet).
//
//  · HÅRDA fel (alltid rött): "undefined", "NaN" eller en kvarglömd
//    {platshållare} i en engelsk text.
//  · SPÄRRHAKE: antalet texter som fortfarande innehåller å/ä/ö, och antalet
//    regelnamn som saknar engelsk rubrik, får bara sjunka. Taken står i
//    engelska-svep-tak.json. Blir det färre → sänk taket (så ingen kan fylla
//    på igen). Målet är 0/0 när etapp 4 är klar.
//
// Motorns logik rörs inte av språket: testet kontrollerar dessutom att
// buden blir EXAKT desamma på svenska och engelska.
import { afterAll, describe, expect, it } from 'vitest'
import { dealFromSeed, botAuction } from './revisor'
import { interpretCall } from './auction-interpret'
import { engelskaRegelnamn, regelnamnKonflikter } from './regelnamn'
import { _sattSprakForTest } from '../../i18n/sprak'
import tak from './engelska-svep-tak.json'

const N = 300
const SVENSKA = /[åäöÅÄÖ]/

type Fynd = { svenskaTexter: number; saknadeRubriker: number; hårda: string[]; exempel: string[] }

function svep(): Fynd {
  const fynd: Fynd = { svenskaTexter: 0, saknadeRubriker: 0, hårda: [], exempel: [] }
  const saknade = new Set<string>()
  const en = engelskaRegelnamn()
  for (let seed = 1; seed <= N; seed++) {
    const history = botAuction(dealFromSeed(seed))
    if (!history) continue
    history.forEach((call, i) => {
      if (call.rule && !(call.rule in en)) saknade.add(call.rule)
      // Den systemiska tolkningen (regel + förklaring bortskalade) är vad motståndarnas
      // bud visar i dolda-händer-spel (speglar systemicText() i AuctionGrid).
      const stripped = history.map((c, j) => (j === i ? { seat: c.seat, bid: c.bid } : c))
      const texter = [call.explanation ?? '', interpretCall(history, i).text, interpretCall(stripped, i).text]
      for (const text of texter) {
        if (/undefined|NaN|\{\w+\}/.test(text)) fynd.hårda.push(`frö ${seed}, bud ${i + 1}: ${text}`)
        if (SVENSKA.test(text)) {
          fynd.svenskaTexter++
          if (fynd.exempel.length < 5) fynd.exempel.push(`${call.rule ?? '–'}: ${text}`)
        }
      }
    })
  }
  fynd.saknadeRubriker = saknade.size
  return fynd
}

describe('engelska svepet: motorns texter på engelska', () => {
  afterAll(() => _sattSprakForTest('sv'))

  it('buden och regelnamnen är desamma på båda språken (språket rör aldrig logiken)', () => {
    for (let seed = 1; seed <= 60; seed++) {
      _sattSprakForTest('sv')
      const sv = botAuction(dealFromSeed(seed))?.map((c) => `${c.bid} ${c.rule ?? ''}`)
      _sattSprakForTest('en')
      const en = botAuction(dealFromSeed(seed))?.map((c) => `${c.bid} ${c.rule ?? ''}`)
      expect(en, `frö ${seed}`).toEqual(sv)
    }
  })

  _sattSprakForTest('en')
  const fynd = svep()
  _sattSprakForTest('sv')

  it('samma regelnamn har samma engelska rubrik i alla familjer', () => {
    expect(regelnamnKonflikter()).toEqual([])
  })

  it('inga trasiga texter (undefined, NaN, {platshållare})', () => {
    expect(fynd.hårda).toEqual([])
  })

  it('svenska texter i engelskt läge: högst taket, och taket följer med nedåt', () => {
    expect(fynd.svenskaTexter, `exempel:\n${fynd.exempel.join('\n')}`).toBeLessThanOrEqual(tak.svenskaTexter)
    expect(fynd.svenskaTexter, 'färre svenska texter än taket — sänk svenskaTexter i engelska-svep-tak.json').toBe(
      tak.svenskaTexter,
    )
  })

  it('regelnamn utan engelsk rubrik: högst taket, och taket följer med nedåt', () => {
    expect(fynd.saknadeRubriker).toBeLessThanOrEqual(tak.saknadeRubriker)
    expect(fynd.saknadeRubriker, 'färre saknade rubriker än taket — sänk saknadeRubriker i engelska-svep-tak.json').toBe(
      tak.saknadeRubriker,
    )
  })
})
