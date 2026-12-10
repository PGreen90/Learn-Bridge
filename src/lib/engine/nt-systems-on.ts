// SYSTEMS ON EFTER VÅRT 1NT I KONKURRENS (ägarens spec 2026-09-18, felrapport
// #77 — docs/1nt-systems-on-plan.md; systemboken §7.5). EN struktur mot ALLA
// inkliv i direkt sits (naturliga som konstgjorda):
//   • deras X        → systems on helt; XX = värden 8+ (jämn hand)
//   • deras 2♣       → X = Stayman (stulet bud), i övrigt systems on
//   • deras 2♦       → X = överföring till hjärter (stulet bud); Stayman tappad
//   • deras 2♥/2♠    → X = 8+ med fyrkorts (andra) högfärg; 3♦→♥ / 3♥→♠ med
//                      5+ kort och 8+; 2♠ över 2♥ = MSS; svag hand passar
//   • jämn hand      → 2NT (8–9) / 3NT (10+) med stopp, annars pass först och
//                      straff-X i andra ronden
// Öppnaren svarar stulet bud som ostört, svarar värde-X:et med fit på lägsta
// nivå / annars 2NT-3NT, fullföljer 3-lägesöverföringen med bara 3M, och
// återöppnar bara med 5+ högfärg på 2-läget.
//
// Modulen läser BUDEN, aldrig regelnamnet på partnerns bud — så den fungerar
// lika när en människa sitter på platsen. Ärlig inferens: bara egen hand +
// auktionen. Fjärde hands inblandning efter svararens bud ligger utanför (null).

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { parseContractBid, PARTNER, SUIT_OF_LETTER, type AuctionFacts } from './auction-facts'
import { cheapestBidIn, legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { trapPassHolding } from './contested-continuations'
import { hcp, lengths } from './hand'
import { hasStopper } from './overcalls'
import { ntResponseRule } from './overcall-continuations'
import { side } from './play'
import { openerRebidAfter1NTResponse, openerThirdBidIn1NTAuction } from './rebids'
import { responderRebidIn1NTAuction } from './responder-rebids'
import { respondTo1NT } from './responses-nt'
import type { ResponseResult } from './responses'
import { tx, type Flersprak } from '../../i18n/tx'

const NEXT: Record<Seat, Seat> = { N: 'E', E: 'S', S: 'W', W: 'N' }
const STRAIN_ORD: Record<string, number> = { C: 0, D: 1, H: 2, S: 3, NT: 4 }
/** Budets höjd som tal (nivå·5 + färgrang) — för "över/under deras bud". */
const ord = (bid: string): number => {
  const cb = parseContractBid(bid as Bid)
  return cb ? cb.level * 5 + STRAIN_ORD[cb.strain] : -1
}
const sym = (s: Suit) => SWE_SYM[letterOfSuit(s)]

// ---------------------------------------------------------------------------
// Svararens FÖRSTA bud
// ---------------------------------------------------------------------------

/**
 * Svararens svar när vårt 1NT störts i direkt sits. `theirCall` = 'X' eller ett
 * 2-lägesbud ('2C'/'2D'/'2H'/'2S').
 */
export function systemsOnResponse(hand: Hand, theirCall: string): ResponseResult {
  const u = respondTo1NT(hand) // vad jag hade bjudit ostört
  const p = hcp(hand)
  const len = lengths(hand)
  const pass = (why: Flersprak): ResponseResult => ({ call: 'P', rule: 'pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })
  const svagHand: Flersprak = { sv: 'svag hand', en: 'weak hand' }
  const naturligSang = u.call === '2NT' || u.call === '3NT'

  // --- Deras X: hela systemet står kvar; XX = värden med jämn hand. --------
  if (theirCall === 'X') {
    if (naturligSang) {
      return { call: 'XX', rule: 'straff/värden', explanation: tx({ sv: '8+ hp, jämn hand mitt emot 15–17 → XX (värden; vi äger given).', en: '8+ HCP, balanced hand opposite 15–17 → XX (values; the hand is ours).' }) }
    }
    return u.call === 'P' ? pass(svagHand) : { ...u, explanation: tx({ sv: `${u.explanation} (systems on över deras X)`, en: `${u.explanation} (systems on over their X)` }) }
  }

  const theirSuit = SUIT_OF_LETTER[theirCall[1]]
  const stopp = hasStopper(hand, theirSuit)
  /** Jämna vägen: sang med trolig stopp, annars pass (straff-X i andra ronden). */
  const jamnaVagen = (): ResponseResult => {
    if (p >= 10 && stopp) return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `10+ hp med stopp i ${sym(theirSuit)} → 3NT (till spel).`, en: `10+ HCP with a ${sym(theirSuit)} stopper → 3NT (to play).` }) }
    if (p >= 8 && stopp) return { call: '2NT', rule: '2NT inbjudan', explanation: tx({ sv: `8–9 hp med stopp i ${sym(theirSuit)} → 2NT (inbjudan).`, en: `8–9 HCP with a ${sym(theirSuit)} stopper → 2NT (invitational).` }) }
    return p >= 8
      ? pass({ sv: `värden men inget stopp i ${sym(theirSuit)} och inget systembud — avvaktar (straff-X i andra ronden)`, en: `values but no ${sym(theirSuit)} stopper and no system bid — waiting (penalty X in the second round)` })
      : pass(svagHand)
  }

  // Texas står alltid kvar (4♦/4♥ ligger över varje 2-lägesbud) — men aldrig IN i deras färg.
  if (u.rule === 'Texas') {
    const mal: Suit = u.call === '4D' ? 'hearts' : 'spades'
    if (mal !== theirSuit) return { ...u, explanation: tx({ sv: `${u.explanation} (systems on över deras ${prettyBid(theirCall as Bid)})`, en: `${u.explanation} (systems on over their ${prettyBid(theirCall as Bid)})` }) }
  }

  // --- Deras 2♥/2♠: X = 8+ med fyrkorts högfärg, överföring på 3-läget. -----
  if (theirSuit === 'hearts' || theirSuit === 'spades') {
    const annan: Suit = theirSuit === 'hearts' ? 'spades' : 'hearts'
    if (len[annan] >= 5) {
      if (p < 8) return pass({ sv: `5+ ${sym(annan)} men under 8 hp (överföringen på 3-läget kräver 8+)`, en: `5+ ${sym(annan)} but under 8 HCP (the 3-level transfer requires 8+)` })
      const call = annan === 'hearts' ? '3D' : '3H'
      return {
        call, rule: 'överföring på 3-läget (stört 1NT)',
        explanation: tx({ sv: `5+ ${sym(annan)} och 8+ hp → ${prettyBid(call as Bid)} (överföring till ${sym(annan)}; stayman/2-lägesöverföringen gick förlorad).`, en: `5+ ${sym(annan)} and 8+ HCP → ${prettyBid(call as Bid)} (transfer to ${sym(annan)}; Stayman and the 2-level transfer were lost).` }),
      }
    }
    if (len[annan] === 4 && p >= 8) {
      return {
        call: 'X', rule: 'värde-X med högfärg (stört 1NT)',
        explanation: tx({ sv: `8+ hp med fyrkorts ${sym(annan)} → X (värden + fyrkorts högfärg; öppnaren svarar med fit eller sang).`, en: `8+ HCP with four ${sym(annan)} → X (values + a 4-card major; opener answers with a fit or notrump).` }),
      }
    }
    // Systembud som fortfarande ligger över deras bud och inte krockar med 3♦/3♥.
    if (u.call !== 'P' && !naturligSang && ord(u.call) > ord(theirCall) && u.call !== '3D' && u.call !== '3H') return u
    return jamnaVagen()
  }

  // --- Deras 2♣/2♦: stulet bud. ---------------------------------------------
  if (u.call === 'P') return pass(svagHand)
  if (u.call === theirCall) {
    return theirCall === '2C'
      ? { call: 'X', rule: 'stulet bud: Stayman', explanation: tx({ sv: 'De bjöd min Stayman (2♣) → X = Stayman (stulet bud), frågar efter fyrkorts högfärg.', en: 'They bid my Stayman (2♣) → X = Stayman (stolen bid), asks for a 4-card major.' }) }
      : { call: 'X', rule: 'stulet bud: överföring', explanation: tx({ sv: 'De bjöd min överföring (2♦) → X = överföring till ♥ (stulet bud, 5+ ♥).', en: 'They bid my transfer (2♦) → X = transfer to ♥ (stolen bid, 5+ ♥).' }) }
  }
  if (ord(u.call) < ord(theirCall)) {
    // Tappat bud = Stayman under deras 2♦. Femkorts högfärg visas med överföring
    // i stället; annars jämna vägen (ingen fyrkortsfråga över 2♦).
    if (len.spades >= 5) return { call: '2H', rule: 'Jacoby-transfer', explanation: tx({ sv: '5+ ♠ → 2♥ (överföring; Stayman gick förlorad under deras 2♦).', en: '5+ ♠ → 2♥ (transfer; Stayman was lost under their 2♦).' }) }
    if (len.hearts >= 5) return { call: 'X', rule: 'stulet bud: överföring', explanation: tx({ sv: '5+ ♥ → X = överföring till ♥ (stulet bud; Stayman gick förlorad under deras 2♦).', en: '5+ ♥ → X = transfer to ♥ (stolen bid; Stayman was lost under their 2♦).' }) }
    return jamnaVagen()
  }
  if (naturligSang) return jamnaVagen()
  return u
}

