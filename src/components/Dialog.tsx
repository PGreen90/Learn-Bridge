import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import {
  EASE_IN,
  EASE_UT,
  kanAnimera,
  livlosKlon,
  spelaUtgangOmBorta,
  tryckOrigin,
} from '../lib/vaxUr'

// ── Övergångarna (A, NU 2026-12-04, reel-tips 2 "expand the same element") ──
// Dialogen växer ut ur punkten man senast tryckte på och krymper tillbaka dit
// när den stängs; mekaniken (tryckpunkten, den livlösa klonen, StrictMode-
// skyddet) är delad med menyerna i `src/lib/vaxUr.ts`. Här: backdropen tonar,
// panelkortet skalar. Utan WAAPI/med minskad rörelse → CSS-dialog-in som förr.
const IN_MS = 280
const UT_MS = 170

/** Dialogens utgång: klonen av HELA overlayen tonar ut, panelkortet i den
 *  krymper mot `origin`. */
function tonaUtKlon(root: HTMLElement, origin: string | null) {
  const klon = livlosKlon(root, 'data-dialog-ghost')
  spelaUtgangOmBorta(
    root,
    klon,
    (k) => {
      const panel = k.firstElementChild as HTMLElement | null
      if (panel) {
        panel.style.animation = 'none'
        panel.animate(
          [
            { transform: 'scale(1)' },
            { transform: origin ? 'scale(0.5)' : 'translateY(6px) scale(0.96)' },
          ],
          { duration: UT_MS, easing: EASE_UT, fill: 'forwards' },
        )
      }
      return k.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: UT_MS,
        easing: EASE_UT,
        fill: 'forwards',
      })
    },
    UT_MS,
  )
}

/**
 * Delad modaldialog (UI-overhaul steg 2): mörk backdrop + panelkort i mitten,
 * med overlay-in/dialog-in-animationerna från index.css. ETT beteende överallt:
 *  - `onClose` satt → klick utanför kortet OCH Escape stänger.
 *  - `onClose` utelämnad → dialogen stängs bara via sina egna knappar
 *    (används där en oavsiktlig stängning kostar något, t.ex. en halvskriven
 *    felrapport eller resultatdialogen).
 * Kortet är alltid bg-panel + rounded-xl + shadow-xl; bredd/padding sätts av
 * anroparen via `className`.
 */
export function Dialog({
  onClose,
  children,
  className = '',
}: {
  onClose?: () => void
  children: ReactNode
  className?: string
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // In: växer ut ur tryckpunkten. Ut: klonen (se tonaUtKlon). Körs EN gång per
  // dialog — innehållsbyten inuti en öppen dialog ska inte animeras om.
  useLayoutEffect(() => {
    if (!kanAnimera()) return
    const root = rootRef.current
    const panel = panelRef.current
    const origin = panel ? tryckOrigin(panel) : null // stänger av CSS-dialog-in
    if (panel && origin) {
      panel.style.transformOrigin = origin
      panel.animate(
        [
          { opacity: 0, transform: 'scale(0.5)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: IN_MS, easing: EASE_IN },
      )
    }
    return () => {
      if (root?.isConnected && kanAnimera()) tonaUtKlon(root, origin)
    }
  }, [])

  useEffect(() => {
    if (!onClose) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      ref={rootRef}
      className="overlay-in fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={panelRef}
        className={`dialog-in rounded-xl bg-panel shadow-xl ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  )
}

/**
 * Osynlig heltäckande yta bakom en öppen meny/popover: fångar klicket utanför
 * så menyn stängs utan att man måste träffa knappen igen (R3-fynd #6).
 */
export function ClickAway({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      aria-hidden
      tabIndex={-1}
      className="fixed inset-0 z-30 cursor-default"
      onClick={onClose}
    />
  )
}
