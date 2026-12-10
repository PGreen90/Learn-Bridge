// Punkt 21–22: inkliv och tvåfärgsinkliv, systembok §7.1–7.2.
//
//   overcall          – vad bjuder vi när motståndaren öppnat 1 i färg?
//                       (enkelt inkliv, 1NT-inkliv, Michaels, ovanlig 2NT,
//                        upplysningsdubbling, pass)
//   advanceOvercall   – svar på partnerns enkla inkliv (höjning, cue=limit+,
//                       ny färg, NT)
//
// Avgränsning: hanterar motståndarens 1-läges färgöppning (1♣/1♦/1♥/1♠) – det
// vanligaste störningsläget. Svar mot deras 1NT (DONT) ligger i `dont.ts`, mot
// konventionella/svaga öppningar i `defense-conventional.ts`, och dubblingar när
// VI öppnat (negativ/responsiv/stöd) i `doubles.ts`.

import type { Hand, Rank, Suit } from '../../types/bridge'
import { pointsWithFloor } from './evaluation'
import { hcp, isBalanced, lengths } from './hand'
import type { ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const SUIT_OF_LETTER: Record<string, Suit> = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' }
const rankIdx = (s: Suit) => RANK_ORDER.indexOf(s)
const isMinor = (s: Suit) => s === 'clubs' || s === 'diamonds'

/** Tolkar en 1-läges färgöppning ("1H" → hearts). null annars (t.ex. 1NT). */
export function openingSuit(call: string): Suit | null {
  const m = call.match(/^1(C|D|H|S)$/)
  return m ? SUIT_OF_LETTER[m[1]] : null
}

const TOP5: Rank[] = ['A', 'K', 'Q', 'J', '10']

/** Kvalitetsfärg (§7.1 "färgkvalitet går före poäng"): 3+ av topp-5 i färgen. */
function goodSuit(hand: Hand, suit: Suit): boolean {
  return hand.filter((c) => c.suit === suit && TOP5.includes(c.rank)).length >= 3
}

/** Grov stopp-koll för NT: A, Kx, Qxx eller J10xx. */
export function hasStopper(hand: Hand, suit: Suit): boolean {
  const ranks = hand.filter((c) => c.suit === suit).map((c) => c.rank)
  const n = ranks.length
  const has = (r: Rank) => ranks.includes(r)
  if (has('A')) return true
  if (has('K') && n >= 2) return true
  if (has('Q') && n >= 3) return true
  if (has('J') && has('10') && n >= 4) return true
  return false
}

/** Nivån vårt inkliv hamnar på (1 om vår färg rankar över deras, annars 2). */
function overcallLevel(our: Suit, their: Suit): number {
  return rankIdx(our) > rankIdx(their) ? 1 : 2
}

/** Längsta inklivbara 5+ färg (≠ deras); lika längd → högst rankad. */
function bestOvercallSuit(len: Record<Suit, number>, their: Suit): Suit | null {
  let best: Suit | null = null
  for (const s of RANK_ORDER) {
    if (s === their || len[s] < 5) continue
    if (best === null || len[s] > len[best] || (len[s] === len[best] && rankIdx(s) > rankIdx(best))) best = s
  }
  return best
}

/**
 * Vad bjuder vi över motståndarens 1-läges färgöppning? §7.1–7.2.
 *
 * `balancing` = sitter vi i BALANSERINGSSITS (deras öppning har följts av två
 * pass, given är på väg att passas ut)? Då "lånar vi en kung": partnern är
 * markerad med värden, så §7-golven sänks med 3 hp (ägarbeslut 2026-07-05).
 * Sänks: enkelt inkliv 8→5, upplysnings-X 12→9 (perfekt form 10→7), och
 * 1NT-inklivet flyttas 15–18 → 11–14 (klassisk återöppnings-1NT). Michaels/
 * ovanlig 2NT (formbud) och den starka 17+-X:en rörs inte.
 *
 * F4 (D9, 2026-08-07): inklivsgolven (enkelt inkliv + upplysnings-X) läser
 * TP = `max(hp, startpoäng)` — en formstark hand kliver in ett golv tidigare.
 * ADDITIVT ovanpå kungalånet (TP = formspak, kungen = sitsspak). Rå HP behålls
 * där form inte hör hemma: 1NT-fönstren (sang), inklivstaket 16, 17+-styrningen
 * och hoppinklivet (spärrmaterial ska förbli spärr).
 */
export function overcall(hand: Hand, theirCall: string, balancing = false, partnerPassed = false): ResponseResult {
  const their = openingSuit(theirCall)
  const pass: ResponseResult = { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen lämplig aktion → pass.', en: 'no suitable action → Pass.' }) }
  if (!their) return pass

  const p = hcp(hand)
  const fp = pointsWithFloor(hand, null, 'starting') // F4: golven läser max(hp, startpoäng)
  const len = lengths(hand)
  const unbid = RANK_ORDER.filter((s) => s !== their)
  const relief = balancing ? 3 : 0 // "låna en kung" – sänk HP-golven i balansering

  // 1) Ovanlig 2NT: 5-5 i de två lägsta objudna färgerna, MED värden. Formen
  // ensam räcker inte (felrapport #76: 1 HP tvingar partnern upp på 3-läget utan
  // vare sig försvar eller stickstyrka). Golv 8 HP (ägarbeslut 2026-09-17) – ett
  // flatt golv, formbudet "lånar" ingen kung i balansering (se doc ovan). Taket
  // är öppet – 5-5 är "svag eller stark" (den starka 17+-varianten bjuder 2NT).
  const twoLowest = unbid.slice(0, 2)
  if (len[twoLowest[0]] >= 5 && len[twoLowest[1]] >= 5 && p >= 8) {
    return { call: '2NT', rule: 'ovanlig 2NT', explanation: tx({ sv: `5-5 i ${SYM[twoLowest[0]]}+${SYM[twoLowest[1]]} (8+ hp) → 2NT (ovanlig, två lägsta objudna).`, en: `5-5 in ${SYM[twoLowest[0]]}+${SYM[twoLowest[1]]} (8+ HCP) → 2NT (Unusual 2NT, the two lowest unbid suits).` }) }
  }

  // 2) Michaels cue-bud (5-5).
  if (isMinor(their)) {
    if (len.hearts >= 5 && len.spades >= 5) {
      return { call: `2${BID[their]}`, rule: 'Michaels', explanation: tx({ sv: `5-5 i högfärgerna → 2${SYM[their]} (Michaels cue).`, en: `5-5 in the majors → 2${SYM[their]} (Michaels cuebid).` }) }
    }
  } else {
    // Ägarbeslut 2026-09-22: Michaels visar ALLTID de två HÖGSTA objudna färgerna
    // (över en högfärg = den andra högfärgen + RUTER); ovanlig 2NT tar de två
    // lägsta. Högfärg + klöver visas alltså inte med ett tvåfärgsbud.
    const otherMajor: Suit = their === 'hearts' ? 'spades' : 'hearts'
    if (len[otherMajor] >= 5 && len.diamonds >= 5) {
      return { call: `2${BID[their]}`, rule: 'Michaels', explanation: tx({ sv: `5-5 ${SYM[otherMajor]} + ${SYM.diamonds} (de två högsta objudna) → 2${SYM[their]} (Michaels cue).`, en: `5-5 ${SYM[otherMajor]} + ${SYM.diamonds} (the two highest unbid suits) → 2${SYM[their]} (Michaels cuebid).` }) }
    }
  }

  // 3) 1NT-inkliv: 15–18 balanserad med stopp (direkt); 11–14 i balansering
  // (klassisk återöppnings-1NT – den starka 15–18-handen dubblar först där).
  const ntLow = balancing ? 11 : 15
  const ntHigh = balancing ? 14 : 18
  if (isBalanced(hand) && p >= ntLow && p <= ntHigh && hasStopper(hand, their)) {
    return { call: '1NT', rule: '1NT-inkliv', explanation: tx({ sv: `Balanserad (${ntLow}–${ntHigh} hp) med stopp i ${SYM[their]} → 1NT-inkliv (kör 1NT-systemet).`, en: `Balanced (${ntLow}–${ntHigh} HCP) with a stopper in ${SYM[their]} → 1NT overcall (systems on).` }) }
  }

  // 3.5) 17+ STARK ENFÄRGSHAND (ägarregel, felrapport #23): en hand med 17+ hp och
  // en egen lång färg är FÖR STARK för ett enkelt inkliv – partnern kan passa
  // inklivet och en kall utgång missas. Starta i stället med X (upplysning, rondkrav)
  // oavsett fördelning; på nästa varv "överröstar" vi partnern och bjuder vår egna
  // färg, och DÅ är den starka enfärgshanden signalerad. (Balanserade 17–18 med
  // stopp tas redan av 1NT-inklivet ovan, så hit når bara den obalanserade starka
  // handen.)
  const strongSuit = bestOvercallSuit(len, their)
  if (p >= 17 && strongSuit) {
    return { call: 'X', rule: 'upplysningsdubbling (stark)', explanation: tx({ sv: `17+ hp – för starkt för ett enkelt inkliv → X (upplysning; visar egen färg på nästa varv, stark enfärgshand).`, en: `17+ HCP – too strong for a simple overcall → X (takeout; shows own suit next round, strong one-suiter).` }) }
  }

  // 4) Upplysningsdubbling: kort i deras färg, stöd i övriga. Ägarbeslut
  // 2026-07-03 (aggressiv standard, uppföljning felrapport #5): golvet är
  // 10 hp – men BARA med perfekt form (max 2 i deras färg + stöd i alla
  // objudna + INGEN egen 5-korts färg, då inkliver vi hellre). Med
  // öppningsstyrka (12+) räcker som förut även en hand med 5-korts färg.
  // Jämna händer utan korthet dubblar bara med öppningsstyrka (4b).
  const shortTheirs = len[their] <= 2
  const supportUnbid = unbid.every((s) => len[s] >= 3)
  const longestUnbid = Math.max(...unbid.map((s) => len[s]))
  if (shortTheirs && supportUnbid && ((fp.points >= 12 - relief && longestUnbid <= 5) || (fp.points >= 10 - relief && longestUnbid <= 4))) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `10+ hp, korthet i ${SYM[their]}, stöd i övriga → X (upplysning).`, en: `10+ HCP, shortness in ${SYM[their]}, support for the other suits → X (takeout).` }) }
  }
  // 4b) Jämn ÖPPNINGSHAND med TRE kort i deras färg (felrapport #84, 2026-09-26):
  //     ♠AKQ9 ♥QT4 ♦K82 ♣642 (14 hp) passade över 1♣ och 2♠ gick tre bet. Med
  //     stöd i alla objudna är handen 4-3-3-3 – ingen 5-korts färg att kliva in
  //     med, för svag för 1NT-inklivet (eller utan stopp) – så X är enda vägen
  //     in. Offshape-X:et kräver öppningsstyrka (12+, kungalånet gäller); under
  //     12 passar den jämna handen som förut (ägarbeslut 2026-07-03, H1).
  if (len[their] === 3 && supportUnbid && fp.points >= 12 - relief) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `12+ hp, jämn hand med tre kort i ${SYM[their]} och stöd i alla objudna → X (upplysning).`, en: `12+ HCP, balanced hand with three cards in ${SYM[their]} and support for all unbid suits → X (takeout).` }) }
  }

  // 5) Enkelt inkliv: bra 5+ färg, 8–16 hp (golv 8→5 i balansering; golvet
  // läser TP). Två F4-VAKTER på TP-lyftet:
  //   a) spärrmaterial (6+ färg, rå 6–10 hp) lyfts INTE — det ska förbli ett
  //      svagt hoppinkliv (regel 6), inte bli "konstruktivt";
  //   b) lyftet kräver KVALITETSFÄRG (3+ av topp-5) — "färgkvalitet går före
  //      poäng": ett under-golvet-inkliv ska bäras av färgen, inte av
  //      längdpoäng på skräpfärger (frö 20261020: 5-5 med QJ975 ska passa).
  const ov = bestOvercallSuit(len, their)
  const preemptMaterial = ov !== null && len[ov] >= 6 && p <= 10
  const ovPts = ov && goodSuit(hand, ov) && !preemptMaterial ? fp.points : p
  // Löftet: inklivsintervallet (taket 16 – 17+ dubblar; golvet sänks i balansering).
  const ovRange = `${8 - relief}–16 hp`
  const ovRangeEn = `${8 - relief}–16 HCP`
  // Ägarbeslut 2026-11-13 (felrapport #118): HAR PARTNERN PASSAT är sexkorts-
  // färg med 6–10 hp ett hoppinkliv (regel 6) — utgången är långt borta, så
  // spärren väger tyngst. Utan partnerns pass kliver 8–10 in på 1-läget som förut.
  const hoppEfterPass = partnerPassed && !balancing && preemptMaterial && p >= 6
  if (ov && ovPts >= 8 - relief && p <= 16 && !hoppEfterPass) {
    const lvl = overcallLevel(ov, their)
    // Svagt hoppinkliv: 6-korts färg, 6–10 hp som annars hade krävt 2-läget.
    return { call: `${lvl}${BID[ov]}`, rule: 'enkelt inkliv', explanation: tx({ sv: `${ovRange} med 5+ ${SYM[ov]} → ${lvl}${SYM[ov]} (inkliv).`, en: `${ovRangeEn} with 5+ ${SYM[ov]} → ${lvl}${SYM[ov]} (overcall).` }) }
  }

  // 6) Svagt hoppinkliv: 6-korts färg, 6–10 hp (spärr).
  if (ov && len[ov] >= 6 && p >= 6 && p <= 10) {
    const lvl = overcallLevel(ov, their) + 1
    return { call: `${lvl}${BID[ov]}`, rule: 'hoppinkliv', explanation: tx({ sv: `(6–10 hp) med 6+ ${SYM[ov]} → ${lvl}${SYM[ov]} (svagt hoppinkliv, spärr).`, en: `(6–10 HCP) with 6+ ${SYM[ov]} → ${lvl}${SYM[ov]} (weak jump overcall, preempt).` }) }
  }

  // 7) 17+ SOM INTE FICK PLATS I NÅGOT FÖNSTER: sälj ALDRIG given → X.
  // Felrapport #40: en 20-poängare vars enda långfärg var ÖPPNARENS färg
  // (KQJ964 hjärter över 1♥) hade ingen väg in — regel 3.5 kräver en EGEN 5+
  // färg, upplysnings-X:et (regel 4) kräver korthet i deras färg, och det
  // naturliga inklivet är kapat vid 16. Handen passade och 1♥ såldes på fläcken.
  // Samma utlopp som §7.6-försvaret redan har mot svaga tvåor och spärrar
  // (`defendWeakTwo`/`defendPreempt`): partnern måste svara, och den starka
  // handen får beskriva sig på nästa varv.
  if (p >= 17) {
    return { call: 'X', rule: 'upplysningsdubbling (stark)', explanation: tx({ sv: `17+ hp – för stark för att sälja given → X (upplysning).`, en: `17+ HCP – too strong to sell out → X (takeout).` }) }
  }

  return pass
}

