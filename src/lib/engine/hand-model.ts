// Hand-modellen (docs/bot-hjarna.md, Steg 2 – ryggraden i bottens "läsa bordet").
// TOLKAR auktionen till STRUKTURERADE tal: för varje plats ett HP-SPANN + ett
// LÄNGD-spann per färg (och kända renonser), i stället för den prosa
// `auction-interpret.ts` ger. Det här är enkeldummy-inferensen: räkna de 40
// HP:na och fördelningen ur vad varje plats visat/förnekat.
//
// Del 1: HP-liggaren (öppnarens spann + passad hand + renonser).
// Del 2: FÄRGLÄNGDER ur naturliga bud – konservativa GOLV som aldrig kan vara
// fel: öppning 1♥/1♠ → 5+, 1♣/1♦ → 3+, 1NT/2NT → balanserat (2–5/färg), ny
// naturlig färg → 4+, rebjuden färg → 6+, känd renons → 0.
// Del 3 (denna): svaga/spärr-öppningar (svag tvåa 4–11 hp + 6-färg, spärr ≤11
//   + 6-färg, stark 2♣ = inget säkert golv) och SVARARENS HP-golv i en ostörd,
//   opassad sekvens: 1-lägessvar (ny färg) → 6+, 2/1 utgångskrav → 12+.
// Modellen KONSUMERAS ännu inte av botten; det gör Monte Carlo i Steg 3.
//
// SENARE: inklivsspann, superstark/skev 2♣-form, och skärpning ur redan spelade
// kort (exakt återstående längd) – det sistnämnda hör hemma i Monte Carlo-
// samplaren (Steg 3), som delar ut bara osedda kort med renons/antal som grind.

