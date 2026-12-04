// @vitest-environment jsdom
// Röktest (UI-overhaul steg 5) för den DELADE dialogen/klick-utanför-ytan
// (steg 2). Vaktar kontraktet alla overlays bygger på: onClose satt → klick
// utanför OCH Escape stänger; klick INUTI kortet stänger aldrig; utan onClose
// stänger varken klick eller Escape.

import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { ClickAway, Dialog } from './Dialog'

afterEach(cleanup)

describe('Dialog (delad modal)', () => {
  it('visar innehållet i ett panelkort', () => {
    render(<Dialog onClose={() => {}}>Hej dialog</Dialog>)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Hej dialog')).toBeInTheDocument()
  })

  it('klick på backdropen stänger, klick i kortet gör det inte', () => {
    const onClose = vi.fn()
    render(<Dialog onClose={onClose}>Innehåll</Dialog>)
    fireEvent.click(screen.getByText('Innehåll')) // i kortet
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('dialog')) // backdropen
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Escape stänger när onClose är satt', () => {
    const onClose = vi.fn()
    render(<Dialog onClose={onClose}>Innehåll</Dialog>)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('utan onClose stänger varken backdrop-klick eller Escape (inget kraschar)', () => {
    render(<Dialog>Skyddat innehåll</Dialog>)
    fireEvent.click(screen.getByRole('dialog'))
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByText('Skyddat innehåll')).toBeInTheDocument()
  })
})

describe('ClickAway (klick utanför meny)', () => {
  it('klick på ytan anropar onClose', () => {
    const onClose = vi.fn()
    render(<ClickAway onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { hidden: true }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

// ── Övergångarna (NU 2026-12-04, tips 2 "växer ut ur knappen") ─────────────
// jsdom saknar WAAPI → utan stubb ska allt bete sig exakt som förr (CSS-
// dialog-in in, ingen utgång). Med stubben: dialogen växer ut från punkten
// man tryckte på, och vid stängning tonar en livlös KLON ut och krymper
// tillbaka dit — oavsett VEM som stängde (backdrop, Escape eller anroparens
// egen knapp), eftersom klonen görs när dialogen avmonteras.
describe('Dialog — övergångar', () => {
  type Anim = { el: Element; keyframes: Keyframe[]; resolve: () => void }
  let anims: Anim[] = []
  const proto = Element.prototype as unknown as { animate?: unknown }

  function stubAnimate() {
    proto.animate = vi.fn(function (this: Element, keyframes: Keyframe[]) {
      let resolve!: () => void
      const finished = new Promise<void>((r) => (resolve = r))
      anims.push({ el: this, keyframes, resolve })
      return { finished, cancel: vi.fn() } as unknown as Animation
    })
  }

  afterEach(() => {
    delete proto.animate
    anims = []
  })

  it('utan WAAPI (jsdom/äldre webbläsare): ingen klon kvar efter stängning', () => {
    const { unmount } = render(<Dialog onClose={() => {}}>Borta sen</Dialog>)
    unmount()
    expect(screen.queryByText('Borta sen')).toBeNull()
  })

  it('växer ut från punkten man tryckte på', () => {
    stubAnimate()
    fireEvent.pointerDown(document.body, { clientX: 40, clientY: 700 })
    render(<Dialog onClose={() => {}}>Ny ruta</Dialog>)
    const panel = screen.getByText('Ny ruta')
    // jsdom: panelens rect är 0,0 → ursprunget blir själva tryckpunkten.
    expect(panel.style.transformOrigin).toBe('40px 700px')
    const inAnim = anims.find((a) => a.el === panel)
    expect(inAnim).toBeDefined()
    expect(String(inAnim!.keyframes[0].transform)).toContain('scale(')
  })

  it('stängning lämnar en livlös klon som tonar ut och sedan tas bort', async () => {
    stubAnimate()
    const { unmount } = render(<Dialog onClose={() => {}}>Tonar ut</Dialog>)
    unmount()
    await Promise.resolve() // klonen läggs dit efter commit (StrictMode-skyddet)
    // Klonen syns visuellt men är osynlig för hjälpmedel och går inte att klicka.
    expect(screen.queryByRole('dialog')).toBeNull()
    const ghost = document.body.querySelector('[data-dialog-ghost]') as HTMLElement
    expect(ghost).not.toBeNull()
    expect(ghost.getAttribute('aria-hidden')).toBe('true')
    expect(ghost.style.pointerEvents).toBe('none')
    const ut = anims.find((a) => a.el === ghost)!
    expect(ut.keyframes[ut.keyframes.length - 1].opacity).toBe(0)
    ut.resolve()
    await Promise.resolve()
    await Promise.resolve()
    expect(document.body.querySelector('[data-dialog-ghost]')).toBeNull()
  })

  it('dialog som bara låtsas avmonteras (StrictMode i dev) lämnar ingen klon', async () => {
    stubAnimate()
    render(
      <StrictMode>
        <Dialog onClose={() => {}}>Dubbelmonterad</Dialog>
      </StrictMode>,
    )
    await Promise.resolve()
    expect(document.body.querySelector('[data-dialog-ghost]')).toBeNull()
  })

  it('minskad rörelse: ingen animation, ingen klon', () => {
    stubAnimate()
    const mm = vi.fn(() => ({ matches: true }) as MediaQueryList)
    vi.stubGlobal('matchMedia', mm)
    const { unmount } = render(<Dialog onClose={() => {}}>Stilla</Dialog>)
    unmount()
    expect(anims).toHaveLength(0)
    expect(document.body.querySelector('[data-dialog-ghost]')).toBeNull()
    vi.unstubAllGlobals()
  })
})
