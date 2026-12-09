// Verktyg som går igenom en hel katalog (språkplanen §3.5 "redo för fler språk").

import type { Katalog } from './sv'

type Varde = string | ((...args: never[]) => string) | { [k: string]: Varde }

/** En katalog där vilka nycklar som helst kan saknas — så ser ett framtida
 *  språk ut medan det byggs. */
export type DelKatalog<T = Katalog> = {
  [K in keyof T]?: T[K] extends string | ((...args: never[]) => string) ? T[K] : DelKatalog<T[K]>
}

function mappa(v: Varde, f: (s: string) => string): Varde {
  if (typeof v === 'string') return f(v)
  if (typeof v === 'function') return (...args: never[]) => f(v(...args))
  const ut: Record<string, Varde> = {}
  for (const [k, x] of Object.entries(v)) ut[k] = mappa(x, f)
  return ut
}

/** Ett ofullständigt språk fyllt med reservspråket (engelska): varje nyckel
 *  som saknas i `del` hämtas ur `reserv`. Så kan ett tredje språk provas innan
 *  det är komplett — det slås på för allmänheten först när det är helt. */
export function medReserv(del: DelKatalog, reserv: Katalog): Katalog {
  const ga = (d: unknown, r: Varde): Varde => {
    if (d === undefined) return r
    if (typeof r === 'string' || typeof r === 'function') return d as Varde
    const ut: Record<string, Varde> = {}
    for (const [k, x] of Object.entries(r)) ut[k] = ga((d as Record<string, unknown>)[k], x)
    return ut
  }
  return ga(del, reserv as unknown as Varde) as unknown as Katalog
}

// Pseudospråket: varje bokstav får en accent och texten förlängs ~40 % inom
// hakparenteser. Hårdkodad text som INTE gått genom katalogen syns då direkt
// (den ser normal ut), och knappar som spricker när texten växer (tyska,
// finska) syns på samma skärmdump. Bara i utvecklingsläget (?lang=pseudo).
const ACCENT: Record<string, string> = {
  a: 'á', e: 'é', i: 'î', o: 'ô', u: 'ü', y: 'ý', c: 'ç', n: 'ñ', s: 'š', z: 'ž',
  A: 'Á', E: 'É', I: 'Î', O: 'Ô', U: 'Ü', Y: 'Ý', C: 'Ç', N: 'Ñ', S: 'Š', Z: 'Ž',
}

export function pseudoText(s: string): string {
  // Platshållarna ({lank}, se Rik.tsx) lämnas orörda — de är nycklar, inte text.
  const accent = s
    .split(/(\{\w+\})/)
    .map((bit) => (/^\{\w+\}$/.test(bit) ? bit : [...bit].map((c) => ACCENT[c] ?? c).join('')))
    .join('')
  const utfyllnad = '~'.repeat(Math.max(1, Math.round(s.length * 0.4)))
  return `[${accent} ${utfyllnad}]`
}

export function pseudo(kalla: Katalog): Katalog {
  return mappa(kalla as unknown as Varde, pseudoText) as unknown as Katalog
}
