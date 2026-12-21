// INKLIVARENS OCH ADVANCERNS FORTSÄTTNINGAR — systembok §7.1–7.2, motorbytets
// etapp 4 familj 1 (2026-09-08). Kunskapsfunktioner för beslutstabellen
// (`auction-decide.ts`): EGEN hand + auktionsläget (`AuctionFacts`, läst ur
// auktionen ensam) → ett bud. Ingen annan hand finns att läsa här.
//
// Innehållet är detektorerna som förr låg i `auction-live.ts`
// (overcallerRaiseAdvance, overcallerAnswersCueRaise,
// overcallerCompetesAfterCueRaise, advancerPrefersOvercallSuit,
// advancerCompetesToFit, answerCueBidderRebid (inklivsfallet),
// ownDoubledTwoSuiterRescue, advancerRespondsTo1NTOvercall,
// overcallerAnswersAdvance) — samma bridgekunskap, nu som rena funktioner av
// hand + fakta i stället för steg i en ordnad kö. Lägesläsarna (`…Seat`,
// `…Turn`) exporteras så tabellraderna kan uttrycka sina lägen exakt.
//
// Nytt i familjen (facit-kön `motorbyte-facit.test.ts`): tvåfärgsinklivarens
// egen fortsättning när motståndarna bjudit över och partnern passat
// (frö 20261162: 5♣ med 20 hp 6-5), och advancerns preferens även när
// motståndarna höjt sin egen färg efter tvåfärgsbudet (frö 20262021: 4♣).

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { isGameOrHigher, parseContractBid, PARTNER, SUIT_OF_LETTER, SUIT_STRAINS, type AuctionFacts } from './auction-facts'
import { bidValue, cheapestBidIn, legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { dummyPoints, pointsWithFloor } from './evaluation'
import { hcp, lengths } from './hand'
import { penaltyDouble } from './doubles'
import { hasStopper } from './overcalls'
import { openerRebidAfter1NTResponse, openerThirdBidIn1NTAuction } from './rebids'
import type { ResponseResult } from './responses'
import { placeAfterTransferSupport, responderRebidIn1NTAuction } from './responder-rebids'
import { respondTo1NT } from './responses-nt'
import { side } from './play'
import { tx } from '../../i18n/tx'

/** Ett bud ur en kunskapsfunktion: budet + regelnamnet + förklaringen. */
export interface Kunskap {
  call: string
  rule: string
  explanation: string
}

const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const rankIdx = (s: Suit) => RANK_ORDER.indexOf(s)
const isMajorStrain = (st: string) => st === 'H' || st === 'S'

/** Motståndarnas 1-läges FÄRGöppning, eller null. */
function theirOneSuitOpening(f: AuctionFacts): { index: number; strain: string; suit: Suit } | null {
  const open = f.opening
  if (!open || f.weOpened || open.level !== 1 || open.strain === 'NT') return null
  return { index: open.index, strain: open.strain, suit: SUIT_OF_LETTER[open.strain] }
}

// ============================================================================
// Inklivssitsen (raden *inkliv*)
// ============================================================================

/**
 * Är `seat` i INKLIVSSITS över motståndarnas 1-läges färgöppning? Öppningen
 * är auktionens enda kontraktsbud, vår sida har inte sagt ett ljud, och sitsen
 * är DIREKT (öppningen var senaste budet) eller BALANSERING (öppningen följd av
 * exakt två pass — utpassningsläget, "låna en kung"). Samma två sitsar som
 * det gamla lagrets `maybeOvercall` och manusets konkurrensrond.
 */
export function overcallSeat(f: AuctionFacts): { openBid: string; balancing: boolean } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  if (f.contractBids.length !== 1) return null
  if (f.history.some((c) => side(c.seat) === side(f.seat) && c.bid !== 'P')) return null
  const after = f.history.slice(open.index + 1)
  const direct = after.length === 0
  const balancing = after.length === 2 && after.every((c) => c.bid === 'P')
  if (!direct && !balancing) return null
  return { openBid: f.history[open.index].bid, balancing }
}

// ============================================================================
// Advancerns första bud (raden *advance*)
// ============================================================================

/**
 * Partnern gjorde ett NATURLIGT färginkliv (ej hopp) i direkt sits över deras
 * 1-läges färgöppning, svararen passade, och det är advancerns första tur.
 * `level` = inklivets nivå (1 eller 2). Hoppinkliv (t.ex. 1♣–2♦, 1♦–3♣)
 * lämnas åt det gamla lagret (spärrhöjningen i `raiseWithFit`).
 */
export function advanceSeat(f: AuctionFacts): { partnerSuit: Suit; theirSuit: Suit; level: 1 | 2 } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  const h = f.history
  if (h.length !== open.index + 3) return null
  const ov = h[open.index + 1]
  if (ov.seat !== f.partner) return null
  const cb = parseContractBid(ov.bid)
  if (!cb || cb.strain === 'NT' || cb.strain === open.strain) return null
  if (h[open.index + 2].bid !== 'P') return null
  const partnerSuit = SUIT_OF_LETTER[cb.strain]
  const cheapestLevel = rankIdx(partnerSuit) > rankIdx(open.suit) ? 1 : 2
  if (cb.level !== cheapestLevel) return null // hoppinkliv
  return { partnerSuit, theirSuit: open.suit, level: cheapestLevel }
}

/**
 * Partnern gjorde ett TVÅFÄRGSINKLIV (Michaels-cue i deras färg eller ovanlig
 * 2NT) som `seat` (advancern) ännu inte svarat på. Kraven (felrapport #7 –
 * luckan lät auktionen dö i stället för preferens; #11 – Nord passade ut
 * partnerns 3♣-cue):
 *  - motståndarna öppnade 1 i färg (auktionens första kontraktsbud),
 *  - partnerns inkliv är vår sidas ENDA kontraktsbud och är en CUE i deras
 *    färg (2- eller 3-läget – höjer de sin öppning kommer cuet ett läge
 *    högre) eller 2NT,
 *  - mellan öppningen och inklivet ligger bara pass, dubblingar och
 *    motståndarnas höjning av sin EGEN färg (t.ex. 1♣ – X – 2♣ – 3♣);
 *    ett annat kontraktsbud emellan ändrar cuets mening → null,
 *  - efter inklivet: pass, X/XX och motståndarnas höjningar av sin EGEN färg
 *    (frö 20262021: 1♠–(2NT)–3♠ — preferensplikten består, budet får bara
 *    hamna ett läge högre). Ett annat kontraktsbud över tar oss till vanlig
 *    konkurrens → null.
 * `contested` = något annat än pass har hänt efter inklivet.
 */
/**
 * Advancerns första bud efter partnerns BALANSINKLIV (ägarrapport 2026-09-14,
 * bricka 12): deras 1-läges färgöppning, två pass (mitt eget och svararens),
 * partnerns naturliga färginkliv i utpassningsläget (ej hopp), öppnaren
 * passade → min tur. Samma form som `advanceSeat` men i balanseringen; förr
 * föll sitsen till slutkärnans catch-all, som bjöd ny färg trots stöd.
 */
export function balancingAdvanceSeat(f: AuctionFacts): { partnerSuit: Suit; theirSuit: Suit; level: 1 | 2 } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  const h = f.history
  if (h.length !== open.index + 5) return null
  if (h[open.index + 1].bid !== 'P' || h[open.index + 2].bid !== 'P') return null
  const ov = h[open.index + 3]
  if (ov.seat !== f.partner) return null
  const cb = parseContractBid(ov.bid)
  if (!cb || cb.strain === 'NT' || cb.strain === open.strain) return null
  if (h[open.index + 4].bid !== 'P') return null
  const partnerSuit = SUIT_OF_LETTER[cb.strain]
  const cheapestLevel = rankIdx(partnerSuit) > rankIdx(open.suit) ? 1 : 2
  if (cb.level !== cheapestLevel) return null // hoppinkliv
  return { partnerSuit, theirSuit: open.suit, level: cheapestLevel }
}

export function twoSuiterAdvanceSeat(f: AuctionFacts): { partnerCall: string; theirSuit: Suit; contested: boolean } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 1 || ourBids[0].seat !== f.partner) return null
  const pc = ourBids[0]
  const pcb = parseContractBid(pc.bid)!
  const isCue = pcb.strain === open.strain && pcb.level <= 3
  if (!isCue && !isTwoSuiterBid(pc.bid, open.strain)) return null
  const h = f.history
  const pcIdx = h.indexOf(pc)
  const theirOwnRaise = (c: ResolvedCall) => {
    const cb = parseContractBid(c.bid)
    return !!cb && cb.strain === open.strain && side(c.seat) !== side(f.seat)
  }
  for (const c of h.slice(open.index + 1, pcIdx)) {
    if (c.bid === 'P' || c.bid === 'X' || c.bid === 'XX') continue
    if (theirOwnRaise(c)) continue
    return null
  }
  const after = h.slice(pcIdx + 1)
  for (const c of after) {
    if (c.bid === 'P' || c.bid === 'X' || c.bid === 'XX') continue
    if (theirOwnRaise(c)) continue
    return null
  }
  if (h.some((c) => c.seat === f.seat && c.bid !== 'P')) return null // advancern objuden
  return { partnerCall: pc.bid, theirSuit: open.suit, contested: after.some((c) => c.bid !== 'P') }
}

/** Michaels-cue (2 i deras färg) eller ovanlig 2NT? */
export function isTwoSuiterBid(bid: string, openStrain: string): boolean {
  return bid === `2${openStrain}` || bid === '2NT'
}

/**
 * Gjorde vår sida ett rent, naturligt 1NT-INKLIV? Sant när auktionens öppning är
 * motståndarnas 1-läges FÄRGöppning och vår sidas FÖRSTA kontraktsbud är 1NT utan
 * en egen dubbling före (då vore 1NT en stark X-1NT, inte inklivet). Returnerar
 * inklivarens plats, annars null. (Ovanlig 2NT är 2NT, inte 1NT → faller utanför.)
 */
export function our1NTOvercall(f: AuctionFacts): { overcaller: Seat } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  const ourContracts = f.ourContractBids
  if (ourContracts.length === 0 || ourContracts[0].bid !== '1NT') return null
  const firstIdx = f.history.indexOf(ourContracts[0])
  if (f.history.slice(0, firstIdx).some((c) => side(c.seat) === side(f.seat) && c.bid !== 'P')) return null
  return { overcaller: ourContracts[0].seat }
}

/**
 * Hur många hp vårt 1NT-inkliv ligger UNDER 15–17-skalan: balanseringens 1NT
 * (deras öppning, två pass) visar 11–14 → 3; direkt sits (15–18) → 0.
 * Ägarbeslut 2026-12-08, felrapport #138/#139: mot 11–14 är 11–12 inbjudan och
 * 13+ utgång. Läses ur auktionen, aldrig ur handen.
 */
export function ntOvercallSvagare(f: AuctionFacts): number {
  const open = theirOneSuitOpening(f)
  if (!open || !our1NTOvercall(f)) return 0
  const [a, b, c] = f.history.slice(open.index + 1)
  return a?.bid === 'P' && b?.bid === 'P' && c?.bid === '1NT' ? 3 : 0
}

/** Har inget hänt sedan `call` utom pass och ev. deras dubbling (som inte tar någon budyta)? */
function onlyPassOrTheirDoubleSince(f: AuctionFacts, call: ResolvedCall): boolean {
  return f.history.slice(f.history.indexOf(call) + 1).every((c) => c.bid === 'P' || (c.bid === 'X' && side(c.seat) !== side(f.seat)))
}

/**
 * PARTNERN klev in 1NT och det är advancerns (`seat`) tur att svara första gången,
 * ostört (RHO passade) → sangsystemet (`respondTo1NT`, §4.3 systems on): Stayman/
 * transfer/Texas/MSS. Uppföljning felrapport #53.
 */
export function advancerRespondsTo1NTOvercall(hand: Hand, f: AuctionFacts): Kunskap | null {
  const oc = our1NTOvercall(f)
  if (!oc || oc.overcaller !== f.partner) return null
  if (f.ourContractBids.length !== 1) return null
  if (f.history.some((c) => c.seat === f.seat && c.bid !== 'P')) return null
  const last = f.lastNonPass
  if (!last || last.seat !== oc.overcaller || last.bid !== '1NT') return null
  const res = respondTo1NT(hand, ntOvercallSvagare(f))
  return { call: res.call, rule: res.rule, explanation: res.explanation }
}

