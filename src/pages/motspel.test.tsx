// @vitest-environment jsdom
// Motspelsträningen (NU 2026-12-05): temalistan nås via routen, ett tema delar
// en giv där bara korten i den spelade färgen går att lägga, och facitkortet
// ger "Samma som rebidz" + sparas i formen.

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from '../App'
import { loadTraningslogg } from '../lib/backend'

afterEach(() => {
  cleanup()
  localStorage.clear()
  window.location.hash = ''
})

describe('Motspelsträningen', () => {
  it('temalistan visar attitydtemat', async () => {
    window.location.hash = '#/motspel'
    render(<App />)
    await screen.findByRole('heading', { name: /motspelsträning/i }, { timeout: 10_000 })
    expect(screen.getByRole('link', { name: /attityd på partnerns utspel/i })).toHaveAttribute('href', '#/motspel/attityd')
  })

  it('bara den spelade färgen går att lägga; ett kort ger facit och sparas', async () => {
    window.location.hash = '#/motspel/attityd'
    const { container } = render(<App />)
    await screen.findByText(/vilket kort lägger du/i, undefined, { timeout: 20_000 })
    // Valraden: bara korten i den spelade färgen, minst två (annars inget läge).
    const spelbara = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-spelbart]'))
    expect(spelbara.length).toBeGreaterThanOrEqual(2)
    fireEvent.click(spelbara[0])
    expect(await screen.findByRole('status')).toHaveTextContent(/rebidz tänker/)
    expect(container.querySelectorAll('[data-spelbart]')).toHaveLength(0)
    expect(loadTraningslogg('motspel-attityd')).toHaveLength(1)
  }, 30_000)
})

describe('Motspelsträningen — utspelet', () => {
  it('träkarlen syns inte före utspelet, och alla tretton kort går att spela ut', async () => {
    window.location.hash = '#/motspel/utspel'
    const { container } = render(<App />)
    await screen.findByText(/du spelar ut/i, undefined, { timeout: 20_000 })
    expect(screen.queryByText(/träkarl/i)).not.toBeInTheDocument()
    expect(container.querySelectorAll('[data-spelbart]')).toHaveLength(13)
  }, 30_000)
})
