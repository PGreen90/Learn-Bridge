// MOTORDRIVEN SPELTRÄNING (NU 2026-12-04, "Träna utspel och markeringar").
//
// Samma princip som budträningen (traning.ts): ett TEMA är ett spelläge, motorn
// delar och bjuder slumpgivar tills Syd hamnar i läget, och FACIT är botens
// eget kort (`botCardSmartReasoned`) med dess egen förklaring. Då lär träningen
// per konstruktion ut exakt det bottarna spelar — och den tar aldrig slut.
//
// Ägarbeslut 2026-12-05: ALLT inom markeringar och utspel tränas på en sida
// (/motspel). Varje tema säger vem som är spelförare, NÄR Syds ögonblick är
// (`hitta`) och hur ett kort bedöms (`bedom`). Bottarna spelar alla andra kort
// fram till ögonblicket — Syds egna kort före det läggs också av boten.
//
// Bedömningen har alltid tre utfall (ägarbeslut 2026-12-04 "rätt färg räcker
// halvvägs"): botens kort = rätt · rätt färg/budskap/beslut med ett annat kort =
// halvvägs · annars fel. Vad "halvvägs" betyder beror på temat: rätt färg i
// utspelet, rätt budskap i en markering, rätt beslut (fortsätt/byt) i läsningen.
//
// Ärlig inferens: facit räknas ur Syds hand + auktionen + korten som syns
// (det är vad boten läser).

