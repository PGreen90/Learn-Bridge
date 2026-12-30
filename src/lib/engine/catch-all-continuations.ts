// Fyra små "sista utväg"-svar som låg kvar som detektorer i auction-live.ts när
// motorbytet nått etapp 5 (docs/motorbyte-plan.md). De har alla ett SMALT,
// faktauttryckbart läge (till skillnad från den generella offBookResponse) och
// flyttas hit som vanliga kunskapsfunktioner: EN hand + auktionsläget → ett bud,
// aldrig en annan hand (kikvakten). Beslutstabellen (auction-decide.ts) läser
// dem som rader; detektorerna raderas ur auction-live.ts.
//
//   · answerTransferGameChoice — partnerns 3NT efter fullföljd transfer = välj
//     utgång (felrapport #13).
//   · maybePenaltyDouble — straffdubbling av deras höga färgkontrakt
//     (ägarbeslut 2026-07-04).
//   · placeGameAfterFourthSuit — placera utgång efter att MIN fjärde färg (krav)
//     besvarats (systemrevisorns fynd frö 20260743).
//   · answerTwoOverOneRaise — sätt utgång efter att öppnaren höjt vår 2/1-färg
//     (felrapport #27).

import type { Bid, Hand, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { allContractBids, cheapestBidIn, letterOfSuit, legalCalls, prettyBid, SWE_SYM } from './auction-rules'
import { isGameOrHigher, parseContractBid, strainRank, PARTNER, SUIT_OF_LETTER, SUIT_STRAINS, type AuctionFacts } from './auction-facts'
import { hcp, lengths } from './hand'
import { hasStopper } from './overcalls'
import { penaltyDouble } from './doubles'
import { NEXT_SEAT, side } from './play'
import { tx } from '../../i18n/tx'

// ---- Transferns utgångsval (felrapport #13) --------------------------------

/**
 * Har partnern bett öppnaren VÄLJA UTGÅNG efter en Jacoby-transfer över en
 * 1NT-öppning? Mönstret (§5, ostört): `seat` öppnade 1NT, partnern överförde
 * (relät = färgen UNDER högfärgen), `seat` fullföljde transfern, partnern bjöd
 * 3NT = "pass med 2-korts stöd, 4M med 3+" och bara pass har följt. Motståndarna
 * tysta. Returnerar transferns högfärg, annars null. (2NT-öppningens transfer-val
 * ägs redan av raden *tredje* i systems-on-2NT — den här raden gäller bara 1NT,
 * som tabellen annars saknar en fortsättning för.)
 */
function transferGameChoiceToAnswer(f: AuctionFacts): Suit | null {
  const { seat } = f
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat] || lastNonPass.bid !== '3NT') return null
  const bids = f.contractBids
  if (bids.length !== 4 || f.opponentsHaveBid) return null
  const [open, relay, complete, nt] = bids
  if (open.seat !== seat || open.bid !== '1NT') return null
  if (relay.seat !== PARTNER[seat] || (relay.bid !== '2D' && relay.bid !== '2H')) return null
  const target: Suit = relay.bid === '2D' ? 'hearts' : 'spades'
  if (complete.seat !== seat || complete.bid !== `2${letterOfSuit(target)}`) return null
  if (nt !== lastNonPass) return null
  return target
}

/** Läget för raden *transfer-utgång*: gäller den här stolen? */
export function transferGameChoiceSeat(f: AuctionFacts): boolean {
  return transferGameChoiceToAnswer(f) !== null
}

/**
 * Partnerns 3NT efter fullföljd transfer = välj utgång (felrapport #13): 4 i
 * högfärgen med 3-korts stöd, annars pass (3NT står).
 */
export function answerTransferGameChoice(hand: Hand, facts: AuctionFacts): ResolvedCall | null {
  const seat = facts.seat
  const transferMajor = transferGameChoiceToAnswer(facts)
  if (!transferMajor) return null
  const support = lengths(hand)[transferMajor]
  if (support >= 3) {
    const bid = `4${letterOfSuit(transferMajor)}` as Bid
    if (legalCalls(facts.history, seat).includes(bid)) {
      return {
        seat, bid, rule: 'till spel',
        explanation: tx({ sv: `partnerns 3NT efter transfern = välj utgång: 3+ stöd i ${SWE_SYM[letterOfSuit(transferMajor)]} → 4 ${SWE_SYM[letterOfSuit(transferMajor)]} (5-3-fiten före sang).`, en: `partner's 3NT after the transfer = choice of games: 3+ support in ${SWE_SYM[letterOfSuit(transferMajor)]} → 4 ${SWE_SYM[letterOfSuit(transferMajor)]} (the 5-3 fit ahead of notrump).` }),
      }
    }
  }
  return {
    seat, bid: 'P', rule: 'pass',
    explanation: tx({ sv: `partnerns 3NT efter transfern = välj utgång: utan 3-stöd i ${SWE_SYM[letterOfSuit(transferMajor)]} → pass (3NT står).`, en: `partner's 3NT after the transfer = choice of games: without 3-card support in ${SWE_SYM[letterOfSuit(transferMajor)]} → Pass (3NT stands).` }),
  }
}

