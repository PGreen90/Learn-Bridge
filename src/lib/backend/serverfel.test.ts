// Klientens sida av serverns felkoder (språkplanen §3.3): koden visas på
// användarens språk; saknas den visas serverns text, annars statusen.

import { afterEach, describe, expect, it } from 'vitest'
import { _sattSprakForTest } from '../../i18n/sprak'
import { serverFelText } from './serverfel'

afterEach(() => _sattSprakForTest('sv'))

describe('serverFelText', () => {
  it('svenska: koden ger samma text som serverns gamla fält', () => {
    expect(serverFelText({ ok: false, kod: 'redan-vid-bord', fel: 'Du sitter redan vid ett bord — lämna det först' })).toBe(
      'Du sitter redan vid ett bord — lämna det först',
    )
  })

  it('engelska: koden översätts, oavsett serverns svenska text', () => {
    _sattSprakForTest('en')
    expect(serverFelText({ ok: false, kod: 'redan-vid-bord', fel: 'Du sitter redan vid ett bord — lämna det först' })).toBe(
      'You are already sitting at a table — leave it first',
    )
    expect(serverFelText({ ok: false, kod: 'ogiltig-session', fel: 'Ogiltig session' })).toBe('Invalid session')
  })

  it('dynamisk kod: parametrarna fyller i meningen', () => {
    _sattSprakForTest('en')
    expect(serverFelText({ ok: false, kod: 'fullt', fel: 'Fullt …', param: { max: 20 } })).toBe(
      'Full right now — at most 20 tables at a time. Try again in a while.',
    )
    // Utan parametrar: hellre serverns färdiga mening än en trasig.
    expect(serverFelText({ ok: false, kod: 'fullt', fel: 'Fullt just nu' })).toBe('Fullt just nu')
  })

  it('okänd kod eller ingen kod → serverns text', () => {
    _sattSprakForTest('en')
    expect(serverFelText({ ok: false, kod: 'finns-inte', fel: 'Okänd handling' })).toBe('Okänd handling')
    expect(serverFelText({ ok: false, fel: 'Okänd handling' })).toBe('Okänd handling')
  })

  it('ingen text alls → statusen, annars ett allmänt fel (på aktivt språk)', () => {
    expect(serverFelText(null, 502)).toBe('Servern svarade 502.')
    _sattSprakForTest('en')
    expect(serverFelText(null, 502)).toBe('The server responded 502.')
    expect(serverFelText(undefined)).not.toMatch(/[åäö]/)
  })
})
