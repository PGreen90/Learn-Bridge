/**
 * "Växer ut ur knappen" — den delade rörelsemekaniken för övergångarna i
 * NU UI/UX (2026-12-04, reel-tips 2 "expand the same element"):
 *
 *  - IN: ett element som dyker upp (dialog, meny, infopanel) växer ut ur
 *    punkten man senast tryckte på — knappen som öppnade det.
 *  - UT: anroparna renderar `{öppen && <Panel/>}`, så elementet kan inte själv
 *    vänta med att försvinna. I stället görs en livlös KLON vid avmonteringen
 *    som tonar ut ovanpå sidan och tar bort sig själv. Då får ALLA
 *    stängningsvägar samma utgång utan att någon anropare ändras.
 *
 * Samma mönster som kortflygningen (useCardFlight): saknas WAAPI (jsdom, äldre
 * webbläsare) eller har användaren bett om minskad rörelse händer ingenting —
 * dagens beteende står orört.
 *
 * Användare: `Dialog.tsx` (A, overlay + panel) och `useVaxUr` nedan (D, menyer
 * och paneler utan backdrop).
 */
import { useLayoutEffect, useRef } from 'react'
import { prefersReducedMotion } from '../pages/play/tempo'

export const EASE_IN = 'cubic-bezier(0.2, 0.8, 0.3, 1)'
export const EASE_UT = 'cubic-bezier(0.4, 0, 1, 1)'
/** Ett tryck äldre än så här har inget med elementet att göra (t.ex. något
 *  som öppnas av en timer) → då används ingen tryckpunkt. */
const TRYCK_GILTIGT_MS = 1000

// Lyssnaren startar när modulen laddas — INTE vid första dialogen/menyn, för
// då har klicket som öppnade den redan passerat (fångat i webbläsarkollen A).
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

export function kanAnimera(): boolean {
  return (
    typeof Element !== 'undefined' &&
    typeof Element.prototype.animate === 'function' &&
    !prefersReducedMotion()
  )
}

/**
 * transform-origin (relativt `el`) för senaste trycket, eller null om inget
 * färskt tryck finns. Stänger av elementets CSS-animation först (den ersätts
 * av WAAPI) så att mätningen inte påverkas av t.ex. menu-drop:s förskjutning.
 */
export function tryckOrigin(el: HTMLElement): string | null {
  const tryck = senasteTryck
  if (!tryck || Date.now() - tryck.t >= TRYCK_GILTIGT_MS) return null
  el.style.animation = 'none'
  const r = el.getBoundingClientRect()
  return `${tryck.x - r.left}px ${tryck.y - r.top}px`
}

/**
 * Livlös kopia av `el`, mätt NU (medan originalet finns), fast placerad på
 * samma ruta i fönstret: osynlig för hjälpmedel, går inte att klicka på, inga
 * dubbla id:n, och dess egna CSS-in-animationer spelas inte om.
 */
export function livlosKlon(el: HTMLElement, markering: string): HTMLElement {
  const rect = el.getBoundingClientRect()
  const klon = el.cloneNode(true) as HTMLElement
  klon.removeAttribute('role')
  klon.removeAttribute('aria-modal')
  klon.removeAttribute('id')
  klon.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
  klon.setAttribute('aria-hidden', 'true')
  klon.setAttribute('inert', '')
  klon.setAttribute(markering, '')
  Object.assign(klon.style, {
    position: 'fixed',
    inset: 'auto',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    margin: '0',
    translate: 'none',
    pointerEvents: 'none',
    animation: 'none',
  })
  return klon
}

/**
 * Lägg ut klonen och spela dess utgång — men bara om originalet VERKLIGEN är
 * borta när commit är klar. Reacts StrictMode (dev) låtsas avmontera vid start
 * men behåller noden; då ska ingen spökbild synas.
 */
export function spelaUtgangOmBorta(
  original: HTMLElement,
  klon: HTMLElement,
  spela: (klon: HTMLElement) => Animation,
  maxMs: number,
) {
  queueMicrotask(() => {
    if (original.isConnected || !kanAnimera()) return
    document.body.appendChild(klon)
    const bort = () => klon.remove()
    spela(klon).finished.then(bort, bort)
    // Reservutgång om finished aldrig kommer (fliken i bakgrunden e.d.).
    window.setTimeout(bort, maxMs + 400)
  })
}

const MENY_IN_MS = 240
const MENY_UT_MS = 150

/**
 * D: en meny/panel utan backdrop växer ut ur sin knapp och krymper tillbaka
 * när den stängs. Sätt den returnerade ref:en på panelens yttersta element.
 * Körs EN gång per öppning — innehållsbyten inuti en öppen panel animeras inte.
 */
export function useVaxUr<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    if (!kanAnimera()) return
    const el = ref.current
    if (!el) return
    const origin = tryckOrigin(el)
    if (origin) {
      el.style.transformOrigin = origin
      el.animate(
        [
          { opacity: 0, transform: 'scale(0.6)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: MENY_IN_MS, easing: EASE_IN },
      )
    }
    return () => {
      if (!el.isConnected || !kanAnimera()) return
      const klon = livlosKlon(el, 'data-vaxur-klon')
      spelaUtgangOmBorta(
        el,
        klon,
        (k) =>
          k.animate(
            [
              { opacity: 1, transform: 'scale(1)' },
              { opacity: 0, transform: origin ? 'scale(0.6)' : 'scale(0.96)' },
            ],
            { duration: MENY_UT_MS, easing: EASE_UT, fill: 'forwards' },
          ),
        MENY_UT_MS,
      )
    }
  }, [])
  return ref
}