// ---- Straffdubbling av deras höga färgkontrakt (ägarbeslut 2026-07-04) ------

/**
 * Får `seat` STRAFFDUBBLA här? Kraven — medvetet stränga, så X:et aldrig kan
 * förväxlas med en konventionell dubbling:
 *  - senaste icke-pass är motståndarnas FÄRGKONTRAKT på 3-läget eller högre,
 *  - vår sida har gjort MINST TVÅ kontraktsbud (då kan partnern omöjligt läsa
 *    X:et som upplysning/negativt/tvåfärgssvar — alla de kräver max ett),
 *  - X är lagligt. Returnerar den dubblade färgen, annars null.
 */
export function penaltyDoubleSeat(f: AuctionFacts): Suit | null {
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || side(lastNonPass.seat) === side(f.seat)) return null
  const cb = parseContractBid(lastNonPass.bid)
  if (!cb || cb.strain === 'NT' || cb.level < 3) return null
  if (f.ourContractBids.length < 2) return null
  if (!legalCalls(f.history, f.seat).includes('X')) return null
  return SUIT_OF_LETTER[cb.strain]
}

/** Straffdubblar handen deras höga färgkontrakt (2+ säkra trumfstick + 10+ hp)? */
export function maybePenaltyDouble(hand: Hand, facts: AuctionFacts): ResolvedCall | null {
  const suit = penaltyDoubleSeat(facts)
  if (!suit) return null
  const ans = penaltyDouble(hand, suit)
  if (!ans) return null
  return { seat: facts.seat, bid: 'X', rule: ans.rule, explanation: ans.explanation }
}

// ---- Straffdubbling av deras 3 sang (§7.11, felrapport #203) -----------------

/** Partnerns visade minimum ur öppningen (1 i färg 11 · 1NT 15 · 2NT 20), annars 0. */
function partnersOppningsminimum(f: AuctionFacts): number {
  const o = f.opening
  if (!o || o.seat !== f.partner) return 0
  if (o.strain === 'NT') return o.level === 1 ? 15 : o.level === 2 ? 20 : 0
  return o.level === 1 ? 11 : 0
}

/**
 * Läget för raden *straff-x-3nt*: motståndarnas 3 SANG är senaste budet (bara
 * pass efter) och X är lagligt. Returnerar färgerna de visat på vägen dit
 * (bokstäver, kan vara tom), annars null.
 */
export function penaltyDoubleOf3NTSeat(f: AuctionFacts): string[] | null {
  const last = f.lastNonPass
  if (!last || side(last.seat) === side(f.seat) || last.bid !== '3NT') return null
  if (!legalCalls(f.history, f.seat).includes('X')) return null
  return [...f.theirStrains].filter((s) => s !== 'NT')
}

const TOPP = ['A', 'K', 'Q', 'J', '10'] as const

/**
 * SÄKRA STICK utanför deras färger: toppkorten i följd från esset (E · E-K ·
 * E-K-D …). Med fyra toppkort i följd och minst sex kort räknas hela färgen
 * (E-K-D-kn sjätte går). Ingen fördelning antas i övrigt.
 */
export function sureTricksOutside(hand: Hand, deras: Suit[]): number {
  let n = 0
  for (const s of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
    if (deras.includes(s)) continue
    const ranks = hand.filter((c) => c.suit === s).map((c) => c.rank as string)
    let k = 0
    while (k < TOPP.length && ranks.includes(TOPP[k])) k++
    n += k >= 4 && ranks.length >= 6 ? ranks.length : k
  }
  return n
}

