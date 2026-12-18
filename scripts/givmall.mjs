// GIVMALLEN — den enda mallen för att visa en giv för ägaren (ägardirektiv
// 2026-12-18): bordsdiagram med Nord uppe och Syd nere, hp räknade med kod,
// budgivningen i kolumnerna Väst–Nord–Öst–Syd. Samma utseende varje session.
//
//   node scripts/givmall.mjs <issuenummer> [--markera N] [--du S] [--spel]
//   node scripts/givmall.mjs --fil <väg till felrapport-block> [...]
//
// --markera N  pekar ut bud nummer N (1 = givens första bud) med ◄
// --du S       stolen ägaren satt på (standard Syd)
// --spel       skriv även ut sticken
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const flag = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1] }
const fil = flag('--fil')
const nr = args.find((a) => /^\d+$/.test(a) && args[args.indexOf(a) - 1] !== '--markera')
const text = fil ? readFileSync(fil, 'utf8')
  : execFileSync('gh', ['issue', 'view', nr, '--repo', 'PGreen90/Learn-Bridge', '--json', 'body', '-q', '.body'], { encoding: 'utf8' })
const rad = (k) => (text.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm')) ?? [])[1]?.trim() ?? ''

const SEATS = ['N', 'E', 'S', 'W']
const NAMN = { N: 'NORD', E: 'ÖST', S: 'SYD', W: 'VÄST' }
const SYM = { S: '♠', H: '♥', D: '♦', C: '♣' }
const ZON = { none: 'ingen', ns: 'NS', ew: 'ÖV', all: 'alla' }
const HP = { A: 4, K: 3, Q: 2, J: 1 }
const du = (flag('--du') ?? 'S').toUpperCase()

const hand = {}
let summa = 0
for (const s of SEATS) {
  const f = Object.fromEntries(rad(`hand ${s}`).split(/\s+/).map((d) => d.split(':')))
  const kort = ['S', 'H', 'D', 'C'].map((c) => (f[c] === '-' ? '' : f[c] ?? ''))
  const hp = [...kort.join('')].reduce((a, k) => a + (HP[k] ?? 0), 0)
  const antal = kort.join('').length
  if (antal !== 13) throw new Error(`${NAMN[s]} har ${antal} kort`)
  summa += hp
  hand[s] = { hp, rader: ['S', 'H', 'D', 'C'].map((c, i) => `${SYM[c]} ${kort[i].replace(/T/g, '10 ').replace(/([AKQJ2-9])/g, '$1 ').trim() || '—'}`) }
}
if (summa !== 40) throw new Error(`hp summerar till ${summa}, inte 40`)

const rubrik = (s) => `${NAMN[s]} · ${hand[s].hp} hp${s === du ? ' · du' : ''}`
const B = 16 // bredd på en sidokolumn
const mitt = (r) => ' '.repeat(B) + r
const ut = []
ut.push(`Bricka ${rad('bricka')} · Giv: ${NAMN[rad('giv')][0] + NAMN[rad('giv')].slice(1).toLowerCase()} · I zon: ${ZON[rad('zon')] ?? rad('zon')}`, '')
ut.push(mitt(rubrik('N')), ...hand.N.rader.map(mitt), '')
ut.push(rubrik('W').padEnd(2 * B) + rubrik('E'))
hand.W.rader.forEach((r, i) => ut.push(r.padEnd(2 * B) + hand.E.rader[i]))
ut.push('', mitt(rubrik('S')), ...hand.S.rader.map(mitt), '')

// Budgivningen: alltid kolumnerna Väst–Nord–Öst–Syd.
const KOL = ['W', 'N', 'E', 'S']
const snygg = (b) => (b === 'P' ? 'pass' : b.replace(/([CDHS])$/, (m) => SYM[m]).replace('NT', ' sang'))
const bud = rad('budgivning').split(/\s+/).filter(Boolean)
const mark = Number(flag('--markera') ?? 0)
const W = 11
ut.push(KOL.map((s) => (NAMN[s][0] + NAMN[s].slice(1).toLowerCase()).padEnd(W)).join('').trimEnd())
let celler = Array(KOL.indexOf(rad('giv'))).fill('')
bud.forEach((b, i) => celler.push(snygg(b) + (i + 1 === mark ? ' ◄' : '')))
if (rad('kontrakt') === 'pågår') celler.push('?')
for (let i = 0; i < celler.length; i += 4) ut.push(celler.slice(i, i + 4).map((c) => c.padEnd(W)).join('').trimEnd())
const k = rad('kontrakt')
if (k && k !== 'pågår') ut.push('', `Kontrakt: ${k === 'utpassad' ? 'utpassad' : snygg(k.split(' ')[0]) + ' av ' + NAMN[k.split(' ')[1]].toLowerCase()}`)

if (args.includes('--spel')) {
  ut.push('', 'Sticken (utspelaren först, vinnaren sist):')
  for (const m of text.matchAll(/^stick (\d+): (\w) (.*) \((\w)\)$/gm)) {
    const kort = m[3].split(' ').map((c) => SYM[c[0]] + c.slice(1).replace('T', '10'))
    ut.push(`${m[1].padStart(2)}. ${NAMN[m[2]].toLowerCase().padEnd(5)} ${kort.map((c) => c.padEnd(4)).join(' ')} → ${NAMN[m[4]].toLowerCase()}`)
  }
}
console.log(ut.join('\n'))