// ---------------------------------------------------------------------------
// Läget: vårt 1NT, deras inkliv i direkt sits, svararens bud
// ---------------------------------------------------------------------------

interface Lage {
  opener: Seat
  inter: ResolvedCall // deras X / 2-lägesbud direkt över 1NT
  resp: ResolvedCall // svararens första bud (kan vara P)
  after: ResolvedCall[] // allt efter svararens bud
}

function lage(f: AuctionFacts): Lage | null {
  const open = f.opening
  if (!open || open.strain !== 'NT' || open.level !== 1 || !f.weOpened) return null
  const h = f.history
  const i = h.findIndex((c) => c.seat === open.seat && c.bid === '1NT')
  if (i < 0 || h.length < i + 3) return null
  const inter = h[i + 1]
  const resp = h[i + 2]
  if (inter.seat !== NEXT[open.seat] || resp.seat !== PARTNER[open.seat]) return null
  if (inter.bid !== 'X' && !/^2[CDHS]$/.test(inter.bid)) return null
  return { opener: open.seat, inter, resp, after: h.slice(i + 3) }
}

/** Deras inkliv direkt över vårt 1NT är SENASTE budet och jag är svararen → budet, annars null. */
function forstaSvaret(f: AuctionFacts): string | null {
  const open = f.opening
  if (!open || open.strain !== 'NT' || open.level !== 1 || !f.weOpened) return null
  if (f.seat !== PARTNER[open.seat]) return null
  const h = f.history
  const i = h.findIndex((c) => c.seat === open.seat && c.bid === '1NT')
  if (i < 0 || h.length !== i + 2) return null
  const inter = h[i + 1]
  if (inter.seat !== NEXT[open.seat]) return null
  return inter.bid === 'X' || /^2[CDHS]$/.test(inter.bid) ? inter.bid : null
}

