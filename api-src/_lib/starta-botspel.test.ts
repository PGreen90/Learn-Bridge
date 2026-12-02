// FACIT FÖRE FIX — natten till 2026-12-02 spelade bottarna inte tävlingen.
// Orsak: GitHubs schemaläggare försenade botspelets cron allt mer (4–6 h i
// november, 12–17 h den 1 december) och natten till 2026-12-02 kom ingen av de
// två schemalagda körningarna alls före eftermiddagen. Lagningen: Vercel-cronen
// (som skapar givarna) STARTAR botspelet direkt via GitHubs workflow_dispatch —
// en sådan start köas inte bakom schemaläggaren. Kraven nedan: rätt anrop, och
// att ett fel här ALDRIG kastar (givarna är kärnjobbet, botstarten en bonus).
import { afterEach, describe, expect, test, vi } from 'vitest'
import { BOTSPEL_ARBETSFLODE, startaBotspel } from './starta-botspel'

afterEach(() => vi.unstubAllGlobals())

describe('startaBotspel (Vercel-cronen väcker nattbottarna)', () => {
  test('anropar workflow_dispatch för botspelets arbetsflöde på main', async () => {
    const anrop: Array<{ url: string; init?: RequestInit }> = []
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init?: RequestInit) => {
        anrop.push({ url, init })
        return new Response(null, { status: 204 })
      }),
    )
    const utfall = await startaBotspel('nyckel', 'PGreen90/Learn-Bridge')
    expect(utfall).toEqual({ startad: true })
    expect(anrop).toHaveLength(1)
    expect(anrop[0].url).toBe(
      `https://api.github.com/repos/PGreen90/Learn-Bridge/actions/workflows/${BOTSPEL_ARBETSFLODE}/dispatches`,
    )
    expect(anrop[0].init?.method).toBe('POST')
    const headers = anrop[0].init?.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer nyckel')
    expect(JSON.parse(String(anrop[0].init?.body))).toEqual({ ref: 'main' })
  })

  test('arbetsflödesfilen finns på riktigt (namnbyte får inte tysta väckningen)', async () => {
    const { existsSync } = await import('node:fs')
    expect(existsSync(`.github/workflows/${BOTSPEL_ARBETSFLODE}`)).toBe(true)
  })

  test('saknad nyckel → startas inte, inget anrop, inget kast', async () => {
    const fn = vi.fn()
    vi.stubGlobal('fetch', fn)
    expect(await startaBotspel(undefined, 'PGreen90/Learn-Bridge')).toEqual({
      startad: false,
      fel: 'GITHUB_BOTSPEL_TOKEN ej konfigurerad',
    })
    expect(await startaBotspel('', 'PGreen90/Learn-Bridge')).toMatchObject({ startad: false })
    expect(fn).not.toHaveBeenCalled()
  })

  test('GitHub svarar 403 (nyckeln saknar behörighet) → fel i svaret, inget kast', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('Resource not accessible', { status: 403 })))
    const utfall = await startaBotspel('nyckel', 'PGreen90/Learn-Bridge')
    expect(utfall.startad).toBe(false)
    expect(utfall.startad ? '' : utfall.fel).toContain('403')
  })

  test('nätfel → fel i svaret, inget kast', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('ECONNRESET')
      }),
    )
    const utfall = await startaBotspel('nyckel', 'PGreen90/Learn-Bridge')
    expect(utfall).toEqual({ startad: false, fel: 'ECONNRESET' })
  })

  test('ogiltigt repo-namn → anropar inte', async () => {
    const fn = vi.fn()
    vi.stubGlobal('fetch', fn)
    expect((await startaBotspel('nyckel', '../annat')).startad).toBe(false)
    expect(fn).not.toHaveBeenCalled()
  })
})
