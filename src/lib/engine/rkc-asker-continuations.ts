// RKC-FRÅGARENS PLACERING — seat-agnostiskt (live-prov etapp 6, 2026-09-12).
//
// Slammodulen (`slam-auction.ts`) modellerar KAPTENEN som svararen: hela
// `slamTurn`-maskineriet antar att den som frågar 4NT RKC är öppnarens partner.
// När ÖPPNAREN själv driver slammen — den starka 2♣-öppnaren som visat sin färg
// och fått en höjning (Bricka 14: 2♣–2♦–2♠–4♠–4NT–5♦) — matchar ingen slamrad,
// och läget föll till catch-all PASS. 5♥ lästes då naturligt ("utgång i
// hjärter"), fast det är trumfdam-frågan.
//
// Här ligger frågarens placering som en funktion av EN hand + auktionen (ingen
// annan hand läses — samma ärliga mönster som `answerRKC` i
// `slam-answer-continuations.ts`), och den gäller OAVSETT vilken stol som
// frågade. Tre bitar:
//
//   1. FRÅGAREN placerar efter nyckelkortssvaret (5♣/5♦): saknas exakt ett
//      nyckelkort men trumfdamen är INTE säkrad (inte hållen, inte bevisad
//      10-korts fit, inte visad via 5♠-svaret) → bjud damfrågan (billigaste
//      icke-trumf över svaret). Är damen säkrad → 6-trumf; saknas två+
//      nyckelkort → 5-trumf/pass.
//   2. SVARAREN besvarar damfrågan (`respondToQueenAsk`, §6.1): dam nekas med
//      5-trumf, annars visas billigaste sidokung / 5NT.
//   3. FRÅGAREN placerar efter damsvaret: dam nekad → utgång står (pass/5-trumf);
//      dam visad → lillslam 6-trumf.
//
//   4. KUNGFRÅGAN (ägarbeslut 2026-11-03, hit 2026-11-22 efter felrapport
//      #129): alla fem nyckelkort ENTYDIGT → alltid 5NT, även på den här vägen.
//      Svaret ges av `answerKingAsk` (raden *slam-forts*); frågaren bjuder
//      storslam med tre av fyra kungar i paret, annars lillslam.
//
// Damfrågan avgör bara utgång-mot-lillslam. Den tvetydiga 1-eller-4/0-eller-3-
// räkningen backas upp av svararens rättelse över stoppbudet (`rkcCorrection`),
// som redan är seat-agnostisk.

import type { Hand, Suit } from '../../types/bridge'
import { auctionFacts, parseContractBid, PARTNER, SUIT_OF_LETTER, type AuctionFacts } from './auction-facts'
import { bidValue, letterOfSuit, SWE_SYM } from './auction-rules'
import { lengths } from './hand'
import { side } from './play'
import { keycards, queenAskBid, respondToQueenAsk, slamValEfterSvar } from './slam'
import { partnerShownTrumpLength, slamAskTrump, slamAskTrumpAtAnswer } from './slam-answer-continuations'
import type { Kunskap } from './overcall-continuations'
import { tx, type Flersprak } from '../../i18n/tx'

/** Budets rang (1♣=… ; pass/X/XX = -1) för lagligt-jämförelser. */
function rank(bid: string): number {
  const cb = parseContractBid(bid)
  return cb ? bidValue(cb.level, cb.strain) : -1
}

const isKeycardAnswer = (bid: string) => bid === '5C' || bid === '5D' || bid === '5H' || bid === '5S'
const heldQueen = (hand: Hand, trump: Suit) => hand.some((c) => c.suit === trump && c.rank === 'Q')

/**
 * Trumfen för MIN essfråga: vår sidas SENASTE naturliga färg FÖRE frågan
 * (`myAskIdx`) — samma regel som `slamAskTrump`s fallback, men förankrad i MITT
 * 4NT. Medvetet läser den bara auktionen FÖRE frågan och trustar INTE det
 * globala `f.agreedTrump`: efter frågan kan konstgjorda bud förorena den (den
 * starka 2♣-öppningen + partnerns 6♣-kungvisning "enas" felaktigt om klöver).
 * Jacoby-fiten (naturlig trumf utan färgbud) är den enda undantagsvägen.
 */
