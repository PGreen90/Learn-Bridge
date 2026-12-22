// NÄR DE STÖR VÅR ÖPPNING — systembok §7.4 och §7.8, motorbytets etapp 4
// familj 3 (2026-09-08). Svararens första bud när LHO stört partnerns
// 1-läges färgöppning (negativ dubbling, fritt bud, cue, konkurrenshöjning,
// sang med stopp — eller Jordan 2NT/XX över deras X), inklivet över vårt svar
// från stolen mellan svararen och öppnaren, öppnarens stöddubbling och
// svaret på den, öppnarens svar på den negativa dubblingen och dubblarens
// fortsättning, samt Jordan-fortsättningen. Kunskapsfunktioner för
// beslutstabellen (`auction-decide.ts`): EGEN hand + auktionsläget
// (`AuctionFacts`, läst ur auktionen ensam) → ett bud. Ingen annan hand finns
// att läsa här.
//
// Innehållet är manusets `competitiveResponderAction` och stöddubblingsrond
// (auction.ts) och detektorerna som förr låg i `auction-live.ts`
// (supportDoubleToAnswer, supportDoubleFollowUpToAnswer, negativeDoubleToAnswer,
// negativeDoublerContinues, jordanToAnswer, jordanSignoffToAnswer) — samma
// bridgekunskap, nu som rena funktioner av hand + fakta. Lägesläsarna
// exporteras så tabellraderna kan uttrycka sina lägen exakt.
//
// Nytt i familjen: (1) svararen tar sitt konkurrensbeslut ur tabellen även när
// LHO:s inkliv inte var det manuset gissade (förr föll svararen till det gamla
// lagrets catch-all och dubblade aldrig negativt vid bordet); (2) manusets
// stöddubblingsrond är riven — den bjöd RHO:s inkliv över vårt svar BARA när
// öppnaren hade exakt tre stöd (manuset tittade i öppnarens hand innan RHO
// fick bjuda); stöddubblingen bjuds nu bara på ett inkliv som faktiskt
// lagts (vid bordet), och RHO:s inkliv över svaret i botauktionerna väntar
// på familj 4:s öppnarrader; (3) tvåfärgsinklivet över vår öppning läses ur
// auktionen (2NT direkt = ovanlig, cue av öppningsfärgen = Michaels), aldrig
// ur motståndarens regeletikett.

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { parseContractBid, PARTNER, SUIT_OF_LETTER, SUIT_STRAINS, type AuctionFacts } from './auction-facts'
import { bidValue, cheapestBidIn, legalCalls, prettyBid, SWE_SYM } from './auction-rules'
import { answerSupportDouble, negativeDouble, openerAnswerNegativeDouble, supportDouble, supportDoublerRebid } from './doubles'
import { pointsWithFloor } from './evaluation'
import { arInbjudandeHopp, raiseWithFit } from './fit-raise'
import { hcp, isBalanced, lengths, shape, suitHcp } from './hand'
import { hasStopper } from './overcalls'
import type { Kunskap } from './overcall-continuations'
import { side } from './play'
import { openerRebidAfterJordan2NT } from './rebids'
import { jordanRaiseAfterSignoff } from './responder-rebids'
import type { Major, ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const LETTER: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SUIT_SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const rankIdx = (s: Suit) => RANK_ORDER.indexOf(s)

/** Tolkar ett inkliv ("1S"/"2H"/"X"/"2NT") → nivå + ev. färg. */
function parseBid(call: string): { level: number; suit: Suit | null } {
  const m = call.match(/^([1-7])(C|D|H|S|NT)$/)
  if (!m) return { level: 0, suit: null }
  return { level: Number(m[1]), suit: m[2] === 'NT' ? null : SUIT_OF_LETTER[m[2]] }
}

/** Billigaste nivån för `suit` ovanför referensbudet (nivå + ev. färg). */
function cheapestLevelAbove(suit: Suit, refLevel: number, refSuit: Suit | null): number {
  if (refSuit === null) return refLevel + 1 // referensen är sang → all färg måste upp en nivå
  return rankIdx(suit) > rankIdx(refSuit) ? refLevel : refLevel + 1
}

/** Kunskap bara om budet är lagligt just nu — annars null (nästa regel, sedan det gamla lagret). */
function lawful(f: AuctionFacts, k: ResponseResult | Kunskap | null): Kunskap | null {
  if (!k) return null
  if (k.call !== 'P' && !legalCalls(f.history, f.seat).includes(k.call as Bid)) return null
  return k
}

// ============================================================================
// Lägesläsare
// ============================================================================

/**
 * Svararens första tur när LHO STÖRT partnerns 1-läges färgöppning: partnern
 * öppnade 1 i färg, stolen efter (min LHO) gjorde något annat än pass (färg-
 * inkliv på valfri nivå, 1NT, X, 2NT, cue) och det är min tur direkt. En
 * passad hand är fortfarande svarare här (samma beslut).
 */
export function contestedResponseSeat(f: AuctionFacts): { openerSuit: Suit; theirCall: string } | null {
  const open = f.opening
  if (!open || open.seat !== f.partner || open.level !== 1) return null
  const openerSuit = SUIT_OF_LETTER[open.strain]
  if (!openerSuit) return null
  const h = f.history
  if (h.length !== open.index + 2) return null
  const ov = h[open.index + 1]
  if (ov.bid === 'P') return null
  return { openerSuit, theirCall: ov.bid }
}

/**
 * Stöddubblingsfönstrets kontraktsbud UTAN ett eventuellt inkliv före svaret
 * (felrapport #126): 1♣–(1♦)–1♠–(2♦) är samma fönster som 1♣–(P)–1♠–(2♦) —
 * svaret 1M är fortfarande svararens första bud och öppnarens X visar exakt tre
 * stöd. Ligger motståndarnas kontraktsbud direkt efter öppningen (före svaret)
 * plockas det bort, så läsarna nedan ser [öppning, svar, deras bud, …].
 */
function stodFonsterBud(f: AuctionFacts): ResolvedCall[] {
  const bids = f.contractBids
  if (bids.length >= 4 && side(bids[1].seat) !== side(bids[0].seat) && side(bids[2].seat) === side(bids[0].seat)) {
    return [bids[0], ...bids.slice(2)]
  }
  return bids
}

/**
 * Öppnarens stol i STÖDDUBBLINGSFÖNSTRET (§7.4): jag öppnade 1 i färg, LHO
 * passade, partnern svarade 1♥/1♠, RHO klev in i en FÄRG (inte min) direkt
 * efter svaret, och det är min tur direkt efter inklivet. Ingen X/XX i
 * auktionen (deras X av svaret är systems on, en annan rad).
 */
export function supportDoubleSeat(f: AuctionFacts): { partnerMajor: Major; theirCall: string } | null {
  const open = f.opening
  if (!open || open.seat !== f.seat || open.level !== 1) return null
  const mySuit = SUIT_OF_LETTER[open.strain]
  if (!mySuit) return null
  const bids = stodFonsterBud(f)
  if (bids.length !== 3) return null
  const [o, resp, over] = bids
  if (o.seat !== f.seat || resp.seat !== f.partner) return null
  const rb = parseContractBid(resp.bid)!
  if (rb.level !== 1 || (rb.strain !== 'H' && rb.strain !== 'S')) return null
  if (side(over.seat) === side(f.seat)) return null
  const ob = parseContractBid(over.bid)!
  const theirSuit = SUIT_OF_LETTER[ob.strain]
  if (!theirSuit || theirSuit === mySuit) return null // 1NT-inkliv / cue → andra regler
  const h = f.history
  if (h.indexOf(over) !== h.indexOf(resp) + 1 || h.length !== h.indexOf(over) + 1) return null
  if (h.some((c) => c.bid === 'X' || c.bid === 'XX')) return null
  return { partnerMajor: SUIT_OF_LETTER[rb.strain] as Major, theirCall: over.bid }
}

/**
 * Har partnern (öppnaren) just STÖDDUBBLAT som `seat` (svararen) måste svara på?
 * Mönstret (§7.4): partnerns 1-läges färgöppning – (pass) – vårt 1M-svar –
 * (RHO:s färginkliv) – partnerns X – (pass) – vi. X:et visar exakt 3 stöd och är
 * upplysande — svararen får aldrig lämnas att passa bort det (etapp 6 hål 1).
 * Kraven:
 *  - partnerns senaste icke-pass är ett X (bjuder RHO över är läget fritt),
 *  - kontraktsbuden är exakt tre: partnerns 1-i-färg, vårt 1♥/1♠, deras inkliv
 *    (i en annan färg än öppningens, efter vårt svar),
 *  - "2 i vår högfärg" gick fortfarande att bjuda (annars betyder X något annat
 *    — samma fönster som `supportDouble` i doubles.ts).
 */
export function supportDoubleToAnswer(
  f: AuctionFacts,
): { myMajor: Suit; openerSuit: Suit; theirBid: string } | null {
  const { history, seat } = f
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat] || lastNonPass.bid !== 'X') return null

  const bids = stodFonsterBud(f)
  if (bids.length !== 3) return null
  const [open, resp, over] = bids

  const openCb = parseContractBid(open.bid)!
  if (open.seat !== PARTNER[seat] || openCb.level !== 1) return null
  const openerSuit = SUIT_OF_LETTER[openCb.strain]
  if (!openerSuit) return null // 1NT-öppning → X är något annat

  const respCb = parseContractBid(resp.bid)!
  if (resp.seat !== seat || respCb.level !== 1) return null
  const myMajor = SUIT_OF_LETTER[respCb.strain]
  if (myMajor !== 'hearts' && myMajor !== 'spades') return null

  const overCb = parseContractBid(over.bid)!
  if (side(over.seat) === side(seat)) return null
  const theirSuit = SUIT_OF_LETTER[overCb.strain]
  if (!theirSuit || theirSuit === openerSuit) return null
  // X:et måste ligga efter inklivet (öppnarens andra tur).
  if (history.indexOf(lastNonPass) < history.indexOf(over)) return null
  // Stöd-X-fönstret: 2M måste ha varit bjudbart över inklivet.
  const twoMajorAvailable =
    overCb.level < 2 || (overCb.level === 2 && rankIdx(myMajor) > rankIdx(theirSuit))
  if (!twoMajorAvailable) return null

  return { myMajor, openerSuit, theirBid: over.bid }
}

/**
 * Har `seat` (öppnaren) själv STÖDDUBBLAT och fått partnerns svar som nu ska
 * vägas (acceptera inbjudan med 15+, annars pass)? Kraven speglar
 * `supportDoubleToAnswer` — plus: vårt eget X ligger mellan inklivet och
 * partnerns svar, svaret är auktionens senaste icke-pass (stör motståndarna
 * efter svaret är läget fritt → generell konkurrenslogik).
 */
export function supportDoubleFollowUpToAnswer(
  f: AuctionFacts,
): { myOpenedSuit: Suit; partnerMajor: Suit; theirSuit: Suit; partnerAnswer: string } | null {
  const { history, seat } = f
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat]) return null
  if (!parseContractBid(lastNonPass.bid)) return null

  const bids = stodFonsterBud(f)
  if (bids.length !== 4) return null
  const [open, resp, over, answer] = bids
  if (answer !== lastNonPass) return null

  const openCb = parseContractBid(open.bid)!
  if (open.seat !== seat || openCb.level !== 1) return null
  const myOpenedSuit = SUIT_OF_LETTER[openCb.strain]
  if (!myOpenedSuit) return null

  const respCb = parseContractBid(resp.bid)!
  if (resp.seat !== PARTNER[seat] || respCb.level !== 1) return null
  const partnerMajor = SUIT_OF_LETTER[respCb.strain]
  if (partnerMajor !== 'hearts' && partnerMajor !== 'spades') return null

  const overCb = parseContractBid(over.bid)!
  if (side(over.seat) === side(seat)) return null
  const theirSuit = SUIT_OF_LETTER[overCb.strain]
  if (!theirSuit || theirSuit === myOpenedSuit) return null

  // Mitt X = stöddubblingen, mellan deras inkliv och partnerns svar.
  const myX = history.find(
    (c) =>
      c.seat === seat &&
      c.bid === 'X' &&
      history.indexOf(c) > history.indexOf(over) &&
      history.indexOf(c) < history.indexOf(answer),
  )
  if (!myX) return null

  return { myOpenedSuit, partnerMajor, theirSuit, partnerAnswer: answer.bid }
}

/**
 * Är `seat` (öppnaren) TVUNGEN att svara på partnerns NEGATIVA dubbling?
 * Mönstret (§7.4): vi öppnade 1 i färg – motståndaren klev in i färg – partnern
 * dubblade (negativt = upplysning, rondkrav) – och bara pass har följt sedan.
 * Öppnaren får då aldrig passa (felrapport #2: auktionen dog på öppnarens pass).
 * Kraven:
 *  - partnerns senaste icke-pass-bud är ett X (inget har bjudits över det),
 *  - auktionens FÖRSTA kontraktsbud är `seat`s egen 1-läges färgöppning,
 *  - vår sida har inte bjudit något annat kontraktsbud (X:et är svararens första
 *    besked, inte straff i en utvecklad auktion),
 *  - motståndarna har klivit in i EN FÄRG (det X:et dubblar).
 */
