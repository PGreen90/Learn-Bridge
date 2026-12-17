// skickaRapport: rätt begäran till /api/rapport, och felkoder blir begripliga
// svenska meddelanden som dialogen kan visa rakt av.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { skickaRapport, type Rapport } from './rapport'

// Sessionen: null = utloggad (standard), annars en inloggad användares token.
const session = vi.hoisted(() => ({ token: null as string | null, kastar: false }))
vi.mock('./auth', () => ({
  getCurrentSession: async () => {
    if (session.kastar) throw new Error('ingen backend')
    return session.token ? { access_token: session.token } : null
  },
}))

const rapport: Rapport = { typ: 'felrapport', titel: 'Felrapport: Annat (bricka 1, utpassad)', text: 'Hej' }

afterEach(() => {
  vi.unstubAllGlobals()
  session.token = null
  session.kastar = false
})

function mockFetch(status: number) {
  const fn = vi.fn(async () => ({ ok: status >= 200 && status < 300, status }))
  vi.stubGlobal('fetch', fn as unknown as typeof fetch)
  return fn
}

describe('skickaRapport', () => {
  it('inloggad: sessionens token följer med, så servern kan skriva spelnamnet i rapporten', async () => {
    session.token = 'tok-1'
    const fn = mockFetch(200)
    await skickaRapport(rapport)
    const [, init] = fn.mock.calls[0] as unknown as [string, RequestInit]
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok-1')
    expect(JSON.parse(init.body as string)).toEqual(rapport) // namnet skickas aldrig i kroppen
  })

  it('går sessionen inte att läsa skickas rapporten ändå, utan token', async () => {
    session.kastar = true
    const fn = mockFetch(200)
    await skickaRapport(rapport)
    const [, init] = fn.mock.calls[0] as unknown as [string, RequestInit]
    expect(JSON.stringify(init.headers)).not.toMatch(/authorization/i)
  })

  it('POST:ar hela rapporten som JSON till /api/rapport — utan nyckel eller inloggning', async () => {
    const fn = mockFetch(200)
    await skickaRapport(rapport)
    const [url, init] = fn.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/rapport')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body as string)).toEqual(rapport)
    expect(JSON.stringify(init.headers)).not.toMatch(/authorization/i)
  })

  it('429 → be användaren vänta', async () => {
    mockFetch(429)
    await expect(skickaRapport(rapport)).rejects.toThrow(/vänta några minuter/)
  })

  it('annat serverfel → felkoden syns', async () => {
    mockFetch(502)
    await expect(skickaRapport(rapport)).rejects.toThrow(/felkod 502/)
  })

  it('nätverksfel (fetch kastar) → meddelande om internetanslutning', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down')
      }),
    )
    await expect(skickaRapport(rapport)).rejects.toThrow(/internetanslutning/)
  })
})
