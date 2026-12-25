// DUBBLINGSFAMILJEN — systembok §7.3, motorbytets etapp 4 familj 2
// (2026-09-08). Upplysningsdubblingen på VÅR sida: dubblingen efter två bjudna
// färger, advancerns svar (tvunget eller fritt), dubblarens fortsättningar
// (svaret på cuet, höjningen av svaret, det starka återbudet) och advancerns
// senare bud (stödstegen, domen på 3-hoppet). Kunskapsfunktioner för
// beslutstabellen (`auction-decide.ts`): EGEN hand + auktionsläget
// (`AuctionFacts`, läst ur auktionen ensam) → ett bud. Ingen annan hand finns
// att läsa här.
//
// Innehållet är detektorerna som förr låg i `auction-live.ts`
// (takeoutDoubleToAnswer, takeoutDoubleOverbidToAnswer, advancerCueToAnswer,
// doublerRaisesAdvance, maybeTakeoutOfResponse, ownStrongDoubleRebid,
// advanceStrongDoubleRebid, strongDoublerSecondRebid,
// answerStrongDoubleGameForce, advancerCompetesToFit med X på vår sida) — samma
// bridgekunskap, nu som rena funktioner av hand + fakta i stället för steg i
// en ordnad kö. Lägesläsarna exporteras så tabellraderna kan uttrycka sina
// lägen exakt.
//
// Nytt i familjen (facit-kön `motorbyte-facit.test.ts`): dubblaren höjer
// partnerns fria 2NT till 3NT med 14+ (frö 20270004), och advancern svarar
// dubblarens cue efter sin egen responsiva dubbling (frö 20270461). Den vanliga
// 4-4-dubblingen efter två bjudna färger var förr "live-only" (manuset
// modellerade bara den starka); nu är den ett beslut som alla andra.

import type { Bid, Hand, Seat, Suit } from '../../types/bridge'
import { isGameOrHigher, parseContractBid, PARTNER, SUIT_OF_LETTER, SUIT_STRAINS, type AuctionFacts } from './auction-facts'
import { cheapestBidIn, legalCalls, letterOfSuit, prettyBid, SWE_SYM } from './auction-rules'
import { dummyPoints, startingPoints } from './evaluation'
import { hcp, lengths } from './hand'
import { advancerFreeBidAfterDouble, answerTakeoutDouble, doublerAnswersCueDelar, PARTNERNS_CUE_KRAV, responsiveDouble } from './doubles'
import { tx, type Flersprak } from '../../i18n/tx'
import { hasStopper, takeoutOfResponse } from './overcalls'
import { advancerCompetesToFit, advancerPrefersOvercallSuit, type Kunskap } from './overcall-continuations'
import { side } from './play'

/** Kunskap bara om budet är lagligt just nu — annars null (nästa regel, sedan det gamla lagret). */
function lawful(f: AuctionFacts, k: Kunskap | null): Kunskap | null {
  if (!k) return null
  if (k.call !== 'P' && !legalCalls(f.history, f.seat).includes(k.call as Bid)) return null
  return k
}

// ============================================================================
// Lägesläsare
// ============================================================================

/**
 * Dubblingsfamiljens läge: motståndarna öppnade i FÄRG, vår sida har dubblat.
 * `doubler` = den på vår sida som dubblade FÖRST i tid (upplysningsdubblingen;
 * en senare X är responsiv eller straff). Sang-öppningar (DONT, värde-X) och
 * dubblingar på vår egen öppning (negativ, stöd) är andra familjer.
 */
export function doubleFamily(f: AuctionFacts): { doubler: Seat; openSuit: Suit } | null {
  const open = f.opening
  if (!open || f.weOpened) return null
  const openSuit = SUIT_OF_LETTER[open.strain]
  if (!openSuit) return null
  const x = f.history.find((c) => side(c.seat) === side(f.seat) && c.bid === 'X')
  if (!x) return null
  return { doubler: x.seat, openSuit }
}

/**
 * Dubblingssitsen efter TVÅ bjudna färger (§7.3): motståndarna öppnade 1 i färg
 * och svarade 1 i ny färg (auktionens enda kontraktsbud, svaret senaste
 * icke-pass), vår sida har inte sagt ett ljud. Stolen direkt över svararen.
 */
export function takeoutOfResponseSeat(f: AuctionFacts): { openSuit: Suit; respSuit: Suit } | null {
  if (f.history.some((c) => side(c.seat) === side(f.seat) && c.bid !== 'P')) return null
  const bids = f.contractBids
  if (bids.length !== 2 || f.lastNonPass !== bids[1]) return null
  const [openBid, respBid] = bids
  if (side(openBid.seat) === side(f.seat) || respBid.seat !== PARTNER[openBid.seat]) return null
  const ob = parseContractBid(openBid.bid)!
  const rb = parseContractBid(respBid.bid)!
  if (ob.level !== 1 || rb.level !== 1) return null
  const openSuit = SUIT_OF_LETTER[ob.strain]
  const respSuit = SUIT_OF_LETTER[rb.strain]
  if (!openSuit || !respSuit || openSuit === respSuit) return null
  return { openSuit, respSuit }
}

/**
 * Är `seat` TVUNGEN att svara på partnerns upplysningsdubbling? Mönstret är:
 *   (motst. öppnar färg) – X (partner = upplysning) – pass (din RHO) – seat
 * En upplysningsdubbling ber partnern bjuda sin längsta objudna färg; passar
 * RHO är partnern skyldig att svara (även med 0 hp). Kraven:
 *  - partnerns senaste icke-pass-bud är ett X (och bara pass har följt sedan),
 *  - vår sida har inte själv bjudit ett kontraktsbud (så X:et är take-out),
 *  - motståndarna har öppnat i en färg (den dubblade färgen).
 * Returnerar deras (dubblade) färg, annars null (= ingen påtvingad svarsplikt).
 */
export function takeoutDoubleToAnswer(f: AuctionFacts): { suit: Suit; level: number; bidSuits: Suit[]; balancing: boolean } | null {
  const { history, seat } = f
  const lastNonPass = f.lastNonPass
  // Senaste icke-pass måste vara PARTNERNS dubbling (annars: RHO bjöd → ej tvång).
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat] || lastNonPass.bid !== 'X') return null
  // Har vår sida redan bjudit ett kontraktsbud är X:et inte en ren take-out.
  if (history.some((c) => side(c.seat) === side(seat) && parseContractBid(c.bid))) return null
  // Deras dubblade färg = SENASTE motståndarfärgen; nivån = HÖGSTA (så svaret blir
  // lagligt även när en svag tvåa dubblats, R1-fynd #5). `bidSuits` = ALLA färger
  // de bjudit, så advancern aldrig svarar i en av dem (t.ex. öppnarens ruter efter
  // 1♦–1♥–X). Ett NT-bud är ingen take-out-färg → hoppas över.
  let their: Suit | null = null
  let level = 1
  const bidSuits: Suit[] = []
  for (const c of history) {
    const cb = parseContractBid(c.bid)
    if (cb && side(c.seat) !== side(seat)) {
      const suit = SUIT_OF_LETTER[cb.strain]
      if (suit) {
        their = suit
        level = Math.max(level, cb.level)
        if (!bidSuits.includes(suit)) bidSuits.push(suit)
      }
    }
  }
  if (!their) return null
  // STRAFF, inte upplysning (felrapport #50): en dubbling av motståndarnas
  // game-nivå (4+ i färg) är straffdubbling – partnern passar och försvarar, den
  // pullar aldrig till en egen (kanske singel-) färg. Upplysningsdubblingar –
  // inklusive av en spärröppning på 3-läget, som besvaras på 4-läget – ligger
  // kvar (level ≤ 3). (Nord drog Syds straff-X av 4♠ till 5♦ på en singel ♦Q.)
  if (level >= 4) return null
  // Var X:et en BALANSERING (deras öppning, två pass, partnerns X i utpassnings-
  // läget)? Då är golvet sänkt ~3 hp (§7.6 "låna en kung") och advancern ska
  // räkna av den lånade kungen i sitt svar (F3/C12, 2026-08-07).
  const openIdx = f.opening?.index ?? -1
  const balancing =
    history[openIdx + 1]?.bid === 'P' &&
    history[openIdx + 2]?.bid === 'P' &&
    history[openIdx + 3]?.seat === PARTNER[seat] &&
    history[openIdx + 3]?.bid === 'X'
  return { suit: their, level, bidSuits, balancing }
}

/**
 * Har motståndarna BJUDIT ÖVER partnerns upplysningsdubbling (etapp 6 hål 2)?
 * Mönstret: de öppnar i färg (1–2-läget) – partnern X (upplysning) – RHO
 * höjer/bjuder nytt/redubblar – `seat`. `takeoutDoubleToAnswer` kräver att X:et
 * är senaste icke-pass, så här försvann svaret helt förr. Läget är FRITT (utom
 * över XX = tvångsflykt) — advancern talar värde-/formstyrt via
 * `advancerFreeBidAfterDouble`. Kraven:
 *  - vår sida har inga kontraktsbud; vårt enda icke-pass är partnerns X,
 *  - efter X:et har de gjort EXAKT en aktion (bud eller XX) = senaste icke-pass,
 *  - deras öppning är i färg på 1–2-läget (3+ = spärr, hål 4 — rörs inte här).
 */
