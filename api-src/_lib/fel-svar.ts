// Serverns felsvar med KOD (språkplanen §3.3, etapp 3). Varje fel en användare
// kan se skickas som `{ ok: false, fel, kod }`: klienten visar texten för koden
// på användarens språk, och det gamla textfältet `fel` (svenska) ligger kvar så
// att äldre klienter fortsätter att fungera. Texten hämtas ur samma tabell som
// koden — de två kan inte glida isär.
//
// Bara tabellfilen importeras (inte sv.ts/sprak.ts/React): den buntas in i
// varje serverfunktion.

import {
  arServerFelKod,
  serverErrorsSv,
  serverFelTextFor,
  type ServerFelKod,
  type ServerFelParam,
} from '../../src/i18n/omraden/serverErrors'

export type FelSvar<K extends ServerFelKod = ServerFelKod> = {
  ok: false
  fel: string
  kod: K
  param?: ServerFelParam<K>
}

/** Felsvaret för en kod. Dynamiska koder (t.ex. `fullt`) tar sina parametrar,
 *  som också följer med i svaret så klienten kan bygga sin egen mening. */
export function felSvar<K extends ServerFelKod>(
  kod: K,
  ...param: ServerFelParam<K> extends undefined ? [] : [ServerFelParam<K>]
): FelSvar<K> {
  const p = param[0] as ServerFelParam<K> | undefined
  return {
    ok: false,
    fel: serverFelTextFor(serverErrorsSv, kod, p),
    kod,
    ...(p !== undefined ? { param: p } : {}),
  }
}

/** Den svenska texten för en kod — för delade moduler (bord-motor,
 *  rapport-logik) som returnerar sina fel som text till endpointen. */
export function felText<K extends ServerFelKod>(kod: K): string {
  return serverFelTextFor(serverErrorsSv, kod)
}

/** Felsvaret för en text som kommer från en delad modul: koden letas upp ur
 *  tabellen (texten byggs där ur koden med felText). Okänd text → bara `fel`. */
export function felSvarUrText(fel: string): { ok: false; fel: string; kod?: ServerFelKod } {
  const kod = (Object.keys(serverErrorsSv) as ServerFelKod[]).find(
    (k) => typeof serverErrorsSv[k] === 'string' && serverErrorsSv[k] === fel,
  )
  return kod && arServerFelKod(kod) ? { ok: false, fel, kod } : { ok: false, fel }
}
