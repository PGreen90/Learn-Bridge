// React-krokarna för språket (språkplanen etapp 1–2). Ligger skilda från
// sprak.ts så att den filen kan användas utan React (motorn, servern).

import { useSyncExternalStore } from 'react'
import { aktivtSprak, katalogFor, prenumerera, type AktivKod } from './sprak'
import type { Katalog } from './sv'

/** Det aktiva språket i en React-komponent — ritar om vid byte. */
export function useSprak(): AktivKod {
  return useSyncExternalStore(prenumerera, aktivtSprak, aktivtSprak)
}

/** Katalogen i en React-komponent — ritar om vid byte. */
export function useT(): Katalog {
  return katalogFor(useSprak())
}
