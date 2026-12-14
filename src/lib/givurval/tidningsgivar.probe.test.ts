// TIDNINGSGIVAR-PROBEN (2026-12-13) — poängsätter HANDINMATADE givar (t.ex. ur
// en tidning) med samma mått som stjärntävlingens urval (masterskapsgiv.ts).
// Körs aldrig i vanliga `npm test` (skipIf), bara på begäran:
//
//   PowerShell:  $env:TIDNING='revisor-output/tidningsgivar-1975-02.json'; npx vitest run src/lib/givurval/tidningsgivar.probe.test.ts
//
// Indata: en JSON-fil { givar: [{ id, var, dealer, vul, board, N, E, S, W }] }
// med händerna i parseHand-notation. Givarna ligger medvetet i den gitignorade
// mappen revisor-output/ — källmaterialet ska inte in i repot.
// Utdata: samma filnamn med ändelsen .rapport.txt.
//
// Varje giv poängsätts dels som den står, dels vriden ett kvarts varv (Ö/V blir
// N/S) — människan sitter alltid Syd, och urvalet räknar ned Ö/V:s givar.

import { expect, it } from 'vitest'
import { readFileSync, writeFileSync } from 'node:fs'
import type { Deal, Seat, Vulnerability } from '../../types/bridge'
import { parseHand } from '../bidding'
import { formatHand } from '../felrapport'
import { simulateAuction } from '../engine/contract-target'
import type { Strain } from '../engine/play'
import { computeOracle, getDds } from '../engine/revisor-dds'
import { kontraktText, poangsattGiv, summakoll, vildhetSumma, type DdTabell } from './masterskapsgiv'

const FIL = process.env.TIDNING ?? ''
const SEATS: Seat[] = ['N', 'E', 'S', 'W']
const STRAINS: Strain[] = ['spades', 'hearts', 'diamonds', 'clubs', 'NT']
const SATE: Record<Seat, string> = { N: 'N', E: 'Ö', S: 'S', W: 'V' }
const ZON: Record<Vulnerability, string> = { none: 'ingen', ns: 'N/S', ew: 'Ö/V', all: 'alla' }
// Standardschemat: bricka ur (giv, zon).
const BRICKA: Record<string, number> = {
  'N-none': 1, 'E-ns': 2, 'S-ew': 3, 'W-all': 4, 'N-ns': 5, 'E-ew': 6, 'S-all': 7, 'W-none': 8,
  'N-ew': 9, 'E-all': 10, 'S-none': 11, 'W-ns': 12, 'N-all': 13, 'E-none': 14, 'S-ns': 15, 'W-ew': 16,
}
const NASTA: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' }

interface Rad { id: string; var: string; dealer: Seat; vul: Vulnerability; zonKand: boolean; N: string; E: string; S: string; W: string }

/** Vrider given ett kvarts varv medsols: Västs kort hamnar hos Nord, osv. */
function vrid(d: Deal): Deal {
  const vul: Vulnerability = d.vulnerability === 'ns' ? 'ew' : d.vulnerability === 'ew' ? 'ns' : d.vulnerability
  const dealer = NASTA[d.dealer]
  return {
    id: d.id + '-vriden',
    hands: { N: d.hands.W, E: d.hands.N, S: d.hands.E, W: d.hands.S },
    dealer,
    vulnerability: vul,
    board: BRICKA[`${dealer}-${vul}`],
  }
}

