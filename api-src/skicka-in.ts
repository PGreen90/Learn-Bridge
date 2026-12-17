// Beslut B etapp 2 (Led 2) — ta emot och validera ett inskickat tävlingsresultat.
//
// Klienten skickar en spelad tävlingsgiv (bricka + auktion + spelade kort +
// stickantal) med sin inloggnings-token. Servern:
//   1. verifierar token (vem är spelaren?),
//   2. validerar inskicket mot serverns LAGRADE giv (validera.ts — "snabb" nivå),
//   3. skriver resultatet med service-nyckeln (efter validering; klienten kan
//      aldrig skriva direkt, radskyddet blockerar det).
// Ett inskick per spelare och giv — det första står, ominskick avvisas (409).
//
// Miljövariabler (Vercel): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// DAILY_SEED_SECRET (samma som giv-genereringen).

import type { IncomingMessage, ServerResponse } from 'node:http'
import { stockholmDateISO } from '../src/lib/engine/daily'
import { giltigMotorstampel } from '../src/lib/engine/tavlingsgranskning'
import type { Deal } from '../src/types/bridge'
import { validera, valideraGiv, type Inskick, type Validering } from './_lib/validera'
import { kvotOk } from './_lib/kvot'
import { fronyckel } from './_lib/seed'
import { restGet, restPost } from './_lib/supabase-rest'
import { lasForm, tavlingsdagFor } from './_lib/tavlingsdag'
import { felSvar } from './_lib/fel-svar'

