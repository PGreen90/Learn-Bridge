// OVANLIG 2NT — FORTSÄTTNINGEN, OSTÖRD (systemboken §7.2). Ägarbeslut
// 2026-09-21/22: "ta så mycket från Michaels som går att anpassa hit" + fyra
// besked om lågfärgsfiten. Förebild: michaels-continuations.ts.
//
//   (1x) – 2NT [två LÄGSTA objudna] – (pass) – ?   … motståndarna tysta hela vägen.
//   över 1♥/1♠ = ♣+♦ · över 1♦ = ♣+♥ · över 1♣ = ♦+♥.
//
// ADVANCERN (partnern får aldrig passa ostört):
//   • preferens på lägsta nivå (3-läget) = AVSLUT, kan ha 0 poäng; 3+ hjärter →
//     hjärter (som Michaels-högfärgen), annars den längre färgen, lika → den
//     BILLIGARE;
//   • cue i deras färg = utgångsintresse, krav. HJÄRTERFIT (över 1♣/1♦): 8+ hp
//     och 3+ hjärter, som Michaels. LÅGFÄRGSFIT över 1♥/1♠: cuen (3♥/3♠) ligger
//     ÖVER preferensnivån och tvingar till 4-läget → 11+ hp och 3+ stöd (ägarbesked);
//   • hopp 4m = spärr: under 8 hp med fyrkorts stöd;
//   • 5m direkt = stöd och 12+ hp (över en högfärg: FYRKORTS stöd — med trekorts
//     stöd frågar cuen först; över en lågfärg finns ingen lågfärgscue);
//   • 3NT = avslut: 15+ hp, inget trekorts stöd, stopp i deras färg;
//   • EGEN FÄRG: sexkortsfärg BARA med högst ETT kort i BÅDA partnerns färger.
// INKLIVAREN efter avslutet:
//   • lågfärg (ägarbesked, "ett snäpp högre" — elva stick): t.o.m. 16 hp pass ·
//     17–19 inbjudan 4m · 20+ 5m;
//   • hjärter: preferensen ligger redan på 3-läget → 18+ 4♥, annars pass (Michaels);
//   • efter cuen: t.o.m. 10 hp billigaste färgen på lägsta nivå; 11+ = utgångskrav
//     (hjärterfit: 4♥ · lågfärg: 4♦, eller 5m med sexkorts lågfärg);
//   • efter spärrhoppet: 16+ → 5m, annars pass.
// ADVANCERNS ANDRA TUR: accepterar 4m-inbjudan med 8+ hp; efter cuen placerar hon
//   kontraktet i sin fit (mot svagt svar: 4♥ med 12+ / 5m med 15+, annars stopp).
// SLAM = systems on (ägarbeslut 2026-09-21): är poängen BEKRÄFTADE för slam (egen
//   hp + partnerns visade minimum ≥ 33) och vi ligger på 4-läget → 4NT (1430 RKC),
//   även med lågfärg som trumf. Dessutom den vanliga konkurrens-slamraden vid hjärterfit.
//
// Blandar sig motståndarna i efter 2NT gäller de äldre reglerna (advanceTwoSuiter,
// twoSuiterContinues) — modulen svarar då null. Läser BUDEN, aldrig regelnamn.
// Ärlig inferens: bara egen hand + auktionen.

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { parseContractBid, PARTNER, SUIT_OF_LETTER, type AuctionFacts } from './auction-facts'
import { legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { competitiveSlamTry, confirmedSlamAsk } from './competitive-slam'
import { hcp, lengths } from './hand'
import { hasStopper } from './overcalls'
import type { Kunskap } from './overcall-continuations'
import { side } from './play'
import { tx } from '../../i18n/tx'

/** Trösklar (hp). Michaels-värdena där de går att föra över; lågfärgstrappan = ägarbesked. */
export const OVANLIG_2NT = {
  cueHjarter: 8, // advancerns cue med hjärterfit (Michaels)
  cueLag: 11, // advancerns cue över 1♥/1♠ (ägarbesked: högre golv)
  sparr: 8, // spärrhoppet: UNDER 8 hp
  direktUtgang: 12, // advancerns 5m direkt
  sang: 15, // advancerns 3NT
  inbjudanLag: 17, // inklivaren efter 3m: 17–19 → 4m
  utgangLag: 20, // … 20+ → 5m
  utgangHjarter: 18, // inklivaren efter 3♥: 18+ → 4♥
  accept: 8, // advancern accepterar 4m
  starkEfterCue: 11, // inklivaren efter cuen: 11+ = utgångskrav
  utgangMotSvagHjarter: 12, // advancern mot svagt svar: 4♥
  utgangMotSvagLag: 15, // … 5m
  efterSparr: 16, // inklivaren efter spärrhoppet
} as const

const ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']

interface Lage {
  ink: Seat
  adv: Seat
  their: Suit
  theirL: string
  /** Partnerns två färger, den billigare först. */
  visade: [Suit, Suit]
  /** Den fjärde färgen (varken deras eller partnerns). */
  fjarde: Suit
  /** Visar 2NT hjärter (deras öppning var en lågfärg)? */
  hjarter: boolean
  /** Vår sidas bud efter 2NT, i ordning (advancern först). */
  ours: ResolvedCall[]
}

function lage(f: AuctionFacts): Lage | null {
  const open = f.opening
  if (!open || f.weOpened || open.level !== 1 || open.strain === 'NT') return null
  const h = f.history
  const oi = h.findIndex((c) => c.seat === open.seat && parseContractBid(c.bid))
  const ci = h.findIndex((c, i) => i > oi && c.bid !== 'P')
  if (ci < 0) return null
  const nt = h[ci]
  if (side(nt.seat) !== side(f.seat) || nt.bid !== '2NT') return null
  const tail = h.slice(ci + 1)
  if (tail.some((c) => side(c.seat) !== side(f.seat) && c.bid !== 'P')) return null // de blandade sig i → äldre regler
  const their = SUIT_OF_LETTER[open.strain]
  const objudna = ORDER.filter((s) => s !== their)
  return {
    ink: nt.seat, adv: PARTNER[nt.seat], their, theirL: open.strain,
    visade: [objudna[0], objudna[1]], fjarde: objudna[2],
    hjarter: objudna[1] === 'hearts',
    ours: tail.filter((c) => side(c.seat) === side(f.seat)),
  }
}

const sym = (s: Suit) => SWE_SYM[letterOfSuit(s)]
const bud = (n: number, s: Suit) => `${n}${letterOfSuit(s)}` as Bid
const arLag = (s: Suit) => s === 'clubs' || s === 'diamonds'

/** Advancerns fit: 3+ hjärter → hjärter; annars den längre av partnerns färger, lika → den billigare. */
function fitFarg(hand: Hand, l: Lage): Suit {
  const len = lengths(hand)
  if (l.hjarter && len.hearts >= 3) return 'hearts'
  return len[l.visade[1]] > len[l.visade[0]] ? l.visade[1] : l.visade[0]
}

// ---------------------------------------------------------------------------
// Advancerns första tur
// ---------------------------------------------------------------------------

function advancernForst(hand: Hand, f: AuctionFacts, l: Lage): Kunskap | null {
  const p = hcp(hand)
  const len = lengths(hand)
  const legal = legalCalls(f.history, f.seat)
  const cue = `3${l.theirL}` as Bid
  const O = OVANLIG_2NT

  // Egen sexkortsfärg: bara med högst ETT kort i BÅDA partnerns färger.
  if (len[l.fjarde] >= 6 && l.visade.every((s) => len[s] <= 1)) {
    const b = bud(3, l.fjarde)
    if (legal.includes(b)) {
      return { call: b, rule: 'advance ovanlig 2NT: egen färg', explanation: tx({ sv: `Högst ett kort i båda partnerns färger och en egen sexkorts ${sym(l.fjarde)} → ${prettyBid(b)} (naturligt, ej krav).`, en: `At most one card in each of partner's suits and a six-card ${sym(l.fjarde)} suit of my own → ${prettyBid(b)} (natural, non-forcing).` }) }
    }
  }
  if (p >= O.sang && l.visade.every((s) => len[s] <= 2) && hasStopper(hand, l.their) && legal.includes('3NT' as Bid)) {
    return { call: '3NT', rule: 'advance ovanlig 2NT: 3NT', explanation: tx({ sv: `Stark hand utan trekorts stöd i partnerns färger och med stopp i deras ${sym(l.their)} → 3NT (avslut).`, en: `Strong hand without three-card support for partner's suits and with a stopper in their ${sym(l.their)} → 3NT (sign-off).` }) }
  }

  const fit = fitFarg(hand, l)
  const pref = bud(3, fit)
  const preferens = (text: string): Kunskap | null =>
    legal.includes(pref) ? { call: pref, rule: 'advance tvåfärg (preferens)', explanation: text } : null

  if (fit === 'hearts') {
    if (len.hearts >= 3 && p >= O.cueHjarter && legal.includes(cue)) {
      return { call: cue, rule: 'advance ovanlig 2NT: cue (utgångsintresse)', explanation: tx({ sv: `${O.cueHjarter}+ hp och 3+ stöd i partnerns ${sym('hearts')} → cue ${prettyBid(cue)}: utgångsintresse, krav. Partnern visar sin styrka.`, en: `${O.cueHjarter}+ HCP and 3+ support for partner's ${sym('hearts')} → cuebid ${prettyBid(cue)}: game interest, forcing. Partner shows strength.` }) }
    }
    return preferens(tx({ sv: `Preferens till partnerns ${sym('hearts')} på lägsta nivå → 3♥ (avslut; budet är tvingat).`, en: `Preference to partner's ${sym('hearts')} at the lowest level → 3♥ (sign-off; the bid is forced).` }))
  }

  // Lågfärgsfit.
  const utgang = bud(5, fit)
  const stodForUtgang = l.hjarter ? 3 : 4 // över en högfärg frågar cuen först med trekorts stöd
  if (p >= O.direktUtgang && len[fit] >= stodForUtgang && legal.includes(utgang)) {
    return { call: utgang, rule: 'advance ovanlig 2NT: utgång', explanation: tx({ sv: `Stöd i partnerns ${sym(fit)} och ${O.direktUtgang}+ hp → ${prettyBid(utgang)}.`, en: `Support for partner's ${sym(fit)} and ${O.direktUtgang}+ HCP → ${prettyBid(utgang)}.` }) }
  }
  if (!l.hjarter && p >= O.cueLag && len[fit] >= 3 && legal.includes(cue)) {
    return { call: cue, rule: 'advance ovanlig 2NT: cue (utgångsintresse)', explanation: tx({ sv: `${O.cueLag}+ hp och 3+ stöd i en av partnerns lågfärger → cue ${prettyBid(cue)}: utgångsintresse, krav (cuen tvingar till 4-läget, därför ${O.cueLag}+). Partnern visar sin styrka.`, en: `${O.cueLag}+ HCP and 3+ support for one of partner's minors → cuebid ${prettyBid(cue)}: game interest, forcing (the cuebid forces to the four level, hence ${O.cueLag}+). Partner shows strength.` }) }
  }
  const hopp = bud(4, fit)
  if (p < O.sparr && len[fit] >= 4 && legal.includes(hopp)) {
    return { call: hopp, rule: 'advance ovanlig 2NT: spärrhöjning', explanation: tx({ sv: `Fyrkorts stöd i partnerns ${sym(fit)} och en svag hand → spärrhopp ${prettyBid(hopp)} (ingen inbjudan).`, en: `Four-card support for partner's ${sym(fit)} and a weak hand → preemptive jump to ${prettyBid(hopp)} (not invitational).` }) }
  }
  return preferens(tx({ sv: `Preferens till partnerns ${sym(fit)} på lägsta nivå → ${prettyBid(pref)} (avslut; budet är tvingat — lika längd → den billigare färgen).`, en: `Preference to partner's ${sym(fit)} at the lowest level → ${prettyBid(pref)} (sign-off; the bid is forced — equal length → the cheaper suit).` }))
}

// ---------------------------------------------------------------------------
// Inklivarens andra tur
// ---------------------------------------------------------------------------

function inklivarenAndra(hand: Hand, f: AuctionFacts, l: Lage): Kunskap | null {
  const a = l.ours[0].bid
  const acb = parseContractBid(a)
  if (!acb) return null
  const p = hcp(hand)
  const len = lengths(hand)
  const legal = legalCalls(f.history, f.seat)
  const O = OVANLIG_2NT
  const pass = (rule: string, explanation: string): Kunskap => ({ call: 'P', rule, explanation })

  // Partnerns cue: visa styrkan.
  if (acb.strain === l.theirL && acb.level === 3) {
    if (p < O.starkEfterCue) {
      // Billigaste färgen på lägsta nivå: den första lagliga av 3x/4x i mina färger.
      const svagt = [3, 4].flatMap((n) => l.visade.map((s) => bud(n, s))).find((b) => legal.includes(b))
      return svagt ? { call: svagt, rule: 'efter ovanlig 2NT: svag efter cue', explanation: tx({ sv: `Partnerns cue frågar efter styrkan: under ${O.starkEfterCue} hp → billigaste färgen på lägsta nivå, ${prettyBid(svagt)}.`, en: `Partner's cuebid asks about strength: under ${O.starkEfterCue} HCP → the cheapest suit at the lowest level, ${prettyBid(svagt)}.` }) } : null
    }
    if (l.hjarter) return { call: '4H', rule: 'efter ovanlig 2NT: stark efter cue', explanation: tx({ sv: `${O.starkEfterCue}+ hp mot partnerns utgångsintresse med hjärterstöd → 4♥.`, en: `${O.starkEfterCue}+ HCP opposite partner's game interest with heart support → 4♥.` }) }
    const sex = l.visade.find((s) => len[s] >= 6)
    if (sex) return { call: bud(5, sex), rule: 'efter ovanlig 2NT: stark efter cue', explanation: tx({ sv: `${O.starkEfterCue}+ hp och sexkorts ${sym(sex)} → ${prettyBid(bud(5, sex))}.`, en: `${O.starkEfterCue}+ HCP and six-card ${sym(sex)} → ${prettyBid(bud(5, sex))}.` }) }
    return { call: '4D', rule: 'efter ovanlig 2NT: stark efter cue', explanation: tx({ sv: `${O.starkEfterCue}+ hp → 4♦: utgångskrav (partnern väljer utgång i sin fit; 4♣ hade varit det svaga svaret).`, en: `${O.starkEfterCue}+ HCP → 4♦: game forcing (partner picks the game in the fit; 4♣ would have been the weak answer).` }) }
  }
  if (a === '3NT') return pass('pass', tx({ sv: 'Partnerns 3NT är ett avslut → pass.', en: `Partner's 3NT is a sign-off → Pass.` }))

  const s = SUIT_OF_LETTER[acb.strain]
  if (s === l.fjarde) return pass('pass', tx({ sv: `Partnern introducerade en egen sexkorts ${sym(s)} (högst ett kort i båda mina färger) → pass.`, en: `Partner introduced a six-card ${sym(s)} suit of their own (at most one card in each of my suits) → Pass.` }))
  if (!l.visade.includes(s)) return null

  if (s === 'hearts') {
    if (acb.level >= 4) return pass('pass', tx({ sv: 'Partnern har bjudit utgången → pass.', en: 'Partner has bid game → Pass.' }))
    return p >= O.utgangHjarter && legal.includes('4H' as Bid)
      ? { call: '4H', rule: 'efter ovanlig 2NT: utgång', explanation: tx({ sv: `Partnerns preferens kan vara 0 poäng, men ${O.utgangHjarter}+ hp och 5-5 → 4♥.`, en: `Partner's preference may be 0 points, but ${O.utgangHjarter}+ HCP and 5-5 → 4♥.` }) }
      : pass('efter ovanlig 2NT: passar avslutet', tx({ sv: `Partnerns preferens var tvingad och kan vara 0 poäng; under ${O.utgangHjarter} hp → pass.`, en: `Partner's preference was forced and may be 0 points; under ${O.utgangHjarter} HCP → Pass.` }))
  }

  // Lågfärg: utgången ligger på 5-läget.
  const utgang = bud(5, s)
  if (acb.level >= 5) return pass('pass', tx({ sv: 'Partnern har bjudit utgången → pass.', en: 'Partner has bid game → Pass.' }))
  if (acb.level === 4) {
    return p >= O.efterSparr && legal.includes(utgang)
      ? { call: utgang, rule: 'efter ovanlig 2NT: utgång', explanation: tx({ sv: `Partnern visade fyrkorts stöd (spärr); ${O.efterSparr}+ hp → ${prettyBid(utgang)}.`, en: `Partner showed four-card support (preemptive); ${O.efterSparr}+ HCP → ${prettyBid(utgang)}.` }) }
      : pass('efter ovanlig 2NT: passar avslutet', tx({ sv: `Partnerns hopp var spärr; under ${O.efterSparr} hp → pass.`, en: `Partner's jump was preemptive; under ${O.efterSparr} HCP → Pass.` }))
  }
  if (p >= O.utgangLag && legal.includes(utgang)) {
    return { call: utgang, rule: 'efter ovanlig 2NT: utgång', explanation: tx({ sv: `Partnerns preferens kan vara 0 poäng, men ${O.utgangLag}+ hp och 5-5 → ${prettyBid(utgang)}.`, en: `Partner's preference may be 0 points, but ${O.utgangLag}+ HCP and 5-5 → ${prettyBid(utgang)}.` }) }
  }
  const inbjudan = bud(4, s)
  if (p >= O.inbjudanLag && legal.includes(inbjudan)) {
    return { call: inbjudan, rule: 'efter ovanlig 2NT: inbjudan', explanation: tx({ sv: `Partnerns preferens var tvingad (kan vara 0 poäng); ${O.inbjudanLag}–${O.utgangLag - 1} hp → ${prettyBid(inbjudan)} (inbjudan — partnern bjuder utgång med ${O.accept}+ hp).`, en: `Partner's preference was forced (may be 0 points); ${O.inbjudanLag}–${O.utgangLag - 1} HCP → ${prettyBid(inbjudan)} (invitation — partner bids game with ${O.accept}+ HCP).` }) }
  }
  return pass('efter ovanlig 2NT: passar avslutet', tx({ sv: `Partnerns preferens var tvingad och kan vara 0 poäng; under ${O.inbjudanLag} hp → pass.`, en: `Partner's preference was forced and may be 0 points; under ${O.inbjudanLag} HCP → Pass.` }))
}

// ---------------------------------------------------------------------------
// Advancerns andra tur
// ---------------------------------------------------------------------------

function advancernAndra(hand: Hand, f: AuctionFacts, l: Lage): Kunskap | null {
  const [a, b] = [l.ours[0].bid, l.ours[1].bid]
  const acb = parseContractBid(a)
  const bcb = parseContractBid(b)
  if (!acb) return null
  const p = hcp(hand)
  const legal = legalCalls(f.history, f.seat)
  const O = OVANLIG_2NT
  const pass = (explanation: string, rule = 'pass'): Kunskap => ({ call: 'P', rule, explanation })
  if (!bcb) return b === 'P' ? pass(tx({ sv: 'Partnern passade → pass.', en: 'Partner passed → Pass.' })) : null

  // Jag cue-bjöd → placera kontraktet i min fit.
  if (acb.strain === l.theirL) {
    const fit = fitFarg(hand, l)
    const hj = fit === 'hearts'
    const utgang = bud(hj ? 4 : 5, fit)
    const stark = l.hjarter ? bcb.level >= 4 : b !== '4C'
    if (stark) {
      // Slam = systems on. Poängbekräftad (33+ mot partnerns visade 11) → 4NT i fiten, när
      // partnerns bud ligger i den (essfrågan läser sidans senaste naturliga färg som trumf).
      if (SUIT_OF_LETTER[bcb.strain] === fit) {
        const bekraftad = confirmedSlamAsk(hand, f, O.starkEfterCue, fit)
        if (bekraftad) return bekraftad
      }
      if (hj) {
        // Den vanliga konkurrens-slamraden, med partnerns starka svar som visad extra.
        const slam = competitiveSlamTry(hand, f, { partnerShowedExtra: true })
        if (slam) return slam
      }
      if (b === utgang || bcb.level >= 5) return pass(tx({ sv: 'Partnern har bjudit utgången → pass.', en: 'Partner has bid game → Pass.' }))
      return legal.includes(utgang) ? { call: utgang, rule: 'efter ovanlig 2NT: utgång efter cue', explanation: tx({ sv: `Partnern visade ${O.starkEfterCue}+ hp (utgångskrav) → ${prettyBid(utgang)} i min fit.`, en: `Partner showed ${O.starkEfterCue}+ HCP (game forcing) → ${prettyBid(utgang)} in my fit.` }) } : null
    }
    const grans = hj ? O.utgangMotSvagHjarter : O.utgangMotSvagLag
    if (p >= grans && legal.includes(utgang)) {
      return { call: utgang, rule: 'efter ovanlig 2NT: utgång efter cue', explanation: tx({ sv: `Partnern är svag, men ${grans}+ hp och fit → ${prettyBid(utgang)}.`, en: `Partner is weak, but ${grans}+ HCP and a fit → ${prettyBid(utgang)}.` }) }
    }
    if (SUIT_OF_LETTER[bcb.strain] === fit) return pass(tx({ sv: `Partnern är svag (under ${O.starkEfterCue} hp) och budet ligger i min fit → pass.`, en: `Partner is weak (under ${O.starkEfterCue} HCP) and the bid is in my fit → Pass.` }), 'efter ovanlig 2NT: stannar efter cue')
    const stopp = bud(bcb.level, fit)
    return legal.includes(stopp) ? { call: stopp, rule: 'efter ovanlig 2NT: stannar efter cue', explanation: tx({ sv: `Partnern är svag (under ${O.starkEfterCue} hp); min fit är ${sym(fit)} → ${prettyBid(stopp)} (till spel).`, en: `Partner is weak (under ${O.starkEfterCue} HCP); my fit is ${sym(fit)} → ${prettyBid(stopp)} (to play).` }) } : null
  }

  // Jag gjorde avslut → partnern bjöd igen i samma färg.
  const s = SUIT_OF_LETTER[acb.strain]
  if (bcb.strain !== acb.strain) return null
  if (bcb.level >= (arLag(s) ? 5 : 4)) return pass(tx({ sv: 'Partnern har bjudit utgången → pass.', en: 'Partner has bid game → Pass.' }))
  if (arLag(s) && acb.level === 3 && bcb.level === 4) {
    // Partnerns inbjudan visar 17+: poängbekräftad slam → 4NT, systems on (lågfärgen är överenskommen).
    const bekraftad = confirmedSlamAsk(hand, f, O.inbjudanLag, s)
    if (bekraftad) return bekraftad
    const utgang = bud(5, s)
    return p >= O.accept && legal.includes(utgang)
      ? { call: utgang, rule: 'efter ovanlig 2NT: accepterar inbjudan', explanation: tx({ sv: `Partnern inbjöd (${O.inbjudanLag}–${O.utgangLag - 1} hp); ${O.accept}+ hp → ${prettyBid(utgang)}.`, en: `Partner invited (${O.inbjudanLag}–${O.utgangLag - 1} HCP); ${O.accept}+ HCP → ${prettyBid(utgang)}.` }) }
      : pass(tx({ sv: `Partnern inbjöd; under ${O.accept} hp → pass.`, en: `Partner invited; under ${O.accept} HCP → Pass.` }), 'efter ovanlig 2NT: avböjer inbjudan')
  }
  return null
}

/** Ingången från raderna *advance*, *inkliv2* och *advance2*. null → övriga regler. */
export function unusual2NTContinues(hand: Hand, f: AuctionFacts): Kunskap | null {
  const l = lage(f)
  if (!l) return null
  const n = l.ours.length
  if (f.seat === l.adv) {
    if (n === 0) return advancernForst(hand, f, l)
    if (n === 2) return advancernAndra(hand, f, l)
    return null
  }
  if (f.seat === l.ink) {
    if (n === 1) return inklivarenAndra(hand, f, l)
    // Tredje turen: partnern har placerat kontraktet → pass.
    // (4NT är essfrågan från den vanliga slamraden — den besvaras av slamreglerna, inte här.)
    if (n === 3 && parseContractBid(l.ours[2].bid) && l.ours[2].bid !== '4NT') return { call: 'P', rule: 'pass', explanation: tx({ sv: 'Partnern har placerat kontraktet → pass.', en: 'Partner has placed the contract → Pass.' }) }
  }
  return null
}
