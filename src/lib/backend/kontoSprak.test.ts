// Kontots språk (etapp 6): reglerna för när kontot vinner och när det skrivs.

import { describe, expect, it, vi, beforeEach } from 'vitest'
import type { Session } from '@supabase/supabase-js'

const updateUser = vi.fn(async (_a: unknown) => ({ error: null }))
vi.mock('./supabase', () => ({ getSupabase: () => ({ auth: { updateUser } }) }))

import { beslutVidInloggning, beslutVidSprakbyte, kontoSprak, synkaKontoSprak } from './kontoSprak'
import { _sattSprakForTest, aktivtSprak, valjSprak } from '../../i18n/sprak'

function session(id: string, sprak?: unknown): Session {
  return { user: { id, user_metadata: sprak === undefined ? {} : { sprak } } } as unknown as Session
}

describe('kontots språk: besluten', () => {
  it('kontot vinner vid inloggning', () => {
    expect(beslutVidInloggning('en', 'sv')).toEqual({ typ: 'byt-lokalt', kod: 'en' })
    expect(beslutVidInloggning('sv', 'sv')).toEqual({ typ: 'inget' })
  })
  it('konto utan språk (från före etapp 6) är svenskt — också på en engelsk enhet', () => {
    expect(beslutVidInloggning(null, 'sv')).toEqual({ typ: 'skriv-konto', kod: 'sv' })
    expect(beslutVidInloggning(null, 'en')).toEqual({ typ: 'byt-och-skriv', kod: 'sv' })
  })
  it('byte medan inloggad skrivs till kontot', () => {
    expect(beslutVidSprakbyte('sv', 'en')).toEqual({ typ: 'skriv-konto', kod: 'en' })
    expect(beslutVidSprakbyte('en', 'en')).toEqual({ typ: 'inget' })
  })
  it('pseudospråket rör aldrig kontot', () => {
    expect(beslutVidInloggning(null, 'pseudo')).toEqual({ typ: 'inget' })
    expect(beslutVidSprakbyte('sv', 'pseudo')).toEqual({ typ: 'inget' })
  })
  it('okänt värde på kontot räknas som inget språk', () => {
    expect(kontoSprak(session('a', 'xx'))).toBeNull()
    expect(kontoSprak(session('a', 'en'))).toBe('en')
    expect(kontoSprak(null)).toBeNull()
  })
})

describe('kontots språk: kopplingen', () => {
  beforeEach(() => {
    updateUser.mockClear()
    synkaKontoSprak(null)
    _sattSprakForTest('sv')
  })

  it('kontots språk står fast oavsett webbläsare: svenskt konto på engelsk enhet blir svenska', () => {
    valjSprak('en') // t.ex. engelsk webbläsare eller ?lang=en
    synkaKontoSprak(session('u5', 'sv'))
    expect(aktivtSprak()).toBe('sv')
    expect(updateUser).not.toHaveBeenCalled()
  })

  it('inloggning på konto med engelska byter enheten till engelska', () => {
    synkaKontoSprak(session('u1', 'en'))
    expect(aktivtSprak()).toBe('en')
    expect(updateUser).not.toHaveBeenCalled()
  })

  it('gammalt konto utan språk får svenska sparat', () => {
    synkaKontoSprak(session('u2'))
    expect(updateUser).toHaveBeenCalledWith({ data: { sprak: 'sv' } })
  })

  it('gammalt konto utan språk på en engelsk enhet: enheten byter till svenska, kontot skrivs en gång', () => {
    valjSprak('en')
    synkaKontoSprak(session('u4'))
    expect(aktivtSprak()).toBe('sv')
    expect(updateUser).toHaveBeenCalledTimes(1)
    expect(updateUser).toHaveBeenCalledWith({ data: { sprak: 'sv' } })
  })

  it('språkbyte efter inloggningen sparas på kontot, tokenförnyelse byter inte tillbaka', () => {
    synkaKontoSprak(session('u3', 'sv'))
    valjSprak('en')
    expect(updateUser).toHaveBeenCalledWith({ data: { sprak: 'en' } })
    // Samma konto igen (t.ex. tokenförnyelse innan metadata hunnit uppdateras):
    synkaKontoSprak(session('u3', 'sv'))
    expect(aktivtSprak()).toBe('en')
  })

  it('utloggad: språkbyte rör inget konto', () => {
    valjSprak('en')
    expect(updateUser).not.toHaveBeenCalled()
  })
})