/**
 * STRAFFDUBBLING AV DERAS 3 SANG (felrapport #203, ägarbeslut 2026-12-29: "vad
 * behövs till att klara 3NT, samt har jag stopp i den långa färgen som
 * motståndet har visat"). Två vägar, egen hand + auktionen:
 *  - POÄNGEN räcker inte för dem — 20+ hp själv, eller 25+ med partnerns
 *    öppning — så de behöver sin långa färg, och den håller jag;
 *  - FEM SÄKRA STICK utanför deras färg (ägarens breddning samma dag: "jag eller
 *    partner har utspelet och jag tar 5") — med håll i deras färg kommer jag in
 *    vem som än spelar ut; utan håll när jag själv har utspelet, eller när
 *    partnern har det och spelar ut MIN BJUDNA färg, där jag har esset
 *    (ägarbeslut 2026-12-30: "Båda två är X").
 */
export function maybePenaltyDoubleOf3NT(hand: Hand, facts: AuctionFacts): ResolvedCall | null {
  const deras = penaltyDoubleOf3NTSeat(facts)
  if (!deras) return null
  const derasFarger = deras.map((s) => SUIT_OF_LETTER[s])
  const hall = deras.length > 0 && derasFarger.every((s) => hasStopper(hand, s))
  const farger = deras.map((s) => SWE_SYM[s]).join(' och ')
  const x = (sv: string, en: string): ResolvedCall =>
    ({ seat: facts.seat, bid: 'X', rule: 'straffdubbling', explanation: tx({ sv, en }) }) as ResolvedCall

  const p = hcp(hand)
  const partner = partnersOppningsminimum(facts)
  if (hall && (p >= 20 || p + partner >= 25)) {
    const styrkaSv = p >= 20 ? `jag har ${p} hp` : `jag har ${p} hp mot partnerns visade ${partner}+`
    const styrkaEn = p >= 20 ? `I hold ${p} HCP` : `I hold ${p} HCP opposite partner's shown ${partner}+`
    return x(
      `Deras 3 sang går inte hem på poäng: ${styrkaSv}, så de behöver sin långa färg – och jag har håll i ${farger} → X (straffdubbling).`,
      `Their 3NT cannot make on points: ${styrkaEn}, so they need their long suit – and I hold a stopper in ${farger} → X (penalty double).`,
    )
  }

  const stick = sureTricksOutside(hand, derasFarger)
  if (stick < 5) return null
  // Spelföraren = den på deras sida som först bjöd sang; utspelet har stolen efter.
  const forstSang = facts.theirContractBids.find((c) => parseContractBid(c.bid)?.strain === 'NT')
  const jagSpelarUt = !!forstSang && NEXT_SEAT[forstSang.seat] === facts.seat
  if (hall) {
    return x(
      `Jag har ${stick} säkra stick utanför deras färg och håll i ${farger}: jag kommer in vem som än spelar ut, och tar mina stick → X (straffdubbling).`,
      `I hold ${stick} sure tricks outside their suit and a stopper in ${farger}: I get in whoever leads, and take my tricks → X (penalty double).`,
    )
  }
  if (jagSpelarUt) {
    return x(
      `Jag har utspelet och ${stick} säkra stick att ta direkt → X (straffdubbling).`,
      `I am on lead with ${stick} sure tricks to take at once → X (penalty double).`,
    )
  }
  // Partnern har utspelet: jag har bjudit EN färg (inte deras), håller esset där,
  // och partnern har ingen egen färg att välja i stället.
  const farg = (c: ResolvedCall) => parseContractBid(c.bid)?.strain
  const mina = new Set(facts.ourContractBids.filter((c) => c.seat === facts.seat).map(farg).filter((s) => s && s !== 'NT'))
  const partnerns = new Set(facts.ourContractBids.filter((c) => c.seat !== facts.seat).map(farg).filter((s) => s && s !== 'NT'))
  const min = mina.size === 1 ? ([...mina][0] as string) : null
  if (!min || deras.includes(min) || [...partnerns].some((s) => s !== min)) return null
  if (!hand.some((c) => c.suit === SUIT_OF_LETTER[min] && c.rank === 'A')) return null
  return x(
    `Partnern spelar ut min bjudna färg ${SWE_SYM[min]}, där jag har esset, och jag har ${stick} säkra stick att ta → X (straffdubbling).`,
    `Partner leads my bid suit ${SWE_SYM[min]}, where I hold the ace, and I have ${stick} sure tricks to take → X (penalty double).`,
  )
}

// ---- Placera utgång efter MIN fjärde färg (§6.6, krav) ----------------------

/**
 * Läget för raden *fjärde-färg-placering*: har `seat` bjudit fjärde färg (krav)
 * som partnern (öppnaren) just besvarat, ostört, under utgång, med bara pass
 * efter svaret? (Handberoende domen — 18+ går vidare till slam — ligger i valet.)
 */
