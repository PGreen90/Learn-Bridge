// Inkliv över VÅR 2NT-öppning (felrapport #169, ägarbeslut 2026-12-18, §4.3c).
// Motståndaren kliver in med ett färgbud på 3-läget direkt över 2NT (20–21) och
// är sedan tyst. Strukturen — samma tanke som över stört 1NT, men enklare:
//   • X        = minst en fyrkorts högfärg, 5+ hp (ersätter Stayman, inte straff)
//   • 3♥ / 3♠  = femkortsfärg, 5+ hp, krav
//   • 3NT      = till spel
//   • pass     = 0–4 hp
//   • öppnaren väcker med X när inklivet passas runt; svararen tar ut
//     (eller passar för straff med fyra kort i deras färg).
// Allt läses ur auktionen + den egna handen (ärlig inferens).

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { PARTNER, SUIT_OF_LETTER } from './auction-facts'
import { cheapestBidIn, legalCalls, SWE_SYM } from './auction-rules'
import { hcp, lengths } from './hand'
import { side } from './play'
import { tx } from '../../i18n/tx'

export interface Stört2NTLäge {
  opener: Seat
  responder: Seat
  /** Deras färg (bokstav). */
  their: 'C' | 'D' | 'H' | 'S'
  /** Vår sidas bud efter inklivet, i ordning (pass, X och kontraktsbud). */
  ours: string[]
}

/**
 * Är auktionen vår 2NT-öppning + deras färginkliv på 3-läget i direkt sits, med
 * motståndarna tysta därefter? `us` = en stol på öppnarsidan. Läses bara ur buden.
 */
export function stört2NTLäge(history: ResolvedCall[], us: Seat): Stört2NTLäge | null {
  const i = history.findIndex((c) => c.bid !== 'P')
  if (i < 0 || history[i].bid !== '2NT' || side(history[i].seat) !== side(us)) return null
  const inter = history[i + 1]
  if (!inter || !/^3[CDHS]$/.test(inter.bid)) return null
  const rest = history.slice(i + 2)
  if (rest.some((c) => side(c.seat) !== side(us) && c.bid !== 'P')) return null
  const opener = history[i].seat
  return { opener, responder: PARTNER[opener], their: inter.bid[1] as Stört2NTLäge['their'], ours: rest.filter((c) => side(c.seat) === side(us)).map((c) => c.bid) }
}

const MAJORS = ['H', 'S'] as const
const GAME = new Set(['3NT', '4H', '4S'])

