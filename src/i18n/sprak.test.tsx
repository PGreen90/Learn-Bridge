// @vitest-environment jsdom
// Språkkärnan (språkplanen etapp 1): val, flagga, katalogerna, Intl-hjälparna.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import {
  _sattSprakForTest,
  aktivtSprak,
  befintligEnhet,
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

  it('engelskan är publik sedan etapp 7 (brytaren på)', () => {
    expect(SPRAKVAL_PUBLIKT).toBe(true)
    expect(visaSprakval()).toBe(true)
  })

  describe('ny eller befintlig enhet (etapp 7)', () => {
    function medWebblasare(sprak: string[], f: () => void) {
      const spion = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(sprak)
      try {
        f()
      } finally {
        spion.mockRestore()
      }
    }

    it('ny enhet med engelsk webbläsare: engelska, och valet sparas', () => {
      medWebblasare(['en-US', 'en'], startaSprak)
      expect(aktivtSprak()).toBe('en')
      expect(document.documentElement.lang).toBe('en')
      expect(localStorage.getItem('rebidz:sprak')).toBe('en')
    })

    it('ny enhet med svensk webbläsare: svenska', () => {
      medWebblasare(['sv-SE', 'en'], startaSprak)
      expect(aktivtSprak()).toBe('sv')
    })

    it('enhet som använt rebidz förut behåller svenskan, också med engelsk webbläsare', () => {
      localStorage.setItem('learnbridge:sound', 'on')
      medWebblasare(['en-US'], startaSprak)
      expect(aktivtSprak()).toBe('sv')
      expect(localStorage.getItem('rebidz:sprak')).toBe('sv')
    })

    it('det sparade valet gäller nästa besök (inte "befintlig enhet"-regeln)', () => {
      medWebblasare(['en-US'], startaSprak)
      localStorage.setItem('learnbridge:sound', 'on') // appen har använts under besöket
      _sattSprakForTest('sv')
      medWebblasare(['en-US'], startaSprak)
      expect(aktivtSprak()).toBe('en')
    })

    it('spåren: appens nycklar och inloggningen räknas, språknycklarna inte', () => {
      expect(befintligEnhet([])).toBe(false)
      expect(befintligEnhet(['rebidz:sprak', 'rebidz:sprak-beta', 'annat'])).toBe(false)
      expect(befintligEnhet(['learnbridge:playSpeed'])).toBe(true)
      expect(befintligEnhet(['rebidz:ny-version'])).toBe(true)
      expect(befintligEnhet(['sb-fpvuvlmnddgphprmyqmb-auth-token'])).toBe(true)
    })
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