/**
 * Betydelsen av partnerns svar på VÅR 1NT/2NT, läst ur BUDET (aldrig ur
 * partnerns kort): `ResponseResult.rule`-strängen som
 * `openerRebidAfter1NTResponse`/`openerRebidAfter2NTResponse` dispatchar på,
 * eller null när budet inte är ett systemsvar.
 */
export function ntResponseRule(openLevel: number, bid: string): string | null {
  if (openLevel === 1) {
    switch (bid) {
      case '2C': return 'Stayman'
      case '2D': case '2H': return 'Jacoby-transfer'
      case '2S': return 'Minor Suit Stayman'
      case '2NT': return '2NT inbjudan'
      case '3NT': return '3NT till spel'
      case '4D': case '4H': return 'Texas'
      case '4NT': return '4NT kvantitativ'
      default: return null
    }
  }
  switch (bid) {
    case '3C': return 'Puppet Stayman'
    case '3D': case '3H': return 'transfer (2NT)'
    case '3S': return 'minorfråga (2NT)'
    case '4D': case '4H': return 'Texas (2NT)'
    case '4NT': return '4NT kvantitativ'
    case '6NT': return '6NT till spel'
    default: return null
  }
}

/**
 * JAG klev in 1NT, advancern svarade med ett systemsvar, ostört (RHO passade) →
 * fullfölj (Stayman-svar, transfer, Texas, MSS) via samma dispatch som över en
 * 1NT-öppning.
 */
export function overcallerAnswersAdvance(hand: Hand, f: AuctionFacts): Kunskap | null {
  const oc = our1NTOvercall(f)
  if (!oc || oc.overcaller !== f.seat) return null
  const ourContracts = f.ourContractBids
  if (ourContracts.length !== 2 || ourContracts[1].seat !== f.partner) return null
  if (!f.lastNonPass || f.lastNonPass !== ourContracts[1]) return null
  const rule = ntResponseRule(1, ourContracts[1].bid)
  if (!rule) return null
  const res = openerRebidAfter1NTResponse({ call: ourContracts[1].bid, rule, explanation: '' }, hand, ntOvercallSvagare(f))
  if (!res) return null
  return { call: res.call, rule: res.rule, explanation: res.explanation }
}

/**
 * Partnerns KONSTGJORDA systemsvar på mitt 1NT-inkliv (Stayman, överföring,
 * MSS, Texas) när det är partnerns enda kontraktsbud — läst ur budet, aldrig ur
 * korten. null annars. Felrapport #131: ett sådant svar är ingen färg att höja
 * "med fit" (2♠ = lågfärgerna, 2♥ = spader, 2♣ = fråga).
 */
export function artificialAnswerToMy1NTOvercall(f: AuctionFacts): { bid: string; rule: string } | null {
  const oc = our1NTOvercall(f)
  if (!oc || oc.overcaller !== f.seat) return null
  const partners = f.ourContractBids.filter((c) => c.seat === f.partner)
  if (partners.length !== 1) return null
  const rule = ntResponseRule(1, partners[0].bid)
  if (!rule || rule === '2NT inbjudan' || rule === '3NT till spel' || rule === '4NT kvantitativ') return null
  return { bid: partners[0].bid, rule }
}

/**
 * JAG klev in 1NT, partnern svarade 2♠ (Minor Suit Stayman, utgångskrav) och
 * motståndaren till höger bjöd en färg under 3NT (felrapport #131, ägarbeslut
 * 2026-11-22): med STOPP i deras färg bjuds **3NT som slutbud** — vi vet för
 * lite om partnerns styrka för att gå upp i lågfärgerna. Utan stopp: null
 * (ingen regel än — men aldrig en höjning av "spadern", se
 * `advancerCompetesToFit`).
 */
export function overcallerAfterDisturbedMSS(hand: Hand, f: AuctionFacts): Kunskap | null {
  const svar = artificialAnswerToMy1NTOvercall(f)
  if (!svar || svar.rule !== 'Minor Suit Stayman') return null
  if (f.ourContractBids.length !== 2) return null
  const last = f.lastNonPass
  if (!last || side(last.seat) === side(f.seat)) return null
  const their = parseContractBid(last.bid)
  if (!their || their.strain === 'NT') return null
  if (!legalCalls(f.history, f.seat).includes('3NT')) return null
  if (!hasStopper(hand, SUIT_OF_LETTER[their.strain])) return null
  return {
    call: '3NT', rule: 'stört MSS efter 1NT-inkliv: 3NT',
    explanation: tx({ sv: `Partnerns 2♠ visade lågfärgerna (utgångskrav), men de klev in: med stopp i ${SWE_SYM[their.strain]} → 3NT som slutbud.`, en: `Partner's 2♠ showed the minors (game forcing), but they came in: with a stopper in ${SWE_SYM[their.strain]} → 3NT as a sign-off.` }),
  }
}

/**
 * Advancerns ANDRA bud efter partnerns 1NT-inkliv (systems on, live-prov
 * 2026-09-12): jag svarade partnerns inkliv med ett systemsvar (Stayman/
 * transfer), partnern fullföljde, nu bjuder jag om — **Smolen** (GF 5-4 → hopp
 * i den kortare högfärgen), **garbage** (svag 5-5/5-4 → 2-läget, pass-eller-
 * rätta), inbjudan m.m. Delegeras till SAMMA maskineri som över en 1NT-öppning
 * (`responderRebidIn1NTAuction`), som redan bär Smolen/garbage. Förr saknades
 * lagret → motorn passade svararens 5-5. null → gamla lagret.
 */
export function advancerRebidsAfter1NTOvercall(hand: Hand, f: AuctionFacts): Kunskap | null {
  const oc = our1NTOvercall(f)
  if (!oc || oc.overcaller !== f.partner) return null
  const ours = f.ourContractBids
  const svagare = ntOvercallSvagare(f)
  // Överföring – 2M – min nya färg (utgångskrav) – partnerns 3M: placera utgången.
  if (ours.length === 5 && ['2D', '2H'].includes(ours[1].bid) && /^3[CDH]$/.test(ours[3].bid) && onlyPassOrTheirDoubleSince(f, ours[4])) {
    const k = placeAfterTransferSupport(ours[1].bid, ours[4].bid, hand, svagare)
    return k ? { call: k.call, rule: k.rule, explanation: k.explanation } : null
  }
  if (ours.length !== 3) return null
  if (ours[0].bid !== '1NT' || ours[0].seat !== f.partner) return null // partnerns inkliv
  if (ours[1].seat !== f.seat) return null // mitt systemsvar
  if (ours[2].seat !== f.partner) return null // partnerns fullföljning
  const responseRule = ntResponseRule(1, ours[1].bid)
  // Hela systemet, även överföringarna och inbjudningarna: inklivaren dömer dem
  // i `overcallerThirdAfter1NT`. Sedan #138/#139 efter balanseringens 1NT (11–14),
  // nu också efter det direkta inklivet (förr 4♠ på 9 hp och 3♠ på 7).
  if (!responseRule || f.theirContractBids.length !== 1 || !onlyPassOrTheirDoubleSince(f, ours[2])) return null
  const superaccept = responseRule === 'Jacoby-transfer' && ours[2].bid.startsWith('3')
  const k = responderRebidIn1NTAuction({ call: ours[1].bid, rule: responseRule, explanation: '' }, { call: ours[2].bid, rule: superaccept ? 'superaccept' : '', explanation: '' }, hand, svagare)
  return k && (k.call === 'P' || legalCalls(f.history, f.seat).includes(k.call as Bid)) ? { call: k.call, rule: k.rule, explanation: k.explanation } : null
}

/**
 * JAG klev in 1NT, partnern svarade med Stayman/överföring, jag fullföljde och
 * partnern bjöd igen: samma tredje bud som efter en 1NT-öppning (inbjudan, ny
 * färg = utgångskrav → 3M med tre kort, annars 3NT; 3NT = välj utgång). Deras X
 * på vägen ändrar inget. Felrapport #138/#139 (förr 5♣ på "stöd" med tre spader).
 */
export function overcallerThirdAfter1NT(hand: Hand, f: AuctionFacts): Kunskap | null {
  const oc = our1NTOvercall(f)
  if (!oc || oc.overcaller !== f.seat) return null
  const ours = f.ourContractBids
  if (ours.length !== 4 || ours[1].seat !== f.partner || ours[2].seat !== f.seat || ours[3].seat !== f.partner) return null
  if (f.theirContractBids.length !== 1 || !onlyPassOrTheirDoubleSince(f, ours[3])) return null
  const rule = ntResponseRule(1, ours[1].bid)
  if (rule !== 'Stayman' && rule !== 'Jacoby-transfer') return null
  const steg = (c: ResolvedCall, r: string): ResponseResult => ({ call: c.bid, rule: r, explanation: '' })
  if (rule === 'Jacoby-transfer' && ours[3].bid === '3NT') {
    const m: Suit = ours[1].bid === '2D' ? 'hearts' : 'spades'
    const stöd = lengths(hand)[m] >= 3
    return stöd
      ? { call: `4${letterOfSuit(m)}`, rule: 'till spel', explanation: tx({ sv: `Partnerns 3NT efter överföringen = välj utgång: 3+ stöd i ${SWE_SYM[letterOfSuit(m)]} → 4${SWE_SYM[letterOfSuit(m)]}.`, en: `Partner's 3NT after the transfer = choice of games: 3+ support in ${SWE_SYM[letterOfSuit(m)]} → 4${SWE_SYM[letterOfSuit(m)]}.` }) }
      : { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns 3NT efter överföringen = välj utgång: utan 3-stöd i ${SWE_SYM[letterOfSuit(m)]} → pass.`, en: `Partner's 3NT after the transfer = choice of games: without 3-card support in ${SWE_SYM[letterOfSuit(m)]} → Pass.` }) }
  }
  const k = openerThirdBidIn1NTAuction(steg(ours[1], rule), steg(ours[2], ''), steg(ours[3], ''), hand, ntOvercallSvagare(f))
  return k && (k.call === 'P' || legalCalls(f.history, f.seat).includes(k.call as Bid)) ? { call: k.call, rule: k.rule, explanation: k.explanation } : null
}

// ============================================================================
// Inklivarens andra tur (raden *inkliv2*)
// ============================================================================

/**
 * Mitt NATURLIGA färginkliv (ej cue, ej NT, mitt första icke-pass) + partnerns
 * svar = vår sidas exakt två kontraktsbud över deras 1-läges färgöppning.
 * Returnerar de två buden, annars null.
 */
export function overcallerSecondTurn(f: AuctionFacts): { mine: ResolvedCall; adv: ResolvedCall } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 2) return null
  const [mine, adv] = ourBids
  if (mine.seat !== f.seat || adv.seat !== f.partner) return null
  const mineCb = parseContractBid(mine.bid)!
  if (mineCb.strain === 'NT' || f.theirStrains.has(mineCb.strain)) return null
  const mineIdx = f.history.indexOf(mine)
  if (f.history.slice(0, mineIdx).some((c) => c.seat === f.seat && c.bid !== 'P')) return null // X först = annan hand
  return { mine, adv }
}

/**
 * INKLIVAREN RÄTTAR TILL EGEN FÄRG (ägarrapport 2026-09-14, bricka 12):
 * advancerns nya färg är naturlig och EJ KRAV (§7.1) — men med högst två kort
 * där och min egen 5+ inklivsfärg är den nya färgen fel kontrakt (1♠ på 4-2
 * fast 1♥ hade 9 trumf: ♠53 ♥AT965 passade partnerns 1♠). Billigaste återgång
 * till inklivsfärgen, ej krav; på 3-läget bara med 6+ kort, aldrig förbi utgång.
 * 3+ kort i advancerns färg → pass/höjning som förut (5-3 räcker). Fit-jumpen
 * (hopp i ny färg) ägs av `overcallerAnswersFitJump` och rörs inte.
 */
