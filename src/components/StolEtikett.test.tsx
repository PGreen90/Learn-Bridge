// @vitest-environment jsdom
// Etikettlagret (äkta väderstreck vid vänner-bordet, ägarönskemål 2027-01-02):
// geometrin är vriden så att du sitter nertill, men varje stolsnamn säger det
// VERKLIGA väderstrecket. Utan lagret (spelbordet, tävlingen) ändras ingenting.

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { Seat } from '../types/bridge'
import type { ResolvedCall } from '../lib/bidding'
import { vridStol, vridTillbaka, vridZon } from '../pages/bord/bord-projektion'
import { AuctionGrid } from './AuctionGrid'
import { CompassPanel } from './CompassPanel'
import { StolEtiketter, VerkligaStolar, stolEtikettFor } from './StolEtikett'

afterEach(cleanup)

const STOLAR: Seat[] = ['N', 'E', 'S', 'W']

/** Kompassens fyra bokstäver i DOM-ordning: uppe, vänster, höger, nere. */
function kompassBokstaver(container: HTMLElement): string[] {
  return Array.from(container.querySelectorAll('.grid-rows-3 > span')).map((e) => e.textContent ?? '')
}

describe('stolEtikettFor — samma vridning som bordets projektion', () => {
  it('verklig/visuell är varandras inverser och följer vridStol/vridTillbaka', () => {
    for (const min of STOLAR) {
      const e = stolEtikettFor(min)
      for (const s of STOLAR) {
        expect(e.visuell(s)).toBe(vridStol(min)(s))
        expect(e.verklig(s)).toBe(vridTillbaka(min)(s))
        expect(e.verklig(e.visuell(s))).toBe(s)
      }
      expect(e.visuell(min)).toBe('S') // jag sitter nertill
    }
  })

  it('zonen: texten visar den verkliga zonen för en vriden zon', () => {
    for (const min of STOLAR) {
      const e = stolEtikettFor(min)
      for (const z of ['none', 'ns', 'ew', 'all'] as const) expect(e.zon(vridZon(min, z))).toBe(z)
    }
  })
})

describe('AuctionGrid under etikettlagret (jag sitter Öst)', () => {
  // Visuella stolar, som bordet skickar dem: jag (Öst) är visuellt Syd och giv.
  const calls: ResolvedCall[] = [{ seat: 'S', bid: '1H', explanation: 'Öppning 1 hjärter.' }]

  it('kolumnerna står fast V–N–Ö–S och mitt bud ligger under Öst', () => {
    render(
      <StolEtiketter minStol="E">
        <AuctionGrid calls={calls} dealer="S" />
      </StolEtiketter>,
    )
    const rubriker = screen.getAllByText(/^(Väst|Nord|Öst|Syd)$/)
    expect(rubriker.map((e) => e.textContent)).toEqual(['Väst', 'Nord', 'Öst', 'Syd'])
    expect(rubriker[2].className).toContain('underline') // Öst är giv
    const rutnat = rubriker[0].parentElement!
    expect(rutnat.children[4 + 2].querySelector('button')).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: '1♥' }))
    expect(screen.getByText(/Förklaring · Öst/)).toBeTruthy()
  })

  it('spelarnamnen står ovanför väderstrecken — given är understruken bara på väderstrecket', () => {
    // Namnen kommer per VISUELL stol, som allt annat vid bordet (jag = 'S').
    render(
      <StolEtiketter minStol="E">
        <AuctionGrid calls={calls} dealer="S" spelare={{ S: 'Patrik', W: 'Anna', N: 'Bot', E: 'Bot' }} />
      </StolEtiketter>,
    )
    const rubriker = screen.getAllByText(/^(Väst|Nord|Öst|Syd)$/)
    // Verkliga stolar V N Ö S: visuellt N, E, S, W.
    expect(rubriker.map((e) => e.textContent)).toEqual(['BotVäst', 'BotNord', 'PatrikÖst', 'AnnaSyd'])
    expect(screen.getByText('Patrik').className).toContain('inline-block') // ärver inte givens understrykning
  })

  it('utan namn: inga namnrader', () => {
    render(<AuctionGrid calls={calls} dealer="S" />)
    expect(screen.getAllByText(/^(Väst|Nord|Öst|Syd)$/).map((e) => e.textContent)).toEqual(['Väst', 'Nord', 'Öst', 'Syd'])
  })

  it('utan lagret: som förut (Syd längst till höger, budet under Syd)', () => {
    render(<AuctionGrid calls={calls} dealer="S" />)
    const rubriker = screen.getAllByText(/^(Väst|Nord|Öst|Syd)$/)
    expect(rubriker.map((e) => e.textContent)).toEqual(['Väst', 'Nord', 'Öst', 'Syd'])
    expect(rubriker[0].parentElement!.children[4 + 3].querySelector('button')).not.toBeNull()
  })

  it('VerkligaStolar nollställer lagret (genomgången ritar verkliga stolar)', () => {
    render(
      <StolEtiketter minStol="E">
        <VerkligaStolar>
          <AuctionGrid calls={calls} dealer="S" />
        </VerkligaStolar>
      </StolEtiketter>,
    )
    const rubriker = screen.getAllByText(/^(Väst|Nord|Öst|Syd)$/)
    expect(rubriker[0].parentElement!.children[4 + 3].querySelector('button')).not.toBeNull()
  })
})

describe('CompassPanel under etikettlagret', () => {
  it('jag sitter Öst: Ö står nertill, och zonraden säger den verkliga zonen', () => {
    // Verkligt: Nord giv, NS i zon → vridet: giv visuellt Öst, zon 'ew'.
    const { container } = render(
      <StolEtiketter minStol="E">
        <CompassPanel dealer={vridStol('E')('N')} board={3} vulnerability={vridZon('E', 'ns')} />
      </StolEtiketter>,
    )
    expect(kompassBokstaver(container)).toEqual(['V', 'S', 'N', 'Ö'])
    expect(screen.getByText('NS i zon')).toBeTruthy()
    // Given (Nord) är markerad där Nord står — till höger om mig.
    expect(screen.getByText('N').className).toContain('underline')
  })

  it('utan lagret: N uppe, S nere', () => {
    const { container } = render(<CompassPanel dealer="N" board={3} vulnerability="ns" />)
    expect(kompassBokstaver(container)).toEqual(['N', 'V', 'Ö', 'S'])
    expect(screen.getByText('NS i zon')).toBeTruthy()
  })
})
