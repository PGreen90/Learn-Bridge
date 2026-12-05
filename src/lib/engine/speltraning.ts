// MOTORDRIVEN SPELTRÄNING (NU 2026-12-04, "Träna utspel och markeringar").
//
// Samma princip som budträningen (traning.ts): ett TEMA är ett spelläge, motorn
// delar och bjuder slumpgivar tills Syd hamnar i läget, och FACIT är botens
// eget kort (`botCardSmartReasoned`) med dess egen förklaring. Då lär träningen
// per konstruktion ut exakt det bottarna spelar — och den tar aldrig slut.
//
// Första temat: ATTITYD PÅ PARTNERNS UTSPEL (§8.1). Väst är spelförare, så Nord
// spelar ut, träkarlen (Öst) lägger sitt kort och Syd följer som tredje hand.
// Läget räknas bara när boten själv markerar attityd (inte när den måste ta
// sticket eller saknar val).
//
// Bedömningen har tre utfall (ägarbeslut 2026-12-04 "rätt färg räcker
// halvvägs"; vid attityd följer man alltid färg, så halvvägsnivån blir RÄTT
// BUDSKAP): botens kort = rätt · samma budskap med ett annat kort = halvvägs ·
// motsatt budskap, ett otydligt mellankort eller att ta sticket = fel.
//
// Ärlig inferens: facit räknas ur Syds hand + auktionen + korten som syns
// (det är vad boten läser).

import type { Card, Deal, Rank, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { contractFromCalls } from './auction-contract'
import { dealRandom } from './deal'
import { currentWinner, playCard, startPlay, type Contract, type PlayState } from './play'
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
}

export const SPELTRANINGSTEMAN: Speltraningstema[] = [
  {
    id: 'attityd',
    titel: 'Attityd på partnerns utspel',
    beskrivning: 'Partnern spelar ut. Uppmuntra eller avskräck — och med vilket kort?',
    intro:
      'Högt kort uppmuntrar, lågt avskräcker. Uppmuntra med dam eller bättre i färgen, med dubbelton i ett trumfkontrakt (stöldchans) och med fyra kort eller fler i sang när partnern spelat ut en honnör eller tia. Ta aldrig över partnerns vinnande kort, och offra inte ett kort som kan bli ett stick.',
    paragraf: '§8.1 Signaler — högt uppmuntrar',
  },
]

export function speltraningstema(id: string): Speltraningstema | undefined {
  return SPELTRANINGSTEMAN.find((t) => t.id === id)
}

/** Ett läge att träna på: given, budgivningen och sticket så här långt. */
export interface Speluppgift {
  deal: Deal
  calls: ResolvedCall[]
  kontrakt: Contract
  /** Spelläget när Syd ska lägga ett kort (Nords utspel + träkarlens kort ligger). */
  state: PlayState
  /** Botens kort i läget, med dess egen förklaring. */
  facit: { card: Card; reason: string }
  /** Facits budskap: uppmuntrar (högt) eller avskräcker (lågt). */
  uppmuntra: boolean
  /** Kortet boten hade lagt för att uppmuntra respektive avskräcka. */
  ja: Card
  nej: Card
}

const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
const rv = (r: Rank) => RANKS.indexOf(r)
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const visa = (k: Card) => `${SYM[k.suit]}${k.rank}`
const lika = (a: Card, b: Card) => a.suit === b.suit && a.rank === b.rank

/**
 * Attitydläget ur ett spelläge där Syd ska följa partnerns utspel, eller null
 * om läget inte är en attitydmarkering för boten (den tar sticket, saknar val,
 * eller båda budskapen bärs av samma kort).
 */