export function overcallerCorrectsToOwnSuit(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t) return null
  const mineCb = parseContractBid(t.mine.bid)!
  const advCb = parseContractBid(t.adv.bid)!
  if (advCb.strain === 'NT' || advCb.strain === mineCb.strain || f.theirStrains.has(advCb.strain)) return null
  if (f.lastNonPass !== t.adv) return null // bara pass efter advancerns färg
  if (isJump(f.history, t.adv)) return null // fit-jump = annan regel
  const len = lengths(hand)
  if (len[SUIT_OF_LETTER[advCb.strain]] >= 3) return null // 5-3 räcker – passa/höj
  const bid = cheapestBidIn(f.history, f.seat, mineCb.strain)
  if (!bid || !legalCalls(f.history, f.seat).includes(bid as Bid)) return null
  const level = parseContractBid(bid)!.level
  if (level > 2 && len[SUIT_OF_LETTER[mineCb.strain]] < 6) return null
  if (level > (isMajorStrain(mineCb.strain) ? 4 : 5)) return null
  return {
    call: bid, rule: 'rättelse till inklivsfärgen',
    explanation: tx({ sv: `Partnern visade egen färg ${SWE_SYM[advCb.strain]} (ej krav) och jag har högst två kort där → tillbaka till min ${SWE_SYM[mineCb.strain]} (5+ kort), ${prettyBid(bid)} – ej krav.`, en: `Partner showed a suit of their own, ${SWE_SYM[advCb.strain]} (non-forcing), and I have at most two cards there → back to my ${SWE_SYM[mineCb.strain]} (5+ cards), ${prettyBid(bid)} – non-forcing.` }),
  }
}

/**
 * INKLIVARENS ÅTERBUD EFTER PARTNERNS 1NT (felrapport #161, ägarbeslut
 * 2026-12-17, §7.1): mitt naturliga 1-lägesinkliv, partnern svarade 1NT
 * (8–10 hp, balanserad med stopp) och de passade. Pass med jämn hand och
 * femkortsfärg · 2 i egen färg = sex kort, minimum (slutbud) · 3 i egen färg =
 * sex bra kort (två av A/K/Q) och 14+ hp (inbjudan) · 4♥/4♠ = sju kort och
 * 12+ hp · ny lägre färg = fyra kort med kortfärg vid sidan (inte krav).
 * Förr fanns ingen regel: ♠AKJ9832 ♥– ♦K742 ♣Q5 passade 1NT.
 */
export function overcallerAfterAdvancers1NT(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t || t.adv.bid !== '1NT' || f.lastNonPass !== t.adv) return null
  const mineCb = parseContractBid(t.mine.bid)!
  if (mineCb.level !== 1) return null
  const st = mineCb.strain
  const mySuit = SUIT_OF_LETTER[st]
  const len = lengths(hand)
  const n = len[mySuit]
  const p = hcp(hand)
  const sym = SWE_SYM[st]
  const legal = legalCalls(f.history, f.seat)
  const tops = hand.filter((k) => k.suit === mySuit && (k.rank === 'A' || k.rank === 'K' || k.rank === 'Q')).length
  if (n >= 7 && p >= 12 && isMajorStrain(st) && legal.includes(`4${st}` as Bid)) {
    return {
      call: `4${st}`, rule: 'inklivaren efter 1NT: utgång',
      explanation: tx({ sv: `Partnerns 1NT visar 8–10 hp och stopp: med sju ${sym} och 12+ hp → 4${sym}.`, en: `Partner's 1NT shows 8–10 HCP and a stopper: with seven ${sym} and 12+ HCP → 4${sym}.` }),
    }
  }
  if (n >= 6 && p >= 14 && tops >= 2 && legal.includes(`3${st}` as Bid)) {
    return {
      call: `3${st}`, rule: 'inklivaren efter 1NT: inbjudan',
      explanation: tx({ sv: `Partnerns 1NT visar 8–10 hp: sex bra ${sym} och 14–16 hp → 3${sym}, inbjudan till utgång.`, en: `Partner's 1NT shows 8–10 HCP: six good ${sym} and 14–16 HCP → 3${sym}, inviting game.` }),
    }
  }
  if (n >= 6 && legal.includes(`2${st}` as Bid)) {
    return {
      call: `2${st}`, rule: 'inklivaren efter 1NT: slutbud',
      explanation: tx({ sv: `Sex ${sym} utan extra styrka → 2${sym} spelar bättre än 1NT (slutbud).`, en: `Six ${sym} without extra strength → 2${sym} plays better than 1NT (sign-off).` }),
    }
  }
  // Fem-fyra (eller fem-fem) med singel/renons: den lägre färgen, partnern väljer.
  const kort = Math.min(len.spades, len.hearts, len.diamonds, len.clubs)
  if (kort <= 1) {
    const andra = [...RANK_ORDER].reverse().find((s) => s !== mySuit && len[s] >= 4 && rankIdx(s) < rankIdx(mySuit) && !f.theirStrains.has(letterOfSuit(s)))
    const bid = andra ? `2${letterOfSuit(andra)}` : null
    if (andra && bid && legal.includes(bid as Bid)) {
      const s2 = SWE_SYM[letterOfSuit(andra)]
      return {
        call: bid, rule: 'inklivaren efter 1NT: ny färg',
        explanation: tx({ sv: `Ojämn hand med fem ${sym} och fyra ${s2} → 2${s2}, naturligt och inte krav (partnern väljer färg).`, en: `Unbalanced with five ${sym} and four ${s2} → 2${s2}, natural and non-forcing (partner picks the suit).` }),
      }
    }
  }
  return {
    call: 'P', rule: 'inklivaren efter 1NT: pass',
    explanation: tx({ sv: `Partnerns 1NT visar 8–10 hp och stopp: jämn hand utan sexkortsfärg → pass.`, en: `Partner's 1NT shows 8–10 HCP and a stopper: balanced hand without a six-card suit → Pass.` }),
  }
}

/**
 * Har PARTNERN (advancern) avancerat MITT inkliv med en NY färg, så att jag
 * (inklivaren) ska visa stöd i stället för att passa (felrapport #15)? En ny
 * färg från advancern på 2-läget lovar en verklig 5+ färg, så mina 3-korts stöd
 * = 8-korts fit. Med stöd + lite extra (dummyPoints ≥ 10) höjer jag ETT steg –
 * enkel stödhöjning, ej krav (advancern är redan begränsad till ~8–11, så ett
 * hopp vore fel; ägarbeslut felrapport #15). Ett dött minimuminkliv passar
 * (null → det gamla lagret, som förut).
 */
export function overcallerRaisesAdvance(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t) return null
  const mineCb = parseContractBid(t.mine.bid)!
  const advCb = parseContractBid(t.adv.bid)!
  if (advCb.strain === 'NT' || advCb.strain === mineCb.strain || f.theirStrains.has(advCb.strain)) return null
  if (advCb.level < 2) return null
  const advIdx = f.history.indexOf(t.adv)
  if (f.history.slice(advIdx + 1).some((c) => parseContractBid(c.bid))) return null
  const suit = SUIT_OF_LETTER[advCb.strain]
  if (lengths(hand)[suit] < 3) return null
  if (dummyPoints(hand, suit).dummyPoints < 10) return null
  const bid = `${advCb.level + 1}${advCb.strain}`
  if (!legalCalls(f.history, f.seat).includes(bid as Bid)) return null
  return {
    call: bid, rule: 'stöd åt advancern',
    explanation: tx({ sv: `Partnern avancerade mitt inkliv med en ny färg (${SWE_SYM[advCb.strain]}, lovar 5+) och jag har 3+ stöd → enkel höjning som bekräftar fiten (ej krav).`, en: `Partner advanced my overcall with a new suit (${SWE_SYM[advCb.strain]}, promises 5+) and I have 3+ support → simple raise confirming the fit (non-forcing).` }),
  }
}

/** Partnerns svar på mitt inkliv var en CUE i en av deras färger (= höjning av min färg)? */
function advanceWasCue(f: AuctionFacts, t: { mine: ResolvedCall; adv: ResolvedCall }): boolean {
  const mineCb = parseContractBid(t.mine.bid)!
  const cueCb = parseContractBid(t.adv.bid)!
  return cueCb.strain !== 'NT' && cueCb.strain !== mineCb.strain && f.theirStrains.has(cueCb.strain)
}

/**
 * Pliktsvepet K1 (2026-09-02): INKLIVAREN svarar advancerns CUE-HÖJNING när
 * motståndarna ligger tysta. Cuet (§7.1) lovar limithöjning eller bättre (11+
 * stödpoäng, 3+ stöd) och är krav — passar inklivaren spelas cuet i
 * motståndarnas färg. Svaret läser totalpoäng (`max(hp, startpoäng)`): 14+ =
 * extra → utgång i högfärgen (14 + 11 = 25), i lågfärg 3NT med stopp i deras
 * färg; annars billigaste återgång i egen färg (minimum, ej krav — cue-
 * bjudaren går vidare med 13+ stödpoäng, `cueBidderContinues`). Tvingar cuet
 * upp återgången till utgångsnivån bjuds utgången ändå — cuet är krav.
 */
export function overcallerAnswersCue(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t || !advanceWasCue(f, t)) return null
  const cueCb = parseContractBid(t.adv.bid)!
  if (f.history.slice(f.history.indexOf(t.adv) + 1).some((c) => c.bid !== 'P')) return null // tysta: annars tävlingsfallet

  const strain = parseContractBid(t.mine.bid)!.strain
  const isMajor = isMajorStrain(strain)
  const gameLevel = isMajor ? 4 : 5
  const legal = legalCalls(f.history, f.seat)
  const tp = pointsWithFloor(hand, null, 'starting')
  const cueText = {
    sv: `Partnerns cue i ${SWE_SYM[cueCb.strain]} lovar minst limithöjning i ${SWE_SYM[strain]} (11+ med fördelning) och är krav`,
    en: `Partner's cuebid in ${SWE_SYM[cueCb.strain]} promises at least a limit raise in ${SWE_SYM[strain]} (11+ with distribution) and is forcing`,
  }
  if (tp.points >= 14) {
    const game = `${gameLevel}${strain}` as Bid
    if (isMajor && legal.includes(game)) return {
      call: game, rule: 'inklivaren svarar cue-höjning (utgång)',
      explanation: tx({ sv: `${cueText.sv}; jag har extra (${tp.textFs.sv}) → utgång ${prettyBid(game)}.`, en: `${cueText.en}; I have extra (${tp.textFs.en}) → game ${prettyBid(game)}.` }),
    }
    if (!isMajor && hasStopper(hand, SUIT_OF_LETTER[cueCb.strain]) && legal.includes('3NT' as Bid)) return {
      call: '3NT', rule: 'inklivaren svarar cue-höjning (utgång)',
      explanation: tx({ sv: `${cueText.sv}; jag har extra (${tp.textFs.sv}) och stopp i deras ${SWE_SYM[cueCb.strain]} → 3NT (rätt utgång före 5${SWE_SYM[strain]}).`, en: `${cueText.en}; I have extra (${tp.textFs.en}) and a stopper in their ${SWE_SYM[cueCb.strain]} → 3NT (the right game ahead of 5${SWE_SYM[strain]}).` }),
    }
  }
  const cheapest = cheapestBidIn(f.history, f.seat, strain)
  if (!cheapest) return null
  const cb = parseContractBid(cheapest)!
  if (bidValue(cb.level, cb.strain) > bidValue(gameLevel, strain)) return null // förbi utgång – inget att återgå till
  if (cb.level >= gameLevel) return {
    call: cheapest, rule: 'inklivaren svarar cue-höjning (utgång)',
    explanation: tx({ sv: `${cueText.sv}; billigaste återgången i ${SWE_SYM[strain]} är redan utgångsnivån → ${prettyBid(cheapest)}.`, en: `${cueText.en}; the cheapest return to ${SWE_SYM[strain]} is already at game level → ${prettyBid(cheapest)}.` }),
  }
  return {
    call: cheapest, rule: 'inklivaren svarar cue-höjning (minimum)',
    explanation: tx({ sv: `${cueText.sv}; med ett minimum (${tp.textFs.sv}) återgår jag billigast i min färg → ${prettyBid(cheapest)} (ej krav – partnern går vidare med utgångsvärden).`, en: `${cueText.en}; with a minimum (${tp.textFs.en}) I return to my suit at the cheapest level → ${prettyBid(cheapest)} (non-forcing – partner goes on with game values).` }),
  }
}

/**
 * Cue-bjudaren efter sin ANDRA cue (felrapport #119): inklivaren svarade 3M
 * (svagt inkliv) → pass; 4M är redan utgång och passas av de vanliga reglerna.
 */