export function negativeDoubleToAnswer(
  f: AuctionFacts,
): { ourOpen: Suit; theirCall: string } | null {
  const { history, seat } = f
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat] || lastNonPass.bid !== 'X') return null

  const open = f.opening
  if (!open || open.seat !== seat || open.level !== 1) return null
  const ourOpen = SUIT_OF_LETTER[open.strain]
  if (!ourOpen) return null // 1NT-öppning → X:et är något annat än negativt

  // Vår sida får bara ha öppningen som kontraktsbud (annars är X:et inte negativt).
  if (f.ourContractBids.length !== 1) return null
  // Har partnern redan REDUBBLAT (1M–(X)–XX) är hens senare X STRAFF, aldrig
  // negativ (felrapport #98, 2026-10-06: öppnaren flydde till 2♣ på partnerns
  // straff-X av 1♠). Straffdubblingen passas av `openerAfterRedoubler` nedan.
  if (history.some((c) => c.bid === 'XX' && c.seat === PARTNER[seat])) return null

  // Deras inkliv = senaste kontraktsbudet i historiken, från motståndarsidan, i färg.
  let theirCall: string | null = null
  for (const c of history) {
    if (!parseContractBid(c.bid)) continue
    theirCall = side(c.seat) !== side(seat) && SUIT_OF_LETTER[parseContractBid(c.bid)!.strain] ? c.bid : null
  }
  if (!theirCall) return null
  return { ourOpen, theirCall }
}

/**
 * Negativ-dubblarens ANDRA tur: partnern öppnade 1 i färg, de klev in i EN
 * färg, mitt enda besked är X:et, och partnerns svar (i färg, billigast — ett
 * hopp visar 16+ och är kravlogikens sak) är auktionens senaste icke-pass,
 * under utgång. Returnerar buden som läget bygger på.
 */
export function negativeDoublerSeat(
  f: AuctionFacts,
): { open: { level: number; strain: string }; answer: { level: number; strain: string }; their: { level: number; strain: string }; answerCall: ResolvedCall } | null {
  const t = negativeDoublerTurn(f)
  if (!t) return null
  // Bara partnerns BILLIGA svar (ett HOPP visar 16+ — `negativeDoublerJumpSeat`).
  if (t.answer.level > t.minLevel) return null
  // Under utgång: partnerns utgångsbud står (det gamla lagrets vakt).
  const gameLevel = t.answer.strain === 'NT' ? 3 : t.answer.strain === 'H' || t.answer.strain === 'S' ? 4 : 5
  if (t.answer.level >= gameLevel) return null
  return { open: t.open, answer: t.answer, their: t.their, answerCall: t.answerCall }
}

/**
 * Negativ-dubblarens tur när partnern HOPPADE i färg (16–18, inbjudan:
 * egen 6-korts färg rebjuden eller 4-korts stöd i min visade högfärg) — samma
 * läsning som `negativeDoublerSeat`, men exakt ett steg över billigaste nivån
 * och under utgång. Motorbytets slutförande 2026-09-13 (docs/bevaka.md
 * 2026-09-12: dubblaren passade öppnarens 3♥-hopp med 8 hp).
 */
export function negativeDoublerJumpSeat(
  f: AuctionFacts,
): { open: { level: number; strain: string }; answer: { level: number; strain: string }; their: { level: number; strain: string }; answerCall: ResolvedCall } | null {
  const t = negativeDoublerTurn(f)
  if (!t || t.answer.strain === 'NT' || t.answer.level !== t.minLevel + 1) return null
  const gameLevel = t.answer.strain === 'H' || t.answer.strain === 'S' ? 4 : 5
  if (t.answer.level >= gameLevel) return null
  return { open: t.open, answer: t.answer, their: t.their, answerCall: t.answerCall }
}

/** Gemensam läsare: partnern öppnade 1 i färg, de klev in i EN färg, mitt enda besked är X:et, partnerns färg-/sangsvar är senaste icke-pass. */
function negativeDoublerTurn(
  f: AuctionFacts,
): { open: { level: number; strain: string }; answer: { level: number; strain: string }; their: { level: number; strain: string }; answerCall: ResolvedCall; minLevel: number } | null {
  const { history, seat } = f
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat]) return null
  const answer = parseContractBid(lastNonPass.bid)
  if (!answer) return null // (även partnerns sangsvar — förr lämnades det åt det gamla lagret)

  const open = f.opening
  if (!open || open.seat !== PARTNER[seat] || open.level !== 1) return null
  if (!SUIT_OF_LETTER[open.strain]) return null // 1NT-öppning → X:et var inte negativt

  // Mitt enda besked hittills ska vara X:et (den negativa dubblingen).
  const myCalls = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (myCalls.length !== 1 || myCalls[0].bid !== 'X') return null

  // Vår sida: exakt öppningen + svaret. Deras sida: exakt inklivet (ostört sedan).
  const ourBids = f.ourContractBids
  if (ourBids.length !== 2 || ourBids[1] !== lastNonPass) return null
  const theirBids = f.theirContractBids
  if (theirBids.length !== 1) return null
  const theirCb = parseContractBid(theirBids[0].bid)!
  if (!SUIT_OF_LETTER[theirCb.strain]) return null

  // Billigaste nivån för svaret över deras inkliv (svar = billigt, +1 = hopp).
  let minLevel = 1
  while (bidValue(minLevel, answer.strain) <= bidValue(theirCb.level, theirCb.strain)) minLevel++

  return { open: { level: open.level, strain: open.strain }, answer, their: theirCb, answerCall: lastNonPass, minLevel }
}

/**
 * Grundmönstret för Jordan/Truscott (§7.8 d): vår 1M-öppning, DIREKT X från
 * motståndaren, partnerns 2NT som sidans första svar. Positionsexakt läsning
 * (öppning → X → 2NT) så en försenad 2NT eller sang i annan sits aldrig
 * feltolkas. Delas av öppnarens svarsplikt och Jordan-bjudarens fortsättning.
 */
function jordanBase(f: AuctionFacts): { openerSeat: Seat; major: Major; ntIdx: number } | null {
  const { history } = f
  const open = f.opening
  if (!open || open.level !== 1) return null
  const major = SUIT_OF_LETTER[open.strain]
  if (major !== 'hearts' && major !== 'spades') return null
  const openIdx = open.index
  const dbl = history[openIdx + 1]
  if (!dbl || dbl.bid !== 'X') return null
  const nt = history[openIdx + 2]
  if (!nt || nt.bid !== '2NT' || nt.seat !== PARTNER[open.seat]) return null
  return { openerSeat: open.seat, major, ntIdx: openIdx + 2 }
}

/**
 * Partnerns Jordan 2NT väntar på mitt (öppnarens) svar — jag passar ALDRIG
 * (systemfel #4, frö 20260739). Bjuder advancern vidare över 2NT lämnas läget
 * till det ordinarie konkurrensmaskineriet (Jordan är inbjudan, inte rondkrav
 * i störd fortsättning).
 */
export function jordanToAnswer(f: AuctionFacts): { major: Major } | null {
  const { history, seat } = f
  const j = jordanBase(f)
  if (!j || j.openerSeat !== seat) return null
  for (let i = j.ntIdx + 1; i < history.length; i++) {
    if (history[i].bid !== 'P') return null
  }
  return { major: j.major }
}

/**
 * Öppnaren avslutade 3M på min Jordan 2NT — med utgångsstyrka (13+) går jag
 * vidare, med ren limithöjning står avslutet.
 */
export function jordanSignoffToAnswer(f: AuctionFacts): { major: Major } | null {
  const { history, seat } = f
  const j = jordanBase(f)
  if (!j || PARTNER[j.openerSeat] !== seat) return null
  let i = j.ntIdx + 1
  while (i < history.length && history[i].bid === 'P') i++
  const signoff = history[i]
  const letter = j.major === 'hearts' ? 'H' : 'S'
  if (!signoff || signoff.seat !== j.openerSeat || signoff.bid !== `3${letter}`) return null
  for (let k = i + 1; k < history.length; k++) {
    if (history[k].bid !== 'P') return null
  }
  return { major: j.major }
}

// ============================================================================
// Kunskap — svararen när de stört öppningen (raden *svar-stört*)
// ============================================================================

/**
 * Svararens reaktion när motståndaren (LHO) stört partnerns 1-läges färg-
 * öppning. §7.4/§7.8: negativ dubbling, fritt bud, cue (limithöjning+),
 * konkurrenshöjning, NT med stopp, fritt lågfärgsbud, eller pass; mot 1NT-
 * inkliv och tvåfärgsinkliv K3-tabellen (§7.8 e); mot deras X Jordan 2NT /
 * XX / höjning (§7.8 d). Tvåfärgsinklivet läses ur AUKTIONEN: 2NT direkt över
 * öppningen är ovanlig 2NT, 2 i öppningsfärgen är Michaels — aldrig ur
 * motståndarens regeletikett (den finns inte vid bordet).
 */
/** Antal topphonnörer (A/K/Q) i en färg. */
function topHonorCount(hand: Hand, suit: Suit): number {
  const ranks = hand.filter((c) => c.suit === suit).map((c) => c.rank)
  return (['A', 'K', 'Q'] as const).filter((r) => ranks.includes(r)).length
}