import type { Card, Rank, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'

const CONTRACT_BID = /^([1-7])(C|D|H|S|NT)$/
const SEATS: Seat[] = ['N', 'E', 'S', 'W']
const SUITS: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const STRAIN_SUIT: Record<string, Suit | undefined> = {
  C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades', NT: undefined,
}
const PARTNER: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' }
const SIDE: Record<Seat, 'NS' | 'EW'> = { N: 'NS', S: 'NS', E: 'EW', W: 'EW' }
/** Praktiskt tak för en hand (en plats kan aldrig ha alla 40 hp). */
const HCP_CEIL = 37

export interface Range {
  min: number
  max: number
}

/** Max honnörspoäng i EN färg (A+K+D+kn = 4+3+2+1). */
const SUIT_HCP_CEIL = 10

/**
 * En LÄST följemarkering (§8.5): kortet en motspelare lade när den följde färg,
 * och allt som behövs för att fråga "skulle den här handen ha lagt det kortet?"
 * (`markeringStammer` i signal-decode.ts). Bara öppen information: kortet, läget
 * i sticket och korten som fallit — aldrig en dold hand.
 */
export interface Markeringslasning {
  /** Kortet som lades (färgen = den ledda färgen). */
  card: Card
  kind: 'attitude' | 'count'
  /** Platsens egna kort i färgen från TIDIGARE stick (borta ur innehavet då). */
  tidigare: Card[]
  /** Alla kort som spelats före det här kortet. */
  spelade: Card[]
  /** Partnerns vinnande kort i färgen som markeringen måste ligga under, annars null. */
  under: Rank | null
  trumfkontrakt: boolean
  /** Sant när den ledda färgen är trumffärgen. */
  trumfFargen: boolean
  /** Kortet som spelades ut i sticket. */
  utspel: Rank
}

/** Vad auktionen (+ spelet) ärligt säger om EN plats hand. */
export interface SeatConstraint {
  hcpMin: number
  hcpMax: number
  /** Längd-spann per färg (default 0–13). */
  length: Record<Suit, Range>
  /** Honnörspoäng-spann per färg (default 0–10). Skärps av signalavkodning
   *  (t.ex. honnörsutspel → utspelaren håller den touchérande honnören). */
  suitHcp: Record<Suit, Range>
  /** Färger platsen bevisat sig sakna (t.ex. via show-out under spelet). */
  voids: Set<Suit>
  /** Löfte i POÄNG för ursprungshanden: max(hp, startpoäng) ≥ detta. Systemet
   *  öppnar 1 i färg på `hp ≥ 12 ELLER startpoäng ≥ 12` (openings.ts) — en bra
   *  11:a och t.o.m. 7 hp / 12 TP öppnar, så ett rått hp-golv vore oärligt mot
   *  vårt eget system (MC-urfallet fix 1, 2026-08-13). Sänkt i 3:e hand (10 —
   *  lättöppning) och 4:e hand (9 — regeln om 15). */
  minPoints?: number
  /** Lästa följemarkeringar (attityd/räkning) — mjuk inferens: samplaren stryker
   *  händer som skulle ha markerat tvärtom, och släpper kravet om inget läge går ihop. */
  markeringar?: Markeringslasning[]
}

export type HandModel = Record<Seat, SeatConstraint>

function fresh(): SeatConstraint {
  const length = {} as Record<Suit, Range>
  const suitHcp = {} as Record<Suit, Range>
  for (const s of SUITS) {
    length[s] = { min: 0, max: 13 }
    suitHcp[s] = { min: 0, max: SUIT_HCP_CEIL }
  }
  return { hcpMin: 0, hcpMax: HCP_CEIL, length, suitHcp, voids: new Set() }
}

interface ParsedBid {
  level: number
  strain: string
}
function parse(bid: string): ParsedBid | null {
  const m = CONTRACT_BID.exec(bid)
  return m ? { level: Number(m[1]), strain: m[2] } : null
}

/**
 * Bygger hand-modellen ur budföljden. `voids` (från `card-counting.shownVoids`)
 * kan skjutas in för att lägga till kända renonser från spelet.
 */
export function buildHandModel(
  calls: ResolvedCall[],
  opts: { voids?: Record<Seat, Set<Suit>> } = {},
): HandModel {
  const model: HandModel = { N: fresh(), E: fresh(), S: fresh(), W: fresh() }

  // Öppnaren = den första platsen som gör ett kontraktsbud. Dess HP-spann OCH
  // form (naturlig färg / balanserad sang) är de säkraste inferenserna.
  const openerIdx = calls.findIndex((c) => CONTRACT_BID.test(c.bid))
  if (openerIdx >= 0) {
    const opener = calls[openerIdx]
    const p = parse(opener.bid)!
    // Alla bud före öppningen är per definition pass → openerIdx = antal pass
    // före = öppnarens position i varvet minus ett (styr lättöppningsgolven).
    applyOpening(model[opener.seat], p.level, p.strain, openerIdx + 1)
  }

  // Passad hand: första budet är pass UTAN kontraktsbud före → < 12 hp.
  for (const seat of SEATS) {
    const firstIdx = calls.findIndex((c) => c.seat === seat)
    if (firstIdx < 0 || calls[firstIdx].bid !== 'P') continue
    const contractBefore = calls.slice(0, firstIdx).some((c) => CONTRACT_BID.test(c.bid))
    if (!contractBefore) model[seat].hcpMax = Math.min(model[seat].hcpMax, 11)
  }

  // Svararens HP-golv i en OSTÖRD, OPASSAD 1-lägessekvens (del 3). Endast över
  // en 1-i-färg-öppning: 1-lägessvar (ny färg) = 6+, 2/1 (ny färg på 2-läget,
  // lägre än öppningsfärgen) = utgångskrav 12+.
  if (openerIdx >= 0) {
    const openerSeat = calls[openerIdx].seat
    const op = parse(calls[openerIdx].bid)!
    if (op.strain !== 'NT' && op.level === 1) {
      const responder = PARTNER[openerSeat]
      const respIdx = calls.findIndex((c, idx) => idx > openerIdx && c.seat === responder)
      const firstRespIdx = calls.findIndex((c) => c.seat === responder)
      if (respIdx >= 0 && firstRespIdx === respIdx) {
        const rp = parse(calls[respIdx].bid)
        const contested = calls
          .slice(openerIdx + 1, respIdx)
          .some((c) => SIDE[c.seat] !== SIDE[openerSeat] && CONTRACT_BID.test(c.bid))
        if (rp && rp.strain !== 'NT' && !contested) {
          if (rp.level === 1) hcpFloor(model[responder], 6)
          else if (rp.level === 2 && suitRank(rp.strain) < suitRank(op.strain)) hcpFloor(model[responder], 12)
        }
      }
    }
  }

  // Färglängder ur naturliga färgbud (öppningen redan hanterad ovan).
  calls.forEach((c, i) => {
    if (i === openerIdx) return
    const p = parse(c.bid)
    if (!p) return
    const suit = STRAIN_SUIT[p.strain]
    if (!suit) return // sang säger inget om en enskild färg här
    const prior = calls.slice(0, i)
    // Felrapport #163/#162: KONSTGJORDA färgbud lovar inte den bjudna färgen.
    // Överföringen över partnerns 1NT/2NT-öppning (2♦/2♥, 3♦/3♥ efter pass)
    // visar fem kort i färgen OVANFÖR; Michaels-cuen (direkt 2 i deras
    // öppningsfärg) visar 5-5: båda högfärgerna över en lågfärg, den andra
    // högfärgen över en högfärg. Läses ur auktionens form — gäller även
    // människans bud, som saknar regelnamn.
    const konst = konstgjordLangd(calls, i, openerIdx)
    if (konst) {
      for (const s of konst) lenMin(model[c.seat], s, 5)
      return
    }
    if (bidSuitBefore(c.seat, suit, prior)) {
      // MC-urfallet fix 4 (2026-08-13): ett TVINGAT/billigaste återbud lovar
      // ingen sjätte kort — det lovar bara det förra budet lovade (svar på
      // negativ X = öppningens 5+; cue-tvångets lägsta/hoppande återbud =
      // cue-svarets 4). Samma mönster som S3:s cue-fix: läs regelnamnet.
      if (!forcedRebid(c.rule)) lenMin(model[c.seat], suit, 6) // frivilligt rebud → extra längd
    } else if (partnerBidSuit(c.seat, suit, prior) || opponentBidSuit(c.seat, suit, prior)) {
      // höjning av partnerns färg / cue i motståndarnas → ingen egen längd-inferens
    } else {
      lenMin(model[c.seat], suit, overcallLength(c.rule) ?? 4) // ny naturlig färg → 4+ (inkliv: 5+/6+)
    }
  })

  // Kända renonser: hård fakta som slår budinferensen (längd exakt 0).
  if (opts.voids) {
    for (const seat of SEATS) {
      for (const s of opts.voids[seat]) {
        model[seat].voids.add(s)
        model[seat].length[s] = { min: 0, max: 0 }
      }
    }
  }

  for (const seat of SEATS) clampFloor(model[seat])
  return model
}

/** Färgerna ett konstgjort färgbud lovar fem kort i (överföring / Michaels),
 *  eller null om budet läses naturligt. Se anropet i `buildHandModel`. */
function konstgjordLangd(calls: ResolvedCall[], i: number, openerIdx: number): Suit[] | null {
  if (openerIdx < 0) return null
  const opener = calls[openerIdx]
  const op = parse(opener.bid)!
  const c = calls[i]
  const p = parse(c.bid)!
  // Bara platsens FÖRSTA bud, direkt efter öppningen (i = öppningen + 1 eller + 2).
  if (calls.slice(0, i).some((x) => x.seat === c.seat && x.bid !== 'P')) return null
  if (op.strain === 'NT' && (op.level === 1 || op.level === 2)) {
    if (c.seat !== PARTNER[opener.seat] || i !== openerIdx + 2 || calls[openerIdx + 1].bid !== 'P') return null
    if (p.level !== op.level + 1) return null
    if (p.strain === 'D') return ['hearts']
    if (p.strain === 'H') return ['spades']
    return null
  }
  if (op.level === 1 && op.strain !== 'NT' && i === openerIdx + 1 && p.level === 2 && p.strain === op.strain) {
    if (op.strain === 'C' || op.strain === 'D') return ['hearts', 'spades']
    return [op.strain === 'H' ? 'spades' : 'hearts']
  }
  return null
}

/** Öppningsbudets HP-spann + form. Del 1/2: 1NT/2NT/1-i-färg (säkra).
 *  `seatOrder` = öppnarens position i varvet (1–4). */
function applyOpening(c: SeatConstraint, level: number, strain: string, seatOrder = 1): void {
  if (strain === 'NT') {
    if (level === 1) narrowHcp(c, 15, 17)
    else if (level === 2) narrowHcp(c, 20, 21)
    // Balanserad → ingen kort/renons: varje färg 2–5.
    if (level === 1 || level === 2) for (const s of SUITS) narrowLen(c, s, 2, 5)
    return
  }
  const suit = STRAIN_SUIT[strain]!
  if (level === 1) {
    // Löftet är i POÄNG, inte rå hp (öppningsvillkoret i openings.ts är
    // `hp ≥ 12 ELLER startpoäng ≥ 12`): ett rått hp-golv 12 uteslöt sanna,
    // systemriktiga händer (7 hp / 12 TP, bra 11:or) och gjorde Monte-Carlo-
    // samplingen omöjlig (MC-urfallet fix 1). 3:e hand kan lättöppna 1M på
    // 10–11 hp, 4:e hand öppnar på regeln om 15 från 9 hp → lägre golv där.
    c.hcpMax = Math.min(c.hcpMax, 21)
    // Högfärgsöppningen i hand 1–2 lovar 11+ (ägarbeslut 2026-11-13, #121:
    // 11 hp + femkorts högfärg öppnar alltid), lågfärgsöppningen 12+.
    const major = suit === 'hearts' || suit === 'spades'
    c.minPoints = Math.max(c.minPoints ?? 0, seatOrder === 3 ? 10 : seatOrder === 4 ? 9 : major ? 11 : 12)
    // 2/1: högfärgsöppning 5+, minoröppning 3+ (better minor).
    lenMin(c, suit, suit === 'hearts' || suit === 'spades' ? 5 : 3)
    return
  }
  if (level === 2) {
    // Stark 2♣ är artificiell → inget säkert HP/längd-golv. Svag tvåa (2♦/2♥/2♠)
    // = 4–11 hp, 6-korts färg.
    if (strain === 'C') return
    narrowHcp(c, 4, 11)
    lenMin(c, suit, 6)
    return
  }
  if (level === 3) {
    // Spärröppning: förnekar öppningsstyrka (≤ 11), lång färg (6+).
    c.hcpMax = Math.min(c.hcpMax, 11)
    lenMin(c, suit, 6)
  }
  // 4-läget och högre: kan vara spärr ELLER stark → inget säkert golv (senare).
}

/** Regelnamn vars färg-återbud är TVINGADE/billigaste (lovar ingen extra längd):
 *  svaret på negativ dubbling (5+ ur öppningen), tvångssvaren, och cue-tvångets
 *  starka återbud med parentes-gradering (lägsta/utgångskrav — 4-kortsfärgen ur
 *  cue-svaret). Det oparentesade "starkt återbud" (17+ X-then-bid, F6) är ett
 *  FÖRSTA färgbud och når aldrig hit. */
function forcedRebid(rule: string | undefined): boolean {
  if (rule === undefined) return false
  return (
    rule.startsWith('svar på negativ dubbling') ||
    rule.startsWith('tvångssvar') ||
    rule.startsWith('starkt återbud (') ||
    // Öppnarens tävlande/utpassningsrebud märkt "egen 5+ färg" lovar fem, inte
    // sex (frö 20260731 sedan experternas negativa dubbling 2026-10-08: Syd
    // dubblar inte längre på 8 hp, Nord rebjuder 2♠ i utpassningssits på AKJ76).
    rule.includes('(egen 5+ färg)')
  )
}

/** Inklivets längdlöfte ur regelnamnet (avblockeringen 2026-10-10: Syd måste
 *  veta att 1♠-inklivet är femkortsfärg för att räkna spadern). Enkelt/naturligt
 *  inkliv = 5+, svagt hoppinkliv = 6+. Okänd regel → null (4+-golvet gäller). */
function overcallLength(rule: string | undefined): number | null {
  if (rule === 'enkelt inkliv' || rule === 'naturligt inkliv') return 5
  if (rule === 'hoppinkliv') return 6
  return null
}

function bidSuitBefore(seat: Seat, suit: Suit, prior: ResolvedCall[]): boolean {
  return prior.some((c) => c.seat === seat && STRAIN_SUIT[parse(c.bid)?.strain ?? ''] === suit)
}
function partnerBidSuit(seat: Seat, suit: Suit, prior: ResolvedCall[]): boolean {
  return prior.some((c) => c.seat === PARTNER[seat] && STRAIN_SUIT[parse(c.bid)?.strain ?? ''] === suit)
}
function opponentBidSuit(seat: Seat, suit: Suit, prior: ResolvedCall[]): boolean {
  return prior.some((c) => SIDE[c.seat] !== SIDE[seat] && STRAIN_SUIT[parse(c.bid)?.strain ?? ''] === suit)
}

/** Rank för en färg-strain (C<D<H<S), för att känna igen 2/1 (lägre än öppningen). */
function suitRank(strain: string): number {
  return 'CDHS'.indexOf(strain)
}
function narrowHcp(c: SeatConstraint, min: number, max: number): void {
  c.hcpMin = Math.max(c.hcpMin, min)
  c.hcpMax = Math.min(c.hcpMax, max)
}
/** Höj bara HP-golvet (utan att röra taket). */
function hcpFloor(c: SeatConstraint, min: number): void {
  c.hcpMin = Math.max(c.hcpMin, min)
}
/** Höj längd-golvet i en färg (exporterad för signalavkodningen). */
export function lenMin(c: SeatConstraint, suit: Suit, min: number): void {
  c.length[suit].min = Math.max(c.length[suit].min, min)
}
/** Höj honnörspoäng-golvet i en färg (exporterad för signalavkodningen). */
export function suitHcpFloor(c: SeatConstraint, suit: Suit, min: number): void {
  c.suitHcp[suit].min = Math.max(c.suitHcp[suit].min, min)
}
/** Sänk honnörspoäng-TAKET i en färg (exporterad för signalavkodningen –
 *  t.ex. en avskräckande attitydmarkering förnekar dam+ i färgen). */
export function suitHcpCeil(c: SeatConstraint, suit: Suit, max: number): void {
  c.suitHcp[suit].max = Math.min(c.suitHcp[suit].max, max)
}
function narrowLen(c: SeatConstraint, suit: Suit, min: number, max: number): void {
  c.length[suit].min = Math.max(c.length[suit].min, min)
  c.length[suit].max = Math.min(c.length[suit].max, max)
}
/** Håll golv <= tak för både HP och längder (skydd mot motstridiga inferenser). */
function clampFloor(c: SeatConstraint): void {
  if (c.hcpMin > c.hcpMax) c.hcpMin = c.hcpMax
  for (const s of SUITS) {
    if (c.length[s].min > c.length[s].max) c.length[s].min = c.length[s].max
    if (c.suitHcp[s].min > c.suitHcp[s].max) c.suitHcp[s].min = c.suitHcp[s].max
  }
}
