// @vitest-environment jsdom
// Röktest för TÄVLINGSLÄGET (Beslut B etapp 2, klientfasen): spelskärmen (Play)
// körd med en `tavling`-prop ska (1) visa tävlingsbrickan i stället för
// målväljaren, och (2) vid en klar giv erbjuda "Nästa giv →" som lämnar ett
// resultat till onKlar — aldrig "Ny giv" eller den fria historiken. Frö 705
// passas ut deterministiskt (dealer Syd), vilket ger oss en klar giv snabbt
// utan att spela 13 stick.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { Play } from './Play'
import { gameFromSeed } from './play/useGame'
import type { TavlingSpel } from './play/tavling-mode'
import type { GivResultat } from '../lib/backend/tavling'
import { dealFromSeed } from '../lib/engine/revisor'
import { legalCards, playCard, startPlay, type Contract } from '../lib/engine/play'
import { playsFrom, type SparadTavlingsgiv } from '../lib/engine/resume'
import { saveTavlingPagaende } from '../lib/backend'
import type { ResolvedCall } from '../lib/bidding'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  window.location.hash = ''
})

async function tick() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(700)
  })
}

function boxPassChip(): HTMLButtonElement {
  const chip = screen
    .getAllByRole('button', { name: 'PASS' })
    .find((b) => b.className.includes('h-12'))
  if (!chip) throw new Error('Budlådans PASS-chip saknas')
  return chip as HTMLButtonElement
}

/** Bygg en tävlingsgiv ur ett klientfrö (räcker för UI-flödet — servern levererar
 *  den riktiga given live). onResultat/onNästa/onÖversikt är spioner testet kan
 *  granska. */
function tavlingsSpel(
  seed: number,
  board: number,
  total: number,
  sista: boolean,
  onResultat: (r: GivResultat, inskick: unknown) => void = () => {},
  onNasta: () => void = () => {},
  onOversikt: () => void = () => {},
): TavlingSpel {
  const deal = gameFromSeed(seed).deal
  return { giv: { deal, playSeed: 42 }, nummer: 9, board, total, sista, onResultat, onNasta, onOversikt }
}