export function contestedResponse(hand: Hand, openerSuit: Suit, theirCall: string): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const { level: ovLevel, suit: ovSuit } = parseBid(theirCall)
  const isMajorOpening = openerSuit === 'hearts' || openerSuit === 'spades'
  // Minsta stöd för att HÖJA partnerns öppningsfärg i konkurrens (felrapport #97,
  // ägarbeslut 2026-10-06): en lågfärg kräver fyra kort precis som ostört (1m–2m),
  // en högfärg tre. Gäller konkurrenshöjningen (6–9), höjningen över deras X och
  // — sedan ägarbeslutet 2026-10-11 — även cuen som limithöjning+ (10+). En hand
  // med 12+ utan naturligt bud cue-bjuder ändå, men då utan stödlöfte; samma hand
  // med 10–11 bjuder 1NT (se slutet av färginklivsgrenen). Förr höjdes 1♦–(1NT)
  // till 2♦ på ♦J83 (bricka 10, 2026-10-04).
  const minStod = isMajorOpening ? 3 : 4

  // Mot ett 1NT-INKLIV (pliktsvepet K3 b, ägarbeslut 2026-09-02): förr fanns
  // inget svar alls, så svararen passade med 4-korts stöd (frö 20260732:
  // 1♥–(1NT)–P på ♥9752 + 7 hp). 10+ hp → X = straff (vi äger balansen mot
  // deras 15–18); 3+ stöd och 6–9 → 2M (konkurrenshöjning); annars pass.
  if (theirCall === '1NT') {
    if (p >= 10) return { call: 'X', rule: 'straffdubbling', explanation: tx({ sv: `10+ hp mot deras 1NT-inkliv → X (straff – vi har balansen).`, en: `10+ HCP against their 1NT overcall → X (penalty – we have the balance of strength).` }) }
    if (len[openerSuit] >= minStod && p >= 6) {
      return { call: `2${LETTER[openerSuit]}` as Bid, rule: 'konkurrenshöjning', explanation: tx({ sv: `${minStod}+ stöd (6–9) → 2${SUIT_SYM[openerSuit]} (konkurrenshöjning över deras 1NT).`, en: `${minStod}+ support (6–9) → 2${SUIT_SYM[openerSuit]} (competitive raise over their 1NT).` }) }
    }
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Inget lämpligt mot deras 1NT-inkliv → pass.`, en: `Nothing suitable against their 1NT overcall → Pass.` }) }
  }

  // Mot ett TVÅFÄRGSINKLIV (Michaels-cue i vår färg / ovanlig 2NT; K3 c): höjningen
  // är TÄVLANDE, inte spärr (ägarbeslut 2026-09-02). Motståndarna har visat 5-5,
  // så med 4+ stöd (9 trumf) tävlar vi till 3M; med 10+ stödpoäng bjuds 4M direkt.
  // 3-korts stöd tävlar 3M bara med 10+. Förr passade svararen allt (frö
  // 20263327: ♠K9874 + 17 stödpoäng passade 2NT). Bara efter 1♥/1♠.
  const twoSuiter = theirCall === '2NT' || ovSuit === openerSuit
  if (twoSuiter && isMajorOpening) {
    // EGEN SJÄLVBÄRANDE HÖGFÄRG (ägarbeslut 2026-09-22, frö 20296021: 1♥–(2NT) med
    // ♠AKQJ865 ♥Q4 ♦3 ♣K82 passade — grenen hade bara höjning/pass). "När partnern
    // öppnat och jag har så stark hand bjuder jag 4♠": öppningsstyrka (12+ hp) och en
    // färg som spelar utan stöd (6+ med AKQ, eller 7+ med två topphonnörer) → 4M
    // till spel. Bara över ovanlig 2NT — över Michaels är den andra högfärgen deras.
    const otherM: Suit = openerSuit === 'hearts' ? 'spades' : 'hearts'
    const topp = topHonorCount(hand, otherM)
    const sjalvbarande = (len[otherM] >= 6 && topp === 3) || (len[otherM] >= 7 && topp >= 2)
    if (theirCall === '2NT' && sjalvbarande && p >= 12) {
      return { call: `4${LETTER[otherM]}` as Bid, rule: 'utgång på självbärande färg', explanation: tx({ sv: `Självbärande ${len[otherM]}-korts ${SUIT_SYM[otherM]} och öppningsstyrka mot deras tvåfärgsinkliv → 4${SUIT_SYM[otherM]} (till spel).`, en: `Self-sufficient ${len[otherM]}-card ${SUIT_SYM[otherM]} and opening strength against their two-suited overcall → 4${SUIT_SYM[otherM]} (to play).` }) }
    }
    const support = len[openerSuit]
    const sp = pointsWithFloor(hand, openerSuit, 'support')
    // Honnörer i motståndarnas VISADE färg är döda på vår sida (felrapport #61:
    // 1♥–(2♥ Michaels) med ♠Q9832 — Nords ♠Q sitter under Västs AK i deras egen
    // 5-korts spaderfärg). Diskontera dem innan höjningens styrka döms, så en
    // hand vars poäng till stor del ligger i deras färg inte hoppar till utgång.
    // BARA över Michaels: cuen i vår högfärg visar KONKRET den andra högfärgen
    // (över 1♥ = spader, över 1♠ = hjärter). Ovanlig 2NT visar båda minorerna,
    // men de höjningarna dömdes redan av ägaren (frö 20262025/20263327) med full
    // stödpoäng — de rör vi inte här.
    const isMichaels = ovSuit === openerSuit
    const otherMajor: Suit = openerSuit === 'hearts' ? 'spades' : 'hearts'
    const shownSuits: Suit[] = isMichaels ? [otherMajor] : []
    const deadHcp = shownSuits.reduce((sum, s) => sum + suitHcp(hand, s), 0)
    const effPoints = sp.points - deadHcp
    const workingHp = sp.hp - deadHcp
    const effText =
      deadHcp === 0
        ? sp.textFs.sv
        : effPoints > workingHp
          ? `${workingHp} arbetande hp (${effPoints} med fördelning, efter avdrag för honnör i deras färg)`
          : `${workingHp} arbetande hp (efter avdrag för honnör i deras färg)`
    const effTextEn =
      deadHcp === 0
        ? sp.textFs.en
        : effPoints > workingHp
          ? `${workingHp} working HCP (${effPoints} with distribution, after deducting honors in their suit)`
          : `${workingHp} working HCP (after deducting honors in their suit)`
    if (support >= 4 && effPoints >= 10) {
      return { call: `4${LETTER[openerSuit]}` as Bid, rule: 'höjning till utgång', explanation: tx({ sv: `4+ stöd och ${effText} mot deras tvåfärgsinkliv → 4${SUIT_SYM[openerSuit]} direkt.`, en: `4+ support and ${effTextEn} against their two-suited overcall → 4${SUIT_SYM[openerSuit]} directly.` }) }
    }
    // Felrapport #99 (ägarbeslut 2026-10-06, 'enkla vägen'): 3-korts stöd med
    // UTGÅNGSVÄRDEN (13+ stödpoäng) → 4M direkt — öppnaren har 5+. Förr nådde
    // ♠732 ♥KJ3 ♦AQJT ♣A84 (15 hp) bara 3♠ (tävlande, ej krav) efter 1♠–(2NT).
    // Unusual vs unusual (cue som limithöjning+) spelas fortfarande inte.
    if (support === 3 && effPoints >= 13) {
      return { call: `4${LETTER[openerSuit]}` as Bid, rule: 'höjning till utgång', explanation: tx({ sv: `3-korts stöd och ${effText} (utgångsvärden) mot deras tvåfärgsinkliv → 4${SUIT_SYM[openerSuit]} direkt.`, en: `3-card support and ${effTextEn} (game values) against their two-suited overcall → 4${SUIT_SYM[openerSuit]} directly.` }) }
    }
    if (support >= 4 || (support === 3 && effPoints >= 10)) {
      return { call: `3${LETTER[openerSuit]}` as Bid, rule: 'konkurrenshöjning', explanation: tx({ sv: `${support >= 4 ? '4+ stöd (9 trumf)' : `3-korts stöd med ${effText}`} mot deras tvåfärgsinkliv → 3${SUIT_SYM[openerSuit]} (tävlande höjning, ej krav).`, en: `${support >= 4 ? '4+ support (9 trumps)' : `3-card support with ${effTextEn}`} against their two-suited overcall → 3${SUIT_SYM[openerSuit]} (competitive raise, non-forcing).` }) }
    }
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Inget lämpligt mot deras tvåfärgsinkliv → pass.`, en: `Nothing suitable against their two-suited overcall → Pass.` }) }
  }

  // Mot ett färginkliv:
  if (ovSuit) {
    // §7.4 (ägarbeslut 2026-09-09): med 3+ STÖD i partnerns öppnade HÖGFÄRG
    // bjuder vi ALDRIG negativ dubbling — en negativ dubbling förnekar (visar
    // inte) stöd, så fiten skulle döljas. Vi visar den i stället (cue/höjning
    // nedan). Vakten `openerMajorFit` fanns redan för fritt-bud-grenen men var
    // inte kopplad till dubblingen (frö 20272221: 1♥–(3♣) med ♠KQT53 ♥742 gav
    // X i stället för 3♥). Utan sådant stöd (minoröppning, eller ≤2 i högfärgen)
    // gäller negativ dubbling som förr — EN källa, samma logik som doubles.ts.
    const openerMajorFit = isMajorOpening && len[openerSuit] >= 3
    if (!openerMajorFit) {
      const neg = negativeDouble(hand, openerSuit, theirCall)
      if (neg) return neg
    }
    // Fritt bud i en 5+ HÖGFÄRG (§5.5, felrapport #55): på 1-läget från 6 hp,
    // på 2-läget från 10 hp — rondkrav. Högfärgen visas före cue/höjning, UTOM
    // när öppnaren öppnade en högfärg vi har 3+ stöd i (då är fiten känd och
    // cue/höjning säger mer). Förr saknades grenen helt: med 7-korts spader
    // efter 1♦–(1♥) dubblade svararen negativt (lovar 4) och passade sedan.
    if (!openerMajorFit) {
      // Experterna (2026-10-08): över 1♣–(1♦) lovar X:et båda högfärgerna, så en
      // ENSAM 4-korts högfärg bjuds naturligt på 1-läget — fyra kort räcker där.
      // (Över 1♥ visar X exakt fyra spader och 1♠ fem, som förut.)
      const bothMajorsUnbid = !isMajorOpening && ovLevel === 1 && (ovSuit === 'clubs' || ovSuit === 'diamonds')
      // Längsta högfärgen först (5-4: den femkorts), lika längd → spader.
      const majorsByLength = (['spades', 'hearts'] as Suit[]).sort((a, b) => len[b] - len[a])
      for (const m of majorsByLength) {
        if (m === openerSuit || m === ovSuit || len[m] < (bothMajorsUnbid ? 4 : 5)) continue
        const L = cheapestLevelAbove(m, ovLevel, ovSuit)
        // 3-läget från 12 hp (sunt förnuft-svepet 2026-09-25: förr fanns bara 1–2-läget).
        if ((L === 1 && p >= 6) || (L === 2 && p >= 10) || (L === 3 && p >= 12)) {
          const lovar = bothMajorsUnbid && L === 1 ? '4+' : '5+'
          return {
            call: `${L}${LETTER[m]}` as Bid,
            rule: 'fritt bud',
            explanation: tx({ sv: `${lovar} ${SUIT_SYM[m]} → ${L}${SUIT_SYM[m]} (fritt bud i konkurrens, ${L === 1 ? '6' : L === 2 ? '10' : '12'}+ hp, rondkrav${lovar === '4+' ? '; dubblingen hade lovat båda högfärgerna' : ''}).`, en: `${lovar} ${SUIT_SYM[m]} → ${L}${SUIT_SYM[m]} (free bid in competition, ${L === 1 ? '6' : L === 2 ? '10' : '12'}+ HCP, forcing one round${lovar === '4+' ? '; the double would have promised both majors' : ''}).` }),
          }
        }
      }
    }
    // Limithöjning eller bättre (§7.1): cue i DERAS färg med stöd och 10+ hp
    // (krav) — 3+ i en högfärg, 4+ i en lågfärg (ägarbeslut 2026-10-11). Skiljer
    // en inbjudande+ höjning från den rena konkurrenshöjningen.
    if (len[openerSuit] >= minStod && p >= 10) {
      const L = ovLevel + 1 // billigaste cue av deras färg ligger en nivå över inklivet
      return { call: `${L}${LETTER[ovSuit]}` as Bid, rule: 'cue (limithöjning+)', explanation: tx({ sv: `10+ hp, ${minStod}+ stöd → cue ${SUIT_SYM[ovSuit]} (limithöjning+, krav).`, en: `10+ HCP, ${minStod}+ support → cuebid ${SUIT_SYM[ovSuit]} (limit raise or better, forcing).` }) }
    }
    // Konkurrenshöjning: 3+ stöd i öppnarens färg, 6–9 (spärr/konkurrens, ej inbjudan).
    if (len[openerSuit] >= minStod && p >= 6) {
      const L = cheapestLevelAbove(openerSuit, ovLevel, ovSuit)
      return { call: `${L}${LETTER[openerSuit]}` as Bid, rule: 'konkurrenshöjning', explanation: tx({ sv: `${minStod}+ stöd (6–9) → ${L}${SUIT_SYM[openerSuit]} (konkurrens).`, en: `${minStod}+ support (6–9) → ${L}${SUIT_SYM[openerSuit]} (competitive).` }) }
    }
    // NT med stopp i deras färg – bara mot inkliv på 1–2-läget. Mot ett
    // hoppinkliv på 3-läget vore 2NT OLAGLIGT (under deras bud) och 3NT
    // osunt på bara 8+ → då passar svararen i stället (FAS 1 punkt 3).
    // GRADERAT (felrapport #81: ♠KQ ♥J8 ♦AT42 ♣KQ975 = 15 hp med dubbelt stopp
    // fick "pass" över 1♥–(2♣) — förr bjöds bara billigaste sang på 8+, aldrig
    // 3NT, och 5-4-2-2 räknades inte som jämn). Billigaste NT över ett FÄRG-
    // inkliv på nivå `ovLevel` är exakt `ovLevel` (sang rankar över alla färger,
    // R1-fynd #1). Över ett 1-lägesinkliv: 1NT 8–10, 2NT 11–12, 3NT 13+. Över
    // ett 2-lägesinkliv (1NT finns inte): 2NT 10–12, 3NT 13+.
    const sangduglig = isBalanced(hand) || shape(hand).join('') === '5422'
    if (ovLevel <= 2 && sangduglig && hasStopper(hand, ovSuit)) {
      const nt = (L: number, text: string): ResponseResult => ({ call: `${L}NT` as Bid, rule: 'NT med stopp', explanation: text })
      if (p >= 13) return nt(3, tx({ sv: `Jämn hand med stopp i deras ${SUIT_SYM[ovSuit]} och 13+ hp → 3NT (till spel).`, en: `Balanced hand with a stopper in their ${SUIT_SYM[ovSuit]} and 13+ HCP → 3NT (to play).` }))
      if (ovLevel === 1) {
        if (p >= 11) return nt(2, tx({ sv: `Jämn hand med stopp i deras ${SUIT_SYM[ovSuit]}, 11–12 hp → 2NT (inbjudan).`, en: `Balanced hand with a stopper in their ${SUIT_SYM[ovSuit]}, 11–12 HCP → 2NT (invitational).` }))
        if (p >= 8) return nt(1, tx({ sv: `Jämn hand med stopp i deras ${SUIT_SYM[ovSuit]}, 8–10 hp → 1NT.`, en: `Balanced hand with a stopper in their ${SUIT_SYM[ovSuit]}, 8–10 HCP → 1NT.` }))
      } else if (p >= 10) {
        return nt(2, tx({ sv: `Jämn hand med stopp i deras ${SUIT_SYM[ovSuit]}, 10–12 hp → 2NT (inbjudan).`, en: `Balanced hand with a stopper in their ${SUIT_SYM[ovSuit]}, 10–12 HCP → 2NT (invitational).` }))
      }
    }
    // Fritt bud i en 5+ LÅGFÄRG på 2-läget (§5.5, felrapport #55): 10+ hp,
    // utan fit och utan sang-alternativ — rondkrav, lovar värden men inte utgång.
    // …och på 3-LÄGET från 12 hp (sunt förnuft-svepet 2026-09-25, frö 20290750:
    // 1♠–(2♥) med ♠– ♥J98 ♦KJ7 ♣AKQJ982 = 15 hp passade — 3♣ fanns inte).
    for (const m of ['diamonds', 'clubs'] as Suit[]) {
      if (m === openerSuit || m === ovSuit || len[m] < 5) continue
      const L = cheapestLevelAbove(m, ovLevel, ovSuit)
      if (!((L === 2 && p >= 10) || (L === 3 && p >= 12))) continue
      return {
        call: `${L}${LETTER[m]}` as Bid,
        rule: 'fritt bud',
        explanation: tx({ sv: `5+ ${SUIT_SYM[m]} → ${L}${SUIT_SYM[m]} (fritt bud i konkurrens, ${L === 2 ? '10' : '12'}+ hp, rondkrav).`, en: `5+ ${SUIT_SYM[m]} → ${L}${SUIT_SYM[m]} (free bid in competition, ${L === 2 ? '10' : '12'}+ HCP, forcing one round).` }),
      }
    }
    // Efter vår LÅGFÄRGSöppning utan naturligt bud (ägarbeslut 2026-10-11: "i
    // cue-situationen är det viktigare att förmedla poängen än stödet"): 12+ →
    // cue = utgångskrav UTAN stödlöfte (öppnaren visar stopp/handtyp, §5.11);
    // 10–11 med tre kort i öppnarens lågfärg → 1NT även utan stopp i deras färg
    // ("11 eller mindre 1NT, 12+ cue" — händerna som förut cue-bjöd på tre kort;
    // 8–9 passar som förut). 1NT finns bara över ett 1-lägesinkliv.
    // (Inte när de klev in i VÅR färg — då vore "cuen" en höjning av lågfärgen.)
    if (!isMajorOpening && ovSuit !== openerSuit) {
      if (p >= 12) {
        const L = ovLevel + 1
        return { call: `${L}${LETTER[ovSuit]}` as Bid, rule: 'cue (utgångskrav)', explanation: tx({ sv: `12+ hp utan naturligt bud → cue ${SUIT_SYM[ovSuit]} (utgångskrav; lovar inte stöd — partnern visar stopp i deras färg eller sin handtyp).`, en: `12+ HCP with no natural bid → cuebid ${SUIT_SYM[ovSuit]} (game forcing; does not promise support — partner shows a stopper in their suit or describes the hand).` }) }
      }
      if (ovLevel === 1 && p >= 10 && len[openerSuit] >= 3) {
        return { call: '1NT', rule: 'NT utan stopp', explanation: tx({ sv: `10–11 hp och tre kort i partnerns ${SUIT_SYM[openerSuit]}, utan stopp i deras ${SUIT_SYM[ovSuit]} och utan annat bud → 1NT (visar poängen; stödet räcker inte till en höjning).`, en: `10–11 HCP and three cards in partner's ${SUIT_SYM[openerSuit]}, no stopper in their ${SUIT_SYM[ovSuit]} and no other bid → 1NT (shows the values; the support is not enough for a raise).` }) }
      }
    }
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Inget lämpligt i konkurrens → pass.`, en: `Nothing suitable in competition → Pass.` }) }
  }

  // Mot upplysningsdubbling (X) — ägarstruktur 2026-11-16:
  //   1M–(X): Jordan 2NT (4+ trumf, 10+) · XX = EXAKT tre stöd, 8+ · 2M = stöd
  //   med mindre · utan stöd bjuds naturligt som om dubblingen inte fanns.
  //   1m–(X): fyrkorts högfärg → 1♥/1♠ · XX = 8+ UTAN fyrkorts högfärg · 2m
  //   med 4+ stöd och mindre · annars pass.
  // (Förr: XX = 10+ oavsett form, och händer utan stöd under 10 hp passade
  // alltid — även med en fyrkorts högfärg över 1m.)
  if (theirCall === 'X') {
    const os = SUIT_SYM[openerSuit]
    if (isMajorOpening) {
      // Jordan 2NT (§7.8 d): 4+ stöd och limitvärden → 2NT, INTE Jacoby.
      if (len[openerSuit] >= 4 && p >= 10) {
        return { call: '2NT', rule: 'Jordan 2NT', explanation: tx({ sv: `10+ hp, 4+ trumf → 2NT (Jordan, limithöjning+ med fit).`, en: `10+ HCP, 4+ trumps → 2NT (Jordan, limit raise or better with a fit).` }) }
      }
      if (len[openerSuit] === 3 && p >= 8) {
        return { call: 'XX', rule: 'redubbling (tre stöd)', explanation: tx({ sv: `Exakt tre ${os} och 8+ hp → XX (visar stödet och styrkan; partnern bjuder 2${os} svag, 3${os} med 14–15, 4${os} med 16+).`, en: `Exactly three ${os} and 8+ HCP → XX (shows the support and the strength; partner bids 2${os} when weak, 3${os} with 14–15, 4${os} with 16+).` }) }
      }
      if (len[openerSuit] >= minStod) return { call: `2${LETTER[openerSuit]}` as Bid, rule: 'konkurrenshöjning', explanation: tx({ sv: `${minStod}+ stöd → 2${os} (konkurrenshöjning).`, en: `${minStod}+ support → 2${os} (competitive raise).` }) }
      // Utan stöd: naturligt, som om dubblingen inte fanns.
      if (openerSuit === 'hearts' && len.spades >= 4 && p >= 6) {
        return { call: '1S', rule: 'ny färg över X', explanation: tx({ sv: `Inget ${os}-stöd; ${len.spades} ♠ och 6+ hp → 1♠ (naturligt, som utan dubblingen — rondkrav).`, en: `No ${os} support; ${len.spades} ♠ and 6+ HCP → 1♠ (natural, as without the double — forcing one round).` }) }
      }
      if (p >= 10) {
        const lägre = RANK_ORDER.filter((x) => rankIdx(x) < rankIdx(openerSuit) && len[x] >= 4).sort((x, y) => len[y] - len[x] || rankIdx(x) - rankIdx(y))
        const egen = lägre.find((x) => len[x] >= 5) ?? lägre.find((x) => x === 'clubs' || x === 'diamonds')
        if (egen) return { call: `2${LETTER[egen]}` as Bid, rule: 'ny färg över X', explanation: tx({ sv: `Inget ${os}-stöd; 10+ hp och ${len[egen]} ${SUIT_SYM[egen]} → 2${SUIT_SYM[egen]} (naturligt, rondkrav).`, en: `No ${os} support; 10+ HCP and ${len[egen]} ${SUIT_SYM[egen]} → 2${SUIT_SYM[egen]} (natural, forcing one round).` }) }
      }
      if (p >= 8) return { call: '1NT', rule: '1NT över X', explanation: tx({ sv: `Inget ${os}-stöd och ingen färg att visa; 8+ hp → 1NT (naturligt).`, en: `No ${os} support and no suit to show; 8+ HCP → 1NT (natural).` }) }
      return { call: 'P', rule: 'pass', explanation: tx({ sv: `Inget lämpligt → pass.`, en: `Nothing suitable → Pass.` }) }
    }
    // Lågfärgsöppningen: högfärgen först.
    const hf = (['hearts', 'spades'] as Suit[]).filter((x) => len[x] >= 4)
    if (hf.length && p >= 6) {
      const M = hf.length === 2 ? (len.spades > len.hearts || (len.spades === len.hearts && len.spades >= 5) ? 'spades' : 'hearts') : hf[0]
      return { call: `1${LETTER[M]}` as Bid, rule: 'ny färg över X', explanation: tx({ sv: `${len[M]} ${SUIT_SYM[M]} och 6+ hp → 1${SUIT_SYM[M]} (naturligt, som utan dubblingen — rondkrav).`, en: `${len[M]} ${SUIT_SYM[M]} and 6+ HCP → 1${SUIT_SYM[M]} (natural, as without the double — forcing one round).` }) }
    }
    if (p >= 8) return { call: 'XX', rule: 'redubbling', explanation: tx({ sv: `8+ hp utan fyrkorts högfärg → XX (visar styrkan; vi passar inte ut deras flykt).`, en: `8+ HCP without a four-card major → XX (shows the strength; we will not let their escape go unpunished).` }) }
    if (len[openerSuit] >= minStod) return { call: `2${LETTER[openerSuit]}` as Bid, rule: 'konkurrenshöjning', explanation: tx({ sv: `${minStod}+ stöd → 2${os} (konkurrenshöjning).`, en: `${minStod}+ support → 2${os} (competitive raise).` }) }
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Inget lämpligt → pass.`, en: `Nothing suitable → Pass.` }) }
  }

  return { call: 'P', rule: 'pass', explanation: tx({ sv: `Inget lämpligt → pass.`, en: `Nothing suitable → Pass.` }) }
}

