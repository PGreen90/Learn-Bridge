// Klientens väg till den öppna rapportmottagaren (/api/rapport, nästa nivå
// etapp 1, 2026-11-11). Felrapporter, förslag och "Tyck till" skickas hit —
// ingen inloggning krävs och ingen nyckel finns i webbläsaren. Är användaren
// inloggad följer sessionens token med, så servern kan skriva spelnamnet i
// rapporten (ägarkrav 2026-12-11); namnet självt skickas aldrig härifrån. Kastar ett Error med ett
// begripligt svenskt meddelande så dialogen kan visa det rakt av.

import { t } from '../../i18n/sprak'
import { getCurrentSession } from './auth'

/** Den inloggades token, eller null. Felöppen: rapporten ska alltid gå att skicka. */
async function token(): Promise<string | null> {
  try {
    return (await getCurrentSession())?.access_token ?? null
  } catch {
    return null
  }
}

export type RapportTyp = 'felrapport' | 'forslag' | 'tycktill'

export interface Rapport {
  typ: RapportTyp
  titel: string
  text: string
  /** Lockfällan: ett fält som är osynligt för människor. Robotar fyller i det
   *  och servern kastar då rapporten tyst. */
  webbplats?: string
}

export async function skickaRapport(rapport: Rapport): Promise<void> {
  const tok = await token()
  let res: Response
  try {
    res = await fetch('/api/rapport', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: `Bearer ${tok}` } : {}) },
      body: JSON.stringify(rapport),
    })
  } catch {
    throw new Error(t().report.errors.network)
  }
  if (res.ok) return
  const e = t().report.errors
  if (res.status === 429) throw new Error(e.tooMany)
  if (res.status === 413) throw new Error(e.tooLong)
  throw new Error(e.other({ status: res.status }))
}
