// KONKURRENS-SLAM — etapp 7 hål D (systembok §6.10): den kontroll-kompletta
// starka kaptenen frågar 4NT (1430 RKC) när en högfärgsfit hittats i
// konkurrens, och placerar sedan lillslam/stopp på svaret. Flyttat ordagrant
// från `auction-live.ts` (`competitiveSlamTry`/`competitiveRKCPlace`) till
// en tabellrad i motorbytets etapp 4 familj 1 (2026-09-08): steget låg FÖRE
// konkurrensdetektorerna i det gamla lagret, och när inklivsfamiljen flyttade
// in i tabellen (som frågas först) måste slamsteget också ligga i tabellen —
// före familjens rader — för att behålla sin företrädesrätt. Egen hand +
// fakta, aldrig någon annan hand. Familj 8 (konkurrens-slam) bygger vidare här.

import type { Bid, Hand, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { auctionFacts, parseContractBid, PARTNER, STRAINS, SUIT_OF_LETTER, type AuctionFacts } from './auction-facts'
import { senastAktaFarg } from './kontrollbud'
import { legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { startingPoints } from './evaluation'
import { hcp, lengths } from './hand'
import { side } from './play'
import { firstRoundControl, keycards } from './slam'
import type { Kunskap } from './overcall-continuations'
import { cueRaiseSequenceIn } from './cue-raise-sequence'
import { tx, type Flersprak } from '../../i18n/tx'

// ESSFRÅGANS TRUMF SOM MARKÖR (språkplanen etapp 4). Placeringen
// (`competitiveRKCPlace`) behöver veta vilken trumf MIN 4NT frågade i. Förr
// lästes den ur den svenska förklaringen ("agreed ♥" / "fit i ♦" / "med ♠ som
// trumf") — den byter språk, så logiken får inte läsa den. I stället noterar
// producenten trumfen för exakt den förklaring den bygger. Nyckeln är själva
// förklaringssträngen (inte objektet), eftersom auktionen kopierar buden
// (`{ seat, bid, rule, explanation }`) på vägen till historiken — strängen följer
// med oförändrad. Mängden är ändlig (trumf × visat minimum × språk).
const FRÅGANS_TRUMF = new Map<string, Suit>()
const SUIT_OF_SYMBOL: Record<string, Suit> = { '♣': 'clubs', '♦': 'diamonds', '♥': 'hearts', '♠': 'spades' }

/** Bygg essfrågans förklaring på det aktiva språket och notera trumfen den gäller. */
function märktFråga(text: Flersprak, trump: Suit): string {
  const s = tx(text)
  FRÅGANS_TRUMF.set(s, trump)
  return s
}

/**
 * Trumfen MIN konkurrens-essfråga gällde, ur auktionen före frågan — utan att
 * läsa förklaringen. Producenternas egna noteringar först (competitiveSlamTry,
 * confirmedSlamAsk); höjarens 4NT efter kontrollbuden i cue-höjningen
 * (cue-raise-continuations.ts, `raiserInCueRaise`) frågar i sekvensens trumf,
 * som läses ur samma sekvensläsare som producenten använde. Ett bud UTAN
 * förklaring (handbyggd historik, serverns `{ seat, bid }`) sa ingen trumf —
 * då härleder anroparen den ur läget, precis som förr.
 */
function frågansTrumf(history: ResolvedCall[], seat: AuctionFacts['seat'], askIdx: number): Suit | null {
  const noterad = FRÅGANS_TRUMF.get(history[askIdx].explanation ?? '')
  if (noterad) return noterad
  // Reserv för en SPARAD svensk historik (omladdad giv: noteringarna är tomma):
  // läs den svenska texten precis som förr, så svenskt beteende är oförändrat.
  const sagd = /(?:agreed|fit i|med) ([♣♦♥♠])/.exec(history[askIdx].explanation ?? '')
  if (sagd) return SUIT_OF_SYMBOL[sagd[1]] ?? null
  const seq = history[askIdx].explanation ? cueRaiseSequenceIn(history.slice(0, askIdx), seat) : null
  if (seq && seq.raiser === seat) return seq.trump
  return null
}

/** Antal kontroller (A = 2, K = 1) — grovt mått på "extra på riktigt". */
function controlCount(hand: Hand): number {
  return hand.reduce((n, c) => n + (c.rank === 'A' ? 2 : c.rank === 'K' ? 1 : 0), 0)
}

/**
 * Högfärgsfit i konkurrens: överenskommen trumf om det är en högfärg, annars
 * partnerns senaste högfärgsbud (ej deras färg) som jag har 3+ stöd i.
 */
function competitiveMajorFit(f: AuctionFacts, hand: Hand): Suit | null {
  const { history, seat } = f
  const agreed = f.agreedTrump
  if (agreed === 'hearts' || agreed === 'spades') return agreed
  for (let i = history.length - 1; i >= 0; i--) {
    const c = history[i]
    if (c.seat !== PARTNER[seat]) continue
    const cb = parseContractBid(c.bid)
    if (!cb) continue
    const s = SUIT_OF_LETTER[cb.strain]
    if ((s === 'hearts' || s === 'spades') && lengths(hand)[s] >= 3 && !f.theirStrains.has(cb.strain)) {
      return s
    }
  }
  return null
}

/**
 * Har PARTNERN någon gång HOPPAT (bjudit en färg högre än billigaste lagliga
 * nivån vid den punkten)? Ett hopp visar extra värden på egen kraft (t.ex. en
 * inbjudande hoppadvance 3♠), till skillnad från ett minimalt billigaste svar.
 * Det skiljer den ärliga slamsidan (partnern har extra) från kaptenen som ensam
 * är stark mittemot ett minimumsvar — den senare ledde till överbud (för högt).
 */
function partnerShowedJump(history: ResolvedCall[], seat: string): boolean {
  const partner = PARTNER[seat as keyof typeof PARTNER]
  const rankOf = (bid: string): number => {
    const cb = parseContractBid(bid)
    return cb ? (cb.level - 1) * 5 + STRAINS.indexOf(cb.strain as (typeof STRAINS)[number]) : -1
  }
  for (let i = 0; i < history.length; i++) {
    const c = history[i]
    if (c.seat !== partner) continue
    const cb = parseContractBid(c.bid)
    if (!cb) continue
    let prevRank = -1
    for (let j = 0; j < i; j++) prevRank = Math.max(prevRank, rankOf(history[j].bid))
    const strainIdx = STRAINS.indexOf(cb.strain as (typeof STRAINS)[number])
    let minLevel = 7
    for (let lvl = 1; lvl <= 7; lvl++) {
      if ((lvl - 1) * 5 + strainIdx > prevRank) { minLevel = lvl; break }
    }
    if (cb.level > minLevel) return true // partnern hoppade
  }
  return false
}

/** Har kaptenen första-rondskontroll (ess/renons) i ALLA sidofärger (≠ trumf)? */
function controlComplete(hand: Hand, trump: Suit): boolean {
  return (['clubs', 'diamonds', 'hearts', 'spades'] as Suit[])
    .filter((s) => s !== trump)
    .every((s) => firstRoundControl(hand, s))
}

/**
 * TRIGGERN (steg 1): den KONTROLL-KOMPLETTA starka kaptenen frågar 4NT (1430 RKC)
 * i stället för att stanna i utgång, när en högfärgsfit hittats i konkurrens.
 */
export function competitiveSlamTry(hand: Hand, f: AuctionFacts, opts: { partnerShowedExtra?: boolean } = {}): Kunskap | null {
  const { history, seat } = f
  if (!f.opponentsHaveBid) return null // ingen konkurrens
  if (!legalCalls(history, seat).includes('4NT')) return null
  if (history.some((c) => side(c.seat) === side(seat) && (c.bid === '4NT' || (parseContractBid(c.bid)?.level ?? 0) >= 5))) {
    return null // vår sida redan i slamzonen på annan väg
  }
  const fit = competitiveMajorFit(f, hand)
  if (!fit) return null
  // 4NT gäller den senast ÄKTA bjudna färgen (ägarbeslut 2026-10-02): har paret
  // enats om en ANNAN färg läser partnern frågan i den (frö 20378286: 2♣–4♣ var
  // överenskommet, kaptenen menade spader och stannade i 5♠) → ingen fråga här.
  if (f.agreedTrump && f.agreedTrump !== fit) return null
  const sp = startingPoints(hand).startingPoints
  const honestExtra = sp >= 17 || (sp >= 16 && controlCount(hand) >= 3)
  if (!honestExtra) return null
  if (!controlComplete(hand, fit)) return null // steg 1: bara kontroll-komplett
  // Partnern måste ha visat extra: ett hopp — eller ett konventionellt styrkebesked
  // som anroparen känner till (Michaels-inklivarens starka svar på cuen, 2026-09-22).
  if (!opts.partnerShowedExtra && !partnerShowedJump(history, seat)) return null

  return {
    call: '4NT',
    rule: 'konkurrens-slaminvit (RKC)',
    explanation: märktFråga({
      sv:
        `Slamvärden + agreed ${SWE_SYM[letterOfSuit(fit)]} + första-rondskontroll i alla sidofärger → 4NT ` +
        `(1430 RKC). Jag har kontrollerna själv, så jag frågar nyckelkort direkt i stället för att cue:a och läcka dem.`,
      en:
        `Slam values + ${SWE_SYM[letterOfSuit(fit)]} agreed + first-round control in every side suit → 4NT ` +
        `(1430 RKCB). I hold the controls myself, so I ask for keycards directly instead of cuebidding and giving them away.`,
    }, fit),
  }
}

/**
 * POÄNGBEKRÄFTAD SLAM PÅ 4-LÄGET (ägarbeslut 2026-09-21: "om poängen är
 * bekräftade för slam och vi är på 4-nivån — bjud 4NT, systems on"). Kaptens-
 * regeln: egen hp + partnerns VISADE minimum ≥ 33 → 4NT (1430 RKC) i den kända
 * trumfen — högfärg som lågfärg. Anroparen känner partnerns minimum och trumfen
 * ur sin egen struktur (t.ex. ovanlig 2NT: inbjudan 4m = 17+). Samma regelnamn
 * som konkurrens-slaminvitet, så svaret och placeringen är de vanliga.
 */
export function confirmedSlamAsk(hand: Hand, f: AuctionFacts, partnerMin: number, trump: Suit): Kunskap | null {
  const last = f.lastContract ? parseContractBid(f.lastContract.bid) : null
  if (!last || last.level !== 4 || last.strain === 'NT') return null // bara på 4-läget, under 4NT
  if (hcp(hand) + partnerMin < 33) return null
  if (!legalCalls(f.history, f.seat).includes('4NT')) return null
  return {
    call: '4NT',
    rule: 'konkurrens-slaminvit (RKC)',
    explanation: märktFråga({
      sv: `Partnern har visat minst ${partnerMin} hp och vi har fit i ${SWE_SYM[letterOfSuit(trump)]}: tillsammans 33+ → 4NT (1430 RKC), systems on.`,
      en: `Partner has shown at least ${partnerMin} HCP and we have a ${SWE_SYM[letterOfSuit(trump)]} fit: 33+ combined → 4NT (1430 RKCB), systems on.`,
    }, trump),
  }
}

/**
 * PLACERINGEN: jag frågade 4NT, partnern har svarat (5-steg). Räkna nyckelkort
 * (egen hand + svarets härledda antal) och placera lillslam bara när summan är
 * ENTYDIG och ≥4; annars stanna i 5 i trumf. Storslam bjuds aldrig här.
 */
export function competitiveRKCPlace(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const askIdx = history.findIndex((c) => c.seat === seat && c.bid === '4NT' && c.rule === 'konkurrens-slaminvit (RKC)')
  if (askIdx < 0) return null // placerar bara efter VÅR egen konkurrens-slaminvit
  const after = history.slice(askIdx + 1)
  if (after.some((c) => c.seat === seat && parseContractBid(c.bid))) return null // redan placerat
  const answer = after.find((c) => c.seat === PARTNER[seat] && parseContractBid(c.bid))
  if (!answer) return null

  // Trumfen läses ur läget FÖRE frågan: partnerns stegsvar (5♠ = två nyckelkort
  // med dam) är ingen färg (frö 20316913: stoppet lades i 5♠ med hjärter som trumf).
  // Min egen fråga sa vilken trumf den gällde (producentens markör,
  // `frågansTrumf` — förr lästes "… ♥ som trumf" / "agreed ♠" / "fit i ♦" ur
  // den svenska texten) — den gäller; annars härleds den ur läget före frågan.
  const sagd = frågansTrumf(history, seat, askIdx)
  const före = auctionFacts(history.slice(0, askIdx), seat)
  const trump = sagd ?? competitiveMajorFit(före, hand) ?? före.agreedTrump ?? senastAktaFarg(history, seat, askIdx)
  if (!trump) return null

  const own = keycards(hand, trump)
  const opts: Record<string, number[]> = { '5C': [1, 4], '5D': [0, 3], '5H': [2, 5], '5S': [2, 5] }
  const possible = (opts[answer.bid] ?? []).filter((o) => own + o <= 5)
  if (possible.length === 0) return null
  const legal = legalCalls(history, seat)
  const slam = `6${letterOfSuit(trump)}` as Bid
  const stop = `5${letterOfSuit(trump)}` as Bid

  if (possible.length === 1 && own + possible[0] >= 4 && legal.includes(slam)) {
    return {
      call: slam, rule: 'konkurrens-slam: placering',
      explanation: tx({ sv: `essvaret ${prettyBid(answer.bid)} + min hand = ${own + possible[0]} av 5 nyckelkort (högst ett saknas) → ${prettyBid(slam)} (lillslam).`, en: `the keycard answer ${prettyBid(answer.bid)} + my hand = ${own + possible[0]} of 5 keycards (at most one missing) → ${prettyBid(slam)} (small slam).` }),
    }
  }
  // Lågfärgstrumf: svaret kan ha gått FÖRBI 5 i trumf — då finns bara slammen kvar.
  if (!legal.includes(stop) && legal.includes(slam)) {
    return {
      call: slam, rule: 'konkurrens-slam: placering',
      explanation: tx({ sv: `essvaret ${prettyBid(answer.bid)} ligger över ${prettyBid(stop)} → ${prettyBid(slam)} (poängen för slam var bekräftade).`, en: `the keycard answer ${prettyBid(answer.bid)} is above ${prettyBid(stop)} → ${prettyBid(slam)} (the points for slam were confirmed).` }),
    }
  }
  if (legal.includes(stop)) {
    return {
      call: stop, rule: 'konkurrens-slam: stopp',
      explanation: tx({ sv: `essvaret ${answer.bid} lämnar nyckelkortsläget osäkert → stannar i ${stop} (utgång).`, en: `the keycard answer ${answer.bid} leaves the keycard count uncertain → stops in ${stop} (game).` }),
    }
  }
  return null
}