export function attitydUppgift(
  state: PlayState,
  calls: ResolvedCall[],
  deal?: Deal,
  rng?: () => number,
): Speluppgift | null {
  if (state.toAct !== 'S' || state.completedTricks.length > 0) return null
  if (state.currentTrick[0]?.seat !== 'N') return null
  // Träkarlen ska ha följt färg: stjäl den (eller sakar) handlar läget om annat
  // än attityd — då är partnerns fortsättning redan avgjord av träkarlen.
  const ledd = state.currentTrick[0].card.suit
  if (state.currentTrick[1]?.card.suit !== ledd) return null
  const lage = foljLageFor(state, 'S')
  if (!lage) return null
  const vill = foljBetydelse(lage)
  if (!vill || vill.kind !== 'attitude') return null
  const ja = foljKort(lage, 'attitude', true)
  const nej = foljKort(lage, 'attitude', false)
  if (!ja || !nej || lika(ja, nej)) return null
  const bot = botCardSmartReasoned(state, 'S', calls, rng ? { rng } : {})
  // Facit måste vara själva markeringen — inte ett kort boten valde av annat skäl.
  if (!bot.reason.startsWith('Markering (§8.1): jag lägger')) return null
  if (!lika(bot.card, vill.hogt ? ja : nej)) return null
  return {
    deal: deal ?? { id: 'lage', dealer: 'W', vulnerability: 'none', board: 1, hands: state.hands },
    calls,
    kontrakt: state.contract,
    state,
    facit: { card: bot.card, reason: bot.reason },
    uppmuntra: vill.hogt,
    ja,
    nej,
  }
}

/**
 * Ny giv i temat: motorn delar och bjuder tills Väst blir spelförare, spelar
 * Nords utspel och träkarlens kort, och prövar om Syds läge passar temat.
 */
export function speltraningsgiv(
  temaId: string,
  rng: () => number = Math.random,
  maxForsok = 1500,
): Speluppgift | null {
  if (!speltraningstema(temaId)) return null
  for (let i = 0; i < maxForsok; i++) {
    const deal = dealRandom(rng)
    const calls = botAuction(deal)
    if (!calls) continue
    const kontrakt = contractFromCalls(calls)
    if (!kontrakt || kontrakt.declarer !== 'W') continue
    let state = startPlay(deal, kontrakt)
    state = playCard(state, botCardSmartReasoned(state, 'N', calls, { rng }).card)
    state = playCard(state, botCardSmartReasoned(state, 'E', calls, { rng }).card)
    const u = attitydUppgift(state, calls, deal, rng)
    if (u) return u
  }
  return null
}

export type Betyg = 'ratt' | 'budskap' | 'fel'
type Budskap = 'ja' | 'nej' | 'otydligt'

/**
 * Vad ett kort säger, läst som partnern läser det — på valören: närmare botens
 * uppmuntrarkort = ja, närmare avskräckarkortet = nej, lika långt till båda =
 * otydligt (♥7 ur 9-7-5: partnern kan inte avgöra om kortet är högt eller lågt).
 */
function budskap(u: Speluppgift, kort: Card): Budskap {
  const tillJa = Math.abs(rv(kort.rank) - rv(u.ja.rank))
  const tillNej = Math.abs(rv(kort.rank) - rv(u.nej.rank))
  return tillJa < tillNej ? 'ja' : tillNej < tillJa ? 'nej' : 'otydligt'
}

/** Bedöm Syds kort mot facit (botens kort). */
export function bedomAttityd(u: Speluppgift, kort: Card): { betyg: Betyg; text: string } {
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
  const ord = (ja: boolean) => (ja ? 'uppmuntrar' : 'avskräcker')
  const sager = budskap(u, kort)
  if (sager === 'otydligt') {
    return {
      betyg: 'fel',
      text: `${visa(kort)} är ett mellankort — partnern kan inte avgöra om det är högt eller lågt. rebidz ${ord(u.uppmuntra)} tydligt med ${visa(facit)}.`,
    }
  }
  if ((sager === 'ja') === u.uppmuntra) {
    return {
      betyg: 'budskap',
      text: `Du ${ord(u.uppmuntra)} som rebidz, men rebidz lägger ${visa(facit)}: ${
        u.uppmuntra
          ? 'det tydligaste höga kortet som inte kan kosta ett stick.'
          : 'det lägsta kortet, så att budskapet blir tydligt.'
      }`,
    }
  }
  return {
    betyg: 'fel',
    text: `Ditt kort ${ord(sager === 'ja')}, men rebidz ${ord(u.uppmuntra)} — med ${visa(facit)}.`,
  }
}
