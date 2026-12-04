// @vitest-environment jsdom
// Övergångar tips 3 (NU UI/UX 2026-12-04, "crossfade icons with blur"): när en
// ikon eller kort etikett byts på plats (☰/✕, ☀️/🌙, På/Av, "Länk kopierad ✓")
// tonar den gamla ut med blur medan den nya tonar in — i stället för ett
// hårt byte. Kontraktet: första visningen animeras aldrig, och utan WAAPI
// (jsdom/äldre webbläsare) eller med minskad rörelse sker ett vanligt byte
// utan någon kvarliggande gammal nod.

import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { Byt } from './Byt'

const proto = Element.prototype as unknown as { animate?: unknown }
afterEach(() => {
  cleanup()
  delete proto.animate
  vi.unstubAllGlobals()
})

describe('Byt (mjukt ikonbyte)', () => {
  it('första visningen: ingen animation', () => {
    proto.animate = vi.fn()
    render(<Byt nyckel="meny">☰</Byt>)
    expect(screen.getByText('☰').className).not.toMatch(/byt-in/)
  })

  it('bytet: nya tonar in, gamla tonar ut dold för hjälpmedel och försvinner sedan', () => {
    proto.animate = vi.fn()
    const { rerender } = render(<Byt nyckel="meny">☰</Byt>)
    rerender(<Byt nyckel="stang">✕</Byt>)
    expect(screen.getByText('✕').className).toMatch(/byt-in/)
    const gammal = screen.getByText('☰')
    expect(gammal.className).toMatch(/byt-ut/)
    expect(gammal.getAttribute('aria-hidden')).toBe('true')
    // jsdom saknar AnimationEvent (Reacts onAnimationEnd hör inget här) —
    // borttagningen via animationend verifieras i webbläsaren; här räcker
    // reservutgången (testet nedan).
    expect(screen.getAllByText(/☰|✕/)).toHaveLength(2)
  })

  it('samma nyckel: inget byte, ingen animation', () => {
    proto.animate = vi.fn()
    const { rerender } = render(<Byt nyckel="pa">På</Byt>)
    rerender(<Byt nyckel="pa">På</Byt>)
    expect(screen.getAllByText('På')).toHaveLength(1)
    expect(screen.getByText('På').className).not.toMatch(/byt-in/)
  })

  it('utan WAAPI: vanligt byte, ingen gammal nod kvar', () => {
    const { rerender } = render(<Byt nyckel="pa">På</Byt>)
    rerender(<Byt nyckel="av">Av</Byt>)
    expect(screen.queryByText('På')).toBeNull()
    expect(screen.getByText('Av')).toBeInTheDocument()
  })

  it('minskad rörelse: vanligt byte', () => {
    proto.animate = vi.fn()
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true }) as MediaQueryList))
    const { rerender } = render(<Byt nyckel="pa">På</Byt>)
    rerender(<Byt nyckel="av">Av</Byt>)
    expect(screen.queryByText('På')).toBeNull()
  })

  it('reservutgång: gamla noden tas bort även om animationend aldrig kommer', () => {
    vi.useFakeTimers()
    proto.animate = vi.fn()
    const { rerender } = render(<Byt nyckel="pa">På</Byt>)
    rerender(<Byt nyckel="av">Av</Byt>)
    expect(screen.getByText('På')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(600)
    })
    expect(screen.queryByText('På')).toBeNull()
    vi.useRealTimers()
  })
})
