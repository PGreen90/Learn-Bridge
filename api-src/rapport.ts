// Nästa nivå etapp 1 (2026-11-11) — den ÖPPNA rapportmottagaren.
//
// Före detta gick felrapporten direkt från webbläsaren till GitHub, vilket i
// praktiken krävde ett eget GitHub-konto av alla utom ägaren. Nu skickar appen
// rapporten hit, och servern lägger ärendet i listan med en nyckel som bara
// finns i Vercels miljö. Ingen inloggning, ingen kod.
//
// Tre typer (rapport-logik.ts): felrapport · forslag · tycktill — var sin
// etikett, så /felrapporter-rutinen läser felen för sig och förslagen för sig.
//
// Skyddet, i ordning: POST krävs → storlekstak på kroppen → granskning
// (typ, rubrik, längd, lockfälla, @-omnämnanden) → anropskvot per avsändare
// (hashad adress, aldrig sparad i klartext) → dygnstak för alla tillsammans.
//
// Avsändaren (ägarkrav 2026-12-11): skickar klienten med en inloggad sessions
// token slår servern upp spelnamnet och skriver det överst i ärendet. Inloggning
// krävs fortfarande INTE — utan token, eller om uppslaget misslyckas, går
// rapporten fram märkt "ej inloggad".
//
// Miljövariabler (Vercel): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (kvoten),
// DAILY_SEED_SECRET (salt till adress-hashen), GITHUB_RAPPORT_TOKEN (nyckel med
// ENBART Issues: läs och skriv på ärende-repot). Valfri RAPPORT_REPO
// ("ägare/namn") pekar om ärendena till ett annat repo, t.ex. ett privat.

import type { IncomingMessage, ServerResponse } from 'node:http'
import { stockholmDateISO } from '../src/lib/engine/daily'
import { kvotOk } from './_lib/kvot'
import { lasJson } from './_lib/las-json'
import { ALLA_RAPPORTER, anonymNyckel, granskaRapport, kallarIp, medAvsandare } from './_lib/rapport-logik'
import { felSvar, felSvarUrText } from './_lib/fel-svar'

const STANDARD_REPO = 'PGreen90/Learn-Bridge'

/** Spelnamnet för sessionen i Authorization-huvudet, eller null. Felöppen:
 *  ett misslyckat uppslag får aldrig stoppa en rapport. */
async function spelnamn(base: string, key: string, authz: string | undefined): Promise<string | null> {
  const token = authz && authz.startsWith('Bearer ') ? authz.slice(7) : null
  if (!token) return null
  try {
    const userRes = await fetch(`${base}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } })
    if (!userRes.ok) return null
    const id = ((await userRes.json()) as { id?: string }).id
    if (!id || !/^[\w-]+$/.test(id)) return null
    const r = await fetch(`${base}/rest/v1/profiles?id=eq.${id}&select=display_name`, {
      headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: 'application/json' },
    })
    if (!r.ok) return null
    const rader = (await r.json()) as Array<{ display_name?: unknown }>
    const namn = rader[0]?.display_name
    return typeof namn === 'string' ? namn : null
  } catch {
    return null
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const json = (status: number, data: unknown) => {
    res.statusCode = status
    res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(data))
  }

  if (req.method !== 'POST') return json(405, { ok: false, fel: 'POST krävs' })

  const base = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const salt = process.env.DAILY_SEED_SECRET
  const githubNyckel = process.env.GITHUB_RAPPORT_TOKEN
  if (!base || !key || !salt || !githubNyckel) {
    return json(503, felSvar('rapport-avstangd'))
  }
  const repo = /^[\w.-]+\/[\w.-]+$/.test(process.env.RAPPORT_REPO ?? '')
    ? (process.env.RAPPORT_REPO as string)
    : STANDARD_REPO

  try {
    let body: unknown
    try {
      body = await lasJson(req, 100_000)
    } catch {
      return json(400, felSvar('ogiltig-rapport'))
    }

    const g = granskaRapport(body)
    if (!g.ok) return json(g.status, felSvarUrText(g.fel))
    if ('tyst' in g) return json(200, { ok: true })

    // Kvoten: per avsändare (tio minuter) och för alla tillsammans (ett dygn).
    const avsandare = anonymNyckel(salt, kallarIp(req.headers), stockholmDateISO())
    if (!(await kvotOk(base, key, avsandare, 'rapport'))) {
      return json(429, felSvar('for-manga-rapporter'))
    }
    if (!(await kvotOk(base, key, ALLA_RAPPORTER, 'rapport-alla'))) {
      return json(429, felSvar('rapportladan-full'))
    }

    const namn = await spelnamn(base, key, req.headers.authorization)

    const r = await fetch(`https://api.github.com/repos/${repo}/issues`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${githubNyckel}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'rebidz-rapport',
      },
      body: JSON.stringify({ title: g.titel, body: medAvsandare(g.text, namn), labels: [g.etikett] }),
    })
    if (r.status !== 201) {
      // Svaret från GitHub lämnas aldrig ut till klienten (kan nämna nyckeln
      // eller repot) — bara statuskoden, i serverloggen.
      console.error(`rapport: GitHub svarade ${r.status}`)
      return json(502, felSvar('rapport-ej-sparad'))
    }
    return json(200, { ok: true })
  } catch (err) {
    console.error('rapport:', err instanceof Error ? err.message : err)
    return json(500, felSvar('serverfel'))
  }
}
