// Kopplar in slamverktygen (slam.ts) i en VÄXANDE auktion — ÄRLIGT.
//
// ÄGARBESLUT 2026-07-07 ("ärliga slamportar"): varje budbeslut fattas på
// bjudarens EGEN hand + vad partnern VISAT via buden (intervall/löften), ALDRIG
// på partnerns faktiska kort. Bottarna får missa eller felbedöma en slam — de
// ska följa ett korrekt mänskligt system. Kaptenen (svararen) räknar sin egen
// hand mot partnerns visade MINIMUM:
//
//   egen + visat minimum ≥ 33   → DRIV: 4NT RKC direkt
//   egen + visat minimum 31–32  → INBJUDAN (om läget har ett inbjudningsbud):
//                                 partnern accepterar med mer än blott minimum
//   annars                      → null (den vanliga auktionen står kvar)
//
// Ess-/kungsvaren är ärliga (svararens egen hand). Kaptenen HÄRLEDER partnerns
// nyckelkort ur svaret + sin egen hand. 1430-svarens inbyggda tvetydighet
// (5♣ = 1 eller 4, 5♦ = 0 eller 3) löses så här:
//   1. egen hand: omöjliga alternativ stryks (summan kan aldrig överstiga 5),
//   2. mänsklig inferens: har partnern visat 15+ antas det HÖGA alternativet
//      (en stark hand är i praktiken aldrig nyckelkortslös),
//   3. annars antas det LÅGA och kaptenen stannar i 5-trumf — partnern som
//      faktiskt satt med det höga antalet RÄTTAR då själv upp till 6
//      (klassisk mänsklig mekanik: "med 3, bjud vidare över stoppbudet").
//
// Cue-ronden (§6.2) är ÅTERINFÖRD (ägarbeslut 2026-08-03, river 2026-07-07):
// när UTGÅNG är etablerad (`SlamContext.gameForcing`) cue-bjuder motorn kontroller
// under utgång FRITT (gratis — inget att förlora), och flyttar poängomdömet till
// beslutet att gå FÖRBI utgången (4NT RKC). Ärligt: varje hand cue:ar sina EGNA
// kontroller och läser partnerns visade (ingen tjuvkiks-gate). Se cueSlamAuction.
// Cue-bud TILLKOMMER bara — saknar kaptenen en gratis cue står de gamla vägarna
// (driv 33+ / inbjudan 31–32) kvar oförändrade.

//
// MOTORBYTET etapp 3 familj 5 (2026-09-05): slamutredningen PER STOL. Varje
// tur i en slamsekvens tas ur EN hand + vad auktionen visat: `slamTurn(role,
// hand, setup, sofar)` ger nästa bud för stolen `role` givet uppsättningen
// (trumf + kaptenens kontext, allt ur auktionen) och sekvensens bud hittills.
// Beslutstabellen (`auction-decide.ts`, raden *slam*) anropar den vid bordet,
// och sedan familj 6 (2026-09-05) går även manusets ostörda linje genom
// tabellen — ingen tur ser den andra handen. `slamInvestigation`/
// `exclusionInvestigation`/`mssMinorFitContinuation` (`playSlam`) är kvar
// BARA som tvåhandsförare åt facit-testerna; ingen motorkod anropar dem.

import type { Hand, Suit } from '../../types/bridge'
import { bergenPoints, dummyPoints, wastedHonorsOppositeShortness } from './evaluation'
import { hasRealControl, hcp, lengths } from './hand'
import { splinterShortSuits } from './responses'
import {
  exclusionKeycards,
  hasTrumpQueen,
  keycards,
  queenAskBid,
  respondToExclusion,
  respondToKingAsk,
  respondToQueenAsk,
  respondToRKC,
  slamValEfterSvar,
} from './slam'
import { markeraRkcAvsikt } from './rkc-avsikt'
import { tx, type Flersprak } from '../../i18n/tx'

const LETTER: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const SUIT_OF_LETTER_: Record<string, Suit> = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' }

/** Budets rang i stegen (1♣=0 … 7NT=34) så vi kan jämföra om ett bud är lagligt (högre). */
const STRAIN_ORDER = ['C', 'D', 'H', 'S', 'NT']
function bidRank(call: string): number {
  const m = call.match(/^([1-7])(C|D|H|S|NT)$/)
  if (!m) return -1 // Pass/X/XX – ingen nivå
  return (parseInt(m[1], 10) - 1) * 5 + STRAIN_ORDER.indexOf(m[2])
}

/** Stolen i en slamsekvens: kaptenen är alltid svararen, partnern öppnaren. */
export type SlamRole = 'öppnare' | 'svarare'
const CAPTAIN: SlamRole = 'svarare'
const other = (r: SlamRole): SlamRole => (r === 'svarare' ? 'öppnare' : 'svarare')

/** Ett extra steg i slamutredningen, med roll i stället för plats (sätts i buildAuction). */
export interface SlamTurn {
  role: SlamRole
  call: string
  rule: string
  explanation: string
}

/** Ett bud i den pågående slamsekvensen, som det syns i auktionen (bara vår sidas kontraktsbud; passen är underförstådda). */
export interface SlamBid {
  role: SlamRole
  call: string
}

/** Vad kaptenen VET om partnern ur auktionen (aldrig partnerns kort). */
export interface SlamContext {
  /** Undre gränsen i partnerns visade intervall (t.ex. 12 för 1NT-återbudet, 16 för hopphöjning). */
  partnerMin: number
  /** Inbjudningsbudet i kanske-zonen (t.ex. '5H' eller '4C'). Utelämnas = ingen inbjudan möjlig i läget. */
  inviteCall?: string | null
  /** Är UTGÅNG redan etablerad (GF)? Då är cue-bud under utgång GRATIS (§6.2) —
   *  motorn cue:ar kontroller utan poänggräns och flyttar omdömet till beslutet
   *  att gå FÖRBI utgången (ägarbeslut 2026-08-03). Utelämnat/false = gammalt
   *  beteende (inbjudan/driv på poäng, ingen cue). */
  gameForcing?: boolean
  /** Golv för cue-ronden (B13, 2026-08-07): cue-bud läggs bara STRIKT ÖVER det
   *  här budet. I minorfit-lägen är golvet '3NT' — under 3NT betyder nya färger
   *  STOPP-letande (§4.2), över 3NT kontrollbud — så budspråken aldrig krockar.
   *  Utelämnat = cue direkt över senaste budet (högfärgslägena). */
  cueFloor?: string
  /** Högsta tillåtna kontrollbud i cue-ronden (den allmänna regeln 2026-09-24:
   *  kontrollbud tillsvidare bara på 4-läget → '4S'). Utelämnat = upp till utgång. */
  cueTak?: string
  /** Kaptensregelns golv för 4NT (standard 33). Över partnerns placerade utgång
   *  frågar man ess redan från 31 och avgör på svaren — ingen slaminbjudan där
   *  (ägarbeslut 2026-09-24: "4 ess och trumfdam är alltid slam"). */
  essfragaFran?: number
  /**
   * Kaptenen räknar BARA hp (inte stödpoäng) mot partnerns visade minimum —
   * §5.2 "Slam efter 1NT-återbudet": kaptenens egen 6+ högfärg eller 5+ i
   * öppnarens minor, visad via NMF (§5b beslut 1) — partnern har bara sagt
   * "sang", så kortfärger får inte lyfta värderingen (facit frö 20261317:
   * 15 hp 6-korts spader → 4♥ via NMF, inte slaminbjudan; motorbytet etapp 3
   * familj 4a, 2026-09-05).
   */
  hpOnly?: boolean
  /**
   * Som `hpOnly`, men bara för en kapten UTAN splintervärdig kortfärg
   * (ägarbeslut 2026-12-28, #193: Jacoby-svararen mot öppnarens 3M). En singel
   * A/K är redan räknad i hp och får inte också ge korthetspoäng; en liten
   * singel eller renons (14+ hp, för stark för splintern) räknas som vanligt.
   */
  hpUtanKortfarg?: boolean
  /**
   * En singel A/K i kaptenens hand ger inga korthetspoäng (ägarbeslut
   * 2026-12-31, detaljvalet i #193: principen gäller ALLA Jacoby-fortsättningar
   * i högfärg, inte bara mot öppnarens 3M). Kortet är redan räknat i hp och
   * drar ett stick i stället för att ge en stöld. Smalt: bara de poängen
   * stryks — dubbelton, liten singel, renons och längd räknas som vanligt.
   */
  singelHonnorUtanKorthet?: boolean
  /**
   * Kaptenens egen naturligt visade färg — ett bud där är en REBUD, aldrig
   * kaptenens första kontrollbud (§5b beslut 7, 2026-09-06: efter 2♣–3♦–3M är
   * 4♦ naturligt; trumfen sätts av ett kontrollbud i NY färg). Gäller bara det
   * trumfsättande första steget — i cue-ronden därefter är trumfen satt och
   * även egen färg ett kontrollbud (som efter reverse, beslut 3).
   */
  noCueIn?: Suit
  /**
   * Trumfen är INTE sidans senast bjudna färg (öppnarens första färg efter
   * reverse/hoppskift): ett naket 4NT skulle läsas i fel färg (§5b beslut 14,
   * 2026-09-06), så slamintresset visas bara med inbjudningsbudet, som
   * namnger trumfen — även i drivzonen (33+).
   */
  inviteOnly?: boolean
  /**
   * Kaptenen (svararen) har VISAT kortfärg här (tvetydig splinter + relä,
   * §4.1): partnern (öppnaren) nedvärderar K/D/J mittemot — "honnörer
   * mittemot partnerns kortfärg är slöseri" — när hen öppnar cue-ronden och
   * dömer inbjudningar (§5b beslut 4, 2026-09-07).
   */
  captainShort?: Suit
  /**
   * Cue-rondens driv FÖRBI utgången kräver full drivzon (33+), inte det
   * aggressivare 31 som gäller när partnern visat EXTRA (reverse, beslut 3).
   * Sätts när partnern bara visat MINIMUM (2/1 + kaptenens höjning av öppnarens
   * nya högfärg, live-prov 2026-09-11): då överbjöd ett cue-rond-driv på 31–32
   * (frö 20270216: 32 → 6♥ bet 2), eftersom kaptenens stödpoäng dubblerar
   * mittemot ett balanserat minimum.
   */
  strictDrive?: boolean
  /**
   * KÄNDA trumf i paret sett från kaptenen: egen längd + partnerns VISADE längd
   * (sätts av slamraden ur auktionen). Styr ägarens slamtabell (2026-10-02):
   * damen är säkrad på längd först vid 10, och fyra nyckelkort utan dam bjuder
   * lillslam med 8+. Sätts för BÅDA stolarna (svararen visar damen på tio kända
   * trumf). Utelämnat = egen längd + golvet 3.
   */
  knownTrumps?: number
  /**
   * Essfrågan RÄKNAS i den här färgen — den senast äkta bjudna, den partnern
   * läser 4NT i (ägarbeslut 2026-10-02) — medan kontraktet PLACERAS i
   * uppsättningens trumf (kaptenens egen långa högfärg efter hoppskift, #94).
   * Frågare och svarare räknar då samma nyckelkort. Ingen damfråga och ingen
   * kungfråga på den här vägen: svaren skulle gälla räknefärgen, inte kontraktet.
   */
  countIn?: Suit
  /**
   * KAPTENENS visade minimum, läst ur auktionen (8 efter ett positivt svar på
   * 2♣, 12 efter 2-över-1 …). Med det kan PARTNERN (öppnaren) tillämpa
   * kaptensregeln själv när hen saknar kontrollbud under utgång: egen hp +
   * detta 31+ → 4NT i stället för avslut (felrapport #189, ägarbeslut
   * 2026-12-23). Utelämnat = öppnaren tar aldrig över.
   */
  captainMin?: number
}