export function takeoutDoubleOverbidToAnswer(
  f: AuctionFacts,
): { doubledSuit: Suit; openLevel: number; theirSuits: Suit[]; lastBid: string } | null {
  const { history, seat } = f
  const lastNonPass = f.lastNonPass
  if (!lastNonPass || side(lastNonPass.seat) === side(seat)) return null
  if (lastNonPass.bid !== 'XX' && !parseContractBid(lastNonPass.bid)) return null

  // Vår sida: exakt ETT icke-pass, och det är partnerns X (inga egna kontraktsbud).
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 1 || ourNonPass[0].bid !== 'X' || ourNonPass[0].seat !== PARTNER[seat]) return null
  const xIdx = history.indexOf(ourNonPass[0])

  // Efter X:et: exakt EN motståndaraktion (den senaste icke-passen).
  const afterX = history.slice(xIdx + 1).filter((c) => c.bid !== 'P')
  if (afterX.length !== 1 || afterX[0] !== lastNonPass) return null

  // Deras öppning: auktionens första kontraktsbud, i färg, 1–2-läget.
  const bids = f.contractBids
  if (bids.length === 0 || side(bids[0].seat) === side(seat)) return null
  const openCb = parseContractBid(bids[0].bid)!
  const doubledSuit = SUIT_OF_LETTER[openCb.strain]
  if (!doubledSuit || openCb.level > 2) return null

  const theirSuits: Suit[] = []
  let openLevel = openCb.level
  for (const c of bids) {
    if (side(c.seat) === side(seat)) return null // (paranoia: inga egna kontraktsbud)
    const cb = parseContractBid(c.bid)!
    const s = SUIT_OF_LETTER[cb.strain]
    if (s && !theirSuits.includes(s)) theirSuits.push(s)
    if (c !== lastNonPass) openLevel = Math.max(openLevel, cb.level)
  }
  return { doubledSuit, openLevel, theirSuits, lastBid: lastNonPass.bid }
}

/**
 * Har partnern CUE-BJUDIT deras färg efter en dubbling på vår sida? Två
 * mönster, samma svar:
 *  · min upplysningsdubbling – partnerns cue (utgångskrav, svar på X:et),
 *  · partnerns upplysningsdubbling – min RESPONSIVA dubbling – partnerns cue
 *    (dubblaren med 12+ svarar den responsiva dubblingen med cue, frö
 *    20270461 — förr saknades svaret på det cuet helt).
 * Kraven: deras 1-lägesöppning i färg (svaga tvåor har egen cue-väg), vår
 * sidas enda kontraktsbud är partnerns cue i en av deras färger, alla våra
 * icke-pass före cuet är dubblingar, och efter cuet bara pass och deras
 * straff-X (deras X tar ingen budyta och friar mig inte från kravet).
 */
export function cueAfterOurDoubleToAnswer(
  f: AuctionFacts,
): { theirSuits: Suit[]; cueBid: string } | null {
  const { history, seat } = f
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length < 2) return null
  const cueCall = ourNonPass[ourNonPass.length - 1]
  if (cueCall.seat !== PARTNER[seat] || !parseContractBid(cueCall.bid)) return null
  if (ourNonPass.slice(0, -1).some((c) => c.bid !== 'X')) return null
  const cueIdx = history.indexOf(cueCall)
  if (history.slice(cueIdx + 1).some((c) => c.bid !== 'P' && !(c.bid === 'X' && side(c.seat) !== side(seat)))) return null

  // Deras öppning: första kontraktsbudet, i färg, 1-läget.
  const bids = f.contractBids
  if (bids.length === 0 || side(bids[0].seat) === side(seat)) return null
  const openCb = parseContractBid(bids[0].bid)!
  if (openCb.level !== 1 || !SUIT_OF_LETTER[openCb.strain]) return null

  const theirSuits: Suit[] = []
  for (const c of bids) {
    if (side(c.seat) === side(seat)) continue
    const s = SUIT_OF_LETTER[parseContractBid(c.bid)!.strain]
    if (s && !theirSuits.includes(s)) theirSuits.push(s)
  }
  // Partnerns bud måste vara ett CUE (i en av deras färger).
  const cueSuit = SUIT_OF_LETTER[parseContractBid(cueCall.bid)!.strain]
  if (!cueSuit || !theirSuits.includes(cueSuit)) return null

  return { theirSuits, cueBid: cueCall.bid }
}

// ============================================================================
// Dubblingssitsen (raden *dubbling*)
// ============================================================================

/**
 * Upplysningsdubbling när de bjudit TVÅ 1-lägesfärger (1♦–P–1♥–?): X lovar
 * 4-4 i de två objudna färgerna från 10 hp, eller den starka 17+-enfärgshanden
 * (X + egen färg nästa varv). Handbedömningen är `takeoutOfResponse`
 * (`overcalls.ts`); pass är också ett beslut, så funktionen svarar alltid.
 */
export function takeoutOfResponseBid(hand: Hand, f: AuctionFacts): Kunskap | null {
  const s = takeoutOfResponseSeat(f)
  if (!s) return null
  const r = takeoutOfResponse(hand, s.openSuit, s.respSuit)
  return { call: r.call, rule: r.rule, explanation: r.explanation }
}

// ============================================================================
// Advancerns svar (raden *x-svar*)
// ============================================================================

/**
 * Advancern svarar partnerns upplysningsdubbling: tvunget (RHO passade —
 * `answerTakeoutDouble`, aldrig pass) eller fritt när de bjöd över X:et:
 * först den RESPONSIVA dubblingen (§7.4: svararen höjde öppningsfärgen till 2-läget,
 * 7+ hp med stöd i de objudna — samma företräde som manusets konkurrensrond
 * gav den), sedan `advancerFreeBidAfterDouble`; ger schemat inget bud är pass
 * rätt (tunna händer tiger i ett fritt läge).
 */
export function advancerAnswersDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const t = takeoutDoubleToAnswer(f)
  if (t) {
    const r = answerTakeoutDouble(hand, t.suit, t.level, t.bidSuits, t.balancing)
    return lawful(f, { call: r.call, rule: r.rule, explanation: r.explanation })
  }
  const o = takeoutDoubleOverbidToAnswer(f)
  if (o) {
    // Responsiv bara efter SVARARENS höjning (bokens exempel, manusets gamla räckvidd) — inte öppnarens rebud.
    if (o.lastBid === `2${letterOfSuit(o.doubledSuit)}` && f.lastNonPass?.seat === PARTNER[f.opening!.seat]) {
      const resp = responsiveDouble(hand, o.doubledSuit)
      if (resp) return lawful(f, { call: resp.call, rule: resp.rule, explanation: resp.explanation })
    }
    const r = advancerFreeBidAfterDouble(hand, o.doubledSuit, o.openLevel, o.theirSuits, o.lastBid)
    if (r) return lawful(f, { call: r.call, rule: r.rule, explanation: r.explanation })
    return {
      call: 'P', rule: 'pass',
      explanation: tx({ sv: `Motståndarna bjöd över partnerns upplysningsdubbling – svarstvånget är borta, och handen har inget fritt bud → pass.`, en: `The opponents bid over partner's takeout double – the obligation to respond is gone, and the hand has no free bid → Pass.` }),
    }
  }
  return null
}

// ============================================================================
// Cuet efter en dubbling på vår sida (båda raderna)
// ============================================================================

/**
 * Svaret på partnerns cue efter en dubbling på vår sida (utgångskrav — får
 * aldrig passas): cuet jagar högfärgsfiten, så billigaste 4-korts högfärg visas
 * först; utan 4-korts högfärg 3NT med stopp, annars längsta objudna färg
 * (`doublerAnswersCue`). Samma svar oavsett om jag är dubblaren eller den
 * responsiva dubblaren som får dubblarens cue.
 */
export function answerCueAfterDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const a = cueAfterOurDoubleToAnswer(f)
  if (!a) return null
  const d = doublerAnswersCueDelar(hand, a.theirSuits, a.cueBid)
  const fam = doubleFamily(f)
  const iDoubledFirst = fam?.doubler === f.seat
  // Förklaringen byggs ur delarna på varje språk (förr `.replace` på den färdiga
  // svenska texten): dubblaren själv får "Partnerns cue är krav – …"; den
  // responsiva dubblaren får sin egen inledning framför svansen.
  const explanation: Flersprak = iDoubledFirst
    ? (d.kravInledning ? { sv: `${PARTNERNS_CUE_KRAV.sv}${d.svans.sv}`, en: `${PARTNERNS_CUE_KRAV.en}${d.svans.en}` } : d.svans)
    : { sv: `Dubblarens cue efter min responsiva dubbling är krav – ${d.svans.sv}`, en: `The doubler's cuebid after my responsive double is forcing – ${d.svans.en}` }
  return lawful(f, {
    call: d.call,
    rule: iDoubledFirst ? d.rule : 'svar på dubblarens cue',
    explanation: tx(explanation),
  })
}

// ============================================================================
// Dubblarens CUE-HÖJNING av advancerns färgadvance (live-prov, 2026-09-12)
// ============================================================================
//
// Sekvensen: motståndarna öppnade i färg, PARTNERN dubblade (upplysning), jag
// (advancern) advancerade en HÖGFÄRG på 1-läget, och partnern (dubblaren) bjöd
// sedan MOTSTÅNDARNAS färg = en **cue** — en stark höjning (17+, för stark för
// att bara höja advancen), utgångskrav med bekräftat intresse. Cuet FÅR ALDRIG
// passas (fältfynd Bricka 9: 1♣–X–1♠–2♣ passades ut i 2♣). Förr fanns bara svaret
// på dubblarens cue när advancern INTE bjudit en egen färg
// (`cueAfterOurDoubleToAnswer` kräver att alla våra bud före cuet är dubblingar);
// när advancern redan advancerat en färg fanns inget läge → catch-all pass.
//
// Advancern SVARAR (ägarbeslut 2026-09-12): cuet garanterar inte att advancen var
// 4-korts, så svaret bekräftar högfärgen eller styr om till NT, och visar styrka
// på 8-hp-gränsen:
//   · 4+ i högfärgen:  under 8 hp → billigaste högfärg;  8+ → hopp i högfärgen
//   · under 4 i högfärgen:  under 8 hp → 2NT;  8+ → 3NT
// Dubblaren placerar sedan minst UTGÅNG (4M över fitsvaret, 3NT över 2NT).
// Slamletning över advancerns MAXIMUM (3M/3NT) = SENARE (docs/bevaka.md).