import type { Card, Deal, Rank, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { contractFromCalls } from './auction-contract'
import { dealRandom } from './deal'
import { currentWinner, isComplete, legalCards, playCard, startPlay, type Contract, type PlayState } from './play'
import { botCardSmartReasoned, foljLageFor } from './play-bot'
import { botAuction } from './revisor'
import { foljBetydelse, foljKort } from './signals'

export interface Speltraningstema {
  id: string
  titel: string
  /** En rad till temalistan. */
  beskrivning: string
  /** Kort introduktion: vad läget handlar om och vad man ska tänka på. */
  intro: string
  /** Paragrafen i systemboken där reglerna står (visas som hänvisning). */
  paragraf: string
  /** Rubriken för halvvägs-utfallet ("Rätt färg", "Rätt budskap", "Rätt beslut"). */
  halvvags: string
}

/** Ett läge att träna på: given, budgivningen och spelet så här långt. */
export interface Speluppgift {
  tema: string
  deal: Deal
  calls: ResolvedCall[]
  kontrakt: Contract
  /** Spelläget när Syd ska lägga ett kort. */
  state: PlayState
  /** Botens kort i läget, med dess egen förklaring. */
  facit: { card: Card; reason: string }
  /** Frågan till dig, en mening. */
  fraga: string
  /** Attityd/räkning: budskapet och korten boten hade lagt för högt och lågt. */
  signal?: { kind: 'attitude' | 'count'; hogt: boolean; ja: Card; nej: Card }
  /** Fortsätt eller byt: partnerns markering i första sticket. */
  partnerKort?: { card: Card; uppmuntrar: boolean }
}

export type Betyg = 'ratt' | 'budskap' | 'fel'
export interface Bedomning {
  betyg: Betyg
  text: string
}

const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
const rv = (r: Rank) => RANKS.indexOf(r)
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const NAMN: Record<Suit, string> = { clubs: 'klöver', diamonds: 'ruter', hearts: 'hjärter', spades: 'spader' }
const LAG_TILL_HOG: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const visa = (k: Card) => `${SYM[k.suit]}${k.rank}`
const lika = (a: Card, b: Card) => a.suit === b.suit && a.rank === b.rank
const ledd = (st: PlayState) => st.currentTrick[0]?.card.suit

interface TemaDef extends Speltraningstema {
  /** Platserna som får vara spelförare (Syd ska vara motspelare). */
  forare: Seat[]
  /** Syds ögonblick söks bara medan så här många stick är spelade (eller färre). */
  maxStick: number
  /** Är det här Syds ögonblick i temat? Facit räknas här. */
  hitta: (state: PlayState, calls: ResolvedCall[], rng?: () => number) => Omit<Speluppgift, 'tema' | 'deal' | 'calls' | 'kontrakt' | 'state'> | null
  bedom: (u: Speluppgift, kort: Card) => Bedomning
  /** Snabb kontroll under spelet: kan given inte längre ge läget? (Sparar tid.) */
  avbryt?: (state: PlayState) => boolean
}

const botVal = (state: PlayState, calls: ResolvedCall[], rng?: () => number) =>
  botCardSmartReasoned(state, 'S', calls, rng ? { rng } : {})

// ── Följemarkeringar: attityd och räkning ────────────────────────────────────

/** Markeringsläget (attityd eller räkning) för Syd, om boten markerar här. */
function foljSignal(
  state: PlayState,
  calls: ResolvedCall[],
  kind: 'attitude' | 'count',
  rng?: () => number,
): { facit: { card: Card; reason: string }; signal: NonNullable<Speluppgift['signal']> } | null {
  const lage = foljLageFor(state, 'S')
  if (!lage) return null
  const vill = foljBetydelse(lage)
  if (!vill || vill.kind !== kind) return null
  const ja = foljKort(lage, kind, true)
  const nej = foljKort(lage, kind, false)
  if (!ja || !nej || lika(ja, nej)) return null
  const bot = botVal(state, calls, rng)
  // Facit måste vara själva markeringen — inte ett kort boten valde av annat skäl.
  if (!bot.reason.startsWith('Markering (§8.1)')) return null
  if (!lika(bot.card, vill.hogt ? ja : nej)) return null
  return { facit: { card: bot.card, reason: bot.reason }, signal: { kind, hogt: vill.hogt, ja, nej } }
}

/**
 * Vad ett följekort säger, läst som partnern läser det — på valören: närmare
 * botens höga kort = högt, närmare det låga = lågt, lika långt = otydligt
 * (♥7 ur 9-7-5: partnern kan inte avgöra om kortet är högt eller lågt).
 */
function lases(s: NonNullable<Speluppgift['signal']>, kort: Card): 'hogt' | 'lagt' | 'otydligt' {
  const tillHogt = Math.abs(rv(kort.rank) - rv(s.ja.rank))
  const tillLagt = Math.abs(rv(kort.rank) - rv(s.nej.rank))
  return tillHogt < tillLagt ? 'hogt' : tillLagt < tillHogt ? 'lagt' : 'otydligt'
}

function bedomFolj(u: Speluppgift, kort: Card): Bedomning {
  const s = u.signal!
  const facit = u.facit.card
  if (lika(kort, facit)) return { betyg: 'ratt', text: 'Samma kort som rebidz.' }
  // Tar Syd sticket är det inte längre en markering.
  const efter = [...u.state.currentTrick, { seat: 'S' as const, card: kort }]
  if (currentWinner(efter, u.state.trump) === 'S') {
    const partnerVann = currentWinner(u.state.currentTrick, u.state.trump) === 'N'
    return {
      betyg: 'fel',
      text: partnerVann
        ? `Du tog över partnerns stick. Partnerns kort vinner redan — rebidz lägger under och markerar med ${visa(facit)}.`
        : `Du tog sticket. rebidz tar det inte här — den markerar med ${visa(facit)}.`,
    }
  }
  // En tia eller honnör kan bli ett stick: den offras inte för att markera.
  if (rv(kort.rank) >= rv('10')) {
    return {
      betyg: 'fel',
      text: `${visa(kort)} kan bli ett stick — det offras inte för en markering. rebidz markerar med ${visa(facit)}.`,
    }
  }
  const ord =
    s.kind === 'attitude'
      ? (hogt: boolean) => (hogt ? 'uppmuntrar' : 'avskräcker')
      : (hogt: boolean) => (hogt ? 'visar jämnt antal' : 'visar udda antal')
  const sager = lases(s, kort)
  if (sager === 'otydligt') {
    return {
      betyg: 'fel',
      text: `${visa(kort)} är ett mellankort — partnern kan inte avgöra om det är högt eller lågt. rebidz ${ord(s.hogt)} tydligt med ${visa(facit)}.`,
    }
  }
  if ((sager === 'hogt') === s.hogt) {
    return {
      betyg: 'budskap',
      text: `Du ${ord(s.hogt)} som rebidz, men rebidz lägger ${visa(facit)}: ${
        s.hogt ? 'det tydligaste höga kortet som inte kan kosta ett stick.' : 'det lägsta kortet, så att budskapet blir tydligt.'
      }`,
    }
  }
  return { betyg: 'fel', text: `Ditt kort ${ord(sager === 'hogt')}, men rebidz ${ord(s.hogt)} — med ${visa(facit)}.` }
}

// ── Sak (Lavinthal, §8.2) ─────────────────────────────────────────────────────

type SakBudskap = { typ: 'hogt' | 'lagt'; farg: Suit } | { typ: 'neutral' } | { typ: 'honnor' }

/** Vad ett sakat kort säger enligt §8.2 (samma gränser som boten läser med). */
function sakBudskap(state: PlayState, kort: Card): SakBudskap {
  if (rv(kort.rank) >= rv('10')) return { typ: 'honnor' }
  const led = ledd(state)
  const pekbara = LAG_TILL_HOG.filter((s) => s !== state.trump && (state.trump !== null || s !== led) && s !== kort.suit)
  if (pekbara.length !== 2) return { typ: 'neutral' }
  if (rv(kort.rank) >= rv('7')) return { typ: 'hogt', farg: pekbara[1] }
  if (rv(kort.rank) <= rv('5')) return { typ: 'lagt', farg: pekbara[0] }
  return { typ: 'neutral' }
}

function sakText(b: SakBudskap): string {
  switch (b.typ) {
    case 'hogt':
      return `ber om ${NAMN[b.farg]} (högt kort = den högre färgen)`
    case 'lagt':
      return `pekar på ${NAMN[b.farg]} eller ingenting (lågt kort = den lägre färgen)`
    case 'neutral':
      return 'säger ingenting'
    case 'honnor':
      return 'offrar en honnör eller tian — ett kort som kan bli ett stick'
  }
}

function bedomSak(u: Speluppgift, kort: Card, verb = 'sakar'): Bedomning {
  const facit = u.facit.card
  if (lika(kort, facit)) return { betyg: 'ratt', text: 'Samma kort som rebidz.' }
  const din = sakBudskap(u.state, kort)
  const dess = sakBudskap(u.state, facit)
  // En riktig begäran (högt) måste peka på samma färg; ett lågt eller neutralt
  // kort lovar ingenting, så två sådana säger samma sak — utom när boten
  // faktiskt bad om färgen med sitt låga kort.
  const bodOm = /ber om/.test(u.facit.reason) && !/ingen färg att be om/.test(u.facit.reason)
  const samma =
    din.typ !== 'honnor' &&
    (dess.typ === 'hogt'
      ? din.typ === 'hogt' && din.farg === dess.farg
      : dess.typ === 'lagt' && bodOm
        ? din.typ === 'lagt' && din.farg === dess.farg
        : din.typ === 'lagt' || din.typ === 'neutral')
  if (samma) {
    return {
      betyg: 'budskap',
      text: `Rätt budskap — ditt ${visa(kort)} ${sakText(din)}. Men rebidz ${verb} ${visa(facit)}.`,
    }
  }
  return { betyg: 'fel', text: `Ditt ${visa(kort)} ${sakText(din)}. rebidz ${verb} ${visa(facit)}, som ${sakText(dess)}.` }
}

// ── Temana ──────────────────────────────────────────────────────────────────

const TEMAN: TemaDef[] = [
  {
    id: 'utspel',
    halvvags: 'Rätt färg — se kortet',
    titel: 'Öppningsutspelet',
    beskrivning: 'Du spelar ut mot motståndarnas kontrakt. Vilken färg — och vilket kort?',
    intro:
      'Budgivningen styr: partnerns bjudna färg är sällan fel. Mot sang väljer du längsta och starkaste färgen, mot trumf den säkraste — underled aldrig ett ess. Ur en sekvens spelar du toppen (K ur K-D-kn), annars tredje bästa från jämn längd och lägsta från udda.',
    paragraf: '§8.3 Utspel',
    forare: ['E'],
    maxStick: 0,
    hitta: (state, calls, rng) => {
      if (state.completedTricks.length > 0 || state.currentTrick.length > 0) return null
      const bot = botVal(state, calls, rng)
      return { facit: { card: bot.card, reason: bot.reason }, fraga: 'Du spelar ut. Vilket kort?' }
    },
    bedom: (u, kort) => {
      const facit = u.facit.card
      if (lika(kort, facit)) return { betyg: 'ratt', text: 'Samma utspel som rebidz.' }
      if (kort.suit === facit.suit) {
        return {
          betyg: 'budskap',
          text: `Rätt färg — men rebidz spelar ut ${visa(facit)}: toppen ur en sekvens, annars tredje bästa från jämn längd och lägsta från udda. Då kan partnern läsa ditt innehav.`,
        }
      }
      return { betyg: 'fel', text: `rebidz spelar ut ${NAMN[facit.suit]}, inte ${NAMN[kort.suit]}.` }
    },
  },
  {
    id: 'attityd',
    halvvags: 'Rätt budskap — se kortvalet',
    titel: 'Attityd på partnerns utspel',
    beskrivning: 'Partnern spelar ut. Uppmuntra eller avskräck — och med vilket kort?',
    intro:
      'Högt kort uppmuntrar, lågt avskräcker. Uppmuntra med dam eller bättre i färgen, med dubbelton i ett trumfkontrakt (stöldchans) och med fyra kort eller fler i sang när partnern spelat ut en honnör eller tia. Ta aldrig över partnerns vinnande kort, och offra inte ett kort som kan bli ett stick.',
    paragraf: '§8.1 Signaler — högt uppmuntrar',
    forare: ['W'],
    maxStick: 0,
    hitta: (state, calls, rng) => {
      if (state.completedTricks.length > 0 || state.currentTrick[0]?.seat !== 'N') return null
      // Träkarlen ska ha följt färg: stjäl den (eller sakar) handlar läget om
      // annat än attityd — partnerns fortsättning är redan avgjord av bordet.
      if (state.currentTrick[1]?.card.suit !== ledd(state)) return null
      const m = foljSignal(state, calls, 'attitude', rng)
      if (!m) return null
      return { ...m, fraga: `Partnern spelade ut ${visa(state.currentTrick[0].card)}. Vilket kort lägger du?` }
    },
    bedom: bedomFolj,
  },
  {
    id: 'rakning',
    halvvags: 'Rätt budskap — se kortvalet',
    titel: 'Räkning när spelföraren spelar en färg',
    beskrivning: 'Spelföraren driver en färg. Visa partnern hur många kort du har.',
    intro:
      'När spelföraren (eller träkarlen) spelar en färg visar du antalet: högt kort = jämnt antal (högt-lågt), lågt kort = udda (lågt-högt). Partnern räknar ut spelförarens längd — och vet när han ska ta sitt ess. Ingen räkning i trumffärgen.',
    paragraf: '§8.1 Signaler — högt uppmuntrar',
    forare: ['E', 'W'],
    maxStick: 4,
    hitta: (state, calls, rng) => {
      const forst = state.currentTrick[0]
      if (!forst || forst.seat === 'N') return null
      if (state.trump !== null && forst.card.suit === state.trump) return null
      const m = foljSignal(state, calls, 'count', rng)
      if (!m) return null
      const vem = forst.seat === state.contract.declarer ? 'Spelföraren' : 'Träkarlen'
      return { ...m, fraga: `${vem} spelar ${visa(forst.card)}. Vilket kort lägger du?` }
    },
    bedom: bedomFolj,
  },
  {
    id: 'sak',
    halvvags: 'Rätt budskap — se kortet',
    titel: 'Första saket (Lavinthal)',
    beskrivning: 'Du kan inte följa färg. Vilket kort sakar du — och vad ber det om?',
    intro:
      'Första saket visar färgpreferens: högt kort (sjua eller högre) ber om den högre av de två andra färgerna, lågt (femma eller lägre) den lägre — eller ingenting. Be bara om en färg där du har dam eller bättre, och saka aldrig en honnör eller tian.',
    paragraf: '§8.2 Sak (avslag) — Lavinthal',
    forare: ['E', 'W'],
    maxStick: 4,
    hitta: (state, calls, rng) => {
      const led = ledd(state)
      if (!led) return null
      const legal = legalCards(state, 'S')
      if (legal.some((c) => c.suit === led)) return null // följer färg
      if (state.trump !== null && legal.some((c) => c.suit === state.trump)) return null // stjäla eller saka = annat beslut
      const bot = botVal(state, calls, rng)
      if (!/^(Markering|Sak) \(§8\.2\)/.test(bot.reason)) return null
      return {
        facit: { card: bot.card, reason: bot.reason },
        fraga: `Du har inga ${NAMN[led]}. Vilket kort sakar du?`,
      }
    },
    bedom: bedomSak,
  },
  {
    id: 'fargpreferens',
    halvvags: 'Rätt budskap — se kortet',
    titel: 'Färgpreferens efter attityden',
    beskrivning: 'Partnern fortsätter sin färg. Ditt andra kort säger vilken färg du vill ha.',
    intro:
      'I trumfkontrakt, när partnern fortsätter sin färg och du redan visat attityd: högt kort (sjua eller högre) ber om den högre av de två andra färgerna, lågt (femma eller lägre) om den lägre — eller ingenting. Trumfen och färgen själv räknas inte. Be bara om en färg där du har dam eller bättre.',
    paragraf: '§8.1 Signaler — högt uppmuntrar',
    forare: ['W'],
    maxStick: 1,
    avbryt: (state) => {
      if (state.trump === null) return true
      const t1 = state.completedTricks[0]
      const utspel = t1?.cards[0] ?? state.currentTrick[0]
      if (!utspel) return false
      const farg = utspel.card.suit
      if (farg === state.trump) return true
      // Syd behöver tre kort i färgen (två fria i andra rundan) och dam eller
      // bättre i en av de två andra färgerna — annars finns inget att be om.
      const syd = [...state.hands.S, ...(t1 ? t1.cards.filter((p) => p.seat === 'S').map((p) => p.card) : [])]
      if (syd.filter((k) => k.suit === farg).length < 3) return true
      const andra = LAG_TILL_HOG.filter((f) => f !== state.trump && f !== farg)
      if (!andra.some((f) => syd.some((k) => k.suit === f && rv(k.rank) >= rv('Q')))) return true
      // Partnern måste vinna första sticket och fortsätta färgen.
      if (t1 && t1.winner !== 'N') return true
      if (t1 && state.currentTrick[0] && state.currentTrick[0].card.suit !== farg) return true
      return false
    },
    hitta: (state, calls, rng) => {
      const forst = state.currentTrick[0]
      if (!forst || forst.seat !== 'N' || state.trump === null) return null
      const bot = botVal(state, calls, rng)
      if (!bot.reason.startsWith('Markering (§8.1): färgpreferens')) return null
      // Bara riktiga begäranden: "ingen färg att be om" är inget att träna på.
      if (!/ber om/.test(bot.reason) || /ingen färg att be om/.test(bot.reason)) return null
      return {
        facit: { card: bot.card, reason: bot.reason },
        fraga: `Partnern fortsätter med ${visa(forst.card)}. Vilket kort lägger du — och vilken färg ber det om?`,
      }
    },
    bedom: (u, kort) => {
      const efter = [...u.state.currentTrick, { seat: 'S' as const, card: kort }]
      if (!lika(kort, u.facit.card) && currentWinner(efter, u.state.trump) === 'S') {
        return { betyg: 'fel', text: `Du tog partnerns stick. rebidz lägger under och visar färgpreferens med ${visa(u.facit.card)}.` }
      }
      return bedomSak(u, kort, 'lägger')
    },
  },
  {
    id: 'fortsatt',
    halvvags: 'Rätt beslut — se kortet',
    titel: 'Fortsätt eller byt?',
    beskrivning: 'Du vann första sticket. Läs partnerns markering och välj nästa kort.',
    intro:
      'Partnerns kort i första sticket var en markering: högt = fortsätt gärna, lågt = jag har inget där. I trumfkontrakt byter du efter en avskräckning; i sang fortsätter du ofta ändå med en lång färg. Byter du — välj en objuden färg, gärna igenom träkarlens honnörer.',
    paragraf: '§8.5 Hur bottarna lägger markeringar',
    forare: ['E'],
    maxStick: 1,
    avbryt: (state) => state.completedTricks.length === 1 && state.completedTricks[0].winner !== 'S',
    hitta: (state, calls, rng) => {
      if (state.completedTricks.length !== 1 || state.currentTrick.length > 0) return null
      const t1 = state.completedTricks[0]
      if (t1.cards[0].seat !== 'S' || t1.winner !== 'S') return null
      const farg = t1.cards[0].card.suit
      const legal = legalCards(state, 'S')
      if (!legal.some((c) => c.suit === farg) || legal.every((c) => c.suit === farg)) return null
      const p = partnersAttityd(state, calls)
      if (!p) return null
      const bot = botVal(state, calls, rng)
      return {
        facit: { card: bot.card, reason: bot.reason },
        fraga: `Partnern lade ${visa(p.card)} på ditt ${visa(t1.cards[0].card)}. Vilket kort spelar du nu?`,
        partnerKort: p,
      }
    },
    bedom: (u, kort) => {
      const facit = u.facit.card
      const farg = u.state.completedTricks[0].cards[0].card.suit
      const p = u.partnerKort!
      const lasning = `Partnerns ${visa(p.card)} ${p.uppmuntrar ? 'uppmuntrade' : 'avskräckte'}.`
      const fortsatter = (k: Card) => k.suit === farg
      if (lika(kort, facit)) return { betyg: 'ratt', text: `Samma kort som rebidz. ${lasning}` }
      if (fortsatter(kort) === fortsatter(facit)) {
        return {
          betyg: 'budskap',
          text: `Rätt beslut — du ${fortsatter(kort) ? 'fortsätter färgen' : 'byter färg'} som rebidz. Men rebidz spelar ${visa(facit)}.`,
        }
      }
      return {
        betyg: 'fel',
        text: `${lasning} rebidz ${fortsatter(facit) ? 'fortsätter färgen' : 'byter färg'} — med ${visa(facit)}.`,
      }
    },
  },
]

/**
 * Partnerns kort i första sticket som en attitydmarkering: räknas om ur läget
 * strax före kortet, med samma regel som boten lägger med. Null om kortet inte
 * var en markering (tvingat, tog sticket, inget val).
 */
function partnersAttityd(state: PlayState, calls: ResolvedCall[]): Speluppgift['partnerKort'] | null {
  void calls
  const t1 = state.completedTricks[0]
  const i = t1.cards.findIndex((pc) => pc.seat === 'N')
  if (i < 1) return null
  const fore: PlayState = {
    ...state,
    hands: { ...state.hands, N: [...state.hands.N, t1.cards[i].card] },
    leader: t1.cards[0].seat,
    toAct: 'N',
    currentTrick: t1.cards.slice(0, i),
    completedTricks: [],
    tricksNS: 0,
    tricksEW: 0,
  }
  const lage = foljLageFor(fore, 'N')
  if (!lage) return null
  const vill = foljBetydelse(lage)
  if (!vill || vill.kind !== 'attitude') return null
  const ja = foljKort(lage, 'attitude', true)
  const nej = foljKort(lage, 'attitude', false)
  if (!ja || !nej || lika(ja, nej)) return null
  const kort = t1.cards[i].card
  if (!lika(kort, vill.hogt ? ja : nej)) return null
  return { card: kort, uppmuntrar: vill.hogt }
}

export const SPELTRANINGSTEMAN: Speltraningstema[] = TEMAN.map(
  ({ id, titel, beskrivning, intro, paragraf, halvvags }) => ({ id, titel, beskrivning, intro, paragraf, halvvags }),
)

export function speltraningstema(id: string): Speltraningstema | undefined {
  return SPELTRANINGSTEMAN.find((t) => t.id === id)
}

const temaDef = (id: string) => TEMAN.find((t) => t.id === id)

/** Prövar ett färdigt spelläge mot ett tema (används av testerna). */
export function uppgiftIStallning(
  temaId: string,
  state: PlayState,
  calls: ResolvedCall[],
  deal?: Deal,
  rng?: () => number,
): Speluppgift | null {
  const t = temaDef(temaId)
  if (!t || state.toAct !== 'S') return null
  const m = t.hitta(state, calls, rng)
  if (!m) return null
  return {
    ...m,
    tema: temaId,
    deal: deal ?? { id: 'lage', dealer: 'W', vulnerability: 'none', board: 1, hands: state.hands },
    calls,
    kontrakt: state.contract,
    state,
  }
}

/** Attitydläget ur ett spelläge (bakåtkompatibelt namn för testerna). */
export function attitydUppgift(state: PlayState, calls: ResolvedCall[], deal?: Deal, rng?: () => number) {
  return uppgiftIStallning('attityd', state, calls, deal, rng)
}

/**
 * Ny giv i temat: motorn delar och bjuder tills rätt hand blir spelförare,
 * spelar sedan med bottarna på alla platser (Syd också) tills Syds ögonblick i
 * temat kommer — eller ger upp given efter temats sista stick.
 */
export function speltraningsgiv(
  temaId: string,
  rng: () => number = Math.random,
  maxForsok = 1500,
): Speluppgift | null {
  const t = temaDef(temaId)
  if (!t) return null
  for (let i = 0; i < maxForsok; i++) {
    const deal = dealRandom(rng)
    const calls = botAuction(deal)
    if (!calls) continue
    const kontrakt = contractFromCalls(calls)
    if (!kontrakt || !t.forare.includes(kontrakt.declarer)) continue
    let state = startPlay(deal, kontrakt)
    while (!isComplete(state) && state.completedTricks.length <= t.maxStick) {
      if (t.avbryt?.(state)) break
      if (state.toAct === 'S') {
        const u = uppgiftIStallning(temaId, state, calls, deal, rng)
        if (u) return u
      }
      state = playCard(state, botCardSmartReasoned(state, state.toAct, calls, { rng }).card)
    }
  }
  return null
}

/** Bedöm Syds kort mot facit (botens kort) — tre utfall. */
export function bedomKort(u: Speluppgift, kort: Card): Bedomning {
  return temaDef(u.tema)!.bedom(u, kort)
}

/** Bakåtkompatibelt namn (attitydtestet). */
export const bedomAttityd = bedomKort
