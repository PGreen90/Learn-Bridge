// @vitest-environment jsdom
// Övergångar D (NU UI/UX 2026-12-04, reel-tips 2 "expand the same element"):
// menyer och infopaneler (⋮, ⓘ, hamburgarmenyn) växer ut ur knappen man
// tryckte på och krymper tillbaka dit när de stängs — samma idé som dialogerna
// (A), men för små paneler utan backdrop. Kontraktet: utan WAAPI (jsdom,
// äldre webbläsare) eller med minskad rörelse händer exakt ingenting.

import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { useVaxUr } from './vaxUr'

function Panel({ text }: { text: string }) {
  const ref = useVaxUr<HTMLDivElement>()
  return (
    <div ref={ref} id="panel-id" role="menu">
      {text}
    </div>
  )
}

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

afterEach(async () => {
  cleanup()
  await Promise.resolve() // avmonteringens klon läggs ut i nästa mikrosteg
  delete proto.animate
  anims = []
  vi.unstubAllGlobals()
  document.querySelectorAll('[data-vaxur-klon]').forEach((n) => n.remove())
})

describe('useVaxUr (menyer och paneler)', () => {
  it('utan WAAPI: ingen animation och ingen klon kvar', async () => {
    const { unmount } = render(<Panel text="Meny" />)
    unmount()
    await Promise.resolve()
    expect(screen.queryByText('Meny')).toBeNull()
  })

  it('växer ut ur punkten man tryckte på', () => {
    stubAnimate()
    fireEvent.pointerDown(document.body, { clientX: 370, clientY: 30 })
    render(<Panel text="Meny" />)
    const el = screen.getByText('Meny')
    expect(el.style.transformOrigin).toBe('370px 30px')
    const inAnim = anims.find((a) => a.el === el)!
    expect(inAnim.keyframes[0].opacity).toBe(0)
    expect(String(inAnim.keyframes[0].transform)).toContain('scale(')
  })

  it('stängning: livlös klon på samma plats som tonar ut och tas bort', async () => {
    stubAnimate()
    const { unmount } = render(<Panel text="Meny" />)
    unmount()
    await Promise.resolve()
    const klon = document.body.querySelector('[data-vaxur-klon]') as HTMLElement
    expect(klon).not.toBeNull()
    expect(klon.getAttribute('aria-hidden')).toBe('true')
    expect(klon.hasAttribute('role')).toBe(false)
    expect(klon.hasAttribute('id')).toBe(false)
    expect(klon.style.position).toBe('fixed')
    expect(klon.style.pointerEvents).toBe('none')
    expect(screen.queryByRole('menu')).toBeNull()
    const ut = anims.find((a) => a.el === klon)!
    expect(ut.keyframes[ut.keyframes.length - 1].opacity).toBe(0)
    ut.resolve()
    await Promise.resolve()
    await Promise.resolve()
    expect(document.body.querySelector('[data-vaxur-klon]')).toBeNull()
  })

  it('StrictMode (dev) som bara låtsas avmontera lämnar ingen klon', async () => {
    stubAnimate()
    render(
      <StrictMode>
        <Panel text="Meny" />
      </StrictMode>,
    )
    await Promise.resolve()
    expect(document.body.querySelector('[data-vaxur-klon]')).toBeNull()
  })

  it('minskad rörelse: ingenting animeras', async () => {
    stubAnimate()
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true }) as MediaQueryList))
    const { unmount } = render(<Panel text="Meny" />)
    unmount()
    await Promise.resolve()
    expect(anims).toHaveLength(0)
    expect(document.body.querySelector('[data-vaxur-klon]')).toBeNull()
  })
})