/** Läser cue-höjnings-sekvensen: X (dubblaren) – högfärgsadvance (advancern) –
 *  cue i deras färg (dubblaren) – [ev. advancerns svar]. null = inte den. */
function readCueRaise(f: AuctionFacts): {
  doubler: Seat
  advancer: Seat
  major: Suit
  cueBid: string
  ourNonPass: typeof f.history
} | null {
  const fam = doubleFamily(f)
  if (!fam) return null
  const mySide = side(f.seat)
  const ourNonPass = f.history.filter((c) => side(c.seat) === mySide && c.bid !== 'P')
  if (ourNonPass.length < 3) return null
  // 1) dubblarens upplysnings-X först.
  if (ourNonPass[0].bid !== 'X' || ourNonPass[0].seat !== fam.doubler) return null
  const doubler = fam.doubler
  const advancer = PARTNER[doubler]
  // 2) advancerns HÖGFÄRGS-advance på 1-läget.
  const adv = ourNonPass[1]
  if (adv.seat !== advancer) return null
  const advCb = parseContractBid(adv.bid)
  if (!advCb || advCb.level !== 1) return null
  const major = SUIT_OF_LETTER[advCb.strain]
  if (major !== 'hearts' && major !== 'spades') return null
  // 3) dubblarens cue = bud i en av MOTSTÅNDARNAS färger, under utgång.
  const cue = ourNonPass[2]
  if (cue.seat !== doubler) return null
  const cueCb = parseContractBid(cue.bid)
  if (!cueCb) return null
  const cueSuit = SUIT_OF_LETTER[cueCb.strain]
  const theirSuits = new Set<Suit>()
  for (const c of f.contractBids) {
    if (side(c.seat) === mySide) continue
    const s = SUIT_OF_LETTER[parseContractBid(c.bid)!.strain]
    if (s) theirSuits.add(s)
  }
  if (!cueSuit || !theirSuits.has(cueSuit)) return null
  return { doubler, advancer, major, cueBid: cue.bid, ourNonPass }
}

/** ADVANCERN svarar på dubblarens cue (krav): bekräftar högfärgen (billigaste =
 *  svag, hopp = 8+) eller styr om till NT (2NT svag / 3NT stark) utan 4-korts. */
export function advancerAnswersCueRaise(hand: Hand, f: AuctionFacts): Kunskap | null {
  const r = readCueRaise(f)
  if (!r || f.seat !== r.advancer) return null
  if (r.ourNonPass.length !== 3) return null // jag har inte svarat än
  if (f.lastNonPass?.bid !== r.cueBid) return null // cuet är senaste icke-pass
  const L = letterOfSuit(r.major)
  const SYM = SWE_SYM[L]
  const strong = hcp(hand) >= 8
  const styrka: Flersprak = strong ? { sv: '8+ hp', en: '8+ HCP' } : { sv: 'under 8 hp', en: 'under 8 HCP' }
  if (lengths(hand)[r.major] >= 4) {
    const cheap = cheapestBidIn(f.history, f.seat, L)
    if (!cheap) return null
    const cheapCb = parseContractBid(cheap)!
    const call = strong ? `${cheapCb.level + 1}${L}` : cheap
    return lawful(f, {
      call,
      rule: 'svar på dubblarens cue',
      explanation: tx({ sv: `Partnerns cue är krav – jag bekräftar 4+ ${SYM} och visar ${styrka.sv} → ${prettyBid(call)}.`, en: `Partner's cuebid is forcing – I confirm 4+ ${SYM} and show ${styrka.en} → ${prettyBid(call)}.` }),
    })
  }
  const call = strong ? '3NT' : '2NT'
  return lawful(f, {
    call,
    rule: 'svar på dubblarens cue',
    explanation: tx({ sv: `Partnerns cue är krav – jag har inte 4 ${SYM}, så jag styr om till sang och visar ${styrka.sv} → ${call}.`, en: `Partner's cuebid is forcing – I don't have 4 ${SYM}, so I steer toward notrump and show ${styrka.en} → ${call}.` }),
  })
}

/** DUBBLAREN placerar efter advancerns cue-svar: minst utgång (4M över fitsvaret,
 *  3NT över 2NT, pass över 3NT). Slam över advancerns maximum = SENARE. */
export function doublerPlacesAfterCueRaise(_hand: Hand, f: AuctionFacts): Kunskap | null {
  const r = readCueRaise(f)
  if (!r || f.seat !== r.doubler) return null
  if (r.ourNonPass.length !== 4) return null
  const answer = r.ourNonPass[3]
  if (answer.seat !== r.advancer || f.lastNonPass?.bid !== answer.bid) return null
  const L = letterOfSuit(r.major)
  const SYM = SWE_SYM[L]
  const ansCb = parseContractBid(answer.bid)
  if (!ansCb) return null
  if (ansCb.strain === L) {
    return lawful(f, {
      call: `4${L}`,
      rule: 'dubblaren placerar utgång',
      explanation: tx({ sv: `Partnern bekräftade ${SYM}-fiten på min cue → 4${SYM} (utgång).`, en: `Partner confirmed the ${SYM} fit over my cuebid → 4${SYM} (game).` }),
    })
  }
  if (answer.bid === '2NT') {
    return lawful(f, { call: '3NT', rule: 'dubblaren placerar utgång', explanation: tx({ sv: `Partnern förnekade ${SYM}-fit (2NT, svag) → 3NT.`, en: `Partner denied a ${SYM} fit (2NT, weak) → 3NT.` }) })
  }
  if (answer.bid === '3NT') {
    return { call: 'P', rule: 'dubblaren placerar utgång', explanation: tx({ sv: `Partnern förnekade ${SYM}-fit men visade styrka (3NT) → pass, utgång står.`, en: `Partner denied a ${SYM} fit but showed strength (3NT) → Pass, game stands.` }) }
  }
  return null
}

// ============================================================================
// Dubblarens fortsättningar (raden *x-dubblaren*)
// ============================================================================

/**
 * DUBBLAREN väger höjningen av advancerns färgsvar (etapp 6 hål 2, del 2).
 * Svaret lovar bara ~6–9 (fritt icke-hopp), 9–11 (hoppet) eller 0+
 * (tvångsflykt över deras XX). Skalan:
 *  - flykt över XX → höj aldrig (svaret lovar inga poäng),
 *  - partnerns HOPP (9–11): utgång i högfärg med 15+ stödpoäng, annars pass,
 *  - fritt icke-hopp (~6–9): utgång med 19+ (högfärg) / 21+ (lågfärg),
 *    enkel höjning (inbjudan) med 16–18, annars pass,
 *  - 17+ hp släpps vidare till det starka X-flödet (`ownStrongDoubleRebid`).
 * Explicit pass (inte null) när vakten avböjer — annars tar en fit-blaster över.
 */