/**
 * X när motståndarna bjudit TVÅ 1-lägesfärger (öppning + svar i ny färg), t.ex.
 * 1♦–(P)–1♥ och vi sitter direkt över svararen. §7.3 "efter två bjudna färger".
 *
 * Ägarregel 2026-07-05: X lovar **4+4+ i de två OBJUDNA färgerna** (äkta 4-4 –
 * partnern har bara två färger att välja mellan; en 5-korts objuden färg
 * inkliver vi hellre), 10+ hp.
 *
 * F6 (C5, 2026-08-08): den STARKA ENFÄRGSHANDEN (17+ hp med egen 5+ OBJUDEN
 * färg) dubblar också här – för stark för ett inkliv som kan passas ut, precis
 * som över enbart öppningen (regel 3.5 i `overcall`, felrapport #23). Färgen
 * visas på nästa varv (`ownStrongDoubleRebid` i budlådan) = stark enfärgshand,
 * rondkrav. Färgen måste vara OBJUDEN – annars finns inget eget återbud.
 */
export function takeoutOfResponse(hand: Hand, openSuit: Suit, respSuit: Suit): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const unbid = RANK_ORDER.filter((s) => s !== openSuit && s !== respSuit)
  const [u1, u2] = unbid

  // Stark enfärgshand: 17+ med egen 5+ objuden färg (längst; lika → högst rankad).
  let strong: Suit | null = null
  for (const s of unbid) {
    if (len[s] < 5) continue
    if (!strong || len[s] > len[strong] || (len[s] === len[strong] && rankIdx(s) > rankIdx(strong))) strong = s
  }
  if (p >= 17 && strong) {
    return { call: 'X', rule: 'upplysningsdubbling (stark)', explanation: tx({ sv: `17+ hp – för starkt för ett inkliv som kan passas ut → X (upplysning; visar egen färg på nästa varv, stark enfärgshand).`, en: `17+ HCP – too strong for an overcall that may be passed out → X (takeout; shows own suit next round, strong one-suiter).` }) }
  }

  // Exakt 4-4 i de objudna, 10+ hp (en 5-korts objuden färg inkliver vi hellre).
  if (p >= 10 && len[u1] === 4 && len[u2] === 4) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `10+ hp, 4-4 i ${SYM[u1]}+${SYM[u2]} (deras ${SYM[openSuit]}+${SYM[respSuit]} objudna) → X (upplysning).`, en: `10+ HCP, 4-4 in ${SYM[u1]}+${SYM[u2]} (the suits unbid besides their ${SYM[openSuit]}+${SYM[respSuit]}) → X (takeout).` }) }
  }

  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen aktion över deras två bjudna färger → pass.', en: 'no action over their two bid suits → Pass.' }) }
}