export function secondCueBidderStops(f: AuctionFacts): Kunskap | null {
  if (f.weOpened) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 5) return null
  const [agreedC, cue1, back, cue2, svar] = ourBids
  if (agreedC.seat !== f.partner || cue1.seat !== f.seat || back.seat !== f.partner || cue2.seat !== f.seat || svar.seat !== f.partner) return null
  const agreed = parseContractBid(agreedC.bid)!
  const c1 = parseContractBid(cue1.bid)!
  const c2 = parseContractBid(cue2.bid)!
  const sv = parseContractBid(svar.bid)!
  if (!isMajorStrain(agreed.strain) || c1.strain !== c2.strain || !f.theirStrains.has(c1.strain) || c2.level !== 3) return null
  if (parseContractBid(back.bid)!.strain !== agreed.strain) return null
  if (f.lastContract !== svar || sv.strain !== agreed.strain || sv.level !== 3) return null
  return {
    call: 'P', rule: 'andra cuen: inklivaren var svag',
    explanation: tx({ sv: `Min andra cue visade 15+; partnern svarade ${prettyBid(svar.bid)} = svagt inkliv → pass.`, en: `My second cuebid showed 15+; partner answered ${prettyBid(svar.bid)} = weak overcall → Pass.` }),
  }
}

/**
 * INKLIVAREN SVARAR CUE-BJUDARENS INBJUDAN (ägarbeslut 2026-11-13, felrapport
 * #119): jag klev in i en högfärg, partnern cue-bjöd (limithöjning+), jag
 * återgick billigast på 2-läget (minimum, under 14) och partnern bjöd 3M =
 * inbjudan med 13–14 stödpoäng. Med mer än minimum (11+ totalpoäng) → 4M,
 * annars pass. Motståndarna tysta efter cuen.
 */
export function overcallerAnswersCueInvite(hand: Hand, f: AuctionFacts): Kunskap | null {
  if (!theirOneSuitOpening(f)) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 4) return null
  const [mine, cue, back, invit] = ourBids
  if (mine.seat !== f.seat || cue.seat !== f.partner || back.seat !== f.seat || invit.seat !== f.partner) return null
  const mineCb = parseContractBid(mine.bid)!
  const cueCb = parseContractBid(cue.bid)!
  const backCb = parseContractBid(back.bid)!
  const invCb = parseContractBid(invit.bid)!
  if (!isMajorStrain(mineCb.strain) || f.theirStrains.has(mineCb.strain)) return null
  if (cueCb.strain === 'NT' || !f.theirStrains.has(cueCb.strain)) return null
  if (backCb.strain !== mineCb.strain || backCb.level !== 2) return null
  // Partnerns tredje bud: 3M (inbjudan) eller en ANDRA cue på 3-läget under 3M.
  const andraCue = invCb.strain !== 'NT' && f.theirStrains.has(invCb.strain) && bidValue(3, invCb.strain) < bidValue(3, mineCb.strain)
  if ((invCb.strain !== mineCb.strain && !andraCue) || invCb.level !== 3 || f.lastContract !== invit) return null
  if (f.history.slice(f.history.indexOf(cue) + 1).some((c) => c.bid !== 'P' && side(c.seat) !== side(f.seat))) return null
  const tp = pointsWithFloor(hand, null, 'starting')
  const game = `4${mineCb.strain}` as Bid
  if (invCb.strain !== mineCb.strain) {
    // Partnerns ANDRA cue (15+): 10+ totalpoäng → 4M, svagt inkliv → 3M.
    const back3 = `3${mineCb.strain}` as Bid
    if (tp.points >= 10 && legalCalls(f.history, f.seat).includes(game)) return {
      call: game, rule: 'inklivaren svarar andra cuen (utgång)',
      explanation: tx({ sv: `Partnern cue-bjöd en gång till (${prettyBid(invit.bid)}) och visar 15+; mitt inkliv är inte svagt (${tp.textFs.sv}) → ${prettyBid(game)}.`, en: `Partner cuebid again (${prettyBid(invit.bid)}), showing 15+; my overcall is not weak (${tp.textFs.en}) → ${prettyBid(game)}.` }),
    }
    return {
      call: back3, rule: 'inklivaren svarar andra cuen (minimum)',
      explanation: tx({ sv: `Partnern cue-bjöd en gång till (${prettyBid(invit.bid)}) och visar 15+; mitt inkliv är svagt (${tp.textFs.sv}) → ${prettyBid(back3)} (ej krav).`, en: `Partner cuebid again (${prettyBid(invit.bid)}), showing 15+; my overcall is weak (${tp.textFs.en}) → ${prettyBid(back3)} (non-forcing).` }),
    }
  }
  if (tp.points >= 11 && legalCalls(f.history, f.seat).includes(game)) return {
    call: game, rule: 'inklivaren antar cue-inbjudan',
    explanation: tx({ sv: `Partnerns ${prettyBid(invit.bid)} är en inbjudan (13–14 stödpoäng); jag har mer än minimum (${tp.textFs.sv}) → ${prettyBid(game)}.`, en: `Partner's ${prettyBid(invit.bid)} is an invitation (13–14 support points); I have more than a minimum (${tp.textFs.en}) → ${prettyBid(game)}.` }),
  }
  return {
    call: 'P', rule: 'inklivaren avböjer cue-inbjudan',
    explanation: tx({ sv: `Partnerns ${prettyBid(invit.bid)} är en inbjudan (13–14 stödpoäng); jag har ett rent minimum (${tp.textFs.sv}) → pass.`, en: `Partner's ${prettyBid(invit.bid)} is an invitation (13–14 support points); I have a bare minimum (${tp.textFs.en}) → Pass.` }),
  }
}

/**
 * Överklivaren tävlar efter partnerns cue-höjning när motståndarna bjudit VIDARE
 * över cuet innan jag hann svara (felrapport #47). Cue-höjningen lovar minst en
 * limithöjning i min färg → vår fit bär oss till minst 3-läget i färgen; jag
 * säljer aldrig ut under den. Med EXTRA (6+ egen svit eller 14+ hp) sätter jag
 * utgång i högfärg, annars tävlar jag billigast i vår färg (men klättrar inte
 * till 4-läget utan utgångsvärden).
 */
export function overcallerCompetesAfterCue(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t || !advanceWasCue(f, t)) return null
  const afterCue = f.history.slice(f.history.indexOf(t.adv) + 1)
  if (!afterCue.some((c) => side(c.seat) !== side(f.seat) && parseContractBid(c.bid))) return null
  if (afterCue.some((c) => side(c.seat) === side(f.seat) && parseContractBid(c.bid))) return null

  const strain = parseContractBid(t.mine.bid)!.strain
  const suit = SUIT_OF_LETTER[strain]
  const isMajor = isMajorStrain(strain)
  const legal = legalCalls(f.history, f.seat)
  const cheapest = cheapestBidIn(f.history, f.seat, strain)
  if (!cheapest || !legal.includes(cheapest)) return null
  const cheapestLvl = parseContractBid(cheapest)!.level
  const gameLvl = isMajor ? 4 : 5
  const gameBid = `${gameLvl}${strain}` as Bid
  const extra = lengths(hand)[suit] >= 6 || hcp(hand) >= 14
  if (extra && cheapestLvl <= gameLvl && legal.includes(gameBid)) {
    return {
      call: gameBid, rule: 'överklivaren tävlar (cue-höjning)',
      explanation: tx({ sv: `Partnerns cue lovar minst limithöjning i ${SWE_SYM[strain]}; med en stark lång svit sätter jag utgång ${gameBid} i stället för att sälja given.`, en: `Partner's cuebid promises at least a limit raise in ${SWE_SYM[strain]}; with a strong long suit I bid game, ${gameBid}, rather than sell out.` }),
    }
  }
  if (cheapestLvl <= 3) {
    return {
      call: cheapest, rule: 'överklivaren tävlar (cue-höjning)',
      explanation: tx({ sv: `Partnerns cue lovar minst limithöjning i ${SWE_SYM[strain]}; jag tävlar ${cheapest} i vår fit i stället för att sälja given till motståndarna.`, en: `Partner's cuebid promises at least a limit raise in ${SWE_SYM[strain]}; I compete with ${cheapest} in our fit rather than sell out to the opponents.` }),
    }
  }
  return null
}

/**
 * Partnern svarade mitt naturliga inkliv med en FIT-JUMP (§7.1: hopp i en ny
 * färg = 4+ stöd i min färg + egen 5+ sidofärg, 10+ stödpoäng, inbjudande+)
 * och motståndarna passade. Förr saknades regeln: det gamla lagret läste
 * sidofärgen som partnerns "färg" och höjde den (frö 20270356: 4♦ → 5♦ i
 * stället för 4♥) eller passade. Nu: med extra (12+ totalpoäng, eller 6+ egen
 * färg med 10+) utgång i min färg — i lågfärg 3NT med stopp i deras färg om
 * det ryms, annars 5m; utan extra billigaste återgång i min färg (blir den
 * återgången utgångsnivån bjuds den ändå — fit-jumpen är inbjudande+).
 */
export function overcallerAnswersFitJump(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t) return null
  const mineCb = parseContractBid(t.mine.bid)!
  const advCb = parseContractBid(t.adv.bid)!
  if (advCb.strain === 'NT' || advCb.strain === mineCb.strain || f.theirStrains.has(advCb.strain)) return null
  if (!isJump(f.history, t.adv)) return null
  // Ett hopp till UTGÅNG i egen färg (4♥/4♠/5m) är till spel, ingen fit-jump
  // (felrapport #182: 2♦ … 4♠ lästes som ruterstöd och inklivaren bjöd 5♦).
  if (advCb.level >= (isMajorStrain(advCb.strain) ? 4 : 5)) return null
  if (f.history.slice(f.history.indexOf(t.adv) + 1).some((c) => c.bid !== 'P')) return null

  const strain = mineCb.strain
  const suit = SUIT_OF_LETTER[strain]
  const isMajor = isMajorStrain(strain)
  const gameLevel = isMajor ? 4 : 5
  const legal = legalCalls(f.history, f.seat)
  const tp = pointsWithFloor(hand, null, 'starting')
  const extra = tp.points >= 12 || (lengths(hand)[suit] >= 6 && tp.points >= 10)
  const text = {
    sv: `Partnerns hopp i ${SWE_SYM[advCb.strain]} är en fit-jump: 4+ stöd i ${SWE_SYM[strain]} + egen sidofärg, inbjudande+`,
    en: `Partner's jump in ${SWE_SYM[advCb.strain]} is a fit jump: 4+ support for ${SWE_SYM[strain]} + a side suit of their own, invitational+`,
  }
  const cheapest = cheapestBidIn(f.history, f.seat, strain)
  if (extra) {
    if (!isMajor && hasStopper(hand, SUIT_OF_LETTER[f.opening!.strain]) && legal.includes('3NT' as Bid)) {
      return { call: '3NT', rule: 'inklivaren svarar fit-jump (utgång)', explanation: tx({ sv: `${text.sv}; jag har extra (${tp.textFs.sv}) och stopp i deras färg → 3NT.`, en: `${text.en}; I have extra (${tp.textFs.en}) and a stopper in their suit → 3NT.` }) }
    }
    const game = `${gameLevel}${strain}` as Bid
    if (legal.includes(game)) return { call: game, rule: 'inklivaren svarar fit-jump (utgång)', explanation: tx({ sv: `${text.sv}; jag har extra (${tp.textFs.sv}) → utgång ${prettyBid(game)}.`, en: `${text.en}; I have extra (${tp.textFs.en}) → game ${prettyBid(game)}.` }) }
    return null
  }
  if (!cheapest) return null
  const cb = parseContractBid(cheapest)!
  if (bidValue(cb.level, cb.strain) > bidValue(gameLevel, strain)) return null
  return {
    call: cheapest, rule: 'inklivaren svarar fit-jump (minimum)',
    explanation: tx({ sv: `${text.sv}; med ett minimum (${tp.textFs.sv}) återgår jag billigast i min färg → ${prettyBid(cheapest)}${cb.level >= gameLevel ? ' (redan utgångsnivån)' : ' (ej krav)'}.`, en: `${text.en}; with a minimum (${tp.textFs.en}) I return to my suit at the cheapest level → ${prettyBid(cheapest)}${cb.level >= gameLevel ? ' (already game level)' : ' (non-forcing)'}.` }),
  }
}

/** Var budet `c` ett HOPP — minst en nivå över det billigaste lagliga budet i färgen just då? */
function isJump(history: ResolvedCall[], c: ResolvedCall): boolean {
  const idx = history.indexOf(c)
  const cb = parseContractBid(c.bid)
  if (!cb) return false
  let prev = 0
  for (const x of history.slice(0, idx)) {
    const xb = parseContractBid(x.bid)
    if (xb) prev = bidValue(xb.level, xb.strain)
  }
  let minLevel = 1
  while (bidValue(minLevel, cb.strain) <= prev) minLevel++
  return cb.level > minLevel
}

// ---- Det egna tvåfärgsinklivets fortsättning ------------------------------

