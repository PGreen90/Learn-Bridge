// LÄGEN DÄR STÖRNINGEN INTE ÄNDRAR SYSTEMET — rena auktionsläsare (bara budet,
// aldrig en hand). Delas av beslutstabellen (`auction-decide.ts`) och
// betydelselagret (`auction-meaning.ts`), så båda läser samma sak.

import type { Bid, Seat } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'

const PARTNER: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' }
const same = (a: Seat, b: Seat) => a === b || PARTNER[a] === b
const isBid = (b: string) => /^[1-7](C|D|H|S|NT)$/.test(b)
const STRAIN = ['C', 'D', 'H', 'S', 'NT']
const rank = (b: string) => Number(b[0]) * 5 + STRAIN.indexOf(b.slice(1))

/**
 * Deras färginkliv EFTER svararens bud på vår 2♣ (2♣–P–svar–(inkliv), §7.9):
 * index för inklivet, när det är deras enda aktion. Annars null.
 */
export function inklivEfter2cSvar(history: ResolvedCall[]): { inkliv: number; svar: string; opener: Seat } | null {
  const i = history.findIndex((c) => c.bid !== 'P')
  if (i < 0 || history[i].bid !== '2C') return null
  const [a, svar, inkliv] = history.slice(i + 1)
  if (a?.bid !== 'P' || !svar || !isBid(svar.bid) || !inkliv || !/^[2-4][CDHS]$/.test(inkliv.bid)) return null
  const opener = history[i].seat
  if (history.slice(i + 4).some((c) => !same(c.seat, opener) && c.bid !== 'P')) return null
  return { inkliv: i + 3, svar: svar.bid, opener }
}

/**
 * Auktionen med inklivet läst som PASS, när 2♣-öppnarens bud över det är samma
 * bud som ostört (sang, stöd ett steg upp, efter 2♦ även billigaste egna färgen).
 * Allt därefter ligger över inklivet, så systemet fortsätter oförändrat. Annars
 * null. (Felrapport #137/#141, ägarbeslut 2026-12-08.)
 */
export function stord2cSomOstord(history: ResolvedCall[]): ResolvedCall[] | null {
  const direkt = inklivDirektPå2c(history)
  if (direkt) return direkt
  const l = inklivEfter2cSvar(history)
  const b = l && history[l.inkliv + 1]?.bid
  if (!l || !b || !isBid(b)) return null
  const färg = b.slice(1)
  const billigast = (över: string) => [1, 2, 3, 4, 5].map((n) => `${n}${färg}`).find((x) => rank(x) > rank(över))
  const somOstört =
    l.svar === '2D'
      ? färg === 'NT' || b === billigast('2D')
      : (färg === l.svar.slice(1) && färg !== 'NT' && b === billigast(l.svar)) || (färg === 'NT' && Number(b[0]) >= 3)
  if (!somOstört) return null
  return history.map((c, k) => (k === l.inkliv ? ({ seat: c.seat, bid: 'P' as Bid }) as ResolvedCall : c))
}

/**
 * Inklivet DIREKT på 2♣, svararen passar (svag eller väntande, §7.9) och
 * öppnaren bjuder sin färg billigast — samma bud som efter väntebudet 2♦ — eller
 * 2NT över ett 2-lägesinkliv. Då läses inklivet som pass och svararens pass som
 * 2♦: öppnarens bud är krav och systemet fortsätter som ostört (felrapport #151
 * resten, ägarbeslut 2026-12-16). Annars null.
 */
function inklivDirektPå2c(history: ResolvedCall[]): ResolvedCall[] | null {
  const i = history.findIndex((c) => c.bid !== 'P')
  if (i < 0 || history[i].bid !== '2C') return null
  const [inkliv, p1, p2, b] = history.slice(i + 1)
  if (!inkliv || !/^[23][CDHS]$/.test(inkliv.bid) || p1?.bid !== 'P' || p2?.bid !== 'P' || !b || !isBid(b.bid)) return null
  const opener = history[i].seat
  if (history.slice(i + 5).some((c) => !same(c.seat, opener) && c.bid !== 'P')) return null
  const färg = b.bid.slice(1)
  const billigast = [2, 3, 4].map((n) => `${n}${färg}`).find((x) => rank(x) > rank('2D'))
  const somOstört = färg === 'NT' ? b.bid === '2NT' : b.bid === billigast
  if (!somOstört) return null
  return history.map((c, k) => (k === i + 1 ? ({ seat: c.seat, bid: 'P' as Bid }) as ResolvedCall : k === i + 2 ? ({ seat: c.seat, bid: '2D' as Bid }) as ResolvedCall : c))
}

