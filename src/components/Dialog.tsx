import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { prefersReducedMotion } from '../pages/play/tempo'

// ── Övergångarna (NU 2026-12-04, reel-tips 2 "expand the same element") ────
// Dialogen växer ut ur punkten man senast tryckte på (knappen som öppnade den)
// och krymper tillbaka dit när den stängs. Anroparna renderar `{x && <Dialog>}`,
// så dialogen kan inte själv vänta med att försvinna — i stället görs en
// livlös KLON vid avmonteringen som tonar ut ovanpå sidan och tar bort sig
// själv. Då får ALLA stängningsvägar (backdrop, Escape, anroparens egen knapp)
// samma utgång utan att någon anropare ändras. Samma mönster som
// kortflygningen (useCardFlight): WAAPI saknas (jsdom) eller minskad rörelse
// → exakt dagens beteende (CSS-klassen dialog-in, ingen utgång).
const IN_MS = 280
const UT_MS = 170
const EASE_IN = 'cubic-bezier(0.2, 0.8, 0.3, 1)'
const EASE_UT = 'cubic-bezier(0.4, 0, 1, 1)'
/** Ett tryck äldre än så här har inget med dialogen att göra (t.ex. en
 *  dialog som öppnas av en timer) → då växer den från mitten som förr. */
const TRYCK_GILTIGT_MS = 1000

// Lyssnaren startar när modulen laddas — INTE vid första dialogen, för då har
// klicket som öppnade den redan passerat (fångat i webbläsarkollen 2026-12-04).
let senasteTryck: { x: number; y: number; t: number } | null = null
if (typeof document !== 'undefined') {
  document.addEventListener(
    'pointerdown',
    (e) => {
      senasteTryck = { x: e.clientX, y: e.clientY, t: Date.now() }
    },
    { capture: true, passive: true },
  )
}

function kanAnimera(): boolean {
  return (
    typeof Element !== 'undefined' &&
    typeof Element.prototype.animate === 'function' &&
    !prefersReducedMotion()
  )
}

/** Klona dialogen livlöst (mätt NU, medan den finns) och låt klonen tona ut +
 *  krympa mot `origin` ovanpå sidan. */
function tonaUtKlon(root: HTMLElement, origin: string | null) {
  const rect = root.getBoundingClientRect()
  const ghost = root.cloneNode(true) as HTMLElement
  ghost.removeAttribute('role')
  ghost.removeAttribute('aria-modal')
  ghost.setAttribute('aria-hidden', 'true')
  ghost.setAttribute('data-dialog-ghost', '')
  ghost.setAttribute('inert', '')
  ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  ghost.classList.remove('overlay-in')
  // Fast på samma ruta som originalet även om en förfader har transform.
  Object.assign(ghost.style, {
    pointerEvents: 'none',
    inset: 'auto',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  })
  // Reacts StrictMode (dev) låtsas avmontera vid start men behåller noden →
  // visa klonen bara om originalet VERKLIGEN är borta när commit är klar.
  queueMicrotask(() => {
    if (root.isConnected) return
    spelaUtgang(ghost, origin)
  })
}

function spelaUtgang(ghost: HTMLElement, origin: string | null) {
  document.body.appendChild(ghost)
  const panel = ghost.firstElementChild as HTMLElement | null
  if (panel) {
    panel.classList.remove('dialog-in')
    panel.style.animation = 'none'
    panel.animate(
      [
        { transform: 'scale(1)' },
        { transform: origin ? 'scale(0.5)' : 'translateY(6px) scale(0.96)' },
      ],
      { duration: UT_MS, easing: EASE_UT, fill: 'forwards' },
    )
  }
  const bort = () => ghost.remove()
  ghost
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: UT_MS, easing: EASE_UT, fill: 'forwards' })
    .finished.then(bort, bort)
  // Reservutgång om finished aldrig kommer (fliken i bakgrunden e.d.).
  window.setTimeout(bort, UT_MS + 400)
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
    let origin: string | null = null
    if (panel) {
      const tryck = senasteTryck
      if (tryck && Date.now() - tryck.t < TRYCK_GILTIGT_MS) {
        panel.style.animation = 'none' // ersätter CSS-dialog-in
        const r = panel.getBoundingClientRect()
        origin = `${tryck.x - r.left}px ${tryck.y - r.top}px`
        panel.style.transformOrigin = origin
        panel.animate(
          [
            { opacity: 0, transform: 'scale(0.5)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: IN_MS, easing: EASE_IN },
        )
      }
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
