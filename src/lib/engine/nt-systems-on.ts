// SYSTEMS ON EFTER VÅRT 1NT I KONKURRENS (ägarens spec 2026-09-18, felrapport
// #77 — docs/1nt-systems-on-plan.md; systemboken §7.5). EN struktur mot ALLA
// inkliv i direkt sits (naturliga som konstgjorda):
//   • deras X        → systems on helt; XX = värden 8+ (jämn hand)
//   • deras 2♣       → X = Stayman (stulet bud), i övrigt systems on
//   • deras 2♦       → X = överföring till hjärter (stulet bud); Stayman tappad
//   • deras 2♥/2♠    → LEBENSOHL (ägarbeslut 2026-12-16, felrapport #152):
//                      2NT = relä till 3♣ (svag hand med lång färg, inbjudan
//                      eller "långsamt visar stopp"); direkt färg på 3-läget =
//                      utgångskrav; direkt 3NT/överbud = UTAN stopp; X =
//                      upplysning 8+ (öppnaren får straffpassa); 2♠ över 2♥ =
//                      slutbud. Se `lebensohlPlan`.
//   • jämn hand      → över 2♣/2♦: 2NT (8–9) / 3NT (10+) med stopp, annars pass
//                      först och straff-X i andra ronden
// Öppnaren svarar stulet bud som ostört, bjuder alltid 3♣ på Lebensohl-2NT, och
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

  // --- Deras 2♥/2♠: Lebensohl (ägarbeslut 2026-12-16, felrapport #152). ------
  if (theirSuit === 'hearts' || theirSuit === 'spades') return lebensohlPlan(hand, theirSuit).första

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
// LEBENSOHL över deras 2♥/2♠ (ägarbeslut 2026-12-16, felrapport #152; §7.5)
// ---------------------------------------------------------------------------

const HONNÖRER = ['A', 'K', 'Q', 'J', 'T']
const LÅGFÄRGER: Suit[] = ['diamonds', 'clubs']

/**
 * Svararens plan över deras 2♥/2♠: första budet och — när det är reläet 2NT —
 * budet efter öppnarens 3♣ (`sedan`; 'P' = passar 3♣).
 *   0–7  lång färg: 2♠ över 2♥ direkt; annars 2NT → 3♣ → pass / lägre färg
 *   8–9  fem spader över 2♥: 2NT → 3♣ → 3♠ (inbjudan); annars X (upplysning)
 *   10+  femkorts högfärg / sexkorts lågfärg (fem i ojämn hand): direkt på 3-läget (utgångskrav);
 *        fyra i den andra högfärgen: överbudet (Stayman); annars 3NT —
 *        direkt UTAN stopp, via 2NT MED stopp ("långsamt visar")
 */
