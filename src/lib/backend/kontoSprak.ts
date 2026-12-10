// Kontots språk (språkplanen etapp 6, grindbeslut D): en inloggad användares
// språkval sparas på KONTOT, så att samma språk gäller på mobil och dator och så
// att Supabases e-postmallar (bekräfta konto, glömt lösenord) kan välja språk.
//
// Var det sparas: i kontots user_metadata (`sprak: 'sv' | 'en'`), inte i en egen
// tabellkolumn. Skälet är e-posten — mallarna når user_metadata som
// `{{ .Data.sprak }}`, men aldrig en kolumn i profiles. Ingen migration behövs.
//
// Reglerna:
// - Vid inloggning (första sessionen per konto och sidladdning): har kontot ett
//   språk vinner det — det följer med till den nya enheten. Saknar kontot språk
//   är det skapat innan engelskan fanns (registreringen sparar alltid språket
//   sedan etapp 6) — då är användaren svensk: svenska skrivs dit och gäller
//   (etapp 7, så en engelsk webbläsare inte byter språk på en svensk medlem).
// - Byter man språk medan man är inloggad skrivs valet till kontot direkt.
// - Pseudospråket (bara i utveckling) rör aldrig kontot.

import type { Session } from '@supabase/supabase-js'
import { SPRAK, aktivtSprak, prenumerera, valjSprak, type AktivKod, type SprakKod } from '../../i18n/sprak'
import { getSupabase } from './supabase'

export type KontoSprakBeslut =
  | { typ: 'inget' }
  | { typ: 'byt-lokalt'; kod: SprakKod }
  | { typ: 'skriv-konto'; kod: SprakKod }
  | { typ: 'byt-och-skriv'; kod: SprakKod }

function arSprakKod(v: unknown): v is SprakKod {
  return SPRAK.some((s) => s.kod === v)
}

/** Kontots sparade språk ur sessionen, eller null om det saknas/är okänt. */
export function kontoSprak(session: Session | null): SprakKod | null {
  const v: unknown = session?.user?.user_metadata?.sprak
  return arSprakKod(v) ? v : null
}

/** Vid inloggning: kontots språk vinner; ett konto utan språk (från före
 *  etapp 6, då appen bara fanns på svenska) får svenska. */
export function beslutVidInloggning(konto: SprakKod | null, aktiv: AktivKod): KontoSprakBeslut {
  if (aktiv === 'pseudo') return { typ: 'inget' }
  if (konto === null) return aktiv === 'sv' ? { typ: 'skriv-konto', kod: 'sv' } : { typ: 'byt-och-skriv', kod: 'sv' }
  return konto === aktiv ? { typ: 'inget' } : { typ: 'byt-lokalt', kod: konto }
}

/** Vid språkbyte medan man är inloggad: valet skrivs till kontot. */
export function beslutVidSprakbyte(konto: SprakKod | null, aktiv: AktivKod): KontoSprakBeslut {
  if (aktiv === 'pseudo' || konto === aktiv) return { typ: 'inget' }
  return { typ: 'skriv-konto', kod: aktiv }
}

// --- Kopplingen (AuthProvider anropar synkaKontoSprak vid varje session) -------

let senaste: Session | null = null
let synkatKonto: string | null = null
let skrivs: SprakKod | null = null

async function skrivKonto(kod: SprakKod): Promise<void> {
  if (skrivs === kod) return
  skrivs = kod
  try {
    const { error } = await getSupabase().auth.updateUser({ data: { sprak: kod } })
    if (error) console.warn('[kontoSprak] kunde inte spara språket på kontot:', error.message)
  } finally {
    skrivs = null
  }
}

function utfor(beslut: KontoSprakBeslut): void {
  if (beslut.typ === 'byt-lokalt') valjSprak(beslut.kod)
  else if (beslut.typ === 'skriv-konto') void skrivKonto(beslut.kod)
  else if (beslut.typ === 'byt-och-skriv') {
    void skrivKonto(beslut.kod) // först: lyssnaren ser då samma kod och hoppar över
    valjSprak(beslut.kod)
  }
}

/** Anropas med varje ny session (inloggning, utloggning, tokenförnyelse). */
export function synkaKontoSprak(session: Session | null): void {
  senaste = session
  const id = session?.user?.id ?? null
  if (id === null) {
    synkatKonto = null
    return
  }
  if (synkatKonto === id) return // redan synkat: senare byten går via lyssnaren
  synkatKonto = id
  utfor(beslutVidInloggning(kontoSprak(session), aktivtSprak()))
}

prenumerera(() => {
  if (!senaste?.user || synkatKonto !== senaste.user.id) return
  utfor(beslutVidSprakbyte(kontoSprak(senaste), aktivtSprak()))
})