describe('Spela kort — tävlingsläget', () => {
  it('visar tävlingsbrickan i stället för målväljaren', () => {
    render(<Play tavling={tavlingsSpel(705, 3, 12, false)} />)
    // Guldbrickan "Dagens MP% · Giv 3/12" ersätter "Mål:"-knappen.
    expect(screen.getByText(/Dagens MP% · Giv 3\/12/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Mål:/ })).not.toBeInTheDocument()
  })

  it('utpassad giv bokförs DIREKT via onResultat och "Nästa giv →" navigerar', async () => {
    const onResultat = vi.fn()
    const onNasta = vi.fn()
    const spel = tavlingsSpel(705, 1, 12, false, onResultat, onNasta)
    // Resultatets board = seriepositionen (tavling.board), inte den slumpade
    // brickan i testfröet. I skarp drift sammanfaller de (server-givar 1..12).
    const board = spel.board
    render(<Play tavling={spel} />)

    // Kör auktionen till utpassning (Syd passar, datorbuden tickar).
    let ended = false
    for (let i = 0; i < 60 && !ended; i++) {
      if (screen.queryByText(/passades ut/)) {
        ended = true
        break
      }
      const pass = boxPassChip()
      if (!pass.disabled) {
        fireEvent.click(pass)
        fireEvent.click(screen.getByRole('button', { name: 'OK' }))
      } else {
        await tick()
      }
    }
    expect(screen.getByText(/passades ut/)).toBeInTheDocument()

    // Resultatet bokförs I SAMMA STUND given passas ut — inte på knappklicket.
    expect(onResultat).toHaveBeenCalledTimes(1)
    expect(onResultat).toHaveBeenCalledWith(
      expect.objectContaining({ board, myTricks: 0, headline: 'Given passades ut' }),
      expect.objectContaining({ board, plays: [] }),
    )

    // Tävling: "Till översikten →" i stället för "Ny giv"/"Spela om given".
    expect(screen.getByRole('button', { name: /Till översikten/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Ny giv/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Spela om given' })).not.toBeInTheDocument()

    // Klick navigerar (bokför inte igen).
    fireEvent.click(screen.getByRole('button', { name: /Till översikten/ }))
    expect(onNasta).toHaveBeenCalledTimes(1)
    expect(onResultat).toHaveBeenCalledTimes(1)
  })

  it('sista given säger "Se ställningen →" i stället för "Nästa giv →"', async () => {
    render(<Play tavling={tavlingsSpel(705, 12, 12, true)} />)
    let ended = false
    for (let i = 0; i < 60 && !ended; i++) {
      if (screen.queryByText(/passades ut/)) {
        ended = true
        break
      }
      const pass = boxPassChip()
      if (!pass.disabled) {
        fireEvent.click(pass)
        fireEvent.click(screen.getByRole('button', { name: 'OK' }))
      } else {
        await tick()
      }
    }
    expect(screen.getByRole('button', { name: /Se ställningen/ })).toBeInTheDocument()
  })
})

// Felrapport #201 (2026-12-28, Green): "Lägg till play again i denna vyn" —
// resultatrutan efter en spelad tävlingsgiv. Knappen ritas bara när
// tävlingssidan erbjuder omspelet (onSpelaIgen = öppna given som övning).
describe('Spela kort — tävlingsläget: "Spela igen" på resultatrutan (#201)', () => {
  const deal = { ...dealFromSeed(11), dealer: 'E' as const, board: 4 }
  const CONTRACT: Contract = { declarer: 'E', strain: 'NT', level: 1 }
  const HISTORY: ResolvedCall[] = [
    { seat: 'E', bid: '1NT' }, { seat: 'S', bid: 'P' }, { seat: 'W', bid: 'P' }, { seat: 'N', bid: 'P' },
  ]
  /** En färdigspelad giv i sparluckan → spelskärmen öppnar direkt på resultatet. */
  function sparaFardigGiv() {
    let s = startPlay(deal, CONTRACT)
    for (let i = 0; i < 52; i++) s = playCard(s, legalCards(s, s.toAct)[0])
    const sparad: SparadTavlingsgiv = { v: 1, nummer: 77, form: 'mp', board: 4, history: HISTORY, phase: 'play', plays: playsFrom(s), undoFloor: 52 }
    saveTavlingPagaende(sparad, 'mp')
  }
  const spel = (extra: Partial<TavlingSpel> = {}): TavlingSpel => ({
    giv: { deal, playSeed: 123 } as TavlingSpel['giv'],
    nummer: 77, form: 'mp', board: 4, total: 12, sista: false,
    onResultat: () => {}, onNasta: () => {}, onOversikt: () => {},
    ...extra,
  })

  it('spelad giv: "Spela igen" står ovanför "Till översikten" och anropar onSpelaIgen', async () => {
    sparaFardigGiv()
    const onSpelaIgen = vi.fn()
    render(<Play tavling={spel({ onSpelaIgen })} />)
    await tick()
    await tick() // resultatrutan kommer efter sista stickets paus
    const igen = screen.getByRole('button', { name: 'Spela igen' })
    const oversikt = screen.getByRole('button', { name: /Till översikten/ })
    expect(igen.compareDocumentPosition(oversikt) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    fireEvent.click(igen)
    expect(onSpelaIgen).toHaveBeenCalledTimes(1)
  })

  it('utan onSpelaIgen ritas ingen omspelsknapp', async () => {
    sparaFardigGiv()
    render(<Play tavling={spel()} />)
    await tick()
    await tick()
    expect(screen.getByRole('button', { name: /Till översikten/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Spela igen' })).not.toBeInTheDocument()
  })
})