export function fourthSuitPlacementSeat(f: AuctionFacts): boolean {
  const { history, seat } = f
  if (f.opponentsHaveBid) return false
  const contractBids = f.contractBids
  const fourth = [...contractBids].reverse().find((c) => c.seat === seat && c.rule === 'fjärde färg krav')
  if (!fourth) return false
  const last = contractBids[contractBids.length - 1]
  if (last.seat !== PARTNER[seat]) return false
  if (contractBids.indexOf(last) <= contractBids.indexOf(fourth)) return false
  if (history.slice(history.indexOf(last) + 1).some((c) => c.bid !== 'P')) return false
  if (isGameOrHigher(last.bid as Bid)) return false
  return true
}

/**
 * Svararens fortsättning efter att MIN fjärde färg (krav, §6.6) besvarats. Fjärde
 * färg lovar utgångsvärden → passa aldrig under utgång. Höjde öppnaren min
 * högfärg → 4 i den (fit), annars 3NT. Modesta utgångshänder placeras här; 18+
 * (slamintresse) → null (slam-/beskrivningsmaskineriet, felrapport #42).
 */
export function placeGameAfterFourthSuit(hand: Hand, facts: AuctionFacts): ResolvedCall | null {
  const { history, seat } = facts
  if (!fourthSuitPlacementSeat(facts)) return null
  if (hcp(hand) >= 18) return null
  const contractBids = facts.contractBids
  const last = contractBids[contractBids.length - 1]
  const legal = legalCalls(history, seat)
  const myFirst = contractBids.find((c) => c.seat === seat)!
  const myStrain = parseContractBid(myFirst.bid)!.strain
  const lastStrain = parseContractBid(last.bid)!.strain
  // Felrapport #103: öppnarens stöd lovar tre kort — 4M bara med 5+ egna, annars 3NT.
  const mySuit = myStrain === 'H' ? 'hearts' : myStrain === 'S' ? 'spades' : null
  if (mySuit && lastStrain === myStrain && hand.filter((c) => c.suit === mySuit).length >= 5) {
    const gameBid = `4${myStrain}` as Bid
    if (legal.includes(gameBid)) return {
      seat, bid: gameBid, rule: 'fjärde färg: utgång i fit',
      explanation: tx({ sv: `Fjärde färg var krav; partnern höjde min ${SWE_SYM[myStrain]} → utgång ${gameBid}.`, en: `Fourth suit was forcing; partner raised my ${SWE_SYM[myStrain]} → game ${gameBid}.` }),
    }
  }
  if (legal.includes('3NT')) return {
    seat, bid: '3NT', rule: 'fjärde färg: placerar utgång',
    explanation: tx({ sv: `Fjärde färg var krav (utgångsvärden); partnern har beskrivit sin hand → placerar 3NT.`, en: `Fourth suit was forcing (game values); partner has described the hand → I place the contract in 3NT.` }),
  }
  return null
}

// ---- Sätt utgång efter höjt 2-över-1 (felrapport #27) ----------------------

/**
 * Har VÅR 2-över-1-svarare (utgångskrav) fått sin färg HÖJD av öppnaren, ostört,
 * så att svararen nu måste placera minst utgång? Mönster: motståndarna tysta,
 * VÅR 1-färgsöppning, partnerns svar = ny lägre färg på 2-läget (äkta 2/1),
 * öppnaren höjde den, svararens tur (bara pass efter höjningen), höjningen under
 * utgång. Returnerar den överenskomna färgen, annars null.
 */
function twoOverOneRaiseToAnswer(f: AuctionFacts): { strain: string } | null {
  const { history, seat } = f
  if (f.opponentsHaveBid) return null
  const open = f.opening
  if (!open || open.level !== 1 || open.strain === 'NT') return null
  if (side(open.seat) !== side(seat)) return null
  const opener = open.seat
  const responder = PARTNER[opener]
  if (seat !== responder) return null
  const ourBids = f.ourContractBids
  if (ourBids.length !== 3) return null
  const [openC, respC, raiseC] = ourBids
  if (openC.seat !== opener || respC.seat !== responder || raiseC.seat !== opener) return null
  const rb = parseContractBid(respC.bid)!
  if (rb.strain === 'NT' || rb.level !== 2 || rb.strain === open.strain) return null
  const openRank = SUIT_STRAINS.indexOf(open.strain as (typeof SUIT_STRAINS)[number])
  const respRank = SUIT_STRAINS.indexOf(rb.strain as (typeof SUIT_STRAINS)[number])
  if (openRank < 0 || respRank < 0 || respRank >= openRank) return null
  const raiseBid = parseContractBid(raiseC.bid)!
  if (raiseBid.strain !== rb.strain || raiseBid.level <= rb.level) return null
  const raiseIdx = history.indexOf(raiseC)
  if (history.slice(raiseIdx + 1).some((c) => parseContractBid(c.bid))) return null
  const isMajor = rb.strain === 'H' || rb.strain === 'S'
  const gameLevel = isMajor ? 4 : 5
  if (raiseBid.level >= gameLevel) return null
  return { strain: rb.strain }
}