/**
 * Mitt TVÅFÄRGSINKLIV (Michaels-cue / ovanlig 2NT) är vår sidas enda
 * kontraktsbud över deras 1-läges färgöppning, med bara pass före det på vår
 * sida. Returnerar de färger inklivet VISADE (alltid kända sedan 2026-09-22:
 * Michaels = de två högsta objudna, ovanlig 2NT = de två lägsta) och vad som
 * hänt efter det.
 */
export function ownTwoSuiterSeat(_hand: Hand, f: AuctionFacts): { shown: Suit[]; after: ResolvedCall[] } | null {
  const open = theirOneSuitOpening(f)
  if (!open) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 1 || ourBids[0].seat !== f.seat) return null
  const mine = ourBids[0]
  if (!isTwoSuiterBid(mine.bid, open.strain)) return null
  const mineIdx = f.history.indexOf(mine)
  if (!f.history.slice(open.index + 1, mineIdx).every((c) => c.bid === 'P')) return null
  const unbid = SUIT_STRAINS.filter((st) => st !== open.strain).map((st) => SUIT_OF_LETTER[st])
  let shown: Suit[]
  if (mine.bid === '2NT') {
    shown = unbid.slice(0, 2) // ovanlig 2NT = de två lägsta objudna
  } else if (open.suit === 'clubs' || open.suit === 'diamonds') {
    shown = ['hearts', 'spades'] // Michaels över minor = båda högfärgerna
  } else {
    const otherMajor: Suit = open.suit === 'hearts' ? 'spades' : 'hearts'
    shown = [otherMajor, 'diamonds'] // Michaels = de två högsta objudna (ägarbeslut 2026-09-22)
  }
  return { shown, after: f.history.slice(mineIdx + 1) }
}

/** Längsta av de visade färgerna (lika längd → högre rankad, samma regel som advancerns preferens). */
function longestShown(hand: Hand, shown: Suit[]): Suit {
  const len = lengths(hand)
  let best = shown[0]
  for (const s of shown) {
    if (len[s] > len[best] || (len[s] === len[best] && rankIdx(s) > rankIdx(best))) best = s
  }
  return best
}

/**
 * Tvåfärgsinklivarens fortsättning, två lägen:
 *  (a) FLYKT (felrapport #7): budet står DUBBLAT (bara pass och minst en X av
 *      dem efter det) utan att partnern visat preferens. Budet är konstgjort
 *      (lovar 5-5 i två ANDRA färger) och får ALDRIG spelas → längsta visade
 *      färgen.
 *  (b) BJUDER VIDARE (facit frö 20261162, familj 1): motståndarna har bjudit
 *      över, partnern har passat (ingen preferens hördes), och jag har den
 *      STARKA zonen (§7.2: 15+ hp, eller 13+ med 6-5) → längsta visade färgen
 *      billigast, aldrig förbi utgång. Svag zon → uttryckligt pass (partnern
 *      har inget sagt, det är inte mitt bud).
 */
export function twoSuiterContinues(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = ownTwoSuiterSeat(hand, f)
  if (!t) return null
  const best = longestShown(hand, t.shown)
  const strain = letterOfSuit(best)
  const theyBidOver = t.after.some((c) => side(c.seat) !== side(f.seat) && parseContractBid(c.bid))
  const partnerBid = t.after.some((c) => c.seat === f.partner && c.bid !== 'P')
  if (partnerBid) return null

  if (!theyBidOver) {
    // (a) Dubblat och opreferat → flykt.
    if (t.after.some((c) => c.bid !== 'P' && c.bid !== 'X')) return null
    if (!t.after.some((c) => c.bid === 'X' && side(c.seat) !== side(f.seat))) return null
    const bid = cheapestBidIn(f.history, f.seat, strain)
    if (!bid) return null
    return {
      call: bid, rule: 'tvåfärgsinkliv: flykt',
      explanation: tx({
        sv:
          `Mitt tvåfärgsinkliv är konstgjort (5-5 i två andra färger) och står dubblat – ` +
          `partnern visade ingen preferens, så jag flyr till min längsta visade färg: ${SWE_SYM[strain]}.`,
        en:
          `My two-suited overcall is artificial (5-5 in two other suits) and has been doubled – ` +
          `partner showed no preference, so I run to my longest shown suit: ${SWE_SYM[strain]}.`,
      }),
    }
  }

  // (b) De bjöd över, partnern passade → bara den starka zonen bjuder vidare.
  if (!t.after.some((c) => c.seat === f.partner)) return null // partnern har inte haft sin tur än
  const len = lengths(hand)
  const p = hcp(hand)
  const sixFive = t.shown.some((s) => len[s] >= 6) && t.shown.every((s) => len[s] >= 5)
  const strong = p >= 15 || (p >= 13 && sixFive)
  const bid = cheapestBidIn(f.history, f.seat, strain)
  const gameLevel = isMajorStrain(strain) ? 4 : 5
  if (strong && bid && parseContractBid(bid)!.level <= gameLevel) {
    return {
      call: bid, rule: 'tvåfärgsinkliv: bjuder vidare (stark)',
      explanation: tx({ sv: `Mitt tvåfärgsinkliv fick inget svar och motståndarna bjöd över; med den starka zonen (${p} hp${sixFive ? ', 6-5' : ''}) bjuder jag själv min längsta visade färg → ${prettyBid(bid)}.`, en: `My two-suited overcall got no response and the opponents bid on; with the strong range (${p} HCP${sixFive ? ', 6-5' : ''}) I bid my longest shown suit myself → ${prettyBid(bid)}.` }),
    }
  }
  return {
    call: 'P', rule: 'pass',
    explanation: tx({ sv: `Mitt tvåfärgsinkliv fick inget svar; utan den starka zonen (15+, eller 13+ med 6-5) bjuder jag inte vidare på egen hand → pass.`, en: `My two-suited overcall got no response; without the strong range (15+, or 13+ with 6-5) I don't bid on by myself → Pass.` }),
  }
}

// ============================================================================
// Advancerns senare bud (raden *advance2*)
// ============================================================================

/**
 * Felrapport #56: partnern klev in och visade sedan en ANDRA färg — advancern
 * (som bara passat) ger preferens till inklivsfärgen med bättre stöd, oavsett
 * poäng. Kostar preferensen ingen nivå räcker lika lång inklivsfärg; kostar
 * den en nivå krävs klar skillnad (2+ kort). Aldrig förbi utgång.
 */
export function advancerPrefersOvercallSuit(hand: Hand, f: AuctionFacts): Kunskap | null {
  const open = f.opening
  if (!open || f.weOpened) return null
  if (f.history.some((c) => c.seat === f.seat && c.bid !== 'P')) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 2 || ourBids.some((c) => c.seat !== f.partner)) return null
  const first = parseContractBid(ourBids[0].bid)!
  const second = parseContractBid(ourBids[1].bid)!
  if (first.strain === 'NT' || second.strain === 'NT' || first.strain === second.strain) return null
  if (f.theirStrains.has(first.strain) || f.theirStrains.has(second.strain)) return null
  if (f.lastContract !== ourBids[1]) return null

  const len = lengths(hand)
  const a = SUIT_OF_LETTER[first.strain]
  const b = SUIT_OF_LETTER[second.strain]
  const bid = cheapestBidIn(f.history, f.seat, first.strain)
  if (!bid) return null
  const level = parseContractBid(bid)!.level
  const gameLevel = isMajorStrain(first.strain) ? 4 : 5
  if (level > gameLevel) return null
  const costsLevel = level > second.level
  const clearlyBetter = costsLevel ? len[a] >= len[b] + 2 : len[a] >= len[b]
  if (!clearlyBetter) return null
  return {
    call: bid, rule: 'preferens till inklivsfärgen',
    explanation: tx({ sv: `Partnern visade ${SWE_SYM[first.strain]} och ${SWE_SYM[second.strain]} och bad mig välja — bättre stöd i ${SWE_SYM[first.strain]} → ${prettyBid(bid)} (preferens, ej krav).`, en: `Partner showed ${SWE_SYM[first.strain]} and ${SWE_SYM[second.strain]} and asked me to choose — better support for ${SWE_SYM[first.strain]} → ${prettyBid(bid)} (preference, non-forcing).` }),
  }
}

/**
 * Lagen om totala stick (2026-07-05): partnern klev in på 2-LÄGET (icke-hopp
 * lovar en bra 6+ färg → 3-korts stöd = 9-korts fit) och motståndarna har
 * konkurrerat (öppnat + bjudit igen = hittat sin fit). Advancern säljer inte
 * given: 3 i partnerns färg (tävlar), 4M med 13+ stödpoäng, annars null
 * (för svag, eller budet redan pressat till 4-läget utan utgångsvärden).
 * Räckvidden är det gamla lagrets (oförändrad vid flytten): motståndarnas
 * öppning på vilken nivå som helst, vilken roll som helst på vår sida (även
 * inklivaren som höjer advancerns färg i konkurrens). Har någon på vår sida
 * DUBBLAT hör läget till dubblingsfamiljen (familj 2): tabellraderna tiger
 * då, och det gamla lagret kör den här funktionen EFTER dubblarens vakter
 * (`doublerRaisesAdvance`, `ownStrongDoubleRebid`, `advanceStrongDoubleRebid`)
 * precis som förut.
 */
export function advancerCompetesToFit(hand: Hand, f: AuctionFacts): Kunskap | null {
  const open = f.opening
  if (!open || f.weOpened) return null
  if (f.theirContractBids.length < 2) return null
  const partnerSuit = f.partnerLastSuit
  if (!partnerSuit || partnerSuit.level < 2) return null
  // Felrapport #131: partnerns KONSTGJORDA systemsvar på mitt 1NT-inkliv
  // (Stayman/överföring/MSS) är ingen färg att höja — förr 4♠ på MSS-2♠.
  if (artificialAnswerToMy1NTOvercall(f)) return null
  if (f.history.some((c) => c.seat === f.seat && parseContractBid(c.bid)?.strain === partnerSuit.strain)) return null

  // Felrapport #167 (2026-12-18): partnern bjöd färgen, jag PASSADE på den, och
  // partnern bjuder nu bara om samma färg i konkurrens (1♦–X–1♥–1♠–P–P–2♦–2♠).
  // Ombudet kämpar om delkontraktet och visar inget nytt — handen som redan
  // sagt "minimum" med sitt pass hoppar inte till utgång. Förr 4♠ på 12 hp.
  {
    const partnersBud = f.history.map((c, i) => ({ c, i })).filter(({ c }) => c.seat === PARTNER[f.seat] && parseContractBid(c.bid)?.strain === partnerSuit.strain)
    if (partnersBud.length >= 2) {
      const [första, sista] = [partnersBud[0].i, partnersBud[partnersBud.length - 1].i]
      const mellan = f.history.slice(första + 1, sista).filter((c) => c.seat === f.seat)
      if (mellan.length > 0 && mellan.every((c) => c.bid === 'P')) {
        return { call: 'P', rule: 'pass', explanation: tx({ sv: `Jag passade redan på partnerns ${SWE_SYM[partnerSuit.strain]} (minimum) – ombudet ${prettyBid(f.history[sista].bid)} kämpar bara om delkontraktet och visar inget nytt → pass.`, en: `I already passed partner's ${SWE_SYM[partnerSuit.strain]} (minimum) – the rebid ${prettyBid(f.history[sista].bid)} only competes for the partscore and shows nothing new → Pass.` }) }
      }
    }
  }

  // Felrapport #158: jag bjöd MICHAELS / ovanlig 2NT och partnern valde en av
  // mina färger — en preferens som kan vara en singel och noll poäng, även när
  // motståndarna bjudit emellan. "Fiten" är min egen visade färg, inte en färg
  // partnern lovat: samma tröskel som ostört (§7.2, t.o.m. 14 hp pass). Förr
  // 4♥ på 11 hp ur lagen om totala stick.
  const mittFörsta = f.ourContractBids[0]
  if (mittFörsta && mittFörsta.seat === f.seat && open.level === 1 && (mittFörsta.bid === `2${open.strain}` || mittFörsta.bid === '2NT') && f.ourContractBids.length === 2 && f.ourContractBids[1].seat === f.partner && hcp(hand) <= 14) {
    return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns ${prettyBid(f.ourContractBids[1].bid)} är bara ett val mellan mina två färger (kan vara en singel och noll poäng) — med ${hcp(hand)} hp finns ingen utgång → pass.`, en: `Partner's ${prettyBid(f.ourContractBids[1].bid)} is only a choice between my two suits (may be a singleton and zero points) — with ${hcp(hand)} HCP there is no game → Pass.` }) }
  }

  const suit = SUIT_OF_LETTER[partnerSuit.strain]
  // Ägarbeslut 2026-10-08 (stödsvepet): var partnerns färg ett PÅTVINGAT svar
  // på min upplysningsdubbling ('färgbud', lovar bara 4 kort) kräver höjningen
  // 4+ — tre kort riskerar 4-3 (förr 4♠ på ♠Q87 i frö 20260825). Det FRIA
  // svaret (motståndaren bjöd mellan min X och partnerns färg; doubles.ts: alltid
  // 5+ — hoppbud, "lång färg", 6–8 med 5+) och ett inkliv (6+) höjs som förut
  // på tre. Läses ur auktionen, inte ur etiketten (nakna historiker i facit).
  const partnerSuitIdx = f.history.findIndex((c) => c.seat === PARTNER[f.seat] && parseContractBid(c.bid)?.strain === partnerSuit.strain)
  const ourLastBeforeSuit = [...f.history.slice(0, partnerSuitIdx)].reverse().find((c) => side(c.seat) === side(f.seat) && c.bid !== 'P')
  const theyBidBetween = f.history
    .slice(f.history.indexOf(ourLastBeforeSuit!) + 1, partnerSuitIdx)
    .some((c) => side(c.seat) !== side(f.seat) && c.bid !== 'P')
  const forcedAnswerToMyDouble = ourLastBeforeSuit?.seat === f.seat && ourLastBeforeSuit.bid === 'X' && !theyBidBetween
  if (lengths(hand)[suit] < (forcedAnswerToMyDouble ? 4 : 3)) return null
  const sp = dummyPoints(hand, suit).dummyPoints
  if (sp < 8) return null

  const legal = legalCalls(f.history, f.seat)
  const cheapest = cheapestBidIn(f.history, f.seat, partnerSuit.strain)
  if (!cheapest) return null
  const level = parseContractBid(cheapest)!.level
  if (sp >= 13 && isMajorStrain(partnerSuit.strain)) {
    const game = `4${partnerSuit.strain}` as Bid
    if (legal.includes(game)) return {
      call: game, rule: 'advancern bjuder utgång med fit (konkurrens)',
      explanation: tx({ sv: `Fit i partnerns ${SWE_SYM[partnerSuit.strain]} + utgångsvärden → utgång ${game}.`, en: `Fit in partner's ${SWE_SYM[partnerSuit.strain]} + game values → game ${game}.` }),
    }
  }
  if (level <= 3) return {
    call: cheapest, rule: 'advancern tävlar till fiten (lagen om totala stick)',
    explanation: tx({ sv: `Med trumfstöd → ${prettyBid(cheapest)} (tävlar på lagen om totala stick; ej krav).`, en: `With trump support → ${prettyBid(cheapest)} (competing on the Law of Total Tricks; non-forcing).` }),
  }
  return null
}