function askerTrump(f: AuctionFacts, myAskIdx: number): Suit | null {
  // Ägarbeslut 2026-10-02: frågare och svarare läser SAMMA färg — den partnern
  // räknar i när hen svarar (`slamAskTrump` sedd från partnerns stol vid frågan).
  const partnerns = slamAskTrump(auctionFacts(f.history.slice(0, myAskIdx + 1), PARTNER[f.seat]))
  if (partnerns) return partnerns
  for (let i = myAskIdx - 1; i >= 0; i--) {
    const c = f.history[i]
    if (side(c.seat) !== side(f.seat)) continue
    const cb = parseContractBid(c.bid)
    if (!cb) continue
    if (cb.strain === 'NT') continue // sang på vägen är inte trumf — fortsätt bakåt
    if (f.theirStrains.has(cb.strain)) continue
    return SUIT_OF_LETTER[cb.strain]
  }
  return f.jacobyTrump ?? null
}

/** Damfrågan — delad med kaptensvägen (`queenAskBid` i slam.ts). */
const queenAskCall = queenAskBid

/** Partnerns nyckelkort ur svaret + egen räkning (konservativt: det låga
 *  alternativet när svaret är tvetydigt — svararens rättelse backar upp). */
function derivePartner(answerBid: string, own: number): { assumed: number; certain: boolean } {
  const options = answerBid === '5C' ? [1, 4] : answerBid === '5D' ? [0, 3] : [2, 5]
  const possible = options.filter((o) => own + o <= 5)
  if (possible.length === 1) return { assumed: possible[0], certain: true }
  return { assumed: Math.min(...possible), certain: false }
}

/** Är trumfdamen SÄKRAD? Hålls den, visad via 5♠-svaret, eller bevisad 10-fit. */
function queenSecured(hand: Hand, trump: Suit, f: AuctionFacts, answerBid: string): boolean {
  if (heldQueen(hand, trump)) return true
  if (answerBid === '5S') return true
  return lengths(hand)[trump] + partnerShownTrumpLength(f, trump) >= 10
}