/** Läget för raden *2/1-utgång*: gäller den här stolen? */
export function twoOverOneRaiseSeat(f: AuctionFacts): boolean {
  return twoOverOneRaiseToAnswer(f) !== null
}

/**
 * Svararen sätter utgång efter att öppnaren höjt vår 2/1-färg (felrapport #27):
 * högfärg → 4M; lågfärg → 3NT med stopp i de objudna färgerna, annars 5m.
 */
export function answerTwoOverOneRaise(hand: Hand, facts: AuctionFacts): ResolvedCall | null {
  const { history, seat } = facts
  const info = twoOverOneRaiseToAnswer(facts)
  if (!info) return null
  const legal = legalCalls(history, seat)
  const isMajor = info.strain === 'H' || info.strain === 'S'
  if (isMajor) {
    const bid = `4${info.strain}` as Bid
    if (!legal.includes(bid)) return null
    return {
      seat, bid, rule: '2/1 utgångskrav',
      explanation: tx({ sv: `Vårt 2-över-1-svar var utgångskrav och partnern höjde min ${SWE_SYM[info.strain]} → jag sätter utgång ${prettyBid(bid)} (pass förbjudet).`, en: `Our 2-over-1 response was game forcing and partner raised my ${SWE_SYM[info.strain]} → I bid game, ${prettyBid(bid)} (Pass is not allowed).` }),
    }
  }
  const open = facts.opening!
  const bidStrains = new Set<string>([open.strain, info.strain])
  const unbid = SUIT_STRAINS.filter((st) => !bidStrains.has(st))
  if (unbid.every((st) => hasStopper(hand, SUIT_OF_LETTER[st])) && legal.includes('3NT' as Bid)) {
    return {
      seat, bid: '3NT', rule: '2/1 utgångskrav',
      explanation: tx({ sv: `Vårt 2-över-1 var utgångskrav; med stopp i de objudna färgerna → 3NT (pass förbjudet).`, en: `Our 2-over-1 was game forcing; with stoppers in the unbid suits → 3NT (Pass is not allowed).` }),
    }
  }
  const bid = `5${info.strain}` as Bid
  if (!legal.includes(bid)) return null
  return {
    seat, bid, rule: '2/1 utgångskrav',
    explanation: tx({ sv: `Vårt 2-över-1 var utgångskrav och partnern höjde min ${SWE_SYM[info.strain]} → utgång ${prettyBid(bid)} (pass förbjudet).`, en: `Our 2-over-1 was game forcing and partner raised my ${SWE_SYM[info.strain]} → game ${prettyBid(bid)} (Pass is not allowed).` }),
  }
}

// ---- Kravets minimibud (grunden bakom "krav får aldrig passas") -------------

/**
 * Ett naturligt MINIMIBUD som hedrar ett krav (aldrig pass). Prioritet:
 *   1. rebjud en egen 5+ färg vi redan visat (visar verklig längd),
 *   2. stöd en färg partnern visat (3+ kort), billigast,
 *   3. en ny 4+ färg, billigast (längst, sedan lägst),
 *   4. billigaste sang,
 *   5. sista utväg: billigaste lagliga kontraktsbud (kravet får aldrig brytas).
 * Flyttad ordagrant ur off-book-lagret (auction-live.ts) till en ren funktion av
 * EN hand + fakta (motorbytet slutkärnan). Raden *krav-minimibud* gatar den med
 * `f.force !== null && !f.partnerSignedOff` — en registrerad avslutsregel kan
 * alltså aldrig tvinga fram ett bud.
 */
