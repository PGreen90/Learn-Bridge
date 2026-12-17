// Avsändaren i rapporten (ägarkrav 2026-12-11, byggt 2026-12-17): en inloggad
// användares spelnamn skrivs överst i ärendet — läst av SERVERN ur sessionen,
// aldrig ur något klienten påstår. Utan inloggning, eller med en ogiltig
// session, går rapporten fram ändå och märks "ej inloggad".

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import handler from './rapport'

const BAS = 'https://exempel.supabase.co'
const RAPPORT = { typ: 'felrapport', titel: 'Felrapport: Annat (bricka 1, utpassad)', text: 'Budet kändes fel.' }

function fakeReq(body: unknown, token?: string): IncomingMessage {
  const req = Readable.from([Buffer.from(JSON.stringify(body))]) as unknown as { method: string; url: string; headers: Record<string, string> }
  req.method = 'POST'
  req.url = '/api/rapport'
  req.headers = { 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.7', ...(token ? { authorization: `Bearer ${token}` } : {}) }
  return req as unknown as IncomingMessage
}

function fakeRes(): { res: ServerResponse; svar: () => { status: number; body: { ok: boolean } } } {
  let status = 0
  let data = ''
  const res = {
    set statusCode(s: number) { status = s },
    get statusCode() { return status },
    setHeader() {},
    end(d: string) { data = d },
  } as unknown as ServerResponse
  return { res, svar: () => ({ status, body: JSON.parse(data) }) }
}

/** Fejkad omvärld: Supabase (session, profil, kvot) och GitHub. Returnerar det GitHub fick. */
function omvarld(opts: { sessionOk: boolean; namn?: string; profilFel?: boolean }) {
  const github: Array<{ title: string; body: string; labels: string[] }> = []
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const svar = (status: number, data: unknown) => ({ ok: status >= 200 && status < 300, status, json: async () => data, text: async () => JSON.stringify(data) })
    if (url.startsWith(`${BAS}/auth/v1/user`)) return opts.sessionOk ? svar(200, { id: 'u-1' }) : svar(401, {})
    if (url.includes('/rest/v1/profiles')) return opts.profilFel ? svar(400, {}) : svar(200, opts.namn ? [{ display_name: opts.namn }] : [])
    if (url.includes('/rpc/kvot_okning')) return svar(200, true)
    if (url.startsWith('https://api.github.com/')) {
      github.push(JSON.parse(init!.body as string))
      return svar(201, {})
    }
    throw new Error(`oväntat anrop: ${url}`)
  })
  vi.stubGlobal('fetch', fn as unknown as typeof fetch)
  return github
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', BAS)
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'tjanst')
  vi.stubEnv('DAILY_SEED_SECRET', 'salt')
  vi.stubEnv('GITHUB_RAPPORT_TOKEN', 'gh')
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('rapporten bär avsändarens spelnamn', () => {
  test('inloggad: spelnamnet står överst i ärendet, före användarens text', async () => {
    const github = omvarld({ sessionOk: true, namn: 'Anna' })
    const { res, svar } = fakeRes()
    await handler(fakeReq(RAPPORT, 'giltig'), res)
    expect(svar()).toMatchObject({ status: 200, body: { ok: true } })
    expect(github).toHaveLength(1)
    expect(github[0].body.startsWith('**Avsändare:** Anna\n\n')).toBe(true)
    expect(github[0].body).toContain('Budet kändes fel.')
    expect(github[0].labels).toEqual(['felrapport'])
  })

  test('utan inloggning: rapporten går fram och märks "ej inloggad"', async () => {
    const github = omvarld({ sessionOk: false })
    const { res, svar } = fakeRes()
    await handler(fakeReq(RAPPORT), res)
    expect(svar().status).toBe(200)
    expect(github[0].body.startsWith('**Avsändare:** ej inloggad\n\n')).toBe(true)
  })

  test('ogiltig session eller trasigt profiluppslag stoppar aldrig rapporten', async () => {
    for (const o of [{ sessionOk: false }, { sessionOk: true, profilFel: true }, { sessionOk: true }]) {
      const github = omvarld(o)
      const { res, svar } = fakeRes()
      await handler(fakeReq(RAPPORT, 'token'), res)
      expect(svar().status).toBe(200)
      expect(github[0].body.startsWith('**Avsändare:** ej inloggad\n\n')).toBe(true)
    }
  })

  test('ett namn som klienten själv skriver i kroppen används aldrig', async () => {
    const github = omvarld({ sessionOk: false })
    const { res } = fakeRes()
    await handler(fakeReq({ ...RAPPORT, avsandare: 'Ägaren', namn: 'Ägaren' }), res)
    expect(github[0].body).not.toContain('Ägaren')
  })
})