// ============================================================================
// Kunskap — stöddubblingen (raderna *stöd-x*, *stöd-x-svar*, *stöd-x-öppnaren*)
// ============================================================================

/** Öppnarens stöddubbling (exakt 3 stöd) i fönstret — eller null (det gamla lagret, familj 4). */
export function openerSupportDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = supportDoubleSeat(f)
  if (!s) return null
  return lawful(f, supportDouble(hand, s.partnerMajor, s.theirCall))
}

/** Svararens svar på partnerns stöddubbling (aldrig bortpassad utom som medvetet straffpass). */
export function answerPartnersSupportDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = supportDoubleToAnswer(f)
  if (!s) return null
  return lawful(f, answerSupportDouble(hand, s.myMajor, s.openerSuit, s.theirBid))
}

/** Stöddubblarens fortsättning: väger partnerns inbjudan (15+ accepterar), låter utgångsbud stå, passar aldrig ett fritt bud. */
export function supportDoublerContinues(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = supportDoubleFollowUpToAnswer(f)
  if (!s) return null
  return lawful(f, supportDoublerRebid(hand, s.myOpenedSuit, s.partnerMajor, s.theirSuit, s.partnerAnswer))
}

/**
 * STÖDDUBBLAREN NÄR PARTNERN VISAR EN ANDRA FÄRG (felrapport #147):
 * 1♣–1♠–(2♦)–X–(3♦)–3♥–? Min dubbling lovade exakt tre kort i partnerns
 * högfärg; partnerns nya färg (efter att de bjudit vidare) visar två färger
 * och ber mig välja. Fyra kort i den nya färgen → höj den; annars preferens
 * tillbaka till den första färgen, billigast. Förr teg alla rader och
 * kravvakten rebjöd öppningsfärgen (4♣ på ♣AT872).
 */
export function supportDoublerPrefers(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || open.seat !== seat || open.level !== 1 || open.strain === 'NT') return null
  const last = f.lastNonPass
  if (!last || last.seat !== PARTNER[seat]) return null
  const nyCb = parseContractBid(last.bid)
  if (!nyCb || nyCb.strain === 'NT') return null
  const mina = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (mina.length !== 2 || mina[1].bid !== 'X') return null
  const xIdx = history.indexOf(mina[1])
  if (f.meaning(xIdx).rule !== 'stöddubbling') return null
  const partners = f.ourContractBids.filter((c) => c.seat === PARTNER[seat])
  if (partners.length !== 2 || partners[1] !== last) return null
  const förstaCb = parseContractBid(partners[0].bid)!
  if (nyCb.strain === förstaCb.strain || nyCb.strain === open.strain || f.theirStrains.has(nyCb.strain)) return null
  const första = SUIT_OF_LETTER[förstaCb.strain]
  const ny = SUIT_OF_LETTER[nyCb.strain]
  const len = lengths(hand)
  if (len[ny] >= 4) {
    const bud = cheapestBidIn(history, seat, nyCb.strain)
    if (bud) return lawful(f, { call: bud, rule: 'stöddubblaren höjer den andra färgen', explanation: tx({ sv: `Partnern visar en andra färg (${SUIT_SYM[ny]}) och jag har ${len[ny]} kort i den → ${prettyBid(bud)} (den längre fiten).`, en: `Partner shows a second suit (${SUIT_SYM[ny]}) and I hold ${len[ny]} cards in it → ${prettyBid(bud)} (the longer fit).` }) })
  }
  const bud = cheapestBidIn(history, seat, förstaCb.strain)
  if (!bud) return null
  return lawful(f, { call: bud, rule: 'stöddubblarens preferens', explanation: tx({ sv: `Partnern visar en andra färg (${SUIT_SYM[ny]}) och ber mig välja: tre ${SUIT_SYM[första]} (visade med stöddubblingen) och bara ${len[ny]} ${SUIT_SYM[ny]} → ${prettyBid(bud)} (preferens, lovar inget extra).`, en: `Partner shows a second suit (${SUIT_SYM[ny]}) and asks me to choose: three ${SUIT_SYM[första]} (shown by the support double) and only ${len[ny]} ${SUIT_SYM[ny]} → ${prettyBid(bud)} (preference, promises nothing extra).` }) })
}

// ============================================================================
// Kunskap — den negativa dubblingen (raderna *negativ-x-öppnaren*, *negativ-dubblaren*)
// ============================================================================

/** Öppnarens svar på partnerns negativa dubbling (rondkrav — aldrig pass). */
export function answerPartnersNegativeDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const n = negativeDoubleToAnswer(f)
  if (!n) return null
  return lawful(f, openerAnswerNegativeDouble(hand, n.ourOpen, n.theirCall))
}

/**
 * Läge (felrapport #88, ägarens struktur 2026-09-28): jag öppnade 1 i färg, de
 * klev in i färg, partnern dubblade negativt och FJÄRDE hand bjöd vidare
 * (höjde / ny färg) — partnerns X är obesvarat och jag är i tur. Exakt ett
 * inkliv + ett bud från dem, bara öppningen från oss, partnerns enda besked = X.
 */
export function negativeDoubleOverbidToAnswer(f: AuctionFacts): { ourOpen: Suit; theirOvercall: string; theirLast: string } | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || open.seat !== seat || open.level !== 1) return null
  const ourOpen = SUIT_OF_LETTER[open.strain]
  if (!ourOpen) return null // 1NT-öppning → X:et är något annat än negativt
  if (f.ourContractBids.length !== 1) return null
  const partnerCalls = history.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
  if (partnerCalls.length !== 1 || partnerCalls[0].bid !== 'X') return null
  const xIdx = history.indexOf(partnerCalls[0])
  const last = f.lastNonPass
  if (!last || side(last.seat) === side(seat) || history.indexOf(last) < xIdx) return null
  const lastCb = parseContractBid(last.bid)
  if (!lastCb || lastCb.strain === 'NT') return null
  const theirBids = f.theirContractBids
  if (theirBids.length !== 2 || history.indexOf(theirBids[0]) > xIdx) return null
  if (parseContractBid(theirBids[0].bid)!.strain === 'NT') return null // 1NT-inkliv → X:et var straff
  return { ourOpen, theirOvercall: theirBids[0].bid, theirLast: last.bid }
}

/**
 * Öppnarens svar på partnerns negativa dubbling när FJÄRDE hand bjudit vidare
 * (felrapport #88, bricka 7: 1♦–(2♣)–X–(3♣)–? Väst ♠T ♥AK96 ♦AT742 ♣953
 * passade — 5♦ stod). Ägarens regel: dubblingen ber om ett svar, och tiga kan
 * bli dyrt — "nästan som att passa på en högfärgsfråga eller överföring".
 * I ordning: (1) objuden 4-korts högfärg → bjud den billigast; (2) annars egen
 * 5+ öppningsfärg → rebjud den; (3) annars X — "visa din hand". (1)/(2) bara
 * på 3-läget eller lägre (på 4-läget dömer de vanliga utgångsreglerna).
 */
