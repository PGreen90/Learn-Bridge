// @vitest-environment jsdom
// Språkkärnan (språkplanen etapp 1): val, flagga, katalogerna, Intl-hjälparna.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import {
  _sattSprakForTest,
  aktivtSprak,
  detekteraSprak,
  formatTal,
  lasSprakFlagga,
  plural,
  SPRAK,
  SPRAKVAL_PUBLIKT,
  startaSprak,
  t,
  valjSprak,
  visaSprakval,
} from './sprak'
import { useT } from './hooks'
import { sv } from './sv'
import { en } from './en'
import { medReserv, pseudo, pseudoText } from './katalog'

/** Alla textvärden i en katalog (funktioner anropas med tomma parametrar). */
function allaTexter(v: unknown, vag = ''): { vag: string; text: string }[] {
  if (typeof v === 'string') return [{ vag, text: v }]
  if (typeof v === 'function') return [{ vag, text: String((v as (p: unknown) => string)({})) }]
  return Object.entries(v as Record<string, unknown>).flatMap(([k, x]) => allaTexter(x, vag ? `${vag}.${k}` : k))
}

/** Katalogens form: varje nyckelväg och om värdet är text eller funktion. */
function form(v: unknown, vag = ''): string[] {
  if (typeof v === 'string') return [`${vag}:text`]
  if (typeof v === 'function') return [`${vag}:fn`]
  return Object.entries(v as Record<string, unknown>).flatMap(([k, x]) => form(x, vag ? `${vag}.${k}` : k))
}

beforeEach(() => {
  localStorage.clear()
  _sattSprakForTest('sv')
})
afterEach(() => _sattSprakForTest('sv'))

describe('katalogerna', () => {
  it('engelskan har exakt samma form som svenskan (tsc kräver det — detta är andra låset)', () => {
    expect(form(en)).toEqual(form(sv))
  })

  it('ingen engelsk text innehåller å, ä eller ö', () => {
    // Undantag: rubriken som medvetet bär båda språken ("Language · Språk").
    const svenska = allaTexter(en).filter((x) => /[åäöÅÄÖ]/.test(x.text) && x.vag !== 'settings.languageHeading')
    expect(svenska).toEqual([])
  })

  it('ingen text är tom', () => {
    expect([...allaTexter(sv), ...allaTexter(en)].filter((x) => x.text.trim() === '')).toEqual([])
  })

  it('språklistan: svenska och engelska, var och en med sitt eget namn', () => {
    expect(SPRAK.map((s) => `${s.kod}=${s.namn}`)).toEqual(['sv=Svenska', 'en=English'])
  })
})

describe('språkvalet', () => {
  it('webbläsarens språk: svenska → svenska, allt annat → engelska', () => {
    expect(detekteraSprak(['sv-SE', 'en'])).toBe('sv')
    expect(detekteraSprak(['en-GB', 'sv'])).toBe('sv')
    expect(detekteraSprak(['de-DE'])).toBe('en')
    expect(detekteraSprak([])).toBe('en')
  })

  it('flaggan läses både före hashen och i hashens frågedel', () => {
    expect(lasSprakFlagga('?lang=en', '#/', false)).toBe('en')
    expect(lasSprakFlagga('', '#/motspel?lang=en', false)).toBe('en')
    expect(lasSprakFlagga('', '#/', false)).toBeNull()
    expect(lasSprakFlagga('?lang=fr', '', false)).toBeNull()
  })

  it('pseudospråket släpps bara igenom i utvecklingsläget', () => {
    expect(lasSprakFlagga('?lang=pseudo', '', false)).toBeNull()
    expect(lasSprakFlagga('?lang=pseudo', '', true)).toBe('pseudo')
  })

  it('engelskan är dold tills etapp 7 (brytaren av)', () => {
    expect(SPRAKVAL_PUBLIKT).toBe(false)
  })

  it('utan flagga och utan sparat val blir det svenska — oavsett webbläsare', () => {
    startaSprak()
    expect(aktivtSprak()).toBe('sv')
    expect(visaSprakval()).toBe(false)
    expect(document.documentElement.lang).toBe('sv')
  })

  it('beta-flaggan ?lang=en: engelska, sparat, och språkväljaren syns', () => {
    history.replaceState(null, '', '/?lang=en#/')
    try {
      startaSprak()
    } finally {
      history.replaceState(null, '', '/')
    }
    expect(aktivtSprak()).toBe('en')
    expect(document.documentElement.lang).toBe('en')
    expect(visaSprakval()).toBe(true)
    // Nästa besök utan flagga minns valet.
    _sattSprakForTest('sv')
    startaSprak()
    expect(aktivtSprak()).toBe('en')
  })

  it('valet överlever "Nollställ framsteg" (egen nyckel utanför learnbridge:-prefixet)', () => {
    valjSprak('en')
    expect(Object.keys(localStorage).filter((k) => k.startsWith('learnbridge:'))).toEqual([])
  })

  it('t() följer det aktiva språket', () => {
    expect(t().nav.settings).toBe('Inställningar')
    valjSprak('en')
    expect(t().nav.settings).toBe('Settings')
  })

  it('useT() ritar om komponenten direkt vid byte', () => {
    function Rubrik() {
      return <h1>{useT().settings.title}</h1>
    }
    render(<Rubrik />)
    expect(screen.getByRole('heading').textContent).toBe('Inställningar')
    act(() => valjSprak('en'))
    expect(screen.getByRole('heading').textContent).toBe('Settings')
  })
})

describe('tal och plural', () => {
  it('tal formateras efter språket', () => {
    expect(formatTal(12345).replace(/\s/g, ' ')).toBe('12 345')
    valjSprak('en')
    expect(formatTal(12345)).toBe('12,345')
  })

  it('pluralformen väljs av språkets regler', () => {
    valjSprak('en')
    expect(plural(1, { one: '1 trick', other: 'many tricks' })).toBe('1 trick')
    expect(plural(2, { one: '1 trick', other: 'many tricks' })).toBe('many tricks')
  })
})

describe('redo för fler språk', () => {
  it('ett ofullständigt språk fylls ut med engelska', () => {
    const tyska = medReserv({ nav: { settings: 'Einstellungen' } }, en)
    expect(tyska.nav.settings).toBe('Einstellungen')
    expect(tyska.nav.home).toBe('Home')
    expect(form(tyska)).toEqual(form(sv))
  })

  it('pseudospråket: accenter + ~40 % längre, inom hakparenteser', () => {
    expect(pseudoText('Spela')).toBe('[Špélá ~~]')
    const p = pseudo(sv)
    expect(p.nav.settings.startsWith('[')).toBe(true)
    expect(form(p)).toEqual(form(sv))
  })
})