/**
 * Uppsättningen för en slamsekvens — allt ur AUKTIONEN: trumfen, budet som
 * stod när kaptenen fick ordet, kaptenens kontext (partnerns visade minimum
 * m.m.) och partnerns visade kortfärg. Kaptenen räknar sin hand mot
 * `ctx.partnerMin`; partnern dömer inbjudningar mot samma tal (det är hens
 * eget visade minimum).
 */
export interface SlamSetup {
  trump: Suit
  lastCall: string | undefined
  ctx: SlamContext
  partnerShort?: Suit
  /**
   * Partnern (öppnaren) öppnar cue-ronden — kaptenens första slambud var själva
   * trumfsättningen (billig höjning efter reverse, §5b beslut 3): öppnaren cue:ar
   * sin billigaste kontroll under utgång eller avslutar i utgång; därefter
   * fortsätter kaptenen som vanligt (cue tillbaka, 4NT, inbjudan, avslut).
   */
  partnerStarts?: boolean
}

/**
 * Kaptenens härledning av partnerns nyckelkort ur 1430-svaret + egen hand +
 * partnerns visade styrka. `certain` = entydigt (ingen gissning kvar).
 */
function partnerKeycardsFromAnswer(
  answerCall: string,
  ownKeycards: number,
  partnerMin: number,
): { assumed: number; low: number; high: number; certain: boolean } {
  const options =
    answerCall === '5C' ? [1, 4] : answerCall === '5D' ? [0, 3] : [2, 5] // 5H/5S = 2 eller 5
  const possible = options.filter((o) => ownKeycards + o <= 5)
  if (possible.length === 1) {
    return { assumed: possible[0], low: possible[0], high: possible[0], certain: true }
  }
  const low = Math.min(...possible)
  const high = Math.max(...possible)
  // Uteslutningsmetoden (ägarbeslut 2026-09-30, felrapport #94): har partnern
  // visat 16+ hp kan hen inte vara nyckelkortslös — '0 eller 3' ÄR 3, med
  // visshet (grunden för storslam). (Strikt går 19–24 hp utan ess att bygga av
  // KQJ-kombinationer, men det är så osannolikt att ägaren räknar det som
  // omöjligt.) 1-eller-4 förblir en inferens: ett ess med 16+ är fullt möjligt.
  if (low === 0 && partnerMin >= 16) return { assumed: 3, low: 3, high: 3, certain: true }
  // Mänsklig inferens: en visad 15+-hand är i praktiken aldrig nyckelkortslös →
  // anta det höga alternativet. (Gäller inte 2-eller-5: 5 är för extremt att anta.)
  const assumeHigh = partnerMin >= 15 && high <= 4
  return { assumed: assumeHigh ? high : low, low, high, certain: false }
}

/**
 * Spelar en slamsekvens till slut med två händer, tur för tur ur EN hand
 * (manusets förare): kaptenen börjar; sekvensen är slut när stolen i tur inte
 * har något bud (null) eller passar. null = kaptenen hade inget slamsteg alls.
 */
function playSlam(openerHand: Hand, responderHand: Hand, setup: SlamSetup): SlamTurn[] | null {
  const turns: SlamTurn[] = []
  let role: SlamRole = CAPTAIN
  for (let guard = 0; guard < 12; guard++) {
    const t = slamTurn(role, role === CAPTAIN ? responderHand : openerHand, setup, turns)
    if (!t) break
    turns.push(t)
    if (t.call === 'P') break
    role = other(role)
  }
  return turns.length ? turns : null
}

/**
 * Slamutredning efter en (tänkt) trumf — kaptenen är svararen. Returnerar de
 * extra buden (driv: 4NT → svar → placering; inbjudan: invit → partnerns svar),
 * eller null när kaptenens egen hand + partnerns visade minimum inte räcker
 * (då fortsätter den vanliga auktionen).
 */
export function slamInvestigation(
  openerHand: Hand,
  responderHand: Hand,
  trump: Suit,
  lastCall: string | undefined,
  ctx: SlamContext,
  partnerShortSuit?: Suit,
): SlamTurn[] | null {
  return playSlam(openerHand, responderHand, { trump, lastCall, ctx, partnerShort: partnerShortSuit })
}

/**
 * NÄSTA bud i slamsekvensen för stolen `role`, ur `hand` + uppsättningen +
 * sekvensens bud hittills (`sofar`, bara vår sidas kontraktsbud). null =
 * inget bud i sekvensen för den stolen just nu (sekvensen är slut, eller det
 * är inte stolens tur) — då tar den vanliga auktionen vid (pass).
 *
 * Faserna läses ur `sofar`:
 *  · tomt → kaptenens första steg (`slamCaptainFirstStep`);
 *  · kaptenens 4NT finns → essfrågan (§6.1): svar, placering, 5NT-kungfråga,
 *    stoppbudet och partnerns rättelse;
 *  · första budet är inbjudningsbudet → partnern dömer (§5.2);
 *  · annars cue-ronden (§6.2): båda visar billigaste nya kontroll under utgång,
 *    kaptenen avgör (4NT / utgång / pass), partnern stannar i utgång.
 */