/**
 * Naturligt inkliv i SANDWICH-sitsen (motorbytet etapp 4 familj 4,
 * 2026-09-08): motståndarna har bjudit öppning + svar i två 1-lägesfärger
 * (t.ex. 1♦–(P)–1♥) och jag sitter direkt över svararen, partnern har passat.
 * Partnern är begränsad och båda motståndarna har visat värden, så bara det
 * SUNDA enkla inklivet: 5+ i en OBJUDEN färg — på 1-läget kvalitetsfärg
 * (3 av topp-5) och 10+ hp, på 2-läget 11+ hp och 6+ kort (eller 5 med
 * kvalitet). Tak 16 (17+ dubblar, `takeoutOfResponse`). Inga hoppinkliv,
 * ingen sandwich-1NT här (passa och balansera hellre). Dubblingen (4-4 i de
 * objudna / stark enfärg) prövas FÖRE denna i tabellen.
 */
export function overcallOfResponse(hand: Hand, openSuit: Suit, respSuit: Suit): ResponseResult {
  const pass: ResponseResult = { call: 'P', rule: 'pass', explanation: tx({ sv: 'inget sunt inkliv över deras två färger → pass.', en: 'no sound overcall over their two suits → Pass.' }) }
  const p = hcp(hand)
  if (p > 16) return pass
  const len = lengths(hand)
  const unbid = RANK_ORDER.filter((s) => s !== openSuit && s !== respSuit)
  let best: Suit | null = null
  for (const s of unbid) {
    if (len[s] < 5) continue
    if (best === null || len[s] > len[best] || (len[s] === len[best] && rankIdx(s) > rankIdx(best))) best = s
  }
  if (!best) return pass
  const level = rankIdx(best) > rankIdx(respSuit) ? 1 : 2
  const ok = level === 1
    ? p >= 10 && goodSuit(hand, best)
    : p >= 11 && (len[best] >= 6 || goodSuit(hand, best))
  if (!ok) return pass
  return {
    call: `${level}${BID[best]}` as ResponseResult['call'],
    rule: 'enkelt inkliv',
    explanation: tx({ sv: `${level === 1 ? '10' : '11'}–16 hp med 5+ ${SYM[best]} över deras ${SYM[openSuit]}+${SYM[respSuit]} → ${level}${SYM[best]} (inkliv i sandwich-sitsen).`, en: `${level === 1 ? '10' : '11'}–16 HCP with 5+ ${SYM[best]} over their ${SYM[openSuit]}+${SYM[respSuit]} → ${level}${SYM[best]} (overcall in the sandwich seat).` }),
  }
}