export function answerNegativeDoubleOverTheirBid(hand: Hand, f: AuctionFacts): Kunskap | null {
  const n = negativeDoubleOverbidToAnswer(f)
  if (!n) return null
  const { history, seat } = f
  const len = lengths(hand)
  const legal = legalCalls(history, seat)
  const theirSuits = new Set([parseBid(n.theirOvercall).suit, parseBid(n.theirLast).suit])
  const lowEnough = (bid: string) => parseContractBid(bid)!.level <= 3
  // FYRA-FYRA i båda objudna högfärgerna → X = "välj högfärg" (ägarbeslut
  // 2026-12-22, felrapport #185): 3♥ riskerar en 4-3 när partnern har spadern.
  const bådaObjudna = (['hearts', 'spades'] as Suit[]).every((m) => m !== n.ourOpen && !theirSuits.has(m))
  if (bådaObjudna && len.hearts === 4 && len.spades === 4 && legal.includes('X' as Bid) && parseContractBid(n.theirLast)!.level <= 3) return {
    call: 'X', rule: 'öppnarens dubbling (visa din hand)',
    explanation: tx({ sv: `Partnerns negativa dubbling ber om svar; med fyra kort i båda högfärgerna dubblar jag → X (välj högfärg).`, en: `Partner's negative double asks for an answer; with four cards in both majors I double → X (pick a major).` }),
  }
  for (const m of ['hearts', 'spades'] as Suit[]) {
    if (m === n.ourOpen || theirSuits.has(m) || len[m] < 4) continue
    const bid = cheapestBidIn(history, seat, LETTER[m])
    if (bid && legal.includes(bid) && lowEnough(bid)) return {
      call: bid, rule: 'svar på negativ dubbling',
      explanation: tx({ sv: `Partnerns negativa dubbling ber om svar även efter deras ${prettyBid(n.theirLast)}: 4+ ${SUIT_SYM[m]} → ${prettyBid(bid)} (kan vara minimum).`, en: `Partner's negative double asks for an answer even after their ${prettyBid(n.theirLast)}: 4+ ${SUIT_SYM[m]} → ${prettyBid(bid)} (may be minimum).` }),
    }
  }
  if (len[n.ourOpen] >= 5) {
    const bid = cheapestBidIn(history, seat, LETTER[n.ourOpen])
    if (bid && legal.includes(bid) && lowEnough(bid)) return {
      call: bid, rule: 'svar på negativ dubbling',
      explanation: tx({ sv: `Partnerns negativa dubbling ber om svar även efter deras ${prettyBid(n.theirLast)}: ingen fjärde högfärg men 5+ ${SUIT_SYM[n.ourOpen]} → ${prettyBid(bid)} (kan vara minimum).`, en: `Partner's negative double asks for an answer even after their ${prettyBid(n.theirLast)}: no unbid major but 5+ ${SUIT_SYM[n.ourOpen]} → ${prettyBid(bid)} (may be minimum).` }),
    }
    // SEX kort i öppningsfärgen bjuds om även på 4-läget (felrapport #120:
    // 1♦–(1♥)–X–(3♥)–? med ♦AJT876 → 4♦, inte X) — under utgång, dvs. lågfärg.
    if (len[n.ourOpen] >= 6 && bid && legal.includes(bid) && parseContractBid(bid)!.level === 4 && (n.ourOpen === 'clubs' || n.ourOpen === 'diamonds')) return {
      call: bid, rule: 'svar på negativ dubbling',
      explanation: tx({ sv: `Partnerns negativa dubbling ber om svar även efter deras ${prettyBid(n.theirLast)}: ingen fjärde högfärg men ${len[n.ourOpen]} kort i ${SUIT_SYM[n.ourOpen]} → ${prettyBid(bid)} (lång färg bjuds om även på 4-läget; kan vara minimum).`, en: `Partner's negative double asks for an answer even after their ${prettyBid(n.theirLast)}: no unbid major but ${len[n.ourOpen]} cards in ${SUIT_SYM[n.ourOpen]} → ${prettyBid(bid)} (a long suit is rebid even at the 4-level; may be minimum).` }),
    }
  }
  if (legal.includes('X' as Bid)) return {
    call: 'X', rule: 'öppnarens dubbling (visa din hand)',
    explanation: tx({ sv: `Partnerns negativa dubbling ber om svar; jag har ingen färg att visa på den här nivån (ingen objuden 4-korts högfärg och ingen lång öppningsfärg som ryms) → X (visa din hand).`, en: `Partner's negative double asks for an answer; I have no suit to show at this level (no unbid 4-card major and no long opening suit that fits) → X (show your hand).` }),
  }
  return null
}

/**
 * Läge: jag negativ-dubblade partnerns 1-läges färgöppning, fjärde hand bjöd
 * vidare och öppnaren svarade med X ("visa din hand", felrapport #88). Mitt enda
 * besked = X, vår sida bara öppningen, deras sida exakt två färgbud, partnerns X
 * är senaste icke-pass och kom efter deras andra bud.
 */
export function showHandToAnswer(f: AuctionFacts): { ourOpen: Suit; theirSuits: Suit[] } | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || open.seat !== PARTNER[seat] || open.level !== 1) return null
  const ourOpen = SUIT_OF_LETTER[open.strain]
  if (!ourOpen) return null
  if (f.ourContractBids.length !== 1) return null
  const myCalls = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (myCalls.length !== 1 || myCalls[0].bid !== 'X') return null
  // Partnerns X är senaste besked — eller deras redubbling direkt på den
  // (felrapport #185: förr pass utan regel → deras kontrakt redubblat stod).
  const sista = f.lastNonPass
  const last = sista && sista.bid === 'XX' && side(sista.seat) !== side(seat) ? history[history.indexOf(sista) - 1] : sista
  if (!last || last.seat !== PARTNER[seat] || last.bid !== 'X') return null
  const theirBids = f.theirContractBids
  if (theirBids.length !== 2) return null
  const xIdx = history.indexOf(myCalls[0])
  if (history.indexOf(theirBids[0]) > xIdx || history.indexOf(theirBids[1]) < xIdx || history.indexOf(last) < history.indexOf(theirBids[1])) return null
  const theirSuits = theirBids.map((c) => parseBid(c.bid).suit).filter((s): s is Suit => s !== null)
  if (theirSuits.length !== 2) return null // sanginkliv → X:en är straff
  return { ourOpen, theirSuits }
}

/**
 * Negativ-dubblaren VISAR SIN HAND på öppnarens X (felrapport #88): partnern har
 * varken en fjärde högfärg eller 5+ i öppningsfärgen och kan vara minimum, så
 * jag beskriver — aldrig en utgångsblås på stödpoäng (FIX 6 mönster 1, frö
 * 20261090: 5♣ på 10 hp). I ordning: (1) 4+ stöd i öppningsfärgen → billigaste
 * höjningen (13+ hp → 4M med högfärgsfit); (2) egen 5+ objuden färg; (3) 4-korts
 * objuden färg; (4) sang med stopp i båda deras färger; (5) pass (straff).
 */
export function showHandAfterOpenersDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const n = showHandToAnswer(f)
  if (!n) return null
  const { history, seat } = f
  const len = lengths(hand)
  const legal = legalCalls(history, seat)
  const rule = 'visar handen efter öppnarens dubbling'
  const isMajorSuit = (s: Suit) => s === 'hearts' || s === 'spades'
  // Färgbud på 3-läget eller lägre; en 5-korts HÖGFÄRG får även visas på 4-läget
  // (deras 4♣ tryckte upp den — motorbytets facit frö 20272221: 4♠ på ♠KQT53).
  const ok = (bid: string | null, maxLevel = 3): bid is string => !!bid && legal.includes(bid as Bid) && parseContractBid(bid)!.level <= maxLevel
  const unbid = RANK_ORDER.filter((s) => s !== n.ourOpen && !n.theirSuits.includes(s))
  if (len[n.ourOpen] >= 4) {
    // Stödpoäng mot den kända fiten (renons/singel räknas — frö 20271643:
    // ♠AT963 ♥Q6432 ♦K87 ♣— = 14 → 4♥, inte 3♥); högfärgsutgång från 13.
    const sp = pointsWithFloor(hand, n.ourOpen, 'support').points
    if (isMajorSuit(n.ourOpen) && sp >= 13 && legal.includes(`4${LETTER[n.ourOpen]}` as Bid)) return {
      call: `4${LETTER[n.ourOpen]}`, rule, explanation: tx({ sv: `Öppnaren bad mig visa handen: 4+ stöd i ${SUIT_SYM[n.ourOpen]} och utgångsvärden (${sp} stödpoäng) → 4${SUIT_SYM[n.ourOpen]}.`, en: `Opener asked me to show my hand: 4+ support in ${SUIT_SYM[n.ourOpen]} and game values (${sp} support points) → 4${SUIT_SYM[n.ourOpen]}.` }),
    }
    const raise = cheapestBidIn(history, seat, LETTER[n.ourOpen])
    if (ok(raise)) return { call: raise, rule, explanation: tx({ sv: `Öppnaren bad mig visa handen: 4+ stöd i ${SUIT_SYM[n.ourOpen]} → ${prettyBid(raise)} (höjning, ej krav — öppnaren kan vara minimum).`, en: `Opener asked me to show my hand: 4+ support in ${SUIT_SYM[n.ourOpen]} → ${prettyBid(raise)} (raise, non-forcing — opener may be minimum).` }) }
  }
  // BÅDA högfärgerna objudna: öppnarens X kan vara "välj högfärg" (4-4, ägarbeslut
  // 2026-12-22, felrapport #185) → min fyrkorts högfärg före sang och övriga färger (den längre; lika →
  // den billigare). Fyra+ stöd i öppningsfärgen höjs först (låset från #88).
  if (unbid.includes('hearts') && unbid.includes('spades')) {
    const m: Suit | null = len.hearts >= 4 && len.hearts >= len.spades ? 'hearts' : len.spades >= 4 ? 'spades' : null
    const bid = m ? cheapestBidIn(history, seat, LETTER[m]) : null
    if (m && ok(bid, len[m] >= 5 ? 4 : 3)) return { call: bid, rule, explanation: tx({ sv: `Öppnarens dubbling ber mig välja högfärg: ${len[m]} kort i ${SUIT_SYM[m]} → ${prettyBid(bid)} (ej krav).`, en: `Opener's double asks me to pick a major: ${len[m]} cards in ${SUIT_SYM[m]} → ${prettyBid(bid)} (non-forcing).` }) }
  }
  const suitBid = (min: number): Kunskap | null => {
    for (const s of [...unbid].reverse()) {
      if (len[s] < min) continue
      const bid = cheapestBidIn(history, seat, LETTER[s])
      if (ok(bid, min >= 5 && isMajorSuit(s) ? 4 : 3)) return { call: bid, rule, explanation: tx({ sv: `Öppnaren bad mig visa handen: ${min}+ ${SUIT_SYM[s]} → ${prettyBid(bid)} (naturligt, ej krav).`, en: `Opener asked me to show my hand: ${min}+ ${SUIT_SYM[s]} → ${prettyBid(bid)} (natural, non-forcing).` }) }
    }
    return null
  }
  const five = suitBid(5)
  if (five) return five
  // Sang med stopp i BÅDA deras färger går före en 4-kortsfärg (mer beskrivande).
  if (n.theirSuits.every((s) => hasStopper(hand, s))) {
    const nt = cheapestBidIn(history, seat, 'NT')
    if (ok(nt)) return { call: nt, rule, explanation: tx({ sv: `Öppnaren bad mig visa handen: stopp i båda deras färger → ${prettyBid(nt)} (naturligt, ej krav).`, en: `Opener asked me to show my hand: stoppers in both their suits → ${prettyBid(nt)} (natural, non-forcing).` }) }
  }
  const four = suitBid(4)
  if (four) return four
  return { call: 'P', rule, explanation: tx({ sv: `Öppnaren bad mig visa handen: ingen färg att visa och inget stopp → pass (straff).`, en: `Opener asked me to show my hand: no suit to show and no stopper → Pass (penalty).` }) }
}

/**
 * Öppnaren efter negativ-dubblarens HÖGFÄRGSSVAR på öppnarens X (felrapport #185):
 * svaret är ej krav och lovar bara fyra kort. Tre+ stöd → pass (fyra stöd och
 * 15+ hp → utgång); högst två kort → tillbaka till öppningsfärgen med fyra+.
 */