export function slamTurn(role: SlamRole, hand: Hand, setup: SlamSetup, sofar: SlamBid[]): SlamTurn | null {
  const { trump, ctx } = setup
  // Partnern (INTE kaptenen) har ställt essfrågan — t.ex. den starka 2♣-öppnaren
  // som tar över efter svararens kontrollbud (felrapport #125: 2♣–2NT–3♦–4♠–4NT).
  // Slamsekvensen här känner bara kaptenens 4NT; förr lästes partnerns fråga som
  // ett bud i kontrollbudsronden och kaptenen "avslutade i utgång" (5♦ = såg ut
  // som svaret 0/3). Raden tiger: essfrågans stol-oberoende rader (*slam-forts*
  // svarar, *rkc-frågare* placerar) tar vid.
  if (sofar.some((b) => b.role !== CAPTAIN && b.call === '4NT')) return null
  if (setup.partnerStarts) {
    // Partnern öppnar cue-ronden (§5b beslut 3). Avslutar partnern direkt i
    // utgång fortsätter kaptenen som över vilken utgångsplacering som helst
    // (4NT med 33+, inbjudan med 31–32, annars pass).
    if (sofar.length === 0) return role === CAPTAIN ? null : partnerFirstStep(hand, setup)
    if (!isCueCall(sofar[0].call, trump)) {
      const t = slamTurn(role, hand, { ...setup, lastCall: sofar[0].call, partnerStarts: false }, sofar.slice(1))
      if (t) return t
      // Partnern avslutade i utgång och kaptenen har varken driv eller
      // inbjudan → uttryckligt pass ur slamraden (§5b beslut 12; förr föll
      // turen till det gamla lagret).
      if (role === CAPTAIN && sofar.length === 1) return { role: CAPTAIN, call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Partnern avslutade i utgång (${sofar[0].call}) och slamvärden saknas → pass.`, en: `Partner signed off in game (${sofar[0].call}) and slam values are lacking → Pass.` }) }
      return null
    }
  }
  if (sofar.length === 0) {
    return role === CAPTAIN ? slamCaptainFirstStep(hand, trump, setup.lastCall, ctx, setup.partnerShort) : null
  }
  if (sofar[sofar.length - 1].role === role) return null // inte min tur i sekvensen
  // Kaptenen avslutade direkt i utgång (5m efter mitt 4m, §5b beslut 16: utgången
  // står, inbjudan i lågfärgsfit ÄR kontrollbudet) → partnern passar uttryckligen.
  if (sofar.length === 1 && sofar[0].role === CAPTAIN && role !== CAPTAIN && sofar[0].call === gameCallFor(trump)) {
    return { role, call: 'P', rule: 'pass', explanation: tx({ sv: `Partnern avslutade i utgång (${sofar[0].call}) → pass.`, en: `Partner signed off in game (${sofar[0].call}) → Pass.` }) }
  }
  // Kaptenens kontrollbud ÖVER utgången i högfärgstrumf (1♣–1♥–3♥–4♠) passas
  // aldrig — men partnern hakar inte på: stannar i 5M, så budgivningen aldrig
  // tvingas över 5-läget (ägarbeslut 2026-09-24: vill kaptenen vidare frågar hen
  // hellre ess).
  const game0 = gameCallFor(trump)
  const c0 = sofar[0].call.match(/^([1-7])(C|D|H|S)$/)
  if (
    sofar.length === 1 && sofar[0].role !== role && (trump === 'hearts' || trump === 'spades') &&
    c0 && SUIT_OF_LETTER_[c0[2]] !== trump && bidRank(sofar[0].call) > bidRank(game0) && bidRank(sofar[0].call) < bidRank(`5${LETTER[trump]}`)
  ) {
    return { role, call: `5${LETTER[trump]}`, rule: 'cue: avslut', explanation: tx({ sv: `Partnerns kontrollbud över utgången (${sofar[0].call[0]}${SYM[SUIT_OF_LETTER_[c0[2]]]}) → 5${SYM[trump]} (stannar på 5-läget).`, en: `Partner's control bid above game (${sofar[0].call[0]}${SYM[SUIT_OF_LETTER_[c0[2]]]}) → 5${SYM[trump]} (stops at the five level).` }) }
  }
  const floor = role === CAPTAIN ? captainFloor(hand, trump, ctx, setup.partnerShort) : 0
  const askIdx = sofar.findIndex((b) => b.role === CAPTAIN && b.call === '4NT')
  if (askIdx >= 0) return rkcPhaseTurn(role, hand, trump, ctx, floor, sofar.slice(askIdx + 1))
  if (sofar[0].role === CAPTAIN && !!ctx.inviteCall && sofar[0].call === ctx.inviteCall) {
    return sofar.length === 1 && role !== CAPTAIN ? inviteAnswer(hand, trump, ctx) : null
  }
  return cuePhaseTurn(role, hand, setup, floor, sofar)
}

/**
 * Kaptenens EGEN värdering mot partnerns visade minimum: stödpoäng golvade vid
 * hp (ägarens TP-princip: form får LYFTA men aldrig sänka under hp). Har
 * partnern VISAT en kortfärg (Jacoby-kortfärgsrebud) nedvärderas egna K/D där —
 * det är ärlig information (kortheten är BJUDEN), FAS 4 punkt 18.
 */
function captainFloor(responderHand: Hand, trump: Suit, ctx: SlamContext, partnerShortSuit?: Suit): number {
  const wasted = partnerShortSuit ? wastedHonorsOppositeShortness(responderHand, partnerShortSuit) : 0
  const baraHp = ctx.hpOnly || (ctx.hpUtanKortfarg && splinterShortSuits(responderHand, trump).length === 0)
  const stod = dummyPoints(responderHand, trump).dummyPoints - (ctx.singelHonnorUtanKorthet ? singelHonnorKorthet(responderHand, trump) : 0)
  const captain = (baraHp ? hcp(responderHand) : Math.max(hcp(responderHand), stod)) - wasted
  return captain + ctx.partnerMin
}

/**
 * Korthetspoängen som `dummyPoints` ger för singel A/K utanför trumfen (3 med
 * fyra trumf, annars 2 — samma skala som där). Singel-dam räknas inte hit: den
 * är splintervärdig (`splinterShortSuits`) och drar sällan ett stick själv.
 */
function singelHonnorKorthet(hand: Hand, trump: Suit): number {
  const trumf = hand.filter((c) => c.suit === trump).length
  let avdrag = 0
  for (const s of ['spades', 'hearts', 'diamonds', 'clubs'] as const) {
    if (s === trump) continue
    const kort = hand.filter((c) => c.suit === s)
    if (kort.length === 1 && (kort[0].rank === 'A' || kort[0].rank === 'K')) avdrag += trumf >= 4 ? 3 : 2
  }
  return avdrag
}

const cueTurn = (role: SlamRole, cue: { call: string; suit: Suit }): SlamTurn => ({
  role,
  call: cue.call,
  rule: 'cue-bid',
  explanation: tx({ sv: `kontroll i ${SYM[cue.suit]} (ess, kung-dam, singel eller renons) → ${cue.call[0]}${SYM[cue.suit]}.`, en: `control in ${SYM[cue.suit]} (ace, king-queen, singleton or void) → ${cue.call[0]}${SYM[cue.suit]}.` }),
})
// Essfrågans avsikt bärs av markören (`rkc-avsikt.ts`), inte av texten:
// trumfvakten i auction-decide.ts läser färgen frågan räknas i och färgen
// kontraktet placeras i ur den. Objektet lämnas ut OFÖRÄNDRAT (ingen kopia)
// genom slamCaptainFirstStep/slamTurn/mssFirstStep, så markören följer med.
const rkcAskTurn = (ctx: SlamContext, trump: Suit): SlamTurn => markeraRkcAvsikt({
  role: 'svarare',
  call: '4NT',
  rule: '1430 RKC',
  explanation: ctx.countIn && ctx.countIn !== trump
    ? tx({ sv: `Slamzon mot partnerns visade ${ctx.partnerMin}+ → 4NT (frågar nyckelkort, ${SYM[ctx.countIn]} som trumf — den senast bjudna färgen; kontraktet placeras i ${SYM[trump]}).`, en: `Slam zone opposite partner's shown ${ctx.partnerMin}+ → 4NT (asks for keycards with ${SYM[ctx.countIn]} as trumps — the last suit bid; the contract is placed in ${SYM[trump]}).` })
    : tx({ sv: `Slamzon mot partnerns visade ${ctx.partnerMin}+ → 4NT (frågar nyckelkort, ${SYM[trump]} som trumf).`, en: `Slam zone opposite partner's shown ${ctx.partnerMin}+ → 4NT (asks for keycards with ${SYM[trump]} as trumps).` }),
}, { fråga: ctx.countIn && ctx.countIn !== trump ? ctx.countIn : trump, placera: trump })

/** Kaptenens första gratis cue: billigaste första-rondskontroll över `lastCall` (och cue-golvet) under utgång. */
function captainFirstCue(responderHand: Hand, trump: Suit, lastCall: string | undefined, ctx: SlamContext): { call: string; suit: Suit } | null {
  const gameRank = bidRank(gameCallFor(trump))
  let lastRank = lastCall ? bidRank(lastCall) : -1
  if (ctx.cueFloor) lastRank = Math.max(lastRank, bidRank(ctx.cueFloor))
  return cheapestFreeCue(responderHand, trump, lastRank, gameRank, new Set(ctx.noCueIn ? [ctx.noCueIn] : []))
}

/**
 * Kaptenens (svararens) FÖRSTA slambud ur EGEN hand + partnerns visade minimum
 * (`ctx.partnerMin`) — beslutstabellens rad för svararens andra bud läser den
 * här; `slamInvestigation` börjar med samma bud. Portarna (ägarbeslut
 * 2026-07-07 "ärliga slamportar" + cue-ronden 2026-08-03 + B13 2026-08-07):
 *  • GF + trumf klar + floor ≥ 30 → billigaste gratis cue under utgång (utom i
 *    minortrumf i klar drivzon, där 4NT går direkt: cue-utrymmet är trångt);
 *  • floor ≥ 31 → 4NT RKC (ägarbeslut 2026-10-10: 5♥/5♠ är aldrig en inbjudan —
 *    "om man har tillräckligt med poäng så ska man essfråga"; i strikt drivzon
 *    (`strictDrive`, 2/1-höjningen mot visade 12) först från 33);
 *  • annars null (ingen slamhand → utgången står).
 *  `ctx.inviteCall` är historisk (5M-inbjudan) och bjuds inte längre; `inviteAnswer`
 *  finns kvar så partnern svarar en människa som ändå bjuder 5M.
 */
export function slamCaptainFirstStep(
  responderHand: Hand,
  trump: Suit,
  lastCall: string | undefined,
  ctx: SlamContext,
  partnerShortSuit?: Suit,
): SlamTurn | null {
  const floor = captainFloor(responderHand, trump, ctx, partnerShortSuit)
  const lastRank = lastCall ? bidRank(lastCall) : -1
  if (ctx.gameForcing && floor >= 30) {
    const tightSpace = bidRank(gameCallFor(trump)) > bidRank('4NT')
    const clearDrive = tightSpace && floor >= 33 && bidRank('4NT') > lastRank
    if (!clearDrive) {
      const cue = captainFirstCue(responderHand, trump, lastCall, ctx)
      if (cue) return cueTurn('svarare', cue)
    }
  }
  // Essfrågan från 31 (strikt drivzon: 33). `inviteOnly` (trumf = öppnarens FÖRSTA
  // färg efter reverse/hoppskift) hindrar inte längre frågan: partnern läser 4NT
  // i den senast äkta bjudna färgen och kaptenen räknar likadant men placerar i
  // sin egen (`captainIntent`/`countIn`, samma lösning som felrapport #94).
  const askFrom = ctx.strictDrive ? 33 : (ctx.essfragaFran ?? 31)
  if (floor >= askFrom && bidRank('4NT') > lastRank) return rkcAskTurn(ctx, trump)
  return null
}

// === §6.2 Cue-ronden — kontrollbud FÖRE 1430 RKC (GF-lägen) ==================
//
// När utgång är etablerad är en cue under utgång GRATIS: visar en hand en
// kontroll och partnern har inget extra sjunker paret bara tillbaka till
// utgången. Därför ingen poänggräns för att cue:a — grinden ligger på beslutet
// att gå FÖRBI utgången (4NT). Ärligt: varje hand cue:ar sina EGNA kontroller
// (billigaste första-rondskontroll uppåt) och läser partnerns VISADE — aldrig
// partnerns kort. Att hoppa över en sidofärg förnekar första-rondskontroll där.

const gameLevelFor = (trump: Suit) => (trump === 'hearts' || trump === 'spades' ? 4 : 5)
const gameCallFor = (trump: Suit) => `${gameLevelFor(trump)}${LETTER[trump]}`

/** Billigaste lagliga bud i en färg strikt över `lastRank` (spader över 3H → 3S). */
function cheapestBidInSuit(suit: Suit, lastRank: number): string | null {
  for (let lvl = 1; lvl <= 7; lvl++) {
    const call = `${lvl}${LETTER[suit]}`
    if (bidRank(call) > lastRank) return call
  }
  return null
}

/** Billigaste GRATIS cue: äkta kontroll (`hasRealControl`) i en sidofärg vars bud ligger
 *  över `lastRank` men UNDER utgång (`gameRank`). Redan visade färger (`shown`)
 *  hoppas över — ingen re-cue:ar en kontroll. null = ingen gratis cue. */
function cheapestFreeCue(
  hand: Hand,
  trump: Suit,
  lastRank: number,
  gameRank: number,
  shown: Set<Suit>,
): { call: string; suit: Suit } | null {
  let best: { call: string; suit: Suit } | null = null
  for (const s of RANK_ORDER) {
    if (s === trump || shown.has(s)) continue
    // KONTROLL = motståndarna kan inte ta två raka stick i färgen: ess, kung och
    // dam, singel eller renons (ägarens definition 2026-09-28, bekräftad
    // 2026-10-04 — förr räknades bara ess/renons, så en hand med singel eller
    // K-D hoppade över kontrollbudet och gick rakt på 4NT).
    if (!hasRealControl(hand, s)) continue
    const call = cheapestBidInSuit(s, lastRank)
    if (!call || bidRank(call) >= gameRank) continue // saknas eller når/passerar utgång
    if (!best || bidRank(call) < bidRank(best.call)) best = { call, suit: s }
  }
  return best
}

/** Är `call` ett kontrollbud i sekvensen: sidofärg (inte trumf, inte sang) under utgång? */
function isCueCall(call: string, trump: Suit): boolean {
  const m = call.match(/^([1-7])(C|D|H|S)$/)
  if (!m) return false
  const suit = SUIT_OF_LETTER_[m[2]]
  return suit !== trump && bidRank(call) < bidRank(gameCallFor(trump))
}

/**
 * FÖRNEKADE KONTROLLER (felrapport #165, ägarbeslut 2026-12-18): kontrollbuden
 * visas billigaste först, så varje sidofärg partnern HOPPADE ÖVER med ett
 * kontrollbud — budet var ledigt men partnern visade en dyrare kontroll —
 * saknar kontroll hos partnern. Ett AVSLUT i utgång förnekar ingenting (det kan
 * vara ett minimum; kaptenen i slamzon frågar som förut). Läses bara ur buden
 * (ärlig inferens). Färger
 * som redan visats av någon räknas inte (ingen visar samma kontroll igen), och
 * en färg partnern senare ändå visar stryks. `tak` = första rang som inte
 * längre är ett kontrollbud (utgången, eller `cueTak` + 1).
 */
function nekadeAvPartnern(setup: SlamSetup, sofar: SlamBid[], tak: number): Set<Suit> {
  const { trump } = setup
  const visade = new Set<Suit>()
  const nekade = new Set<Suit>()
  let prev = setup.lastCall ? bidRank(setup.lastCall) : -1
  sofar.forEach((b) => {
    const m = b.call.match(/^([1-7])(C|D|H|S)$/)
    const cue = m && isCueCall(b.call, trump) ? SUIT_OF_LETTER_[m[2]] : null
    if (b.role !== CAPTAIN && cue) {
      const upp = bidRank(b.call)
      for (const s of RANK_ORDER) {
        if (s === trump || s === cue || visade.has(s)) continue
        const billigast = cheapestBidInSuit(s, prev)
        if (billigast && bidRank(billigast) < upp && bidRank(billigast) < tak) nekade.add(s)
      }
      nekade.delete(cue)
    }
    if (cue) visade.add(cue)
    if (b.call !== 'P') prev = bidRank(b.call)
  })
  return nekade
}

/**
 * De förnekade färger där kaptenen själv varken har kontroll eller KUNGEN — där
 * kan motståndarna ta två raka stick. Kungen räknas här som halv gard: partnern
 * har förnekat ess, kung-dam och korthet men kan ha damen (K mot D håller andra
 * ronden), så kaptenen med kungen frågar som förut (låset "bara klövern
 * okontrollerad → 4NT", motorbyte-facit §5b beslut 3: ♣K63 mot ♣Q4).
 */
function läckor(hand: Hand, setup: SlamSetup, sofar: SlamBid[], tak: number): Suit[] {
  return [...nekadeAvPartnern(setup, sofar, tak)].filter((s) => !hasRealControl(hand, s) && !hand.some((c) => c.suit === s && c.rank === 'K'))
}

const läckText = (läcker: Suit[]): Flersprak => {
  const f = läcker.map((s) => SYM[s]).join(' och ')
  const e = läcker.map((s) => SYM[s]).join(' and ')
  return { sv: `partnern förnekade kontroll i ${f} (hoppade över färgen) och jag har varken kontroll eller kung där – motståndarna kan ta två raka stick`, en: `partner denied a control in ${e} (skipped the suit) and I have neither a control nor the king there – the opponents can take two quick tricks` }
}

/**
 * Cue-ronden, en tur i taget: kaptenen (svararen) och partnern (öppnaren) visar
 * i tur och ordning billigaste NYA första-rondskontroll under utgång. När en
 * hand inte har fler gratis-cue:ar avgör kaptenen: högst EN sidofärg utan
 * första-rondskontroll + värden (floor ≥ 31) → 4NT RKC; annars avslut i utgång
 * (pass om partnern redan bjudit utgången). Partnern utan fler kontroller
 * stannar i utgång — kaptenen får ordet igen och kan ändå driva 4NT över det.
 * Ronden finns bara i utgångskrav (`ctx.gameForcing`) och bara när sekvensen
 * BÖRJADE med ett kontrollbud; annars null.
 */
/**
 * Partnerns (öppnarens) FÖRSTA steg när hen öppnar cue-ronden (§5b beslut 3):
 * billigaste första-rondskontroll över `lastCall` under utgång — gratis i
 * utgångskrav (§6.2) — annars avslut i utgång.
 */
function partnerFirstStep(hand: Hand, setup: SlamSetup): SlamTurn {
  const { trump, ctx } = setup
  const game = gameCallFor(trump)
  const lastRank = setup.lastCall ? bidRank(setup.lastCall) : -1
  // Avslutet: står utgången redan (kortfärgssvaret 4♥ efter 1♥–3♠–3NT) passar
  // öppnaren; annars 4M. Efter partnerns visade kortfärg är avslutet ett
  // naturligt utgångsbud (ingen cue-rond har börjat → ingen alert).
  const signoff = (why: Flersprak): SlamTurn =>
    bidRank(game) <= lastRank
      ? { role: 'öppnare', call: 'P', rule: ctx.captainShort ? 'utgång' : 'cue: avslut', explanation: tx({ sv: `${why.sv} → passar (${game[0]}${SYM[trump]} står).`, en: `${why.en} → passes (${game[0]}${SYM[trump]} stands).` }) }
      : { role: 'öppnare', call: game, rule: ctx.captainShort ? 'utgång' : 'cue: avslut', explanation: tx({ sv: `${why.sv} → ${game[0]}${SYM[trump]}.`, en: `${why.en} → ${game[0]}${SYM[trump]}.` }) }
  // Partnerns visade kortfärg (§4.1): är handen full av honnörer mittemot
  // kortheten stannar öppnaren i utgång — kontrollerna är inte värda en
  // cue-rond med ett devalverat minimum.
  if (ctx.captainShort) {
    const wasted = wastedHonorsOppositeShortness(hand, ctx.captainShort)
    if (wasted >= 2 && hcp(hand) - wasted < 14) return signoff({ sv: `honnörer mittemot partnerns korta ${SYM[ctx.captainShort]} är slöseri`, en: `honors opposite partner's short ${SYM[ctx.captainShort]} are wasted` })
  }
  const cue = cheapestFreeCue(hand, trump, lastRank, bidRank(game), new Set())
  if (cue) return cueTurn('öppnare', cue)
  const tarÖver = partnerTarÖver(hand, setup, new Set(), lastRank)
  if (tarÖver) return tarÖver
  return signoff({ sv: 'inga kontroller under utgång', en: 'no controls below game' })
}

/**
 * Kaptensregeln för PARTNERN (öppnaren) — felrapport #189, ägarbeslut
 * 2026-12-23 (§6.2): när öppnaren inte har fler kontrollbud under utgång
 * räknar hen sin egen hp mot KAPTENENS visade minimum. 31+ (33+ där partnern
 * bara visat minimum, `strictDrive`) och högst en okontrollerad sidofärg → 4NT
 * i stället för avslut; 33+ frågar alltid. Förr avslutade öppnaren alltid i
 * utgång och hens extra styrka räknades av ingen (24 hp mot ett positivt
 * 2♥-svar: 2♣–2♥–3♥–4♣–4♥, pass). Svaret och placeringen sköts av essfrågans
 * stol-oberoende rader (*slam-forts*, *rkc-frågare*).
 */
function partnerTarÖver(hand: Hand, setup: SlamSetup, controlled: Set<Suit>, lastRank: number): SlamTurn | null {
  const { trump, ctx } = setup
  if (ctx.captainMin === undefined || !ctx.gameForcing || bidRank('4NT') <= lastRank) return null
  const ihop = hcp(hand) + ctx.captainMin
  const okontrollerade = RANK_ORDER.filter((s) => s !== trump && !controlled.has(s) && !hasRealControl(hand, s))
  const driv = ctx.strictDrive ? 33 : 31
  if (!(ihop >= 33 || (ihop >= driv && okontrollerade.length <= 1))) return null
  return markeraRkcAvsikt<SlamTurn>({
    role: 'öppnare',
    call: '4NT',
    rule: '1430 RKC',
    explanation: tx({ sv: `Inga fler kontrollbud under utgång, men ${hcp(hand)} hp + partnerns visade ${ctx.captainMin} = ${ihop} (slamzon) → 4NT (frågar nyckelkort, ${SYM[trump]} som trumf).`, en: `No more control bids below game, but ${hcp(hand)} HCP + partner's shown ${ctx.captainMin} = ${ihop} (slam zone) → 4NT (asks for keycards with ${SYM[trump]} as trumps).` }),
  }, { fråga: trump, placera: trump })
}

function cuePhaseTurn(role: SlamRole, hand: Hand, setup: SlamSetup, floor: number, sofar: SlamBid[]): SlamTurn | null {
  const { trump, ctx } = setup
  // Ett kontrollbud i högfärgstrumf ÖVER 3M (1♣–1♥–3♥–4♣) kan inte stanna under
  // utgång — budet självt tvingar till 4M, även efter en inbjudan (hopphöjningen).
  // Förr stängde inbjudan cue-ronden och partnern passade kontrollbudet
  // (ägarens rondgenomgång 2026-09-24): ett kontrollbud passas aldrig.
  const overTreM = (trump === 'hearts' || trump === 'spades') && bidRank(sofar[0].call) > bidRank(`3${LETTER[trump]}`)
  if (!ctx.gameForcing && !overTreM) return null
  const starter: SlamRole = setup.partnerStarts ? 'öppnare' : CAPTAIN
  if (sofar[0].role !== starter || !isCueCall(sofar[0].call, trump)) return null
  const gameRank = bidRank(gameCallFor(trump))
  const controlled = new Set<Suit>()
  for (const b of sofar) {
    const m = b.call.match(/^([1-7])(C|D|H|S)$/)
    if (m && isCueCall(b.call, trump)) controlled.add(SUIT_OF_LETTER_[m[2]])
  }
  const lastRank = bidRank(sofar[sofar.length - 1].call)
  const cueCap = ctx.cueTak ? Math.min(gameRank, bidRank(ctx.cueTak) + 1) : gameRank
  const game4NT = '4NT'

  // #165: en förnekad kontroll som kaptenen själv saknar → ingen essfråga och
  // ingen slam på kontrollerna. Kontrollbud under utgång visas som förut (de är
  // gratis, och partnern kan vara den som driver); först när inget sådant finns
  // stannar kaptenen i utgång (eller billigaste trumfbud).
  const läcker = role === CAPTAIN ? läckor(hand, setup, sofar, cueCap) : []
  const cueUnderLäcka = läcker.length > 0 ? cheapestFreeCue(hand, trump, lastRank, cueCap, controlled) : null
  if (cueUnderLäcka) return cueTurn(role, cueUnderLäcka)
  if (läcker.length > 0) {
    const v = läckText(läcker)
    const gameL = gameCallFor(trump)
    if (bidRank(gameL) > lastRank) return { role: 'svarare', call: gameL, rule: 'cue: avslut', explanation: tx({ sv: `${v.sv} → utgång (${gameL[0]}${SYM[trump]}).`, en: `${v.en} → game (${gameL[0]}${SYM[trump]}).` }) }
    const sistL = sofar[sofar.length - 1].call.match(/^([1-7])(C|D|H|S)$/)
    if (sistL && SUIT_OF_LETTER_[sistL[2]] !== trump) {
      const stopp = [5, 6].map((l) => `${l}${LETTER[trump]}`).find((b) => bidRank(b) > lastRank)!
      return { role: 'svarare', call: stopp, rule: 'cue: avslut', explanation: tx({ sv: `${v.sv} → ${stopp[0]}${SYM[trump]}.`, en: `${v.en} → ${stopp[0]}${SYM[trump]}.` }) }
    }
    return { role: 'svarare', call: 'P', rule: 'cue: avslut', explanation: tx({ sv: `${v.sv} → passar (${gameL} står).`, en: `${v.en} → passes (${gameL} stands).` }) }
  }
  const cue = cheapestFreeCue(hand, trump, lastRank, cueCap, controlled)
  // Kontrollbuden är till för att hinnas med FÖRE essfrågan — de får aldrig
  // stänga ute den (ägaren 2026-10-04: "man behöver inte ha alla kontroller för
  // att bjuda 4NT"). I lågfärgstrumf ligger utgången över 4NT: bjuder kaptenen
  // 4♠ har partnern inget kontrollbud kvar under 4NT och ronden dör i 5m (frö
  // 20270088). Kaptenen i klar slamzon frågar därför i stället för det budet.
  // Steg 4 (2026-10-07): samma vakt i inbjudningszonen 31–32 när drivvillkoret
  // (högst en okontrollerad sidofärg) redan håller — annars cue:ar kaptenen 4♠,
  // partnern 5♣ och frågan är borta (1♦–1♠–3♦–4♦–4♥–4♠–5♣–5♦ med 12 stick).
  const okontrolleradeNu = RANK_ORDER.filter((s) => s !== trump && !controlled.has(s) && !hasRealControl(hand, s))
  const driveFloorNu = ctx.strictDrive ? 33 : 31
  const stängerUteFrågan =
    role === CAPTAIN && !!cue && bidRank(game4NT) < gameRank && bidRank(cue.call) >= bidRank('4S') && bidRank(game4NT) > lastRank &&
    (floor >= 33 || (floor >= driveFloorNu && okontrolleradeNu.length <= 1))
  if (cue && !stängerUteFrågan) return cueTurn(role, cue)

  const game = gameCallFor(trump)
  if (role === CAPTAIN) {
    // Kaptenen avgör: driv förbi utgången eller avslut. Okontrollerad sidofärg
    // = varken visad (av någon) eller kontrollerad på kaptenens EGEN hand.
    const uncontrolled = RANK_ORDER.filter((s) => s !== trump && !controlled.has(s) && !hasRealControl(hand, s))
    const driveFloor = ctx.strictDrive ? 33 : 31
    if (floor >= driveFloor && uncontrolled.length <= 1 && bidRank('4NT') > lastRank) return rkcAskTurn(ctx, trump)
    // "Fråga alltid så mycket som budgivningen tillåter" (ägaren 2026-10-04): i
    // klar drivzon (33+) ställs essfrågan så snart kaptenen inte har fler
    // kontrollbud att visa — OAVSETT om någon färg saknar kontroll ("man behöver
    // inte ha alla kontroller för att bjuda 4NT"). Förr stannade kaptenen i
    // utgång när en färg var ovisad (frö 20260830) eller överhoppad (20270088).
    if (floor >= 33 && bidRank('4NT') > lastRank) return rkcAskTurn(ctx, trump)
    // Kontrollbuden har gått FÖRBI 4NT (lågfärgstrumf: 4m–4♦–4♠–5♣ …) — essfrågan
    // ryms inte längre. Är varje sidofärg kontrollerad och värdena räcker för
    // drivzonen bjuds lillslammen på kontrollerna (ägaren 2026-10-04: kontrollbud
    // före essfrågan; utan detta dog ronden i 5m med slammen på bordet).
    const slamCall = `6${LETTER[trump]}`
    if (floor >= 33 && uncontrolled.length === 0 && bidRank('4NT') <= lastRank && bidRank(slamCall) > lastRank) {
      return { role: 'svarare', call: slamCall, rule: 'slamavslut', explanation: tx({ sv: `alla sidofärger kontrollerade och slamzon; essfrågan ryms inte efter kontrollbuden → ${slamCall[0]}${SYM[trump]} (lillslam).`, en: `all side suits controlled and slam zone; no room for the keycard ask after the control bids → ${slamCall[0]}${SYM[trump]} (small slam).` }) }
    }
    if (bidRank(game) > lastRank) return { role: 'svarare', call: game, rule: 'cue: avslut', explanation: tx({ sv: `otillräckligt för slam → utgång (${game[0]}${SYM[trump]}).`, en: `not enough for slam → game (${game[0]}${SYM[trump]}).` }) }
    // Partnerns kontrollbud ÖVER utgången passas aldrig (ägarbeslut 2026-09-24) →
    // billigaste trumfbud (5M).
    const sist = sofar[sofar.length - 1].call.match(/^([1-7])(C|D|H|S)$/)
    if (sist && SUIT_OF_LETTER_[sist[2]] !== trump) {
      const stopp = [5, 6].map((l) => `${l}${LETTER[trump]}`).find((b) => bidRank(b) > lastRank)!
      return { role: 'svarare', call: stopp, rule: 'cue: avslut', explanation: tx({ sv: `Partnerns kontrollbud över utgången passas inte; otillräckligt för slam → ${stopp[0]}${SYM[trump]}.`, en: `Partner's control bid above game is never passed; not enough for slam → ${stopp[0]}${SYM[trump]}.` }) }
    }
    return { role: 'svarare', call: 'P', rule: 'cue: avslut', explanation: tx({ sv: `otillräckligt för slam → passar (${game} står).`, en: `not enough for slam → passes (${game} stands).` }) }
  }
  // Partnern (öppnaren) har inga fler kontroller under utgång → avslutar i
  // utgång; kaptenen får ordet igen och kan ändå driva 4NT över det. Med
  // slamvärden mot kaptenens visade minimum frågar öppnaren själv (#189).
  const tarÖver = partnerTarÖver(hand, setup, controlled, lastRank)
  if (tarÖver) return tarÖver
  if (bidRank(game) > lastRank) {
    return { role: 'öppnare', call: game, rule: 'cue: avslut', explanation: tx({ sv: `inga fler kontroller under utgång → ${game[0]}${SYM[trump]}.`, en: `no more controls below game → ${game[0]}${SYM[trump]}.` }) }
  }
  return null
}

// === §6.1 Essfrågan — 4NT RKC, svar, placering, 5NT, stopp och rättelse =======

/** Essfrågans faser efter kaptenens 4NT; `after` = buden efter 4NT. */
function rkcPhaseTurn(role: SlamRole, hand: Hand, trump: Suit, ctx: SlamContext, floor: number, after: SlamBid[]): SlamTurn | null {
  const signOff = `5${LETTER[trump]}`
  if (after.length === 0) {
    if (role === CAPTAIN) return null
    // Med tio KÄNDA trumf i paret räknas damen som hållen (ägaren 2026-10-04:
    // 1M–2NT Jacoby med fem trumf = 10 ihop → svara som med dam). Kända = egen
    // längd + partnerns visade (`ctx.knownTrumps`, satt av slamraden).
    // Svaret räknas i den färg frågan FÖRKLARAS i (`countIn`, satt av slamraden
    // när förklaringen anger en annan färg än uppsättningens trumf — #196).
    const räkna = ctx.countIn ?? trump
    const answer = respondToRKC(hand, räkna, ctx.knownTrumps ?? lengths(hand)[räkna] + 3)
    return { role, call: answer.call, rule: answer.rule, explanation: answer.explanation }
  }
  const answer = after[0].call
  if (after.length === 1) return role === CAPTAIN ? captainPlaceAfterRKC(hand, trump, ctx, floor, answer) : null
  const place = after[1].call
  if (after.length === 2) {
    if (role === CAPTAIN) return null
    if (place === '5NT') {
      const k = respondToKingAsk(hand, ctx.countIn ?? trump)
      return { role, call: k.call, rule: k.rule, explanation: k.explanation }
    }
    if (place === signOff) return signoffCorrection(hand, trump, answer)
    // Damfrågan (§6.1): tio kända trumf i paret räknas som trumfdam.
    if (place === queenAskBid(trump, answer)) {
      const q = respondToQueenAsk(hand, trump, ctx.knownTrumps ?? lengths(hand)[trump] + 3)
      return { role, call: q.call, rule: q.rule, explanation: q.explanation }
    }
    return null
  }
  if (after.length === 3 && place === '5NT' && role === CAPTAIN) {
    // Ägarbeslut 2026-11-22: storslam kräver trumfdamen (hållen eller visad
    // med 5♠) — om paret inte har tio kända trumf.
    const kända = ctx.knownTrumps ?? lengths(hand)[trump] + 3
    const damSäkrad = hand.some((c) => c.suit === trump && c.rank === 'Q') || answer === '5S' || kända >= 10
    return captainAfterKingAnswer(hand, after[2].call, trump, damSäkrad)
  }
  if (after.length === 3 && role === CAPTAIN && place === queenAskBid(trump, answer)) {
    const svar = after[2].call
    const egna = keycards(hand, trump)
    const härlett = partnerKeycardsFromAnswer(answer, egna, ctx.partnerMin)
    if (härlett.certain && egna + härlett.assumed === 5) {
      // Alla fem nyckelkort: frågan sökte storslammen. Dam + sidokung → 7;
      // dam utan kung eller ingen dam → lillslammen (5 nyckelkort = alltid slam).
      // Dam visad: tre av fyra kungar (egna sidokungar + den visade) → storslam
      // (ägarbeslut 2026-11-03 + 2026-11-22). Dam nekad → lillslam.
      const kungVisad = svar !== signOff && svar !== '5NT'
      const sido = hand.filter((c) => c.rank === 'K' && c.suit !== trump).length + (kungVisad ? 1 : 0)
      const stor = svar !== signOff && sido >= 2
      const mål = stor ? `7${LETTER[trump]}` : `6${LETTER[trump]}`
      if (bidRank(mål) > bidRank(svar)) {
        return {
          role: 'svarare', call: mål, rule: 'slamavslut',
          explanation: stor ? tx({ sv: `alla fem nyckelkort, trumfdamen visad och tre av fyra kungar i paret → storslam (7${SYM[trump]}).`, en: `all five keycards, the trump queen shown and three of the four kings between us → grand slam (7${SYM[trump]}).` }) : svar === signOff ? tx({ sv: `alla fem nyckelkort men ingen trumfdam → 6${SYM[trump]} (lillslam).`, en: `all five keycards but no trump queen → 6${SYM[trump]} (small slam).` }) : tx({ sv: `alla fem nyckelkort och trumfdamen, men inte tre av fyra kungar → 6${SYM[trump]} (lillslam).`, en: `all five keycards and the trump queen, but not three of the four kings → 6${SYM[trump]} (small slam).` }),
        }
      }
      return { role: 'svarare', call: 'P', rule: 'slamavslut', explanation: tx({ sv: `partnern nådde redan nivån → pass.`, en: `partner already reached the level → Pass.` }) }
    }
    if (svar === signOff) return { role: 'svarare', call: 'P', rule: 'RKC: dam nekad', explanation: tx({ sv: `trumfdamen nekad → utgång är taket, 5${SYM[trump]} står.`, en: `trump queen denied → game is the limit, 5${SYM[trump]} stands.` }) }
    if (bidRank(`6${LETTER[trump]}`) > bidRank(svar)) return { role: 'svarare', call: `6${LETTER[trump]}`, rule: 'slamavslut', explanation: tx({ sv: `trumfdamen visad → 6${SYM[trump]} (lillslam).`, en: `trump queen shown → 6${SYM[trump]} (small slam).` }) }
    return { role: 'svarare', call: 'P', rule: 'slamavslut', explanation: tx({ sv: `trumfdamen visad; partnern nådde redan nivån → pass.`, en: `trump queen shown; partner already reached the level → Pass.` }) }
  }
  return null
}

/** Kaptenen placerar på 1430-svaret + egen hand + partnerns visade minimum. */
/** Bär färgen sig själv som trumf utan stöd? 8+ kort, eller 6+ med två av A/K/Q. */
function självgående(hand: Hand, suit: Suit): boolean {
  const len = lengths(hand)[suit]
  const toppar = hand.filter((c) => c.suit === suit && (c.rank === 'A' || c.rank === 'K' || c.rank === 'Q')).length
  return len >= 8 || (len >= 6 && toppar >= 2)
}

function captainPlaceAfterRKC(hand: Hand, trump: Suit, ctx: SlamContext, floor: number, answerCall: string, utanKungfråga = false): SlamTurn {
  // Nyckelkorten räknas i den färg PARTNERN svarade i (`countIn`), kontraktet
  // placeras i `trump` — men bara om min egen färg bär sig själv. Annars spelas
  // kontraktet i räknefärgen (partnerns äkta färg), med den vanliga tabellen och
  // utan storslamssök (frö 20437408: ♠AJT743 mot singel blev 7♠ med ♠KQ ute).
  if (ctx.countIn && ctx.countIn !== trump && !självgående(hand, trump)) {
    return captainPlaceAfterRKC(hand, ctx.countIn, { ...ctx, countIn: undefined, knownTrumps: undefined }, floor, answerCall, true)
  }
  const egenFärg = !!ctx.countIn && ctx.countIn !== trump
  const own = keycards(hand, ctx.countIn ?? trump)
  const derived = partnerKeycardsFromAnswer(answerCall, own, ctx.partnerMin)
  const total = own + derived.assumed
  // Trumfdamen: hållen, visad i 5♠-svaret (2/5 MED dam) eller bevisad 10-korts
  // fit (egen längd + partnerns VISADE). Aldrig partnerns kort, aldrig antagen
  // på egen längd ensam (ägarbeslut 2026-09-12, nu även här).
  const known = egenFärg ? lengths(hand)[trump] : (ctx.knownTrumps ?? lengths(hand)[trump] + 3)
  // Egen lång färg som kontrakt: svarets damstatus gäller räknefärgen — damen
  // är säkrad bara om jag håller den själv eller färgen är 8+ kort.
  const queenKnown = hand.some((c) => c.suit === trump && c.rank === 'Q') || (egenFärg ? known >= 8 : answerCall === '5S' || known >= 10)
  const signOff = `5${LETTER[trump]}`

  // ÄGARENS SLAMTABELL (2026-10-02, §6.1): 5 nyckelkort = alltid slam (med dam
  // söks storslam) · 4 + dam = alltid slam · 4 utan dam = "sök slam, inget
  // måste": damfrågan när den finns; annars lillslam med 8+ kända trumf — men
  // stopp när svaret (5♥) redan nekat damen.
  const ask = egenFärg ? null : queenAskBid(trump, answerCall)
  const val = slamValEfterSvar(total, queenKnown, known, ask !== null, answerCall === '5H')
  // Ägarbeslut 2026-11-03 (felrapport #109): alla fem nyckelkort entydigt →
  // ALLTID 5NT (kungfråga, §6.3), oavsett trumfdam och poängzon. Storslam med
  // minst tre av de fyra kungarna i paret (trumfkungen inräknad), annars
  // lillslam. (Förr: damfråga/5NT bara i storslamszon 37 med säkrad dam.)
  if (total === 5 && derived.certain && !egenFärg && !utanKungfråga) {
    // Ägarbeslut 2026-11-22 ("damfrågan skall användas"): storslam kräver
    // trumfdamen — är den okänd och frågan finns ställs DAMFRÅGAN först;
    // svaret visar dam + sidokung, så storslammen hittas ändå.
    if (!queenKnown && ask) {
      return { role: 'svarare', call: ask, rule: 'trumfdam-fråga', explanation: tx({ sv: `Alla fem nyckelkort, men trumfdamen är okänd → ${ask[0]}${SYM[SUIT_OF_LETTER_[ask[1]]]} frågar damen; storslam med damen och tre av fyra kungar, annars 6${SYM[trump]}.`, en: `All five keycards, but the trump queen is unknown → ${ask[0]}${SYM[SUIT_OF_LETTER_[ask[1]]]} asks for the queen; grand slam with the queen and three of the four kings, otherwise 6${SYM[trump]}.` }) }
    }
    return { role: 'svarare', call: '5NT', rule: 'Sjöberg 5NT', explanation: tx({ sv: `alla fem nyckelkort → 5NT (frågar kungar; storslam med tre av fyra kungar i paret).`, en: `all five keycards → 5NT (asks for kings; grand slam with three of the four kings between us).` }) }
  }
  if (val === 'fråga-dam' && ask) {
    return { role: 'svarare', call: ask, rule: 'trumfdam-fråga', explanation: tx({ sv: `Alla nyckelkort utom ett — men trumfdamen är inte säkrad → ${ask[0]}${SYM[SUIT_OF_LETTER_[ask[1]]]} frågar damen; visas den bjuds 6${SYM[trump]}, annars står 5${SYM[trump]}.`, en: `All keycards but one — but the trump queen is not secured → ${ask[0]}${SYM[SUIT_OF_LETTER_[ask[1]]]} asks for the queen; if it is shown, 6${SYM[trump]} is bid, otherwise 5${SYM[trump]} stands.` }) }
  }
  if (val === 'stanna' && total >= 4) {
    const varför: Flersprak = answerCall === '5H' ? { sv: 'ett nyckelkort saknas och svaret nekade trumfdamen', en: 'one keycard missing and the answer denied the trump queen' } : { sv: 'ett nyckelkort saknas, trumfdamen är inte säkrad och ingen fråga ryms', en: 'one keycard missing, the trump queen is not secured and there is no room to ask' }
    if (answerCall === signOff) return { role: 'svarare', call: 'P', rule: 'RKC: stopp', explanation: tx({ sv: `${varför.sv} → passar; 5${SYM[trump]} står.`, en: `${varför.en} → passes; 5${SYM[trump]} stands.` }) }
    if (bidRank(signOff) > bidRank(answerCall)) return { role: 'svarare', call: signOff, rule: 'RKC: stopp', explanation: tx({ sv: `${varför.sv} → stannar i 5${SYM[trump]}.`, en: `${varför.en} → stops in 5${SYM[trump]}.` }) }
    // Svaret gick förbi 5-trumf → slammen är det enda som återstår (nedan).
  }

  if (total >= 4) {
    const why = derived.certain
      ? total === 4
        ? tx({ sv: `ett nyckelkort saknas, ${queenKnown ? 'trumfdamen säkrad' : `${known}+ kända trumf`} → 6${SYM[trump]} (lillslam).`, en: `one keycard missing, ${queenKnown ? 'trump queen secured' : `${known}+ known trumps`} → 6${SYM[trump]} (small slam).` })
        : tx({ sv: `alla fem nyckelkort, men ingen kungfråga på den här vägen → 6${SYM[trump]} (lillslam).`, en: `all five keycards, but no king ask on this route → 6${SYM[trump]} (small slam).` })
      : tx({ sv: `svaret visar ${derived.low} eller ${derived.high}; partnerns visade ${ctx.partnerMin}+ talar för ${derived.assumed} → 6${SYM[trump]}.`, en: `the answer shows ${derived.low} or ${derived.high}; partner's shown ${ctx.partnerMin}+ points to ${derived.assumed} → 6${SYM[trump]}.` })
    return { role: 'svarare', call: `6${LETTER[trump]}`, rule: 'slamavslut', explanation: why }
  }

  // För få nyckelkort (räknat lågt) → stanna i 5-trumf.
  if (bidRank(signOff) > bidRank(answerCall)) {
    return {
      role: 'svarare',
      call: signOff,
      rule: 'RKC: stopp',
      explanation: derived.certain
        ? tx({ sv: `två nyckelkort saknas → stannar i 5${SYM[trump]}.`, en: `two keycards missing → stops in 5${SYM[trump]}.` })
        : tx({ sv: `svaret visar ${derived.low} eller ${derived.high}; jag räknar lågt → stannar i 5${SYM[trump]}.`, en: `the answer shows ${derived.low} or ${derived.high}; I count low → stops in 5${SYM[trump]}.` }),
    }
  }
  // Svaret gick förbi 5-trumf (t.ex. 5♠ över hjärtertrumf, eller 5♦ över
  // klövertrumf): inget stoppbud finns. Var svaret 5-trumf → passa: kontraktet
  // står redan på stoppnivån. Annars måste kaptenen välja på stående fot —
  // räkna med det höga alternativet (mänskligt dilemma, kan bli fel).
  if (answerCall === signOff) {
    return { role: 'svarare', call: 'P', rule: 'RKC: stopp', explanation: tx({ sv: `för få nyckelkort → passar; kontraktet står i 5${SYM[trump]}.`, en: `too few keycards → passes; the contract stands in 5${SYM[trump]}.` }) }
  }
  return {
    role: 'svarare',
    call: `6${LETTER[trump]}`,
    rule: 'slamavslut',
    explanation: tx({ sv: `svaret (${derived.low} eller ${derived.high}) gick förbi stoppnivån 5${SYM[trump]} → räknar med det höga antalet → 6${SYM[trump]}.`, en: `the answer (${derived.low} or ${derived.high}) went past the sign-off level 5${SYM[trump]} → assumes the higher number → 6${SYM[trump]}.` }),
  }
}

/**
 * Efter kungsvaret på 5NT (ägarbeslut 2026-11-03, felrapport #109): paret har
 * alla fem nyckelkort (trumfkungen inräknad); med minst TRE av de fyra kungarna
 * — egna sidokungar + partnerns visade — bjuds storslam, annars lillslam. 7 i
 * trumf var redan partnerns svar (två+ sidokungar). Ligger partnerns kungfärg
 * ÖVER 6 i trumf (lågfärgstrumf) finns inget 6-trumf att gå tillbaka till →
 * 6NT (alla ess + trumfkungen, lillslam i sang). Storslammen kräver dessutom
 * trumfdamen eller tio kända trumf (ägarbeslut 2026-11-22).
 */
function captainAfterKingAnswer(hand: Hand, kingAnswerCall: string, trump: Suit, damSäkrad: boolean): SlamTurn | null {
  const sex = `6${LETTER[trump]}`
  if (kingAnswerCall === `7${LETTER[trump]}`) return null
  const egna = hand.filter((c) => c.rank === 'K' && c.suit !== trump).length
  const visade = kingAnswerCall === sex ? 0 : 1
  const sido = egna + visade
  if (sido >= 2 && damSäkrad) return { role: 'svarare', call: `7${LETTER[trump]}`, rule: 'slamavslut', explanation: tx({ sv: `${sido} sidokungar + trumfkungen = tre av fyra kungar i paret → storslam (7${SYM[trump]}).`, en: `${sido} side kings + the trump king = three of the four kings between us → grand slam (7${SYM[trump]}).` }) }
  if (kingAnswerCall === sex) return null
  const varför: Flersprak = sido >= 2 ? { sv: 'tre av fyra kungar, men trumfdamen saknas och paret har inte tio kända trumf', en: 'three of the four kings, but the trump queen is missing and we do not have ten known trumps' } : { sv: `bara ${sido} sidokung i paret`, en: `only ${sido} side king between us` }
  if (bidRank(sex) > bidRank(kingAnswerCall)) return { role: 'svarare', call: sex, rule: 'slamavslut', explanation: tx({ sv: `${varför.sv} → 6${SYM[trump]} (lillslam).`, en: `${varför.en} → 6${SYM[trump]} (small slam).` }) }
  return { role: 'svarare', call: '6NT', rule: 'slamavslut', explanation: tx({ sv: `${varför.sv} och partnerns kungfärg ligger över 6${SYM[trump]} → 6NT (lillslam i sang).`, en: `${varför.en} and partner's king suit is above 6${SYM[trump]} → 6NT (small slam in notrump).` }) }
}

/**
 * Partnerns RÄTTELSE över stoppbudet (§6.1, felrapport #60): mitt svar 5♣/5♦
 * var tvetydigt (1 eller 4 / 0 eller 3), kaptenen räknade lågt och stannade i
 * 5-trumf — sitter jag med det HÖGA antalet lyfter jag själv till 6.
 */
function signoffCorrection(hand: Hand, trump: Suit, answerCall: string): SlamTurn | null {
  const high = answerCall === '5C' ? 4 : answerCall === '5D' ? 3 : null
  if (high === null || keycards(hand, trump) !== high) return null
  const low = high - 3
  return {
    role: 'öppnare',
    call: `6${LETTER[trump]}`,
    rule: 'RKC: rättelse',
    explanation: tx({ sv: `mitt svar visade ${low} ELLER ${high} — jag har ${high} → lyfter till 6${SYM[trump]}.`, en: `my answer showed ${low} OR ${high} — I have ${high} → raise to 6${SYM[trump]}.` }),
  }
}

/** Kanske-zonen: partnern dömer kaptenens inbjudan på SIN hand mot sitt eget visade intervall — mer än blott minimum → accepterar. */
function inviteAnswer(hand: Hand, trump: Suit, ctx: SlamContext): SlamTurn {
  const invite = ctx.inviteCall!
  // Omvärderad med fit: Bergenpoäng, aldrig under hp — minus honnörer mittemot
  // partnerns visade kortfärg (§4.1).
  const wasted = ctx.captainShort ? wastedHonorsOppositeShortness(hand, ctx.captainShort) : 0
  const partnerPts = Math.max(hcp(hand), bergenPoints(hand, trump).bergenPoints) - wasted
  if (partnerPts >= ctx.partnerMin + 1) {
    return { role: 'öppnare', call: `6${LETTER[trump]}`, rule: 'slaminbjudan: accept', explanation: tx({ sv: `Mer än blott minimum → accepterar, 6${SYM[trump]}.`, en: `More than a bare minimum → accepts, 6${SYM[trump]}.` }) }
  }
  if (invite.startsWith('4')) {
    return { role: 'öppnare', call: `5${LETTER[trump]}`, rule: 'slaminbjudan: avböjer', explanation: tx({ sv: `blott minimum → avböjer, 5${SYM[trump]} (utgång).`, en: `bare minimum → declines, 5${SYM[trump]} (game).` }) }
  }
  return { role: 'öppnare', call: 'P', rule: 'slaminbjudan: avböjer', explanation: tx({ sv: `blott minimum → avböjer, passar ${invite[0]}${SYM[trump]}.`, en: `bare minimum → declines, passes ${invite[0]}${SYM[trump]}.` }) }
}


// === §6.5 Exclusion Blackwood efter splinter + relä ==========================
//
// Öppnaren visade slamintresse (splinter-relä, visar ~15+). Svararen (kaptenen)
// gate:ar på SIN hand + det visade minimumet, hoppar till 5 i renonsfärgen och
// frågar nyckelkort UTOM esset där; öppnaren svarar ärligt i steg; kaptenen
// placerar på svaret. null = ingen sidorenons eller för svagt → vanlig auktion.

/** Kaptenens Exclusion-hopp ur EGEN hand: sidorenons + slamzon mot partnerns visade minimum. null = inget. */
export function exclusionFirstStep(responderHand: Hand, trump: Suit, partnerMin: number): SlamTurn | null {
  const len = lengths(responderHand)
  const voidSuit = RANK_ORDER.find((s) => s !== trump && len[s] === 0)
  if (!voidSuit) return null
  const captain = Math.max(hcp(responderHand), dummyPoints(responderHand, trump).dummyPoints)
  if (captain + partnerMin < 33) return null
  return {
    role: 'svarare',
    call: `5${LETTER[voidSuit]}`,
    rule: 'Exclusion',
    explanation: tx({ sv: `renons i ${SYM[voidSuit]}, slamzon ihop → 5${SYM[voidSuit]} (Exclusion: frågar nyckelkort utom esset där).`, en: `void in ${SYM[voidSuit]}, slam zone together → 5${SYM[voidSuit]} (Exclusion: asks for keycards, not counting the ace of that suit).` }),
  }
}

/**
 * Exclusion-sekvensen en tur i taget ur EN hand: kaptenens hopp (tomt `sofar`),
 * öppnarens stegsvar, kaptenens placering. Renonsfärgen läses ur hoppet.
 */
export function exclusionTurn(role: SlamRole, hand: Hand, trump: Suit, partnerMin: number, sofar: SlamBid[]): SlamTurn | null {
  if (sofar.length === 0) return role === CAPTAIN ? exclusionFirstStep(hand, trump, partnerMin) : null
  if (sofar[sofar.length - 1].role === role) return null
  const ask = sofar[0]
  if (ask.role !== CAPTAIN || !/^5[CDHS]$/.test(ask.call)) return null
  const voidSuit = SUIT_OF_LETTER_[ask.call[1]]
  if (voidSuit === trump) return null
  if (sofar.length === 1) {
    if (role === CAPTAIN) return null
    const answer = respondToExclusion(hand, trump, voidSuit)
    return { role, call: answer.call, rule: answer.rule, explanation: answer.explanation }
  }
  if (sofar.length !== 2 || role !== CAPTAIN) return null

  // Kaptenen härleder ur STEGET + egen hand (pool = 4: tre sidoess + trumfkung).
  const answerCall = sofar[1].call
  const step = exclusionStep(ask.call, answerCall)
  if (step === null) return null
  const own = exclusionKeycards(hand, trump, voidSuit)
  const stepOptions = step === 1 ? [1, 4] : step === 2 ? [0, 3] : [2] // steg 3/4 = exakt 2
  const possible = stepOptions.filter((o) => own + o <= 4)
  const certain = possible.length === 1
  const assumed = certain ? possible[0] : partnerMin >= 15 ? Math.max(...possible) : Math.min(...possible)
  const missing = 4 - (own + assumed)

  const target = missing <= 0 && certain ? `7${LETTER[trump]}` : missing <= 1 ? `6${LETTER[trump]}` : `5${LETTER[trump]}`
  if (bidRank(target) <= bidRank(answerCall)) {
    // Öppnarens stegsvar satte redan (minst) målnivån → kaptenen passar.
    return { role: 'svarare', call: 'P', rule: 'slamavslut', explanation: tx({ sv: `öppnarens svar (${answerCall}) satte redan nivån → pass.`, en: `opener's answer (${answerCall}) already set the level → Pass.` }) }
  }
  const why = missing <= 0
    ? tx({ sv: `inget nyckelkort saknas (renons-esset borträknat) → storslam 7${SYM[trump]}.`, en: `no keycard missing (not counting the ace of the void suit) → grand slam 7${SYM[trump]}.` })
    : missing === 1
      ? tx({ sv: `ett nyckelkort saknas → lillslam 6${SYM[trump]}.`, en: `one keycard missing → small slam 6${SYM[trump]}.` })
      : tx({ sv: `två+ nyckelkort saknas → stannar i 5${SYM[trump]}.`, en: `two+ keycards missing → stops in 5${SYM[trump]}.` })
  return { role: 'svarare', call: target, rule: missing >= 2 ? 'Exclusion: stopp' : 'slamavslut', explanation: why }
}

/** Budstege på 5-läget och uppåt: vilket steg (1–4) över Exclusion-hoppet svaret är. */
const LADDER = ['5C', '5D', '5H', '5S', '5NT', '6C', '6D', '6H', '6S', '6NT', '7C', '7D', '7H', '7S', '7NT']
function exclusionStep(askCall: string, answerCall: string): number | null {
  const d = LADDER.indexOf(answerCall) - LADDER.indexOf(askCall)
  return d >= 1 && d <= 4 ? d : null
}

export function exclusionInvestigation(
  openerHand: Hand,
  responderHand: Hand,
  trump: Suit,
  partnerMin: number,
): SlamTurn[] | null {
  const turns: SlamTurn[] = []
  let role: SlamRole = CAPTAIN
  for (let guard = 0; guard < 4; guard++) {
    const t = exclusionTurn(role, role === CAPTAIN ? responderHand : openerHand, trump, partnerMin, turns)
    if (!t) break
    turns.push(t)
    if (t.call === 'P') break
    role = other(role)
  }
  return turns.length ? turns : null
}

// === MSS-slam (FAS 8): slamfortsättning efter Minor Suit Stayman-minorfit ====
//
// Efter 1NT–2♠–3♣/3♦ har svararen (kaptenen) 5-4+ i minorerna och GF/slam; en
// minorfit är garanterad när öppnaren visat en minor. Öppnaren VISADE 15–17
// med sin 1NT-öppning — kaptenen räknar sin egen hand mot det (aldrig öppnarens
// kort). Ägarbeslut 2026-07-01: **NT om säkert, annars minor** — men "säkert"
// döms nu på kaptenens EGEN hand: en högfärg där kaptenen är renons, eller
// kort (≤2) utan topphonnör, är en varningsflagga → färgslam-spåret. Mittemot
// en balanserad sanghand litar kaptenen annars på täckning (mänsklig standard).

const OPENER_1NT_MIN = 15 // 1NT-öppningen visade 15–17

const MAJORS: Suit[] = ['hearts', 'spades']
const hasTopHonor = (hand: Hand, suit: Suit) =>
  hand.some((c) => c.suit === suit && (c.rank === 'A' || c.rank === 'K' || c.rank === 'Q'))

/** NT osäkert — dömt på kaptenens EGEN hand: renons eller kort utan topphonnör i en högfärg. */
function ntUnsafe(responderHand: Hand): boolean {
  const rl = lengths(responderHand)
  return MAJORS.some((m) => rl[m] === 0 || (rl[m] <= 2 && !hasTopHonor(responderHand, m)))
}

// Steg 5 budväg 2a (2026-10-09): ingen 4m-inbjudan med accept rakt till 6m längre —
// 4m sätter trumfen (krav) och öppnaren öppnar kontrollbudsronden (`mssTrumpSetup`).
const mssSlamCtx = (_minor: Suit): SlamContext => ({ partnerMin: OPENER_1NT_MIN })
/** Uppsättningen efter kaptenens trumfsättande 4m: öppnaren visar sin billigaste kontroll, kaptenen räknar mot 15. */
const mssTrumpSetup = (minor: Suit): SlamSetup => ({ trump: minor, lastCall: `4${LETTER[minor]}`, ctx: { partnerMin: OPENER_1NT_MIN, gameForcing: true }, partnerStarts: true })
/** Uppsättningen för MSS-slammen ur auktionen: minorn är trumf, kaptenen räknar mot 15. */
export const mssSetup = (minor: Suit, openerRebidCall: string): SlamSetup => ({ trump: minor, lastCall: openerRebidCall, ctx: mssSlamCtx(minor) })

/**
 * Kaptenens FÖRSTA bud efter 1NT–2♠–3m (MSS, minorfit funnen) ur EGEN hand:
 * NT-osäker (högfärgslucka) → slamsteg i minorn eller 5m; annars 3NT under
 * slamzonen, 4NT RKC i slamzonen. `mssMinorFitContinuation` börjar med samma bud.
 */
export function mssFirstStep(responderHand: Hand, minor: Suit, openerRebidCall: string): SlamTurn {
  if (ntUnsafe(responderHand)) {
    // Kontrollbud före essfrågan (steg 5 budväg 2a, 2026-10-09): med 31+ ihop
    // (stödpoäng golvade vid hp mot visade 15) sätter 4m trumfen (krav) —
    // öppnaren visar sin billigaste kontroll, kaptenen frågar 4NT eller stannar
    // i 5m. Förr: 31–32 = inbjudan med accept rakt till 6m, 33+ = 4NT direkt.
    const floor = Math.max(hcp(responderHand), dummyPoints(responderHand, minor).dummyPoints) + OPENER_1NT_MIN
    if (floor >= 31) {
      return {
        role: 'svarare',
        call: `4${LETTER[minor]}`,
        rule: 'sätter trumfen (krav)',
        explanation: tx({ sv: `NT osäkert (högfärgslucka) och ${floor}+ ihop mot visade 15 → 4${SYM[minor]} sätter trumfen (krav). Partnern visar sin billigaste kontroll; essfrågan kommer efter kontrollbuden, annars 5${SYM[minor]}.`, en: `NT unsafe (a gap in a major) and ${floor}+ together opposite the shown 15 → 4${SYM[minor]} sets trumps (forcing). Partner shows the cheapest control; the keycard ask comes after the control bids, otherwise 5${SYM[minor]}.` }),
      }
    }
    const slam = slamCaptainFirstStep(responderHand, minor, openerRebidCall, mssSlamCtx(minor))
    if (slam) return slam
    return {
      role: 'svarare',
      call: `5${LETTER[minor]}`,
      rule: 'MSS: minorutgång',
      explanation: tx({ sv: `NT osäkert (högfärgslucka på egen hand), för svagt för slam → 5${SYM[minor]} (minorutgång).`, en: `NT unsafe (a gap in a major in my own hand), too weak for slam → 5${SYM[minor]} (minor-suit game).` }),
    }
  }
  if (hcp(responderHand) + OPENER_1NT_MIN < 33) {
    return {
      role: 'svarare',
      call: '3NT',
      rule: 'till spel',
      explanation: tx({ sv: `Balanserad utgång mot visade 15–17 → 3NT (ej slamzon).`, en: `Balanced game opposite the shown 15–17 → 3NT (not slam zone).` }),
    }
  }
  return {
    role: 'svarare',
    call: '4NT',
    rule: '1430 RKC',
    explanation: tx({ sv: `Slamzon, NT-säker minorfit → 4NT (frågar nyckelkort inför NT-slam).`, en: `Slam zone, NT-safe minor fit → 4NT (asks for keycards ahead of a notrump slam).` }),
  }
}

/**
 * MSS-fortsättningen en tur i taget ur EN hand. Öppnarens turer (RKC-svar,
 * kungsvar, inbjudans dom, rättelse) är de vanliga (`slamTurn`); kaptenens
 * väg beror på egen hand: NT-osäker → den vanliga slamsekvensen i minorn,
 * NT-säker → 3NT/4NT och placering i SANG (6NT/7NT) på nyckelkortssvaret.
 */
export function mssTurn(role: SlamRole, hand: Hand, minor: Suit, openerRebidCall: string, sofar: SlamBid[]): SlamTurn | null {
  const setup = mssSetup(minor, openerRebidCall)
  if (sofar.length === 0) return role === CAPTAIN ? mssFirstStep(hand, minor, openerRebidCall) : null
  if (sofar[sofar.length - 1].role === role) return null
  const first = sofar[0]
  if (first.role !== CAPTAIN) return null
  if (first.call === '3NT' || first.call === `5${LETTER[minor]}`) return null // placerat
  // Kaptenens trumfsättande 4m (steg 5 budväg 2a): kontrollbudsronden med
  // öppnaren först, sedan 4NT/5m — samma motor som efter 1m–1M–3m–4m.
  if (first.call === `4${LETTER[minor]}`) return slamTurn(role, hand, mssTrumpSetup(minor), sofar.slice(1))
  if (role !== CAPTAIN || ntUnsafe(hand)) return slamTurn(role, hand, setup, sofar)

  // NT-säkra vägen: 4NT → svar → 6NT / 5m / 6m; 5NT → kungsvar → 6NT / 7NT.
  if (first.call !== '4NT') return null
  const after = sofar.slice(1)
  if (after.length === 1) {
    const answerCall = after[0].call
    const floor = hcp(hand) + OPENER_1NT_MIN
    const own = keycards(hand, minor)
    const derived = partnerKeycardsFromAnswer(answerCall, own, OPENER_1NT_MIN)
    const total = own + derived.assumed
    const queenKnown = hasTrumpQueen(hand, minor) || answerCall === '5S'
    if (total <= 3) {
      // För få nyckelkort → tillbaka till den agreade minoren (5m = utgång).
      const escape = `5${LETTER[minor]}`
      if (answerCall === escape) return { role: 'svarare', call: 'P', rule: 'RKC: stopp', explanation: tx({ sv: `för få nyckelkort → passar; 5${SYM[minor]} står.`, en: `too few keycards → passes; 5${SYM[minor]} stands.` }) }
      if (bidRank(escape) > bidRank(answerCall)) return { role: 'svarare', call: escape, rule: 'RKC: stopp', explanation: tx({ sv: `för få nyckelkort → stannar i 5${SYM[minor]} (minorutgång).`, en: `too few keycards → stops in 5${SYM[minor]} (minor-suit game).` }) }
      return { role: 'svarare', call: `6${LETTER[minor]}`, rule: 'slamavslut', explanation: tx({ sv: `svaret gick förbi 5${SYM[minor]} → tvunget 6${SYM[minor]} (räknar högt).`, en: `the answer went past 5${SYM[minor]} → forced to 6${SYM[minor]} (counting high).` }) }
    }
    // Storslamszon mot visat minimum + entydigt alla fem + dam → kungfråga.
    if (floor >= 37 && derived.certain && total === 5 && queenKnown) {
      return { role: 'svarare', call: '5NT', rule: 'Sjöberg 5NT', explanation: tx({ sv: `alla fem nyckelkort + trumfdam, storslamszon → 5NT (frågar kungar).`, en: `all five keycards + trump queen, grand slam zone → 5NT (asks for kings).` }) }
    }
    const why = derived.certain
      ? total === 4
        ? tx({ sv: `ett nyckelkort saknas → 6NT (lillslam).`, en: `one keycard missing → 6NT (small slam).` })
        : tx({ sv: `alla fem nyckelkort men ingen säker storslamszon → 6NT (lillslam).`, en: `all five keycards but no certain grand slam zone → 6NT (small slam).` })
      : tx({ sv: `svaret visar ${derived.low} eller ${derived.high}; visade 15–17 talar för ${derived.assumed} → 6NT.`, en: `the answer shows ${derived.low} or ${derived.high}; the shown 15–17 points to ${derived.assumed} → 6NT.` })
    return { role: 'svarare', call: '6NT', rule: 'slamavslut', explanation: why }
  }
  if (after.length === 3 && after[1].call === '5NT') {
    const noKing = after[2].call === `6${LETTER[minor]}`
    return { role: 'svarare', call: noKing ? '6NT' : '7NT', rule: 'slamavslut', explanation: noKing ? tx({ sv: 'ingen sidokung → 6NT.', en: 'no side king → 6NT.' }) : tx({ sv: 'sidokung visad → storslam 7NT.', en: 'side king shown → grand slam 7NT.' }) }
  }
  return null
}

/**
 * Svararens fortsättning efter 1NT–2♠–3♣/3♦ (minorfit funnen). Returnerar hela
 * placeringen (asksekvens + slutbud), aldrig tom – en fit finns alltid.
 */
export function mssMinorFitContinuation(
  openerHand: Hand,
  responderHand: Hand,
  minor: Suit, // 'clubs' | 'diamonds'
  openerRebidCall: string, // '3C' | '3D'
): SlamTurn[] {
  const turns: SlamTurn[] = []
  let role: SlamRole = CAPTAIN
  for (let guard = 0; guard < 12; guard++) {
    const t = mssTurn(role, role === CAPTAIN ? responderHand : openerHand, minor, openerRebidCall, turns)
    if (!t) break
    turns.push(t)
    if (t.call === 'P') break
    role = other(role)
  }
  return turns
}
