// Serverns fel på användarens språk (språkplanen §3.3, etapp 3).
//
// Servern svarar `{ ok: false, fel, kod, param? }`: `kod` slås upp i katalogen
// (t().serverErrors) och visas på det aktiva språket. Saknas koden (en äldre
// server, ett internt fel) visas serverns egen text `fel`; saknas även den
// visas "Servern svarade 500." när statusen är känd, annars ett allmänt fel.

import { t } from '../../i18n/sprak'
import { arServerFelKod, serverFelTextFor } from '../../i18n/omraden/serverErrors'

export function serverFelText(svar: unknown, httpStatus?: number): string {
  const d = (typeof svar === 'object' && svar !== null ? svar : {}) as {
    kod?: unknown
    fel?: unknown
    param?: unknown
  }
  const fel = typeof d.fel === 'string' && d.fel.trim() !== '' ? d.fel : null
  const tabell = t().serverErrors
  if (arServerFelKod(d.kod)) {
    // En dynamisk kod utan sina parametrar: hellre serverns färdiga mening.
    const dynamisk = typeof tabell[d.kod] === 'function'
    if (!dynamisk || (typeof d.param === 'object' && d.param !== null) || !fel) {
      return serverFelTextFor(tabell, d.kod, d.param as never)
    }
  }
  if (fel) return fel
  if (httpStatus !== undefined) return tabell['server-svarade']({ status: httpStatus })
  return t().common.somethingWrong
}
