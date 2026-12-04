import type { HTMLAttributes } from 'react'
import { useVaxUr } from '../lib/vaxUr'

/**
 * En `<div>` som växer ut ur knappen som öppnade den och krymper tillbaka dit
 * när den stängs (övergångar D, NU UI/UX 2026-12-04). Byt bara taggen på en
 * meny/panel som renderas `{öppen && …}` — placering och klasser är orörda.
 * Mekaniken och fallbackarna: `src/lib/vaxUr.ts`.
 */
export function VaxUr(props: HTMLAttributes<HTMLDivElement>) {
  const ref = useVaxUr<HTMLDivElement>()
  return <div ref={ref} {...props} />
}