export function lebensohlPlan(hand: Hand, their: Suit): { första: ResponseResult; sedan: ResponseResult | null } {
  const p = hcp(hand)
  const len = lengths(hand)
  const annan: Suit = their === 'hearts' ? 'spades' : 'hearts'
  const stopp = hasStopper(hand, their)
  const T = letterOfSuit(their)
  const deras = `2${sym(their)}`
  const relä = (varför: Flersprak): ResponseResult => ({ call: '2NT', rule: 'Lebensohl 2NT', explanation: tx({ sv: `${varför.sv} → 2NT (Lebensohl: ber partnern bjuda 3♣).`, en: `${varför.en} → 2NT (Lebensohl: asks partner to bid 3♣).` }) })
  const pass = (varför: Flersprak): ResponseResult => ({ call: 'P', rule: 'pass', explanation: tx({ sv: `${varför.sv} → pass.`, en: `${varför.en} → Pass.` }) })

  if (p >= 10) {
    if (len[annan] >= 5) {
      const call = `3${letterOfSuit(annan)}`
      return { första: { call, rule: 'stört 1NT: utgångskrav i färg', explanation: tx({ sv: `${p} hp och ${len[annan]} ${sym(annan)} över deras ${deras} → ${prettyBid(call as Bid)} direkt (utgångskrav, 5+ kort).`, en: `${p} HCP and ${len[annan]} ${sym(annan)} over their ${deras} → ${prettyBid(call as Bid)} directly (game forcing, 5+ cards).` }) }, sedan: null }
    }
    // Sexkorts lågfärg, eller fem kort i en ojämn hand (singel/renons): visa färgen.
    const låg = [...LÅGFÄRGER].sort((a, b) => len[b] - len[a])[0]
    const ojämn = Math.min(len.spades, len.hearts, len.diamonds, len.clubs) <= 1
    if ((len[låg] >= 6 || (len[låg] === 5 && ojämn)) && len[annan] < 4) {
      const call = `3${letterOfSuit(låg)}`
      return { första: { call, rule: 'stört 1NT: utgångskrav i färg', explanation: tx({ sv: `${p} hp och ${len[låg]} ${sym(låg)} över deras ${deras} → ${prettyBid(call as Bid)} direkt (utgångskrav).`, en: `${p} HCP and ${len[låg]} ${sym(låg)} over their ${deras} → ${prettyBid(call as Bid)} directly (game forcing).` }) }, sedan: null }
    }
    if (len[annan] === 4) {
      const cue = `3${T}`
      if (!stopp) return { första: { call: cue, rule: 'Lebensohl: Stayman utan stopp', explanation: tx({ sv: `${p} hp, fyra ${sym(annan)} och inget stopp i ${sym(their)} → ${prettyBid(cue as Bid)} direkt (överbud = Stayman utan stopp, utgångskrav).`, en: `${p} HCP, four ${sym(annan)} and no ${sym(their)} stopper → ${prettyBid(cue as Bid)} directly (cue bid = Stayman without a stopper, game forcing).` }) }, sedan: null }
      return {
        första: relä({ sv: `${p} hp, fyra ${sym(annan)} och stopp i ${sym(their)} — långsamt visar stopp`, en: `${p} HCP, four ${sym(annan)} and a ${sym(their)} stopper — slow shows the stopper` }),
        sedan: { call: cue, rule: 'Lebensohl: Stayman med stopp', explanation: tx({ sv: `Överbudet via 2NT = Stayman MED stopp: fyra ${sym(annan)} och utgångskrav → ${prettyBid(cue as Bid)}.`, en: `The cue bid via 2NT = Stayman WITH a stopper: four ${sym(annan)} and game forcing → ${prettyBid(cue as Bid)}.` }) },
      }
    }
    if (!stopp) return { första: { call: '3NT', rule: 'Lebensohl: 3NT utan stopp', explanation: tx({ sv: `${p} hp, ingen fyrkorts ${sym(annan)} och inget stopp i ${sym(their)} → 3NT direkt (förnekar stopp; partnern flyr utan eget stopp).`, en: `${p} HCP, no four-card ${sym(annan)} and no ${sym(their)} stopper → 3NT directly (denies a stopper; partner runs without one).` }) }, sedan: null }
    return {
      första: relä({ sv: `${p} hp med stopp i ${sym(their)} — långsamt visar stopp`, en: `${p} HCP with a ${sym(their)} stopper — slow shows the stopper` }),
      sedan: { call: '3NT', rule: 'Lebensohl: 3NT med stopp', explanation: tx({ sv: `3NT via 2NT = utgång MED stopp i ${sym(their)} → 3NT.`, en: `3NT via 2NT = game WITH a ${sym(their)} stopper → 3NT.` }) },
    }
  }

  // Lång färg att spela i (svag hand; 8–9 med sexkorts lågfärg utan högfärg hör hit).
  const lång = (['hearts', 'diamonds', 'clubs'] as Suit[]).filter((s) => s !== their && (len[s] >= 6 || (len[s] === 5 && p >= 5 && p <= 7))).sort((a, b) => len[b] - len[a])[0]
  const slutbudViaRelä = (s: Suit): { första: ResponseResult; sedan: ResponseResult } => ({
    första: relä({ sv: `${p} hp och ${len[s]} ${sym(s)} — vill spela 3${sym(s)}`, en: `${p} HCP and ${len[s]} ${sym(s)} — wants to play 3${sym(s)}` }),
    sedan: s === 'clubs'
      ? { call: 'P', rule: 'stört 1NT: slutbud', explanation: tx({ sv: `3♣ är mitt kontrakt (${len.clubs} ♣) → pass.`, en: `3♣ is my contract (${len.clubs} ♣) → Pass.` }) }
      : { call: `3${letterOfSuit(s)}`, rule: 'stört 1NT: slutbud', explanation: tx({ sv: `${len[s]} ${sym(s)} via 2NT → 3${sym(s)} (slutbud; partnern passar).`, en: `${len[s]} ${sym(s)} via 2NT → 3${sym(s)} (sign-off; partner passes).` }) },
  })

  if (p >= 8) {
    if (their === 'hearts' && len.spades >= 5) {
      return {
        första: relä({ sv: `${p} hp och ${len.spades} ♠ — inbjudan`, en: `${p} HCP and ${len.spades} ♠ — invitation` }),
        sedan: { call: '3S', rule: 'stört 1NT: inbjudan via 2NT', explanation: tx({ sv: `${len.spades} ♠ och 8–9 hp via 2NT → 3♠ (inbjudan; färgen låg över deras).`, en: `${len.spades} ♠ and 8–9 HCP via 2NT → 3♠ (invitational; the suit ranked above theirs).` }) },
      }
    }
    if (lång && len[lång] >= 6 && lång !== 'hearts' && len[annan] < 4) return slutbudViaRelä(lång)
    if (len[their] >= 4) return { första: pass({ sv: `${p} hp men ${len[their]} kort i deras ${sym(their)} — ingen upplysningsdubbling, jag försvarar`, en: `${p} HCP but ${len[their]} cards in their ${sym(their)} — no takeout double, I defend` }), sedan: null }
    return { första: { call: 'X', rule: 'Lebensohl: upplysningsdubbling', explanation: tx({ sv: `${p} hp utan lång färg över deras ${deras} → X (upplysning, 8+; partnern bjuder sin bästa färg eller straffpassar).`, en: `${p} HCP without a long suit over their ${deras} → X (takeout, 8+; partner bids the best suit or passes for penalty).` }) }, sedan: null }
  }

  if (their === 'hearts' && len.spades >= 5) {
    return { första: { call: '2S', rule: 'stört 1NT: slutbud', explanation: tx({ sv: `Svag hand med ${len.spades} ♠ över deras 2♥ → 2♠ (slutbud).`, en: `Weak hand with ${len.spades} ♠ over their 2♥ → 2♠ (sign-off).` }) }, sedan: null }
  }
  if (lång) return slutbudViaRelä(lång)
  return { första: pass({ sv: 'svag hand utan lång färg', en: 'weak hand without a long suit' }), sedan: null }
}