/** FRÅGAREN placerar efter nyckelkortssvaret (fas 1). */
function placeAfterKeycards(hand: Hand, trump: Suit, f: AuctionFacts, answerBid: string): Kunskap {
  const L = letterOfSuit(trump)
  const SYM = SWE_SYM[L]
  const signoff = `5${L}`
  const own = keycards(hand, trump)
  const { assumed, certain } = derivePartner(answerBid, own)
  const total = own + assumed

  if (total <= 3) {
    // Två+ nyckelkort saknas → stanna i utgång.
    if (answerBid === signoff) return { call: 'P', rule: 'RKC: stopp', explanation: tx({ sv: `för få nyckelkort → passar; ${signoff[0]}${SYM} står.`, en: `too few keycards → passes; ${signoff[0]}${SYM} stands.` }) }
    if (rank(signoff) > rank(answerBid)) return { call: signoff, rule: 'RKC: stopp', explanation: certain ? tx({ sv: `två nyckelkort saknas → stannar i 5${SYM}.`, en: `two keycards missing → stops in 5${SYM}.` }) : tx({ sv: `svaret är tvetydigt; räknar lågt → stannar i 5${SYM}.`, en: `the answer is ambiguous; counting low → stops in 5${SYM}.` }) }
    return { call: `6${L}`, rule: 'slamavslut', explanation: tx({ sv: `svaret gick förbi stoppnivån → 6${SYM}.`, en: `the answer went past the sign-off level → 6${SYM}.` }) }
  }

  // Alla fem nyckelkort entydigt → ALLTID kungfrågan 5NT (ägarbeslut
  // 2026-11-03, §6.3) — samma regel som kaptensvägen i `slam-auction.ts`.
  if (total === 5 && certain) {
    // Ägarbeslut 2026-11-22 ("damfrågan skall användas"): damen okänd och
    // frågan finns → damfrågan FÖRE kungfrågan.
    const fråga = queenAskCall(trump, answerBid)
    if (fråga && !queenSecured(hand, trump, f, answerBid)) {
      const sym = `${fråga[0]}${SWE_SYM[fråga[1] as 'C' | 'D' | 'H' | 'S']}`
      return { call: fråga, rule: 'trumfdam-fråga', explanation: tx({ sv: `Alla fem nyckelkort, men trumfdamen är okänd → ${sym} frågar damen; storslam med damen och tre av fyra kungar, annars 6${SYM}.`, en: `All five keycards, but the trump queen is unknown → ${sym} asks for the queen; grand slam with the queen and three of the four kings, otherwise 6${SYM}.` }) }
    }
    return { call: '5NT', rule: 'Sjöberg 5NT', explanation: tx({ sv: 'alla fem nyckelkort → 5NT (frågar kungar; storslam med tre av fyra kungar i paret).', en: 'all five keycards → 5NT (asks for kings; grand slam with three of the four kings between us).' }) }
  }

  // Ägarens slamtabell (2026-10-02, §6.1; `slamValEfterSvar`): 5 nyckelkort =
  // alltid slam · 4 + dam =
  // alltid slam · 4 utan dam = "sök slam, inget måste": damfrågan när den finns;
  // annars lillslam med 8+ kända trumf — men stopp när 5♥-svaret nekat damen.
  const kända = lengths(hand)[trump] + partnerShownTrumpLength(f, trump)
  const ask = queenAskCall(trump, answerBid)
  const val = slamValEfterSvar(total, queenSecured(hand, trump, f, answerBid), kända, ask !== null, answerBid === '5H')
  if (val === 'sök-storslam' || val === 'lillslam') {
    const varför: Flersprak = total >= 5 ? { sv: 'alla fem nyckelkort', en: 'all five keycards' } : queenSecured(hand, trump, f, answerBid) ? { sv: 'ett nyckelkort saknas, trumfdamen säkrad', en: 'one keycard missing, trump queen secured' } : { sv: `ett nyckelkort saknas, damen osäkrad men ${kända}+ kända trumf`, en: `one keycard missing, queen not secured but ${kända}+ known trumps` }
    return { call: `6${L}`, rule: 'slamavslut', explanation: tx({ sv: `${varför.sv} → 6${SYM} (lillslam).`, en: `${varför.en} → 6${SYM} (small slam).` }) }
  }
  if (val === 'fråga-dam' && ask) {
    const askSym = `${ask[0]}${SWE_SYM[ask[1] as 'C' | 'D' | 'H' | 'S']}`
    return { call: ask, rule: 'trumfdam-fråga', explanation: tx({ sv: `Alla nyckelkort utom ett — men trumfdamen är inte säkrad → ${askSym} frågar damen; visas den bjuds 6${SYM}, annars står 5${SYM}.`, en: `All keycards but one — but the trump queen is not secured → ${askSym} asks for the queen; if it is shown, 6${SYM} is bid, otherwise 5${SYM} stands.` }) }
  }
  // Ingen fråga att ställa → utan säkrad dam stannar vi i utgång.
  const varför: Flersprak = answerBid === '5H' ? { sv: 'svaret nekade trumfdamen', en: 'the answer denied the trump queen' } : { sv: 'trumfdamen är inte säkrad och ingen fråga ryms', en: 'the trump queen is not secured and there is no room to ask' }
  if (answerBid === signoff) return { call: 'P', rule: 'RKC: stopp', explanation: tx({ sv: `${varför.sv} → passar; 5${SYM} står.`, en: `${varför.en} → passes; 5${SYM} stands.` }) }
  if (rank(signoff) > rank(answerBid)) return { call: signoff, rule: 'RKC: stopp', explanation: tx({ sv: `${varför.sv} → stannar i 5${SYM}.`, en: `${varför.en} → stops in 5${SYM}.` }) }
  return { call: `6${L}`, rule: 'slamavslut', explanation: tx({ sv: `svaret gick förbi stoppnivån → 6${SYM}.`, en: `the answer went past the sign-off level → 6${SYM}.` }) }
}

