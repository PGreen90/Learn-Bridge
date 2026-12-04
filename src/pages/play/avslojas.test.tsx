// @vitest-environment jsdom
// Övergångar B (NU UI/UX 2026-12-04, reel-tips 5 "reveal with masks"): en hand
// som läggs upp MITT I spelet (träkarlen efter utspelet när du försvarar,
// claim-revealens händer) avslöjas med en mask från sin egen sida. En hand som
// är öppen redan när spelet börjar (din egen träkarl Nord) ska INTE animeras —
// och klassen får aldrig dyka upp i efterhand (då skulle den spelas igen).

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { Avslojas } from './hands'

afterEach(cleanup)

describe('Avslojas (hand som läggs upp)', () => {
  it('mitt i spelet: avslöjas från sin egen sida', () => {
    render(<Avslojas fran="w" aktiv><span>Västs högar</span></Avslojas>)
    expect(screen.getByText('Västs högar').parentElement).toHaveClass('avslojas-w')
  })

  it('öppen från start: ingen animation', () => {
    render(<Avslojas fran="n" aktiv={false}><span>Nords kolumner</span></Avslojas>)
    expect(screen.getByText('Nords kolumner').parentElement?.className ?? '').not.toMatch(/avslojas/)
  })

  it('klassen bestäms vid uppläggningen och ändras aldrig efteråt', () => {
    const { rerender } = render(<Avslojas fran="n" aktiv={false}><span>Nord</span></Avslojas>)
    rerender(<Avslojas fran="n" aktiv><span>Nord</span></Avslojas>)
    expect(screen.getByText('Nord').parentElement?.className ?? '').not.toMatch(/avslojas/)
  })
})