/** Sant när svararens bud över deras 2♥/2♠ hör till Lebensohl (allt utom Texas på 4-läget). */
const lebensohlLäge = (l: Lage): Suit | null =>
  (l.inter.bid === '2H' || l.inter.bid === '2S') && !/^4/.test(l.resp.bid) ? SUIT_OF_LETTER[l.inter.bid[1]] : null

const längstaLågfärg = (len: Record<Suit, number>): Suit => (len.diamonds > len.clubs ? 'diamonds' : 'clubs')

/** Öppnarens svar på svararens Lebensohl-bud (fjärde hand passade). */
function lebensohlOpenerSecond(hand: Hand, f: AuctionFacts, l: Lage, their: Suit): ResolvedCall | null {
  const { seat, history } = f
  const legal = legalCalls(history, seat)
  const p = hcp(hand)
  const len = lengths(hand)
  const annan: Suit = their === 'hearts' ? 'spades' : 'hearts'
  const stopp = hasStopper(hand, their)
  const T = letterOfSuit(their)
  const ok = (bid: string, rule: string, text: Flersprak): ResolvedCall | null =>
    bid === 'P' || legal.includes(bid as Bid) ? { seat, bid: bid as Bid, rule, explanation: tx(text) } : null
  const b = l.resp.bid

  if (b === '2NT') return ok('3C', 'Lebensohl: relä 3♣', { sv: 'Partnerns 2NT är Lebensohl → 3♣ (alltid; partnern passar, visar sin färg eller går vidare).', en: "Partner's 2NT is Lebensohl → 3♣ (always; partner passes, shows a suit or moves on)." })
  if (b === '2S' && their === 'hearts') return ok('P', 'pass', { sv: 'Partnerns 2♠ över deras 2♥ är slutbud → pass.', en: "Partner's 2♠ over their 2♥ is a sign-off → Pass." })

  if (b === 'X') {
    const honnörer = hand.filter((c) => c.suit === their && HONNÖRER.includes(c.rank)).length
    if (len[their] >= 4 || (len[their] === 3 && honnörer >= 2)) {
      return ok('P', 'stört 1NT: straffpass', { sv: `Partnerns X är upplysning (8+), men med ${len[their]} kort${len[their] === 3 ? ' och två honnörer' : ''} i deras ${sym(their)} passar jag för straff.`, en: `Partner's X is for takeout (8+), but with ${len[their]} cards${len[their] === 3 ? ' and two honors' : ''} in their ${sym(their)} I pass for penalty.` })
    }
    if (len[annan] >= 4) {
      const bid = annan === 'spades' ? '2S' : '3H'
      return ok(bid, 'stört 1NT: svar på upplysningsdubblingen', { sv: `Partnerns X är upplysning: fyra ${sym(annan)} → ${prettyBid(bid as Bid)} (billigast; partnern placerar).`, en: `Partner's X is for takeout: four ${sym(annan)} → ${prettyBid(bid as Bid)} (cheapest; partner places the contract).` })
    }
    if (stopp) {
      const bid = p >= 17 ? '3NT' : '2NT'
      return ok(bid, 'stört 1NT: svar på upplysningsdubblingen', { sv: `Partnerns X är upplysning: ingen fyrkorts ${sym(annan)} men stopp i ${sym(their)} → ${bid} (${p >= 17 ? 'maximum' : 'minimum'}).`, en: `Partner's X is for takeout: no four-card ${sym(annan)} but a ${sym(their)} stopper → ${bid} (${p >= 17 ? 'maximum' : 'minimum'}).` })
    }
    const m = längstaLågfärg(len)
    return ok(`3${letterOfSuit(m)}`, 'stört 1NT: svar på upplysningsdubblingen', { sv: `Partnerns X är upplysning: ingen fyrkorts ${sym(annan)} och inget stopp → 3${sym(m)} (längsta lågfärgen).`, en: `Partner's X is for takeout: no four-card ${sym(annan)} and no stopper → 3${sym(m)} (longest minor).` })
  }

  // Överbudet direkt = Stayman UTAN stopp.
  if (b === `3${T}`) {
    if (len[annan] >= 4) {
      const bid = annan === 'spades' ? '3S' : '4H'
      return ok(bid, 'stört 1NT: svar på Stayman-överbudet', { sv: `Partnerns överbud frågar efter fyra ${sym(annan)}: jag har dem → ${prettyBid(bid as Bid)}.`, en: `Partner's cue bid asks for four ${sym(annan)}: I have them → ${prettyBid(bid as Bid)}.` })
    }
    if (stopp) return ok('3NT', 'stört 1NT: svar på Stayman-överbudet', { sv: `Ingen fyrkorts ${sym(annan)}, men stopp i ${sym(their)} (partnern förnekade stopp) → 3NT.`, en: `No four-card ${sym(annan)}, but a ${sym(their)} stopper (partner denied one) → 3NT.` })
    const m = längstaLågfärg(len)
    return ok(`4${letterOfSuit(m)}`, 'stört 1NT: svar på Stayman-överbudet', { sv: `Ingen fyrkorts ${sym(annan)} och ingen av oss har stopp i ${sym(their)} → 4${sym(m)} (längsta lågfärgen).`, en: `No four-card ${sym(annan)} and neither of us stops ${sym(their)} → 4${sym(m)} (longest minor).` })
  }

  // Direkt 3NT förnekar stopp.
  if (b === '3NT') {
    if (stopp) return ok('P', 'pass', { sv: `Partnerns direkta 3NT förnekar stopp i ${sym(their)}, men jag har stoppet → pass.`, en: `Partner's direct 3NT denies a ${sym(their)} stopper, but I have one → Pass.` })
    const m = längstaLågfärg(len)
    if (len[m] >= 4) return ok(`4${letterOfSuit(m)}`, 'stört 1NT: flyr 3NT utan stopp', { sv: `Ingen av oss har stopp i ${sym(their)} → 4${sym(m)} (längsta lågfärgen).`, en: `Neither of us stops ${sym(their)} → 4${sym(m)} (longest minor).` })
    return ok('P', 'pass', { sv: 'Inget stopp, men heller ingen färg att fly till → pass.', en: 'No stopper, but no suit to run to either → Pass.' })
  }

  // Direkt färg på 3-läget = utgångskrav, 5+ kort.
  const cb = parseContractBid(b as Bid)
  if (cb && cb.level === 3 && cb.strain !== 'NT') {
    const färg = SUIT_OF_LETTER[cb.strain]
    const hög = färg === 'hearts' || färg === 'spades'
    if (hög && len[färg] >= 3) return ok(`4${cb.strain}`, 'stört 1NT: höjer kravfärgen', { sv: `Partnerns ${prettyBid(b as Bid)} är utgångskrav med 5+ kort: tre stöd → 4${sym(färg)}.`, en: `Partner's ${prettyBid(b as Bid)} is game forcing with 5+ cards: three-card support → 4${sym(färg)}.` })
    if (!hög && !stopp && len[färg] >= 3) return ok(`4${cb.strain}`, 'stört 1NT: höjer kravfärgen', { sv: `Partnerns ${prettyBid(b as Bid)} är utgångskrav: inget stopp i ${sym(their)} men stöd → 4${sym(färg)}.`, en: `Partner's ${prettyBid(b as Bid)} is game forcing: no ${sym(their)} stopper but support → 4${sym(färg)}.` })
    return ok('3NT', 'stört 1NT: 3NT på kravfärgen', { sv: `Partnerns ${prettyBid(b as Bid)} är utgångskrav: ${hög ? 'bara två stöd' : `stopp i ${sym(their)}`} → 3NT.`, en: `Partner's ${prettyBid(b as Bid)} is game forcing: ${hög ? 'only two-card support' : `a ${sym(their)} stopper`} → 3NT.` })
  }
  return null
}

