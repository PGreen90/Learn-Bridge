// MOTORNS TEXTER PÅ FLERA SPRÅK (språkplanen §3.2, ägarbeslut 2026-12-09 väg B):
// där motorn bygger en mening står båda språken PÅ PLATS, med samma variabler:
//
//   explanation: tx({
//     sv: `${hp} hp, ingen 5+ högfärg → 1${SYM[m]} (bästa lågfärg).`,
//     en: `${hp} HCP, no 5+ major → 1${SYM[m]} (better minor).`,
//   }),
//
// Varför inte katalogen (som gränssnittet): motorns meningar är sammanvävda med
// logiken som räknar fram dem; att slita isär ~2 000 meningar från sina
// variabler är den största risken för fel förklaringar. Här rörs logiken inte,
// och granskaren ser svenska och engelska bredvid varandra.
//
// Regler:
//  · `sv` och `en` krävs (TypeScript stoppar annars). Ett framtida språk läggs
//    till som en valfri nyckel; saknas den visas engelskan (RESERVSPRAK).
//  · Termerna följer docs/ordlista-en.md (hp → HCP, sang → notrump/NT …).
//  · Regelnamnen (`rule`) är NYCKLAR och översätts inte här — rubriken på
//    engelska kommer ur lib/engine/regelnamn/.
//  · Den här filen importerar inte React: motorn, webworkerna och servern
//    (api-src) använder den.

import { pseudoText } from './katalog'
import { aktivtSprak, RESERVSPRAK, type SprakKod } from './sprak'

/** En mening på flera språk. Svenska (källan) och engelska krävs. */
export type Flersprak = { sv: string; en: string } & Partial<Record<SprakKod, string>>

/** Meningen på det aktiva språket. Pseudospråket (dev) visar svenskan med
 *  accenter, så svepet kan se vad som är flyttat. */
export function tx(m: Flersprak): string {
  const kod = aktivtSprak()
  if (kod === 'pseudo') return pseudoText(m.sv)
  return m[kod] ?? m[RESERVSPRAK]
}
