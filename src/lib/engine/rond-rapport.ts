// Rondgenomgångens textmotor (etapp 1). Ren funktion: färdigspelad giv in →
// hela rapporten som DATA ut. UI:t (RondRapport-vyn) renderar bara — ingen text
// formuleras i komponenterna, så allt går att facittesta här.
//
// Perspektivet följer controls() i pages/play/common.tsx: när NS är spelförar-
// sida spelar användaren BÅDA händerna N och S. Därför är Syd alltid "du",
// Nord "Nord (dina kort)" när NS spelför och "Nord (din partner)" i försvar.
// Öst/Väst omtalas i tredje person. DD-domen ("du borde ha tagit ett stick
// till") är etapp 3 och läggs ovanpå — den här modulen säger bara sådant som
// går att läsa rakt ur budgivningen och sticken.

import type { Bid, Card, Deal, Hand, Seat, Suit, Vulnerability } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { tx, type Flersprak } from '../../i18n/tx'
import { interpretCall, type Confidence } from './auction-interpret'
import { side, type Contract, type PlayResult, type Trick } from './play'
import { isAlertRule } from './rules'
import type { ScoreLine } from './scoring'
import { honorLead } from './signals'

export interface RondRapportInput {
  deal: Deal
  contract: Contract
  calls: ResolvedCall[]
  tricks: Trick[]
  result: PlayResult
  score: ScoreLine | null
  claimed: { total: number; auto: boolean } | null
  /** Botarnas motivering per spelat kort, nyckel `${suit}${rank}` (usePlayTable). */
  botReasons: Record<string, { seat: Seat; reason: string }>
}

export interface BudPunkt {
  seat: Seat
  bid: Bid
  /** Förklaringen — alltid ifylld (interpretCall lovar det, även för nakna pass). */
  text: string
  confidence: Confidence
  alert: boolean
  /** Sant för användarens egna bud (Syd). */
  du: boolean
}

export interface StickPunkt {
  /** 1-baserat sticknummer. */
  index: number
  /** Sticket självt — UI:t ritar minikorten ur det. */
  trick: Trick
  /** Enradsrubrik för stickets <details>-summary. */
  rubrik: string
  /** 2–4 korta punkter; ställningen är alltid sist. */
  rader: string[]
  /** Försvarets markeringar i sticket, härledda ur korten (§8.1/§8.2). En rad
   *  per tydlig markering, gäller både bottarna och Syd (dina egna kort). */
  signalRader: string[]
  /** Botmotivering per kort i sticket (visas vid tap), nyckel `${suit}${rank}`. */
  botRadFor: Record<string, string>
}

export interface ResultatRad {
  text: string
  ton: 'berom' | 'laxa' | 'neutral'
}

export interface RondRapport {
  rubrik: { kontraktText: string; brickText: string; zonText: string }
  budgivning: BudPunkt[]
  spelforing: StickPunkt[]
  resultat: ResultatRad[]
}

// Samma zontexter som spelbordet (pages/play/common.tsx VUL_TEXT — dupliceras
// här för att motorn inte ska importera UI-lagret).
const ZON_TEXT: Record<Vulnerability, string> = {
  none: 'Ingen i zon',
  ns: 'NS i zon',
  ew: 'ÖV i zon',
  all: 'Alla i zon',
}
/** Samma zontexter på engelska (i18n/omraden/table.ts, common.vulnerability). */
const ZON_TEXT_EN: Record<Vulnerability, string> = {
  none: 'Vul: None',
  ns: 'Vul: N-S',
  ew: 'Vul: E-W',
  all: 'Vul: Both',
}

const STRAIN_SYM: Record<string, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  NT: 'NT',
}

const SUIT_NAME: Record<Suit, string> = {
  spades: 'spader',
  hearts: 'hjärter',
  diamonds: 'ruter',
  clubs: 'klöver',
}
/** Färgnamnen på engelska (gemener i löptext). */
const SUIT_NAME_EN: Record<Suit, string> = {
  spades: 'spades',
  hearts: 'hearts',
  diamonds: 'diamonds',
  clubs: 'clubs',
}

/** Kort som text, samma ordning som CardLabel på bordet: valör + symbol. */
function kortText(card: Card): string {
  return `${card.rank}${STRAIN_SYM[card.suit]}`
}