/** Billigaste lagliga budet i `suit` STRIKT över partnerns tvåfärgsbud `refCall`. */
function cheapestBid(suit: Suit, refCall: string): string {
  const m = refCall.match(/^(\d)(NT|C|D|H|S)$/)
  if (!m) return `${BID[suit]}` // ska aldrig hända
  const refLevel = Number(m[1])
  if (m[2] === 'NT') return `${refLevel + 1}${BID[suit]}` // NT är högst i nivån → upp ett steg
  const refSuit = SUIT_OF_LETTER[m[2]]
  const level = rankIdx(suit) > rankIdx(refSuit) ? refLevel : refLevel + 1
  return `${level}${BID[suit]}`
}

/**
 * Advancers svar på partnerns TVÅFÄRGSINKLIV (Michaels / ovanlig 2NT). §7.2.
 *
 * Ägarbeslut 2026-07-01: advancern ger **preferens till den av partnerns visade
 * färger hon själv är längst i** (lika längd → högfärgen). I en **ostörd**
 * budgivning får hon **aldrig passa** – hon måste ta ut tvåfärgshanden. Är
 * motståndarna inne (`contested`) finns spelrum för pass, och partnern kan bjuda
 * igen för att visa sin ospecificerade färg (relevant för Michaels över deras
 * högfärg, där ena färgen är en okänd minor).
 *
 * `partnerCall` = partnerns bud ("2C"/"2D"/"2H"/"2S" = Michaels-cue, "2NT" =
 * ovanlig). `theirSuit` = motståndarens öppningsfärg. `overCall` = det
 * SENASTE kontraktsbudet att bjuda över (etapp 4 familj 1, frö 20262021:
 * motståndarna höjde sin egen färg över tvåfärgsbudet — preferensplikten
 * består, budet hamnar bara ett läge högre); utelämnat = partnerns bud.
 * Trycks preferensen upp till 4-läget i konkurrens krävs 4+ kort i färgen
 * eller 8+ hp — annars pass (lagen om totala stick: 5-5 + 3 = 8 trumf).
 */