/** Svararens bud översatt till systembudet det betyder (call + regel), annars null. */
function virtuelltSvar(l: Lage): ResponseResult | null {
  const { inter, resp } = l
  if (resp.bid === 'X') {
    if (inter.bid === '2C') return { call: '2C', rule: 'Stayman', explanation: '' }
    if (inter.bid === '2D') return { call: '2D', rule: 'Jacoby-transfer', explanation: '' }
    return null // värde-X över 2♥/2♠ — eget svar
  }
  if ((inter.bid === '2H' || inter.bid === '2S') && (resp.bid === '3D' || resp.bid === '3H')) return null // 3-lägesöverföring
  const rule = ntResponseRule(1, resp.bid)
  return rule ? { call: resp.bid, rule, explanation: '' } : null
}

const asCall = (seat: Seat, r: { call: string; rule: string; explanation: string }): ResolvedCall =>
  ({ seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation })

// ---------------------------------------------------------------------------
// Öppnarens andra tur
// ---------------------------------------------------------------------------

function openerSecondTurn(hand: Hand, f: AuctionFacts, l: Lage): ResolvedCall | null {
  const { seat, history } = f
  // Fjärde hand DUBBLAR överföringsbudet → systems on (ägarbeslut 2026-09-20):
  // öppnaren fullföljer som ostört. (Fjärde hands FÄRGbud: nt-transfer-stord.ts.)
  if (l.after.length === 1 && l.after[0].bid === 'X') {
    const v = virtuelltSvar(l)
    if (!v || v.rule !== 'Jacoby-transfer') return null
    const res = openerRebidAfter1NTResponse(v, hand)
    if (!res || (res.call !== 'P' && !legalCalls(history, seat).includes(res.call as Bid))) return null
    return asCall(seat, { ...res, explanation: tx({ sv: `${res.explanation} (systems on – deras X ändrar inget)`, en: `${res.explanation} (systems on – their X changes nothing)` }) })
  }
  if (l.after.length !== 1 || l.after[0].bid !== 'P') return null // fjärde hand blandade sig i → utanför
  const legal = legalCalls(history, seat)
  const p = hcp(hand)
  const len = lengths(hand)

  // Återöppning: 1NT – (2x) – pass – pass. Pass, utom 5+ högfärg på 2-läget.
  if (l.resp.bid === 'P') {
    if (l.inter.bid === 'X') return null
    for (const m of ['spades', 'hearts'] as Suit[]) {
      const bid = `2${letterOfSuit(m)}` as Bid
      if (len[m] >= 5 && legal.includes(bid)) {
        return { seat, bid, rule: 'återöppning med högfärg (1NT)', explanation: tx({ sv: `Partnern passade deras inkliv – jag återöppnar bara med 5+ högfärg: ${prettyBid(bid)} (till spel).`, en: `Partner passed their overcall – I reopen only with a 5+ major: ${prettyBid(bid)} (to play).` }) }
      }
    }
    return { seat, bid: 'P', rule: 'pass', explanation: tx({ sv: '1NT har sagt sitt – utan 5+ högfärg att bjuda på 2-läget passar jag deras inkliv.', en: '1NT has told its story – without a 5+ major to bid at the 2-level I pass their overcall.' }) }
  }

  if (l.resp.bid === 'XX') return { seat, bid: 'P', rule: 'pass', explanation: tx({ sv: 'Partnerns XX = värden, vi äger given → pass (1NT redubblat står; flyr de straffdubblar vi).', en: "Partner's XX = values, the hand is ours → Pass (1NT redoubled stands; if they run, we double for penalty)." }) }

  // Värde-X över deras 2♥/2♠: fit → lägsta nivå, annars 2NT (min) / 3NT (max).
  if (l.resp.bid === 'X' && (l.inter.bid === '2H' || l.inter.bid === '2S')) {
    const annan: Suit = l.inter.bid === '2H' ? 'spades' : 'hearts'
    if (len[annan] >= 4) {
      const bid = (annan === 'spades' ? '2S' : '3H') as Bid
      if (legal.includes(bid)) return { seat, bid, rule: 'svar på värde-X (stört 1NT)', explanation: tx({ sv: `Partnerns X lovade fyrkorts ${sym(annan)} – jag har fit → ${prettyBid(bid)} (lägsta nivå; partnern placerar).`, en: `Partner's X promised four ${sym(annan)} – I have a fit → ${prettyBid(bid)} (lowest level; partner places the contract).` }) }
    }
    const bid = (p >= 17 ? '3NT' : '2NT') as Bid
    if (!legal.includes(bid)) return null
    return { seat, bid, rule: 'svar på värde-X (stört 1NT)', explanation: tx({ sv: `Ingen fit i ${sym(annan)} → ${prettyBid(bid)} (${p >= 17 ? 'maximum' : 'minimum'}; partnern placerar).`, en: `No fit in ${sym(annan)} → ${prettyBid(bid)} (${p >= 17 ? 'maximum' : 'minimum'}; partner places the contract).` }) }
  }

  // Överföring på 3-läget: alltid bara 3M.
  if ((l.inter.bid === '2H' || l.inter.bid === '2S') && (l.resp.bid === '3D' || l.resp.bid === '3H')) {
    const mal: Suit = l.resp.bid === '3D' ? 'hearts' : 'spades'
    const bid = `3${letterOfSuit(mal)}` as Bid
    if (!legal.includes(bid)) return null
    return { seat, bid, rule: 'fullföljd överföring (3-läget)', explanation: tx({ sv: `Partnerns ${prettyBid(l.resp.bid as Bid)} = överföring till ${sym(mal)} → ${prettyBid(bid)} (fullföljer alltid; partnern avgör nivån).`, en: `Partner's ${prettyBid(l.resp.bid as Bid)} = transfer to ${sym(mal)} → ${prettyBid(bid)} (always completed; partner decides the level).` }) }
  }

  // Stulet bud / systembud: svara exakt som ostört.
  const v = virtuelltSvar(l)
  if (!v) return null
  const res = openerRebidAfter1NTResponse(v, hand)
  if (!res) return null
  if (res.call !== 'P' && !legal.includes(res.call as Bid)) return null
  const stulet = l.resp.bid === 'X'
  return asCall(seat, {
    ...res,
    explanation: stulet ? tx({ sv: `Partnerns X = ${v.rule === 'Stayman' ? 'Stayman' : 'överföring till ♥'} (stulet bud) – ${res.explanation}`, en: `Partner's X = ${v.rule === 'Stayman' ? 'Stayman' : 'transfer to ♥'} (stolen bid) – ${res.explanation}` }) : tx({ sv: `${res.explanation} (systems on)`, en: `${res.explanation} (systems on)` }),
  })
}

