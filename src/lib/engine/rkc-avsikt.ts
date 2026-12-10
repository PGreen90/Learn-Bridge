// ESSFRÅGANS AVSIKT SOM MARKÖR (språkplanen etapp 4). Trumfvakten i
// auction-decide.ts (`rkcTrumfvakt`) behöver veta vilken färg kaptenens 4NT
// (1430 RKC) frågar i och var kontraktet ska placeras. Förr lästes det ur den
// svenska förklaringstexten ("… ♠ som trumf", "placeras i ♥") — den byter
// språk, så logiken får inte läsa den. I stället märker PRODUCENTEN budet
// (slam-auction.ts, `rkcAskTurn`) med en markör, och kopiorna på vägen
// (auction-decide.ts) för den vidare.
//
// Markören hänger på själva objektet (WeakMap), så inga typer ändras och inga
// fält läcker in i auktionsdumpar eller tester.

import type { Suit } from '../../types/bridge'

/** Vad essfrågan menar: färgen nyckelkorten räknas i, och färgen kontraktet placeras i. */
export interface RkcAvsikt {
  /** Färgen frågan ställs i (partnern räknar nyckelkorten i den). */
  fråga: Suit
  /** Färgen kontraktet placeras i (samma som `fråga` utom när kaptenen frågar i partnerns färg). */
  placera: Suit
}

const AVSIKT = new WeakMap<object, RkcAvsikt>()

/** Märk ett essfrågebud (4NT, 1430 RKC) med dess avsikt. Returnerar samma objekt. */
export function markeraRkcAvsikt<T extends object>(bud: T, avsikt: RkcAvsikt): T {
  AVSIKT.set(bud, avsikt)
  return bud
}

/** Essfrågans avsikt, eller undefined när budet inte är märkt. */
export function rkcAvsikt(bud: object): RkcAvsikt | undefined {
  return AVSIKT.get(bud)
}

/** För markören vidare från `från` till kopian `till` (när ett bud byggs om). Returnerar `till`. */
export function föraVidareRkcAvsikt<T extends object>(från: object, till: T): T {
  const a = AVSIKT.get(från)
  if (a) AVSIKT.set(till, a)
  return till
}
