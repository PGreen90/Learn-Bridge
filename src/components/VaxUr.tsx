import type { HTMLAttributes, RefObject } from 'react'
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

/**
 * Samma sak för hamburgarmenyns `<nav>` (finputsen 2026-12-04: den växte fram
 * via menu-drop men försvann tvärt). `extraRef` får också elementet — Layout
 * använder sin egen ref för att flytta fokus till första länken.
 */
export function VaxUrNav({
  extraRef,
  ...props
}: HTMLAttributes<HTMLElement> & { extraRef?: RefObject<HTMLElement | null> }) {
  const ref = useVaxUr<HTMLElement>()
  return (
    <nav
      ref={(el) => {
        ref.current = el
        if (extraRef) extraRef.current = el
      }}
      {...props}
    />
  )
}