/**
 * Cue-bjudarens läge: partnern bjöd den överenskomna färgen (vår öppning när
 * `who` = 'öppnare', partnerns inkliv när `who` = 'inklivare'), JAG cue-bjöd i
 * en färg motståndarna bjudit, partnern svarade — och svaret är senaste
 * kontraktsbudet, under utgång. Returnerar färgerna, annars null.
 */
export function cueBidderTurn(f: AuctionFacts, who: 'öppnare' | 'inklivare'): { agreedStrain: string; theirStrain: string } | null {
  const open = f.opening
  if (!open || open.strain === 'NT') return null
  if (who === 'öppnare' ? !f.weOpened : f.weOpened) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 3) return null
  const [agreedC, cueC, answerC] = ourBids
  if (agreedC.seat !== f.partner || cueC.seat !== f.seat || answerC.seat !== f.partner) return null
  const agreed = parseContractBid(agreedC.bid)!
  if (agreed.strain === 'NT' || f.theirStrains.has(agreed.strain)) return null
  const cb = parseContractBid(cueC.bid)!
  if (cb.strain === 'NT' || !f.theirStrains.has(cb.strain)) return null
  if (f.lastContract !== answerC) return null
  const ans = parseContractBid(answerC.bid)!
  const gameLevel = isMajorStrain(agreed.strain) ? 4 : 5
  if (ans.strain === 'NT' && ans.level >= 3) return null
  if (bidValue(ans.level, ans.strain) >= bidValue(gameLevel, agreed.strain)) return null
  return { agreedStrain: agreed.strain, theirStrain: cb.strain }
}

/**
 * Cue-bjudaren fullföljer efter partnerns svar (felrapport #26 + fix 6 mönster
 * 4): återgick partnern BILLIGAST (minimum) och jag bara har limit-värden
 * (<13 stödpoäng) stannar vi (uttryckligt pass); annars 3NT med stopp i deras
 * färg, annars utgång i den överenskomna färgen. Får aldrig passas bort.
 */
export function cueBidderContinues(hand: Hand, f: AuctionFacts, who: 'öppnare' | 'inklivare'): Kunskap | null {
  const info = cueBidderTurn(f, who)
  if (!info) return null
  const legal = legalCalls(f.history, f.seat)
  const theirSuit = SUIT_OF_LETTER[info.theirStrain]
  if (parseContractBid(f.lastContract!.bid)!.strain === info.agreedStrain) {
    const sp = dummyPoints(hand, SUIT_OF_LETTER[info.agreedStrain]).dummyPoints
    // Efter vår lågfärgsöppning är cuen med 12+ hp utgångskrav även utan stöd
    // (ägarbeslut 2026-10-11) — den handen får aldrig stanna på minimiåtergången.
    const gfUtanStod = who === 'öppnare' && !isMajorStrain(info.agreedStrain) && hcp(hand) >= 12 && lengths(hand)[SUIT_OF_LETTER[info.agreedStrain]] < 4
    if (sp < 13 && !gfUtanStod) return {
      call: 'P', rule: 'cue-höjningens fortsättning (limit stannar)',
      explanation: tx({ sv: `Min cue lovade limithöjning eller bättre; partnern återgick billigast (minimum) och jag har bara limit-värden → pass.`, en: `My cuebid promised a limit raise or better; partner returned at the cheapest level (minimum) and I have only limit values → Pass.` }),
    }
    // Ägarbeslut 2026-11-13 (felrapport #119): mot INKLIVARENS minimisvar i en
    // högfärg (inklivet kan vara 8 hp) är cue-höjningen INTE utgångskrav:
    //   13–14 stödpoäng → 3M (inbjudan);
    //   15–18 → CUE EN GÅNG TILL i deras färg ("15+": inklivaren lägger upp 4M
    //           med 10+ totalpoäng, svagt inkliv → 3M);
    //   19+   → utgång direkt som förut.
    // Öppnarsidan (minimum 12) rörs inte.
    if (who === 'inklivare' && isMajorStrain(info.agreedStrain)) {
      const invit = `3${info.agreedStrain}` as Bid
      const game = `4${info.agreedStrain}` as Bid
      if (sp <= 14 && legal.includes(invit)) return {
        call: invit, rule: 'cue-höjningens fortsättning (inbjudan)',
        explanation: tx({ sv: `Min cue lovade limithöjning eller bättre; partnern visade minimum och jag har lite extra (${sp} stödpoäng) → ${prettyBid(invit)} (inbjudan – partnern höjer med mer än minimum).`, en: `My cuebid promised a limit raise or better; partner showed a minimum and I have a little extra (${sp} support points) → ${prettyBid(invit)} (invitational – partner raises with more than a minimum).` }),
      }
      const cue2 = `3${info.theirStrain}` as Bid
      const rum = bidValue(3, info.theirStrain) < bidValue(3, info.agreedStrain) // 3M ryms över den andra cuen
      if (sp >= 15 && sp <= 18 && rum && legal.includes(cue2) && legal.includes(invit)) return {
        call: cue2, rule: 'cue-höjningens fortsättning (andra cuen)',
        explanation: tx({ sv: `Partnern visade minimum, men jag har klart mer än en limithöjning (${sp} stödpoäng) → cue en gång till, ${prettyBid(cue2)} (krav: partnern bjuder 4${SWE_SYM[info.agreedStrain]} med 10+, annars 3${SWE_SYM[info.agreedStrain]}).`, en: `Partner showed a minimum, but I have clearly more than a limit raise (${sp} support points) → cuebid again, ${prettyBid(cue2)} (forcing: partner bids 4${SWE_SYM[info.agreedStrain]} with 10+, otherwise 3${SWE_SYM[info.agreedStrain]}).` }),
      }
      // Känd högfärgsfit + singel/renons: utgången spelas i färgen, aldrig 3NT.
      const kort = Object.values(lengths(hand)).some((n) => n <= 1)
      if (kort && legal.includes(game)) return {
        call: game, rule: 'cue-höjningens fortsättning',
        explanation: tx({ sv: `Min cue-höjning har utgångsvärden (${sp} stödpoäng) och handen är obalanserad → utgång i vår ${SWE_SYM[info.agreedStrain]} (${prettyBid(game)}), inte 3NT.`, en: `My cue raise has game values (${sp} support points) and the hand is unbalanced → game in our ${SWE_SYM[info.agreedStrain]} (${prettyBid(game)}), not 3NT.` }),
      }
    }
  }
  if (hasStopper(hand, theirSuit) && legal.includes('3NT' as Bid)) {
    return {
      call: '3NT', rule: 'cue-höjningens fortsättning',
      explanation: tx({ sv: `Min cue-höjning var utgångskrav; jag stoppar deras ${SWE_SYM[info.theirStrain]} → 3NT (pass förbjudet).`, en: `My cue raise was game forcing; I have a stopper in their ${SWE_SYM[info.theirStrain]} → 3NT (Pass not allowed).` }),
    }
  }
  const bid = `${isMajorStrain(info.agreedStrain) ? 4 : 5}${info.agreedStrain}` as Bid
  if (!legal.includes(bid)) return null
  return {
    call: bid, rule: 'cue-höjningens fortsättning',
    explanation: tx({ sv: `Min cue-höjning var utgångskrav – utan säkert stopp i deras ${SWE_SYM[info.theirStrain]} sätter jag utgång i vår ${SWE_SYM[info.agreedStrain]} (${prettyBid(bid)}); pass förbjudet.`, en: `My cue raise was game forcing – without a sure stopper in their ${SWE_SYM[info.theirStrain]} I bid game in our ${SWE_SYM[info.agreedStrain]} (${prettyBid(bid)}); Pass not allowed.` }),
  }
}

/** Har någon på VÅR sida dubblat? Då är läget dubblingsfamiljens (familj 2), inte inklivets. */
export function ourSideDoubled(f: AuctionFacts): boolean {
  return f.history.some((c) => (c.seat === f.seat || c.seat === f.partner) && c.bid === 'X')
}

/**
 * STRAFFDUBBLINGEN går före (företrädet ur det gamla lagret, där
 * `maybePenaltyDouble` låg FÖRE inklivarens och advancerns fortsättningar
 * men EFTER öppnarens svar i konkurrens): deras senaste bud är ett färgbud på
 * 3-läget eller högre, vår sida har minst två kontraktsbud, X är lagligt och
 * handen dubblar på straff (`penaltyDouble`). Raderna inkliv2 och advance2
 * prövar den först; för alla andra lägen ligger detektorn kvar.
 */
export function penaltyDoubleFirst(hand: Hand, f: AuctionFacts): Kunskap | null {
  const last = f.lastNonPass
  if (!last || side(last.seat) === side(f.seat)) return null
  const cb = parseContractBid(last.bid)
  if (!cb || cb.strain === 'NT' || cb.level < 3) return null
  if (f.ourContractBids.length < 2) return null
  if (!legalCalls(f.history, f.seat).includes('X')) return null
  const ans = penaltyDouble(hand, SUIT_OF_LETTER[cb.strain])
  if (!ans) return null
  return { call: 'X', rule: ans.rule, explanation: ans.explanation }
}

/**
 * Läge (felrapport #90, 2026-09-28): jag klev in naturligt i färg över deras
 * öppning, de bjöd vidare (höjning/ny färg) och PARTNERN DUBBLADE det budet —
 * kooperativt/responsivt: värden, "partnern väljer". Dubblingen är auktionens
 * senaste icke-pass, partnerns enda besked, vår sida har bara mitt inkliv och
 * deras sida exakt öppningen + budet över inklivet.
 */