it.skipIf(!FIL)('tidningsgivar: summakoll + stjärnpoäng', { timeout: 0 }, async () => {
  const data = JSON.parse(readFileSync(FIL, 'utf8')) as { kalla: string; givar: Rad[] }
  const dds = await getDds()
  const ut: string[] = [`=== ${data.kalla} — ${data.givar.length} givar ===`, '']
  const sammanfattning: string[] = []
  const roda: string[] = []

  const matt = (deal: Deal) => {
    const oracle = computeOracle(dds, deal)
    const dd = Object.fromEntries(
      SEATS.map((s) => [s, Object.fromEntries(STRAINS.map((st) => [st, oracle.solve(s, st) ?? 0]))]),
    ) as DdTabell
    const calls = simulateAuction(deal)
    const poang = poangsattGiv({ deal, dd, parNS: oracle.parNS, auktion: calls })
    return { oracle, dd, calls, poang }
  }

  for (const g of data.givar) {
    const deal: Deal = {
      id: g.id,
      hands: { N: parseHand(g.N), E: parseHand(g.E), S: parseHand(g.S), W: parseHand(g.W) },
      dealer: g.dealer,
      vulnerability: g.vul,
      board: BRICKA[`${g.dealer}-${g.vul}`],
    }
    const koll = summakoll(deal)
    if (!koll.ok) {
      const alla = SEATS.flatMap((s) => deal.hands[s].map((c) => c.suit + c.rank))
      const dubbla = alla.filter((k, i) => alla.indexOf(k) !== i)
      ut.push(`!!! ${g.id}: SUMMAKOLL RÖD — kort/hand ${SEATS.map((s) => deal.hands[s].length).join('/')}, dubbletter: ${dubbla.join(' ') || '-'}`, '')
    }
    if (!koll.ok) { roda.push(g.id); continue }
    const { hp } = koll

    const a = matt(deal)
    const b = matt(vrid(deal))
    ut.push(`--- ${g.id} · ${g.var} ---`)
    ut.push(`  giv ${SATE[g.dealer]} · zon ${ZON[g.vul]}${g.zonKand ? '' : ' (zonen står INTE i källan — antagen)'}`)
    for (const s of SEATS) ut.push(`  ${SATE[s]}  ${formatHand(deal.hands[s]).padEnd(34)} ${String(hp[s]).padStart(2)} hp`)
    ut.push(`  summa ${SEATS.reduce((x, s) => x + hp[s], 0)} hp · N/S ${hp.N + hp.S} · Ö/V ${hp.E + hp.W} · vildhet ${vildhetSumma(deal)}`)
    ut.push(`  DD-stick (♠ ♥ ♦ ♣ NT): ${SEATS.map((s) => `${SATE[s]} ${STRAINS.map((st) => a.dd[s][st]).join('/')}`).join('  ·  ')}`)
    ut.push(`  DD-par: ${a.oracle.parContracts.join(' | ')} = ${a.oracle.parNS} för N/S`)
    for (const [namn, m] of [['SOM DEN STÅR', a], ['VRIDEN (Ö/V → N/S)', b]] as const) {
      ut.push(`  ${namn}: ${m.poang.total.toFixed(1)} poäng · typ ${m.poang.typEtikett}`)
      ut.push(`    bottarna: ${m.calls.map((c) => c.bid).join(' ')} → ${kontraktText(m.poang.botKontrakt)} = ${m.poang.botNS} för N/S (DD)`)
      for (const d of m.poang.delar)
        if (d.poang > 0) ut.push(`    ${d.poang.toFixed(1).padStart(5)} / ${String(d.vikt).padStart(2)}  ${d.etikett}: ${d.forklaring}`)
    }
    ut.push('')
    sammanfattning.push(
      `${g.id.padEnd(3)} ${a.poang.total.toFixed(0).padStart(3)} ${b.poang.total.toFixed(0).padStart(3)}  N/S ${String(hp.N + hp.S).padStart(2)} hp  par ${String(a.oracle.parNS).padStart(6)}  ${a.poang.typEtikett.slice(0, 28).padEnd(28)} ${g.var}`,
    )
  }
  // TOLVAN: valda givar lagda på bricka 1–12 (giv + zon enligt standardschemat),
  // vridna k kvartsvarv så att huvudpersonen sitter Syd.
  const tolva = (data as { tolva?: { board: number; id: string; k: number }[] }).tolva ?? []
  const tolvUt: object[] = []
  if (tolva.length) ut.push('=== TOLVAN (bricka · giv · zon enligt standardschemat) ===', '')
  for (const t of tolva) {
    const g = data.givar.find((x) => x.id === t.id)!
    let d: Deal = { id: g.id, hands: { N: parseHand(g.N), E: parseHand(g.E), S: parseHand(g.S), W: parseHand(g.W) }, dealer: g.dealer, vulnerability: g.vul, board: 1 }
    for (let i = 0; i < t.k; i++) d = vrid(d)
    const [dealer, vul] = Object.entries(BRICKA).find(([, b]) => b === t.board)![0].split('-') as [Seat, Vulnerability]
    const kallGiv = d.dealer, kallZon = d.vulnerability
    d = { ...d, id: 'tolva-' + t.board, dealer, vulnerability: vul, board: t.board }
    const koll = summakoll(d)
    if (!koll.ok) roda.push('tolva ' + t.board)
    const m = matt(d)
    ut.push('--- Bricka ' + t.board + ' · ' + g.id + ' · ' + g.var + ' ---')
    ut.push('  giv ' + SATE[dealer] + ' · zon ' + ZON[vul] + ' (källan efter vridning: giv ' + SATE[kallGiv] + ', zon ' + (g.zonKand ? ZON[kallZon] : 'okänd') + ')')
    for (const s of SEATS) ut.push('  ' + SATE[s] + '  ' + formatHand(d.hands[s]).padEnd(34) + ' ' + String(koll.hp[s]).padStart(2) + ' hp')
    ut.push('  summa ' + SEATS.reduce((x, s) => x + koll.hp[s], 0) + ' hp · N/S ' + (koll.hp.N + koll.hp.S) + ' · Ö/V ' + (koll.hp.E + koll.hp.W))
    ut.push('  DD-stick (♠ ♥ ♦ ♣ NT): ' + SEATS.map((s) => SATE[s] + ' ' + STRAINS.map((st) => m.dd[s][st]).join('/')).join('  ·  '))
    ut.push('  DD-par: ' + m.oracle.parContracts.join(' | ') + ' = ' + m.oracle.parNS + ' för N/S')
    ut.push('  bottarna: ' + m.calls.map((c) => c.bid).join(' ') + ' → ' + kontraktText(m.poang.botKontrakt) + ' = ' + m.poang.botNS + ' för N/S (DD)')
    ut.push('  poäng ' + m.poang.total.toFixed(1) + ' · typ ' + m.poang.typEtikett, '')
    tolvUt.push({ board: t.board, kalla: g.id, dealer, vulnerability: vul, hands: Object.fromEntries(SEATS.map((s) => [s, formatHand(d.hands[s])])), hp: koll.hp, parNS: m.oracle.parNS, poang: Math.round(m.poang.total) })
  }
  if (tolva.length) writeFileSync(FIL.replace(/\.json$/, '.tolva.json'), JSON.stringify(tolvUt, null, 1), 'utf8')
  ut.push('=== SAMMANFATTNING (id · poäng som den står · vriden) ===', ...sammanfattning)
  if (roda.length) ut.unshift('RÖDA I SUMMAKOLLEN: ' + roda.join(', '), '')
  writeFileSync(FIL.replace(/\.json$/, '.rapport.txt'), ut.join('\n'), 'utf8')
  expect(roda, 'givar som inte går ihop').toEqual([])
})