// ---------------------------------------------------------------------------
// Svararens andra tur
// ---------------------------------------------------------------------------

/**
 * Svaret på 1NT-ÖPPNARENS ÅTERÖPPNINGSDUBBLING (felrapport #92, ägarens regel
 * 2026-09-29): 1NT–(2x)–pass–(pass)–X–(pass). Dubblingen är upplysande — jag
 * bjuder min LÄNGSTA färg utanför deras, billigast (lika långa: högfärgen före
 * lågfärgen), och sitter bara kvar med längd OCH honnörer i deras färg
 * (straffpass, samma mått som §5.9). Motorns egen öppnare återöppnar aldrig med
 * X (ägarbeslut 2026-09-18), så läget uppstår när en människa sitter öppnare.
 */
function answerOpenersReopeningDouble(hand: Hand, f: AuctionFacts, l: Lage): ResolvedCall | null {
  const { seat, history } = f
  if (l.inter.bid === 'X') return null
  if (l.after.length !== 3 || l.after[0].bid !== 'P' || l.after[2].bid !== 'P') return null
  if (l.after[1].seat !== l.opener || l.after[1].bid !== 'X') return null
  const their = parseContractBid(l.inter.bid as Bid)!
  const theirSuit = SUIT_OF_LETTER[their.strain]
  const len = lengths(hand)
  if (trapPassHolding(hand, theirSuit)) {
    return { seat, bid: 'P', rule: 'straffpass (återöppningsdubbling)', explanation: tx({ sv: `Partnerns återöppningsdubbling är upplysande, men med ${len[theirSuit]} kort och honnörer i deras ${sym(theirSuit)} passar jag för straff.`, en: `Partner's reopening double is for takeout, but with ${len[theirSuit]} cards and honors in their ${sym(theirSuit)} I pass for penalty.` }) }
  }
  const legal = legalCalls(history, seat)
  const order: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'] // lika långa: högfärg före lågfärg
  const cands = order.filter((s) => s !== theirSuit).sort((a, b) => len[b] - len[a])
  for (const s of cands) {
    const bid = cheapestBidIn(history, seat, letterOfSuit(s))
    if (bid && legal.includes(bid)) {
      return { seat, bid, rule: 'svar på återöppningsdubbling', explanation: tx({ sv: `Partnerns återöppningsdubbling är upplysande → ${prettyBid(bid)} (längsta färg utanför deras ${sym(theirSuit)}, ej krav).`, en: `Partner's reopening double is for takeout → ${prettyBid(bid)} (longest suit outside their ${sym(theirSuit)}, not forcing).` }) }
    }
  }
  return null
}

