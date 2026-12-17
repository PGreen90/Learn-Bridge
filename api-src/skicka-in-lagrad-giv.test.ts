// Facit för "den LAGRADE given gäller" i de dagliga tävlingarna (2026-12-17).
//
// Förr räknade servern fram dagens MP-/IMP-giv ur det hemliga fröet vid varje
// inskick. Då gick det inte att lägga upp HANDPLOCKADE givar som dagens tävling:
// klienten visade den lagrade given, servern validerade mot frögiven och
// avvisade allt. Nu läser servern sin egen rad ur daily_deals för ALLA former
// (samma väg som stjärntävlingen haft sedan 2026-11-11). En vanlig dag är den
// lagrade given identisk med frögiven (sakerstall-tavling.test.ts låser att
// raderna ÄR frögivarna), så inget ändras där.

import { describe, test, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest'
import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { dealFromSeed } from '../src/lib/engine/deal'
import { spelaBotGivMedGiv } from '../src/lib/engine/botspelare'
import type { Deal } from '../src/types/bridge'
import handler from './skicka-in'

const BAS = 'https://exempel.supabase.co'
const HEMLIS = 'test-hemlighet'
const BRICKA = 5

/** En handplockad giv: INTE den som fröet ger för dagen, och med giv + zon som
 *  inte följer bricknumrets standardschema (bricka 5 = Nord, N/S i zon). */
const HANDPLOCKAD: Deal = { ...dealFromSeed(987654321, BRICKA), dealer: 'W', vulnerability: 'all' }
/** En annan giv på samma bricka. */
const ANNAN: Deal = dealFromSeed(123456789, BRICKA)
/** Botspelet är dyrt (sekunder per giv) — EN giv spelas, en gång, och
 *  återanvänds i alla fall nedan. */
let SPELAD: NonNullable<ReturnType<typeof spelaBotGivMedGiv>>
beforeAll(() => {
  SPELAD = spelaBotGivMedGiv(HANDPLOCKAD, 4242)!
}, 300_000)

const rad = (d: Deal) => ({ board: d.board, dealer: d.dealer, vulnerability: d.vulnerability, hands: d.hands })

function fakeReq(body: unknown): IncomingMessage {
  const req = Readable.from([JSON.stringify(body)]) as unknown as { method: string; url: string; headers: Record<string, string> }
  req.method = 'POST'
  req.url = '/api/skicka-in'
  req.headers = { authorization: 'Bearer token-a' }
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
  return { res, svar: () => ({ status, body: JSON.parse(data) as { ok: boolean; status?: string } }) }
}

/** Fejkad Supabase. `givRad` = det daily_deals lämnar ut för brickan — skickat
 *  genom JSON, precis som över nätet. */
function mockaFetch(givRad: unknown[]) {
  const anrop: string[] = []
  const skrivet: Array<{ status: string; ns_score: number | null }> = []
  const fn = vi.fn(async (url: string, init?: { method?: string; body?: string }) => {
    anrop.push(url)
    const svar = (json: unknown, ok = true, status = 200) => ({ ok, status, json: async () => json, text: async () => '' })
    if (url.includes('/auth/v1/user')) return svar({ id: 'user-a' })
    if (url.includes('/rpc/kvot_okning')) return svar(true)
    if (url.includes('daily_sets?')) return svar([{ id: 'set-1' }])
    if (url.includes('daily_deals?')) return svar(JSON.parse(JSON.stringify(givRad)))
    if (url.includes('daily_results') && init?.method === 'POST') {
      skrivet.push(...(JSON.parse(init.body ?? '[]') as Array<{ status: string; ns_score: number | null }>))
      return svar(null, true, 201)
    }
    return svar([])
  })
  return { fn, anrop, skrivet }
}

async function skicka(form: 'mp' | 'imp', givRad: unknown[]) {
  const m = mockaFetch(givRad)
  vi.stubGlobal('fetch', m.fn)
  const { res, svar } = fakeRes()
  await handler(fakeReq({ ...SPELAD, form }), res)
  return { m, svar: svar() }
}

beforeEach(() => {
  vi.stubEnv('SUPABASE_URL', BAS)
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-nyckel')
  vi.stubEnv('DAILY_SEED_SECRET', HEMLIS)
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('skicka-in — den lagrade given gäller i de dagliga tävlingarna', () => {
  for (const form of ['mp', 'imp'] as const) {
    test(`${form}: en HANDPLOCKAD giv i daily_deals godkänns (giv + zon ur raden)`, async () => {
      const { m, svar } = await skicka(form, [rad(HANDPLOCKAD)])
      expect(svar.status).toBe(200)
      expect(m.anrop.some((u) => u.includes(`daily_deals?set_id=eq.set-1&board=eq.${BRICKA}`))).toBe(true)
      expect(m.skrivet[0]).toMatchObject({ status: 'godkand' })
    })

    test(`${form}: ligger en ANNAN giv lagrad avvisas inskicket`, async () => {
      const { m } = await skicka(form, [rad(ANNAN)])
      expect(m.skrivet[0]).toMatchObject({ status: 'avvisad', ns_score: null })
    })

    test(`${form}: saknas raden helt faller servern tillbaka på fröet (inget 400)`, async () => {
      // Frögiven är en annan än den spelade → avvisad, men inskicket tas emot
      // och bedöms precis som före 2026-12-17.
      const { m, svar } = await skicka(form, [])
      expect(svar.status).toBe(200)
      expect(m.skrivet[0]).toMatchObject({ status: 'avvisad', ns_score: null })
    })
  }
})