/** Öppnarens tredje tur efter reläet: 2NT – 3♣ – svararens fortsättning. */
function lebensohlOpenerThird(hand: Hand, f: AuctionFacts, their: Suit, partners: string): ResolvedCall | null {
  const { seat, history } = f
  const legal = legalCalls(history, seat)
  const p = hcp(hand)
  const len = lengths(hand)
  const annan: Suit = their === 'hearts' ? 'spades' : 'hearts'
  const stopp = hasStopper(hand, their)
  const ok = (bid: string, rule: string, text: Flersprak): ResolvedCall | null =>
    bid === 'P' || legal.includes(bid as Bid) ? { seat, bid: bid as Bid, rule, explanation: tx(text) } : null
  if (partners === `3${letterOfSuit(their)}`) {
    if (len[annan] >= 4) {
      const bid = annan === 'spades' ? '3S' : '4H'
      return ok(bid, 'stört 1NT: svar på Stayman-överbudet', { sv: `Partnerns överbud via 2NT = Stayman med stopp: fyra ${sym(annan)} → ${prettyBid(bid as Bid)}.`, en: `Partner's cue bid via 2NT = Stayman with a stopper: four ${sym(annan)} → ${prettyBid(bid as Bid)}.` })
    }
    return ok('3NT', 'stört 1NT: svar på Stayman-överbudet', { sv: `Ingen fyrkorts ${sym(annan)}; partnern har stoppet → 3NT.`, en: `No four-card ${sym(annan)}; partner has the stopper → 3NT.` })
  }
  if (partners === '3NT') return ok('P', 'pass', { sv: `Partnerns 3NT via 2NT lovar stopp i ${sym(their)} → pass.`, en: `Partner's 3NT via 2NT promises a ${sym(their)} stopper → Pass.` })
  if (partners === '3S' && their === 'hearts') {
    if (p >= 17 && len.spades >= 3) return ok('4S', 'accepterar inbjudan', { sv: 'Partnerns 3♠ via 2NT är inbjudan: maximum med stöd → 4♠.', en: "Partner's 3♠ via 2NT is invitational: maximum with support → 4♠." })
    if (p === 16 && len.spades >= 4) return ok('4S', 'accepterar inbjudan', { sv: 'Partnerns 3♠ via 2NT är inbjudan: 16 hp med fyra stöd → 4♠.', en: "Partner's 3♠ via 2NT is invitational: 16 HCP with four-card support → 4♠." })
    if (p >= 17 && stopp) return ok('3NT', 'accepterar inbjudan', { sv: 'Partnerns 3♠ via 2NT är inbjudan: maximum, bara två spader men stopp i ♥ → 3NT.', en: "Partner's 3♠ via 2NT is invitational: maximum, only two spades but a ♥ stopper → 3NT." })
    return ok('P', 'rebid: pass', { sv: 'Partnerns 3♠ via 2NT är inbjudan: inget extra → pass.', en: "Partner's 3♠ via 2NT is invitational: nothing extra → Pass." })
  }
  return ok('P', 'pass', { sv: `Partnerns ${prettyBid(partners as Bid)} via 2NT är slutbud → pass (även med maximum).`, en: `Partner's ${prettyBid(partners as Bid)} via 2NT is a sign-off → Pass (even with a maximum).` })
}