/**
 * Sangdialogen efter vår negativa dubbling: 1x–(inkliv)–X–P–sang, sedan bara vi.
 * `dubblaren` frågar 4♣ (Gerber) eller bjuder 4NT (kvantitativt); `efter` = våra
 * bud efter sangen. Annars null. (#137/#141 + ägarbeslutet "Gerber överallt där
 * sang är utgång", 2026-10-09.)
 */
export function sangEfterNegativX(history: ResolvedCall[]): { dubblaren: Seat; efter: ResolvedCall[] } | null {
  const i = history.findIndex((c) => c.bid !== 'P')
  const [open, inkliv, x, p, sang] = i < 0 ? [] : history.slice(i)
  if (!open || !/^1[CDHS]$/.test(open.bid) || !inkliv || !/^[1-3][CDHS]$/.test(inkliv.bid)) return null
  if (x?.bid !== 'X' || p?.bid !== 'P' || !sang || !/^[1-3]NT$/.test(sang.bid)) return null
  const rest = history.slice(i + 5)
  if (rest.some((c) => !same(c.seat, open.seat) && c.bid !== 'P')) return null
  return { dubblaren: x.seat, efter: rest.filter((c) => same(c.seat, open.seat)) }
}

/**
 * De DUBBLAR efter vår 1NT–Stayman/överföring–öppnarens svar (2♥–2♠–X): auktionen
 * med deras X lästa som pass, när varje X ligger efter öppnarens svar, de inte
 * bjudit något och vi inte redubblat. Annars null (X av själva 2♣/2♦/2♥ har egna
 * regler). Hål ur felrapporterna #135–#142, 2026-12-08.
 */
export function sangsvarXSomPass(history: ResolvedCall[]): ResolvedCall[] | null {
  const i = history.findIndex((c) => c.bid !== 'P')
  const [öppning, p1, svar, p2, återbud] = i < 0 ? [] : history.slice(i)
  if (öppning?.bid !== '1NT' || p1?.bid !== 'P' || !['2C', '2D', '2H'].includes(svar?.bid) || p2?.bid !== 'P' || !återbud || !isBid(återbud.bid)) return null
  const rest = history.slice(i + 5)
  const deras = rest.filter((c) => !same(c.seat, öppning.seat) && c.bid !== 'P')
  if (!deras.length || deras.some((c) => c.bid !== 'X') || rest.some((c) => c.bid === 'XX')) return null
  return history.map((c) => (deras.includes(c) ? ({ ...c, bid: 'P' as Bid }) as ResolvedCall : c))
}

/**
 * Sidans KONSTGJORDA svar på sin egen naturliga sang (Stayman/Puppet, överföring,
 * lågfärgsfråga, Texas), och Stayman-svarets 2♦/3♦ ("ingen högfärg" resp. Puppet):
 * buden vars färg INTE är bjuden på riktigt. `sida` = en av stolarna som bjöd
 * sang. Sangen = sidans första bud: 1NT (öppning eller inkliv) eller 2NT (öppning
 * eller inkliv över en öppning på 2-läget; över 1-läget är 2NT ovanlig). Bara när
 * nästa hand passade sangen. Tom lista = inget sådant.
 */
export function konstgjordaSangsvar(history: ResolvedCall[], sida: Seat): ResolvedCall[] {
  const öppning = history.find((c) => isBid(c.bid))
  const i = history.findIndex((c) => same(c.seat, sida) && c.bid !== 'P')
  const [sang, p1, svar, p2, återbud] = i < 0 ? [] : history.slice(i)
  if (!öppning || !sang || p1?.bid !== 'P' || !svar) return []
  const ett = sang.bid === '1NT'
  if (!ett && !(sang.bid === '2NT' && (öppning === sang || öppning.bid[0] !== '1'))) return []
  if (!(ett ? ['2C', '2D', '2H', '2S', '4D', '4H'] : ['3C', '3D', '3H', '3S', '4D', '4H']).includes(svar.bid)) return []
  const nej = svar.bid === (ett ? '2C' : '3C') && p2?.bid === 'P' && återbud?.bid === (ett ? '2D' : '3D')
  return nej ? [svar, återbud] : [svar]
}