function responderSecondTurn(hand: Hand, f: AuctionFacts, l: Lage): ResolvedCall | null {
  const { seat, history } = f
  const legal = legalCalls(history, seat)
  const p = hcp(hand)
  const len = lengths(hand)

  if (l.resp.bid === 'P') {
    const svar = answerOpenersReopeningDouble(hand, f, l)
    if (svar) return svar
  }

  // Straff-X i andra ronden: jag passade deras inkliv med värden (inget stopp,
  // inget systembud); budgivningen har kommit tillbaka och de spelar på 2–3-läget.
  if (l.resp.bid === 'P') {
    const last = f.lastNonPass
    const cb = last ? parseContractBid(last.bid as Bid) : null
    // Ägarbeslut 2026-09-18 (stört-1NT-sonden: blinda straff-X dubblade hem deras
    // 2♠, −870/−470): kräver 8+ hp OCH minst tre kort i färgen de spelar.
    const iDerasFarg = cb && cb.strain !== 'NT' ? len[SUIT_OF_LETTER[cb.strain]] : 0
    if (p >= 8 && iDerasFarg >= 3 && last && cb && side(last.seat) !== side(seat) && cb.level <= 3 && legal.includes('X' as Bid)) {
      return { seat, bid: 'X', rule: 'straff-X (andra ronden)', explanation: tx({ sv: `Jag passade deras inkliv med värden (8+) och har längd i deras färg (3+) – nu är X straff mot deras ${prettyBid(last.bid as Bid)}.`, en: `I passed their overcall with values (8+) and have length in their suit (3+) – now X is penalty against their ${prettyBid(last.bid as Bid)}.` }) }
    }
    return null
  }

  // Härifrån: ostört efter mitt bud — [P, öppnarens rebud, P].
  if (l.after.length !== 3 || l.after[0].bid !== 'P' || l.after[2].bid !== 'P') return null
  const rebid = l.after[1]
  if (rebid.seat !== l.opener) return null

  // Efter värde-X över 2♥/2♠: placera kontraktet.
  if (l.resp.bid === 'X' && (l.inter.bid === '2H' || l.inter.bid === '2S')) {
    const annan: Suit = l.inter.bid === '2H' ? 'spades' : 'hearts'
    const L = letterOfSuit(annan)
    if (rebid.bid === `2${L}` || rebid.bid === `3${L}`) {
      if (p >= 10) return { seat, bid: `4${L}` as Bid, rule: 'placerar efter värde-X-svaret', explanation: tx({ sv: `Öppnaren visade fit i ${sym(annan)}; 10+ hp mot 15–17 → 4${sym(annan)}.`, en: `Opener showed a ${sym(annan)} fit; 10+ HCP opposite 15–17 → 4${sym(annan)}.` }) }
      if (rebid.bid === `2${L}` && legal.includes(`3${L}` as Bid)) return { seat, bid: `3${L}` as Bid, rule: 'inbjudan', explanation: tx({ sv: `Fit i ${sym(annan)}, 8–9 hp → 3${sym(annan)} (inbjudan; öppnaren höjer med maximum).`, en: `${sym(annan)} fit, 8–9 HCP → 3${sym(annan)} (invitational; opener raises with a maximum).` }) }
      return { seat, bid: 'P', rule: 'svararens pass', explanation: tx({ sv: `Fit i ${sym(annan)} men bara 8–9 hp → pass.`, en: `${sym(annan)} fit but only 8–9 HCP → Pass.` }) }
    }
    if (rebid.bid === '2NT') {
      return p >= 10
        ? { seat, bid: '3NT', rule: 'placerar efter värde-X-svaret', explanation: tx({ sv: 'Öppnaren visade minimum utan fit; 10+ hp → 3NT.', en: 'Opener showed a minimum without a fit; 10+ HCP → 3NT.' }) }
        : { seat, bid: 'P', rule: 'svararens pass', explanation: tx({ sv: 'Öppnaren visade minimum utan fit; 8–9 hp → pass (2NT står).', en: 'Opener showed a minimum without a fit; 8–9 HCP → Pass (2NT stands).' }) }
    }
    return { seat, bid: 'P', rule: 'svararens pass', explanation: tx({ sv: 'Öppnaren har placerat kontraktet → pass.', en: 'Opener has placed the contract → Pass.' }) }
  }

  // Efter 3-lägesöverföringen: pass 8–9; 3NT (fem kort) / 4M (sex kort) med 10+.
  if ((l.inter.bid === '2H' || l.inter.bid === '2S') && (l.resp.bid === '3D' || l.resp.bid === '3H')) {
    const mal: Suit = l.resp.bid === '3D' ? 'hearts' : 'spades'
    const L = letterOfSuit(mal)
    if (rebid.bid !== `3${L}`) return null
    if (p < 10) return { seat, bid: 'P', rule: 'svararens pass', explanation: tx({ sv: `8–9 hp → pass (3${sym(mal)} står).`, en: `8–9 HCP → Pass (3${sym(mal)} stands).` }) }
    return len[mal] >= 6
      ? { seat, bid: `4${L}` as Bid, rule: 'till spel', explanation: tx({ sv: `10+ hp och 6+ ${sym(mal)} → 4${sym(mal)}.`, en: `10+ HCP and 6+ ${sym(mal)} → 4${sym(mal)}.` }) }
      : { seat, bid: '3NT', rule: 'utgångsval', explanation: tx({ sv: `10+ hp och fem ${sym(mal)} → 3NT (öppnaren rättar till 4${sym(mal)} med 3+ stöd).`, en: `10+ HCP and five ${sym(mal)} → 3NT (opener corrects to 4${sym(mal)} with 3+ support).` }) }
  }

  // Stulet bud / systembud: mitt rebud exakt som ostört.
  const v = virtuelltSvar(l)
  if (!v) return null
  const res = responderRebidIn1NTAuction(v, { call: rebid.bid, rule: rebid.rule ?? '', explanation: '' }, hand)
  if (!res) return null
  if (res.call !== 'P' && !legal.includes(res.call as Bid)) return null
  return asCall(seat, res)
}