/** Svararens andra tur i Lebensohl: efter reläet, efter dubblingen, efter kravbuden. */
function lebensohlResponderSecond(hand: Hand, f: AuctionFacts, l: Lage, their: Suit, rebid: string): ResolvedCall | null {
  const { seat, history } = f
  const legal = legalCalls(history, seat)
  const p = hcp(hand)
  const len = lengths(hand)
  const annan: Suit = their === 'hearts' ? 'spades' : 'hearts'
  const L = letterOfSuit(annan)
  const ok = (bid: string, rule: string, text: Flersprak): ResolvedCall | null =>
    bid === 'P' || legal.includes(bid as Bid) ? { seat, bid: bid as Bid, rule, explanation: tx(text) } : null
  const b = l.resp.bid

  if (b === '2NT') {
    if (rebid !== '3C') return null
    const plan = lebensohlPlan(hand, their)
    const sedan = plan.första.call === '2NT' ? plan.sedan : null
    if (!sedan) return null
    return sedan.call === 'P' || legal.includes(sedan.call as Bid) ? asCall(seat, sedan) : null
  }
  if (b === 'X') {
    if (rebid === `2${L}` || rebid === `3${L}`) {
      if (len[annan] >= 4) {
        if (p >= 10) return ok(`4${L}`, 'placerar efter upplysningsdubblingen', { sv: `Fit i ${sym(annan)} och 10+ hp mot 15–17 → 4${sym(annan)}.`, en: `${sym(annan)} fit and 10+ HCP opposite 15–17 → 4${sym(annan)}.` })
        if (p >= 9 && rebid === `2${L}`) return ok(`3${L}`, 'inbjudan', { sv: `Fit i ${sym(annan)} och 9 hp → 3${sym(annan)} (inbjudan; partnern höjer med maximum).`, en: `${sym(annan)} fit and 9 HCP → 3${sym(annan)} (invitational; partner raises with a maximum).` })
        if (p >= 9 && rebid === `3${L}`) return ok(`4${L}`, 'placerar efter upplysningsdubblingen', { sv: `Fit i ${sym(annan)} och 9 hp → 4${sym(annan)}.`, en: `${sym(annan)} fit and 9 HCP → 4${sym(annan)}.` })
      }
      return ok('P', 'svararens pass', { sv: `Partnern visade fyra ${sym(annan)} → pass.`, en: `Partner showed four ${sym(annan)} → Pass.` })
    }
    if (rebid === '2NT' && p >= 10) return ok('3NT', 'placerar efter upplysningsdubblingen', { sv: 'Partnern visade minimum med stopp; 10+ hp → 3NT.', en: 'Partner showed a minimum with a stopper; 10+ HCP → 3NT.' })
    return ok('P', 'svararens pass', { sv: 'Partnern har placerat kontraktet → pass.', en: 'Partner has placed the contract → Pass.' })
  }
  // Direkt Stayman-överbud: partnern visade fyra spader på 3-läget → utgång.
  if (b === `3${letterOfSuit(their)}` && rebid === '3S' && their === 'hearts') return ok('4S', 'till spel', { sv: 'Partnern har fyra ♠ → 4♠.', en: 'Partner has four ♠ → 4♠.' })
  return ok('P', 'svararens pass', { sv: 'Partnern har placerat kontraktet → pass.', en: 'Partner has placed the contract → Pass.' })
}