export function doublerWeighsAdvance(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  // Vår sida: exakt två icke-pass — mitt X (först) och partnerns färgbud.
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 2) return null
  if (ourNonPass[0].seat !== seat || ourNonPass[0].bid !== 'X') return null
  const advCall = ourNonPass[1]
  if (advCall.seat !== PARTNER[seat] || !parseContractBid(advCall.bid)) return null

  // Turen: senaste icke-pass är partnerns svar, eller deras bud EFTER svaret.
  const lastNonPass = f.lastNonPass
  if (!lastNonPass) return null
  const advIdx = history.indexOf(advCall)
  if (lastNonPass !== advCall && !(side(lastNonPass.seat) !== side(seat) && history.indexOf(lastNonPass) > advIdx)) return null

  // Deras färgöppning på 1–2-läget (3+ = spärr, hål 4 — rörs inte här).
  const bids = f.contractBids
  if (side(bids[0].seat) === side(seat)) return null
  const openCb = parseContractBid(bids[0].bid)!
  if (!SUIT_OF_LETTER[openCb.strain] || openCb.level > 2) return null

  // Partnerns färg måste vara OBJUDEN av dem (cue har egen väg).
  const theirSuits = new Set<Suit>()
  for (const c of bids) {
    if (side(c.seat) === side(seat)) continue
    const s = SUIT_OF_LETTER[parseContractBid(c.bid)!.strain]
    if (s) theirSuits.add(s)
  }
  const advSuit = SUIT_OF_LETTER[parseContractBid(advCall.bid)!.strain]
  if (!advSuit || theirSuits.has(advSuit)) return null

  if (hcp(hand) >= 17) return null // starka X-flödet tar över

  const decline = (why: Flersprak): Kunskap => ({ call: 'P', rule: 'dubblaren nöjer sig', explanation: tx(why) })

  // Flykt över deras XX lovar INGA poäng → höj aldrig.
  const xxEscape = history.some((c, i) => i < advIdx && c.bid === 'XX' && side(c.seat) !== side(seat))
  if (xxEscape) return decline({ sv: 'Partnerns flykt över redubblingen var tvingad (lovar inga poäng) – pass.', en: `Partner's escape over the redouble was forced (promises no points) – Pass.` })

  // Ägarbeslut 2026-10-08 (stödsvepet): partnerns PÅTVINGADE svar ('färgbud')
  // lovar bara 4 kort, så dubblarens höjning/accept/utgång kräver 4+ stöd —
  // tre kort riskerar en 4-3-fit (förr "3+", t.ex. 2♠ på ♠Q85 i frö 20262689).
  // Det FRIA svaret (motståndaren bjöd mellan min X och partnerns färg) lovar
  // alltid 5+ (doubles.ts: hoppbud, "lång färg", 6–8 med 5+) → tre kort är
  // 8-korts fit. Läses ur auktionen, inte ur etiketten (nakna historiker i facit).
  const support = lengths(hand)[advSuit]
  const myDoubleIdx = history.findIndex((c, i) => i < advIdx && c.seat === seat && c.bid === 'X')
  const theyBidBetween = history.slice(myDoubleIdx + 1, advIdx).some((c) => side(c.seat) !== side(seat) && c.bid !== 'P')
  const needed = theyBidBetween ? 3 : 4
  if (support < needed) return decline({ sv: `Utan ${needed}-korts stöd i partnerns ${SWE_SYM[letterOfSuit(advSuit)]} (${support} kort mot ${needed === 3 ? 'fem' : 'fyra'} lovade) – pass.`, en: `Without ${needed}-card support for partner's ${SWE_SYM[letterOfSuit(advSuit)]} (${support} cards opposite ${needed === 3 ? 'five' : 'four'} promised) – Pass.` })

  // Hopp eller ej: partnerns svar mot billigaste möjliga nivån vid den punkten.
  let prevLevel = 0
  let prevRank = -1
  for (let i = 0; i < advIdx; i++) {
    const cb = parseContractBid(history[i].bid)
    if (!cb) continue
    prevLevel = cb.level
    prevRank = SUIT_STRAINS.indexOf(cb.strain as (typeof SUIT_STRAINS)[number])
  }
  const advCb = parseContractBid(advCall.bid)!
  const advRank = SUIT_STRAINS.indexOf(advCb.strain as (typeof SUIT_STRAINS)[number])
  const minLevel = advRank > prevRank ? Math.max(prevLevel, 1) : prevLevel + 1
  const wasJump = advCb.level > minLevel

  const sp = dummyPoints(hand, advSuit).dummyPoints
  const isMajor = advSuit === 'hearts' || advSuit === 'spades'
  const legal = legalCalls(history, seat)
  const gameBid = `${isMajor ? 4 : 5}${letterOfSuit(advSuit)}` as Bid

  if (wasJump) {
    // Partnerns hopp = 9–11 (inbjudan): acceptera i högfärg med 15+.
    if (sp >= 15 && isMajor && legal.includes(gameBid)) {
      return { call: gameBid, rule: 'dubblaren accepterar inbjudan', explanation: tx({ sv: `Utgångsvärden mot partnerns hoppbud (9–11) → utgång ${gameBid}.`, en: `Game values opposite partner's jump (9–11) → game ${gameBid}.` }) }
    }
    return decline({ sv: `Minimum – avböjer partnerns inbjudan (accept kräver 15+).`, en: `Minimum – declines partner's invitation (accepting needs 15+).` })
  }

  // Fritt icke-hopp = ~6–9.
  if (sp >= (isMajor ? 19 : 21) && legal.includes(gameBid)) {
    return { call: gameBid, rule: 'dubblaren bjuder utgång', explanation: tx({ sv: `Utgångsvärden mot partnerns fria svar (~6–9) → utgång ${gameBid}.`, en: `Game values opposite partner's free response (~6–9) → game ${gameBid}.` }) }
  }
  if (sp >= 16) {
    const raise = cheapestBidIn(history, seat, letterOfSuit(advSuit))
    if (raise && parseContractBid(raise)!.level < (isMajor ? 4 : 5) && legal.includes(raise)) {
      return { call: raise, rule: 'dubblaren höjer (inbjudan)', explanation: tx({ sv: `Inbjudan med ${needed}+ stöd → ${prettyBid(raise)} (mot partnerns ${needed === 3 ? 'fria' : 'påtvingade'} svar).`, en: `Invitation with ${needed}+ support → ${prettyBid(raise)} (opposite partner's ${needed === 3 ? 'free' : 'forced'} response).` }) }
    }
  }
  return decline({ sv: `Minimum – partnerns fria svar lovar ~6–9, utgång kräver mer.`, en: `Minimum – partner's free response promises ~6–9, game needs more.` })
}

/**
 * Dubblaren efter advancerns 2NT (frö 20270004, facit-kön): partnerns 2NT över
 * min upplysningsdubbling visar 9–11 balanserat med stopp i deras färg
 * (fritt när de bjöd över X:et, hopp när de passade). Med 14+ hp mot det
 * finns utgången → 3NT; annars pass (uttryckligt — förr saknades regeln och
 * 14-poängaren passade). Bara mot deras 1–2-lägesöppning i färg.
 */
export function doublerAnswersAdvancers2NT(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 2 || ourNonPass[0].seat !== seat || ourNonPass[0].bid !== 'X') return null
  const nt = ourNonPass[1]
  if (nt.seat !== PARTNER[seat] || nt.bid !== '2NT') return null
  const last = f.lastNonPass
  if (!last) return null
  if (last !== nt && !(side(last.seat) !== side(seat) && history.indexOf(last) > history.indexOf(nt))) return null
  const open = f.opening
  if (!open || open.level > 2) return null
  const p = hcp(hand)
  if (p >= 14 && legalCalls(history, seat).includes('3NT')) {
    return { call: '3NT', rule: 'dubblaren höjer till 3NT', explanation: tx({ sv: `Partnerns 2NT visade 9–11 med stopp i deras ${SWE_SYM[open.strain]}; med 14+ hp mot det → 3NT.`, en: `Partner's 2NT showed 9–11 with a stopper in their ${SWE_SYM[open.strain]}; with 14+ HCP opposite that → 3NT.` }) }
  }
  return { call: 'P', rule: 'dubblaren nöjer sig', explanation: tx({ sv: `Partnerns 2NT visade 9–11 – utgång kräver 14+ hos mig → pass.`, en: `Partner's 2NT showed 9–11 – game needs 14+ from me → Pass.` }) }
}

/**
 * Står `seat`s egen 17+ UPPLYSNINGSDUBBLING och väntar på det starka återbudet?
 * Mönstret (ägarregel, felrapport #23): motståndaren öppnade 1 i färg, VÅR X är
 * mitt enda egna bud hittills (jag har ännu inte visat färg), och nu är det min
 * tur igen. Med 17+ hp och en lång egen färg "överröstar" jag partnern och bjuder
 * min färg – det är signalen för den starka enfärgshanden som var för stark för
 * ett enkelt inkliv. Jag visar färgen BILLIGAST (rondkrav) och hoppar aldrig rakt
 * till utgång: partnerns svar var framtvingat och kan vara 0 hp (ägarbeslut
 * 2026-07-05). Game/delkontrakt avgörs på nästa varv utifrån partnerns svar.
 */
export function ownStrongDoubleRebid(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const open = f.opening
  // Även över deras SVAGA TVÅA (sunt förnuft-svepet 2026-09-25, frö 20290030:
  // (2♦)–X–(XX)–3♣–(P) med ♠AQ5 ♥AQT9653 ♦K ♣A3 = 19 hp passade — 3♥ är budet).
  const weakTwo = open?.level === 2 && open.strain !== 'C' && open.strain !== 'NT'
  if (!open || side(open.seat) === side(seat) || (open.level !== 1 && !weakTwo)) return null
  // Mitt enda egna icke-pass-bud hittills = X (upplysningsdubblingen).
  const myActions = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (myActions.length !== 1 || myActions[0].bid !== 'X') return null

  // ALLA färger motståndarna bjudit (öppning + ev. svarsfärg) – vår färg måste
  // vara en OBJUDEN (annars "återbjuder" den starka handen deras egen färg, t.ex.
  // hjärter efter 1♦–1♥–X).
  const theirSuits = new Set<Suit>()
  for (const c of history) {
    const cb = parseContractBid(c.bid)
    if (cb && side(c.seat) !== side(seat)) {
      const s = SUIT_OF_LETTER[cb.strain]
      if (s) theirSuits.add(s)
    }
  }

  if (hcp(hand) < 17) return null
  const len = lengths(hand)
  // Min längsta egna 5+ OBJUDNA färg; lika längd → högre rankad.
  let suit: Suit | null = null
  for (const st of SUIT_STRAINS) {
    const s = SUIT_OF_LETTER[st]
    if (theirSuits.has(s) || len[s] < 5) continue
    if (!suit || len[s] > len[suit] || (len[s] === len[suit] && st > letterOfSuit(suit))) suit = s
  }
  if (!suit) return null
  // Över deras svaga tvåa bara med en ÄKTA enfärgshand (6+): med fem kort höjs
  // partnerns svar i stället (frö 20261449: 4♣ → 5♣ står, 4♠ på AQT54 gjorde det inte).
  if (weakTwo && len[suit] < 6) return null

  const letter = letterOfSuit(suit)
  const legal = legalCalls(history, seat)

  // Visa färgen BILLIGAST (rondkrav; jag "överröstar" partnern). Ägarbeslut
  // 2026-07-05: hoppa ALDRIG rakt till utgång här – partnerns svar var
  // framtvingat och kan vara 0 hp, så ett game-hopp kan bli katastrof. Grunden i
  // systemet är att ta det långsamt: X + egen färg är redan rondkrav och visar
  // den starka handen; game/delkontrakt avgörs på nästa varv utifrån partnerns svar.
  const bid = cheapestBidIn(history, seat, letter)
  if (!bid || !legal.includes(bid)) return null
  // Ägarbeslut 2026-12-18 (felrapport #170): återbudet är INTE krav — partnern
  // passar med under 6 hp utan stöd. Med 20+ hp hoppar dubblaren därför EN nivå
  // för att vara på det säkra (aldrig förbi utgång).
  const p = hcp(hand)
  const hopp = `${Number(bid[0]) + 1}${letter}` as Bid
  const utgång = suit === 'hearts' || suit === 'spades' ? 4 : 5
  if (p >= 20 && Number(hopp[0]) <= utgång && legal.includes(hopp)) {
    return {
      call: hopp, rule: 'starkt återbud (hopp)',
      explanation: tx({ sv: `${p} hp – jag hoppar en nivå i min egna ${SWE_SYM[letter]} över dubblingen (20+: partnern får passa ett enkelt återbud, så hoppet håller budgivningen vid liv).`, en: `${p} HCP – I jump one level in my own ${SWE_SYM[letter]} after the double (20+: partner may pass a simple rebid, so the jump keeps the auction alive).` }),
    }
  }
  return {
    call: bid, rule: 'starkt återbud',
    explanation: tx({ sv: `17+ hp – jag bjuder min egna ${SWE_SYM[letter]} över dubblingen (för stark för ett enkelt inkliv; starkt men inte krav – partnern passar bara med under 6 hp utan stöd).`, en: `17+ HCP – I bid my own ${SWE_SYM[letter]} after the double (too strong for a simple overcall; strong but not forcing – partner passes only with fewer than 6 HCP and no support).` }),
  }
}