export function advanceTwoSuiter(hand: Hand, partnerCall: string, theirSuit: Suit, contested = false, overCall?: string): ResponseResult {
  const over = overCall ?? partnerCall
  const guarded = (r: ResponseResult, suit: Suit): ResponseResult => {
    const level = Number(r.call[0])
    const L = lengths(hand)[suit]
    const p = hcp(hand)
    // 4-läget: 4+ kort ELLER 8+ hp; 5-läget: 4+ kort OCH 8+ hp. Annars pass.
    const ok = level <= 3 || (level === 4 ? L >= 4 || p >= 8 : L >= 4 && p >= 8)
    if (contested && !ok) {
      return { call: 'P', rule: 'pass', explanation: tx({ sv: `motståndarna tryckte upp preferensen till ${level}-läget; med ${L} ${SYM[suit]} och ${p} hp passar jag (spelrum för pass i konkurrens).`, en: `the opponents pushed the preference to the ${level} level; with ${L} ${SYM[suit]} and ${p} HCP I pass (room to pass in competition).` }) }
    }
    return r
  }
  const p = hcp(hand)
  const len = lengths(hand)
  const unbid = RANK_ORDER.filter((s) => s !== theirSuit)

  // Vilka färger LOVAR partnern konkret?
  let known: Suit[]
  if (partnerCall === '2NT') {
    known = unbid.slice(0, 2) // ovanlig 2NT = de två lägsta objudna (båda kända)
  } else if (isMinor(theirSuit)) {
    known = ['hearts', 'spades'] // Michaels över deras minor = båda högfärgerna
  } else {
    // Ägarbeslut 2026-09-22: Michaels = de två HÖGSTA objudna → andra högfärgen + ruter (båda kända).
    known = [theirSuit === 'hearts' ? 'spades' : 'hearts', 'diamonds']
  }

  const passContested: ResponseResult = { call: 'P', rule: 'pass', explanation: tx({ sv: 'motståndarna är inne → pass (partnern kan bjuda igen och visa sin färg).', en: 'the opponents are in → Pass (partner can bid again to show the suit).' }) }

  // Båda färgerna är alltid kända (Michaels = två högsta objudna, 2NT = två lägsta): bjud den vi är
  // längst i (lika längd → högre rankad = högfärgen).
  let best = known[0]
  for (const s of known) {
    if (len[s] > len[best] || (len[s] === len[best] && rankIdx(s) > rankIdx(best))) best = s
  }
  // Contested utan fit i någon av färgerna och svag → passa (spelrum finns).
  if (contested && known.every((s) => len[s] < 3) && p < 8) return passContested
  const call = cheapestBid(best, over)
  return guarded({ call, rule: 'advance tvåfärg (preferens)', explanation: tx({ sv: `${SYM[best]} (den jag är längst i av partnerns färger) → ${call[0]}${SYM[best]} (preferens).`, en: `${SYM[best]} (my longest of partner's suits) → ${call[0]}${SYM[best]} (preference).` }) }, best)
}