/** Svararens tredje tur: 2NT – 3♣ – överbudet (Stayman med stopp) – 3♠ → 4♠. */
function lebensohlResponderThird(f: AuctionFacts, l: Lage): ResolvedCall | null {
  const their = lebensohlLäge(l)
  if (!their || l.resp.bid !== '2NT' || l.after.length !== 7 || ![0, 2, 4, 6].every((k) => l.after[k].bid === 'P')) return null
  if (l.after[1].bid !== '3C' || l.after[3].bid !== `3${letterOfSuit(their)}`) return null
  return l.after[5].bid === '3S' && their === 'hearts'
    ? { seat: f.seat, bid: '4S', rule: 'till spel', explanation: tx({ sv: 'Partnern har fyra ♠ → 4♠.', en: 'Partner has four ♠ → 4♠.' }) }
    : { seat: f.seat, bid: 'P', rule: 'svararens pass', explanation: tx({ sv: 'Partnern har placerat kontraktet → pass.', en: 'Partner has placed the contract → Pass.' }) }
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
    return null // upplysningsdubblingen över 2♥/2♠ — eget svar
  }
  if (lebensohlLäge(l)) return null // Lebensohl över 2♥/2♠ — egna svar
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

  // Lebensohl över deras 2♥/2♠ (ägarbeslut 2026-12-16).
  const leb = lebensohlLäge(l)
  if (leb) return lebensohlOpenerSecond(hand, f, l, leb)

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

  // Lebensohl över deras 2♥/2♠ (ägarbeslut 2026-12-16).
  const leb = lebensohlLäge(l)
  if (leb) return lebensohlResponderSecond(hand, f, l, leb, rebid.bid)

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
  // Lebensohl: 2NT – 3♣ – partnerns fortsättning.
  const leb = lebensohlLäge(l)
  if (leb && l.resp.bid === '2NT' && mitt.bid === '3C') return lebensohlOpenerThird(hand, f, leb, partners.bid)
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
  if (seat === PARTNER[l.opener]) return responderSecondTurn(hand, f, l) ?? lebensohlResponderThird(f, l)
  return null
}