export function forcedMinimumBid(hand: Hand, f: AuctionFacts): ResolvedCall | null {
  const { history, seat } = f
  const len = lengths(hand)
  const legal = legalCalls(history, seat)

  // 1) Rebjud egen 5+ färg vi redan bjudit. F5/E2 (frön 20262070/20261885):
  // det KONSTGJORDA 2♣-öppningsbudet räknas aldrig som bjuden klöver, och
  // högfärger går före minorer ("finaste färg" — en äkta 6-korts spader ska
  // rebjudas hellre än att "klövern" spränger 3NT).
  const firstContract = history.find((c) => parseContractBid(c.bid))
  const strong2C = firstContract?.bid === '2C' ? firstContract : null
  const rebidOrder = [...SUIT_STRAINS].sort(
    (a, b) => Number(b === 'H' || b === 'S') - Number(a === 'H' || a === 'S'),
  )
  for (const st of rebidOrder) {
    if (len[SUIT_OF_LETTER[st]] < 5) continue
    if (!history.some((c) => c.seat === seat && c !== strong2C && parseContractBid(c.bid)?.strain === st)) continue
    const bid = cheapestBidIn(history, seat, st)
    if (bid) return {
      seat, bid, rule: 'krav – rebjuder egen färg',
      explanation: tx({ sv: `Auktionen är krav – jag får inte passa. Rebjuder min egna ${SWE_SYM[st]} (5+ kort).`, en: `The auction is forcing – I may not pass. Rebidding my own ${SWE_SYM[st]} (5+ cards).` }),
    }
  }

  // 2) Stöd partnerns visade färg (3+ kort). Är färgen partnerns 1♣/1♦-öppning
  // och har hen inte bjudit den igen lovar den bara 3 kort → stödet kräver 4+
  // (ägarbeslut 2026-10-11, stödsvepet frö 20272577).
  const ps = f.partnerLastSuit
  const bara1mOppning =
    ps !== null && (ps.strain === 'C' || ps.strain === 'D') &&
    f.opening?.seat === f.partner && f.opening.level === 1 && f.opening.strain === ps.strain &&
    history.filter((c) => c.seat === f.partner && parseContractBid(c.bid)?.strain === ps.strain).length === 1
  const stodKrav = bara1mOppning ? 4 : 3
  if (ps && len[SUIT_OF_LETTER[ps.strain]] >= stodKrav) {
    const bid = cheapestBidIn(history, seat, ps.strain)
    if (bid) return {
      seat, bid, rule: 'krav – stödjer partnern',
      explanation: tx({ sv: `Auktionen är krav – jag får inte passa. Stöder partnerns ${SWE_SYM[ps.strain]} (${stodKrav}+ kort).`, en: `The auction is forcing – I may not pass. Supporting partner's ${SWE_SYM[ps.strain]} (${stodKrav}+ cards).` }),
    }
  }

  // 3) En ny 4+ färg (längst först, sedan billigast).
  const newSuits = SUIT_STRAINS
    .filter((st) =>
      len[SUIT_OF_LETTER[st]] >= 4 &&
      !f.theirStrains.has(st) &&
      !history.some((c) => c.seat === seat && parseContractBid(c.bid)?.strain === st))
    .sort((a, b) => len[SUIT_OF_LETTER[b]] - len[SUIT_OF_LETTER[a]] || strainRank(a) - strainRank(b))
  for (const st of newSuits) {
    const bid = cheapestBidIn(history, seat, st)
    if (bid) return {
      seat, bid, rule: 'krav – ny färg',
      explanation: tx({ sv: `Auktionen är krav – jag får inte passa. Visar en ny färg (${SWE_SYM[st]}, 4+ kort).`, en: `The auction is forcing – I may not pass. Showing a new suit (${SWE_SYM[st]}, 4+ cards).` }),
    }
  }

  // 4) Billigaste sang.
  const nt = (['1NT', '2NT', '3NT'] as Bid[]).find((b) => legal.includes(b))
  if (nt) return {
    seat, bid: nt, rule: 'krav – sang',
    explanation: tx({ sv: `Auktionen är krav – jag får inte passa. Billigaste sang.`, en: `The auction is forcing – I may not pass. Cheapest notrump.` }),
  }

  // 5) Sista utväg: billigaste lagliga kontraktsbud.
  const anyBid = allContractBids().find((b) => legal.includes(b))
  if (anyBid) return {
    seat, bid: anyBid, rule: 'krav – billigaste bud',
    explanation: tx({ sv: `Auktionen är krav – jag får inte passa; billigaste möjliga bud.`, en: `The auction is forcing – I may not pass; cheapest possible bid.` }),
  }
  return null
}