// ---- Den starka upplysningsdubblingens fortsättning (flerronds, ägarbeslut
//      2026-07-05) ----------------------------------------------------------
// Efter (1x)–X–(P)–svar–(P)–egen färg (det starka återbudet, se
// `ownStrongDoubleRebid`) fortsätter auktionen KONTROLLERAT i stället för att dö:
//   • partnern (advancern) MÅSTE svara på återbudet (stöd-stege eller, utan stöd,
//     eget/näst längsta objudna – tvång, lovar inga poäng),
//   • den starka handen dömer på nästa varv (5-korts / <22 TP = lägsta nivå;
//     6+ & 22+ TP = hopp till 3-läget = utgångskrav),
//   • advancern svarar 3-hoppet (3NT nekar / 4M med 1–2 korts stöd).
// TP = startpoäng (`startingPoints`). Läget läses ur `facts.strongDouble`.

/**
 * ADVANCERN svarar på det starka återbudet (tvång – får aldrig passa). Med 3-korts
 * stöd en stödstege graderad efter hp (0–3 = enkel höjning, 4–6 = hopphöjning,
 * 7–9 = utgång, 10+ = cue m. slamintresse); utan stöd bjuder advancern om sin egen
 * färg (5+) eller näst längsta objudna färg – lovar då INGA poäng. Ägarbeslut
 * 2026-07-05. Kör bara på advancerns FÖRSTA svar på återbudet (Part 2).
 */
export function advanceStrongDoubleRebid(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const ctx = f.strongDouble
  if (!ctx || ctx.role !== 'advancer') return null
  // Part 2: dubblaren har gjort ETT återbud, advancern har svarat X:et EN gång
  // (tvångssvaret) och ska nu svara själva återbudet.
  if (ctx.doublerBids.length !== 1 || ctx.advancerBids.length !== 1) return null

  const p = hcp(hand)
  const len = lengths(hand)
  const suit = ctx.doublerSuit
  const letter = letterOfSuit(suit)
  const support = len[suit]
  const legal = legalCalls(history, seat)
  const shownLevel = ctx.doublerBids[0].level
  const isMajor = suit === 'hearts' || suit === 'spades'
  const gameLevel = isMajor ? 4 : 5

  // Partnerns återbud nådde redan utgång → tvånget är uppfyllt. Höj ALDRIG
  // förbi utgång på stödstege/tvångssvar (samma princip som felrapport #33);
  // slamutredning hör inte hemma i det här tvångsläget.
  if (shownLevel >= gameLevel) return null

  const bidAt = (level: number): Bid | null => {
    const b = `${level}${letter}` as Bid
    return legal.includes(b) ? b : null
  }

  // Dubbling + egen färg är INTE krav (ägarbeslut 2026-12-18, felrapport #170):
  // utan stöd passar advancern alltid med under 6 hp; med stöd passar 0–3 hp.
  if (support < 3 && p < 6) return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns dubbling + egen färg är stark men inte krav; ${p} hp utan stöd i ${SWE_SYM[letter]} → pass.`, en: `Partner's double followed by an own suit is strong but not forcing; ${p} HCP without support for ${SWE_SYM[letter]} → Pass.` }) }
  if (support >= 3 && p < 4) return { call: 'P', rule: 'pass', explanation: tx({ sv: `Partnerns dubbling + egen färg är stark men inte krav; stöd i ${SWE_SYM[letter]} men bara ${p} hp → pass.`, en: `Partner's double followed by an own suit is strong but not forcing; support for ${SWE_SYM[letter]} but only ${p} HCP → Pass.` }) }

  if (support >= 3) {
    // Stödstege (hp): 0–3 pass (ovan), 4–7 hopphöjning, 8–9 utgång, 10+ cue.
    if (p >= 10) {
      const cue = cheapestBidIn(history, seat, ctx.openStrain)
      // Felrapport #188: cuen visar "utgång + slamintresse" och ryms bara UNDER
      // utgången. Har de höjt förbi den (…3♥–(4♣): cuen vore 5♣) bjuds utgången.
      const cueCb = cue ? parseContractBid(cue) : null
      const underUtgång = !!cueCb && (cueCb.level < gameLevel || (cueCb.level === gameLevel && 'CDHS'.indexOf(cueCb.strain) < 'CDHS'.indexOf(letter)))
      if (cue && underUtgång && legal.includes(cue)) {
        return { call: cue, rule: 'stöd-cue (slamintresse)', explanation: tx({ sv: `Utgångsvärden + 3+ stöd i ${SWE_SYM[letter]} → cue i deras färg = utgång + slamintresse.`, en: `Game values + 3+ support for ${SWE_SYM[letter]} → cuebid in their suit = game + slam interest.` }) }
      }
    }
    const target = p >= 8 ? gameLevel : p >= 4 ? Math.min(shownLevel + 2, gameLevel) : Math.min(shownLevel + 1, gameLevel)
    const bid = bidAt(target) ?? bidAt(shownLevel + 1)
    if (bid) {
      const label = target >= gameLevel ? 'utgång' : p >= 4 ? 'hopphöjning (inbjudan)' : 'enkel höjning (minimum)'
      const labelEn = target >= gameLevel ? 'game' : p >= 4 ? 'jump raise (invitational)' : 'simple raise (minimum)'
      return { call: bid, rule: `stödhöjning – ${label}`, explanation: tx({ sv: `3+ stöd → ${prettyBid(bid)} (${label}; svar på det starka återbudet).`, en: `3+ support → ${prettyBid(bid)} (${labelEn}; answer to the strong rebid).` }) }
    }
  }

  // Utan 3-korts stöd: bjud om egen färg (5+), annars näst längsta OBJUDNA färg.
  // Tvång – lovar inga poäng. (Fri-bud senare = värden, hanteras av andra varv.)
  const firstSuit = SUIT_OF_LETTER[ctx.advancerBids[0].strain]
  const unbid = SUIT_STRAINS.map((st) => SUIT_OF_LETTER[st])
    .filter((s) => !ctx.theirSuits.has(s) && s !== suit)
    .sort((a, b) => len[b] - len[a] || SUIT_STRAINS.indexOf(letterOfSuit(b)) - SUIT_STRAINS.indexOf(letterOfSuit(a)))
  let chosen: Suit | null = null
  if (firstSuit && len[firstSuit] >= 5) chosen = firstSuit
  else chosen = unbid.find((s) => s !== firstSuit) ?? unbid[0] ?? firstSuit ?? null
  if (chosen) {
    const bid = cheapestBidIn(history, seat, letterOfSuit(chosen))
    if (bid && legal.includes(bid)) {
      const same = chosen === firstSuit
      return { call: bid, rule: 'tvångssvar (utan stöd)', explanation: tx({ sv: `Utan stöd i ${SWE_SYM[letter]} → ${same ? `bjuder om min ${SWE_SYM[letterOfSuit(chosen)]} (5+)` : `näst längsta objudna (${SWE_SYM[letterOfSuit(chosen)]})`} = tvång, lovar inga poäng.`, en: `No support for ${SWE_SYM[letter]} → ${same ? `rebid my ${SWE_SYM[letterOfSuit(chosen)]} (5+)` : `next-longest unbid suit (${SWE_SYM[letterOfSuit(chosen)]})`} = forced, promises no points.` }) }
    }
  }
  // Nödfall (ingen färg att visa): ge minsta stöd i dubblarens färg (fortsatt tvång).
  const fallback = cheapestBidIn(history, seat, letter)
  if (fallback && legal.includes(fallback)) {
    return { call: fallback, rule: 'tvångssvar (preferens)', explanation: tx({ sv: `Inget eget bud → minsta preferens i ${SWE_SYM[letter]} (tvunget svar).`, en: `No bid of my own → minimum preference to ${SWE_SYM[letter]} (forced response).` }) }
  }
  return null
}

/**
 * Den STARKA HANDEN (dubblaren) dömer på sitt andra återbud efter advancerns svar.
 * Höjde advancern dubblarens färg (stöd) hanteras det längre ned; visade advancern
 * INGET stöd (bjöd egen/annan färg) gäller ägarbeslutet 2026-07-05: bjud om färgen
 * på LÄGSTA nivå (5-korts, eller 6+ men < 22 TP), eller HOPPA till 3-läget =
 * utgångskrav (6+ korts färg OCH ≥ 22 TP). TP = startpoäng.
 */
