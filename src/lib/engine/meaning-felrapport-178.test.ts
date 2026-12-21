// Felrapport #178 (ThomasS45, 2026-12-20): budförklaringarna för den starka
// dubblarens återbud. Efter (1♣)–X–(P)–1♠–(P) visade budlådan allmänna
// reservtexter: 1NT "6–11 hp", 2NT "~11–12 inbjudan", 3♥ "6+ kort, ~7–10 hp" och
// ny färg "krav". Betydelsen ska följa motorns egna regler (§7.3):
// sang med stopp 17–19 / 20–21 / 22+, egen färg 17+ (ej krav), hopp 20+.
import { describe, expect, it } from 'vitest'
import type { Bid, Seat } from '../../types/bridge'
import { seatAt, type ResolvedCall } from '../bidding'
import { meaningOf } from './auction-meaning'

const m = (dealer: Seat, bud: string) => {
  const h = bud.split(' ').map((b, i) => ({ seat: seatAt(dealer, i), bid: b as Bid }) as ResolvedCall)
  return meaningOf(h, h.length - 1)
}

describe('den starka dubblarens återbud förklaras rätt (felrapport #178)', () => {
  it('1NT = 17–19 med stopp, inte 6–11', () => {
    const t = m('E', '1C X P 1S P 1NT')
    expect(t.rule).toBe('stark dubblare: fortsätter')
    expect(t.text).toContain('17–19')
    expect(t.text).not.toContain('6–11')
  })
  it('2NT = 20–21, 3NT = 22+', () => {
    expect(m('E', '1C X P 1S P 2NT').text).toContain('20–21')
    expect(m('E', '1C X P 1S P 2NT').text).not.toContain('11–12')
    expect(m('E', '1C X P 1S P 3NT').text).toContain('22+')
  })
  it('när 2NT är billigaste sang (svar på 2-läget) visar det 17–21', () => {
    expect(m('E', '1S X P 2C P 2NT').text).toContain('17–21')
  })
  it('egen färg billigast = 17+, starkt men INTE krav', () => {
    const t = m('E', '1C X P 1S P 2H')
    expect(t.rule).toBe('starkt återbud')
    expect(t.text).toContain('17+')
    expect(t.text).toContain('inte krav')
  })
  it('hopp i egen färg = 20+, inte en svag långfärg', () => {
    const t = m('E', '1C X P 1S P 3H')
    expect(t.rule).toBe('starkt återbud (hopp)')
    expect(t.text).toContain('20+')
    expect(t.text).not.toContain('7–10')
  })
})