/** Läs och tolka JSON-kroppen ur en Node-request (Vercel parsar inte åt oss här). */
function readJson(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (chunk) => {
      data += chunk
      if (data.length > 1_000_000) reject(new Error('för stor kropp')) // enkel takgräns
    })
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : null)
      } catch {
        reject(new Error('ogiltig JSON'))
      }
    })
    req.on('error', reject)
  })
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
  const secret = process.env.DAILY_SEED_SECRET
  if (!base || !key || !secret) {
    return json(500, { ok: false, fel: 'Saknar SUPABASE_URL / SERVICE_ROLE_KEY / DAILY_SEED_SECRET' })
  }

  try {
    // 1) Vem är spelaren? Verifiera inloggnings-token mot Supabase.
    const authz = req.headers.authorization
    const token = authz && authz.startsWith('Bearer ') ? authz.slice(7) : null
    if (!token) return json(401, felSvar('ej-inloggad'))
    const userRes = await fetch(`${base}/auth/v1/user`, {
      headers: { apikey: key, Authorization: `Bearer ${token}` },
    })
    if (!userRes.ok) return json(401, felSvar('ogiltig-session'))
    const user = (await userRes.json()) as { id?: string }
    const userId = user.id
    if (!userId) return json(401, felSvar('ogiltig-session'))

    // Anropskvoten (Beslut B etapp 3): samma Postgres-räknare som borden.
    if (!(await kvotOk(base, key, userId, 'skicka-in'))) {
      return json(429, felSvar('for-manga-anrop'))
    }

    // 2) Läs inskicket.
    const body = (await readJson(req)) as Partial<Inskick> | null
    if (!body || typeof body.board !== 'number') {
      return json(400, felSvar('ogiltigt-inskick'))
    }
    const inskick: Inskick = {
      board: body.board,
      history: Array.isArray(body.history) ? body.history : [],
      plays: Array.isArray(body.plays) ? body.plays : [],
      declarerTricks: typeof body.declarerTricks === 'number' ? body.declarerTricks : -1,
    }
    // Motorstämpeln (2026-09-20): byggets commit-SHA — sparas BARA i strikt form
    // (40 hex) och påverkar aldrig valideringen. Nattgranskningen litar inte på
    // den: en stämpel som inte är en commit på main ignoreras där.
    const motor = giltigMotorstampel((body as { motor?: unknown }).motor)
      ? ((body as { motor?: unknown }).motor as string)
      : null

    // 3) Dagens tävling — MP eller IMP (`form` i kroppen, saknas = MP;
    //    Dagens IMP, 2026-09-26). Formen väljer set OCH frönyckel.
    const form = lasForm((body as { form?: unknown }).form)
    if (form === 'ogiltig') return json(400, felSvar('ogiltig-tavlingsform'))
    // De dagliga tävlingarna: i dag. Guld: veckans måndag (öppen hela veckan).
    const today = tavlingsdagFor(form, { dag: stockholmDateISO(), idag: true }).dag
    const sets = (await restGet(
      base,
      key,
      `daily_sets?comp_date=eq.${today}&form=eq.${form}&select=id`,
    )) as Array<{ id: string }>
    if (!sets.length) {
      return json(
        404,
        felSvar(form === 'imp' ? 'ingen-imp-idag' : form === 'guld' ? 'ingen-stjarna-veckan' : 'ingen-tavling-idag'),
      )
    }
    const setId = sets[0].id

    // 4) Ett inskick per giv — det första står.
    const redan = (await restGet(
      base,
      key,
      `daily_results?set_id=eq.${setId}&board=eq.${inskick.board}&user_id=eq.${userId}&select=id,status`,
    )) as Array<{ id: string; status: string }>
    if (redan.length) {
      return json(409, { ...felSvar('redan-inskickad'), status: redan[0].status })
    }

    // 5) Validera + skriv (service-nyckeln, efter validering).
    //    DEN LAGRADE GIVEN GÄLLER (2026-12-17): servern läser SIN egen rad ur
    //    daily_deals och validerar mot den — i alla tävlingsformer. Det är
    //    samma giv som klienten fick visa (dagens-tavling.ts läser samma rad),
    //    så en handplockad dag fungerar precis som en vanlig. En vanlig dag är
    //    raden identisk med frögiven. Saknas raden: stjärntävlingen har ingen
    //    annan källa (400); de dagliga faller tillbaka på fröet som förr.
    let v: Validering
    const givRad = (await restGet(
      base,
      key,
      `daily_deals?set_id=eq.${setId}&board=eq.${inskick.board}&select=board,dealer,vulnerability,hands`,
    )) as Array<{ board: number; dealer: Deal['dealer']; vulnerability: Deal['vulnerability']; hands: Deal['hands'] }>
    if (givRad.length) {
      const r = givRad[0]
      v = valideraGiv(
        { id: `${form === 'guld' ? 'guld' : 'giv'}-${r.board}`, board: r.board, dealer: r.dealer, vulnerability: r.vulnerability, hands: r.hands },
        inskick,
      )
    } else if (form === 'guld') {
      return json(400, felSvar('ogiltig-bricka'))
    } else {
      v = validera(secret, fronyckel(today, form), inskick)
    }
    const rad = {
      set_id: setId,
      board: inskick.board,
      user_id: userId,
      status: v.giltig ? 'godkand' : 'avvisad',
      ns_score: v.giltig ? (v.passad ? 0 : v.nsScore) : null,
      declarer_tricks: v.giltig && !v.passad ? v.declarerTricks : null,
      passed_out: v.giltig ? v.passad : false,
      reason: v.giltig ? null : v.skäl,
      payload: {
        history: inskick.history,
        plays: inskick.plays,
        declarerTricks: inskick.declarerTricks,
        ...(motor ? { motor } : {}),
      },
    }
    // Skrivningen med omförsök på transienta fel (2026-09-13: två brickor
    // tappades tyst på ett dygn när ETT fetch mot Supabase föll). Den unika
    // nyckeln (set_id, board, user_id) gör omförsöket ofarligt: landade det
    // första försöket fast svaret gick förlorat svarar nästa 409 — då läser vi
    // raden som står och svarar med DEN (klienten ser sin giv som inne).
    const skriv = await restPost(base, key, 'daily_results', [rad])
    if (skriv.status === 409) {
      const star = (await restGet(
        base,
        key,
        `daily_results?set_id=eq.${setId}&board=eq.${inskick.board}&user_id=eq.${userId}&select=status,ns_score,reason`,
      )) as Array<{ status: string; ns_score: number | null; reason: string | null }>
      const s = star[0]
      return json(200, { ok: true, form, status: s?.status ?? rad.status, nsScore: s?.ns_score ?? null, skäl: s?.reason ?? null })
    }
    if (!skriv.ok) throw new Error(`skriv daily_results: ${skriv.status} ${await skriv.text()}`)

    return json(200, {
      ok: true,
      form,
      status: rad.status,
      nsScore: rad.ns_score,
      skäl: rad.reason,
    })
  } catch (err) {
    return json(500, { ok: false, fel: String(err instanceof Error ? err.message : err) })
  }
}