/** FRÅGAREN placerar efter DAMSVARET (fas 3). */
function placeAfterQueen(hand: Hand, trump: Suit, queenAnswer: string, allaFem: boolean): Kunskap {
  const L = letterOfSuit(trump)
  const SYM = SWE_SYM[L]
  const signoff = `5${L}`
  if (allaFem) {
    // Alla fem nyckelkort = alltid slam. Dam nekad → lillslam; dam visad och
    // tre av fyra kungar (egna sidokungar + den visade) → storslam.
    if (queenAnswer === signoff) return { call: `6${L}`, rule: 'slamavslut', explanation: tx({ sv: `alla fem nyckelkort men ingen trumfdam → 6${SYM} (lillslam).`, en: `all five keycards but no trump queen → 6${SYM} (small slam).` }) }
    const sido = hand.filter((c) => c.rank === 'K' && c.suit !== trump).length + (queenAnswer === '5NT' ? 0 : 1)
    const mål = sido >= 2 ? `7${L}` : `6${L}`
    if (rank(mål) > rank(queenAnswer)) {
      return { call: mål, rule: 'slamavslut', explanation: sido >= 2 ? tx({ sv: `alla fem nyckelkort, trumfdamen visad och tre av fyra kungar i paret → storslam (7${SYM}).`, en: `all five keycards, the trump queen shown and three of the four kings between us → grand slam (7${SYM}).` }) : tx({ sv: `alla fem nyckelkort och trumfdamen, men inte tre av fyra kungar → 6${SYM} (lillslam).`, en: `all five keycards and the trump queen, but not three of the four kings → 6${SYM} (small slam).` }) }
    }
    return { call: 'P', rule: 'slamavslut', explanation: tx({ sv: 'partnern nådde redan nivån → pass.', en: 'partner already reached the level → Pass.' }) }
  }
  if (queenAnswer === signoff) {
    return { call: 'P', rule: 'RKC: dam nekad', explanation: tx({ sv: `trumfdamen nekad → utgång är taket, ${signoff[0]}${SYM} står.`, en: `trump queen denied → game is the limit, ${signoff[0]}${SYM} stands.` }) }
  }
  // Damen visad (5NT / sidokung) → lillslam.
  if (rank(`6${L}`) > rank(queenAnswer)) return { call: `6${L}`, rule: 'slamavslut', explanation: tx({ sv: `trumfdamen visad → 6${SYM} (lillslam).`, en: `trump queen shown → 6${SYM} (small slam).` }) }
  return { call: 'P', rule: 'slamavslut', explanation: tx({ sv: `trumfdamen visad; partnern nådde redan nivån → pass.`, en: `trump queen shown; partner already reached the level → Pass.` }) }
}

/**
 * FRÅGAREN placerar efter KUNGSVARET på 5NT (fas 4): paret har alla fem
 * nyckelkort (trumfkungen inräknad). Tre av de fyra kungarna — egna sidokungar
 * + partnerns visade — ger storslam, annars lillslam. Ligger partnerns kungfärg
 * över 6 i trumf (lågfärgstrumf) finns inget 6-trumf att gå tillbaka till →
 * 6NT. null = partnerns svar står (7 i trumf, eller 6 i trumf utan kungar nog).
 * Storslammen kräver dessutom säkrad trumfdam (se spärren nedan).
 */
function placeAfterKings(hand: Hand, trump: Suit, kingAnswer: string, damSäkrad: boolean): Kunskap | null {
  const L = letterOfSuit(trump)
  const SYM = SWE_SYM[L]
  const sex = `6${L}`
  if (kingAnswer === `7${L}`) return null
  const egna = hand.filter((c) => c.rank === 'K' && c.suit !== trump).length
  const sido = egna + (kingAnswer === sex ? 0 : 1)
  // Ägarbeslut 2026-11-22: storslam bara med SÄKRAD trumfdam (hållen, visad
  // med 5♠) — om paret inte har tio kända trumf. Frö 20270470 gick
  // annars till 7♥ på K83 mot AJ64 efter att 5♥-svaret nekat damen.
  if (sido >= 2 && damSäkrad) return { call: `7${L}`, rule: 'slamavslut', explanation: tx({ sv: `${sido} sidokungar + trumfkungen = tre av fyra kungar i paret → storslam (7${SYM}).`, en: `${sido} side kings + the trump king = three of the four kings between us → grand slam (7${SYM}).` }) }
  if (kingAnswer === sex) return null
  const varför: Flersprak = sido >= 2 ? { sv: 'tre av fyra kungar, men trumfdamen är inte säkrad', en: 'three of the four kings, but the trump queen is not secured' } : { sv: `bara ${sido} sidokung i paret`, en: `only ${sido} side king between us` }
  if (rank(sex) > rank(kingAnswer)) return { call: sex, rule: 'slamavslut', explanation: tx({ sv: `${varför.sv} → 6${SYM} (lillslam).`, en: `${varför.en} → 6${SYM} (small slam).` }) }
  return { call: '6NT', rule: 'slamavslut', explanation: tx({ sv: `${varför.sv} och partnerns kungfärg ligger över 6${SYM} → 6NT (lillslam i sang).`, en: `${varför.en} and partner's king suit is above 6${SYM} → 6NT (small slam in notrump).` }) }
}

/**
 * FRÅGARENS placering: jag bjöd 4NT RKC, partnern svarade. null = det här är
 * inte min fråga, eller läget är inte frågarens placering.
 */
