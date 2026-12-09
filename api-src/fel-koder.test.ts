// Facit för serverns felkoder (språkplanen §3.3, etapp 3): varje fel en
// användare kan se skickas med en KOD bredvid den gamla svenska texten `fel`,
// så klienten kan visa felet på användarens språk och äldre klienter fungerar.

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import handler from './bord'
import { felSvar, felSvarUrText, felText } from './_lib/fel-svar'
import { serverErrorsEn, serverErrorsSv } from '../src/i18n/omraden/serverErrors'

let tokenNr = 0
const nyToken = () => `felkod-token-${++tokenNr}`

function fakeReq(metod: string, url: string, { body, token }: { body?: unknown; token?: string } = {}): IncomingMessage {
  const req = Readable.from(body !== undefined ? [JSON.stringify(body)] : []) as unknown as {
    method: string
    url: string
    headers: Record<string, string>
  }
  req.method = metod
  req.url = url
  req.headers = token ? { authorization: `Bearer ${token}` } : {}
  return req as unknown as IncomingMessage
}

function fakeRes() {
  let status = 0
  let data = ''
  const res = {
    set statusCode(s: number) {
      status = s
    },
    get statusCode() {
      return status
    },
    setHeader() {},
    end(d: string) {
      data = d
    },
  } as unknown as ServerResponse
  return { res, svar: () => ({ status, body: JSON.parse(data) as { ok: boolean; fel?: string; kod?: string } }) }
}

function mockaFetch({ kvotOk = true } = {}) {
  return vi.fn(async (url: string) => {
    if (url.includes('/auth/v1/user')) {
      return { ok: true, status: 200, json: async () => ({ id: 'user-felkod' }), text: async (): Promise<string> => '' }
    }
    if (url.includes('/rpc/kvot_okning')) {
      return { ok: true, status: 200, json: async () => kvotOk, text: async (): Promise<string> => '' }
    }
    return { ok: true, status: 200, json: async () => [], text: async (): Promise<string> => '' }
  })
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', 'https://exempel.supabase.co')
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-nyckel')
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('bordroutern skickar felkoder', () => {
  test('utan inloggning → kod ej-inloggad + den gamla svenska texten', async () => {
    vi.stubGlobal('fetch', mockaFetch())
    const { res, svar } = fakeRes()
    await handler(fakeReq('GET', '/api/bord?h=lista'), res)
    expect(svar().status).toBe(401)
    expect(svar().body).toEqual({ ok: false, kod: 'ej-inloggad', fel: 'Inte inloggad' })
  })

  test('för många anrop → kod for-manga-anrop', async () => {
    vi.stubGlobal('fetch', mockaFetch({ kvotOk: false }))
    const { res, svar } = fakeRes()
    await handler(fakeReq('GET', '/api/bord?h=lista', { token: nyToken() }), res)
    expect(svar().status).toBe(429)
    expect(svar().body.kod).toBe('for-manga-anrop')
    expect(svar().body.fel).toBe(serverErrorsSv['for-manga-anrop'])
  })

  test('ogiltig spelform → kod ogiltig-spelform', async () => {
    vi.stubGlobal('fetch', mockaFetch())
    const { res, svar } = fakeRes()
    await handler(
      fakeReq('POST', '/api/bord?h=skapa', { token: nyToken(), body: { spelform: 'poker', givar: 8 } }),
      res,
    )
    expect(svar().status).toBe(400)
    expect(svar().body).toEqual({ ok: false, kod: 'ogiltig-spelform', fel: 'Ogiltig spelform' })
  })

  test('ogiltig bordskod → kod ogiltig-bordskod', async () => {
    vi.stubGlobal('fetch', mockaFetch())
    const { res, svar } = fakeRes()
    await handler(fakeReq('POST', '/api/bord?h=ga-med', { token: nyToken(), body: { kod: '!!' } }), res)
    expect(svar().status).toBe(400)
    expect(svar().body.kod).toBe('ogiltig-bordskod')
  })
})

describe('felSvar-hjälparen', () => {
  test('text och kod kommer ur samma tabell', () => {
    expect(felSvar('redan-vid-bord')).toEqual({
      ok: false,
      kod: 'redan-vid-bord',
      fel: 'Du sitter redan vid ett bord — lämna det först',
    })
  })

  test('dynamisk kod: parametrarna följer med i svaret', () => {
    expect(felSvar('fullt', { max: 20 })).toEqual({
      ok: false,
      kod: 'fullt',
      fel: 'Fullt just nu — max 20 bord samtidigt. Prova igen om en stund.',
      param: { max: 20 },
    })
  })

  test('text från en delad modul (bord-motor) får tillbaka sin kod; okänd text skickas utan kod', () => {
    expect(felSvarUrText(felText('inte-din-tur-bud'))).toEqual({
      ok: false,
      kod: 'inte-din-tur-bud',
      fel: 'Inte din tur att bjuda',
    })
    expect(felSvarUrText('Något helt annat')).toEqual({ ok: false, fel: 'Något helt annat' })
  })

  test('varje kod har en engelsk text utan å/ä/ö', () => {
    for (const kod of Object.keys(serverErrorsSv) as (keyof typeof serverErrorsSv)[]) {
      const v = serverErrorsEn[kod] as string | ((p: never) => string)
      const text: string = typeof v === 'function' ? v({ max: 3, status: 500 } as never) : v
      expect(text, kod).not.toMatch(/[åäöÅÄÖ]/)
      expect(text.trim(), kod).not.toBe('')
    }
  })
})