/**
 * Svar på partnerns enkla inkliv (advancer). §7.1. `overcallLevel` = nivån
 * partnerns inkliv låg på (styr hoppet i en fit-jump); default 1.
 *
 * Etapp 4 familj 1 (2026-09-08): funktionen bär även 2-LÄGESINKLIVET (förr
 * svarade det gamla lagrets allmänna fit-höjning där, som krävde 4 kort).
 * På 2-läget gäller: ny färg bjuds aldrig i deras färg, sangsvaret är 2NT
 * (11+ hp med stopp — 1NT finns inte), och cue/höjning/fit-jump följer samma
 * tabell som på 1-läget (3-korts stöd räcker: inklivet lovar 5+, på 2-läget
 * en bra färg).
 *
 * F4 (D9): fit-trösklarna (fit-jump 10+, cue 11+) läser STÖDPOÄNG
 * `max(hp, dummyPoints)` — samma mått som live-lagrets `raiseWithFit`.
 * Ny färg och NT-svaren behåller rå HP (ingen fit etablerad resp. sang).
 */
export function advanceOvercall(hand: Hand, partnerSuit: Suit, theirSuit: Suit, overcallLevel = 1): ResponseResult {
  const p = hcp(hand)
  const sp = pointsWithFloor(hand, partnerSuit, 'support')
  const len = lengths(hand)
  const support = len[partnerSuit]
  const sym = SYM[partnerSuit]
  const bid = BID[partnerSuit]

  if (p < 6 && support < 3) return { call: 'P', rule: 'pass', explanation: tx({ sv: `för svagt utan stöd → pass.`, en: `too weak without support → Pass.` }) }

  // Fit-jump (§7.1, rad 714): bra stöd (4+) + egen 5+ sidofärg, inbjudande+ →
  // HOPP i sidofärgen (visar fit + trickkälla). Går före cue när en klar
  // sidofärg finns. Hoppnivån = billigaste läget för färgen + 1.
  if (support >= 4 && sp.points >= 10) {
    let side: Suit | null = null
    for (const s of RANK_ORDER) {
      if (s === partnerSuit || s === theirSuit || len[s] < 5) continue
      if (side === null || len[s] > len[side] || (len[s] === len[side] && rankIdx(s) > rankIdx(side))) side = s
    }
    if (side) {
      const cheapest = rankIdx(side) > rankIdx(partnerSuit) ? overcallLevel : overcallLevel + 1
      const jump = cheapest + 1
      return { call: `${jump}${BID[side]}`, rule: 'fit-jump', explanation: tx({ sv: `10+ stödpoäng, 4+ stöd + 5+ ${SYM[side]} → ${jump}${SYM[side]} (fit-jump, inbjudande+).`, en: `10+ support points, 4+ support + 5+ ${SYM[side]} → ${jump}${SYM[side]} (fit jump, invitational+).` }) }
    }
  }

  // Cue-bud i deras färg = limithöjning eller bättre (bra stöd, krav).
  if (support >= 3 && sp.points >= 11) {
    return { call: `2${BID[theirSuit]}`, rule: 'cue (limithöjning+)', explanation: tx({ sv: `11+ stödpoäng, 3+ stöd → cue ${SYM[theirSuit]} (limithöjning+, krav).`, en: `11+ support points, 3+ support → cuebid ${SYM[theirSuit]} (limit raise+, forcing).` }) }
  }

  // Höjning: stöd, konkurrens (inte inbjudan i sig). Över ett 2-lägesinkliv
  // hamnar höjningen på 3-läget — då krävs minst 6 stödpoäng (K3:s golv;
  // 8 trumf tävlar inte till 3-läget på en bust).
  if (support >= 3 && (overcallLevel === 1 || sp.points >= 6)) {
    const lvl = rankIdx(partnerSuit) > rankIdx(theirSuit) ? 2 : 3
    return { call: `${lvl}${bid}`, rule: 'höjning', explanation: tx({ sv: `3+ stöd, under limithöjning → ${lvl}${sym} (konkurrenshöjning).`, en: `3+ support, below a limit raise → ${lvl}${sym} (competitive raise).` }) }
  }

  // Ny färg: naturlig, konstruktiv (ej krav), på BILLIGASTE nivån (etapp 4
  // familj 1: förr alltid 2-läget — 1♣–(1♦)–P–2♥ var ett omotiverat hopp).
  // Aldrig deras färg (det vore ett cue), aldrig upp en nivå (då räcker inte
  // "konstruktiv").
  const ownSuit = bestOvercallSuit(len, partnerSuit)
  if (ownSuit && ownSuit !== theirSuit && p >= 8 && rankIdx(ownSuit) > rankIdx(partnerSuit)) {
    return { call: `${overcallLevel}${BID[ownSuit]}`, rule: 'ny färg', explanation: tx({ sv: `8+ hp med 5+ ${SYM[ownSuit]} → ${overcallLevel}${SYM[ownSuit]} (naturlig, ej krav).`, en: `8+ HCP with 5+ ${SYM[ownSuit]} → ${overcallLevel}${SYM[ownSuit]} (natural, non-forcing).` }) }
  }

  // NT: stopp i deras färg, balanserad, lämplig styrka. Över ett 2-lägesinkliv
  // finns bara 2NT (11+).
  if (isBalanced(hand) && hasStopper(hand, theirSuit) && p >= 8) {
    const call = p >= 11 ? '2NT' : overcallLevel === 1 ? '1NT' : null
    if (call) return { call, rule: 'NT-svar', explanation: tx({ sv: `Balanserad ${call === '2NT' ? '(11+ hp)' : '(8–10 hp)'} med stopp i ${SYM[theirSuit]} → ${call}.`, en: `Balanced ${call === '2NT' ? '(11+ HCP)' : '(8–10 HCP)'} with a stopper in ${SYM[theirSuit]} → ${call}.` }) }
  }

  return { call: 'P', rule: 'pass', explanation: tx({ sv: `inget lämpligt → pass.`, en: `nothing suitable → Pass.` }) }
}