export function advancerDoubledTheirBidSeat(f: AuctionFacts): { mySuit: Suit; theirSuit: Suit; theirLast: string } | null {
  const open = f.opening
  if (!open || f.weOpened || f.role !== 'inklivare') return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 1 || ourBids[0].seat !== f.seat) return null
  const mine = parseContractBid(ourBids[0].bid)
  if (!mine || mine.strain === 'NT') return null
  const partnerCalls = f.history.filter((c) => c.seat === f.partner && c.bid !== 'P')
  if (partnerCalls.length !== 1 || partnerCalls[0].bid !== 'X') return null
  if (f.lastNonPass !== partnerCalls[0]) return null
  const theirBids = f.theirContractBids
  if (theirBids.length !== 2 || f.history.indexOf(theirBids[1]) < f.history.indexOf(ourBids[0])) return null
  const theirLast = parseContractBid(theirBids[1].bid)
  if (!theirLast || theirLast.strain === 'NT') return null
  return { mySuit: SUIT_OF_LETTER[mine.strain], theirSuit: SUIT_OF_LETTER[theirLast.strain], theirLast: theirBids[1].bid }
}

/**
 * INKLIVAREN efter partnerns dubbling av deras bud (felrapport #90, bricka 8:
 * (2♦)–2♥–(3♦)–X–P–? Nord ♠Q84 ♥KQJ8762 ♦— ♣Q97 PASSADE 3♦ dubblat med
 * renons i ruter och sju hjärter). Ägaren: "med så lång hjärter och noll
 * ruter måste han bjuda hjärter". Dubblingen är kooperativ — partnern har
 * värden och låter mig välja: kort i deras färg (högst en) eller 6+ egen färg →
 * jag sitter INTE kvar utan rebjuder färgen: högfärgsutgång med 7+ kort eller
 * 6+ och 11+ hp (partnern visade ~10+), annars billigast. Med 2+ i deras färg
 * och högst fem egna sitter jag kvar (straff).
 */
export function overcallerAfterAdvancersDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = advancerDoubledTheirBidSeat(f)
  if (!s) return null
  const len = lengths(hand)
  const p = hcp(hand)
  const legal = legalCalls(f.history, f.seat)
  const my = letterOfSuit(s.mySuit)
  const their = letterOfSuit(s.theirSuit)
  const short = len[s.theirSuit] <= 1
  const long = len[s.mySuit] >= 6
  if (!short && !long) {
    return {
      call: 'P', rule: 'inklivaren sitter kvar på partnerns dubbling',
      explanation: tx({ sv: `Partnerns dubbling visar värden och låter mig välja: med ${len[s.theirSuit]} kort i deras ${SWE_SYM[their]} och bara ${len[s.mySuit]} i min ${SWE_SYM[my]} sitter jag kvar → pass (straff).`, en: `Partner's double shows values and lets me choose: with ${len[s.theirSuit]} cards in their ${SWE_SYM[their]} and only ${len[s.mySuit]} in my ${SWE_SYM[my]} I sit → Pass (penalty).` }),
    }
  }
  const isMajor = my === 'H' || my === 'S'
  const game = `4${my}` as Bid
  if (isMajor && (len[s.mySuit] >= 7 || (len[s.mySuit] >= 6 && p >= 11)) && legal.includes(game)) {
    return {
      call: game, rule: 'inklivaren drar ur partnerns dubbling',
      explanation: tx({ sv: `Partnerns dubbling visar värden — jag sitter inte kvar med ${len[s.theirSuit]} kort i deras ${SWE_SYM[their]} och ${len[s.mySuit]} ${SWE_SYM[my]}: ${prettyBid(game)} (utgång).`, en: `Partner's double shows values — I won't sit with ${len[s.theirSuit]} cards in their ${SWE_SYM[their]} and ${len[s.mySuit]} ${SWE_SYM[my]}: ${prettyBid(game)} (game).` }),
    }
  }
  const cheapest = cheapestBidIn(f.history, f.seat, my)
  if (cheapest && legal.includes(cheapest)) {
    return {
      call: cheapest, rule: 'inklivaren drar ur partnerns dubbling',
      explanation: tx({ sv: `Partnerns dubbling visar värden — jag sitter inte kvar med ${len[s.theirSuit]} kort i deras ${SWE_SYM[their]}: rebjuder ${SWE_SYM[my]} (${prettyBid(cheapest)}, ej krav).`, en: `Partner's double shows values — I won't sit with ${len[s.theirSuit]} cards in their ${SWE_SYM[their]}: rebidding ${SWE_SYM[my]} (${prettyBid(cheapest)}, non-forcing).` }),
    }
  }
  return null
}

/** Kunskap → ett beslutat bud för stolen (tabellradernas form). */
export function asCall(seat: Seat, k: Kunskap): ResolvedCall {
  return { seat, bid: k.call as Bid, rule: k.rule, explanation: k.explanation }
}


/**
 * INKLIVARENS preferens mellan advancerns två färger (pliktsvepet K2, facit-kön
 * frö 20263370; byggd i motorbytets slutförande 2026-09-13): jag klev in
 * naturligt, partnern (advancern) har visat två egna färger (den första lovar
 * 5+) och den andra är senaste kontraktsbudet — jag väljer. Samma kriterier
 * som advancerns preferens (§7.1, felrapport #56): kostar preferensen ingen
 * nivå räcker lika långt eller längre stöd i första färgen; kostar den en
 * nivå krävs klar skillnad (2+ kort). Aldrig förbi utgång; bättre stöd i den
 * andra färgen → null (pass, den står).
 */
export function overcallerPrefersAdvancerSuit(hand: Hand, f: AuctionFacts): Kunskap | null {
  const open = f.opening
  if (!open || f.weOpened) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 3 || ourBids[0].seat !== f.seat || ourBids[1].seat !== f.partner || ourBids[2].seat !== f.partner) return null
  const mine = parseContractBid(ourBids[0].bid)!
  const first = parseContractBid(ourBids[1].bid)!
  const second = parseContractBid(ourBids[2].bid)!
  if (mine.strain === 'NT' || first.strain === 'NT' || second.strain === 'NT') return null
  if (first.strain === second.strain || first.strain === mine.strain || second.strain === mine.strain) return null
  if (f.theirStrains.has(first.strain) || f.theirStrains.has(second.strain)) return null
  if (f.lastContract !== ourBids[2]) return null
  if (f.history.slice(f.history.indexOf(ourBids[2]) + 1).some((c) => c.bid !== 'P')) return null

  const len = lengths(hand)
  const a = SUIT_OF_LETTER[first.strain]
  const b = SUIT_OF_LETTER[second.strain]
  const bid = cheapestBidIn(f.history, f.seat, first.strain)
  if (!bid || !legalCalls(f.history, f.seat).includes(bid as Bid)) return null
  const level = parseContractBid(bid)!.level
  const gameLevel = isMajorStrain(first.strain) ? 4 : 5
  if (level > gameLevel) return null
  const costsLevel = level > second.level
  const clearlyBetter = costsLevel ? len[a] >= len[b] + 2 : len[a] >= len[b]
  if (!clearlyBetter) return null
  return {
    call: bid, rule: 'preferens till advancerns första färg',
    explanation: tx({ sv: `Partnern visade ${SWE_SYM[first.strain]} (5+) och ${SWE_SYM[second.strain]} och bad mig välja — minst lika bra stöd i den första → ${prettyBid(bid)} (preferens, ej krav).`, en: `Partner showed ${SWE_SYM[first.strain]} (5+) and ${SWE_SYM[second.strain]} and asked me to choose — at least as good support for the first → ${prettyBid(bid)} (preference, non-forcing).` }),
  }
}

// ============================================================================
// Inklivaren efter advancerns ENKLA höjning (felrapport #85/#86, ägarbeslut
// 2026-09-26) — och advancerns svar på utgångsförsöket
// ============================================================================

/**
 * Läget: mitt naturliga 1-lägesinkliv i en HÖGFÄRG, partnerns enkla höjning
 * (2M) som senaste kontraktsbud (deras eventuella X däremellan spelar ingen
 * roll). Returnerar högfärgen, annars null.
 */
function simpleRaiseOfMyMajor(f: AuctionFacts): string | null {
  const t = overcallerSecondTurn(f)
  if (!t) return null
  const mine = parseContractBid(t.mine.bid)!
  const adv = parseContractBid(t.adv.bid)!
  if (mine.level !== 1 || !isMajorStrain(mine.strain)) return null
  if (adv.strain !== mine.strain || adv.level !== 2) return null
  if (f.lastContract !== t.adv) return null
  return mine.strain
}

/**
 * INKLIVAREN EFTER PARTNERNS ENKLA HÖJNING (ägarens struktur, felrapport #85/#86):
 * höjningen lovar 6–9 med stöd. Under 16 totalpoäng → pass. 16–17 med en
 * 4-korts sidofärg (inte deras) under 3M → **ny färg = utgångsförsök** som
 * visar 5+ inklivsfärg och 4 i den nya, EJ krav (advancern: 3M = minimum 6–7,
 * 4M = maximum 8–9). 16–17 utan sidofärg → **3M = utgångsinvit**. 18+ → 4M
 * direkt (försöket kan avböjas, så en utgångshand frågar inte). Förr föll
 * läget till catch-all-regeln: ♠AKQ4 ♥QJ8542 ♦A65 ♣— bjöd 2♠ "ny färg 4+" och
 * passade sedan partnerns 3♥. Bara högfärgsinkliv (lågfärg = SENARE).
 */
export function overcallerAfterSimpleRaise(hand: Hand, f: AuctionFacts): Kunskap | null {
  const M = simpleRaiseOfMyMajor(f)
  if (!M) return null
  const tp = pointsWithFloor(hand, null, 'starting').points
  const legal = legalCalls(f.history, f.seat)
  const game = `4${M}` as Bid
  const invite = `3${M}` as Bid
  if (tp >= 18) {
    if (!legal.includes(game)) return null
    return { call: game, rule: 'inklivaren till utgång', explanation: tx({ sv: `18+ totalpoäng mittemot partnerns enkla höjning (6–9) → ${prettyBid(game)} (till spel).`, en: `18+ total points opposite partner's simple raise (6–9) → ${prettyBid(game)} (to play).` }) }
  }
  if (tp >= 16) {
    const len = lengths(hand)
    const side = SUIT_STRAINS.filter((st) => st !== M && !f.theirStrains.has(st) && len[SUIT_OF_LETTER[st]] >= 4)
      .sort((a, b) => len[SUIT_OF_LETTER[b]] - len[SUIT_OF_LETTER[a]] || SUIT_STRAINS.indexOf(a) - SUIT_STRAINS.indexOf(b))
    for (const st of side) {
      const bid = cheapestBidIn(f.history, f.seat, st)
      if (!bid || !legal.includes(bid)) continue
      const cb = parseContractBid(bid)!
      if (bidValue(cb.level, cb.strain) >= bidValue(3, M)) continue
      return {
        call: bid, rule: 'inklivarens utgångsförsök (ny färg)',
        explanation: tx({ sv: `16+ hp, 5+ ${SWE_SYM[M]} och 4 ${SWE_SYM[st]} → ${prettyBid(bid)} (utgångsförsök, ej krav: 3${SWE_SYM[M]} = minimum 6–7, 4${SWE_SYM[M]} = maximum 8–9).`, en: `16+ HCP, 5+ ${SWE_SYM[M]} and 4 ${SWE_SYM[st]} → ${prettyBid(bid)} (game try, non-forcing: 3${SWE_SYM[M]} = minimum 6–7, 4${SWE_SYM[M]} = maximum 8–9).` }),
      }
    }
    if (legal.includes(invite)) {
      return { call: invite, rule: 'inklivarens utgångsinvit', explanation: tx({ sv: `16–17 utan 4-korts sidofärg mittemot partnerns enkla höjning (6–9) → ${prettyBid(invite)} (utgångsinvit: 4${SWE_SYM[M]} med 8–9).`, en: `16–17 without a 4-card side suit opposite partner's simple raise (6–9) → ${prettyBid(invite)} (game invitation: 4${SWE_SYM[M]} with 8–9).` }) }
    }
  }
  return { call: 'P', rule: 'inklivaren passar höjningen', explanation: tx({ sv: `Under 16 totalpoäng mittemot partnerns enkla höjning (6–9) → pass.`, en: `Below 16 total points opposite partner's simple raise (6–9) → Pass.` }) }
}