// ---------------------------------------------------------------------------
// Öppnarens tredje tur (de två nya vägarna: inbjudan efter värde-X, utgångsval —
// och i övrigt systembuden exakt som ostört)
// ---------------------------------------------------------------------------

function openerThirdTurn(hand: Hand, f: AuctionFacts, l: Lage): ResolvedCall | null {
  const { seat } = f
  if (l.after.length !== 5 || ![0, 2, 4].every((k) => l.after[k].bid === 'P')) return null
  const mitt = l.after[1]
  const partners = l.after[3]
  if (mitt.seat !== seat || partners.seat !== PARTNER[seat]) return null
  const p = hcp(hand)
  const len = lengths(hand)

  // Värde-X-vägen: jag bjöd 2♠ (fit), partnern inbjöd med 3♠.
  if (l.resp.bid === 'X' && l.inter.bid === '2H' && mitt.bid === '2S' && partners.bid === '3S') {
    return p >= 17
      ? { seat, bid: '4S', rule: 'accepterar inbjudan', explanation: tx({ sv: 'Maximum → 4♠.', en: 'Maximum → 4♠.' }) }
      : { seat, bid: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Minimum → pass (3♠ står).', en: 'Minimum → Pass (3♠ stands).' }) }
  }
  // 3-lägesöverföringen: partnern valde 3NT med fem kort → rätta med 3+ stöd.
  if ((l.resp.bid === '3D' || l.resp.bid === '3H') && (l.inter.bid === '2H' || l.inter.bid === '2S') && partners.bid === '3NT') {
    const mal: Suit = l.resp.bid === '3D' ? 'hearts' : 'spades'
    return len[mal] >= 3
      ? { seat, bid: `4${letterOfSuit(mal)}` as Bid, rule: 'utgångsval: rättar till högfärgen', explanation: tx({ sv: `Partnern visade fem ${sym(mal)}; 3+ stöd → 4${sym(mal)}.`, en: `Partner showed five ${sym(mal)}; 3+ support → 4${sym(mal)}.` }) }
      : { seat, bid: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Bara två ${sym(mal)} → pass (3NT står).`, en: `Only two ${sym(mal)} → Pass (3NT stands).` }) }
  }
  // Stulet bud / systembud: mitt tredje bud exakt som ostört (live-fynd 2026-09-20,
  // tävlingsbricka 9: utan den här vägen läste reservlogiken partnerns transferbud
  // som naturlig färg och "höjde" till 4♥ över 2NT-inbjudan).
  const v = virtuelltSvar(l)
  if (!v) return null
  // 3NT efter fullföljd transfer = utgångsval (ostört: answerTransferGameChoice,
  // felrapport #13): 4M med 3+ stöd, annars står 3NT.
  if (v.rule === 'Jacoby-transfer' && partners.bid === '3NT') {
    const mal: Suit = v.call === '2D' ? 'hearts' : 'spades'
    if (mitt.bid !== `2${letterOfSuit(mal)}`) return null
    return len[mal] >= 3
      ? { seat, bid: `4${letterOfSuit(mal)}` as Bid, rule: 'utgångsval: rättar till högfärgen', explanation: tx({ sv: `Partnern visade fem ${sym(mal)} och utgångsvärden; 3+ stöd → 4${sym(mal)}.`, en: `Partner showed five ${sym(mal)} and game values; 3+ support → 4${sym(mal)}.` }) }
      : { seat, bid: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Bara två ${sym(mal)} → pass (3NT står).`, en: `Only two ${sym(mal)} → Pass (3NT stands).` }) }
  }
  const res = openerThirdBidIn1NTAuction(
    v,
    { call: mitt.bid, rule: mitt.rule ?? '', explanation: '' },
    { call: partners.bid, rule: partners.rule ?? '', explanation: '' },
    hand,
  )
  if (!res) return null
  if (res.call !== 'P' && !legalCalls(f.history, seat).includes(res.call as Bid)) return null
  return asCall(seat, res)
}

/**
 * Ingången från raden *vårt-1nt-stört*: svararens första bud, öppnarens svar,
 * svararens placering och öppnarens sista ord. null → övriga lager.
 */
export function systemsOnAfterOur1NT(hand: Hand, f: AuctionFacts): ResolvedCall | null {
  const { seat } = f
  // Svararens FÖRSTA bud: deras inkliv är senaste budet.
  const forsta = forstaSvaret(f)
  if (forsta) return asCall(seat, systemsOnResponse(hand, forsta))
  const l = lage(f)
  if (!l) return null
  if (seat === l.opener) return openerSecondTurn(hand, f, l) ?? openerThirdTurn(hand, f, l)
  if (seat === PARTNER[l.opener]) return responderSecondTurn(hand, f, l)
  return null
}