export function strongDoublerSecondRebid(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const ctx = f.strongDouble
  if (!ctx || ctx.role !== 'doubler') return null
  // Part 3: dubblaren har gjort ETT återbud, advancern har svarat på det (2 bud).
  if (ctx.doublerBids.length !== 1 || ctx.advancerBids.length !== 2) return null

  const len = lengths(hand)
  const suit = ctx.doublerSuit
  const letter = letterOfSuit(suit)
  const legal = legalCalls(history, seat)
  const isMajor = suit === 'hearts' || suit === 'spades'
  const gameLevel = isMajor ? 4 : 5
  const shownLevel = ctx.doublerBids[0].level

  // Höjde advancern VÅR färg? (stöd visat) → döm game efter partnerns visade spann.
  const advancerRaised = SUIT_OF_LETTER[ctx.advancerBids[1].strain] === suit
  const advancerCued = ctx.theirSuits.has(SUIT_OF_LETTER[ctx.advancerBids[1].strain] ?? ('' as Suit))
  if (advancerRaised || advancerCued) {
    // ⚠️ KONSERVATIV DEFAULT (ägaren ska finslipa i spel, se 👀 Bevaka): en cue
    // (slamintresse) eller redan nådd utgång får aldrig passas – annars stannar vi.
    const raiseLevel = advancerRaised ? ctx.advancerBids[1].level : 0
    if (raiseLevel >= gameLevel) return null // partnern bjöd redan utgång → passa (annan logik/pass)
    const game = `${gameLevel}${letter}` as Bid
    if (advancerCued && legal.includes(game)) {
      return { call: game, rule: 'accepterar (minimum)', explanation: tx({ sv: `Partnerns cue visade slamintresse; med minimum stannar jag i utgång ${game}.`, en: `Partner's cuebid showed slam interest; with a minimum I stop in game ${game}.` }) }
    }
    // Höjning under utgång (2M minimum / 3M inbjudan): acceptera utgång med tillägg.
    const p = hcp(hand)
    const accept = raiseLevel >= shownLevel + 2 ? p >= 18 : p >= 21
    if (accept && legal.includes(game)) {
      return { call: game, rule: 'accepterar utgång', explanation: tx({ sv: `Utgångsvärden mittemot partnerns stödhöjning → utgång ${game}.`, en: `Game values opposite partner's supporting raise → game ${game}.` }) }
    }
    return null // minimum → passa höjningen (delkontrakt)
  }

  // Advancern visade INGET stöd (bjöd egen/annan färg). Ägarbeslut 2026-07-05:
  const tp = startingPoints(hand).startingPoints
  const sixPlus = len[suit] >= 6
  if (sixPlus && tp >= 22 && shownLevel === 1) {
    const jump = `3${letter}` as Bid
    if (legal.includes(jump)) {
      return { call: jump, rule: 'starkt återbud (utgångskrav)', explanation: tx({ sv: `6+ ${SWE_SYM[letter]} (≥22 med fördelning) → hopp till ${prettyBid(jump)} = utgångskrav.`, en: `6+ ${SWE_SYM[letter]} (≥22 with distribution) → jump to ${prettyBid(jump)} = game forcing.` }) }
    }
  }
  // Annars: bjud om färgen på lägsta nivå (ej krav; delkontrakt mot en tom partner).
  const low = cheapestBidIn(history, seat, letter)
  if (low && legal.includes(low)) {
    return { call: low, rule: 'starkt återbud (lägsta)', explanation: tx({ sv: `6+ ${SWE_SYM[letter]} – bjuder om färgen lägst (${prettyBid(low)}); ej utgångskrav mot ett tvångssvar.`, en: `6+ ${SWE_SYM[letter]} – rebids the suit at the lowest level (${prettyBid(low)}); not game forcing opposite a forced response.` }) }
  }
  return null
}

/**
 * ADVANCERN svarar den starka handens 3-hopp (utgångskrav). Ägarbeslut 2026-07-05:
 * nekar helt stöd och är svagast möjliga → 3NT; med 1–2 korts stöd i färgen → bjud
 * utgång i färgen (minimum men utgång). Kör bara efter ett 3-läges-hopp i dubblarens
 * färg (Part 4).
 */
export function answerStrongDoubleGameForce(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const ctx = f.strongDouble
  if (!ctx || ctx.role !== 'advancer') return null
  // Part 4: dubblaren har gjort TVÅ återbud, advancern svarat EN gång på återbudet.
  if (ctx.doublerBids.length !== 2 || ctx.advancerBids.length !== 2) return null
  const suit = ctx.doublerSuit
  const letter = letterOfSuit(suit)
  const second = ctx.doublerBids[1]
  const support = lengths(hand)[suit]
  const legal = legalCalls(history, seat)
  const game = `${suit === 'hearts' || suit === 'spades' ? 4 : 5}${letter}` as Bid

  // Gren A: HOPPET till 3-läget i dubblarens färg (från ett 1-läges återbud) = krav.
  if (second.strain === letter && second.level === 3 && ctx.doublerBids[0].level === 1) {
    if (support >= 1 && legal.includes(game)) {
      return { call: game, rule: 'utgång (1–2 korts stöd)', explanation: tx({ sv: `Utgångskravet accepteras: stöd i ${SWE_SYM[letter]} → ${prettyBid(game)} (minimum men utgång).`, en: `Game force accepted: support for ${SWE_SYM[letter]} → ${prettyBid(game)} (minimum but game).` }) }
    }
    if (legal.includes('3NT')) {
      return { call: '3NT', rule: 'nekar stöd (3NT)', explanation: tx({ sv: `Nekar helt stöd i ${SWE_SYM[letter]}, svagast möjliga → 3NT.`, en: `Denies any support for ${SWE_SYM[letter]}, weakest possible → 3NT.` }) }
    }
    return null
  }

  // Gren B (Speldiagnosen S0, frö 20260772): dubblarens andra återbud var LÅGT
  // (ej krav) — men en advancer som ÖPPNADE med CUE har redan visat värden och
  // får inte lämna auktionen regellöst. Utan fixen höjde motorn i stället
  // regellöst till 4♥ på A9 DUBBELTON mot visade fyra (4-2-utgång, 6 bet), och
  // med enbart fit-vakten blev det regellös PASS på 14 hp. Domen: 3-korts stöd →
  // utgång i färgen; annars 12+ hp med stopp i deras färg(er) → 3NT (facit på
  // given: 3NT jämnt hem). I övrigt: lämna vidare (pass är rätt mot minimum).
  const gameLevel = suit === 'hearts' || suit === 'spades' ? 4 : 5
  const advancerFirst = SUIT_OF_LETTER[ctx.advancerBids[0].strain]
  const advancerCuedFirst = !!advancerFirst && ctx.theirSuits.has(advancerFirst)
  if (second.strain !== letter || second.level >= gameLevel || !advancerCuedFirst) return null
  const p = hcp(hand)
  if (support >= 3 && legal.includes(game)) {
    return { call: game, rule: 'cue-advancerns dom (utgång)', explanation: tx({ sv: `Cuen visade redan mina värden; med stöd i ${SWE_SYM[letter]} → utgång ${game}.`, en: `My cuebid already showed my values; with support for ${SWE_SYM[letter]} → game ${game}.` }) }
  }
  const stoppAlla = [...ctx.theirSuits].every((s) => hasStopper(hand, s))
  if (p >= 12 && stoppAlla && legal.includes('3NT')) {
    return { call: '3NT', rule: 'cue-advancerns dom (3NT)', explanation: tx({ sv: `Cuen visade redan mina värden; utan fit i ${SWE_SYM[letter]} men med stopp i deras färg → 3NT.`, en: `My cuebid already showed my values; no fit in ${SWE_SYM[letter]} but a stopper in their suit → 3NT.` }) }
  }
  return null
}

// ============================================================================
// Sist i båda raderna: preferens och "tävla till fiten" (samma funktioner som
// inklivsfamiljen; det gamla lagret körde dem EFTER dubblarens vakter när
// någon på vår sida dubblat — samma ordning här).
// ============================================================================

export function doubleSideCompetes(hand: Hand, f: AuctionFacts): Kunskap | null {
  return advancerPrefersOvercallSuit(hand, f) ?? advancerCompetesToFit(hand, f)
}

/**
 * DUBBLAREN ÅTERÖPPNAR (sunt förnuft-svepet 2026-09-25, frö 20290022: 1♠–X–2♠–P–P
 * med ♠– ♥AKT3 ♦KJ962 ♣AJ43 = 16 hp passade ut). Mönstret: mitt X var vår sidas
 * enda aktion, de höjde öppningsfärgen (≤3-läget), partnern passade och det är
 * utpassningsläge. 16+ hp: en egen 5+ objuden färg bjuds billigast (naturligt, ej
 * krav — partnern passade bara för att svaret var svagt); annars X igen med högst
 * två kort i deras färg (upplysning, partnern väljer). Under 16 → pass (explicit).
 */
export function doublerReopens(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  if (!f.passOut) return null
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 1 || ourNonPass[0].seat !== seat || ourNonPass[0].bid !== 'X') return null
  const theirs = f.theirContractBids
  if (theirs.length !== 2) return null
  const open = parseContractBid(theirs[0].bid)!
  const raise = parseContractBid(theirs[1].bid)!
  if (open.strain === 'NT' || raise.strain !== open.strain || raise.level > 3) return null
  if (f.lastNonPass !== theirs[1]) return null
  const p = hcp(hand)
  const len = lengths(hand)
  const theirSuit = SUIT_OF_LETTER[open.strain]!
  if (p < 16) return { call: 'P', rule: 'pass', explanation: tx({ sv: `Dubblaren under 16 hp låter deras ${raise.level}${SWE_SYM[open.strain]} stå (partnern passade).`, en: `Doubler with under 16 HCP lets their ${raise.level}${SWE_SYM[open.strain]} stand (partner passed).` }) }
  const legal = legalCalls(history, seat)
  let suit: Suit | null = null
  for (const st of SUIT_STRAINS) {
    const s = SUIT_OF_LETTER[st]!
    if (s === theirSuit || len[s] < 5) continue
    if (!suit || len[s] > len[suit]) suit = s
  }
  if (suit) {
    const bid = cheapestBidIn(history, seat, letterOfSuit(suit))
    if (bid && legal.includes(bid)) {
      return { call: bid, rule: 'enkelt inkliv', explanation: tx({ sv: `16+ hp och egen 5+ ${SWE_SYM[letterOfSuit(suit)]} → bjuder färgen över deras höjning (återöppning, ej krav; partnern passade bara för att svaret var svagt).`, en: `16+ HCP and own 5+ ${SWE_SYM[letterOfSuit(suit)]} → bids the suit over their raise (reopening, non-forcing; partner passed only because the response was weak).` }) }
    }
  }
  if (len[theirSuit] <= 2 && legal.includes('X' as Bid)) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `16+ hp och kort i deras ${SWE_SYM[open.strain]} → X igen (upplysning över deras höjning; partnern väljer färg).`, en: `16+ HCP and short in their ${SWE_SYM[open.strain]} → X again (takeout over their raise; partner picks the suit).` }) }
  }
  return null
}