function askerPlacement(hand: Hand, f: AuctionFacts): Kunskap | null {
  const seat = f.seat
  const partner = PARTNER[seat]
  const last = f.lastNonPass
  if (!last || last.seat !== partner) return null

  const myAskIdx = f.history.findIndex((c) => c.seat === seat && c.bid === '4NT')
  if (myAskIdx < 0) return null
  const trump = askerTrump(f, myAskIdx)
  if (!trump) return null

  // Partnerns nyckelkortssvar = partnerns första icke-pass efter mitt 4NT.
  const answer = f.history.find((c, i) => i > myAskIdx && c.seat === partner && c.bid !== 'P')
  if (!answer || !isKeycardAnswer(answer.bid)) return null

  // Har JAG redan bjudit något efter svaret? (damfrågan, i så fall)
  const answerIdx = f.history.indexOf(answer)
  const myFollow = f.history.find((c, i) => i > answerIdx && c.seat === seat && c.bid !== 'P')

  if (!myFollow) {
    // Fas 1: placera efter nyckelkortssvaret. Bara när partnerns svar är det
    // SENASTE budet (ingen fortsättning har hänt).
    if (last !== answer) return null
    return placeAfterKeycards(hand, trump, f, answer.bid)
  }

  // Fas 4: jag ställde kungfrågan 5NT; partnern har svarat.
  if (myFollow.bid === '5NT') {
    const kingIdx = f.history.indexOf(myFollow)
    const kingAnswer = f.history.find((c, i) => i > kingIdx && c.seat === partner && c.bid !== 'P')
    if (!kingAnswer || last !== kingAnswer) return null
    return placeAfterKings(hand, trump, kingAnswer.bid, queenSecured(hand, trump, f, answer.bid))
  }

  // Fas 3: jag ställde damfrågan; partnern har svarat.
  const ask = queenAskCall(trump, answer.bid)
  if (!ask || myFollow.bid !== ask) return null
  const followIdx = f.history.indexOf(myFollow)
  const queenAnswer = f.history.find((c, i) => i > followIdx && c.seat === partner && c.bid !== 'P')
  if (!queenAnswer || last !== queenAnswer) return null
  const egna = keycards(hand, trump)
  const p = derivePartner(answer.bid, egna)
  return placeAfterQueen(hand, trump, queenAnswer.bid, p.certain && egna + p.assumed === 5)
}

/**
 * SVARAREN besvarar partnerns damfråga (fas 2): partnern bjöd 4NT, jag svarade
 * nyckelkort (5♣/5♦), och partnern ställde damfrågan. null = inte det läget.
 */
function answerQueenAsk(hand: Hand, f: AuctionFacts): Kunskap | null {
  const seat = f.seat
  const partner = PARTNER[seat]
  const last = f.lastNonPass
  if (!last || last.seat !== partner) return null

  const partnerAskIdx = f.history.findIndex((c) => c.seat === partner && c.bid === '4NT')
  if (partnerAskIdx < 0) return null
  const trump = slamAskTrumpAtAnswer(f)
  if (!trump) return null

  // Mitt nyckelkortssvar (5♣/5♦ — bara de tvetydiga svaren kan följas av en
  // damfråga; 5♥/5♠ visade redan damstatus).
  const myAnswer = f.history.find((c, i) => i > partnerAskIdx && c.seat === seat && c.bid !== 'P')
  if (!myAnswer || (myAnswer.bid !== '5C' && myAnswer.bid !== '5D')) return null
  const ask = queenAskCall(trump, myAnswer.bid)
  if (!ask || last.bid !== ask) return null
  return respondToQueenAsk(hand, trump, lengths(hand)[trump] + partnerShownTrumpLength(f, trump))
}

/** Läget för raden: partnerns senaste icke-pass är ett 5/6-lägesbud och vår
 *  sida har ställt en essfråga (4NT) — någon av de tre bitarna kan gälla. */
export function rkcAskerSeat(f: AuctionFacts): boolean {
  const last = f.lastNonPass
  if (!last || last.seat !== f.partner) return false
  if (!/^[56][CDHS]$/.test(last.bid) && last.bid !== '5NT') return false
  return f.ourContractBids.some((c) => c.bid === '4NT')
}

/** Radens val: frågarens placering, annars svararens damsvar, annars null. */
export function rkcAskerContinuation(hand: Hand, f: AuctionFacts): Kunskap | null {
  return askerPlacement(hand, f) ?? answerQueenAsk(hand, f)
}
