// ENGELSKA GRANSKNINGEN (språkplanen etapp 4) — granskningsytan per familj.
//
// Motorn budar givar på svenska och på engelska; för varje bud vars regel hör
// till de valda familjerna (regelnamn/<fil>.ts) skrivs svensk och engelsk
// förklaring ur SAMMA auktion bredvid varandra — ett exempel per
// förklaringsmall. Bara mallar som är helt översatta tas med (texter som
// kommer ur en ännu inte översatt fil hoppas över).
//
// Kör (PowerShell):
//   $env:ENGELSKA_GRANSKNING='rebids,responder-rebids'; npx vitest run src/lib/engine/engelska-granskning.probe.test.ts
// Utdata: revisor-output/engelska-granskning-<första familjen>.md
import { expect, it } from 'vitest'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dealFromSeed, botAuction } from './revisor'
import { _sattSprakForTest } from '../../i18n/sprak'
import { regelRubrik } from './regelnamn'

const VAL = process.env.ENGELSKA_GRANSKNING
const N = Number(process.env.SVEP_N ?? 1500)
const SVENSKA = /[åäöÅÄÖ]/

it.skipIf(!VAL)('engelska granskningen', async () => {
  const familjer = VAL!.split(',').map((s) => s.trim())
  const regler = new Set<string>()
  for (const f of familjer) {
    const mod = (await import(`./regelnamn/${f}.ts`)) as Record<string, Record<string, string>>
    for (const tabell of Object.values(mod)) Object.keys(tabell).forEach((r) => regler.add(r))
  }
  const olika: string[] = []
  const sett = new Map<string, { sv: string; en: string; rub: string; auk: string; seed: number }>()
  for (let seed = 1; seed <= N; seed++) {
    _sattSprakForTest('sv')
    const sv = botAuction(dealFromSeed(seed))
    _sattSprakForTest('en')
    const en = botAuction(dealFromSeed(seed))
    if (!sv || !en) continue
    // Språket får aldrig röra logiken: samma bud och samma regelnamn.
    const svLogik = sv.map((c) => `${c.bid} ${c.rule ?? ''}`).join(' | ')
    const enLogik = en.map((c) => `${c.bid} ${c.rule ?? ''}`).join(' | ')
    if (svLogik !== enLogik) olika.push(`frö ${seed}:
  sv ${svLogik}
  en ${enLogik}`)
    sv.forEach((c, i) => {
      if (!c.rule || !regler.has(c.rule) || !c.explanation) return
      const enText = en[i].explanation ?? ''
      if (SVENSKA.test(enText)) return
      const nyckel = c.rule + '|' + c.explanation.replace(/\d+/g, '#').replace(/[♣♦♥♠]/g, '◆')
      if (sett.has(nyckel)) return
      _sattSprakForTest('en')
      const rub = regelRubrik(c.rule)
      sett.set(nyckel, { sv: c.explanation, en: enText, rub, auk: sv.slice(0, i + 1).map((x) => x.bid).join(' '), seed })
    })
  }
  _sattSprakForTest('sv')
  const rader = [...sett.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  const huvud =
    `# Engelska budförklaringar — ${familjer.join(', ')}\n\n` +
    `Granskningsytan för etapp 4 (språkplanen). Regelnamnet → *engelsk rubrik*, auktionen fram till budet (frö), ` +
    `svensk och engelsk förklaring ur samma giv. Ett exempel per förklaringsmall.\n\n`
  const kropp = rader.map(([k, v]) => `### ${k.split('|')[0]} → *${v.rub}*\n\`${v.auk}\` (frö ${v.seed})\n- 🇸🇪 ${v.sv}\n- 🇺🇸 ${v.en}\n`)
  mkdirSync('revisor-output', { recursive: true })
  writeFileSync(`revisor-output/engelska-granskning-${familjer[0]}.md`, huvud + kropp.join('\n'))
  console.log(`ENGELSKA GRANSKNINGEN: ${rader.length} mallar`)
  expect(olika, 'bud/regelnamn skiljer sig mellan språken').toEqual([])
}, 900_000)