export function openerAfterMajorAnswerSeat(f: AuctionFacts): { ourOpen: Suit; major: Suit } | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || open.seat !== seat || open.level !== 1) return null
  const ourOpen = SUIT_OF_LETTER[open.strain]
  if (!ourOpen) return null
  const mina = history.filter((c) => c.seat === seat && c.bid !== 'P')
  const partners = history.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
  if (mina.length !== 2 || mina[1].bid !== 'X' || partners.length !== 2 || partners[0].bid !== 'X') return null
  if (f.theirContractBids.length !== 2 || f.lastContract !== partners[1]) return null
  if (history.indexOf(mina[1]) < history.indexOf(f.theirContractBids[1]) || history.indexOf(partners[0]) > history.indexOf(f.theirContractBids[1])) return null
  const cb = parseContractBid(partners[1].bid)
  const major = cb ? SUIT_OF_LETTER[cb.strain] : null
  if (!cb || cb.level !== 3 || (major !== 'hearts' && major !== 'spades') || major === ourOpen) return null
  if (f.theirContractBids.some((c) => parseBid(c.bid).suit === major)) return null
  return { ourOpen, major }
}
export function openerAfterMajorAnswer(hand: Hand, f: AuctionFacts): Kunskap | null {
  const n = openerAfterMajorAnswerSeat(f)
  if (!n) return null
  const len = lengths(hand)
  const legal = legalCalls(f.history, f.seat)
  const M = SUIT_SYM[n.major]
  if (len[n.major] >= 4 && hcp(hand) >= 15 && legal.includes(`4${LETTER[n.major]}` as Bid)) return {
    call: `4${LETTER[n.major]}`, rule: 'öppnaren efter högfärgssvaret',
    explanation: tx({ sv: `Partnern valde ${M}: fyra stöd och ${hcp(hand)} hp → 4${M}.`, en: `Partner picked ${M}: four-card support and ${hcp(hand)} HCP → 4${M}.` }),
  }
  if (len[n.major] <= 2 && len[n.ourOpen] >= 4) {
    const bid = cheapestBidIn(f.history, f.seat, LETTER[n.ourOpen])
    if (bid && legal.includes(bid) && parseContractBid(bid)!.level <= 4) return {
      call: bid, rule: 'öppnaren efter högfärgssvaret',
      explanation: tx({ sv: `Partnern valde ${M}, men jag har bara ${len[n.major]} kort där → ${prettyBid(bid)}, tillbaka till min öppningsfärg (ej krav).`, en: `Partner picked ${M}, but I hold only ${len[n.major]} there → ${prettyBid(bid)}, back to my opening suit (non-forcing).` }),
    }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnern valde ${M} på min dubbling (ej krav). Med ${len[n.major]} kort där och ingen extra styrka passar jag.`, en: `Partner picked ${M} over my double (non-forcing). With ${len[n.major]} cards there and no extras I pass.` }) }
}

/**
 * Negativ-dubblarens andra tur (§7.4): först höjningen av partnerns svar med
 * fit (`raiseWithFit` — samma dom som det gamla lagrets catch-all gav), sedan
 * invit-fortsättningen för 9–12-handen (fel färg-spåret fix 5b) och den svaga
 * preferensen (pliktsvepet K2): preferens till öppningsfärgen, egen 5+/6+
 * färg billigast, 2NT med stopp. 13+ (utgångsvärden) och svagare händer utan
 * något att säga lämnas åt det gamla lagret (null).
 */
/**
 * Negativ-dubblarens slamport mot partnerns FÄRGSVAR (kaptensregeln §5.2, hål ur
 * felrapporterna #135–#142): 31+ ihop mot visat minimum (`min`: 12 efter billigt
 * svar, 16 efter hopp). Med fit → 4NT (essfråga i partnerns färg); utan fit 6NT
 * med 33 ihop, jämn hand och stopp i deras färg. Förr stannade 22 hp i 3NT.
 */
function negativeDoublerSlam(
  hand: Hand, f: AuctionFacts,
  s: { open: { strain: string }; answer: { strain: string }; their: { strain: string }; answerCall: ResolvedCall }, min: number,
): Kunskap | null {
  const suit = SUIT_OF_LETTER[s.answer.strain]
  const ihop = hcp(hand) + min
  if (!suit || ihop < 31) return null
  const legal = legalCalls(f.history, f.seat)
  // Ny färg och klöver kan vara fyra kort → fyra stöd; rebjuden öppningsfärg → tre.
  const krav = s.answer.strain === s.open.strain && s.answer.strain !== 'C' ? 3 : 4
  if (lengths(hand)[suit] >= krav && legal.includes('4NT')) return {
    call: '4NT', rule: '1430 RKC',
    explanation: tx({ sv: `Fit i partnerns ${SWE_SYM[s.answer.strain]} och minst 31 ihop mot visade ${min} → 4NT (frågar nyckelkort).`, en: `Fit in partner's ${SWE_SYM[s.answer.strain]} and at least 31 combined opposite the ${min} shown → 4NT (asks for keycards).` }),
  }
  if (ihop >= 33 && isBalanced(hand) && hasStopper(hand, SUIT_OF_LETTER[s.their.strain]) && legal.includes('6NT')) return {
    call: '6NT', rule: '6NT till spel',
    explanation: tx({ sv: `Jämn hand, stopp i deras ${SWE_SYM[s.their.strain]} och minst 33 ihop mot visade ${min} → 6NT.`, en: `Balanced hand, a stopper in their ${SWE_SYM[s.their.strain]} and at least 33 combined opposite the ${min} shown → 6NT.` }),
  }
  return null
}

/** `vulnerable`: zonen styr stoppfrågans hp-golv mot minimum-återbudet (ägarbeslut 2026-10-31). */
export function negativeDoublerContinues(hand: Hand, f: AuctionFacts, vulnerable = false): Kunskap | null {
  const s = negativeDoublerSeat(f)
  if (!s) return null
  const { history, seat } = f
  const { open, answer, their: theirCb, answerCall } = s

  const suitAnswer = answer.strain !== 'NT'
  const slam = negativeDoublerSlam(hand, f, s, 12)
  if (slam) return slam

  // Höjningen av den svarade färgen (fit + tillräckliga stödpoäng) går före:
  // dubblaren får inte dra en egen sidofärg förbi en höjning (regressions-
  // vakter 20261621/20261351: dubbelton-höjning av rebjuden 1M resp. 5-korts
  // ruterstöd). Förr gav det gamla lagrets catch-all samma höjning.
  // Partnerns billiga svar = MINIMUM (12–14): höjningen räknar mot det (ägarbeslut 2026-10-31).
  const raise = suitAnswer ? raiseWithFit(hand, f, answer, { minimumRebid: true, vulnerable }) : null
  if (raise) {
    // Beslutat pass ur minimum-läget (ägarbeslut 2026-10-31): tävla så lågt som möjligt.
    if (raise.bid === 'P') return { call: 'P', rule: 'höjning efter negativ dubbling (pass)', explanation: raise.explanation ?? '' }
    const lvl = parseContractBid(raise.bid)!.level
    const gameLvl = answer.strain === 'H' || answer.strain === 'S' ? 4 : 5
    // Felrapport #100: fit-höjningens stoppfråge-cue i deras färg bär cue-regeln.
    if (parseContractBid(raise.bid)!.strain === theirCb.strain) {
      return { call: raise.bid, rule: 'negativ-dubblarens cue (utgångskrav)', explanation: raise.explanation ?? '' }
    }
    const grad = lvl >= gameLvl || raise.bid === '3NT' ? 'utgång' : arInbjudandeHopp(raise) ? 'inbjudan' : 'enkel'
    return { call: raise.bid, rule: `höjning efter negativ dubbling (${grad})`, explanation: raise.explanation ?? '' }
  }

  const p = hcp(hand)
  const len = lengths(hand)
  const theirSuit = SUIT_OF_LETTER[theirCb.strain]
  const legal = legalCalls(history, seat)

  // Utgångsvärden (13+) utan fit för svaret (etapp 4 familj 3, 2026-09-08):
  // partnerns sang-svar visade stopp och minimum → 3NT; partnerns färgsvar
  // utan fit → 3NT med jämn hand och eget stopp i deras färg. Förr föll de
  // här händerna till det gamla lagrets catch-all, som bjöd en 4-kortsfärg på
  // 2-läget (avvikelsedumpen 20270004: 1♦–(1♠)–X–P–1NT–P med ♠54 ♥AJ54 ♦AJ6
  // ♣KJ98 → 2♣, nu 3NT). Övriga 13+-händer (ojämna, utan stopp) lämnas åt
  // det gamla lagret tills familj 4.
  if (p >= 13) {
    const nt = legal.includes('3NT' as Bid)
    if (nt && !suitAnswer) return {
      call: '3NT', rule: 'negativ-dubblarens utgång',
      explanation: tx({ sv: `Utgångsvärden (13+) mot partnerns ${prettyBid(answerCall.bid)} (minimum med stopp i deras ${SWE_SYM[theirCb.strain]}) → 3NT.`, en: `Game values (13+) opposite partner's ${prettyBid(answerCall.bid)} (minimum with a stopper in their ${SWE_SYM[theirCb.strain]}) → 3NT.` }),
    }
    if (nt && isBalanced(hand) && hasStopper(hand, theirSuit)) return {
      call: '3NT', rule: 'negativ-dubblarens utgång',
      explanation: tx({ sv: `Utgångsvärden (13+), jämn hand med stopp i deras ${SWE_SYM[theirCb.strain]} och ingen fit för partnerns ${prettyBid(answerCall.bid)} → 3NT.`, en: `Game values (13+), balanced hand with a stopper in their ${SWE_SYM[theirCb.strain]} and no fit for partner's ${prettyBid(answerCall.bid)} → 3NT.` }),
    }
    return null
  }

  // Partnerns SANGSVAR (1NT/2NT = minimum med stopp): 10–12 bjuder 2NT
  // (inbjudan), en egen 6+ färg visas nedan; annars pass via det gamla lagret.
  if (!suitAnswer) {
    if (p >= 10 && legal.includes('2NT' as Bid)) return {
      call: '2NT', rule: 'negativ-dubblarens invit-fortsättning',
      explanation: tx({ sv: `10–12 hp mot partnerns ${prettyBid(answerCall.bid)} (minimum med stopp) → 2NT (inbjudan, ej krav).`, en: `10–12 HCP opposite partner's ${prettyBid(answerCall.bid)} (minimum with a stopper) → 2NT (invitational, non-forcing).` }),
    }
  }

  // Experterna (ägarbeslut 2026-10-08, Pavlicek): efter den TVETYDIGA dubblingen
  // (lågfärgsöppning, 2-lägesinkliv, båda högfärgerna objudna) bjöd öppnaren
  // utan hopp en högfärg jag saknar (högst två) fast jag har fyra i den andra →
  // preferens till öppningsfärgen = "jag visade den ANDRA högfärgen"; öppnaren
  // bjuder den med fyra kort (`openerShowsOtherMajorAfterPreference`).
  if (suitAnswer && (open.strain === 'C' || open.strain === 'D') && theirCb.level >= 2 && (answer.strain === 'H' || answer.strain === 'S')) {
    const other = answer.strain === 'H' ? 'spades' : 'hearts'
    const theirIsMajor = theirCb.strain === 'H' || theirCb.strain === 'S'
    if (!theirIsMajor && len[SUIT_OF_LETTER[answer.strain]] <= 2 && len[other] >= 4) {
      const pref = cheapestBidIn(history, seat, open.strain)
      if (pref && Number(pref[0]) <= 3 && legal.includes(pref)) return {
        call: pref, rule: 'negativ-dubblarens preferens (visar andra högfärgen)',
        explanation: tx({ sv: `Partnerns ${prettyBid(answerCall.bid)} var inte min högfärg (högst två kort) — preferens ${prettyBid(pref)} till öppningsfärgen visar att dubblingen hade ${SWE_SYM[other === 'spades' ? 'S' : 'H']} (fyra kort). Partnern bjuder den med fyra.`, en: `Partner's ${prettyBid(answerCall.bid)} was not my major (at most two cards) — preference ${prettyBid(pref)} to the opening suit shows that the double had ${SWE_SYM[other === 'spades' ? 'S' : 'H']} (four cards). Partner bids it with four.` }),
      }
    }
  }

  // Pliktsvepet K2 (2026-09-02): SVAG PREFERENS till öppningsfärgen. Partnerns
  // tvingade svar på min dubbling landade i en färg jag stöder sämre än
  // öppningsfärgen (frö 20262871: 1♦–(1♠)–X–P–2♣ med ♦K752 ♣73 → 2♦, förr pass).
  // Samma kriterier som advancerns preferens (§7.1, felrapport #56): kostar
  // preferensen ingen nivå räcker lika lång eller längre öppningsfärg (minst 3
  // kort); kostar den en nivå krävs klar skillnad (2+ kort). Aldrig förbi utgång.
  if (suitAnswer && p < 10 && answer.strain !== open.strain) {
    const pref = cheapestBidIn(history, seat, open.strain)
    if (pref) {
      const lvl = Number(pref[0])
      const gameLvl = open.strain === 'H' || open.strain === 'S' ? 4 : 5
      const costs = lvl > answer.level
      const lo = len[SUIT_OF_LETTER[open.strain]]
      const la = len[SUIT_OF_LETTER[answer.strain]]
      const better = lo >= 3 && (costs ? lo >= la + 2 : lo >= la)
      if (better && lvl <= gameLvl && legal.includes(pref)) return {
        call: pref, rule: 'negativ-dubblarens preferens',
        explanation: tx({ sv: `Partnerns ${prettyBid(answerCall.bid)} var ett tvingat svar på min dubbling; bättre stöd i öppningsfärgen ${SWE_SYM[open.strain]} (${lo}–${la}) → ${prettyBid(pref)} (preferens, ej krav).`, en: `Partner's ${prettyBid(answerCall.bid)} was a forced answer to my double; better support for the opening suit ${SWE_SYM[open.strain]} (${lo}–${la}) → ${prettyBid(pref)} (preference, non-forcing).` }),
      }
    }
  }

  const hasSix = SUIT_STRAINS.some((st) => st !== theirCb.strain && len[SUIT_OF_LETTER[st]] >= 6)
  if (p < 10 && !(p >= 9 && hasSix)) return null // under invitzonen → pass som förr

  // 1. Invit-preferens: 3+ stöd i partnerns ÖPPNINGSFÄRG när svaret var en annan.
  // MEN inte i en MINOR när handen är balanserad med stopp i deras färg (felrapport
  // #71): då är 3NT rätt utgång (9 stick), inte 5m (11) — så en jämn hand med
  // stopp bjuder hellre 2NT (steg 3 nedan). Öppnade partnern en HÖGFÄRG går
  // preferensen före (4M slår 3NT).
  const openerMinor = open.strain === 'C' || open.strain === 'D'
  const preferNTOverMinor = openerMinor && isBalanced(hand) && hasStopper(hand, theirSuit)
  if (suitAnswer && !preferNTOverMinor && answer.strain !== open.strain && len[SUIT_OF_LETTER[open.strain]] >= 3) {
    const cheapest = cheapestBidIn(history, seat, open.strain)
    if (cheapest) {
      const lvl = Math.min(Number(cheapest[0]) + (p >= 11 ? 1 : 0), 3)
      const bid = `${lvl}${open.strain}` as Bid
      if (legal.includes(bid)) return {
        call: bid, rule: 'negativ-dubblarens invit-fortsättning',
        explanation: tx({ sv: `3-korts stöd för partnerns öppnade ${SWE_SYM[open.strain]} → ${lvl === Number(cheapest[0]) ? 'preferens' : 'invit-preferens'} ${prettyBid(bid)} (ej krav).`, en: `3-card support for partner's opening ${SWE_SYM[open.strain]} → ${lvl === Number(cheapest[0]) ? 'preference' : 'invitational preference'} ${prettyBid(bid)} (non-forcing).` }),
      }
    }
  }

  // 2. Egen 5+ färg (9 hp kräver 6+): längsta först, billigast — ej krav.
  const own = SUIT_STRAINS.filter(
    (st) =>
      st !== theirCb.strain && st !== open.strain && st !== answer.strain &&
      len[SUIT_OF_LETTER[st]] >= (p >= 10 ? 5 : 6),
  ).sort((a, b) => len[SUIT_OF_LETTER[b]] - len[SUIT_OF_LETTER[a]])
  for (const st of own) {
    const bid = cheapestBidIn(history, seat, st)
    if (bid && Number(bid[0]) <= 3 && legal.includes(bid)) return {
      call: bid, rule: 'negativ-dubblarens invit-fortsättning',
      explanation: tx({ sv: `6+ ${SWE_SYM[st]} — rebjuder färgen billigast (invit, ej krav) i stället för att passa partnerns tvingade svar.`, en: `6+ ${SWE_SYM[st]} — bids the suit as cheaply as possible (invitational, non-forcing) rather than passing partner's forced answer.` }),
    }
  }

  // 3. Jämn hand med stopp i deras färg → 2NT (invit).
  if (isBalanced(hand) && hasStopper(hand, theirSuit) && legal.includes('2NT' as Bid)) {
    return {
      call: '2NT', rule: 'negativ-dubblarens invit-fortsättning',
      explanation: tx({ sv: `Jämn med stopp i deras ${SWE_SYM[theirCb.strain]} → 2NT (invit, ej krav).`, en: `Balanced with a stopper in their ${SWE_SYM[theirCb.strain]} → 2NT (invitational, non-forcing).` }),
    }
  }
  return null
}

