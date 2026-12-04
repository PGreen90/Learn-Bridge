// @vitest-environment jsdom
// Finputs efter tips 3 (ägaren 2026-12-04 "menyn först"): hamburgarmenyn växte
// fram (menu-drop) men försvann tvärt. VaxUrNav ger den samma in/ut som
// spelbordets menyer — och lämnar anroparens egen ref orörd (Layout flyttar
// fokus till första länken via den).

import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { VaxUrNav } from './VaxUr'

const proto = Element.prototype as unknown as { animate?: unknown }
afterEach(async () => {
  cleanup()
  await Promise.resolve()
  delete proto.animate
  document.querySelectorAll('[data-vaxur-klon]').forEach((n) => n.remove())
})

function stub() {
  proto.animate = vi.fn(() => ({ finished: new Promise(() => {}), cancel: vi.fn() }) as unknown as Animation)
}

describe('VaxUrNav (hamburgarmenyn)', () => {
  it('anroparens ref pekar på nav-elementet', () => {
    const ref = createRef<HTMLElement>()
    render(<VaxUrNav extraRef={ref} aria-label="Huvudmeny"><a href="#/">Hem</a></VaxUrNav>)
    expect(ref.current).toBe(screen.getByRole('navigation'))
  })

  it('växer ut ur ☰ och lämnar en klon som tonar ut vid stängning', async () => {
    stub()
    fireEvent.pointerDown(document.body, { clientX: 360, clientY: 24 })
    const { unmount } = render(<VaxUrNav aria-label="Huvudmeny"><a href="#/">Hem</a></VaxUrNav>)
    expect(screen.getByRole('navigation').style.transformOrigin).toBe('360px 24px')
    unmount()
    await Promise.resolve()
    const klon = document.querySelector('[data-vaxur-klon]')
    expect(klon?.tagName).toBe('NAV')
    expect(klon?.getAttribute('aria-hidden')).toBe('true')
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})