/**
 * INKLIVAREN NÄR ÖPPNAREN BJUDER VIDARE EFTER PARTNERNS ENKLA HÖJNING
 * (felrapport #93, ägarbeslut 2026-09-30): 1♣–(1♥)–2♣–(2♥)–2♠–?. Höjningen
 * lovar 3+ stöd, så med SEXKORTS inklivsfärg har vi nio trumf → tävla 3M (lagen
 * om totala stick, ej krav) — "Syd får inte passa". 18+ totalpoäng → 4M som i
 * det ostörda fallet. Femkorts under 18 → pass (åtta trumf räcker inte till
 * 3-läget). Ligger deras bud över 3M står bara 4M (18+) till buds.
 * Förslag #123 (ägarbeslut 2026-11-15): i OZON tävlar även femkortsfärgen 3M
 * med 13+ hp — "vi har troligtvis lika många poäng eller fler, och den högre
 * färgen"; i zon passar inklivaren och låter partnern (fjärde trumfen) avgöra.
 */
export function overcallerCompetesAfterRaise(hand: Hand, f: AuctionFacts, vulnerable = true): Kunskap | null {
  const t = overcallerSecondTurn(f)
  if (!t) return null
  const mine = parseContractBid(t.mine.bid)!
  const adv = parseContractBid(t.adv.bid)!
  if (mine.level !== 1 || !isMajorStrain(mine.strain)) return null
  if (adv.strain !== mine.strain || adv.level !== 2) return null
  const their = f.lastContract
  if (!their || side(their.seat) === side(f.seat) || f.history.indexOf(their) < f.history.indexOf(t.adv)) return null
  if (f.lastNonPass !== their) return null // deras X efter höjningen är ett annat läge
  if (isGameOrHigher(their.bid as Bid)) return null
  const M = mine.strain
  const legal = legalCalls(f.history, f.seat)
  const tp = pointsWithFloor(hand, null, 'starting').points
  const game = `4${M}` as Bid
  if (tp >= 18 && legal.includes(game)) {
    return { call: game, rule: 'inklivaren till utgång', explanation: tx({ sv: `18+ totalpoäng mittemot partnerns höjning (3+ stöd) → ${prettyBid(game)} trots deras ${prettyBid(their.bid as Bid)}.`, en: `18+ total points opposite partner's raise (3+ support) → ${prettyBid(game)} despite their ${prettyBid(their.bid as Bid)}.` }) }
  }
  const compete = `3${M}` as Bid
  if (lengths(hand)[SUIT_OF_LETTER[M]] >= 6 && legal.includes(compete)) {
    return {
      call: compete, rule: 'inklivaren tävlar till fiten (lagen om totala stick)',
      explanation: tx({ sv: `Partnerns höjning lovar 3+ ${SWE_SYM[M]} och jag har sex → nio trumf: tävlar ${prettyBid(compete)} över deras ${prettyBid(their.bid as Bid)} (lagen om totala stick, ej krav).`, en: `Partner's raise promises 3+ ${SWE_SYM[M]} and I have six → nine trumps: competing with ${prettyBid(compete)} over their ${prettyBid(their.bid as Bid)} (Law of Total Tricks, non-forcing).` }),
    }
  }
  if (!vulnerable && hcp(hand) >= 13 && legal.includes(compete)) {
    return {
      call: compete, rule: 'inklivaren tävlar i ozon (13+)',
      explanation: tx({ sv: `${hcp(hand)} hp i ozon mittemot partnerns höjning: vi har minst halva leken och den högre färgen → tävlar ${prettyBid(compete)} över deras ${prettyBid(their.bid as Bid)} (ej inbjudan, partnern passar).`, en: `${hcp(hand)} HCP not vulnerable opposite partner's raise: we have at least half the deck and the higher-ranking suit → competing with ${prettyBid(compete)} over their ${prettyBid(their.bid as Bid)} (not invitational, partner passes).` }),
    }
  }
  return { call: 'P', rule: 'inklivaren passar höjningen', explanation: tx({ sv: `Bara fem ${SWE_SYM[M]} (åtta trumf) och under 18 totalpoäng mot deras ${prettyBid(their.bid as Bid)} → pass${vulnerable ? '' : ' (under 13 hp)'}.`, en: `Only five ${SWE_SYM[M]} (eight trumps) and below 18 total points against their ${prettyBid(their.bid as Bid)} → Pass${vulnerable ? '' : ' (below 13 HCP)'}.` }) }
}

/**
 * ADVANCERN MED FJÄRDE TRUMFEN (förslag #123, ägarbeslut 2026-11-15):
 * (1♦)–1♠–(X)–2♠–(3♥)–P–(P)–?. Jag höjde partnerns 1M-inkliv till 2M, de bjöd
 * vidare under 3M och partnern passade. Inklivet lovar fem — med FYRA egna
 * trumf vet bara jag om den nionde: nio trumf = 3-läget (lagen om totala
 * stick) → 3M, alltid, oavsett zon. Tre trumf → null (pass som förut).
 */
export function advancerCompetesWithFourthTrump(hand: Hand, f: AuctionFacts): Kunskap | null {
  if (!f.opening || f.weOpened) return null
  const ours = f.ourContractBids
  if (ours.length !== 2 || ours[0].seat !== f.partner || ours[1].seat !== f.seat) return null
  const inkliv = parseContractBid(ours[0].bid)!
  const hojning = parseContractBid(ours[1].bid)!
  if (inkliv.level !== 1 || !isMajorStrain(inkliv.strain)) return null
  if (hojning.strain !== inkliv.strain || hojning.level !== 2) return null
  if (f.history.some((c) => side(c.seat) === side(f.seat) && (c.bid === 'X' || c.bid === 'XX'))) return null
  const their = f.lastContract
  if (!their || side(their.seat) === side(f.seat) || f.history.indexOf(their) < f.history.indexOf(ours[1])) return null
  if (f.lastNonPass !== their || isGameOrHigher(their.bid as Bid)) return null
  // Partnern har haft ordet efter deras bud och passat.
  if (!f.history.slice(f.history.indexOf(their) + 1).some((c) => c.seat === f.partner && c.bid === 'P')) return null
  const M = inkliv.strain
  const n = lengths(hand)[SUIT_OF_LETTER[M]]
  const compete = `3${M}` as Bid
  if (n < 4 || !legalCalls(f.history, f.seat).includes(compete)) return null
  return {
    call: compete, rule: 'advancern tävlar med fjärde trumfen (lagen om totala stick)',
    explanation: tx({ sv: `Partnerns inkliv lovar fem ${SWE_SYM[M]} och jag har ${n} → nio trumf: tävlar ${prettyBid(compete)} över deras ${prettyBid(their.bid as Bid)} (lagen om totala stick, ej inbjudan).`, en: `Partner's overcall promises five ${SWE_SYM[M]} and I have ${n} → nine trumps: competing with ${prettyBid(compete)} over their ${prettyBid(their.bid as Bid)} (Law of Total Tricks, not invitational).` }),
  }
}

/**
 * INKLIVAREN när advancern AVBÖJT utgångsförsöket (ny färg) med 3M (minimum
 * 6–7): pass. Vår sidas fyra kontraktsbud = mitt 1M, partnerns 2M, mitt försök,
 * partnerns 3M — och 3M är senaste kontraktsbud.
 */
export function overcallerAfterTryAnswer(hand: Hand, f: AuctionFacts): Kunskap | null {
  if (!theirOneSuitOpening(f)) return null
  const ours = f.ourContractBids
  if (ours.length !== 4 || ours[0].seat !== f.seat || ours[1].seat !== f.partner || ours[2].seat !== f.seat || ours[3].seat !== f.partner) return null
  if (f.history.some((c) => side(c.seat) === side(f.seat) && (c.bid === 'X' || c.bid === 'XX'))) return null
  const mine = parseContractBid(ours[0].bid)!
  if (mine.level !== 1 || !isMajorStrain(mine.strain) || f.theirStrains.has(mine.strain)) return null
  const raise = parseContractBid(ours[1].bid)!
  if (raise.strain !== mine.strain || raise.level !== 2) return null
  const tryBid = parseContractBid(ours[2].bid)!
  if (tryBid.strain === mine.strain || tryBid.strain === 'NT' || f.theirStrains.has(tryBid.strain)) return null
  const ans = parseContractBid(ours[3].bid)!
  if (ans.strain !== mine.strain || ans.level !== 3) return null
  if (f.lastContract !== ours[3]) return null
  void hand
  return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Partnern avböjde utgångsförsöket (3${SWE_SYM[mine.strain]} = minimum 6–7) → pass.`, en: `Partner declined the game try (3${SWE_SYM[mine.strain]} = minimum 6–7) → Pass.` }) }
}

/**
 * ADVANCERN SVARAR PÅ INKLIVARENS UTGÅNGSFÖRSÖK (ägarbeslut 2026-09-26): jag
 * höjde partnerns 1M-inkliv enkelt (2M, 6–9); partnern bjöd en ny färg under 3M
 * (försök, 16+ med 5-4) eller 3M (invit, 16–17). Maximum (8+ stödpoäng) → 4M;
 * minimum → 3M över försöket, pass över inviten. Förr passade advancern
 * försöket (catch-all) och 3M lästes som "lagen om totala stick".
 */
export function advancerAnswersOvercallerTry(hand: Hand, f: AuctionFacts): Kunskap | null {
  if (!theirOneSuitOpening(f)) return null
  const ours = f.ourContractBids
  if (ours.length !== 3 || ours[0].seat !== f.partner || ours[1].seat !== f.seat || ours[2].seat !== f.partner) return null
  if (f.history.some((c) => side(c.seat) === side(f.seat) && (c.bid === 'X' || c.bid === 'XX'))) return null
  const oc = parseContractBid(ours[0].bid)!
  if (oc.level !== 1 || !isMajorStrain(oc.strain) || f.theirStrains.has(oc.strain)) return null
  const raise = parseContractBid(ours[1].bid)!
  if (raise.strain !== oc.strain || raise.level !== 2) return null
  const tryBid = parseContractBid(ours[2].bid)!
  const M = oc.strain
  const invite = tryBid.strain === M && tryBid.level === 3
  const newSuit = tryBid.strain !== 'NT' && tryBid.strain !== M && !f.theirStrains.has(tryBid.strain) && bidValue(tryBid.level, tryBid.strain) < bidValue(3, M)
  if (!invite && !newSuit) return null
  if (f.lastContract !== ours[2]) return null
  // Bjöd de MELLAN min höjning och partnerns 3M är 3M ett TÄVLINGSBUD (sex kort,
  // eller ozon med 13+ — förslag #123), ingen inbjudan: jag passar även med
  // maximum. Förr lästes det som utgångsinvit och höjdes till 4M.
  const deBjodEmellan = f.theirContractBids.some((c) => f.history.indexOf(c) > f.history.indexOf(ours[1]) && f.history.indexOf(c) < f.history.indexOf(ours[2]))
  if (invite && deBjodEmellan) {
    return { call: 'P', rule: 'advancern passar tävlingsbudet', explanation: tx({ sv: `Partnerns ${prettyBid(ours[2].bid as Bid)} över deras bud är ett tävlingsbud, ingen inbjudan → pass.`, en: `Partner's ${prettyBid(ours[2].bid as Bid)} over their bid is competitive, not invitational → Pass.` }) }
  }
  const sp = pointsWithFloor(hand, SUIT_OF_LETTER[M], 'support').points
  const legal = legalCalls(f.history, f.seat)
  const game = `4${M}` as Bid
  if (sp >= 8 && legal.includes(game)) {
    return { call: game, rule: 'advancern accepterar utgångsförsöket', explanation: tx({ sv: `Maximum (8–9 stödpoäng) mittemot partnerns ${invite ? 'utgångsinvit' : 'utgångsförsök'} → ${prettyBid(game)} (utgång).`, en: `Maximum (8–9 support points) opposite partner's ${invite ? 'game invitation' : 'game try'} → ${prettyBid(game)} (game).` }) }
  }
  if (newSuit) {
    const back = `3${M}` as Bid
    if (!legal.includes(back)) return null
    return { call: back, rule: 'advancern avböjer utgångsförsöket', explanation: tx({ sv: `Minimum (6–7) mittemot partnerns utgångsförsök → ${prettyBid(back)} (avslut).`, en: `Minimum (6–7) opposite partner's game try → ${prettyBid(back)} (sign-off).` }) }
  }
  return { call: 'P', rule: 'advancern avböjer utgångsförsöket', explanation: tx({ sv: `Minimum (6–7) mittemot partnerns utgångsinvit → pass.`, en: `Minimum (6–7) opposite partner's game invitation → Pass.` }) }
}
