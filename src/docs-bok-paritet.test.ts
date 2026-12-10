// PARITETSVAKTEN (språkplanen §3.4, etapp 5) — de två böckerna kan inte glida isär.
//
// docs/budsystem.md (svenska, ägaren läser den) och docs/budsystem.en.md
// (engelska) ska ha SAMMA struktur i §1–§8: samma ##/###-rubriker i samma
// ordning, med samma paragrafnummer (§4.3b är §4.3b på båda). En regeländring
// som bara skrivs in på svenska — en ny paragraf, en ny underrubrik — stoppar
// alltså publiceringen. Ändringsloggen (§9) finns bara på svenska.
//
// Vakten är trubbig med flit: den kan inte se om en MENING ändrats i bara en bok.
// Arbetsregeln (docs/arbetsrutiner.md) är därför att varje regeländring skrivs in
// i båda böckerna i samma commit.

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

type Rubrik = { niva: number; nummer: string | null }

/** Rubrikerna i §1–§8: nivå (2 = ##, 3 = ###) och ledande paragrafnummer. */
function struktur(md: string): Rubrik[] {
  const ut: Rubrik[] = []
  for (const rad of md.split(/\r?\n/)) {
    const m = /^(#{2,3}) (.*)$/.exec(rad)
    if (!m) continue
    const niva = m[1].length
    const nummer = /^(\d+(?:\.\d+[a-z]?)?)\.?(?:\s|$)/.exec(m[2])?.[1] ?? null
    if (niva === 2 && nummer === '9') break // ändringsloggen — bara på svenska
    ut.push({ niva, nummer })
  }
  return ut
}

const SV = readFileSync('docs/budsystem.md', 'utf8')
const EN = readFileSync('docs/budsystem.en.md', 'utf8')

describe('paritetsvakten: svenska och engelska boken', () => {
  it('samma ##/###-rubriker i samma ordning med samma paragrafnummer', () => {
    const sv = struktur(SV).map((r) => `${'#'.repeat(r.niva)} ${r.nummer ?? '–'}`)
    const en = struktur(EN).map((r) => `${'#'.repeat(r.niva)} ${r.nummer ?? '–'}`)
    expect(en).toEqual(sv)
  })

  it('den engelska boken har ingen ändringslogg och ingen svensk text', () => {
    expect(EN).not.toMatch(/^## 9\./m)
    // Egennamn med å/ä/ö som får stå kvar (konventionsnamn).
    const tillatna = ['Sjöberg']
    const rester = EN.split(/\r?\n/)
      .map((rad, i) => ({ rad: tillatna.reduce((r, ord) => r.split(ord).join(''), rad), nr: i + 1 }))
      .filter(({ rad }) => /[åäöÅÄÖ]/.test(rad))
      .map(({ rad, nr }) => `rad ${nr}: ${rad.trim().slice(0, 100)}`)
    expect(rester).toEqual([])
  })
})