/**
 * ÖPPNAREN svarar negativ-dubblarens 2NT-INBJUDAN (felrapport #71). Efter
 * 1m–(inkliv)–X–P–1y–P–2NT står öppnaren i tur: mitt återbud visade 12–15, så
 * jag accepterar utgången (3NT) med maximum (14+), passar med minimum (12–13).
 * Förr fanns ingen regel → öppnaren passade en 14:a och 3NT missades.
 */
export function openerAnswersNegativeInvit(hand: Hand, f: AuctionFacts): Kunskap | null {
  const open = f.opening
  if (!open || open.seat !== f.seat || open.level !== 1 || open.strain === 'NT') return null
  // Partnern (negativ-dubblaren) dubblade tidigare och har nu bjudit 2NT (invit).
  if (!f.history.some((c) => c.seat === PARTNER[f.seat] && c.bid === 'X')) return null
  const last = f.lastNonPass
  if (!last || last.seat !== PARTNER[f.seat] || last.bid !== '2NT') return null
  // Min tur: inget kontraktsbud efter partnerns 2NT.
  const idx = f.history.lastIndexOf(last)
  if (f.history.slice(idx + 1).some((c) => c.bid !== 'P')) return null
  const legal = legalCalls(f.history, f.seat)
  if (hcp(hand) >= 14 && legal.includes('3NT' as Bid)) return {
    call: '3NT', rule: 'svar på negativ dubbling',
    explanation: tx({ sv: `Maximum (14–15) mot partnerns 2NT-inbjudan → 3NT (till spel).`, en: `Maximum (14–15) opposite partner's 2NT invitation → 3NT (to play).` }),
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: `Minimum (12–13) mot partnerns 2NT-inbjudan → pass, delkontraktet står.`, en: `Minimum (12–13) opposite partner's 2NT invitation → Pass, the partscore stands.` }) }
}

// ============================================================================
// Kunskap — redubblarens andra bud (felrapport #98, ägarbeslut 2026-10-06)
// ============================================================================

/**
 * Redubblarens stol: partnern öppnade 1 i färg, LHO dubblade (upplysning), jag
 * redubblade (10+), de flydde till en FÄRG, partnern passade och det är min tur
 * direkt efter (bara pass sedan flykten). Partnerns pass efter vår XX är inget
 * minimum — det säger "inget eget att säga, du bestämmer" — så redubblaren
 * får aldrig tolka det som ett avslut (förr föll budet till fit-höjningens
 * "partnern har passat (minimum) → 2M").
 */
export function redoublerSeat(f: AuctionFacts): { openerSuit: Suit; theirSuit: Suit; escape: ResolvedCall } | null {
  const open = f.opening
  if (!open || open.seat !== f.partner || open.level !== 1) return null
  const openerSuit = SUIT_OF_LETTER[open.strain]
  if (!openerSuit) return null
  const h = f.history
  const i = open.index
  // Exakt: öppning, deras X, min XX, deras färgbud, partnerns pass, (deras pass), min tur.
  if (h.length !== i + 5 && h.length !== i + 6) return null
  if (h[i + 1]?.bid !== 'X' || h[i + 2]?.bid !== 'XX' || h[i + 2].seat !== f.seat) return null
  const escape = h[i + 3]
  if (!escape || side(escape.seat) === side(f.seat)) return null
  const cb = parseContractBid(escape.bid)
  if (!cb || cb.strain === 'NT') return null
  const theirSuit = SUIT_OF_LETTER[cb.strain]
  if (!theirSuit) return null
  if (h[i + 4]?.bid !== 'P' || h[i + 4].seat !== f.partner) return null
  if (h.length === i + 6 && h[i + 5].bid !== 'P') return null
  return { openerSuit, theirSuit, escape }
}

/**
 * Redubblarens andra bud när de flytt och partnern passat (§7.8 b):
 *   · stöd i partnerns HÖGFÄRG (3+): 13+ stödpoäng → 4M (utgång), 10–12 → 3M
 *     (inbjudan). Gäller när öppnaren passat en flykt under 2M (sedan
 *     2026-11-16 bjuder öppnaren annars själv 2M/3M/4M — redubbling.ts).
 *   · utan stöd men 4+ bra kort i färgen de flydde till (minst 5 hp där) → X
 *     (straff; vi äger given efter XX).
 *   · annars null → de vanliga vägarna (fritt bud i egen färg, sang, pass).
 * Lågfärgsöppning: bara straffdubblingen (höjningens utgång 3NT/5m läses av
 * de vanliga reglerna).
 */
export function redoublerContinues(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = redoublerSeat(f)
  if (!s) return null
  const { openerSuit, theirSuit, escape } = s
  const len = lengths(hand)
  const isMajor = openerSuit === 'hearts' || openerSuit === 'spades'
  const sym = SUIT_SYM[openerSuit]
  if (isMajor && len[openerSuit] >= 3) {
    const sp = pointsWithFloor(hand, openerSuit, 'support')
    const bid = (L: number) => `${L}${LETTER[openerSuit]}` as Bid
    if (sp.points >= 13) {
      return lawful(f, { call: bid(4), rule: 'redubblaren: utgång', explanation: tx({ sv: `Efter vår XX är partnerns pass inget minimum; ${len[openerSuit]}-korts stöd och ${sp.textFs.sv} = utgångsvärden → 4${sym}.`, en: `After our XX, partner's pass does not show a minimum; ${len[openerSuit]}-card support and ${sp.textFs.en} = game values → 4${sym}.` }) })
    }
    return lawful(f, { call: bid(3), rule: 'redubblaren: inbjudan', explanation: tx({ sv: `Efter vår XX är partnerns pass inget minimum; ${len[openerSuit]}-korts stöd och ${sp.textFs.sv} → 3${sym} (inbjudan — 4${sym} med 14+).`, en: `After our XX, partner's pass does not show a minimum; ${len[openerSuit]}-card support and ${sp.textFs.en} → 3${sym} (invitational — 4${sym} with 14+).` }) })
  }
  if (len[theirSuit] >= 4 && suitHcp(hand, theirSuit) >= 5) {
    return lawful(f, { call: 'X', rule: 'redubblaren: straffdubbling', explanation: tx({ sv: `Vi äger given efter XX; ${len[theirSuit]} kort med honnörer i deras ${SUIT_SYM[theirSuit]} → X (straff på ${prettyBid(escape.bid)}).`, en: `We own the hand after XX; ${len[theirSuit]} cards with honors in their ${SUIT_SYM[theirSuit]} → X (penalty of ${prettyBid(escape.bid)}).` }) })
  }
  return null
}

/**
 * Öppnarens stol efter redubblarens andra bud: jag öppnade 1 i färg, de
 * dubblade, partnern redubblade, de flydde i färg, jag passade, (de passade)
 * och partnerns bud (3M/4M/X) är auktionens senaste icke-pass.
 */
export function openerAfterRedoublerSeat(f: AuctionFacts): { openerSuit: Suit; partnerCall: ResolvedCall } | null {
  const open = f.opening
  if (!open || open.seat !== f.seat || open.level !== 1) return null
  const openerSuit = SUIT_OF_LETTER[open.strain]
  if (!openerSuit) return null
  const h = f.history
  const i = open.index
  if (h[i + 1]?.bid !== 'X' || h[i + 2]?.bid !== 'XX' || h[i + 2].seat !== f.partner) return null
  const escape = h[i + 3]
  if (!escape || side(escape.seat) === side(f.seat) || !parseContractBid(escape.bid)) return null
  if (h[i + 4]?.bid !== 'P' || h[i + 4].seat !== f.seat) return null
  const last = f.lastNonPass
  if (!last || last.seat !== f.partner || h.indexOf(last) <= i + 4) return null
  // Partnerns bud ska vara hens ANDRA (XX + detta) och inget av oss emellan.
  if (h.slice(i + 5, h.indexOf(last)).some((c) => c.bid !== 'P')) return null
  return { openerSuit, partnerCall: last }
}

/**
 * Öppnaren efter redubblarens andra bud (felrapport #98): partnerns X är
 * STRAFF → pass; 3M = inbjudan (10–12 stödpoäng) → 4M med 14+ TP, annars
 * pass; 4M = till spel → pass.
 */