/** Budet i strukturen för stolen i tur, eller null (inte vårt läge / utanför strukturen). */
export function stört2NT(hand: Hand, history: ResolvedCall[], seat: Seat): ResolvedCall | null {
  const l = stört2NTLäge(history, seat)
  if (!l) return null
  const p = hcp(hand)
  const len = lengths(hand)
  const n = (s: string) => len[SUIT_OF_LETTER[s] as Suit]
  const legal = legalCalls(history, seat)
  const T = l.their
  const t = SWE_SYM[T]
  const fria = MAJORS.filter((m) => m !== T)
  const say = (bid: string, rule: string, sv: string, en: string): ResolvedCall | null =>
    legal.includes(bid as Bid) ? { seat, bid: bid as Bid, rule, explanation: tx({ sv, en }) } : null
  const o = l.ours
  const key = o.join(' ')

  if (seat === l.responder) {
    // --- Svararens första bud ------------------------------------------------
    if (o.length === 0) {
      if (p <= 4) return say('P', 'pass', `Deras 3${t} över partnerns 2NT och bara ${p} hp → pass (partnern väcker med X).`, `Their 3${t} over partner's 2NT and only ${p} HCP → Pass (partner reopens with a double).`)
      const fem = [...fria].filter((m) => n(m) >= 5).sort((a, b) => n(b) - n(a) || (a === 'S' ? -1 : 1))[0]
      if (fem) {
        const s = SWE_SYM[fem]
        if (legal.includes(`3${fem}` as Bid)) return say(`3${fem}`, 'stört 2NT: femkorts högfärg', `${n(fem)} ${s} och ${p} hp mot 2NT → 3${s} (femkortsfärg, krav: partnern höjer med tre, annars 3NT).`, `${n(fem)} ${s} and ${p} HCP opposite 2NT → 3${s} (five-card suit, forcing: partner raises with three, else 3NT).`)
        if (n(fem) >= 6) return say(`4${fem}`, 'stört 2NT: utgång', `${n(fem)} ${s} och ${p} hp mot 2NT, 3${s} finns inte kvar → 4${s}.`, `${n(fem)} ${s} and ${p} HCP opposite 2NT, 3${s} is gone → 4${s}.`)
      }
      if (fria.some((m) => n(m) >= 4)) return say('X', 'stört 2NT: X visar högfärg', `Deras 3${t} över partnerns 2NT; ${p} hp och fyrkorts högfärg → X (visar minst en fyrkorts högfärg, 5+ hp – inte straff).`, `Their 3${t} over partner's 2NT; ${p} HCP and a four-card major → Double (shows at least one four-card major, 5+ HCP – not penalty).`)
      return say('3NT', 'stört 2NT: 3NT', `${p} hp mot partnerns 20–21 och ingen högfärg att visa → 3NT.`, `${p} HCP opposite partner's 20–21 and no major to show → 3NT.`)
    }
    // --- Efter partnerns svar på min X ---------------------------------------
    if (o.length === 2 && o[0] === 'X') {
      const a = o[1]
      if (a === '3H' || a === '3S') {
        const m = a[1]
        if (n(m) >= 4) return say(`4${m}`, 'stört 2NT: utgång', `Partnern visar fyra ${SWE_SYM[m]} och jag har ${n(m)} → 4${SWE_SYM[m]}.`, `Partner shows four ${SWE_SYM[m]} and I hold ${n(m)} → 4${SWE_SYM[m]}.`)
        if (m === 'H' && n('S') >= 4) return say('3S', 'stört 2NT: rättar till spader', `Min högfärg är spader, inte hjärter → 3♠ (partnern höjer med fyra, annars 3NT).`, `My major is spades, not hearts → 3♠ (partner raises with four, else 3NT).`)
        return say('3NT', 'stört 2NT: 3NT', `Ingen gemensam högfärg → 3NT.`, `No major-suit fit → 3NT.`)
      }
    }
    // --- Uttag på partnerns väckningsdubbling --------------------------------
    if (key === 'P X') {
      if (n(T) >= 4) return say('P', 'pass', `Partnern väcker med X och jag har ${n(T)} kort i deras färg → pass (straff).`, `Partner reopens with a double and I hold ${n(T)} cards in their suit → Pass (penalty).`)
      const hf = [...fria].filter((m) => n(m) >= 4).sort((a, b) => n(b) - n(a))[0]
      const val = hf ?? (['C', 'D', 'H', 'S'] as const).filter((s) => s !== T).sort((a, b) => n(b) - n(a))[0]
      const bid = cheapestBidIn(history, seat, val)
      if (bid) return say(bid, 'stört 2NT: uttag', `Partnern väcker med X → jag tar ut i min längsta färg: ${bid[0]}${SWE_SYM[val]} (svag hand, 0–4 hp).`, `Partner reopens with a double → I take out into my longest suit: ${bid[0]}${SWE_SYM[val]} (weak hand, 0–4 HCP).`)
    }
    // --- Partnern har bjudit utgången ----------------------------------------
    if (o.length >= 2 && o[0] !== 'P' && GAME.has(o[o.length - 1]) && p + 20 < 31) return say('P', 'pass', `Utgången är bjuden → pass.`, `Game is bid → Pass.`)
    return null
  }

  // --- Öppnaren ---------------------------------------------------------------
  if (key === 'P') return say('X', 'stört 2NT: väckning', `Deras 3${t} passas runt till mig med 20–21 hp → X (väckning: partnern tar ut, eller passar med längd i deras färg).`, `Their 3${t} is passed round to me with 20–21 HCP → Double (reopening: partner takes out, or passes with length in their suit).`)
  if (key === 'X') {
    const bud = fria.map((m) => ({ m, bid: cheapestBidIn(history, seat, m) })).find((x) => n(x.m) >= 4 && x.bid)
    if (bud) return say(bud.bid!, 'stört 2NT: svar på X', `Partnerns X visar en fyrkorts högfärg; jag har ${n(bud.m)} ${SWE_SYM[bud.m]} → ${bud.bid![0]}${SWE_SYM[bud.m]}.`, `Partner's double shows a four-card major; I hold ${n(bud.m)} ${SWE_SYM[bud.m]} → ${bud.bid![0]}${SWE_SYM[bud.m]}.`)
    return say('3NT', 'stört 2NT: 3NT', `Partnerns X visar en fyrkorts högfärg; jag har ingen → 3NT.`, `Partner's double shows a four-card major; I have none → 3NT.`)
  }
  if (key === '3H' || key === '3S') {
    const m = key[1]
    if (n(m) >= 3) return say(`4${m}`, 'stört 2NT: utgång', `Partnern visar fem ${SWE_SYM[m]} och jag har ${n(m)} → 4${SWE_SYM[m]}.`, `Partner shows five ${SWE_SYM[m]} and I hold ${n(m)} → 4${SWE_SYM[m]}.`)
    return say('3NT', 'stört 2NT: 3NT', `Partnern visar fem ${SWE_SYM[m]} men jag har bara ${n(m)} → 3NT.`, `Partner shows five ${SWE_SYM[m]} but I hold only ${n(m)} → 3NT.`)
  }
  if (key === 'X 3H 3S') {
    if (n('S') >= 4) return say('4S', 'stört 2NT: utgång', `Partnerns högfärg är spader och jag har ${n('S')} → 4♠.`, `Partner's major is spades and I hold ${n('S')} → 4♠.`)
    return say('3NT', 'stört 2NT: 3NT', `Partnerns högfärg är spader och jag har bara ${n('S')} → 3NT.`, `Partner's major is spades and I hold only ${n('S')} → 3NT.`)
  }
  // Partnern har bjudit utgången eller tagit ut min väckning → pass.
  if (o.length >= 2 && (GAME.has(o[o.length - 1]) || (o[0] === 'P' && o[1] === 'X' && o.length === 3))) return say('P', 'pass', `Partnern har placerat kontraktet → pass.`, `Partner has placed the contract → Pass.`)
  return null
}
