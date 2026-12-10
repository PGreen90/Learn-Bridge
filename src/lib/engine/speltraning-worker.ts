// Motspelsträningens giv-worker (2026-12-05). Att dela, bjuda och spela fram
// till ett läge tar upp till några sekunder i de sällsynta temana
// (färgpreferensen) — inline skulle det frysa fliken medan facit läses. Samma
// mönster som mc-worker.ts.
//
// Protokoll: huvudtråden postar { reqId, temaId }; workern svarar
// { reqId, uppgift } (null = ingen giv hittades) eller { reqId, error } →
// huvudtråden räknar då inline i stället. Uppgiften är rena objekt.

import { speltraningsgiv } from './speltraning'
import { sattSprakIWorker, type AktivKod } from '../../i18n/sprak'

interface Req {
  reqId: number
  /** Sidans språk (motorns texter skapas på det). */
  sprak?: AktivKod
  temaId: string
}

self.onmessage = (e: MessageEvent<Req>) => {
  const { reqId, temaId } = e.data
  sattSprakIWorker(e.data.sprak) // språkplanen etapp 4: förklaringar på sidans språk
  try {
    const uppgift = speltraningsgiv(temaId)
    ;(self as unknown as Worker).postMessage({ reqId, uppgift })
  } catch (err) {
    ;(self as unknown as Worker).postMessage({ reqId, error: String(err) })
  }
}