/** Nyckeln botReasons använder (usePlayTable): färg + valör. */
function kortNyckel(card: Card): string {
  return `${card.suit}${card.rank}`
}

/**
 * Vem en plats ÄR för användaren, i grundform ("du"/"Nord (dina kort)"/"Öst").
 * `declSide` avgör om Nord är användarens egna kort eller partnerboten.
 */
function subjekt(seat: Seat, declSide: 'NS' | 'EW'): Flersprak {
  if (seat === 'S') return { sv: 'du', en: 'you' }
  if (seat === 'N') {
    return declSide === 'NS'
      ? { sv: 'Nord (dina kort)', en: 'North (your cards)' }
      : { sv: 'Nord (din partner)', en: 'North (your partner)' }
  }
  return seat === 'E' ? { sv: 'Öst', en: 'East' } : { sv: 'Väst', en: 'West' }
}

/** Samma som subjekt, men i objektsform efter "från" ("dig" i stället för "du"). */
function franForm(seat: Seat, declSide: 'NS' | 'EW'): Flersprak {
  return seat === 'S' ? { sv: 'dig', en: 'you' } : subjekt(seat, declSide)
}

/** Versal i början av en mening ("du sakade" → "Du sakade"). */
function versal(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** Versal på båda språken. */
function versalF(f: Flersprak): Flersprak {
  return { sv: versal(f.sv), en: versal(f.en) }
}

function buildRubrik(deal: Deal, contract: Contract, declSide: 'NS' | 'EW') {
  const dubbel: Flersprak =
    contract.doubled === 'XX'
      ? { sv: ' redubblat', en: ' redoubled' }
      : contract.doubled === 'X'
        ? { sv: ' dubblat', en: ' doubled' }
        : { sv: '', en: '' }
  const av = franForm(contract.declarer, declSide)
  return {
    kontraktText: tx({
      sv: `${contract.level}${STRAIN_SYM[contract.strain]}${dubbel.sv} av ${av.sv}`,
      en: `${contract.level}${STRAIN_SYM[contract.strain]}${dubbel.en} by ${av.en}`,
    }),
    brickText: tx({ sv: `Bricka ${deal.board}`, en: `Board ${deal.board}` }),
    zonText: tx({ sv: ZON_TEXT[deal.vulnerability], en: ZON_TEXT_EN[deal.vulnerability] }),
  }
}

function buildBudgivning(calls: ResolvedCall[]): BudPunkt[] {
  return calls.map((call, i) => {
    const tolkning = interpretCall(calls, i)
    return {
      seat: call.seat,
      bid: call.bid,
      text: tolkning.text,
      confidence: tolkning.confidence,
      alert: isAlertRule(call.rule),
      du: call.seat === 'S',
    }
  })
}

/** Max antal rader per stick (ägarkrav: ingen textvägg). */
const MAX_RADER = 4

const RANK_ORDER = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
const rankVal = (r: string) => RANK_ORDER.indexOf(r)

/**
 * Vilken §8.3-regel utspelet följer, läst ur utspelarens FAKTISKA kort i färgen
 * i utspelsögonblicket (given är slut — alla kort är kända). Returnerar null
 * när inget mönster passar eller korten inte går att rekonstruera (då påstås
 * ingenting). Längdbudskapen (3:e/5:e, dubbelton) är FÖRSVARETS markeringar —
 * de sätts bara ut när utspelaren är motspelare; honnörssekvens och singel är
 * neutral teknik och namnges för alla.
 */
function utspelsRegel(suitCards: Card[], card: Card, forsvarare: boolean): Flersprak | null {
  if (!suitCards.some((c) => c.suit === card.suit && c.rank === card.rank)) return null
  if (suitCards.length === 1) return { sv: 'singelutspel.', en: 'singleton lead.' }
  const honnör = honorLead(suitCards)
  if (honnör && honnör.rank === card.rank) return { sv: 'topp av honnörssekvens (§8.3).', en: 'top of an honor sequence (§8.3).' }
  if (!forsvarare) return null
  const sorterade = [...suitCards].sort((a, b) => rankVal(b.rank) - rankVal(a.rank))
  const n = sorterade.length
  if (n === 2 && card.rank === sorterade[0].rank) return { sv: 'topp av dubbelton (§8.3).', en: 'top of a doubleton (§8.3).' }
  if (n % 2 === 0 && n >= 4 && card.rank === sorterade[2].rank) {
    return {
      sv: '3:e bästa från jämn längd (§8.3), visar längden för partnern.',
      en: '3rd best from even length (§8.3), showing partner the length.',
    }
  }
  if (n % 2 === 1 && card.rank === sorterade[n - 1].rank) {
    return {
      sv: 'lägsta från udda längd (§8.3), visar längden för partnern.',
      en: 'lowest from odd length (§8.3), showing partner the length.',
    }
  }
  return null
}

/**
 * Läser en försvarares markering ur korten i efterhand (given är slut → allt
 * känt), analogt med `utspelsRegel`. `holding` = spelarens kort i den spelade
 * färgen VID ögonblicket (inkl. kortet självt). Markeringen läses som "lågt" om
 * kortet var det lägsta i innehavet, annars "högt" (samma låg/hög-läsning som
 * bottarna kodar med). Returnerar en förklaring eller null när det inte är ett
 * tydligt markeringsläge (inget val, singelton). Konservativ som utspelsRegel.
 */
function signalRegel(
  card: Card,
  holding: Card[],
  ctx: { partnerLed: boolean; isDiscard: boolean; firstDiscard: boolean },
): Flersprak | null {
  if (holding.length < 2) return null // inget val → ingen markering
  const lagst = holding.reduce((lo, c) => (rankVal(c.rank) < rankVal(lo.rank) ? c : lo))
  const hogst = holding.reduce((hi, c) => (rankVal(c.rank) > rankVal(hi.rank) ? c : hi))
  // Garden är aldrig en markering (§8.5, skärpt 2026-11-22) – matchar hur
  // bottarna kodar. Fem kort eller fler: honnörer och tian är gardar, hackorna
  // därunder är fria (nian ur 9-8-4-3-2 ÄR en markering). Tre–fyra kort:
  // toppkortet (det kan dessutom vara ett trickförsök). Dubbelton: båda bär.
  if (holding.length >= 5 ? rankVal(card.rank) >= rankVal('10') : holding.length >= 3 && card.rank === hogst.rank) {
    return null
  }
  const lag = card.rank === lagst.rank
  if (ctx.isDiscard) {
    if (!ctx.firstDiscard) return null // Lavinthal bara på FÖRSTA saket (§8.2)
    // Samma gränser som bottarna läser med: sjua+ är högt, femma− är lågt,
    // sexan säger ingenting.
    if (rankVal(card.rank) >= rankVal('7')) {
      return {
        sv: 'högt sak — ber om den högre av de två andra färgerna (Lavinthal, §8.2)',
        en: 'high discard — asks for the higher of the two other suits (Lavinthal, §8.2)',
      }
    }
    if (rankVal(card.rank) <= rankVal('5')) {
      return {
        sv: 'lågt sak — den lägre av de två andra färgerna, eller ingenting att be om (Lavinthal, §8.2)',
        en: 'low discard — the lower of the two other suits, or nothing to ask for (Lavinthal, §8.2)',
      }
    }
    return null
  }
  if (ctx.partnerLed) {
    return lag
      ? { sv: 'lågt — avskräcker färgen (attityd, §8.1)', en: 'low — discourages the suit (attitude, §8.1)' }
      : { sv: 'högt — uppmuntrar färgen (attityd, §8.1)', en: 'high — encourages the suit (attitude, §8.1)' }
  }
  return lag
    ? { sv: 'lågt — visar udda antal (räkning, §8.1)', en: 'low — shows an odd number (count, §8.1)' }
    : { sv: 'högt — visar jämnt antal (räkning, §8.1)', en: 'high — shows an even number (count, §8.1)' }
}

function buildSpelforing(
  deal: Deal,
  tricks: Trick[],
  trump: Suit | null,
  declSide: 'NS' | 'EW',
  botReasons: RondRapportInput['botReasons'],
): StickPunkt[] {
  // Spelare som redan sakat (för "första saket"-regeln, §8.2), byggs upp löpande.
  const harSakat = new Set<Seat>()
  let ns = 0
  let ew = 0
  // Kvarvarande kort per plats, för utspelsregeln — given är slut så alla
  // händer är kända; vi spolar bara tillbaka till respektive utspelsögonblick.
  const kvar: Record<Seat, Hand> = {
    N: [...deal.hands.N],
    E: [...deal.hands.E],
    S: [...deal.hands.S],
    W: [...deal.hands.W],
  }
  return tricks.map((trick, i) => {
    if (side(trick.winner) === 'NS') ns++
    else ew++

    const ledSuit = trick.cards[0].card.suit
    const winnerCard = trick.cards.find((pc) => pc.seat === trick.winner)!.card
    const stal = trump !== null && winnerCard.suit === trump && ledSuit !== trump
    const vinnare = subjekt(trick.winner, declSide)
    const rubrik = tx({
      sv: `Stick ${i + 1} — ${vinnare.sv} ${stal ? 'stal' : 'vann'} med ${kortText(winnerCard)}`,
      en: `Trick ${i + 1} — ${vinnare.en} ${stal ? 'ruffed' : 'won'} with ${kortText(winnerCard)}`,
    })

    // Händelserader: trumfningar först (mest berättande), sedan sakningar.
    // Utspelet + ställningen är fasta → plats för högst MAX_RADER − 2 händelser.
    const trumfningar: string[] = []
    const sakningar: string[] = []
    for (const pc of trick.cards.slice(1)) {
      if (pc.card.suit === ledSuit) continue
      const vem = versalF(subjekt(pc.seat, declSide))
      if (trump !== null && pc.card.suit === trump) {
        trumfningar.push(
          tx({
            sv: `${vem.sv} saknade ${SUIT_NAME[ledSuit]} och trumfade med ${kortText(pc.card)}.`,
            en: `${vem.en} had no ${SUIT_NAME_EN[ledSuit]} and ruffed with ${kortText(pc.card)}.`,
          }),
        )
      } else {
        sakningar.push(tx({ sv: `${vem.sv} sakade ${kortText(pc.card)}.`, en: `${vem.en} discarded ${kortText(pc.card)}.` }))
      }
    }
    const handelser = [...trumfningar, ...sakningar].slice(0, MAX_RADER - 2)

    // Utspelsregeln bakas in i utspelsraden (radbudgeten hålls). Bara stick 1
    // är ett äkta utspel i doktrinens mening; senare ledningar namnges bara
    // när mönstret är otvetydigt (sekvens/singel — utspelsRegel avgör).
    const ledCard = trick.cards[0].card
    const ledSuitCards = kvar[trick.leader].filter((c) => c.suit === ledCard.suit)
    const forsvarare = side(trick.leader) !== declSide
    const regel = utspelsRegel(ledSuitCards, ledCard, forsvarare && i === 0)
    const fran = franForm(trick.leader, declSide)
    const ledare = versalF(subjekt(trick.leader, declSide))
    const utspelsRad = regel
      ? tx({
          sv: `Utspel ${kortText(ledCard)} från ${fran.sv} — ${regel.sv}`,
          en: `${ledare.en} led ${kortText(ledCard)} — ${regel.en}`,
        })
      : tx({ sv: `Utspel ${kortText(ledCard)} från ${fran.sv}.`, en: `${ledare.en} led ${kortText(ledCard)}.` })

    // Försvarets markeringar (§8.1/§8.2), lästa ur korten VID ögonblicket (kvar
    // är ännu inte tömt på stickets kort). Bara motspelet, aldrig utspelaren
    // (utspelet namnges av utspelsRad) och aldrig den som vann sticket.
    const signalRader: string[] = []
    for (const pc of trick.cards) {
      const seat = pc.seat
      if (side(seat) === declSide) continue // bara motspelet markerar
      if (seat === trick.leader) continue // utspelaren – hanteras av utspelsRad
      if (seat === trick.winner) continue // vann sticket → markerade inte
      const suit = pc.card.suit
      const followed = suit === ledSuit
      const isDiscard = !followed && (trump === null || suit !== trump)
      if (!followed && !isDiscard) continue // trumfning är ingen markering
      const holding = kvar[seat].filter((c) => c.suit === suit)
      const partnerLed = side(trick.leader) === side(seat)
      const firstDiscard = isDiscard && !harSakat.has(seat)
      const sig = signalRegel(pc.card, holding, { partnerLed, isDiscard, firstDiscard })
      if (sig) {
        const vem = versalF(subjekt(seat, declSide))
        signalRader.push(
          tx({
            sv: `${vem.sv} i ${SUIT_NAME[suit]}: ${sig.sv}.`,
            en: `${vem.en} in ${SUIT_NAME_EN[suit]}: ${sig.en}.`,
          }),
        )
      }
      if (isDiscard) harSakat.add(seat)
    }

    for (const pc of trick.cards) {
      kvar[pc.seat] = kvar[pc.seat].filter(
        (c) => !(c.suit === pc.card.suit && c.rank === pc.card.rank),
      )
    }

    const rader = [utspelsRad, ...handelser, tx({ sv: `Ställning: NS ${ns} – ÖV ${ew}.`, en: `Tricks: NS ${ns} – EW ${ew}.` })]

    // Botmotiveringar för just det här stickets kort (nyckel + sits måste stämma).
    const botRadFor: Record<string, string> = {}
    for (const pc of trick.cards) {
      const info = botReasons[kortNyckel(pc.card)]
      if (info && info.seat === pc.seat) botRadFor[kortNyckel(pc.card)] = info.reason
    }

    return { index: i + 1, trick, rubrik, rader, signalRader, botRadFor }
  })
}

function buildResultat(input: RondRapportInput, declSide: 'NS' | 'EW'): ResultatRad[] {
  const { contract, tricks, result, score, claimed } = input
  const rader: ResultatRad[] = []

  const av = franForm(contract.declarer, declSide)
  const kontrakt: Flersprak = {
    sv: `${contract.level}${STRAIN_SYM[contract.strain]} av ${av.sv}`,
    en: `${contract.level}${STRAIN_SYM[contract.strain]} by ${av.en}`,
  }
  const utfall: Flersprak = result.made
    ? result.diff === 0
      ? { sv: 'hemma, exakt bud.', en: 'made exactly.' }
      : result.diff === 1
        ? { sv: 'hemma med ett övertrick.', en: 'made with an overtrick.' }
        : { sv: `hemma med ${result.diff} övertrick.`, en: `made with ${result.diff} overtricks.` }
    : { sv: `${-result.diff} bet.`, en: `down ${-result.diff}.` }
  // Tonen utgår från ANVÄNDARENS sida (alltid NS): egen hemgång och lyckat
  // motspel är beröm; egen bet är en läxa; att motståndarna går hem säger utan
  // facit ingenting om motspelet — neutralt (DD-domen i etapp 3 skärper detta).
  const ton: ResultatRad['ton'] =
    declSide === 'NS' ? (result.made ? 'berom' : 'laxa') : result.made ? 'neutral' : 'berom'
  rader.push({
    text: tx({
      sv: `${kontrakt.sv}: ${result.declarerTricks} stick — ${utfall.sv}`,
      en: `${kontrakt.en}: ${result.declarerTricks} ${result.declarerTricks === 1 ? 'trick' : 'tricks'} — ${utfall.en}`,
    }),
    ton,
  })

  if (claimed) {
    rader.push({
      text: claimed.auto
        ? tx({
            sv: 'Auto Claim: resten av sticken var 100 % säkra för spelföraren och bokfördes utan spel.',
            en: 'Auto claim: the remaining tricks were 100% certain for declarer and were scored without being played.',
          })
        : tx({
            sv: `Claim godkänd efter stick ${tricks.length} — resten bokfördes utan spel (claimen prövades mot facitlösaren).`,
            en: `Claim accepted after trick ${tricks.length} — the rest were scored without being played (the claim was checked by the double-dummy solver).`,
          }),
      ton: 'neutral',
    })
  }

  if (score) rader.push({ text: tx({ sv: `Poäng: ${score.label}.`, en: `Score: ${score.label}.` }), ton: 'neutral' })

  return rader
}

/** Bygger hela rondgenomgången som data. Ren och deterministisk. */
export function buildRondRapport(input: RondRapportInput): RondRapport {
  const declSide = side(input.contract.declarer)
  const trump: Suit | null = input.contract.strain === 'NT' ? null : input.contract.strain
  return {
    rubrik: buildRubrik(input.deal, input.contract, declSide),
    budgivning: buildBudgivning(input.calls),
    spelforing: buildSpelforing(input.deal, input.tricks, trump, declSide, input.botReasons),
    resultat: buildResultat(input, declSide),
  }
}