/**
 * Den RESPONSIVA dubblaren väger partnerns tvingade svar (facit-kön C, frö
 * 20271014; byggd i motorbytets slutförande 2026-09-13): partnern dubblade
 * upplysande, de höjde, jag dubblade responsivt (7+, stöd i de objudna) och
 * partnern valde färg. Svaret var TVINGAT och lovar inget utöver
 * upplysningsdubblingen (12–15), så jag räknar mot 12: i högfärg 13+
 * stödpoäng → utgång (25+ ihop), 10–12 → höjning (inbjudan); i lågfärg
 * bara 13+ → en nivå (inbjudan, 5m kräver mer) — annars pass (förr hoppade
 * catch-allen "inbjudande" till 5♣ på 10 hp).
 */
export function responsiveDoublerWeighsAnswer(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 3) return null
  const [px, mx, ans] = ourNonPass
  if (px.seat !== PARTNER[seat] || px.bid !== 'X' || mx.seat !== seat || mx.bid !== 'X' || ans.seat !== PARTNER[seat]) return null
  const cb = parseContractBid(ans.bid)
  if (!cb || cb.strain === 'NT' || f.theirStrains.has(cb.strain)) return null
  if (history.slice(history.indexOf(ans) + 1).some((c) => c.bid !== 'P')) return null
  if (isGameOrHigher(ans.bid as Bid)) return null
  const suit = SUIT_OF_LETTER[cb.strain]
  const support = lengths(hand)[suit]
  const isMajor = suit === 'hearts' || suit === 'spades'
  const legal = legalCalls(history, seat)
  const sym = SWE_SYM[cb.strain]
  // Ägarbeslut 2026-10-08 (stödsvepet): höjningen kräver 4+ stöd (förr 3+ —
  // 3♠ på ♠Q93 i frö 20262449 riskerade en 4-3-fit).
  if (support >= 4) {
    const sp = dummyPoints(hand, suit).dummyPoints
    const gameBid = `${isMajor ? 4 : 5}${cb.strain}` as Bid
    if (sp >= 13 && isMajor && legal.includes(gameBid)) return {
      call: gameBid, rule: 'responsiv-dubblaren bjuder utgång',
      explanation: tx({ sv: `Partnerns ${prettyBid(ans.bid)} var ett tvingat svar på min responsiva dubbling (12–15); med fit och utgångsvärden (13+ stödpoäng mot 12) → ${prettyBid(gameBid)}.`, en: `Partner's ${prettyBid(ans.bid)} was a forced response to my responsive double (12–15); with a fit and game values (13+ support points opposite 12) → ${prettyBid(gameBid)}.` }),
    }
    if (sp >= (isMajor ? 10 : 13)) {
      const raise = cheapestBidIn(history, seat, cb.strain)
      if (raise && parseContractBid(raise)!.level < (isMajor ? 4 : 5) && legal.includes(raise)) return {
        call: raise, rule: 'responsiv-dubblaren höjer (inbjudan)',
        explanation: tx({ sv: `Partnerns ${prettyBid(ans.bid)} var ett tvingat svar på min responsiva dubbling (12–15); med fit och extra (${isMajor ? '10–12' : '13+'} stödpoäng) → ${prettyBid(raise)} (inbjudan).`, en: `Partner's ${prettyBid(ans.bid)} was a forced response to my responsive double (12–15); with a fit and extras (${isMajor ? '10–12' : '13+'} support points) → ${prettyBid(raise)} (invitational).` }),
      }
    }
  }
  return {
    call: 'P', rule: 'responsiv-dubblaren nöjer sig',
    explanation: tx({ sv: `Partnerns ${prettyBid(ans.bid)} var ett tvingat svar på min responsiva dubbling och lovar inget utöver upplysningsdubblingen (12–15) → pass i ${sym}.`, en: `Partner's ${prettyBid(ans.bid)} was a forced response to my responsive double and promises nothing beyond the takeout double (12–15) → Pass in ${sym}.` }),
  }
}

/**
 * Den STARKA dubblaren UTAN egen 5+ objuden färg (M19, frö 20260952,
 * docs/bevaka.md; byggd i motorbytets slutförande 2026-09-13): 17+ jämn hand
 * som dubblade (för stark för inkliv) och nu hör partnerns svar.
 * `ownStrongDoubleRebid` kräver en egen färg — utan den sålde motorn given
 * (1♦–X–P–3♣–P–P–P med 19 hp; ÖV kunde ta 7NT). Principen "17+ säljer aldrig
 * given" gäller nu även rond 2:
 *   · partnerns HOPP (9–11): utgång — 4M med 4-korts stöd i högfärgen, annars
 *     3NT med stopp i deras färg(er), annars 5m med 4-korts stöd i lågfärgen;
 *   · partnerns billiga svar (0–8): 4-korts stöd i högfärgen → höjning
 *     (17–18 en nivå, 19–21 hopphöjning, 22+ utgång); annars sang efter
 *     styrka med stopp — 17–19 billigaste sang (1NT/2NT), 20–21 2NT, 22+ 3NT.
 * Utan stöd och utan stopp → null (raden fortsätter).
 */
export function strongDoublerWithoutSuit(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const open = f.opening
  if (!open || side(open.seat) === side(seat) || open.level !== 1 || !SUIT_OF_LETTER[open.strain]) return null
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 2 || ourNonPass[0].seat !== seat || ourNonPass[0].bid !== 'X') return null
  const advCall = ourNonPass[1]
  if (advCall.seat !== PARTNER[seat]) return null
  const advCb = parseContractBid(advCall.bid)
  if (!advCb || advCb.strain === 'NT' || f.theirStrains.has(advCb.strain)) return null
  const advIdx = history.indexOf(advCall)
  if (history.slice(advIdx + 1).some((c) => c.bid !== 'P')) return null
  if (isGameOrHigher(advCall.bid as Bid)) return null
  const p = hcp(hand)
  if (p < 17) return null
  const len = lengths(hand)
  const theirSuits = [...f.theirStrains].map((st) => SUIT_OF_LETTER[st]).filter((s): s is Suit => !!s)
  // Egen 5+ objuden färg → `ownStrongDoubleRebid` äger läget.
  if (SUIT_STRAINS.some((st) => !f.theirStrains.has(st) && len[SUIT_OF_LETTER[st]] >= 5)) return null

  // Hopp eller ej: partnerns svar mot billigaste möjliga nivån vid den punkten.
  let prevLevel = 0
  let prevRank = -1
  for (let i = 0; i < advIdx; i++) {
    const cb = parseContractBid(history[i].bid)
    if (!cb) continue
    prevLevel = cb.level
    prevRank = SUIT_STRAINS.indexOf(cb.strain as (typeof SUIT_STRAINS)[number])
  }
  const advRank = SUIT_STRAINS.indexOf(advCb.strain as (typeof SUIT_STRAINS)[number])
  const minLevel = advRank > prevRank ? Math.max(prevLevel, 1) : prevLevel + 1
  const wasJump = advCb.level > minLevel

  const advSuit = SUIT_OF_LETTER[advCb.strain]
  const support = len[advSuit]
  const isMajor = advSuit === 'hearts' || advSuit === 'spades'
  const legal = legalCalls(history, seat)
  const sym = SWE_SYM[advCb.strain]
  const stopped = theirSuits.every((s) => hasStopper(hand, s))
  const gameBid = `${isMajor ? 4 : 5}${advCb.strain}` as Bid
  const rule = 'stark dubblare: fortsätter'

  if (wasJump) {
    if (isMajor && support >= 4 && legal.includes(gameBid)) return {
      call: gameBid, rule, explanation: tx({ sv: `Partnerns hopp (9–11) mot min starka dubbling (17+) = utgång; 4-korts stöd i ${sym} → ${prettyBid(gameBid)}.`, en: `Partner's jump (9–11) opposite my strong double (17+) = game; 4-card support for ${sym} → ${prettyBid(gameBid)}.` }),
    }
    if (stopped && legal.includes('3NT' as Bid)) return {
      call: '3NT', rule, explanation: tx({ sv: `Partnerns hopp (9–11) mot min starka dubbling (17+, jämn) = utgång; stopp i deras färg → 3NT.`, en: `Partner's jump (9–11) opposite my strong double (17+, balanced) = game; stopper in their suit → 3NT.` }),
    }
    if (!isMajor && support >= 4 && legal.includes(gameBid)) return {
      call: gameBid, rule, explanation: tx({ sv: `Partnerns hopp (9–11) mot min starka dubbling (17+) = utgång; utan stopp för sang men 4-korts stöd i ${sym} → ${prettyBid(gameBid)}.`, en: `Partner's jump (9–11) opposite my strong double (17+) = game; no stopper for notrump but 4-card support for ${sym} → ${prettyBid(gameBid)}.` }),
    }
    return null
  }

  if (isMajor && support >= 4) {
    if (p >= 22 && legal.includes(gameBid)) return {
      call: gameBid, rule, explanation: tx({ sv: `Stark dubbling (22+) med 4-korts stöd i partnerns ${sym} → utgång ${prettyBid(gameBid)} (partnerns svar kan vara svagt, men fiten + styrkan räcker).`, en: `Strong double (22+) with 4-card support for partner's ${sym} → game ${prettyBid(gameBid)} (partner's response may be weak, but the fit + strength is enough).` }),
    }
    const raise = cheapestBidIn(history, seat, advCb.strain)
    if (raise) {
      const jump = `${parseContractBid(raise)!.level + 1}${advCb.strain}` as Bid
      if (p >= 19 && parseContractBid(jump)!.level < 4 && legal.includes(jump)) return {
        call: jump, rule, explanation: tx({ sv: `Stark dubbling (19–21) med 4-korts stöd i partnerns ${sym} → hopphöjning ${prettyBid(jump)} (inbjudan — partnern bjuder utgång med 6+).`, en: `Strong double (19–21) with 4-card support for partner's ${sym} → jump raise ${prettyBid(jump)} (invitational — partner bids game with 6+).` }),
      }
      if (legal.includes(raise)) return {
        call: raise, rule, explanation: tx({ sv: `Stark dubbling (17–18) med 4-korts stöd i partnerns ${sym} → ${prettyBid(raise)} (inbjudan — partnern höjer med 8+).`, en: `Strong double (17–18) with 4-card support for partner's ${sym} → ${prettyBid(raise)} (invitational — partner raises with 8+).` }),
      }
    }
  }
  if (!stopped) return null
  const cheapestNT = (['1NT', '2NT', '3NT'] as Bid[]).find((b) => legal.includes(b))
  if (!cheapestNT) return null
  const nt: Bid = p >= 22 ? '3NT' : p >= 20 ? (cheapestNT === '3NT' ? '3NT' : '2NT') : cheapestNT
  if (!legal.includes(nt)) return null
  const shows: Flersprak = nt === '3NT' ? { sv: '22+ (eller utgång ihop)', en: '22+ (or game values together)' } : nt === '2NT' ? { sv: '20–21', en: '20–21' } : { sv: '17–19', en: '17–19' }
  return {
    call: nt, rule, explanation: tx({ sv: `Stark dubbling utan egen färg: jämn hand med stopp i deras färg → ${prettyBid(nt)} (${shows.sv} hp, ej krav — partnern höjer med värden).`, en: `Strong double without a suit of its own: balanced hand with a stopper in their suit → ${prettyBid(nt)} (${shows.en} HCP, non-forcing — partner raises with values).` }),
  }
}