export function openerAfterRedoubler(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = openerAfterRedoublerSeat(f)
  if (!s) return null
  const { openerSuit, partnerCall } = s
  const sym = SUIT_SYM[openerSuit]
  if (partnerCall.bid === 'X') {
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns X efter vår XX är straff — vi äger given → pass.`, en: `Partner's X after our XX is for penalty — we own the hand → Pass.` }) }
  }
  const cb = parseContractBid(partnerCall.bid)
  if (!cb || SUIT_OF_LETTER[cb.strain] !== openerSuit) return null
  if (cb.level >= 4) return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns ${prettyBid(partnerCall.bid)} efter XX är utgång till spel → pass.`, en: `Partner's ${prettyBid(partnerCall.bid)} after XX is game, to play → Pass.` }) }
  if (cb.level !== 3) return null
  const sp = pointsWithFloor(hand, openerSuit, 'bergen')
  if (sp.points >= 14) {
    return lawful(f, { call: `4${LETTER[openerSuit]}` as Bid, rule: 'accepterar inbjudan', explanation: tx({ sv: `Partnerns 3${sym} efter XX inbjuder (10–12 stödpoäng); med ${sp.textFs.sv} → 4${sym}.`, en: `Partner's 3${sym} after XX invites (10–12 support points); with ${sp.textFs.en} → 4${sym}.` }) })
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns 3${sym} efter XX inbjuder (10–12 stödpoäng); utan 14+ → pass.`, en: `Partner's 3${sym} after XX invites (10–12 support points); without 14+ → Pass.` }) }
}

// ============================================================================
// Kunskap — Jordan 2NT (raderna *jordan-öppnaren*, *jordan-svararen*)
// ============================================================================

/** Öppnarens svar på partnerns Jordan 2NT: 3M minimum/avslut, 4M med 15+ stödpoäng — aldrig pass. */
export function answerJordan(hand: Hand, f: AuctionFacts): Kunskap | null {
  const j = jordanToAnswer(f)
  if (!j) return null
  return lawful(f, openerRebidAfterJordan2NT(hand, j.major))
}

/** Jordan-bjudaren väger öppnarens 3M-avslut: 13+ höjer till utgång, annars pass. */
export function jordanBidderAfterSignoff(hand: Hand, f: AuctionFacts): Kunskap | null {
  const j = jordanSignoffToAnswer(f)
  if (!j) return null
  return lawful(f, jordanRaiseAfterSignoff(hand, j.major))
}

/**
 * Negativ-dubblaren accepterar eller avböjer öppnarens INVIT-HOPP (§7.4;
 * docs/bevaka.md 2026-09-12, frö 20260797; byggd i motorbytets slutförande
 * 2026-09-13). Öppnarens hopp i färg efter min negativa dubbling visar 16–18
 * — egen 6-korts färg rebjuden, eller 4-korts stöd i min visade högfärg — och
 * inbjuder utgång. Jag accepterar med 8+ (TP: stödpoäng med 3+ stöd, annars
 * startpoäng — TP lyfter aldrig ner, `pointsWithFloor`; 8 + 16 = utgångs-
 * zonen), annars pass. Lågfärgshopp: 3NT med stopp i deras färg (8+), 5 i
 * lågfärgen med 4+ stöd (10+), annars pass. Acceptgränsen 8 är Claudes
 * förslag ur boken (docs/bevaka.md: "~8+") — ägaren justerar vid behov.
 */
export function negativeDoublerAnswersJump(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = negativeDoublerJumpSeat(f)
  if (!s) return null
  const { history, seat } = f
  const { open, answer, their, answerCall } = s
  const slam = negativeDoublerSlam(hand, f, s, 16)
  if (slam) return slam
  const suit = SUIT_OF_LETTER[answer.strain]
  const len = lengths(hand)
  const support = len[suit]
  const pts = support >= 3 ? pointsWithFloor(hand, suit, 'support').points : pointsWithFloor(hand, null, 'starting').points
  const legal = legalCalls(history, seat)
  const sym = SWE_SYM[answer.strain]
  const shown = answer.strain === open.strain ? `egen 6-korts ${sym}` : `4-korts stöd i min ${sym}`
  const shownEn = answer.strain === open.strain ? `own 6-card ${sym}` : `4-card support for my ${sym}`
  const decline: Kunskap = {
    call: 'P', rule: 'negativ-dubblaren avböjer inbjudan',
    explanation: tx({ sv: `Partnerns hopp ${prettyBid(answerCall.bid)} visar 16–18 med ${shown} och inbjuder utgång; utan 8+ → pass.`, en: `Partner's jump to ${prettyBid(answerCall.bid)} shows 16–18 with ${shownEn} and invites game; without 8+ → Pass.` }),
  }
  if (answer.strain === 'H' || answer.strain === 'S') {
    const game = `4${answer.strain}` as Bid
    // Stödsvepet 2026-10-08: accepten kräver FIT — två kort mot partnerns egna
    // 6-korts (8 trumf), fyra i "min visade högfärg" (partnern lovade 4 — har jag
    // inte fyra var dubblingen tolkad fel, och 4M på 7 trumf är ingen rättelse).
    // Förr räknades bara poäng: 4♠ på renons (frö 20267446).
    const fit = answer.strain === open.strain ? support >= 2 : support >= 4
    if (!fit) return {
      call: 'P', rule: 'negativ-dubblaren avböjer inbjudan',
      explanation: tx({ sv: `Partnerns hopp ${prettyBid(answerCall.bid)} visar 16–18 med ${shown} och inbjuder utgång; utan fit (${support} ${sym}) → pass.`, en: `Partner's jump to ${prettyBid(answerCall.bid)} shows 16–18 with ${shownEn} and invites game; no fit (${support} ${sym}) → Pass.` }),
    }
    if (pts >= 8 && legal.includes(game)) return {
      call: game, rule: 'negativ-dubblaren accepterar inbjudan',
      explanation: tx({ sv: `Partnerns hopp ${prettyBid(answerCall.bid)} visar 16–18 med ${shown} och inbjuder utgång; med 8+ → 4${sym}.`, en: `Partner's jump to ${prettyBid(answerCall.bid)} shows 16–18 with ${shownEn} and invites game; with 8+ → 4${sym}.` }),
    }
    return decline
  }
  const theirSuit = SUIT_OF_LETTER[their.strain]
  if (pts >= 8 && hasStopper(hand, theirSuit) && legal.includes('3NT' as Bid)) return {
    call: '3NT', rule: 'negativ-dubblaren accepterar inbjudan',
    explanation: tx({ sv: `Partnerns hopp ${prettyBid(answerCall.bid)} visar 16–18 med ${shown} och inbjuder; med 8+ och stopp i deras ${SWE_SYM[their.strain]} → 3NT.`, en: `Partner's jump to ${prettyBid(answerCall.bid)} shows 16–18 with ${shownEn} and invites; with 8+ and a stopper in their ${SWE_SYM[their.strain]} → 3NT.` }),
  }
  const game = `5${answer.strain}` as Bid
  if (support >= 4 && pts >= 10 && legal.includes(game)) return {
    call: game, rule: 'negativ-dubblaren accepterar inbjudan',
    explanation: tx({ sv: `Partnerns hopp ${prettyBid(answerCall.bid)} visar 16–18 med ${shown} och inbjuder; med 4+ stöd och 10+ → 5${sym}.`, en: `Partner's jump to ${prettyBid(answerCall.bid)} shows 16–18 with ${shownEn} and invites; with 4+ support and 10+ → 5${sym}.` }),
  }
  return decline
}

// ============================================================================
// Negativ dubbling enligt experterna (ägarbeslut 2026-10-08): öppnarens cue på
// den tvetydiga dubblingen, och öppnarens högfärg efter dubblarens preferens.
// ============================================================================

/**
 * Läge: jag dubblade negativt (mitt enda bud) över deras 2+-lägesinkliv i färg
 * mot partnerns lågfärgsöppning, och partnern CUE:ade deras färg (16+, krav —
 * "visa din högfärg"); bara pass sedan. Returnerar färgerna läget bygger på.
 */
export function negativeDoublerCueSeat(f: AuctionFacts): { ourOpen: Suit; theirSuit: Suit; cueCall: ResolvedCall } | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || open.seat !== PARTNER[seat] || open.level !== 1 || !SUIT_OF_LETTER[open.strain]) return null
  const ourOpen = SUIT_OF_LETTER[open.strain]
  if (ourOpen === 'hearts' || ourOpen === 'spades') return null
  const mine = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (mine.length !== 1 || mine[0].bid !== 'X') return null
  const theirs = f.theirContractBids
  if (theirs.length !== 1) return null
  const ov = parseContractBid(theirs[0].bid)
  if (!ov || ov.strain === 'NT' || ov.level < 2) return null
  // Felrapport #107: cuet är krav också när motståndarna dubblar det (bara pass
  // eller EN motståndardubbling sedan cuet).
  const last = f.lastContract
  if (!last || last.seat !== PARTNER[seat] || !(f.quietSinceLastContract || f.theirDoubleSinceLastContract)) return null
  const cb = parseContractBid(last.bid)
  if (!cb || cb.strain !== ov.strain || history.indexOf(last) < history.indexOf(mine[0])) return null
  return { ourOpen, theirSuit: SUIT_OF_LETTER[ov.strain], cueCall: last }
}

/**
 * Dubblaren svarar på öppnarens cue (krav — aldrig pass): sin 4+ högfärg
 * (längsta, lika → billigast), annars egen 5+ färg, annars 3NT med stopp i
 * deras färg, annars öppningsfärgen (Pavlicek: cuet ber mig bjuda vidare).
 */
export function negativeDoublerAnswersCue(hand: Hand, f: AuctionFacts): Kunskap | null {
  const n = negativeDoublerCueSeat(f)
  if (!n) return null
  const { history, seat } = f
  const len = lengths(hand)
  const legal = legalCalls(history, seat)
  const rule = 'svar på cue efter negativ dubbling'
  const ok = (bid: string | null): bid is string => !!bid && legal.includes(bid as Bid)
  const majors = (['hearts', 'spades'] as Suit[]).filter((m) => m !== n.theirSuit && len[m] >= 4).sort((a, b) => len[b] - len[a])
  if (majors[0]) {
    const bid = cheapestBidIn(history, seat, LETTER[majors[0]])
    if (ok(bid)) return { call: bid, rule, explanation: tx({ sv: `Partnerns cue bad mig visa högfärgen: ${len[majors[0]]} ${SUIT_SYM[majors[0]]} → ${prettyBid(bid)} (krav uppfyllt, partnern placerar).`, en: `Partner's cuebid asked me to show my major: ${len[majors[0]]} ${SUIT_SYM[majors[0]]} → ${prettyBid(bid)} (forcing obligation met, partner places the contract).` }) }
  }
  const five = RANK_ORDER.filter((s) => s !== n.theirSuit && s !== n.ourOpen && len[s] >= 5).sort((a, b) => len[b] - len[a])[0]
  if (five) {
    const bid = cheapestBidIn(history, seat, LETTER[five])
    if (ok(bid)) return { call: bid, rule, explanation: tx({ sv: `Partnerns cue bad mig visa handen: ingen 4-korts högfärg, egen 5+ ${SUIT_SYM[five]} → ${prettyBid(bid)}.`, en: `Partner's cuebid asked me to describe my hand: no 4-card major, own 5+ ${SUIT_SYM[five]} → ${prettyBid(bid)}.` }) }
  }
  if (hasStopper(hand, n.theirSuit) && ok('3NT')) return { call: '3NT', rule, explanation: tx({ sv: `Partnerns cue bad mig visa handen: ingen 4-korts högfärg men stopp i deras ${SUIT_SYM[n.theirSuit]} → 3NT.`, en: `Partner's cuebid asked me to describe my hand: no 4-card major but a stopper in their ${SUIT_SYM[n.theirSuit]} → 3NT.` }) }
  const back = cheapestBidIn(history, seat, LETTER[n.ourOpen])
  if (ok(back)) return { call: back, rule, explanation: tx({ sv: `Partnerns cue bad mig visa handen: ingen högfärg att visa, inget stopp → tillbaka till ${SUIT_SYM[n.ourOpen]} (${prettyBid(back)}).`, en: `Partner's cuebid asked me to describe my hand: no major to show, no stopper → back to ${SUIT_SYM[n.ourOpen]} (${prettyBid(back)}).` }) }
  return null
}

/**
 * Läge: jag öppnade 1 i lågfärg, de klev in i färg på 2+-läget, partnern
 * dubblade negativt (tvetydigt — en av högfärgerna), jag svarade en högfärg
 * utan hopp, och partnern gav preferens till min öppningsfärg (= visade den
 * ANDRA högfärgen, Pavlicek). Bara pass sedan.
 */
export function openerPreferenceSeat(f: AuctionFacts): { ourOpen: Suit; answered: Suit; other: Suit } | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || open.seat !== seat || open.level !== 1 || !SUIT_OF_LETTER[open.strain]) return null
  const ourOpen = SUIT_OF_LETTER[open.strain]
  if (ourOpen === 'hearts' || ourOpen === 'spades') return null
  const theirs = f.theirContractBids
  if (theirs.length !== 1) return null
  const ov = parseContractBid(theirs[0].bid)
  if (!ov || ov.strain === 'NT' || ov.level < 2 || ov.strain === 'H' || ov.strain === 'S') return null
  const partnerCalls = history.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
  if (partnerCalls.length !== 2 || partnerCalls[0].bid !== 'X') return null
  const mine = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (mine.length !== 2) return null
  const ans = parseContractBid(mine[1].bid)
  if (!ans || (ans.strain !== 'H' && ans.strain !== 'S') || ans.level !== ov.level) return null // utan hopp
  const pref = parseContractBid(partnerCalls[1].bid)
  if (!pref || pref.strain !== open.strain) return null
  if (f.lastNonPass !== partnerCalls[1]) return null
  const answered = SUIT_OF_LETTER[ans.strain]
  return { ourOpen, answered, other: answered === 'hearts' ? 'spades' : 'hearts' }
}

/** Öppnaren efter dubblarens preferens: den ANDRA högfärgen med fyra kort, annars pass (preferensen var ej krav). */
export function openerShowsOtherMajorAfterPreference(hand: Hand, f: AuctionFacts): Kunskap | null {
  const n = openerPreferenceSeat(f)
  if (!n) return null
  const { history, seat } = f
  const len = lengths(hand)
  const legal = legalCalls(history, seat)
  if (len[n.other] >= 4) {
    const bid = cheapestBidIn(history, seat, LETTER[n.other])
    if (bid && Number(bid[0]) <= 4 && legal.includes(bid)) return {
      call: bid, rule: 'svar på negativ dubbling (andra högfärgen)',
      explanation: tx({ sv: `Partnerns preferens till ${SUIT_SYM[n.ourOpen]} visade att dubblingen hade ${SUIT_SYM[n.other]}, inte ${SUIT_SYM[n.answered]} — jag har fyra ${SUIT_SYM[n.other]} → ${prettyBid(bid)}.`, en: `Partner's preference to ${SUIT_SYM[n.ourOpen]} showed that the double had ${SUIT_SYM[n.other]}, not ${SUIT_SYM[n.answered]} — I have four ${SUIT_SYM[n.other]} → ${prettyBid(bid)}.` }),
    }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns preferens till ${SUIT_SYM[n.ourOpen]} visade ${SUIT_SYM[n.other]} (fyra kort), men jag har inte fyra där → pass i öppningsfärgen (preferensen var ej krav).`, en: `Partner's preference to ${SUIT_SYM[n.ourOpen]} showed ${SUIT_SYM[n.other]} (four cards), but I do not have four there → Pass in the opening suit (the preference was non-forcing).` }) }
}