// ============================================================================
// Upprepad upplysningsdubbling (ägarbeslut 2026-10-08, provspel frö 20275065)
// ============================================================================

/**
 * Dubblaren efter partnerns PÅTVINGADE svar och DERAS rebud (1♠–X–P–2♥–2♠–?):
 * sälj inte given. X igen = upprepad upplysningsdubbling — lovar bara egen
 * öppning (13+ hp) och trolig fördelning (högst två kort i var och en av deras
 * färger). Partnern väljer (`advancerAnswersSecondDouble`). Före: den starka
 * dubblaren utan egen färg tiger här (strongDoublerWithoutSuit kräver att de
 * passat), så 21 hp passade 2♠. Under 13, eller med tre+ i deras färg → null
 * (raden fortsätter; straffdubblingen/tävla till fiten/pass).
 */
export function doublerDoublesAgain(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const ourNonPass = history.filter((c) => side(c.seat) === side(seat) && c.bid !== 'P')
  if (ourNonPass.length !== 2 || ourNonPass[0].seat !== seat || ourNonPass[0].bid !== 'X') return null
  const advCall = ourNonPass[1]
  if (advCall.seat !== PARTNER[seat] || !parseContractBid(advCall.bid) || isGameOrHigher(advCall.bid as Bid)) return null
  const last = f.lastNonPass
  if (!last || side(last.seat) === side(seat) || history.indexOf(last) < history.indexOf(advCall)) return null
  const lastCb = parseContractBid(last.bid)
  if (!lastCb || lastCb.strain === 'NT' || isGameOrHigher(last.bid as Bid)) return null
  if (history.slice(history.indexOf(last) + 1).some((c) => c.bid !== 'P')) return null
  // Partnerns svar var en FLYKT över deras redubbling (lovar inga poäng) → vi
  // försvarar deras rebud, dubblar inte igen (facit frö 20260934).
  if (history.some((c, i) => i < history.indexOf(advCall) && c.bid === 'XX' && side(c.seat) !== side(seat))) return null
  if (hcp(hand) < 13) return null
  const len = lengths(hand)
  // Den starka enfärgshanden (17+ med egen 5+ objuden färg) visar färgen i
  // stället (`ownStrongDoubleRebid`, felrapport #23) — X igen är för händer utan den.
  if (hcp(hand) >= 17 && SUIT_STRAINS.some((st) => !f.theirStrains.has(st) && len[SUIT_OF_LETTER[st]] >= 5)) return null
  // Fit i partnerns svarsfärg → höjningen/tävlan (doublerWeighsAdvance), inte X:
  // 4+ mot det påtvingade svaret (lovar 4), 3+ mot det fria (de bjöd mellan min
  // X och svaret → 5+).
  const myDoubleIdx = history.indexOf(ourNonPass[0])
  const advIdx = history.indexOf(advCall)
  const freeAnswer = history.slice(myDoubleIdx + 1, advIdx).some((c) => side(c.seat) !== side(seat) && c.bid !== 'P')
  if (len[SUIT_OF_LETTER[parseContractBid(advCall.bid)!.strain]!] >= (freeAnswer ? 3 : 4)) return null
  const theirSuits = [...f.theirStrains].map((st) => SUIT_OF_LETTER[st]).filter((s): s is Suit => !!s)
  if (theirSuits.some((s) => len[s] > 2)) return null
  if (!legalCalls(history, seat).includes('X' as Bid)) return null
  const their = theirSuits.map((s) => SWE_SYM[letterOfSuit(s)]).join('/')
  return {
    call: 'X', rule: 'upprepad upplysningsdubbling',
    explanation: tx({ sv: `Deras ${prettyBid(last.bid)} över partnerns påtvingade svar → X igen (upprepad upplysning: egen öppning 13+ och kort i deras ${their}, högst två). Partnern väljer färg — aldrig pass.`, en: `Their ${prettyBid(last.bid)} over partner's forced response → X again (repeated takeout: opening values 13+ and short in their ${their}, at most two). Partner picks a suit — never Pass.` }),
  }
}

/**
 * Partnerns svar på den UPPREPADE dubblingen (aldrig pass): med fem kort i den
 * först bjudna färgen bjuds den igen (visar 5), med två lika långa objudna
 * färger bjuds NÄSTA färg, med en längre annan objuden färg bjuds den. Ingen
 * sang (ägarbeslut 2026-10-08).
 */
export function advancerAnswersSecondDouble(hand: Hand, f: AuctionFacts): Kunskap | null {
  const { history, seat } = f
  const last = f.lastNonPass
  if (!last || last.seat !== PARTNER[seat] || last.bid !== 'X') return null
  if (history.slice(history.indexOf(last) + 1).some((c) => c.bid !== 'P')) return null
  // Läget läses strikt ur auktionen: partnerns ENDA bud är två X (upplysning +
  // upprepning), mitt enda bud är svaret på den första, och den andra dubblingen
  // sitter på ett bud UNDER utgång. Allt annat (partnerns straff-X av deras 4♠
  // efter ett eget inkliv, det starka återbudets X …) är ingen upprepad
  // upplysning — auktionsdiffen 2026-10-08 visade 5♣/5♦ "svar" på straffdubblingar.
  const partnerNonPass = history.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
  if (partnerNonPass.length !== 2 || partnerNonPass.some((c) => c.bid !== 'X')) return null
  const myNonPass = history.filter((c) => c.seat === seat && c.bid !== 'P')
  if (myNonPass.length !== 1 || !parseContractBid(myNonPass[0].bid)) return null
  const mine = myNonPass
  if (history.indexOf(mine[0]) < history.indexOf(partnerNonPass[0])) return null // mitt bud ska svara på första X
  const doubled = [...history.slice(0, history.indexOf(last))].reverse().find((c) => c.bid !== 'P')
  if (!doubled || side(doubled.seat) === side(seat) || !parseContractBid(doubled.bid) || isGameOrHigher(doubled.bid as Bid)) return null
  const firstCb = parseContractBid(mine[0].bid)!
  if (firstCb.strain === 'NT') return null
  const len = lengths(hand)
  const first = SUIT_OF_LETTER[firstCb.strain]!
  const unbid = (['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]).filter((s) => !f.theirStrains.has(letterOfSuit(s)) && s !== first)
  const RANK: Record<Suit, number> = { clubs: 0, diamonds: 1, hearts: 2, spades: 3 }
  const others = unbid.sort((a, b) => len[b] - len[a] || RANK[b] - RANK[a])
  let suit: Suit = first
  let why: Flersprak = { sv: `${len[first]} kort i min ${SWE_SYM[firstCb.strain]} — bjuder den igen (fem kort)`, en: `${len[first]} cards in my ${SWE_SYM[firstCb.strain]} — bid it again (five cards)` }
  if (len[first] < 5 && others[0] && len[others[0]] > len[first]) {
    suit = others[0]
    why = { sv: `${SWE_SYM[letterOfSuit(suit)]} är längre (${len[suit]} mot ${len[first]})`, en: `${SWE_SYM[letterOfSuit(suit)]} is longer (${len[suit]} vs ${len[first]})` }
  } else if (len[first] < 5 && others[0] && len[others[0]] === len[first]) {
    suit = others[0]
    why = { sv: `lika långa (${len[first]}-${len[first]}) → nästa färg ${SWE_SYM[letterOfSuit(suit)]}`, en: `equal length (${len[first]}-${len[first]}) → next suit ${SWE_SYM[letterOfSuit(suit)]}` }
  } else if (len[first] < 5) {
    why = { sv: `${SWE_SYM[firstCb.strain]} är fortfarande min längsta (${len[first]} kort)`, en: `${SWE_SYM[firstCb.strain]} is still my longest (${len[first]} cards)` }
  }
  const bid = cheapestBidIn(history, seat, letterOfSuit(suit))
  if (!bid || !legalCalls(history, seat).includes(bid)) return null
  return {
    call: bid, rule: 'svar på upprepad dubbling',
    explanation: tx({ sv: `Partnerns upprepade upplysningsdubbling (13+, kort i deras färg) får aldrig passas: ${why.sv} → ${prettyBid(bid)}.`, en: `Partner's repeated takeout double (13+, short in their suit) must never be passed: ${why.en} → ${prettyBid(bid)}.` }),
  }
}
