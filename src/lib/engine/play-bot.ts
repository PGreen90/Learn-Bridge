// Bott-tumregler för kortspelet (punkt 29). INTE optimalt spel (dubbeldummy/DDS
// är punkt 28) – bara enkla, lagliga och rimligt RIKTIGA val så en giv kan
// spelas ut mot datorn. Tumreglerna följer klassisk nybörjardoktrin:
//   • Utspel: längsta färgen – topp av en honnörssekvens (KQJ→K, QJ10→Q),
//     annars lågt.
//   • Andra hand (näst att lägga, motståndaren leder): LÅGT – spar honnörerna.
//   • Partnern leder redan sticket: kasta lågt och trumfa ALDRIG partnerns
//     vinnande stick.
//   • Tredje/fjärde hand mot motståndaren: vinn så billigt som möjligt, annars
//     kasta lågt (ruffa bara när det vinner sticket). Undantag – tredje hand i
//     SANG med partnerns utspel och bara dold spelförare bakom: lägsta honnören
//     (tredje hand högt, §8.6/felrapport #34).

import type { Card, Hand, Seat, Suit } from '../../types/bridge'
import type { Rank } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { tx } from '../../i18n/tx'
import { currentWinner, dummyOf, legalCards, NEXT_SEAT, PARTNER_SEAT, side, type PlayState } from './play'
import { isSureWinner, playedCards, shownVoids, unseenTrumpCount, visibleSeats } from './card-counting'
import { buildHandModel } from './hand-model'
import {
  applyOpeningLeadSignal,
  applySignalReads,
  partnerAvskrackteUtspelet,
  partnerFargpreferens,
  partnerLavinthalSak,
} from './signal-decode'
import { chooseCardMonteCarlo } from './monte-carlo'
import { avblockering } from './unblock'
import { konstgjordaSangsvar } from './stort-som-ostort'
import { foljBetydelse, foljKort, friaHackor, honorLead, leadFromSuit, spareCards, type FoljLage } from './signals'

const RANK_LOW_TO_HIGH: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']
const rankVal = (r: Rank) => RANK_LOW_TO_HIGH.indexOf(r)

/** Lägsta kortet (efter valör) i en lista. */
function lowest(cards: Hand): Card {
  return cards.reduce((lo, c) => (rankVal(c.rank) < rankVal(lo.rank) ? c : lo))
}

/** Högsta kortet (efter valör) i en lista. */
function highest(cards: Hand): Card {
  return cards.reduce((hi, c) => (rankVal(c.rank) > rankVal(hi.rank) ? c : hi))
}

const HONOR_MIN = rankVal('10') // 10 (=T) och uppåt räknas som honnör i tredje-hand-valet

/**
 * Tredje-hand-honnören (§8.6, felrapport #34) ur mina vinnande kort i
 * utspelsfärgen: den LÄGSTA honnören (10+). Det pressar fram spelförarens honnör
 * men slösar aldrig en högre än nödvändigt:
 *  • Sammanhängande topp (KDkn) → lägsta av sekvensen (kn), sparar K/D.
 *  • Gaffel/tenass (A-D-10 över spelförarens kn/K) → den LÄGSTA honnören (10),
 *    så esset ligger kvar ÖVER hans kung – att spela esset "tredje hand högt"
 *    krossar det på partnerns låga utspel och gör spelförarens K/kn goda
 *    (uppmätt −1 stick, seed 20260732).
 *  • Ensam honnör (K bland hackor) → den (K), tvingar esset.
 * Returnerar null när jag saknar honnör bland vinnarna – då finns inget att
 * promovera och den gamla regeln (billigaste vinnaren) står kvar.
 */
function thirdHandHonor(cardsInLed: Hand): Card | null {
  const honors = cardsInLed.filter((c) => rankVal(c.rank) >= HONOR_MIN)
  return honors.length > 0 ? lowest(honors) : null
}

/**
 * Lägsta kortet, men undvik att trumfa i onödan: kasta hellre lågt i en sidofärg
 * (så vi inte ruffar partnerns egna vinnande stick eller slösar trumf utan att
 * vinna). Måste vi följa trumf, eller har bara trumf, tas lägsta trumfen.
 */
function lowAvoidRuff(legal: Hand, trump: Suit | null): Card {
  if (!trump) return lowest(legal)
  const offTrump = legal.filter((c) => c.suit !== trump)
  return lowest(offTrump.length > 0 ? offTrump : legal)
}

/**
 * Avblockning på lead (felrapport #17): leder jag en färg där min ÄRLIGT synliga
 * medspelare (spelförarsidan – Öst+Träkarlen ser varandra) har en SINGEL som är
 * HÖGRE än kortet jag tänkte leda, spelar jag i stället LÅGT i färgen. Singeln
 * tvingas ändå på och vinner sticket – men mina honnörer sparas i stället för att
 * krossas under den (Öst ledde ♠K rakt in i träkarlens singel-♠A → båda
 * honnörerna dog på ETT stick, ett spaderstick bortslarvat). Att leda lågt är
 * aldrig sämre: samma stick vinns (singeln spelas oavsett), men mina toppar blir
 * kvar. Gäller bara när partnerns hand syns ärligt (spelförarsidan); en
 * motspelare (dold partner) ändrar inget.
 */
function unblockLead(state: PlayState, seat: Seat, card: Card): Card {
  const declarer = state.contract.declarer
  const dummy = dummyOf(state.contract)
  if (seat !== declarer && seat !== dummy) return card // motspelare: partnern är dold
  const partner = seat === declarer ? dummy : declarer
  const partnerInSuit = state.hands[partner].filter((c) => c.suit === card.suit)
  if (partnerInSuit.length !== 1) return card // ingen singel att krocka med
  if (rankVal(partnerInSuit[0].rank) <= rankVal(card.rank)) return card // singeln är inte högre → ingen krock
  const mineInSuit = state.hands[seat].filter((c) => c.suit === card.suit)
  return lowest(mineInSuit) // led lågt – spara honnörerna, avblockera
}

/**
 * Kast-vakt (Steg B1, docs/bot-hjarna.md): när SPELFÖRARSIDAN sakar (kan inte
 * följa färg) väljs kortet med minst framtida värde – inte blint "lägst rank".
 * Tumregelns gamla val (lägsta kortet) kastar annars bort hotkort: en femma
 * bredvid partnerns ess kan växa till ett stick (skvis/promovering) medan en
 * hacka i en lång stark färg är rent överskott.
 *
 * Ärlig räkning (ingen tjuvkik): platsen ser sin egen hand + träkarlen
 * (spelförarsidan ser hela sin sida via `visibleSeats`) och det som fallit.
 * Ett kort är LASTBÄRANDE (kan växa till ett stick) om antalet OSEDDA högre
 * kort i färgen är ≤ egna sidans kvarvarande högre kort i färgen – våra toppar
 * kan då dra ut/fälla allt som sitter över. Sakningsordning:
 *   1. icke-lastbärande kort, lägst rank först (rent skräp åker först),
 *   2. annars det lastbärande kort med FLEST egna högre kort över sig
 *      (djupast överskott – hackan i en lång stark färg), lägst rank vid lika.
 *
 * Returnerar `null` när vakten inte gäller (motspelare, följer färg, eller
 * bara trumf kvar) – då tar den gamla tumregeln (`lowAvoidRuff`) över.
 */
function guardedDiscard(state: PlayState, seat: Seat, legal: Hand): Card | null {
  if (side(seat) !== side(state.contract.declarer)) return null // bara spelförarsidan
  if (state.currentTrick.length === 0) return null // utspel, ingen sakning
  const led = state.currentTrick[0].card.suit
  if (legal.some((c) => c.suit === led)) return null // följer färg → ingen sakning
  const candidates = state.trump === null ? legal : legal.filter((c) => c.suit !== state.trump)
  if (candidates.length === 0) return null // bara trumf kvar → gamla regeln

  // Sedda kort per färg: spelade + egna sidans händer (ärligt synligt).
  const seen = new Map<Suit, Set<Rank>>()
  const note = (c: Card) => (seen.get(c.suit) ?? seen.set(c.suit, new Set()).get(c.suit)!).add(c.rank)
  for (const c of playedCards(state)) note(c)
  const visible = visibleSeats(state, seat)
  for (const v of visible) for (const c of state.hands[v]) note(c)

  /** Egna sidans kvarvarande högre kort i färgen. */
  const ownHigher = (card: Card) =>
    visible.reduce(
      (n, v) => n + state.hands[v].filter((c) => c.suit === card.suit && rankVal(c.rank) > rankVal(card.rank)).length,
      0,
    )
  /** Osedda högre kort i färgen (kan sitta hos motståndarna). */
  const unseenHigher = (card: Card) => {
    const s = seen.get(card.suit) ?? new Set<Rank>()
    return RANK_LOW_TO_HIGH.slice(rankVal(card.rank) + 1).filter((r) => !s.has(r)).length
  }

  let best: Card | null = null
  let bestKey: [number, number, number] | null = null // [lastbärande, -överskott, rank]
  for (const c of candidates) {
    const own = ownHigher(c)
    const loadBearing = unseenHigher(c) <= own ? 1 : 0
    const key: [number, number, number] = [loadBearing, -own, rankVal(c.rank)]
    if (
      bestKey === null ||
      key[0] < bestKey[0] ||
      (key[0] === bestKey[0] && (key[1] < bestKey[1] || (key[1] === bestKey[1] && key[2] < bestKey[2])))
    ) {
      best = c
      bestKey = key
    }
  }
  return best
}

/**
 * Motspelarens kast-vakt (docs/bot-hjarna.md, Steg B1 utvidgad till FÖRSVARET –
 * felrapport #25). En försvarare som sakar ska inte BLOTTA en honnör i onödan.
 * Ärlig syn: egen hand + träkarlen (`visibleSeats`) – partnern och spelföraren är
 * dolda. En färg är "skyddsvärd" om jag har en honnör (J+) i den som ännu kan
 * SLÅS: något högre kort i färgen är ospelat och ligger inte på min egen hand
 * (det sitter alltså hos spelföraren/träkarlen och kan fälla honnören). Att saka
 * ur en sådan färg riskerar att blotta honnören (♣Q92 → sakar ♣2 → ♣9 tvingas →
 * bar dam faller under AK). Väljer i stället lägsta kortet ur en färg UTAN
 * skyddsvärd honnör.
 *
 * Returnerar `null` när vakten inte gäller (spelförarsidan, utspel, följer färg,
 * bara trumf, ingen skyddsvärd färg) ELLER när det naiva lägsta kortet redan är
 * ofarligt (ligger i en färg utan skyddsvärd honnör) – då står den gamla
 * tumregeln (`lowAvoidRuff`) kvar oförändrad, med sin egen förklaring.
 */
function defenderGuardDiscard(state: PlayState, seat: Seat, legal: Hand): Card | null {
  if (side(seat) === side(state.contract.declarer)) return null // bara motspelet
  if (state.currentTrick.length === 0) return null // utspel, ingen sakning
  const led = state.currentTrick[0].card.suit
  if (legal.some((c) => c.suit === led)) return null // följer färg → ingen sakning
  const candidates = state.trump === null ? legal : legal.filter((c) => c.suit !== state.trump)
  if (candidates.length === 0) return null // bara trumf kvar → gamla regeln

  const played = playedCards(state)
  const HONOR = rankVal('J')
  const myHand = state.hands[seat]
  const myHas = (suit: Suit, rank: Rank) => myHand.some((c) => c.suit === suit && c.rank === rank)
  // Har jag en honnör (J+) i färgen som ännu kan slås av ett HÖGRE, ospelat kort
  // som inte ligger på min egen hand?
  const beatableHonorSuit = (suit: Suit) =>
    myHand.some((c) => {
      if (c.suit !== suit || rankVal(c.rank) < HONOR) return false
      return RANK_LOW_TO_HIGH.slice(rankVal(c.rank) + 1).some(
        (r) => !played.some((p) => p.suit === suit && p.rank === r) && !myHas(suit, r),
      )
    })

  // …och ALDRIG honnören själv (felrapport #79: bar ♣K efter att esset fallit var
  // en "säker" färg — och vakten kastade kungen). Vakten skyddar honnörer, den
  // offrar dem inte; finns ingen hacka i en säker färg får den gamla regeln stå.
  const safe = candidates.filter((c) => !beatableHonorSuit(c.suit) && rankVal(c.rank) < HONOR)
  if (safe.length === 0) return null // allt är skyddsvärt → kan inte göra bättre
  const naive = lowAvoidRuff(legal, state.trump)
  if (!beatableHonorSuit(naive.suit)) return null // naiva lägsta rör ingen honnör → låt gamla regeln stå
  return lowest(safe)
}

/**
 * Följeläget för en motspelare som ska följa färg med valfrihet (§8.1): null
 * när ingen markering är aktuell (spelförarsidan, utspel, sakar, inget val,
 * färgen spelad två gånger förut). Delas med spelträningen (speltraning.ts),
 * som behöver samma läge för att bedöma ett kort som inte är botens.
 */
export function foljLageFor(state: PlayState, seat: Seat, legal: Hand = legalCards(state, seat)): FoljLage | null {
  if (side(seat) === side(state.contract.declarer)) return null // bara motspelet
  if (state.currentTrick.length === 0) return null // jag leder, inte följer
  const led = state.currentTrick[0].card.suit
  let candidates = legal.filter((c) => c.suit === led)
  if (candidates.length < 2) return null // sakar, eller inget val
  // §8.1: markering bara de första ~2 gångerna färgen spelas.
  const timesLedBefore = state.completedTricks.filter((t) => t.cards[0]?.card.suit === led).length
  if (timesLedBefore >= 2) return null
  // Vinner min sida redan sticket → lägg UNDER partnerns kort (ta aldrig över).
  const winnerSeat = currentWinner(state.currentTrick, state.trump)
  if (side(winnerSeat) === side(seat)) {
    const winCard = state.currentTrick.find((pc) => pc.seat === winnerSeat)!.card
    if (winCard.suit === led) candidates = candidates.filter((c) => rankVal(c.rank) < rankVal(winCard.rank))
    if (candidates.length < 2) return null
  }
  // Vad handen vill visa och vilket kort som bär det avgörs av EN regel som
  // delas med läsaren (signals.ts `foljBetydelse`/`foljKort`, signal-decode.ts).
  const myInLed = state.hands[seat].filter((c) => c.suit === led)
  return {
    iFargen: myInLed,
    kandidater: candidates,
    spelade: playedCards(state),
    partnerLedde: state.currentTrick[0].seat === PARTNER_SEAT[seat],
    trumfkontrakt: state.trump !== null,
    trumfFargen: state.trump !== null && led === state.trump,
    utspel: state.currentTrick[0].card.rank,
  }
}

/**
 * Försvarsmarkering när jag FÖLJER färg med ett värdelöst kort (markeringar
 * Steg 1, docs/budsystem.md §8.1). Attityd på partnerns utspelsfärg: uppmuntra
 * (lägg HÖGT — rättvänd markering, ägarbeslut 2026-11-23) med Q+ i färgen,
 * en kort färg (dubbel-/singelton att snart trumfa i trumfkontrakt) eller, i
 * sang mot partnerns honnörsutspel, fyra kort eller fler; annars avskräck
 * (lägg lågt).
 * Kortet väljs bland spare (`defensiveSignalCard` → kan aldrig kosta ett stick)
 * och läggs alltid UNDER partnerns vinnande kort (tar aldrig över partnerns
 * stick). Returnerar null när det inte gäller: spelförarsidan, jag leder/sakar,
 * färgen redan spelad 2+ ggr, motståndaren ledde (räkning = Steg 2), eller för
 * få kort att välja bland. Läser bara egen hand (ingen tjuvkik).
 */
/**
 * FÄRGPREFERENS EFTER ATTITYD (§8.1, ägarbeslut 2026-12-04, byggd 2026-12-05).
 * I trumfkontrakt: partnern fortsätter sin färg och jag har redan visat attityd
 * i den (följt partnerns första runda). Mitt andra kort säger vilken färg jag
 * vill ha — samma språk som Lavinthal-saken (§8.2), så lägga och läsa delar
 * gränserna: högt (sjua+) = den högre av de två andra färgerna (inte trumf,
 * inte färgen själv), lågt (femma−) = den lägre eller ingenting. Bara en färg
 * med dam eller bättre begärs. I sang ges ingen: där finns tre andra färger och
 * kortet vore tvetydigt. Kortet väljs bland spare (kan aldrig kosta ett stick);
 * finns inget val faller beslutet tillbaka på den vanliga följemarkeringen.
 */
function fargpreferensEfterAttityd(state: PlayState, seat: Seat, lage: FoljLage): CardChoice | null {
  if (state.trump === null || lage.trumfFargen || !lage.partnerLedde) return null
  const led = state.currentTrick[0].card.suit
  const rundor = state.completedTricks.filter((t) => t.cards[0]?.card.suit === led)
  if (rundor.length !== 1) return null
  const forsta = rundor[0]
  if (forsta.cards[0].seat !== PARTNER_SEAT[seat]) return null
  if (!forsta.cards.some((pc) => pc.seat === seat && pc.card.suit === led)) return null
  const spare = spareCards(lage.kandidater, lage.spelade).filter((c) => rankVal(c.rank) < rankVal('10'))
  if (spare.length < 2) return null
  const andra = SUIT_RANK_LOW_TO_HIGH.filter((s) => s !== state.trump && s !== led)
  const hand = state.hands[seat]
  const styrka = (s: Suit) => hand.filter((c) => c.suit === s).reduce((n, c) => n + (HCP_OF[c.rank] ?? 0), 0)
  const harDam = (s: Suit) => hand.some((c) => c.suit === s && rankVal(c.rank) >= rankVal('Q'))
  const onskad = [...andra.filter(harDam)].sort((a, b) => styrka(b) - styrka(a))[0] ?? null
  const hog = highest(spare)
  const lag = lowest(spare)
  if (onskad !== null) {
    const villHogt = andra[1] === onskad
    if (villHogt && rankVal(hog.rank) >= rankVal('7')) {
      return {
        card: hog,
        reason: tx({ sv: `Markering (§8.1): färgpreferens – partnern fortsätter sin färg, och mitt höga kort ber om ${SUIT_NAME[onskad]}, den högre av de två andra färgerna.`, en: `Signal (§8.1): suit preference – partner is continuing the suit, and my high card asks for ${SUIT_NAME_EN[onskad]}, the higher of the two other suits.` }),
        markering: { paragraf: '8.1', slag: 'fargpreferens', berOm: true },
      }
    }
    if (!villHogt && rankVal(lag.rank) <= rankVal('5')) {
      return {
        card: lag,
        reason: tx({ sv: `Markering (§8.1): färgpreferens – partnern fortsätter sin färg, och mitt låga kort ber om ${SUIT_NAME[onskad]}, den lägre av de två andra färgerna.`, en: `Signal (§8.1): suit preference – partner is continuing the suit, and my low card asks for ${SUIT_NAME_EN[onskad]}, the lower of the two other suits.` }),
        markering: { paragraf: '8.1', slag: 'fargpreferens', berOm: true },
      }
    }
  }
  return {
    card: lag,
    reason: tx({ sv: 'Markering (§8.1): färgpreferens – jag har ingen färg att be om, så jag lägger mitt lägsta kort (det lovar ingenting).', en: 'Signal (§8.1): suit preference – I have no suit to ask for, so I play my lowest card (it promises nothing).' }),
    markering: { paragraf: '8.1', slag: 'fargpreferens', berOm: false },
  }
}

function defensiveFollowSignal(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  const lage = foljLageFor(state, seat, legal)
  if (!lage) return null
  const fp = fargpreferensEfterAttityd(state, seat, lage)
  if (fp) return fp
  // Null = ingen räkning i TRUMFFÄRGEN (ägarbeslut 2026-11-23): jag följer med
  // mitt lägsta, utan markering.
  const vill = foljBetydelse(lage)
  if (!vill) return null
  const card = foljKort(lage, vill.kind, vill.hogt)
  if (!card) return null
  if (vill.kind === 'attitude') {
    // Skälet i klartext: styrka (D+) går före längd (sang) och kort färg (trumf).
    const reason = vill.hogt
      ? vill.hasQ
        ? tx({ sv: 'Markering (§8.1): jag lägger högt = jag uppmuntrar partnerns färg (jag har något där).', en: "Signal (§8.1): I play high = I encourage partner's suit (I have something there)." })
        : vill.langd
          ? tx({ sv: 'Markering (§8.1): jag lägger högt = jag uppmuntrar partnerns färg (jag har längd i den).', en: "Signal (§8.1): I play high = I encourage partner's suit (I have length in it)." })
          : tx({ sv: 'Markering (§8.1): jag lägger högt = jag uppmuntrar partnerns färg (jag har kort färg — chans till stöld).', en: "Signal (§8.1): I play high = I encourage partner's suit (I am short — a chance for a ruff)." })
      : tx({ sv: 'Markering (§8.1): jag lägger lågt = jag avskräcker partnerns färg.', en: "Signal (§8.1): I play low = I discourage partner's suit." })
    return { card, reason, markering: { paragraf: '8.1', slag: 'attityd', berOm: false } }
  }
  // Motståndaren ledde → RÄKNING (§8.1, rättvänt): jämnt antal = högt (högt-lågt),
  // udda antal = lågt (lågt-högt). Läser bara antalet egna kort i färgen.
  const reason = vill.hogt
    ? tx({ sv: 'Markering (§8.1): räkning – högt kort visar JÄMNT antal i färgen för partnern.', en: 'Signal (§8.1): count – a high card shows partner an EVEN number of cards in the suit.' })
    : tx({ sv: 'Markering (§8.1): räkning – lågt kort visar UDDA antal i färgen för partnern.', en: 'Signal (§8.1): count – a low card shows partner an ODD number of cards in the suit.' })
  return { card, reason, markering: { paragraf: '8.1', slag: 'rakning', berOm: false } }
}

const HCP_OF: Partial<Record<Rank, number>> = { A: 4, K: 3, Q: 2, J: 1 }
const SUIT_RANK_LOW_TO_HIGH: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const SUIT_NAME: Record<Suit, string> = { clubs: 'klöver', diamonds: 'ruter', hearts: 'hjärter', spades: 'spader' }
/** Samma färgnamn på engelska (gemener i löptext, språkplanen etapp 4). */
const SUIT_NAME_EN: Record<Suit, string> = { clubs: 'clubs', diamonds: 'diamonds', hearts: 'hearts', spades: 'spades' }

/**
 * Lavinthal-sak (markeringar Steg 3, docs/budsystem.md §8.2): FÖRSTA gången en
 * motspelare SAKAR (inte kan följa färg) visar kortets storlek färgpreferens –
 * högt kort ber om den rankHÖGRE av de övriga färgerna, lågt om den lägre.
 * Komponeras med honnörsvakten: `defenderGuardDiscard` väljer en SÄKER sakfärg,
 * Lavinthal väljer kortet inom den. Returnerar null när det inte gäller:
 * spelförarsidan, utspel, följer färg, bara trumf, inte första saket, eller
 * ingen frihet i den säkra färgen. Läser bara egen hand (ingen tjuvkik).
 */
/**
 * Motspelaren på lead lyder partnerns Lavinthal-sak (felrapport #96): leder den
 * önskade färgen — esset först om det finns, annars `leadFromSuit` (topp av
 * sekvens / lågt). Null när ingen begäran finns eller färgen är slut.
 */
function defenderFollowsPartnerLavinthal(state: PlayState, seat: Seat, legal: Hand, hogt: boolean): CardChoice | null {
  if (side(seat) === side(state.contract.declarer)) return null
  // En HÖG sak är en riktig begäran (lovar dam eller högre) och går före allt;
  // en LÅG sak betyder "den lägre färgen, eller ingenting att be om" och lyds
  // först när utspelsfärgen inte har något att ge (mätningen 2026-11-23, frö
  // 20260779/20260752: annars överges den egna långa färgen för ett tips).
  // Partnerns första sak går före; annars färgpreferensen efter attityden (§8.1).
  const lavinthal = partnerLavinthalSak(state, seat)
  const sak = lavinthal ?? partnerFargpreferens(state, seat)
  if (!sak || sak.hogt !== hogt) return null
  const wanted = sak.suit
  const inSuit = legal.filter((c) => c.suit === wanted)
  if (inSuit.length === 0) return null
  const ace = inSuit.find((c) => c.rank === 'A')
  let card = ace ?? leadFromSuit(inSuit)
  // Lyd partnern, men skänk inte bort en honnör: ligger ett HÖGRE kort i färgen
  // synligt på bordet tas honnören direkt (♥K ur K-4 in i träkarlens ♥E-5). Då
  // spelas färgen med det lägsta kortet i stället (inventeringen 2026-11-22).
  if (!ace && rankVal(card.rank) >= rankVal('J')) {
    const bordet = state.hands[dummyOf(state.contract)]
    const slas = bordet.some((c) => c.suit === wanted && rankVal(c.rank) > rankVal(card.rank))
    const lagsta = lowest(inSuit)
    if (slas && lagsta.rank !== card.rank) card = lagsta
  }
  return {
    card,
    reason: lavinthal
      ? tx({ sv: `Partnerns markering (§8.2, Lavinthal-sak) bad om ${SUIT_NAME[wanted]} – jag spelar den färgen${ace ? ', esset först' : ''}.`, en: `Partner's signal (§8.2, Lavinthal discard) asked for ${SUIT_NAME_EN[wanted]} – I play that suit${ace ? ', ace first' : ''}.` })
      : tx({ sv: `Partnerns färgpreferens (§8.1) bad om ${SUIT_NAME[wanted]} – jag byter till den färgen${ace ? ', esset först' : ''}.`, en: `Partner's suit preference (§8.1) asked for ${SUIT_NAME_EN[wanted]} – I switch to that suit${ace ? ', ace first' : ''}.` }),
  }
}

function defenderFirstDiscardSignal(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  if (side(seat) === side(state.contract.declarer)) return null // bara motspelet
  if (state.currentTrick.length === 0) return null // utspel, inte sak
  const led = state.currentTrick[0].card.suit
  if (legal.some((c) => c.suit === led)) return null // följer färg → inte sak
  const candidates = state.trump === null ? legal : legal.filter((c) => c.suit !== state.trump)
  if (candidates.length === 0) return null // bara trumf → gamla regeln
  // Bara FÖRSTA saket i given (§8.2): har jag redan sakat off-färg någon gång?
  const sakatFore = state.completedTricks.some((t) => {
    const ledS = t.cards[0]?.card.suit
    return t.cards.some((pc) => pc.seat === seat && pc.card.suit !== ledS)
  })
  if (sakatFore) return null
  // Säker sakfärg: honnörsvakten ger ett säkert kort → använd dess färg (annars
  // den naiva lågt-utan-ruff-färgen).
  const guardCard = defenderGuardDiscard(state, seat, legal)
  const safeSuit = (guardCard ?? lowAvoidRuff(legal, state.trump)).suit
  if (safeSuit === state.trump) return null

  // Inventeringen 2026-11-22 (ägarbeslut): lägga och läsa ska säga samma sak.
  //  • En sak pekar på en av TVÅ färger: aldrig sakfärgen, aldrig trumfen och — i
  //    SANG — aldrig utspelsfärgen (där är jag renons och har inget att hämta).
  //    I trumfkontrakt räknas utspelsfärgen med: att be om den är att be om en stöld.
  //  • En färg begärs bara med dam eller högre i den.
  //  • "Högt" är sjua eller högre, "lågt" femma eller lägre — samma gränser som
  //    läsaren använder. Går begäran inte att lägga ärligt i den säkra färgen
  //    prövas en annan honnörslös färg; annars läggs ett kort som inte ljuger.
  const hand = state.hands[seat]
  const iFarg = (s: Suit) => hand.filter((c) => c.suit === s)
  const pekbara = SUIT_RANK_LOW_TO_HIGH.filter((s) => s !== state.trump && (state.trump !== null || s !== led))
  const styrka = (s: Suit) => iFarg(s).reduce((n, c) => n + (HCP_OF[c.rank] ?? 0), 0)
  const harDam = (s: Suit) => iFarg(s).some((c) => rankVal(c.rank) >= rankVal('Q'))
  const harHonnor = (s: Suit) => iFarg(s).some((c) => rankVal(c.rank) >= rankVal('J'))
  const onskad = [...pekbara.filter(harDam)].sort((a, b) => styrka(b) - styrka(a))[0] ?? null
  const HOGT = rankVal('7')
  const LAGT = rankVal('5')
  // Bara HACKOR bär en sak: honnörer och tian offras aldrig, inte heller ur en
  // dubbelton (där gardregeln annars lämnar korten orörda — ♠K ur K-4).
  const fria = (s: Suit) =>
    friaHackor(iFarg(s)).filter(
      (c) => rankVal(c.rank) < rankVal('10') && candidates.some((k) => k.suit === c.suit && k.rank === c.rank),
    )

  if (onskad) {
    const sakfarger = [safeSuit, ...pekbara.filter((s) => s !== safeSuit && iFarg(s).length > 0 && !harHonnor(s))]
    for (const sak of sakfarger) {
      if (sak === onskad) continue
      const andra = pekbara.filter((s) => s !== sak)
      if (andra.length !== 2 || !andra.includes(onskad)) continue
      const villHogt = andra[1] === onskad
      const kort = fria(sak)
      if (kort.length === 0) continue
      const val = villHogt ? highest(kort) : lowest(kort)
      const lasbart = villHogt ? rankVal(val.rank) >= HOGT : rankVal(val.rank) <= LAGT
      if (!lasbart) continue
      return {
        card: val,
        reason: villHogt
          ? tx({ sv: `Markering (§8.2): Lavinthal-sak – högt kort ber om ${SUIT_NAME[onskad]}, den högre av de två andra färgerna.`, en: `Signal (§8.2): Lavinthal discard – a high card asks for ${SUIT_NAME_EN[onskad]}, the higher of the two other suits.` })
          : tx({ sv: `Markering (§8.2): Lavinthal-sak – lågt kort ber om ${SUIT_NAME[onskad]}, den lägre av de två andra färgerna.`, en: `Signal (§8.2): Lavinthal discard – a low card asks for ${SUIT_NAME_EN[onskad]}, the lower of the two other suits.` }),
        markering: { paragraf: '8.2', slag: 'lavinthal', berOm: true },
      }
    }
  }
  // Inget att be om, eller så går begäran inte att lägga ärligt: ett lågt kort
  // lovar ingenting (läsaren antar ingen dam av det). Finns bara höga kort att
  // avvara läggs sexan om den finns — den säger ingenting åt något håll.
  const kort = fria(safeSuit)
  if (kort.length === 0) return null
  // Är det lägsta kortet redan lågt gör den vanliga sakregeln rätt sak (och
  // har en bättre förklaring: honnörsvakten, "ruffar aldrig partnern") — då
  // lägger vi oss inte i.
  if (rankVal(lowest(kort).rank) <= LAGT) return null
  const neutralt = kort.find((c) => c.rank === '6') ?? null
  if (!neutralt) return null
  return {
    card: neutralt,
    reason: tx({ sv: 'Sak (§8.2): jag har ingen färg att be om – ett lågt kort lovar ingenting.', en: 'Discard (§8.2): I have no suit to ask for – a low card promises nothing.' }),
    markering: { paragraf: '8.2', slag: 'sak', berOm: false },
  }
}

/** Handens färger grupperade, längsta först (stabil ordning → längst, sedan handordning). */
function suitGroups(cards: Hand): Card[][] {
  const bySuit = new Map<Suit, Card[]>()
  for (const c of cards) (bySuit.get(c.suit) ?? bySuit.set(c.suit, []).get(c.suit)!).push(c)
  return [...bySuit.values()].sort((a, b) => b.length - a.length)
}

/**
 * Sant om ett utspel ur färgen skulle UNDERLEDA ett ess: vi håller esset men
 * `leadFromSuit` väljer ett spotkort under det (ingen topp-sekvens ledd av esset).
 */
function underleadsAce(suitCards: Card[]): boolean {
  if (!suitCards.some((c) => c.rank === 'A')) return false
  return leadFromSuit(suitCards).rank !== 'A'
}

/** Honnörsstyrka i en färg (kn=1, D=2, K=3, E=4) – för "längst OCH starkast". */
function honorScore(suitCards: Card[]): number {
  return suitCards.reduce((s, c) => s + Math.max(0, rankVal(c.rank) - rankVal('10')), 0)
}

const isMajorSuit = (suitCards: Card[]): boolean =>
  suitCards[0]?.suit === 'spades' || suitCards[0]?.suit === 'hearts'

/**
 * Hål E: färgval mot SANG – "längst OCH starkast". Längd är primärt (sang är ett
 * lopp att etablera en lång färg); vid lika längd väljs störst honnörsstyrka, och
 * vid lika styrka föredras en HÖGfärg (motståndarna stannar oftare för att kolla
 * högfärgerna → en objuden minor är mer sällan ledd). docs/utspel-teori.md §2/§3a.
 */
function bestByLenStrengthMajor(groups: Card[][]): Card[] {
  const maxLen = Math.max(...groups.map((g) => g.length))
  const longest = groups.filter((g) => g.length === maxLen)
  return [...longest].sort((a, b) => {
    const byHonor = honorScore(b) - honorScore(a)
    if (byHonor !== 0) return byHonor
    return (isMajorSuit(b) ? 1 : 0) - (isMajorSuit(a) ? 1 : 0)
  })[0]
}

function bestNtSuit(cards: Hand): Card[] {
  return bestByLenStrengthMajor(suitGroups(cards))
}

/**
 * Kortvalet för ett utspel (en sanning – delas av trick 1 och mitt-i-given, hål F).
 * SANG: längst OCH starkast (hål E, `bestNtSuit`), ess-underspel tillåtet. TRUMF:
 * underled ALDRIG ett ess (extra dyrt mot slam) – välj längsta färgen som inte
 * kräver ett ess-underspel; finns ingen (varje färg har ett oskyddat ess) cash:a
 * esset i längsta färgen i stället.
 */
function chooseLeadCard(cards: Hand, trump: Suit | null): Card {
  if (trump === null) return leadFromSuit(bestNtSuit(cards))
  const groups = suitGroups(cards)
  const safe = groups.filter((g) => !underleadsAce(g))
  if (safe.length > 0) return leadFromSuit(safe[0])
  return groups[0].find((c) => c.rank === 'A')! // alla färger underleder → cash:a esset
}

function openingLeadChoice(cards: Hand, trump: Suit | null): CardChoice {
  const honorReason = tx({ sv: 'Utspel (§8.3): jag spelar ut min längsta färg och toppar honnörssekvensen.', en: 'Lead (§8.3): I lead my longest suit, top of the honor sequence.' })
  const spotReason = tx({ sv: 'Utspel (§8.3): jag spelar ut min längsta färg med 3:e/5:e bästa kort så partnern ser längden.', en: 'Lead (§8.3): I lead my longest suit with 3rd/5th best so partner can read the length.' })

  const card = chooseLeadCard(cards, trump)
  const suit = cards.filter((c) => c.suit === card.suit)
  // Tvingad ess-cash (trumf + kortet är ett ess i en färg som skulle underlett).
  if (trump !== null && card.rank === 'A' && underleadsAce(suit)) {
    return {
      card,
      reason: tx({
        sv:
          'Utspel mot trumfkontrakt: jag underleder aldrig ett ess (mot slam blir ' +
          'spelförarens kung gratis) – jag cashar esset i stället.',
        en:
          'Lead against a suit contract: I never underlead an ace (against a slam, ' +
          "declarer's king scores for free) – I cash the ace instead.",
      }),
    }
  }
  const isHonor = honorLead(suit) !== null
  const reason =
    trump !== null && !isHonor
      ? spotReason + tx({ sv: ' Mot ett trumfkontrakt underleder jag aldrig ett ess.', en: ' Against a suit contract I never underlead an ace.' })
      : isHonor
        ? honorReason
        : spotReason
  return { card, reason }
}

// --- Hål A+G: budgivningen styr utspelet (docs/utspel-teori.md §1/§2/§4) ---------

const CONTRACT_BID_RE = /^([1-7])(C|D|H|S|NT)$/
const STRAIN_TO_SUIT: Record<string, Suit | undefined> = {
  C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades', NT: undefined,
}

/**
 * Sant om öppningsutspelet var BUDSTYRT (hål A–G): utspelaren hade visade färger
 * (partnerns/motståndarnas) att gå på, så "längsta färgen"-doktrinen styrde inte
 * utspelet. Utspelsavkodningen (MC-urfallet fix 3) ska då stå över — avgörs här
 * eftersom auktionen finns här, inte i avkodningen.
 */
export function budstyrtOpeningLead(state: PlayState, calls: ResolvedCall[]): boolean {
  const leadSeat = state.completedTricks[0]?.cards[0]?.seat
  if (!leadSeat || calls.length === 0) return false
  const info = analyzeAuctionForLead(calls, leadSeat)
  return info.partnerSuits.length > 0 || info.oppSuits.length > 0
}

/** Vad auktionen säger om VILKA färger som är partnerns resp. motståndarnas. */
interface AuctionLeadInfo {
  partnerSuits: Suit[] // färger partnern bjudit (led gärna)
  oppSuits: Suit[] // färger någon motståndare bjudit (undvik)
}

/**
 * Plockar ut partnerns och motståndarnas bjudna färger ur auktionen, sett från
 * `seat`. Naturligt/konstgjort skiljs inte (första passet) – för de vanliga 2/1-
 * auktionerna räcker det, och att undvika en konstgjord färg (t.ex. Stayman-klöver)
 * skadar sällan.
 */
function analyzeAuctionForLead(calls: ResolvedCall[], seat: Seat): AuctionLeadInfo {
  const partner = PARTNER_SEAT[seat]
  const partnerSuits: Suit[] = []
  const oppSuits: Suit[] = []
  // Felrapport #180 (ägarbeslut 2026-12-22): ett KONSTGJORT svar på egen sang
  // (Stayman/Puppet, överföring, Texas och nej-svaret 2♦/3♦) visar inte färgen
  // som bjuds. Östs 3♣ Stayman strök annars klövern ur Nords utspelsval.
  const konstgjorda = new Set<ResolvedCall>()
  for (const sida of ['N', 'E'] as Seat[]) for (const k of konstgjordaSangsvar(calls, sida)) konstgjorda.add(k)
  for (const c of calls) {
    if (konstgjorda.has(c)) continue
    // Speldiagnosen fynd 6 (frö 20260807): ett CUE-BUD visar en kontroll (ess/
    // renons), ingen egen längd — och varje försvarare hör det i förklaringen.
    // Räkna det inte som bjuden färg: korsruff-regeln triggade annars på en
    // vanlig Jacoby-höjning med sidofärg + kontrollbud. (Regelnamnen för alla
    // kontrollbud börjar på "cue".)
    if (c.rule !== undefined && c.rule.startsWith('cue')) continue
    const m = CONTRACT_BID_RE.exec(c.bid)
    if (!m) continue
    const suit = STRAIN_TO_SUIT[m[2]]
    if (!suit) continue
    if (c.seat === partner) {
      if (!partnerSuits.includes(suit)) partnerSuits.push(suit)
    } else if (c.seat !== seat) {
      if (!oppSuits.includes(suit)) oppSuits.push(suit)
    }
  }
  return { partnerSuits, oppSuits }
}

/**
 * Osäker (tenass-)färg att bryta mot ett TRUMFKONTRAKT: en honnör (D+) i toppen
 * utan en ledbar sekvens → att leda lågt leder BORT från honnörsgaffeln (KJxxx,
 * AQxxx, Kxxx…). Grundprincipen bakom ess-regeln, generaliserad (hål G).
 */
function unsafeToLead(suitCards: Card[]): boolean {
  if (honorLead(suitCards) !== null) return false // sekvens → säker att leda
  return rankVal(highest(suitCards).rank) >= rankVal('Q')
}

/** Trumfutspel-kort: 3 små → mitten, annars (2/4) → lägsta (så partnern läser TRUMF). */
function trumpLeadCard(trumps: Card[]): Card {
  const desc = [...trumps].sort((a, b) => rankVal(b.rank) - rankVal(a.rank))
  return desc.length === 3 ? desc[1] : lowest(trumps)
}

/** Bland säkra färger: föredra en sekvens, sedan längd, sedan högfärg. */
function pickSafeSuit(groups: Card[][]): Card[] {
  return [...groups].sort((a, b) => {
    const seq = (honorLead(b) ? 1 : 0) - (honorLead(a) ? 1 : 0)
    if (seq !== 0) return seq
    if (a.length !== b.length) return b.length - a.length
    return (isMajorSuit(b) ? 1 : 0) - (isMajorSuit(a) ? 1 : 0)
  })[0]
}

/**
 * Budstyrt utspel (trick 1). Prioritet (docs/utspel-teori.md §1):
 *  1. Partnerns bjudna färg (om vi håller den) – "kan vara fel, aldrig fel".
 *  2. Mot NT: längst & starkast, men undvik motståndarnas bjudna färg om alternativ.
 *  3. Mot trumf: PASSIVT – undvik ess-underspel, tenasser (hål G) och deras färger;
 *     släpp kraven i tur och ordning om ingen färg klarar alla, cash:a ess sist.
 */
/**
 * Utspel mot SLAM I SANG (felrapport #180, ägarbeslut 2026-12-22; källor: Karen
 * Walker, Funbridge, Advancing in Bridge): PASSIVT. Spelföraren har stickna —
 * ett utspel från en honnör ger bort det tolfte. Ordning: en ledbar sekvens
 * (toppen av den), annars den längsta färgen UTAN honnör (kn+), annars färgen
 * med lägst topphonnör. Partnerns bjudna färg går före (anroparen).
 */
function passivtSlamutspel(cards: Hand): CardChoice {
  const groups = suitGroups(cards)
  const topp = (g: Card[]) => rankVal(highest(g).rank)
  const sekvens = groups.filter((g) => honorLead(g) !== null)
  const utan = groups.filter((g) => topp(g) < rankVal('J'))
  const val =
    sekvens.length > 0
      ? [...sekvens].sort((a, b) => b.length - a.length)[0]
      : utan.length > 0
        ? [...utan].sort((a, b) => b.length - a.length || topp(b) - topp(a))[0]
        : [...groups].sort((a, b) => topp(a) - topp(b) || b.length - a.length)[0]
  return {
    card: leadFromSuit(val),
    reason: tx({
      sv: 'Utspel mot slam i sang: jag leder passivt – en färg där jag inte ger bort något – och spelar aldrig ut från en honnör om jag har en färg utan (§8.3).',
      en: 'Lead against a notrump slam: I lead passively – a suit where I give nothing away – and never lead from an honor if I have a suit without one (§8.3).',
    }),
  }
}

function openingLeadWithAuction(cards: Hand, trump: Suit | null, info: AuctionLeadInfo): CardChoice {
  const groups = suitGroups(cards)
  const isOpp = (g: Card[]) => info.oppSuits.includes(g[0].suit)

  // 1. Partnerns färg.
  const held = info.partnerSuits.map((s) => cards.filter((c) => c.suit === s)).filter((g) => g.length > 0)
  if (held.length > 0) {
    const suit = [...held].sort((a, b) => b.length - a.length)[0]
    // Felrapport #175 (ägarbeslut 2026-12-22): "underled aldrig ett ess mot ett
    // trumfkontrakt" (§8.3) gäller också i partnerns färg — Öst ledde ♠6 från
    // ♠A965 och spelförarens ♠Q blev ett stick. Har jag esset leder jag esset.
    const ess = trump !== null ? suit.find((c) => c.rank === 'A') : undefined
    if (ess !== undefined) {
      return {
        card: ess,
        reason: tx({
          sv: 'Utspel: jag leder partnerns bjudna färg, och eftersom jag har esset leder jag esset – jag spelar aldrig lågt under ett ess mot ett trumfkontrakt (§8.3).',
          en: "Lead: I lead partner's bid suit, and since I hold the ace I lead the ace – I never underlead an ace against a trump contract (§8.3).",
        }),
      }
    }
    return {
      card: leadFromSuit(suit),
      reason: tx({ sv: 'Utspel: jag leder partnerns bjudna färg (budgivningen) – den kan vara fel men är sällan fel.', en: "Lead: I lead partner's bid suit (from the auction) – it can be wrong, but rarely is." }),
    }
  }

  if (trump === null) {
    const nonOpp = groups.filter((g) => !isOpp(g))
    const best = bestByLenStrengthMajor(groups)
    const bestNonOpp = nonOpp.length > 0 ? bestByLenStrengthMajor(nonOpp) : best
    // Att undvika motståndarnas bjudna färg är en TUMREGEL, inte en lag: en egen
    // stark LÅNG färg (6+, eller 5+ med en ledbar honnörssekvens) är själva
    // stickkällan mot sang och leds även om spelföraren bjudit den (felrapport
    // #46: KQ96532 mot 1♦-öppnarens sang). Undvik-regeln gäller bara när den
    // objudna färgen inte är klart sämre – annars slår längden/styrkan igenom.
    const strongLong = best.length >= 6 || (best.length >= 5 && honorLead(best) !== null)
    const överstyr = isOpp(best) && strongLong && best.length > bestNonOpp.length
    const chosen = isOpp(best) && !överstyr ? bestNonOpp : best
    const avoided = chosen !== best
    return {
      card: leadFromSuit(chosen),
      reason: överstyr
        ? tx({ sv: 'Utspel mot NT: min långa, starka färg – den är min stickkälla, så jag leder den även om motståndarna bjudit den.', en: 'Lead against NT: my long, strong suit – it is my source of tricks, so I lead it even though the opponents bid it.' })
        : avoided
          ? tx({ sv: 'Utspel mot NT: min längsta/starkaste färg som motståndarna INTE bjudit.', en: 'Lead against NT: my longest/strongest suit that the opponents did NOT bid.' })
          : tx({ sv: 'Utspel mot NT: min längsta och starkaste färg.', en: 'Lead against NT: my longest and strongest suit.' }),
    }
  }

  // Trumfkontrakt: passivt färgval + trumf-/singelutspel (hål C+D). Trumffärgen
  // hanteras separat (egna kortregler) och utesluts ur sidofärgsvalet.
  const trumps = cards.filter((c) => c.suit === trump)
  const sideGroups = groups.filter((g) => g[0].suit !== trump)
  const canRuff = trumps.length >= 2 && trumps.length <= 3 && honorLead(trumps) === null
  const safeTrump = trumps.length >= 2 && rankVal(highest(trumps).rank) < rankVal('Q')
  const passiveReason = tx({
    sv:
      'Utspel mot trumfkontrakt (budstyrt): jag leder passivt och undviker att leda bort ' +
      'från en honnörsgaffel eller in i motståndarnas färg.',
    en:
      'Lead against a suit contract (guided by the auction): I lead passively and avoid leading away ' +
      "from a tenace or into the opponents' suit.",
  })

  // Hål D: singelutspel för ruff – korta trumf (kan ruffa, ingen trumfkontroll) +
  // en singel i en sidofärg.
  if (canRuff) {
    const stiff = sideGroups.filter((g) => g.length === 1 && !isOpp(g))
    if (stiff.length > 0) {
      return {
        card: stiff[0][0],
        reason: tx({ sv: 'Utspel: jag leder min singel och siktar på en ruff (jag har korta trumf att ruffa med).', en: 'Lead: I lead my singleton, aiming for a ruff (I have short trumps to ruff with).' }),
      }
    }
  }
  // Hål C: trumfutspel när motståndarna bjudit 3+ färger (korsruff-läge) → klipp ruffar.
  if (safeTrump && info.oppSuits.length >= 3) {
    return {
      card: trumpLeadCard(trumps),
      reason: tx({ sv: 'Utspel: trumf – motståndarna bjöd flera färger (korsruff-läge), jag drar trumf för att klippa deras ruffar.', en: 'Lead: a trump – the opponents bid several suits (a crossruff position), so I lead trumps to cut down their ruffs.' }),
    }
  }

  const safe = sideGroups.filter((g) => !underleadsAce(g) && !unsafeToLead(g) && !isOpp(g))
  if (safe.length > 0) return { card: leadFromSuit(pickSafeSuit(safe)), reason: passiveReason }
  const safeAny = sideGroups.filter((g) => !underleadsAce(g) && !unsafeToLead(g))
  if (safeAny.length > 0) return { card: leadFromSuit(pickSafeSuit(safeAny)), reason: passiveReason }
  // Hål C: hellre ett säkert trumfutspel än att bryta en tenass.
  if (safeTrump) {
    return {
      card: trumpLeadCard(trumps),
      reason: tx({ sv: 'Utspel: ett säkert trumfutspel – jag ger inget genom att bryta en honnörsgaffel.', en: 'Lead: a safe trump lead – I give nothing away, instead of breaking a tenace.' }),
    }
  }
  const notUnderlead = sideGroups.filter((g) => !underleadsAce(g))
  if (notUnderlead.length > 0) {
    return {
      card: leadFromSuit(pickSafeSuit(notUnderlead)),
      reason: tx({ sv: 'Utspel mot trumfkontrakt: ingen helt säker färg – jag väljer den minst riskabla utan ess-underspel.', en: "Lead against a suit contract: no completely safe suit – I choose the least risky one that doesn't underlead an ace." }),
    }
  }
  const aceSuit = sideGroups.find((g) => g.some((c) => c.rank === 'A'))
  if (aceSuit) {
    return {
      card: aceSuit.find((c) => c.rank === 'A')!,
      reason: tx({ sv: 'Utspel mot trumfkontrakt: varje färg skulle underleda ett ess – jag cashar esset i stället.', en: 'Lead against a suit contract: every suit would underlead an ace – I cash the ace instead.' }),
    }
  }
  return { card: leadFromSuit(sideGroups[0] ?? trumps), reason: passiveReason }
}

/** Sant om `card` slår `against` givet utspelsfärg och trumf (samma regel som motorn). */
function beats(card: Card, against: Card, led: Suit, trump: Suit | null): boolean {
  const cT = trump !== null && card.suit === trump
  const aT = trump !== null && against.suit === trump
  if (cT !== aT) return cT
  if (cT && aT) return rankVal(card.rank) > rankVal(against.rank)
  const cLed = card.suit === led
  const aLed = against.suit === led
  if (cLed !== aLed) return cLed
  if (cLed && aLed) return rankVal(card.rank) > rankVal(against.rank)
  return false
}

/** Ett kortval + en förklaring i klartext (för "Varför?"-knappen, docs/bot-hjarna.md). */
export interface CardChoice {
  card: Card
  reason: string
  /** Försvarsmarkeringen kortet bär (§8.1/§8.2), satt där markeringen väljs.
   *  Strukturell signal för läsare som förr läste skälets TEXT (motspels-
   *  träningen) — texten finns på flera språk sedan språkplanen etapp 4.
   *  Saknas = kortet är ingen markering. */
  markering?: Markering
}

/** Vilken markering ett kort är. `paragraf` = bokens § (8.1 följekort, 8.2 sak). */
export interface Markering {
  paragraf: '8.1' | '8.2'
  slag: 'attityd' | 'rakning' | 'fargpreferens' | 'lavinthal' | 'sak'
  /** Kortet ber om en namngiven färg (färgpreferens / Lavinthal med önskad färg). */
  berOm: boolean
}

/** Tumregel-inställningar. `signals:false` stänger av försvarsmarkeringar (bara
 * för stickneutralitets-mätningen: jämför spel MED vs UTAN markeringar). */
export interface ReasonedOpts {
  signals?: boolean
  /** Partnerns LOVADE minimilängd per färg i ursprungshanden, läst ur
   *  budgivningen (hand-modellen). Används för renons GENOM RÄKNING (§8.13). */
  partnerLength?: Partial<Record<Suit, number>>
  /** Färger MOTSTÅNDARNA bjudit (ur budgivningen) — undviks när motspelaren
   *  byter färg efter partnerns avskräckning ("vänd i objuden", §8.5). */
  motstandarfarger?: Suit[]
  /** Färger JAG själv bjudit naturligt och har fem kort eller fler i — esset i
   *  en sådan dras när utspelsfärgen är död, och färgen fortsätts (§8.14). */
  egnaLangfarger?: Suit[]
}

/**
 * §8.13 (felrapport #117): färger där ett utspel ger DUBBELRENONS — träkarlen
 * är renons och har trumf, och spelföraren är också renons (med trumf kvar).
 * Då stjäl spelföraren på ena handen och sakar en förlorare på den andra.
 * Spelförarens renons är antingen VISAD (sakade/stal i färgen) eller RÄKNAD:
 * alla osedda kort i färgen ryms i det partnern lovat i budgivningen (jag har
 * sex hjärter, partnern öppnade 1♥ = 5+, bordet hade en, spelföraren lade en).
 * Ärlig räkning: egen hand + träkarlen + spelade kort + budgivningens löften.
 */
function ruffSluffSuits(state: PlayState, seat: Seat, partnerLength: Partial<Record<Suit, number>> = {}): Set<Suit> {
  const out = new Set<Suit>()
  const trump = state.trump
  const declarer = state.contract.declarer
  if (trump === null || side(seat) === side(declarer)) return out
  const dummyHand = state.hands[dummyOf(state.contract)]
  // Felrapport #162: har bordet ingen trumf kvar stjäl spelföraren i HANDEN och
  // bordet sakar en förlorare — samma gåva. Då krävs bara att spelföraren inte
  // visat renons i trumf (kollen strax nedan).
  const voids = shownVoids(state)
  if (voids[declarer].has(trump)) return out
  const played = playedCards(state)
  const partner = PARTNER_SEAT[seat]
  const partnerPlayed = [...state.completedTricks.flatMap((t) => t.cards), ...state.currentTrick].filter((pc) => pc.seat === partner)
  for (const suit of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
    if (suit === trump || dummyHand.some((c) => c.suit === suit)) continue
    const mine = state.hands[seat].filter((c) => c.suit === suit).length
    if (mine === 0) continue
    const unseen = 13 - played.filter((c) => c.suit === suit).length - mine
    const partnerLeftMin = (partnerLength[suit] ?? 0) - partnerPlayed.filter((pc) => pc.card.suit === suit).length
    if (voids[declarer].has(suit) || unseen <= Math.max(0, partnerLeftMin)) out.add(suit)
  }
  return out
}

/**
 * §8.13 c (felrapport #192, ägarbeslut 2026-12-25): OFARLIG dubbelrenons.
 * Försvararen på utspel spelar hellre en färg till stöld och sak än öppnar
 * spelförarens enda sidofärg, när saken bevisligen inte tar bort någon
 * förlorare:
 *   1. spelförarens hand är FÄRDIGRÄKNAD färg för färg (visade renonser hos
 *      spelföraren eller partnern, budgivningens löften, och resten ur antalet
 *      kort som är kvar) — annars gäller förbudet som vanligt;
 *   2. spelförarens och träkarlens alla kort utanför trumf sitter i EN och
 *      samma färg, lika många i båda händerna (n mot n);
 *   3. ingen försvarare har n kort i den färgen (annars stjäls n:te ronden
 *      efter saken) — och partnern har minst ett (kan inte stjäla färgen);
 *   4. jag håller inte färgens högsta kort (då tar jag det i stället).
 * Då är dubbelrenonsen neutral, medan ett kort i sidofärgen kan lösa den åt
 * spelföraren (♦T från ♦T4 mot ♦AJ82/♦K953). Ärlig räkning: egen hand,
 * träkarlen, spelade kort och budgivningens löften — aldrig en dold hand.
 */
function harmlessRuffSluffLead(state: PlayState, seat: Seat, legal: Hand, partnerLength: Partial<Record<Suit, number>> = {}): CardChoice | null {
  if (state.currentTrick.length !== 0) return null
  const trump = state.trump
  const declarer = state.contract.declarer
  if (trump === null || side(seat) === side(declarer)) return null
  const gava = ruffSluffSuits(state, seat, partnerLength)
  if (gava.size === 0) return null
  const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
  const dummyHand = state.hands[dummyOf(state.contract)]
  const partner = PARTNER_SEAT[seat]
  const voids = shownVoids(state)
  const played = playedCards(state)
  const partnerPlayed = [...state.completedTricks.flatMap((t) => t.cards), ...state.currentTrick].filter((pc) => pc.seat === partner)
  const antal = (hand: Hand, s: Suit) => hand.filter((k) => k.suit === s).length
  // 1. Spelförarens hand, färg för färg (undefined = inte bevisad).
  const osedda = {} as Record<Suit, number>
  const hos: Partial<Record<Suit, number>> = {}
  for (const s of SUITS) {
    osedda[s] = 13 - antal(played, s) - antal(state.hands[seat], s) - antal(dummyHand, s)
    const partnerKvarMin = (partnerLength[s] ?? 0) - partnerPlayed.filter((pc) => pc.card.suit === s).length
    if (voids[declarer].has(s) || osedda[s] <= Math.max(0, partnerKvarMin)) hos[s] = 0
    else if (voids[partner].has(s)) hos[s] = osedda[s]
  }
  const okanda = SUITS.filter((s) => hos[s] === undefined)
  if (okanda.length > 1) return null
  // På utspel har alla lika många kort kvar — antalet är öppen information.
  const kortKvar = state.hands[seat].length
  const kanda = SUITS.reduce((sum, s) => sum + (hos[s] ?? 0), 0)
  if (okanda.length === 1) {
    const rest = kortKvar - kanda
    if (rest < 0 || rest > osedda[okanda[0]]) return null
    hos[okanda[0]] = rest
  } else if (kanda !== kortKvar) return null
  // 2. En enda sidofärg, lika lång hos spelföraren och träkarlen.
  const sidofarger = SUITS.filter((s) => s !== trump && (hos[s] ?? 0) > 0)
  if (sidofarger.length !== 1) return null
  const y = sidofarger[0]
  const n = hos[y] ?? 0
  const bordetsSidokort = dummyHand.filter((k) => k.suit !== trump)
  if (bordetsSidokort.length !== n || bordetsSidokort.some((k) => k.suit !== y)) return null
  // 3. Ingen försvarare vaktar n:te ronden; partnern kan inte stjäla färgen.
  const minaY = state.hands[seat].filter((k) => k.suit === y)
  const partnernsY = osedda[y] - n
  if (minaY.length === 0 || minaY.length >= n || partnernsY >= n || partnernsY < 1) return null
  // 4. Färgens högsta kort på min hand tas i stället (vanliga regler).
  if (minaY.some((k) => isSureWinner(k, state.hands[seat], played))) return null
  const x = legal.filter((k) => gava.has(k.suit))
  if (x.length === 0) return null
  const card = lowest(x)
  return {
    card,
    reason: tx({
      sv:
        `Träkarlen och spelföraren är renons i ${SUIT_GLYPH[card.suit]}, men stöld och sak hjälper dem inte här: jag har räknat spelförarens hand till ${n} ${SUIT_GLYPH[y]} utöver trumfen, mot bordets ${n}, och ingen av oss försvarare har ${n} kort i färgen. ` +
        `Saken tar inte bort någon förlorare — jag spelar hellre ${SUIT_GLYPH[card.suit]} än öppnar ${SUIT_GLYPH[y]} åt spelföraren (ofarlig dubbelrenons, §8.13).`,
      en:
        `Dummy and declarer are both void in ${SUIT_GLYPH[card.suit]}, but a ruff and discard does not help them here: I have counted declarer for ${n} ${SUIT_GLYPH[y]} besides trumps, opposite dummy's ${n}, and neither of us defenders holds ${n} cards in the suit. ` +
        `The discard removes no loser — I would rather lead ${SUIT_GLYPH[card.suit]} than open ${SUIT_GLYPH[y]} for declarer (harmless ruff and discard, §8.13).`,
    }),
  }
}

/**
 * §8.13 b (felrapport #134): färger där ett utspel ger träkarlen en STÖLD PÅ
 * KORTA TRUMFHANDEN — bordet är renons i färgen och kom ner med högst tre
 * trumf (och har trumf kvar). Spelförarens renons behöver inte vara bevisad:
 * har han ett kort kvar i färgen är det en förlorare som stjäls gratis, är han
 * renons blir det stöld och sak. Undantag: partnern har VISAT renons i färgen
 * och sitter efter bordet — då kan hon stjäla över.
 */
function shortHandRuffSuits(state: PlayState, seat: Seat): Set<Suit> {
  const out = new Set<Suit>()
  const trump = state.trump
  const declarer = state.contract.declarer
  if (trump === null || side(seat) === side(declarer)) return out
  const dummySeat = dummyOf(state.contract)
  const dummyHand = state.hands[dummySeat]
  if (!dummyHand.some((c) => c.suit === trump)) return out
  const alla = [...state.completedTricks.flatMap((t) => t.cards), ...state.currentTrick]
  const bordetsTrumfFranBorjan =
    dummyHand.filter((c) => c.suit === trump).length + alla.filter((pc) => pc.seat === dummySeat && pc.card.suit === trump).length
  if (bordetsTrumfFranBorjan > 3) return out
  const voids = shownVoids(state)
  const partner = PARTNER_SEAT[seat]
  const partnerEfterBordet = NEXT_SEAT[dummySeat] === partner
  for (const suit of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
    if (suit === trump || dummyHand.some((c) => c.suit === suit)) continue
    if (!state.hands[seat].some((c) => c.suit === suit)) continue
    if (partnerEfterBordet && voids[partner].has(suit) && !voids[partner].has(trump)) continue
    out.add(suit)
  }
  return out
}

/**
 * Ungefärligt antal stick en färg ger vår sida om vi leder den upprepat (med
 * entré, motståndarna följer, okänd sits → neutral räkning): gå uppifrån – vårt
 * toppkort vinner om det slår motståndarnas bästa kvarvarande, annars offras vårt
 * lägsta för att knäcka deras spärr; när de är slut är resten längdstick. Ärlig
 * (bara rank-multimängderna, ingen tjuvkik). Ex: ♦KQJT9-32 mot ♦A-876 → 6 stick.
 */
function suitTricks(ourDesc: Rank[], oppDesc: Rank[]): number {
  const o = [...ourDesc]
  const p = [...oppDesc]
  let tricks = 0
  while (o.length > 0) {
    if (p.length === 0) {
      tricks += o.length // motståndarna slut → rena längdstick
      break
    }
    if (rankVal(o[0]) > rankVal(p[0])) {
      tricks++ // vårt toppkort vinner
      o.shift()
      p.pop() // de följer med sitt lägsta
    } else {
      o.pop() // offra vårt lägsta …
      p.shift() // … och knäck deras spärr (deras topp vinner sticket)
    }
  }
  return tricks
}

/**
 * PARETS FÄRG I SANG (speldiagnosen fynd B, 2026-10-01; docs/bot-hjarna.md
 * "runda 8"). Spelförarsidan SER båda sina händer, men ledningsvalet såg bara
 * handen som råkade vara inne: reservledningen "längsta färg" ledde ♣4 ur ♣8542
 * mot bordets ♣T6 fast paret hade ♥KQ962 mot ♥54 (frö 20260836, −4), bordet
 * ledde sin egen ♣KQJ-sekvens fast spelföraren satt med åtta ruter (20260852,
 * −3), och plan #32 valde ♠K ur ♠KT3 in i ♠AQ (20260898, −3).
 *
 * Regeln: i SANG, på lead i tumregel-fönstret (9+ kort), värderas varje färg den
 * ledande handen kan leda ur BÅDA händerna — beräknade stick (`suitTricks` mot
 * de osedda korten), längd och utvecklingsvinst (stick utöver de omedelbara
 * säkra vinnarna). Har den bästa färgen minst ett stick att utveckla leds DEN,
 * med standardteknik för kortet: toppen av en sekvens, högt från korta handen
 * (avblockering), annars lågt mot partnerns honnörer. Finns inget att utveckla
 * står de gamla reglerna kvar (cash/sekvens/reserv).
 *
 * Byggd på DD-mätning per alternativ (S6-lärdomen), inte på hypotes: över
 * S-seriens 200 givar kostade spelförarsidans 141 ledningsval i sang 50 stick
 * med de gamla reglerna och 25 med den här (`fyndb.probe.test.ts` +
 * `fyndb-utvardera.probe.test.ts`). I TRUMFkontrakt var samma regel SÄMRE än
 * dagens (89 → 120) — därför bara sang. Ärlig information: egen hand,
 * träkarlen och spelade kort.
 */
function declarerPartnershipSuitLead(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  if (state.trump !== null) return null
  if (side(seat) !== side(state.contract.declarer)) return null
  if (state.currentTrick.length !== 0) return null
  if (state.hands[seat].length <= 8) return null // mätt i tumregel-fönstret; ≤8 kort äger Monte-Carlo
  const dummy = dummyOf(state.contract)
  const partner = seat === dummy ? state.contract.declarer : dummy
  const ours = [...state.hands[seat], ...state.hands[partner]]
  const played = playedCards(state)
  const suitsAll: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
  let best: { suit: Suit; v: number; gain: number } | null = null
  for (const s of suitsAll) {
    if (!legal.some((c) => c.suit === s)) continue
    const inSuit = ours.filter((c) => c.suit === s)
    const seen = new Set<Rank>([...inSuit, ...played.filter((c) => c.suit === s)].map((c) => c.rank))
    const oppDesc = RANK_LOW_TO_HIGH.filter((r) => !seen.has(r)).sort((a, b) => rankVal(b) - rankVal(a))
    const ourDesc = inSuit.map((c) => c.rank).sort((a, b) => rankVal(b) - rankVal(a))
    const tricks = suitTricks(ourDesc, oppDesc)
    const sure = inSuit.filter((c) => isSureWinner(c, ours, played)).length
    const gain = tricks - sure
    const v = tricks + 0.25 * inSuit.length + 0.5 * gain
    if (!best || v > best.v) best = { suit: s, v, gain }
  }
  if (!best || best.gain < 1) return null
  const mine = legal.filter((c) => c.suit === best.suit)
  const his = state.hands[partner].filter((c) => c.suit === best.suit)
  const md = mine.map((c) => c.rank).sort((a, b) => rankVal(b) - rankVal(a))
  const topMine = rankVal(md[0])
  const topHis = his.length > 0 ? Math.max(...his.map((c) => rankVal(c.rank))) : -1
  let card: Card
  let hur: string
  if (md.length >= 2 && rankVal(md[0]) - rankVal(md[1]) === 1 && topMine >= rankVal('10')) {
    card = highest(mine)
    hur = tx({ sv: 'toppen av min sekvens', en: 'top of my sequence' })
  } else if (mine.length < his.length && topMine >= rankVal('10') && topHis > topMine) {
    card = highest(mine)
    hur = tx({ sv: 'högt från den korta handen, så färgen inte blockeras', en: "high from the short hand, so the suit doesn't block" })
  } else if (topHis > topMine) {
    card = lowest(mine)
    hur = tx({ sv: 'lågt mot partnerns honnörer', en: "low toward partner's honors" })
  } else if (mine.length > his.length && his.some((c) => rankVal(c.rank) >= rankVal('10'))) {
    // Jag har färgens topp i den LÅNGA handen och partnern (korta handen) har en
    // honnör: höga kort från korta handen först — lågt mot den, toppen sparas
    // som ingång till längden (frö 20260900: ♠A ur ♠A8742 mot ♠KT cashades
    // först, sedan ♦A och ♣A — ingångarna brann, −3).
    card = lowest(mine)
    hur = tx({ sv: 'lågt mot den korta handens honnör – höga kort från korta handen först', en: "low toward the short hand's honor – high cards from the short hand first" })
  } else {
    const sureMine = mine.filter((c) => isSureWinner(c, ours, played))
    card = sureMine.length > 0 ? highest(sureMine) : lowest(mine)
    hur = sureMine.length > 0 ? tx({ sv: 'min säkra vinnare i färgen', en: 'my sure winner in the suit' }) : tx({ sv: 'lågt för att knäcka deras spärr', en: 'low, to knock out their stopper' })
  }
  // Avblockeringen (felrapport #17) gäller även här: aldrig en honnör in i
  // partnerns högre singel — då leds lågt och singeln vinner sticket ändå.
  const avblockat = unblockLead(state, seat, card)
  if (avblockat !== card) {
    card = avblockat
    hur = tx({ sv: 'lågt, så min honnör inte krossas under partnerns singel', en: "low, so my honor isn't crushed under partner's singleton" })
  }
  return {
    card,
    reason: tx({
      sv:
        'Jag ser båda våra händer och leder parets bästa färg – den som ger flest stick ' +
        `att utveckla tillsammans, inte bara min egen längsta: ${hur}.`,
      en:
        "I see both our hands and lead the partnership's best suit – the one with the most tricks " +
        `to develop together, not just my own longest: ${hur}.`,
    }),
  }
}

/**
 * STÖLD I DEN KORTA TRUMFHANDEN (fynd T, speldiagnosens S9, 2026-10-26; bok
 * §8.12). Spelförarsidan på lead i ett trumfkontrakt, i tumregel-fönstret (9+
 * kort): är partnern (den synliga handen på vår sida) RENONS i en sidofärg, har
 * trumf kvar och inte FLER trumf än jag, har vår sida trumfmajoritet mot de
 * osedda, och har jag en riktig förlorare där (högst en nia som inte är säker
 * vinnare) — då leds förloraren till stöld, före trumfdragningen, cashandet och
 * reservledningen. En stöld i den korta handen är
 * ett extra stick (den långa handens trumf ger sina stick ändå); drar man trumf
 * först försvinner stölden, och cashar man först hinner motståndarna saka.
 * Mätt offline på fynd B-riggens dataset (`fyndt-utvardera.probe.test.ts`, T1d):
 * 6 lägen bättre, 0 sämre på dagens motor (82 → 75 stick), samma på datasetet
 * från 2026-10-01. Ärlig information: egen hand, träkarlen, spelade kort.
 * Facit `play-bot-stold-korta-handen.test.ts`.
 */
function declarerRuffInShortHand(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  const trump = state.trump
  if (trump === null) return null
  if (side(seat) !== side(state.contract.declarer)) return null
  if (state.currentTrick.length !== 0) return null
  if (state.hands[seat].length <= 8) return null // ≤8 kort äger Monte-Carlo
  const dummy = dummyOf(state.contract)
  const partner = seat === dummy ? state.contract.declarer : dummy
  const ours = [...state.hands[seat], ...state.hands[partner]]
  const played = playedCards(state)
  const myTrumps = state.hands[seat].filter((c) => c.suit === trump).length
  const hisTrumps = state.hands[partner].filter((c) => c.suit === trump).length
  if (hisTrumps === 0 || hisTrumps > myTrumps) return null
  // Trumfmajoritet: med fler trumf ute än vi har ihop (svag trumf, t.ex. 853 mot 97
  // när sju är ute) blir stölden en överstöld – då gäller de gamla reglerna.
  // Offline-mätt lika bra som utan villkoret (T1g = T1d) och sunt.
  if (unseenTrumpCount(state, seat) > myTrumps + hisTrumps) return null
  const loser = (c: Card) => c.suit !== trump && rankVal(c.rank) <= rankVal('9') && !isSureWinner(c, ours, played)
  const suitsAll: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
  let best: { suit: Suit; n: number } | null = null
  for (const s of suitsAll) {
    if (s === trump) continue
    if (state.hands[partner].some((c) => c.suit === s)) continue // partnern måste vara renons
    const mine = legal.filter((c) => c.suit === s && loser(c))
    if (mine.length === 0) continue
    const n = state.hands[seat].filter((c) => c.suit === s).length
    if (!best || n > best.n) best = { suit: s, n }
  }
  if (!best) return null
  const card = lowest(legal.filter((c) => c.suit === best!.suit && loser(c)))
  return {
    card,
    reason: tx({
      sv:
        'Jag spelar en förlorare till stöld i den korta trumfhanden: partnern är renons och har trumf kvar ' +
        '(inte fler än jag), så stölden är ett extra stick — det tar jag före trumfdragningen, annars försvinner det (§8.12).',
      en:
        'I lead a loser to ruff in the short trump hand: partner is void and still has trumps ' +
        '(no more than I have), so the ruff is an extra trick — I take it before drawing trumps, or it disappears (§8.12).',
    }),
  }
}

/**
 * STJÄLHANDEN FULLFÖLJER (fynd T, §8.12): partnern på spelförarsidan ledde ett kort
 * i en sidofärg som "vinner" sticket just nu, men jag är renons med trumf och en
 * motståndare spelar EFTER mig. Är partnerns kort inte ett säkert stick (ett
 * högre kort i färgen är osett) stjäl jag — annars tar fjärde hand sticket och
 * stölden, som ledningen var till för, går förlorad. Partnerns SÄKRA vinnare
 * stjäls aldrig (då sakas som förr). Lägsta trumfen: en högre trumf sparas till
 * dragningen. Ärlig räkning: egen hand, partnerns (synliga) hand, spelade kort.
 */
function declarerRuffsPartnersLoser(state: PlayState, seat: Seat, legal: Hand, led: Suit, bestCard: Card): CardChoice | null {
  const trump = state.trump
  if (trump === null || led === trump || bestCard.suit === trump) return null
  if (side(seat) !== side(state.contract.declarer)) return null
  if (legal.some((c) => c.suit === led)) return null // inte renons
  const myTrumps = legal.filter((c) => c.suit === trump)
  if (myTrumps.length === 0) return null
  const SEATS_ALL: Seat[] = ['N', 'E', 'S', 'W']
  const oppAfterMe = SEATS_ALL.some((s) => side(s) !== side(seat) && !state.currentTrick.some((pc) => pc.seat === s))
  if (!oppAfterMe) return null // jag är sist: partnern vinner säkert
  const ours = [...state.hands[seat], ...state.hands[PARTNER_SEAT[seat]]]
  const played = [...playedCards(state), ...state.currentTrick.map((pc) => pc.card)]
  if (isSureWinner(bestCard, ours, played)) return null
  return {
    card: lowest(myTrumps),
    reason: tx({
      sv:
        'Partnern spelade en förlorare mot min renons – jag stjäl (lågt) i stället för att saka: partnerns kort ' +
        'håller bara tills motståndaren bakom mig lägger, och stölden är sticket vi spelade för (§8.12).',
      en:
        "Partner led a loser toward my void – I ruff (low) instead of discarding: partner's card " +
        'only holds until the opponent behind me plays, and the ruff is the trick we played for (§8.12).',
    }),
  }
}

/**
 * Spelförarplan FÖRE cashandet (felrapport #32, docs/bot-hjarna.md
 * "förberedelsen vid 9–13 kort"): är spelförarsidan inne och har en LÅNG färg som
 * behöver etableras – en near-solid längd där motståndarna håller en spärr (t.ex.
 * ♦KQJT9 mot deras ♦A) – knäcks spärren FÖRST, medan sidoessen ännu håller
 * motståndarnas honnörer. Cashar man sidovinnarna först bränns stoppen/entréerna,
 * och när spärren väl knäcks är motståndarnas honnörer goda (boten tog 3 där 7
 * fanns). Felet sker vid 9–13 kort, ovanför Monte-Carlo-fönstret (≤8), så
 * tumregel-lagret måste kunna planera – MC hinner inte laga en förstörd position.
 *
 * Ärlig räkning (ingen tjuvkik): ser bara egen sida (spelförare + träkarl via
 * `visibleSeats`) och spelade kort. Attackerar färg S nu bara när ALLA villkor
 * håller (konservativt – fyrar bara med full kontroll):
 *  1. Kombinerad längd ≥ 4 och den ledande handen har färgen att leda.
 *  2. Etablering ger ≥ 2 stick mer än de omedelbara säkra vinnarna i S (det finns
 *     en spärr att knäcka OCH längd bakom den; redan cashande färger ger 0).
 *  3. Varje ANNAN färg är stoppad av vår sida (säker vinnare där, eller
 *     motståndarna renons) – annars kan de rulla en egen färg när vi släpper dem in.
 *  4. Vi kan inte redan casha hem alla återstående stick (då behövs ingen färg).
 * Returnerar kortet att leda (högsta ur den ledande handen, avblockat) eller null.
 */
function establishLongSuit(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  if (side(seat) !== side(state.contract.declarer)) return null // bara spelförarsidan
  if (state.trump !== null) return null // bara sang: i trumfkontrakt etableras färg
  //                                       genom RUFF, och "säkra vinnare" kan ruffas
  //                                       bort – då är stopp-gaten osund (felrapport #32
  //                                       är ett sang-koncept). Uppmätt: heuristiken
  //                                       tappade stick i 4♠-givar men vann i sang.
  if (state.currentTrick.length !== 0) return null // bara när jag är inne (på lead)
  const played = playedCards(state)
  const visible = visibleSeats(state, seat)
  const ourCards = visible.flatMap((v) => state.hands[v])
  const suitsAll: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
  const oursIn = (s: Suit) => ourCards.filter((c) => c.suit === s)
  const immediate = (s: Suit) => oursIn(s).filter((c) => isSureWinner(c, ourCards, played)).length

  // Guard 4: kan vi redan casha hem alla återstående stick? Då behövs ingen färg.
  if (suitsAll.reduce((n, s) => n + immediate(s), 0) >= state.hands[seat].length) return null

  const oppUnseen = (s: Suit): Rank[] => {
    const ourRanks = new Set(oursIn(s).map((c) => c.rank))
    const playedRanks = new Set(played.filter((c) => c.suit === s).map((c) => c.rank))
    return RANK_LOW_TO_HIGH.filter((r) => !ourRanks.has(r) && !playedRanks.has(r))
  }
  const stopped = (s: Suit) => immediate(s) > 0 || oppUnseen(s).length === 0

  let best: { suit: Suit; gain: number; tricks: number } | null = null
  for (const s of suitsAll) {
    const ours = oursIn(s)
    if (ours.length < 4) continue // för kort för att vara etablerbar längd
    if (!legal.some((c) => c.suit === s)) continue // ledande handen måste ha färgen att leda
    const ourDesc = ours.map((c) => c.rank).sort((a, b) => rankVal(b) - rankVal(a))
    const oppDesc = oppUnseen(s).sort((a, b) => rankVal(b) - rankVal(a))
    const tricks = suitTricks(ourDesc, oppDesc)
    const gain = tricks - immediate(s)
    if (gain < 2) continue // ingen/för liten etableringsvinst
    if (!suitsAll.every((t) => t === s || stopped(t))) continue // ge inte ledningen om annat är öppet
    if (!best || gain > best.gain || (gain === best.gain && tricks > best.tricks)) {
      best = { suit: s, gain, tricks }
    }
  }
  if (!best) return null
  const mine = legal.filter((c) => c.suit === best.suit)
  return {
    card: unblockLead(state, seat, highest(mine)),
    reason: tx({
      sv:
        'Spelförarplan (felrapport #32): jag etablerar min långa färg – knäcker ' +
        'motståndarnas spärr först, medan mina sidoess håller deras honnörer, i ' +
        'stället för att casha topparna och bränna stoppen.',
      en:
        "Declarer plan (bug report #32): I establish my long suit – knocking out the opponents' " +
        'stopper first, while my side aces still hold their honors, instead of ' +
        'cashing the top cards and burning the stoppers.',
    }),
  }
}

/**
 * Spelförarplan när `establishLongSuit`-grinden avstått OCH ingen säker cash
 * finns (felrapport #49): utveckla en SOLID honnörssekvens i stället för att
 * öppningsleda ur längsta färgen rakt in i motståndarnas honnörer. Läget: Väst
 * hade knäckt klöver-A-spärren med ♣K men reservutspelet ("längsta färgen") ledde
 * sedan ♠8 in i Nords ♠AQ i stället för att fortsätta den etablerade sekvensen
 * ♣QJT. Att leda TOPPEN av en 2+ touch-honnörssekvens ur den ledande handen kan
 * aldrig skänka bort ett stick (till skillnad från att öppningsleda lågt in i en
 * ny färg), och färgen har längd bakom sekvensen att etablera. Bara SANG (samma
 * skäl som `establishLongSuit`): i trumf etableras genom ruff. Ärlig räkning –
 * ser bara egen sida (`visibleSeats`) och spelade kort. Returnerar kortet eller null.
 */
function continueEstablishSequence(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  if (side(seat) !== side(state.contract.declarer)) return null // bara spelförarsidan
  if (state.trump !== null) return null // bara sang
  const played = playedCards(state)
  const visible = visibleSeats(state, seat)
  const ourCards = visible.flatMap((v) => state.hands[v])
  const suitsAll: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
  const oursIn = (s: Suit) => ourCards.filter((c) => c.suit === s)
  const immediate = (s: Suit) => oursIn(s).filter((c) => isSureWinner(c, ourCards, played)).length
  const oppUnseen = (s: Suit): Rank[] => {
    const ourRanks = new Set(oursIn(s).map((c) => c.rank))
    const playedRanks = new Set(played.filter((c) => c.suit === s).map((c) => c.rank))
    return RANK_LOW_TO_HIGH.filter((r) => !ourRanks.has(r) && !playedRanks.has(r))
  }
  let best: { suit: Suit; gain: number; len: number } | null = null
  for (const s of suitsAll) {
    const inHand = legal.filter((c) => c.suit === s) // den ledande handen måste hålla färgen
    if (inHand.length < 2) continue
    const ours = oursIn(s)
    if (ours.length < 4) continue // för kort för att etablera längd
    // Den ledande handens egen topp-sekvens: högsta kortet en honnör (≥ J) och
    // minst 2 kort i följd (touch) – så toppen kan ledas utan att slösa/underleda.
    const handRanks = inHand.map((c) => c.rank).sort((a, b) => rankVal(b) - rankVal(a))
    if (rankVal(handRanks[0]) < rankVal('J')) continue
    if (rankVal(handRanks[1]) !== rankVal(handRanks[0]) - 1) continue
    const ourDesc = ours.map((c) => c.rank).sort((a, b) => rankVal(b) - rankVal(a))
    const oppDesc = oppUnseen(s).sort((a, b) => rankVal(b) - rankVal(a))
    const gain = suitTricks(ourDesc, oppDesc) - immediate(s)
    if (gain < 1) continue // ingen etableringsvinst
    if (!best || gain > best.gain || (gain === best.gain && ours.length > best.len)) {
      best = { suit: s, gain, len: ours.length }
    }
  }
  if (!best) return null
  const mine = legal.filter((c) => c.suit === best.suit)
  return {
    card: unblockLead(state, seat, highest(mine)),
    reason: tx({
      sv:
        'Spelförarplan (felrapport #49): jag fortsätter min solida honnörssekvens och ' +
        'utvecklar färgen – leder toppen av sekvensen i stället för att öppningsleda lågt ' +
        'ur längsta färgen rakt in i motståndarnas honnörer.',
      en:
        'Declarer plan (bug report #49): I continue my solid honor sequence and ' +
        'develop the suit – leading the top of the sequence instead of leading low ' +
        "from the longest suit straight into the opponents' honors.",
    }),
  }
}

const ALL_RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A']

/**
 * TREDJE HAND HÖGT (§8.6, felrapport #51 + ägarnoteringen 2026-08-18). Läget: jag
 * är försvarare, partnern LEDDE sticket och "vinner" just nu bara för att den DOLDA
 * spelföraren (fjärde hand) ännu inte spelat. Att sticket ser vunnet ut NU är en
 * svag anledning att krypa – tredje hand ska normalt spela HÖGT och ta/vända, och
 * bara i få lägen kryper man sticket. Två nivåer, båda med tenass-/sekvenssnålhet:
 *  1. MÄSTAREN (ess/topp – inget högre kort ospelat utom på min hand): ta den, i
 *     BÅDE sang och trumf. Det kan aldrig kosta ett stick – kortet ger exakt ett
 *     stick nu eller senare (är spelföraren renons ruffas det ändå), och det låter
 *     mig vända tillbaka (partnerns långa färg i sang; en stöld/ruff i trumf om
 *     partnern är kort). Nords stiff ♥T tog annars sticket gratis under ♥A98753.
 *  2. HONNÖRSTVÅNG utan mästare (t.ex. KD, KJ): pressa fram spelförarens honnör
 *     med min LÄGSTA honnör (`thirdHandHonor` – snålar med sekvensen, behåller en
 *     tenass). Gäller i BÅDE sang och trumf. (En gammal notering påstod −1 i
 *     trumf, men den byggde på en enda giv; A/B-mätning 2026-08-18 över 209
 *     trumfgivar gav netto −2 spelförarstick, dvs. neutralt-till-svagt-BÄTTRE
 *     försvar – ingen anledning att krypa i trumf. Detalj: docs/bevaka.md.)
 * Vakter: bara 3:e hand med den DOLDA spelföraren (ej öppna träkarlen) som 4:e, och
 * bara när partnerns kort faktiskt KAN slås av ett osett högre kort (annars vann
 * partnern redan säkert → slösa ingen honnör). null = kryp (markera/kasta lågt).
 */
function defenderThirdHandHigh(state: PlayState, seat: Seat, legal: Hand, led: Suit, bestCard: Card): CardChoice | null {
  if (side(seat) === side(state.contract.declarer)) return null // bara försvaret
  if (state.currentTrick.length !== 2) return null // bara 3:e hand
  const leaderSeat = state.currentTrick[0].seat
  if (side(leaderSeat) !== side(seat)) return null // partnern måste ha lett sticket
  const dummy = dummyOf(state.contract)
  const yetToPlay = (['N', 'E', 'S', 'W'] as Seat[]).filter(
    (s) => s !== seat && !state.currentTrick.some((pc) => pc.seat === s),
  )
  if (yetToPlay.length !== 1) return null
  const fourth = yetToPlay[0]
  if (side(fourth) === side(seat) || fourth === dummy) return null // fjärde = dold spelförare
  // Kan partnerns ledda kort faktiskt slås av ett OSETT högre kort (dvs. av den
  // dolda spelföraren)? Osett = rank varken hos mig, i träkarlen eller spelad.
  const played = playedCards(state)
  const ledRank = state.currentTrick[0].card.rank
  const mineRanks = new Set(state.hands[seat].filter((c) => c.suit === led).map((c) => c.rank))
  const dummyRanks = new Set(state.hands[dummy].filter((c) => c.suit === led).map((c) => c.rank))
  const playedRanks = new Set(played.filter((c) => c.suit === led).map((c) => c.rank))
  const unseenBeatsLed = ALL_RANKS.some(
    (r) => rankVal(r) > rankVal(ledRank) && !mineRanks.has(r) && !dummyRanks.has(r) && !playedRanks.has(r),
  )
  if (!unseenBeatsLed) return null // partnern vinner redan säkert → kryp/markera

  const allaVinnare = legal.filter((c) => c.suit === led && beats(c, bestCard, led, state.trump))
  // T-serien regel B (2026-09-18): vinner PARTNERNS kort just nu, är ett eget
  // kort bara värt att lägga om något OSETT kort ligger mellan partnerns kort och
  // mitt — annars är de likvärdiga mot spelföraren (samma osedda kort slår båda),
  // och att gå över krockar bara två honnörer i ett stick (♠K på partnerns ♠Q
  // när esset är ute: frö 20260751). Likvärdiga kort sållas bort.
  const partnerVinner =
    bestCard.suit === state.currentTrick[0].card.suit && bestCard.rank === state.currentTrick[0].card.rank
  const sedd = (r: Rank) => mineRanks.has(r) || dummyRanks.has(r) || playedRanks.has(r)
  const myWin = partnerVinner
    ? allaVinnare.filter((c) =>
        ALL_RANKS.some((r) => rankVal(r) > rankVal(bestCard.rank) && rankVal(r) < rankVal(c.rank) && !sedd(r)),
      )
    : allaVinnare
  if (myWin.length === 0) return null
  // 1) Mästaren (säkert stick): ta den billigaste – i både sang och trumf.
  const masters = myWin.filter((c) => isSureWinner(c, state.hands[seat], played))
  if (masters.length > 0) {
    // T-serien regel C (2026-09-18): "att casha mästaren kan aldrig kosta"
    // stämmer INTE när bordet har en SYNLIG honnör under min mästare och jag har
    // en lägre honnör (kn+) som slår sticket: den lägre honnören pressar fram
    // spelförarens mellanhonnör (eller vinner), och mästaren sitter kvar ÖVER
    // bordets honnör (AJ4 över bordets K → kn; A direkt gav spelföraren både K
    // och D, frö 20260812). Utan lägre honnör eller utan bordshonnör tas
    // mästaren som förr.
    // Mästaren måste sitta DIREKT över bordets honnör (första kortet under den
    // som varken är mitt eller spelat ligger på bordet): med en osedd honnör
    // emellan (AJ73 över bordets Q542, kungen ute) faller den lägre honnören
    // för spelförarens mellankort utan att bordets honnör fångas (frö 20261287).
    const lagstaMastare = lowest(masters)
    const direktUnder = ALL_RANKS.slice(0, rankVal(lagstaMastare.rank))
      .reverse()
      .find((r) => !mineRanks.has(r) && !playedRanks.has(r))
    const bordsHonnorUnder =
      direktUnder !== undefined && rankVal(direktUnder) >= rankVal('J') && dummyRanks.has(direktUnder)
    const lagreHonnorer = myWin.filter(
      (c) => rankVal(c.rank) >= rankVal('J') && rankVal(c.rank) < rankVal(lagstaMastare.rank) && !masters.includes(c),
    )
    if (bordsHonnorUnder && lagreHonnorer.length > 0) {
      return {
        card: lowest(lagreHonnorer),
        reason: tx({
          sv:
            'Tredje hand högt (§8.6): bordet har en honnör under min mästare – jag lägger min lägre ' +
            'honnör (den pressar fram spelförarens mellankort eller vinner) och sparar mästaren ' +
            'ÖVER bordets honnör i stället för att casha den och göra bordets honnör god.',
          en:
            'Third hand high (§8.6): dummy has an honor below my master card – I play my lower ' +
            "honor (it forces out declarer's intermediate card or wins) and keep the master " +
            "OVER dummy's honor instead of cashing it and setting up dummy's honor.",
        }),
      }
    }
    return {
      card: lowest(masters),
      reason: tx({
        sv:
          'Tredje hand högt (§8.6, felrapport #51): partnern ledde och "vinner" bara tills den ' +
          'dolda spelföraren spelar sist. Jag tar sticket med färgens mästare (billigast) och kan ' +
          'vända tillbaka – att casha mästaren kan aldrig kosta (renons → ruffas den ändå).',
        en:
          'Third hand high (§8.6, bug report #51): partner led and is only "winning" until the ' +
          'hidden declarer plays last. I take the trick with the master card in the suit (the cheapest) and can ' +
          'return the suit – cashing the master can never cost (if declarer is void, it gets ruffed anyway).',
      }),
    }
  }
  // 2) Honnörstvång utan mästare – i både sang och trumf (A/B-mätt neutralt, se
  // funktionsdoc): pressa fram spelförarens honnör med min lägsta honnör.
  const lagstaHonnor = thirdHandHonor(myWin)
  // Felrapport #175 (ägarbeslut 2026-12-22, källor: Cohen/Pavlicek/BridgeHands):
  // tredje hand lägger HÖGT. Ett lägre kort är rätt bara i två fall — det är
  // likvärdigt (sammanhängande: K-D → D) eller det är en mask mot en honnör som
  // LIGGER PÅ BORDET (K-kn över bordets dam → kn). Ligger kortet emellan osett
  // (K-kn, damen dold) är knekten ingen mask: den förlorar mot damen och
  // kungen dör under esset senare. Jag går uppifrån och sänker mig bara över
  // en lucka som är min/spelad eller ligger på bordet.
  let honor = lagstaHonnor
  let hogtForLucka = false
  if (lagstaHonnor) {
    const honnorer = myWin
      .filter((c) => rankVal(c.rank) >= rankVal('10'))
      .sort((a, b) => rankVal(b.rank) - rankVal(a.rank))
    let val = honnorer[0]
    for (const nasta of honnorer.slice(1)) {
      const lucka = ALL_RANKS.filter((r) => rankVal(r) > rankVal(nasta.rank) && rankVal(r) < rankVal(val.rank))
      const oseddLucka = lucka.some((r) => !mineRanks.has(r) && !playedRanks.has(r) && !dummyRanks.has(r))
      if (oseddLucka) break
      val = nasta
    }
    if (val !== lagstaHonnor) {
      honor = val
      hogtForLucka = true
    }
  }
  if (honor) {
    // T-serien regel A (2026-09-18): lägsta honnören får inte UNDERSPELA.
    // Bordet har redan lagt (fjärde hand = dold spelförare), så bara OSEDDA
    // högre kort kan slå mig: inte mina, inte bordets, inte spelade — och inte
    // dem partnern VISAT med sitt öppningsutspel (honnörsutspel = topp av
    // touchérande sekvens → honnören under sitter hos partnern). Kan min lägsta
    // honnör slås av ett osett kort men jag har ett kort som INGET osett kort
    // slår, lägger jag det lägsta sådana (KJ → K när damen är osedd och esset
    // ligger på bordet; QT → Q när partnerns ess-utspel lovat kungen). Finns
    // inget sådant kort står honnörstvånget kvar (AQT → T: gaffeln behålls).
    const hosPartnern = new Set<Rank>()
    const oppning = state.completedTricks[0]?.cards[0] ?? state.currentTrick[0]
    if (oppning.seat === leaderSeat && oppning.card.suit === led && rankVal(oppning.card.rank) >= rankVal('J')) {
      hosPartnern.add(ALL_RANKS[rankVal(oppning.card.rank) - 1])
    }
    const kanSlas = (c: Card) =>
      ALL_RANKS.some(
        (r) =>
          rankVal(r) > rankVal(c.rank) &&
          !mineRanks.has(r) && !dummyRanks.has(r) && !playedRanks.has(r) && !hosPartnern.has(r),
      )
    if (kanSlas(honor)) {
      const haller = myWin.filter((c) => !kanSlas(c))
      if (haller.length > 0) {
        return {
          card: lowest(haller),
          reason: tx({
            sv:
              'Tredje hand högt (§8.6): min lägsta honnör kan slås av ett kort jag inte sett – jag ' +
              'lägger i stället mitt lägsta kort som INGET osett kort kan slå (bordet har redan ' +
              'lagt, och det partnern visat med utspelet räknas med).',
            en:
              "Third hand high (§8.6): my lowest honor can be beaten by a card I haven't seen – " +
              'instead I play my lowest card that NO unseen card can beat (dummy has already ' +
              'played, and what partner showed with the lead is counted).',
          }),
        }
      }
    }
    // T-serien regel B2 (2026-09-18): honnören sitter som GARD över bordets
    // honnör — första kortet under den som varken är mitt eller spelat ligger på
    // bordet — OCH den kan slås av ett osett kort. Då dödar honnören bordets kort
    // så länge jag behåller den, medan pressen spenderar garden på ett stick jag
    // kanske ändå förlorar (Q ur Q642 över bordets AJ95, K ur K6 över QJT3,
    // J ur KJ762 över QT85). Kryp i stället. En honnör som INGET osett kort kan
    // slå vinner sticket säkert och läggs alltid (felrapport #75: ♥K över
    // bordets ♥AQ — esset ligger synligt och är förbi i sticket).
    const under = ALL_RANKS.slice(0, rankVal(honor.rank))
      .reverse()
      .find((r) => !mineRanks.has(r) && !playedRanks.has(r))
    if (kanSlas(honor) && under !== undefined && dummyRanks.has(under)) return null
    if (hogtForLucka) {
      return {
        card: honor,
        reason: tx({
          sv:
            'Tredje hand högt (§8.6): partnern ledde och jag lägger mitt höga kort. En lägre honnör vore en mask ' +
            'bara om kortet emellan låg på bordet – det gör det inte, så den skulle förlora mot spelförarens dolda kort.',
          en:
            'Third hand high (§8.6): partner led and I play my high card. A lower honor would be a finesse ' +
            "only if the card in between were in dummy – it is not, so it would lose to declarer's hidden card.",
        }),
      }
    }
    return {
      card: honor,
      reason: tx({
        sv:
          'Tredje hand högt (§8.6): partnern ledde och spelföraren spelar dolt efter mig – jag ' +
          'pressar fram hans honnör med min lägsta honnör i stället för att krypa sticket och ' +
          'låta honom vinna gratis (men slösar aldrig en honnör högre än nödvändigt).',
        en:
          'Third hand high (§8.6): partner led and the hidden declarer plays after me – I ' +
          "force out declarer's honor with my lowest honor instead of ducking the trick and " +
          'letting declarer win it for free (but I never waste a higher honor than necessary).',
      }),
    }
  }
  return null
}

/**
 * KORTA HANDEN LÄGGER SIN HONNÖR (speldiagnosen fynd B, 2026-10-01): andra
 * halvan av "höga kort från korta handen först". När partnern på spelförarsidan
 * leder en HACKA i sang mot min kortare hand och jag har en säker vinnare i
 * färgen, tar jag sticket med den — i stället för att krypa bakom partnerns
 * hacka och låta fjärde hand gå över (frö 20260867: Nord ledde ♣7 ur ♣AJT87
 * mot bordets ♣K3, bordet kröp med ♣3 "partnern vinner redan" och Väst tog
 * sticket med ♣Q). Bara sang, tredje hand, tumregel-fönstret (9+ kort) — samma
 * ram som `declarerPartnershipSuitLead`, som leder hackan.
 */
function declarerShortHandHonor(state: PlayState, seat: Seat, legal: Hand, led: Suit): CardChoice | null {
  if (state.trump !== null) return null
  if (side(seat) !== side(state.contract.declarer)) return null
  if (state.currentTrick.length !== 2) return null
  if (state.hands[seat].length <= 8) return null
  const partner = PARTNER_SEAT[seat]
  const first = state.currentTrick[0]
  if (first.seat !== partner || rankVal(first.card.rank) >= rankVal('10')) return null // partnern ledde en hacka
  const mine = legal.filter((c) => c.suit === led)
  if (mine.length === 0) return null
  const his = state.hands[partner].filter((c) => c.suit === led)
  if (mine.length > his.length) return null // jag är den LÅNGA handen — då gäller de vanliga reglerna
  const ours = [...state.hands[seat], ...state.hands[partner]]
  const sure = mine.filter((c) => isSureWinner(c, ours, playedCards(state)))
  if (sure.length === 0) return null
  return {
    card: lowest(sure),
    reason: tx({
      sv:
        'Partnern ledde lågt mot min korta hand – jag tar sticket med min säkra vinnare ' +
        '(höga kort från korta handen först), så färgen kan rullas från den långa handen sedan.',
      en:
        'Partner led low toward my short hand – I win the trick with my sure winner ' +
        '(high cards from the short hand first), so the suit can be run from the long hand later.',
    }),
  }
}

/**
 * Spelförarsidan (som lagligt ser BÅDA sina händer) ska inte gömma sig bakom
 * partnerns SLAGBARA kort (felrapport #48). När partnern "vinner" sticket men en
 * motståndare som spelar EFTER mig kan gå över kortet, går jag själv upp med det
 * billigaste kort som säkert vinner – i stället för att kasta lågt och skänka
 * bort sticket. Bara spelförarsidan (dummy syns – ingen kik) och bara när det är
 * BEVISBART att de slående korten ligger hos en motståndare som ännu inte spelat:
 * varje motståndare som redan lagt till sticket måste vara renons i ledd färg
 * (annars kan det höga kortet ligga hos dem och partnern vinner ändå). null =
 * regeln gäller inte → den vanliga "kasta lågt bakom partnern" står kvar.
 */
function winOverBeatablePartner(
  state: PlayState,
  seat: Seat,
  legal: Hand,
  led: Suit,
  bestCard: Card,
): CardChoice | null {
  if (side(seat) !== side(state.contract.declarer)) return null // bara spelförarsidan ser båda händer
  const trump = state.trump
  const SEATS_ALL: Seat[] = ['N', 'E', 'S', 'W']
  const yetToPlayOpps = SEATS_ALL.filter(
    (s) => side(s) !== side(seat) && !state.currentTrick.some((pc) => pc.seat === s),
  )
  if (yetToPlayOpps.length === 0) return null // ingen motståndare kvar → partnern vinner säkert
  // Har en REDAN spelad motståndare följt ledd färg? Då kan ett slående kort ligga
  // kvar hos dem (de kan ha maskat) och partnern vinner ändå → avstå (konservativt)
  // — utom när överstickningen är gratis, se nedan.
  const oppFoljde = state.currentTrick.some((pc) => side(pc.seat) !== side(seat) && pc.card.suit === led)
  // Utestående kort i ledd färg = alla rangar minus dem spelförarsidan ser (båda
  // egna händer + spelade kort).
  const partner = PARTNER_SEAT[seat]
  const seenLed = new Set<Rank>()
  for (const c of playedCards(state)) if (c.suit === led) seenLed.add(c.rank)
  for (const c of state.hands[seat]) if (c.suit === led) seenLed.add(c.rank)
  for (const c of state.hands[partner]) if (c.suit === led) seenLed.add(c.rank)
  const oppLed: Card[] = ALL_RANKS.filter((r) => !seenLed.has(r)).map((r) => ({ suit: led, rank: r }))
  if (!oppLed.some((o) => beats(o, bestCard, led, trump))) return null // partnern vinner säkert
  // Ruffrisk (trumfkontrakt, ledd ≠ trumf): en kvarvarande motståndare renons i
  // ledd färg kan trumfa min vinnare → jag kan inte garantera sticket.
  if (trump !== null && led !== trump) {
    const voids = shownVoids(state)
    if (yetToPlayOpps.some((s) => voids[s].has(led))) return null
  }
  // Billigaste egna kort som slår partnerns kort OCH alla utestående i ledd färg.
  const mineWin = legal.filter(
    (c) => beats(c, bestCard, led, trump) && oppLed.every((o) => beats(c, o, led, trump)),
  )
  if (mineWin.length === 0) return null
  // …UTOM när överstickningen är GRATIS (felrapport #112): efter mitt billigaste
  // säkra kort har sidan kvar minst lika många kort som slår ALLT utestående som
  // det finns utestående kort i färgen — då är resten av färgen vår ändå, och att
  // krypa kan bara förlora (♠T mot ♠AQ42 med enbart ♠J ute). En äkta mask (♠Q mot
  // ♠A42 med ♠K ute) klarar inte villkoret och står kvar.
  if (oppFoljde) {
    const spelat = lowest(mineWin)
    const kvar = [...state.hands[seat], ...state.hands[partner]].filter(
      (c) => c.suit === led && !(c.rank === spelat.rank) && !(c.rank === bestCard.rank),
    )
    const toppar = kvar.filter((c) => oppLed.every((o) => beats(c, o, led, trump))).length
    if (toppar < oppLed.length) return null
  }
  return {
    card: lowest(mineWin),
    reason: tx({
      sv:
        'Partnerns kort kan slås av en motståndare som spelar efter mig – jag går själv ' +
        'upp med det billigaste kort som säkert vinner sticket i stället för att släppa det.',
      en:
        "Partner's card can be beaten by an opponent who plays after me – I go up myself " +
        'with the cheapest card that surely wins the trick instead of letting it go.',
    }),
  }
}

/**
 * FÖRSVARAREN ser TRÄKARLEN (fältfynd 2026-09-13, Bricka 7): när partnern
 * "vinner" sticket men TRÄKARLEN — som spelar EFTER mig och vars kort ligger
 * ÖPPNA — kan gå över partnerns kort, kryper jag inte. Jag går upp med det
 * billigaste kort som slår träkarlens högsta hot och vinner sticket åt oss.
 * (Motsvarigheten till `winOverBeatablePartner` för spelförarsidan; en
 * försvarare ser lagligt bara EN hand efter sig – träkarlen.) Bara när:
 *  · jag är försvarare och det är inte jag som är träkarlen,
 *  · träkarlen spelar EFTER mig och den dolda spelföraren redan lagt (spelar
 *    hen efter mig kan hen övergå osett → avstå konservativt),
 *  · träkarlen har ett kort i ledd färg som slår partnern och jag har ett som
 *    slår träkarlens högsta ledda kort.
 * null = träkarlen slår inte partnern (partnern vinner säkert) → kryp som förr.
 */
function defenderWinOverVisibleDummy(
  state: PlayState,
  seat: Seat,
  legal: Hand,
  led: Suit,
  bestCard: Card,
): CardChoice | null {
  const decl = state.contract.declarer
  if (side(seat) === side(decl)) return null // bara försvararsidan
  const dummy = PARTNER_SEAT[decl]
  if (dummy === seat) return null
  const played = new Set(state.currentTrick.map((pc) => pc.seat))
  if (played.has(dummy)) return null // träkarlen måste spela EFTER mig
  if (!played.has(decl)) return null // dold spelförare kvar bakom mig → osett hot
  const dummyLed = state.hands[dummy].filter((c) => c.suit === led)
  if (dummyLed.length === 0) return null
  const dummyBest = dummyLed.reduce((a, b) => (rankVal(b.rank) > rankVal(a.rank) ? b : a))
  if (!beats(dummyBest, bestCard, led, state.trump)) return null // träkarlen slår inte partnern → kryp
  const mineWin = legal.filter((c) => beats(c, dummyBest, led, state.trump))
  if (mineWin.length === 0) {
    // T-serien regel D (2026-09-18): jag kan inte slå bordets topp — men allt är
    // synligt (spelföraren har lagt, bordet spelar sist). Skulle bordet annars
    // vinna BILLIGT (med ett kort under knekt) och jag har ett kort som bara
    // bordets HONNÖRER (kn+) går över, lägger jag det lägsta sådana: bordet
    // tvingas spendera honnören i stället för att ta sticket gratis (♠8 ur T982
    // mot bordets K76, frö 20260885; ♠2 lät ♠6 vinna).
    const HONNOR = rankVal('J')
    const bordetsSlagare = dummyLed.filter((c) => beats(c, bestCard, led, state.trump))
    const billigast = bordetsSlagare.reduce((a, b) => (rankVal(b.rank) < rankVal(a.rank) ? b : a))
    if (rankVal(billigast.rank) >= HONNOR) return null // bordet måste ändå spendera en honnör
    const tvingar = legal.filter(
      (c) =>
        c.suit === led &&
        dummyLed.every((d) => rankVal(d.rank) < rankVal(c.rank) || rankVal(d.rank) >= HONNOR),
    )
    if (tvingar.length === 0) return null
    return {
      card: lowest(tvingar),
      reason: tx({
        sv:
          'Jag ser träkarlen: jag kan inte vinna sticket, men lägger ett kort som bara bordets ' +
          'honnör går över – bordet får spendera den i stället för att vinna sticket billigt.',
        en:
          "I can see dummy: I can't win the trick, but I play a card that only dummy's " +
          'honor can beat – dummy has to spend it instead of winning the trick cheaply.',
      }),
    }
  }
  return {
    card: lowest(mineWin),
    reason: tx({
      sv:
        'Jag ser träkarlen: partnerns kort slås av träkarlen som spelar efter mig – jag går ' +
        'upp med det billigaste kort som vinner över träkarlen i stället för att krypa sticket.',
      en:
        "I can see dummy: partner's card is beaten by dummy, who plays after me – I go " +
        'up with the cheapest card that beats dummy instead of ducking the trick.',
    }),
  }
}

/**
 * Speldiagnosen S2 (frö 20260731, stick 6): Nord ledde trumf ur ♠J76 EFTER att
 * Öst sakat i trumf — all kvarvarande trumf (♠QT32) satt alltså bevisligen hos
 * Väst, med toppen ÖVER vår topp och minst lika lång som vår längsta trumfhand.
 * Då kan en trumfled aldrig dra ut deras mästartrumf: varje varv skänker ett
 * stick rakt in i den kända gaffeln (−2 stick uppmätt). Ärlig inferens: bygger
 * bara på show-outen (`shownVoids`) och egna sidans kort. Att driva ut EN hög
 * trumf (t.ex. KQJ76 mot känt A98) är fortfarande sund teknik — spärren kräver
 * att den kända handens trumf är minst lika lång som vår längsta.
 */
function hopelessTrumpLead(state: PlayState, seat: Seat): boolean {
  const trump = state.trump
  if (trump === null) return false
  if (side(seat) !== side(state.contract.declarer)) return false // ser båda händer
  const voids = shownVoids(state)
  const opps = (['N', 'E', 'S', 'W'] as Seat[]).filter((s) => side(s) !== side(seat))
  if (opps.filter((o) => voids[o].has(trump)).length !== 1) return false // ingen känd samlad sits
  const ours = visibleSeats(state, seat).map((v) => state.hands[v].filter((c) => c.suit === trump))
  const ourAll = ours.flat()
  if (ourAll.length === 0) return false // ingen trumf att leda
  const seen = new Set<Rank>(ourAll.map((c) => c.rank))
  for (const c of playedCards(state)) if (c.suit === trump) seen.add(c.rank)
  const unseen = ALL_RANKS.filter((r) => !seen.has(r))
  if (unseen.length === 0) return false
  const topUnseen = Math.max(...unseen.map(rankVal))
  const topOurs = Math.max(...ourAll.map((c) => rankVal(c.rank)))
  return topUnseen > topOurs && unseen.length >= Math.max(...ours.map((h) => h.length))
}

/**
 * Speldiagnosen runda 4 (tävling 2026-08-11 bricka 1, stick 2+5): DRA TRUMF.
 * Tumregel-lagret hade ingen trumfdragningsplan alls — cash-regeln kräver en
 * SÄKER vinnare, så med t.ex. ♦AJ94 mot ♦Q86 (kungen ute) körde spelföraren
 * sidofärger tills motståndarna ruffade vinnarna. Styrkeprovet räknas ärligt:
 * kombinerad trumf (båda synliga händerna) mot de osedda korten, varv för varv
 * med samma neutrala modell som `suitTricks` — vinner vår sida MINST lika
 * många varv som motståndarna är trumfdragning rätt plan (även ett jämnt
 * styrkeprov dras: varven de vinner var deras ändå, och dragningen stoppar
 * ruffarna — tävling 2026-08-11 bricka 1 släppte trumfen vid 2–2 och fick
 * ♣K ruffad). Svag trumf (fler förlustvarv) drar inte, och gaffel-vakten
 * (`hopelessTrumpLead`) har alltid företräde.
 */
function shouldDrawTrumps(state: PlayState, seat: Seat): boolean {
  const trump = state.trump
  if (trump === null) return false
  if (side(seat) !== side(state.contract.declarer)) return false
  const ours = visibleSeats(state, seat).flatMap((v) =>
    state.hands[v].filter((c) => c.suit === trump),
  )
  if (ours.length === 0) return false
  const seen = new Set<Rank>(ours.map((c) => c.rank))
  for (const c of playedCards(state)) if (c.suit === trump) seen.add(c.rank)
  const unseen = ALL_RANKS.filter((r) => !seen.has(r))
  if (unseen.length === 0) return false // trumfen är redan dragen
  // Speldiagnosen runda 7 (frö 20260786, 2026-09-30): utan TRUMFMAJORITET dras
  // ingen trumf — med lika många eller färre trumf än de osedda är den långa
  // trumfen deras, och varje varv kostar ett eget trumfstick (Nord ♠AT4 mot Syd
  // ♠K53 = sex trumf mot sju: styrkeprovet på rangerna sa "vinner", DD −4).
  if (ours.length <= unseen.length) return false
  const o = ours.map((c) => c.rank).sort((a, b) => rankVal(b) - rankVal(a))
  const p = [...unseen].sort((a, b) => rankVal(b) - rankVal(a))
  let wins = 0
  let losses = 0
  while (o.length > 0 && p.length > 0) {
    if (rankVal(o[0]) > rankVal(p[0])) {
      wins++ // vårt toppkort vinner varvet, de följer med sitt lägsta
      o.shift()
      p.pop()
    } else {
      losses++ // deras topp vinner — vi offrar vårt lägsta för att knäcka den
      o.pop()
      p.shift()
    }
  }
  return wins >= losses
}

/**
 * Speldiagnosen S2 (frö 20260730, stick 2): spelföraren ledde ♥2 mot träkarlens
 * ♥Q753 — och träkarlen la ♥7, "vinn billigast". Sjuan föll för tian och damen
 * dog senare under esset (−2 stick). Spelförarsidan SER båda sina händer och
 * kan värdera färgkombinationen ärligt: för varje möjlig vinnare simuleras
 * sticket (motståndaren bakom vinner billigast över eller lägger lägst av de
 * osedda korten) och resten av färgen räknas med `suitTricks`. Bara tredje hand
 * på spelförarsidan (egen sida ledde mot mig, exakt en motståndare kvar bakom),
 * och kortet byts bara när simuleringen är STRIKT bättre än gamla "billigaste
 * vinnaren" — annars null (ingen beteendedrift i vanliga lägen).
 */
function declarerThirdHandSuitCard(
  state: PlayState,
  seat: Seat,
  winners: Hand,
  led: Suit,
): Card | null {
  if (side(seat) !== side(state.contract.declarer)) return null
  if (state.currentTrick.length !== 2) return null // bara tredje hand
  const candidates = winners.filter((c) => c.suit === led)
  if (candidates.length !== winners.length || candidates.length < 2) return null // ruff/annat → gamla regeln
  const SEATS_ALL: Seat[] = ['N', 'E', 'S', 'W']
  const fourth = SEATS_ALL.find((s) => s !== seat && !state.currentTrick.some((pc) => pc.seat === s))!
  // Ruffvakt: sidofärg där motståndaren bakom visat renons → simuleringen ljuger.
  if (state.trump !== null && led !== state.trump && shownVoids(state)[fourth].has(led)) return null
  const played = playedCards(state)
  const ourInLed = visibleSeats(state, seat).flatMap((v) =>
    state.hands[v].filter((c) => c.suit === led),
  )
  const seen = new Set<Rank>(ourInLed.map((c) => c.rank))
  for (const c of played) if (c.suit === led) seen.add(c.rank)
  const unseen = ALL_RANKS.filter((r) => !seen.has(r))
  if (unseen.length === 0) return null // inget kan slå oss → billigaste vinnaren är rätt

  // Simulerad totalsumma för färgen om jag lägger `c`: vinner vi sticket nu +
  // suitTricks på resten (våra kvarvarande kort i färgen mot de osedda).
  const total = (c: Card): number => {
    const beatable = unseen.filter((r) => rankVal(r) > rankVal(c.rank))
    const oppPlays = beatable.length > 0 ? Math.min(...beatable.map(rankVal)) : Math.min(...unseen.map(rankVal))
    const wonNow = beatable.length === 0 ? 1 : 0
    const ourRest = ourInLed
      .filter((o) => o.rank !== c.rank)
      .map((o) => o.rank)
      .sort((a, b) => rankVal(b) - rankVal(a))
    const oppRest = unseen
      .filter((r) => rankVal(r) !== oppPlays)
      .sort((a, b) => rankVal(b) - rankVal(a))
    return wonNow + suitTricks(ourRest, oppRest)
  }
  const old = lowest(candidates)
  const oldTotal = total(old)
  let best: Card | null = null
  let bestTotal = oldTotal
  for (const c of candidates) {
    const t = total(c)
    if (t > bestTotal || (t === bestTotal && best !== null && rankVal(c.rank) < rankVal(best.rank))) {
      best = c
      bestTotal = t
    }
  }
  return best // null = inget kort strikt bättre än billigaste vinnaren
}

/**
 * SPELFÖRARENS HOLD-UP i sang (felrapport #104 stick 1, ägarbeslut 2026-10-10:
 * "man skall ducka första sticket och hålla på esset ett varv, detta är standard
 * för att störa kommunikationen mellan motparter i ett NT-kontrakt"). Mot-
 * ståndarna ledde en färg där esset på min hand är vår sidas ENDA stopp (ingen
 * kung eller dam i någon av våra händer) och det är färgens FÖRSTA varv: jag
 * duckar med ett hackkort så att den som sitter kort i färgen blir renons när
 * den fortsätter — den långa handen får inte in sig via partnern. Villkor:
 * sang · jag står på spelförarsidan · esset + minst en hacka på handen · ducken
 * får inte vara betsticket · ingen av våra andra kort i sticket vinner det ändå
 * (då behövs ingen duck) · ingen knekt i färgen (AJx maskar hellre) · ingen
 * löpande sidofärg (7+ med AKQ / 8+ med AK + dam eller knekt). Väst ♣A6 mot Syds sju klöver
 * (Nord två): esset direkt gav Syd ingången senare, DD −3. Null = regeln gäller inte.
 */
function declarerHoldUp(state: PlayState, seat: Seat, legal: Hand, led: Suit): CardChoice | null {
  if (state.trump !== null) return null
  if (side(seat) !== side(state.contract.declarer)) return null
  if (side(state.leader) === side(seat)) return null
  const mine = legal.filter((c) => c.suit === led)
  if (mine.length < 2 || !mine.some((c) => c.rank === 'A')) return null
  if (state.completedTricks.some((t) => t.cards.some((pc) => pc.card.suit === led))) return null // bara färgens första varv
  const partner = PARTNER_SEAT[seat]
  const partnerCur = state.currentTrick.find((pc) => pc.seat === partner)?.card
  const ours = [...state.hands[seat], ...state.hands[partner], ...(partnerCur ? [partnerCur] : [])]
  if (ours.some((c) => c.suit === led && (c.rank === 'K' || c.rank === 'Q' || c.rank === 'J'))) return null // fler stopp finns (AJx kan maska): ingen hold-up
  // Löpande färg i våra händer (7+ kort med AKQ, eller 8+ med AK och dam/knekt):
  // sticken finns redan — ingen förbindelse att störa, bara tempo att tappa
  // (speldiagnosen frö 20260852: 1NT med ♦AKJ98732, hold-up i hjärter kostade 2).
  // ♦KT932 + ♦A74 (felrapport #104) saknar dam och knekt och löper INTE.
  for (const suit of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
    if (suit === led) continue
    const i = ours.filter((c) => c.suit === suit)
    const har = (r: Rank) => i.some((c) => c.rank === r)
    if (har('A') && har('K') && ((i.length >= 7 && har('Q')) || (i.length >= 8 && (har('Q') || har('J'))))) return null
  }
  if (currentWinner(state.currentTrick, state.trump) === partner) return null // partnerns kort tar sticket ändå
  const theirs = side(seat) === 'NS' ? state.tricksEW : state.tricksNS
  if (theirs + 1 > 7 - state.contract.level) return null // ducken vore betsticket
  const hackor = mine.filter((c) => c.rank !== 'A')
  return {
    card: lowest(hackor),
    reason: tx({
      sv:
        'Jag håller upp esset ett varv – det är vårt enda stopp i färgen, och genom att ducka första ' +
        'sticket bryter jag motståndarnas förbindelse: den korta handen blir renons när färgen fortsätter.',
      en:
        'I hold up the ace for one round – it is our only stopper in the suit, and by ducking the first ' +
        "trick I cut the opponents' communications: the short hand will be void when the suit is continued.",
    }),
  }
}

/**
 * HOLDUP i försvaret (speldiagnosen runda 7, frö 20260901, 2026-09-30): spel-
 * föraren angriper träkarlens LÅNGA färg (4+ kort med kungen synlig på bordet)
 * och bordet har INGEN synlig sidoingång (ingen säker vinnare utanför färgen).
 * Sitter jag bakom med esset och minst två hackor tar jag inte esset i färgens
 * FÖRSTA varv — jag håller upp, så att esset faller på spelförarens sista kort
 * i färgen och bordets längd dör utan ingång (Nord ♦A72 tog esset på ♦9 mot
 * ♦KQJ654 och Öst kom in på bordet med ♦3: DD −3). Bara sang, bara när
 * motståndarna ledde färgen och partnern inte redan vinner sticket. Ärlig
 * information: bordets synliga kort, det ledda kortet och att färgen är ny.
 */
function defenderHoldUp(state: PlayState, seat: Seat, legal: Hand, led: Suit): CardChoice | null {
  if (state.trump !== null) return null
  if (side(seat) === side(state.contract.declarer)) return null
  if (side(state.leader) === side(seat)) return null
  const mine = legal.filter((c) => c.suit === led)
  if (mine.length < 3 || !mine.some((c) => c.rank === 'A')) return null
  const tidigare = state.completedTricks.flatMap((t) => t.cards.map((pc) => pc.card))
  if (tidigare.some((c) => c.suit === led)) return null // bara färgens första varv
  if (currentWinner(state.currentTrick, state.trump) === PARTNER_SEAT[seat]) return null
  const dummy = dummyOf(state.contract)
  const dummyCur = state.currentTrick.find((pc) => pc.seat === dummy)?.card
  const dummyInSuit = state.hands[dummy].filter((c) => c.suit === led)
  if (dummyInSuit.length + (dummyCur?.suit === led ? 1 : 0) < 4) return null
  if (!dummyInSuit.some((c) => c.rank === 'K')) return null // färgen är bordets: kungen står kvar där
  const visible = [...state.hands[seat], ...state.hands[dummy]]
  const played = playedCards(state)
  if (state.hands[dummy].some((c) => c.suit !== led && isSureWinner(c, visible, played))) return null // sidoingång finns
  return {
    card: lowest(mine),
    reason: tx({
      sv:
        'Jag håller upp esset: bordets långa färg saknar sidoingång, så jag tar esset först när ' +
        'spelföraren spelat sitt sista kort i färgen – då dör bordets längd.',
      en:
        "I hold up the ace: dummy's long suit has no side entry, so I take the ace only once " +
        "declarer has played the last card in the suit – then dummy's length is dead.",
    }),
  }
}

/**
 * §8.11 b (felrapport #106): leder jag `suit` UPP MOT träkarlens styrka? Sant när
 * jag är motspelare, träkarlen spelar SIST i sticket (sitter till höger om mig),
 * har minst två kort i färgen varav färgens mästare (säker vinnare – ärlig
 * räkning mot det som fallit + det jag ser), och minst lika många kort som jag.
 * Då får bordet välja billigast efter att både jag och partnern lagt – ♠Q7 upp
 * mot ♠AJ94 skänker ett stick (DD 0 mot 1).
 */
function leadsUpToDummyStrength(state: PlayState, seat: Seat, suit: Suit): boolean {
  if (side(seat) === side(state.contract.declarer)) return false
  const dummy = dummyOf(state.contract)
  if (NEXT_SEAT[dummy] !== seat) return false // bordet spelar sist bara när det sitter till höger om mig
  const bordet = state.hands[dummy].filter((c) => c.suit === suit)
  const mina = state.hands[seat].filter((c) => c.suit === suit)
  if (bordet.length < 2 || bordet.length < mina.length) return false
  const visible = [...state.hands[seat], ...state.hands[dummy]]
  const played = playedCards(state)
  return bordet.some((c) => isSureWinner(c, visible, played))
}

/**
 * Partnerns senaste BYTESFÄRG: den färg (≠ utspelsfärgen) partnern senast ledde
 * fritt (på lead i ett avslutat stick). Null om partnern aldrig bytt.
 */
function partnerSwitchSuit(state: PlayState, seat: Seat, openingSuit: Suit): Suit | null {
  const partner = PARTNER_SEAT[seat]
  for (let i = state.completedTricks.length - 1; i >= 1; i--) {
    const first = state.completedTricks[i].cards[0]
    if (first && first.seat === partner && first.card.suit !== openingSuit) return first.card.suit
  }
  return null
}

/**
 * §8.11 a (felrapport #105): spelar träkarlen NÄST (sitter till vänster om mig)
 * och slår hans LÄGSTA kort i färgen mitt högsta, är sticket bordets vad jag än
 * lägger (partnern kan inte gå över det kortet med något lägre än bordets lägsta
 * heller, så bara en stöld räddar sticket – och då är honnören lika bortkastad).
 * Då leds LÄGSTA kortet så honnören sparas: ♥2, inte ♥J, in i ett ensamt ♥A.
 */
function dummyWinsWhateverILead(state: PlayState, seat: Seat, mineInSuit: Hand): boolean {
  if (side(seat) === side(state.contract.declarer)) return false
  const dummy = dummyOf(state.contract)
  if (NEXT_SEAT[seat] !== dummy) return false
  const suit = mineInSuit[0].suit
  const bordet = state.hands[dummy].filter((c) => c.suit === suit)
  if (bordet.length === 0) return false
  return rankVal(lowest(bordet).rank) > rankVal(highest(mineInSuit).rank)
}

/**
 * BYTESFÄRGEN när partnern avskräckt mitt utspel (§8.5, ägarbeslut 2026-11-24:
 * "man kan ha ett säkert spel till eller ta vara på ett svagt bord"). Poäng per
 * färg, allt ur egen hand + träkarlen + spelade kort:
 *  - ett SÄKERT spel: toppen av en egen sekvens (kn-10-9);
 *  - IGENOM träkarlens brutna honnörer när bordet spelar näst (K-x, E-D: den
 *    saknade honnören kan sitta hos partnern, över bordet);
 *  - UPP MOT träkarlens svaghet när bordet spelar sist (ingen dam eller högre);
 *  - hellre en OBJUDEN färg än en motståndarna bjudit;
 *  - inte färgen SPELFÖRAREN själv driver (den hjälper bara spelföraren);
 *  - inte bort från en ensam honnör, aldrig under ett ess mot trumfkontrakt,
 *    aldrig upp i träkarlens mästare med längd (§8.11), aldrig trumf.
 * Null = ingen färg att byta till (då fortsätts utspelsfärgen som förr).
 */
function bytesfargEfterAvskrackning(
  state: PlayState,
  seat: Seat,
  pool: Hand,
  openingSuit: Suit,
  undvik: Suit[],
): { suit: Suit; varfor: 'sekvens' | 'igenom' | 'svaghet' | null } | null {
  const dummy = dummyOf(state.contract)
  const bordetNast = NEXT_SEAT[seat] === dummy
  const played = playedCards(state)
  const redanBytt = new Set<Suit>()
  for (const t of state.completedTricks.slice(1)) {
    const first = t.cards[0]
    if (first && side(first.seat) === side(seat) && first.card.suit !== openingSuit) redanBytt.add(first.card.suit)
  }
  const spelforarensFarg = new Set<Suit>()
  for (const t of state.completedTricks) {
    const first = t.cards[0]
    if (first && side(first.seat) !== side(seat)) spelforarensFarg.add(first.card.suit)
  }
  let best: { suit: Suit; varfor: 'sekvens' | 'igenom' | 'svaghet' | null; score: number; len: number } | null = null
  for (const g of suitGroups(pool)) {
    const suit = g[0].suit
    if (suit === openingSuit || suit === state.trump) continue
    if (leadsUpToDummyStrength(state, seat, suit)) continue
    if (state.trump !== null && underleadsAce(g)) continue
    const bordet = state.hands[dummy].filter((c) => c.suit === suit)
    let score = 0
    let varfor: 'sekvens' | 'igenom' | 'svaghet' | null = null
    if (bordetNast) {
      // Bruten honnör på bordet: en honnör där, och en HÖGRE honnör som varken
      // jag, bordet eller de spelade korten visar — den kan sitta hos partnern.
      const honnorer = bordet.filter((c) => rankVal(c.rank) >= rankVal('J'))
      if (honnorer.length > 0) {
        const lagsta = Math.min(...honnorer.map((c) => rankVal(c.rank)))
        const saknas = (['A', 'K', 'Q'] as Rank[]).some(
          (r) =>
            rankVal(r) > lagsta &&
            !bordet.some((c) => c.rank === r) &&
            !g.some((c) => c.rank === r) &&
            !played.some((c) => c.suit === suit && c.rank === r),
        )
        if (saknas) {
          score += 3
          varfor = 'igenom'
        }
      }
    } else if (!bordet.some((c) => rankVal(c.rank) >= rankVal('Q'))) {
      score += 3
      varfor = 'svaghet'
    }
    if (honorLead(g) !== null) {
      score += 4
      varfor = 'sekvens'
    } else if (unsafeToLead(g)) score -= 2
    if (undvik.includes(suit)) score -= 3
    if (spelforarensFarg.has(suit)) score -= 4
    if (redanBytt.has(suit)) score += 2
    if (best === null || score > best.score || (score === best.score && g.length > best.len)) {
      best = { suit, varfor, score, len: g.length }
    }
  }
  return best ? { suit: best.suit, varfor: best.varfor } : null
}

/**
 * §8.19 STÖLD I PARTNERNS FÄRG (felrapport #202, ägarbeslut 2026-12-29).
 * Motspelaren på lead i ett trumfkontrakt: partnern har LETT en sidofärg och
 * spelat högt, sedan lågt i den (dubbelton), och jag kan RÄKNA färgen — exakt
 * ett kort är osett (inte i min hand, inte på bordet, inte spelat). Högt-lågt
 * lovar jämnt antal; fyra går inte ihop med ett osett kort, så partnern hade två
 * och är renons, och det osedda kortet sitter hos spelföraren (som måste följa).
 * Då spelar jag färgen till stöld — så länge partnern kan ha trumf kvar och
 * bordet inte kan stjäla före.
 * Kortet är FÄRGPREFERENS (§8.1): högsta hackan ber om den högre av de två andra
 * färgerna, lägsta om den lägre — dit där jag har en säker ingång; utan ingång
 * lägsta kortet. Ärlig information: egen hand, träkarlen, spelade kort.
 */
function defenderGivesPartnerRuff(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  const trump = state.trump
  if (trump === null) return null
  if (side(seat) === side(state.contract.declarer)) return null
  if (state.currentTrick.length !== 0) return null
  const partner = PARTNER_SEAT[seat]
  const dummy = dummyOf(state.contract)
  if (shownVoids(state)[partner].has(trump)) return null // partnern har visat renons i trumf
  if (unseenTrumpCount(state, seat) === 0) return null // alla trumf är räknade: partnern har ingen
  const played = playedCards(state)
  const visible = [...state.hands[seat], ...state.hands[dummy]]
  const ALLA: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades'] // lägst → högst
  for (const s of ALLA) {
    if (s === trump) continue
    const mina = legal.filter((c) => c.suit === s)
    if (mina.length === 0) continue
    // Partnerns kort i färgen, i spelad ordning; det första ska vara ett utspel.
    const hans: { card: Card; led: boolean }[] = []
    for (const t of state.completedTricks) {
      t.cards.forEach((pc, i) => { if (pc.seat === partner && pc.card.suit === s) hans.push({ card: pc.card, led: i === 0 }) })
    }
    if (hans.length !== 2 || !hans[0].led) continue
    if (rankVal(hans[0].card.rank) <= rankVal(hans[1].card.rank)) continue // lågt-högt = udda
    const osedda = 13 - visible.filter((c) => c.suit === s).length - played.filter((c) => c.suit === s).length
    if (osedda !== 1) continue
    // Bordet får inte kunna stjäla före partnern.
    if (!state.hands[dummy].some((c) => c.suit === s) && state.hands[dummy].some((c) => c.suit === trump)) continue
    const andra = ALLA.filter((x) => x !== trump && x !== s)
    // Ingång = ett kort som ingen kan gå över: allt högre sitter i MIN hand eller är spelat.
    const ingang = (x: Suit) => state.hands[seat].some((c) => c.suit === x && isSureWinner(c, state.hands[seat], played))
    const hackor = mina.filter((c) => rankVal(c.rank) <= rankVal('9'))
    const val = hackor.length > 0 ? hackor : mina
    const hogt = andra.length === 2 && ingang(andra[1]) && !ingang(andra[0])
    const lagt = andra.length === 2 && ingang(andra[0])
    const card = hogt ? highest(val) : lowest(val)
    const onskad = hogt ? andra[1] : lagt ? andra[0] : null
    const bas = tx({
      sv: `Partnern ledde ${SUIT_GLYPH[s]} och spelade högt, sedan lågt – en dubbelton. Jag räknar färgen: bara ett kort är osett, så partnern är renons. Jag spelar ${SUIT_GLYPH[s]} till stöld (§8.19).`,
      en: `Partner led ${SUIT_GLYPH[s]} and played high, then low – a doubleton. I count the suit: only one card is unseen, so partner is void. I lead ${SUIT_GLYPH[s]} for the ruff (§8.19).`,
    })
    const pref = onskad === null
      ? ''
      : tx({
        sv: ` Mitt ${hogt ? 'högsta' : 'lägsta'} kort ber om ${SUIT_NAME[onskad]} tillbaka, den ${hogt ? 'högre' : 'lägre'} av de två andra färgerna – där har jag min ingång.`,
        en: ` My ${hogt ? 'highest' : 'lowest'} card asks for ${SUIT_NAME_EN[onskad]} back, the ${hogt ? 'higher' : 'lower'} of the two other suits – that is where my entry is.`,
      })
    return { card, reason: bas + pref }
  }
  return null
}

/**
 * Tumregel-valet MED förklaring. Samma logik som `botCard` men returnerar också
 * en klartextsmotivering ("Varför?"). Beskrivningarna följer nybörjardoktrinen.
 */
export function botCardReasoned(state: PlayState, seat: Seat, opts: ReasonedOpts = {}): CardChoice {
  const signalsOn = opts.signals !== false
  const legal = legalCards(state, seat)
  if (legal.length === 1) return { card: legal[0], reason: tx({ sv: 'Bara ett lagligt kort att spela.', en: 'Only one legal card to play.' }) }

  // På lead:
  if (state.currentTrick.length === 0) {
    // Äkta utspel (trick 1, inga avslutade stick): utspelsdoktrin, inte cash-out
    // – man underleder inte ess/vinnare på utspelet. Mot trumfkontrakt underleds
    // ess ALDRIG (openingLeadChoice byter färg / cashar esset).
    if (state.completedTricks.length === 0) {
      return openingLeadChoice(legal, state.trump)
    }
    // §8.13 c (felrapport #192): ofarlig dubbelrenons före allt annat motspel.
    const ofarlig = harmlessRuffSluffLead(state, seat, legal, opts.partnerLength)
    if (ofarlig) return ofarlig
    // Spelförarsidan: etablera en lång färg (knäck motståndarnas spärr) FÖRE du
    // cashar sidovinnarna – annars bränns stoppen/entréerna (felrapport #32).
    // Fynd B (2026-10-01): i sang väljs färgen ur BÅDA händerna när parets bästa
    // färg har stick att utveckla — före plan #32, cash och reservledningen.
    const parets = declarerPartnershipSuitLead(state, seat, legal)
    if (parets) return parets
    const establish = establishLongSuit(state, seat, legal)
    if (establish) return establish
    // Fynd T (§8.12, 2026-10-26): i TRUMF stjäls förlorarna i den korta
    // trumfhanden FÖRE trumfdragning och cash.
    const stold = declarerRuffInShortHand(state, seat, legal)
    if (stold) return stold
    // §8.19 (felrapport #202): partnern spelade högt-lågt i en färg hen själv
    // ledde och färgen är räknad — spela den till stöld, före cash och fortsättning.
    const partnerStold = defenderGivesPartnerRuff(state, seat, legal)
    if (partnerStold) return partnerStold

    // Mitt i given och inne: cash:a säkra vinnare uppifrån i stället för att leda
    // lågt ur längsta färgen (annars tas 10 stick där 13 var kalla).
    // Sang eller räknad trumf (ingen dold hand kan ruffa) → även sidofärgs­-
    // vinnare är säkra (Steg 1b). Annars bara trumffärgens vinnare (Steg 1a).
    const played = playedCards(state)
    const noRuffThreat = state.trump === null || unseenTrumpCount(state, seat) === 0
    const cashable = legal.filter(
      (c) => isSureWinner(c, legal, played) && (noRuffThreat || c.suit === state.trump),
    )
    // MOTSPELAREN cash:ar försiktigare än spelförarsidan (felrapport #6): ett
    // ENSAMT säkert stick i en FÄRSK färg (t.ex. ett torrt ess) gör spelförarens
    // honnörer under stora. Cash:a bara när färgen har minst två säkra vinnare
    // (löpande topp) eller när vår sida redan attackerat färgen (lett den i ett
    // färdigt stick – då är den etablerad, t.ex. sista vinnaren efter EK cashade).
    // Annars gäller §8-doktrinen: fortsätt utspelfärgen i stället för att öppna
    // en ny färg åt spelföraren.
    const defender = side(seat) !== side(state.contract.declarer)
    const attacked = new Set<Suit>()
    if (defender) {
      for (const t of state.completedTricks) {
        const first = t.cards[0]
        if (first && side(first.seat) === side(seat)) attacked.add(first.card.suit)
      }
    }
    // Felrapport #160: TRUMFvinnare springer inte bort. Har jag dessutom en lägre
    // trumf som bara slås av trumf som ligger SYNLIGA på bordet (♥AKT bakom
    // bordets ♥J874) drar jag inte topparna — då blir bordets honnör stick över
    // min lägre trumf. Väntar jag måste spelföraren själv röra färgen.
    const trump = state.trump
    const vantaMedTrumf = (() => {
      if (!defender || trump === null) return false
      const mina = legal.filter((c) => c.suit === trump)
      const bordets = state.hands[dummyOf(state.contract)].filter((c) => c.suit === trump)
      return mina.some((m) => {
        if (isSureWinner(m, legal, played)) return false
        let hogreUte = 0
        for (let r = rankVal(m.rank) + 1; r < RANK_LOW_TO_HIGH.length; r++) {
          const rank = RANK_LOW_TO_HIGH[r]
          if (played.some((c) => c.suit === trump && c.rank === rank) || mina.some((c) => c.rank === rank)) continue
          if (!bordets.some((c) => c.rank === rank)) return false // en högre trumf sitter dolt → ingen visshet
          hogreUte++
        }
        return hogreUte > 0
      })
    })()
    const safeCash = (defender
      ? cashable.filter(
          (c) => attacked.has(c.suit) || cashable.filter((w) => w.suit === c.suit).length >= 2,
        )
      : cashable
    ).filter((c) => !(vantaMedTrumf && c.suit === trump))
    // OBS (speldiagnosen runda 6, 2026-09-01): en kandidatregel som lät
    // trumfdragningsplanen välja kortet här (lågt mot partnerns
    // honnörskombination i stället för toppcash, frö 20260758) byggdes,
    // MÄTTES och FÖRKASTADES — den hjälpte sitt frö men stjälpte tre andra
    // givar (20260741/20260773/20260733): masken kräver positionell kunskap
    // som tumregeln ärligt inte har. Detalj: docs/bot-hjarna.md runda 6.
    if (safeCash.length > 0) {
      return { card: unblockLead(state, seat, highest(safeCash)), reason: tx({ sv: 'Jag är inne och cashar en säker vinnare – inget högre kort är kvar i färgen.', en: 'I am on lead and cash a sure winner – no higher card is left in the suit.' }) }
    }
    // Spelförarsidan utan säker cash: utveckla en SOLID honnörssekvens (felrapport
    // #49) i stället för att öppningsleda ur längsta färgen in i motståndarna.
    if (!defender) {
      const seq = continueEstablishSequence(state, seat, legal)
      if (seq) return seq
    }
    // Felrapport #96 (ägarbeslut 2026-10-06): PARTNERNS LAVINTHAL-SAK lyds. Har
    // partnern sakat och bett om en färg (högt = högsta av de andra, lågt =
    // lägsta, §8.2) spelar jag den när jag är inne — esset först om jag har det
    // ("dra esset och spela sedan ett till"), annars enligt utspelsdoktrinen.
    // Går före fortsättningen av utspelsfärgen: partnern var ju renons i den.
    if (signalsOn) {
      const lav = defenderFollowsPartnerLavinthal(state, seat, legal, true)
      // Felrapport #162: saken lyds inte in i en dubbelrenons (stöld + sak, §8.13)
      // när det finns något annat att spela.
      const gava = defender ? new Set<Suit>([...ruffSluffSuits(state, seat, opts.partnerLength), ...shortHandRuffSuits(state, seat)]) : new Set<Suit>()
      if (lav && !(gava.has(lav.card.suit) && legal.some((k) => !gava.has(k.suit)))) return lav
    }
    // Motspelets utspelfärg (trick 1, om den leddes av vår sida) fortsätts före
    // allt annat – partnerns honnörer sitter ofta bakom den.
    // §8.11 b (felrapport #106): aldrig UPP MOT träkarlens synliga styrka i
    // färgen (bordet spelar sist och håller mästaren + längd) — då fortsätts i
    // stället partnerns senaste bytesfärg, annars faller valet vidare.
    const t1 = state.completedTricks[0]?.cards[0]
    const openingSuit = defender && t1 && side(t1.seat) === side(seat) ? t1.card.suit : null
    // §8.13 (felrapport #117): aldrig en färg till DUBBELRENONS — träkarlen och
    // spelföraren båda renons med trumf kvar = stöld + sak. De färgerna stryks
    // ur fortsättningen OCH ur reservutspelen nedan (finns något annat att spela).
    // §8.13 b (felrapport #134): detsamma när träkarlen är renons med KORT
    // trumf (högst tre) — ett kort till där ger en stöld på korta trumfhanden,
    // vare sig spelföraren har färgen kvar eller inte.
    const dubbelrenons = defender ? ruffSluffSuits(state, seat, opts.partnerLength) : new Set<Suit>()
    const kortStold = defender ? shortHandRuffSuits(state, seat) : new Set<Suit>()
    const utanDubbelrenons = legal.filter((c) => !dubbelrenons.has(c.suit) && !kortStold.has(c.suit))
    const bytt = dubbelrenons.size + kortStold.size > 0 && utanDubbelrenons.length > 0 && utanDubbelrenons.length < legal.length
    const pool = bytt ? utanDubbelrenons : legal
    const dubbelrenonsText = !bytt
      ? ''
      : dubbelrenons.size > 0
        ? tx({
          sv:
            `Jag byter färg: både träkarlen och spelföraren är renons i ${[...dubbelrenons].map((s) => SUIT_GLYPH[s]).join('/')}, ` +
            'så ett kort till där ger dem stöld på ena handen och sak på den andra (dubbelrenons, §8.13). ',
          en:
            `I switch suits: both dummy and declarer are void in ${[...dubbelrenons].map((s) => SUIT_GLYPH[s]).join('/')}, ` +
            'so another card there gives them a ruff in one hand and a discard in the other (ruff and discard, §8.13). ',
        })
        : tx({
          sv:
            `Jag byter färg: träkarlen är renons i ${[...kortStold].map((s) => SUIT_GLYPH[s]).join('/')} och har kort trumf, ` +
            'så ett kort till där ger spelföraren en stöld på korta trumfhanden (§8.13). ',
          en:
            `I switch suits: dummy is void in ${[...kortStold].map((s) => SUIT_GLYPH[s]).join('/')} and has short trumps, ` +
            'so another card there gives declarer a ruff in the short trump hand (§8.13). ',
        })
    let attackSuit: Suit | null = null
    let attackReason = tx({ sv: 'Jag fortsätter motspelets utspelfärg (§8) – vi bygger vidare på den i stället för att öppna en ny färg åt spelföraren.', en: "I continue our side's opening-lead suit (§8) – we keep building on it instead of opening a new suit for declarer." })
    // §8.11 a, tillägg (felrapport #202): vinner bordet utspelsfärgen vad jag än
    // lägger, och partnern har själv bytt färg, spelar jag partnerns bytesfärg
    // i stället för att skänka bordet sticket.
    const bordetTar = (farg: Suit) => {
      const k = pool.filter((c) => c.suit === farg)
      return k.length > 0 && dummyWinsWhateverILead(state, seat, k)
    }
    const bytesfarg = openingSuit !== null ? partnerSwitchSuit(state, seat, openingSuit) : null
    let viaBytesfarg = false
    if (
      openingSuit !== null && bordetTar(openingSuit) && bytesfarg !== null && pool.some((c) => c.suit === bytesfarg) &&
      !leadsUpToDummyStrength(state, seat, bytesfarg)
    ) {
      attackSuit = bytesfarg
      viaBytesfarg = true
      attackReason = tx({
        sv:
          'Jag fortsätter INTE utspelsfärgen: träkarlen spelar näst och hans kort där slår allt jag har, så sticket ' +
          'vore bordets vad jag än lägger (§8.11). Partnern har bytt färg – jag spelar partnerns bytesfärg i stället.',
        en:
          'I do NOT continue the lead suit: dummy plays next and its cards there beat everything I have, so the trick ' +
          "would be dummy's whatever I play (§8.11). Partner has switched suits – I play partner's switch suit instead.",
      })
    } else if (openingSuit !== null && pool.some((c) => c.suit === openingSuit)) {
      if (!leadsUpToDummyStrength(state, seat, openingSuit)) attackSuit = openingSuit
      else {
        const byte = partnerSwitchSuit(state, seat, openingSuit)
        if (byte !== null && pool.some((c) => c.suit === byte) && !leadsUpToDummyStrength(state, seat, byte)) {
          attackSuit = byte
          attackReason = tx({
            sv:
              'Jag fortsätter INTE utspelsfärgen: träkarlen spelar sist och har färgens mästare med längd, så varje kort ' +
              'där går rakt upp i bordets styrka (§8.11). Jag spelar partnerns bytesfärg i stället.',
            en:
              'I do NOT continue the lead suit: dummy plays last and holds the master card with length, so every card ' +
              "there runs straight into dummy's strength (§8.11). I play partner's switch suit instead.",
          })
        }
      }
    }
    // §8.5 (ägarbeslut 2026-11-24): partnern AVSKRÄCKTE mitt utspel. I
    // trumfkontrakt byter jag färg direkt; i sang bara efter ett honnörsutspel
    // (kungen från K-D-10-x in i ess-knekt) — en hacka från min långa färg
    // fortsätts ändå, längden ger sticken. Men jag läser bordet först: sitter
    // träkarlens honnör ENSAM kvar under min topp tar jag den.
    // I sang byter jag dessutom bara när ett kort till KAN skänka ett stick:
    // när det finns en lucka mellan mina två högsta kort (K-D-10 — knekten är
    // ute). Är färgen TÄT i toppen (D-kn kvar, eller D-9-8 med knekt och tia
    // spelade) kostar fortsättningen inget och färgen drivs vidare.
    const tatITopp = (() => {
      if (openingSuit === null) return false
      const mina = legal.filter((c) => c.suit === openingSuit).sort((a, b) => rankVal(b.rank) - rankVal(a.rank))
      if (mina.length < 2) return false
      for (let r = rankVal(mina[1].rank) + 1; r < rankVal(mina[0].rank); r++) {
        const rank = RANK_LOW_TO_HIGH[r]
        if (!played.some((c) => c.suit === openingSuit && c.rank === rank)) return false
      }
      return true
    })()
    if (
      signalsOn &&
      openingSuit !== null &&
      attackSuit === openingSuit &&
      t1!.seat === seat &&
      (state.trump !== null || (rankVal(t1!.card.rank) >= rankVal('10') && !tatITopp)) &&
      partnerAvskrackteUtspelet(state, seat)
    ) {
      const mina = legal.filter((c) => c.suit === openingSuit)
      const bordet = state.hands[dummyOf(state.contract)].filter((c) => c.suit === openingSuit)
      const topp = highest(mina)
      if (
        bordet.length === 1 &&
        rankVal(bordet[0].rank) >= rankVal('J') &&
        rankVal(topp.rank) > rankVal(bordet[0].rank) &&
        isSureWinner(topp, legal, played)
      ) {
        return {
          card: topp,
          reason: tx({
            sv:
              'Partnern avskräckte mitt utspel (lade sitt lägsta kort), men träkarlens honnör sitter ensam kvar i ' +
              'färgen – jag tar den med min topp innan jag byter färg (§8.5).',
            en:
              "Partner discouraged my lead (played the lowest card), but dummy's honor is now alone in " +
              'the suit – I take it with my top card before I switch (§8.5).',
          }),
        }
      }
      const byte = bytesfargEfterAvskrackning(state, seat, pool, openingSuit, opts.motstandarfarger ?? [])
      if (byte !== null) {
        attackSuit = byte.suit
        const vart =
          byte.varfor === 'sekvens'
            ? tx({ sv: ' Jag väljer ett säkert spel: toppen av min sekvens.', en: ' I choose a safe play: the top of my sequence.' })
            : byte.varfor === 'igenom'
              ? tx({ sv: ' Jag spelar igenom träkarlens honnörer, mot partnern som sitter över dem.', en: " I lead through dummy's honors, toward partner who sits over them." })
              : byte.varfor === 'svaghet'
                ? tx({ sv: ' Jag spelar upp mot träkarlens svaghet.', en: " I lead up to dummy's weakness." })
                : ''
        attackReason =
          (state.trump !== null
            ? tx({
              sv:
                'Partnern avskräckte mitt utspel (lade sitt lägsta kort): ingen dam och ingen kort färg där, så färgen ' +
                'har inget mer att ge. Jag byter färg direkt (§8.5).',
              en:
                'Partner discouraged my lead (played the lowest card): no queen and no shortness there, so the suit ' +
                'has nothing more to give. I switch right away (§8.5).',
            })
            : tx({
              sv:
                'Partnern avskräckte mitt honnörsutspel (lade sitt lägsta kort): spelföraren har honnörerna över mig, och ' +
                'ett kort till i färgen skänker ett stick. Jag byter färg och väntar på att partnern spelar igenom (§8.5).',
              en:
                'Partner discouraged my honor lead (played the lowest card): declarer holds the honors over me, and ' +
                'another card in the suit gives away a trick. I switch and wait for partner to lead through (§8.5).',
            })) +
          vart
      }
    }
    const attack = attackSuit !== null ? legal.filter((c) => c.suit === attackSuit) : []
    if (attack.length > 0) {
      // §8.11 a (felrapport #105): spelar träkarlen näst och slår hans LÄGSTA
      // kort i färgen allt jag har, är sticket bordets vad jag än lägger – lägg
      // lägsta kortet och spara honnören (♥2, inte ♥J, in i ett ensamt ♥A).
      const forlorat = dummyWinsWhateverILead(state, seat, attack)
      return {
        card: forlorat ? lowest(attack) : unblockLead(state, seat, leadFromSuit(attack)),
        reason: forlorat && !(viaBytesfarg && attackSuit === bytesfarg)
          ? tx({
            sv:
              'Jag fortsätter motspelets utspelfärg men lägger lägsta kortet: träkarlen spelar näst och hans kort i ' +
              'färgen slår allt jag har, så sticket är bordets vad jag än lägger – honnören sparas och växer (§8.11).',
            en:
              'I continue our lead suit but play my lowest card: dummy plays next and its cards in ' +
              "the suit beat everything I have, so the trick is dummy's whatever I play – the honor is kept and grows (§8.11).",
          })
          : attackReason,
      }
    }
    // §8.14 (felrapport #134, ägarbeslut 2026-11-25): utspelsfärgen är död
    // (§8.13) och jag har bjudit en egen långfärg. Har jag esset där drar jag
    // det; har jag redan dragit det fortsätter jag färgen med lägsta kortet —
    // partnern kan vara kort och stjäla. Inte om partnern visat renons i trumf.
    if (bytt && state.trump !== null && !shownVoids(state)[PARTNER_SEAT[seat]].has(state.trump)) {
      for (const suit of opts.egnaLangfarger ?? []) {
        if (suit === state.trump) continue
        const mina = pool.filter((c) => c.suit === suit)
        if (mina.length === 0) continue
        const ess = mina.find((c) => c.rank === 'A')
        if (ess) {
          return {
            card: ess,
            reason:
              dubbelrenonsText +
              tx({ sv: `Jag drar esset i min egen bjudna färg (${SUIT_GLYPH[suit]}) och fortsätter sedan färgen: partnern kan vara kort där och få en stöld (§8.14).`, en: `I cash the ace in my own bid suit (${SUIT_GLYPH[suit]}) and then continue the suit: partner may be short there and get a ruff (§8.14).` }),
          }
        }
        const jagLeddeEsset = state.completedTricks.some(
          (t) => t.cards[0].seat === seat && t.cards[0].card.suit === suit && t.cards[0].card.rank === 'A',
        )
        if (jagLeddeEsset) {
          return {
            card: lowest(mina),
            reason: tx({ sv: `Jag fortsätter min egen bjudna färg (${SUIT_GLYPH[suit]}) efter esset: partnern kan vara kort där och stjäla (§8.14).`, en: `I continue my own bid suit (${SUIT_GLYPH[suit]}) after the ace: partner may be short there and ruff (§8.14).` }),
          }
        }
      }
    }
    // Partnerns LÅGA sak (ett tips, ingen order) lyds här: utspelsfärgen hade
    // inget att ge.
    if (signalsOn) {
      const lav = defenderFollowsPartnerLavinthal(state, seat, legal, false)
      if (lav) return lav
    }
    // §8.17 (felrapport #166, 2026-12-18): utspelsfärgen är död (§8.13) och
    // PARTNERN har bjudit en färg (4+ lovade i hand-modellen). Bytet går dit
    // — inte till min egen längsta sidofärg (förr ♦4 från Qxx in i bordets
    // K10xxx, fast partnern klivit in med 2♥ och hjärtern gav två stick till bet).
    // Inte om träkarlen är renons där med trumf kvar (då stjäl bordet).
    if (bytt && state.trump !== null) {
      const lovat = opts.partnerLength ?? {}
      const bord = state.hands[dummyOf(state.contract)]
      for (const suit of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
        if ((lovat[suit] ?? 0) < 4 || suit === state.trump || (opts.motstandarfarger ?? []).includes(suit)) continue
        const mina = pool.filter((c) => c.suit === suit)
        if (mina.length === 0) continue
        if (!bord.some((c) => c.suit === suit) && bord.some((c) => c.suit === state.trump)) continue
        return {
          card: leadFromSuit(mina),
          reason:
            dubbelrenonsText +
            tx({ sv: `Jag byter till partnerns bjudna färg (${SUIT_GLYPH[suit]}): partnern lovade längd där i budgivningen, så det är vår bästa chans till stick (§8.17).`, en: `I switch to partner's bid suit (${SUIT_GLYPH[suit]}): partner promised length there in the auction, so it is our best chance of tricks (§8.17).` }),
        }
      }
    }
    // Speldiagnosen S2 (frö 20260731): trumfled in i en KÄND gaffel undviks —
    // en show-out har placerat all kvarvarande trumf hos en motståndare, över
    // vår topp och minst lika lång. Välj då bland sidofärgerna i stället.
    const nonTrump = state.trump !== null ? pool.filter((c) => c.suit !== state.trump) : []
    if (nonTrump.length > 0 && hopelessTrumpLead(state, seat)) {
      return {
        card: unblockLead(state, seat, chooseLeadCard(nonTrump, state.trump)),
        reason: tx({
          sv:
            'Jag leder INTE trumf: sakningen visade att all kvarvarande trumf sitter samlad ' +
            'bakom oss med toppen över vår – varje trumfvarv skänker ett stick rakt in i den ' +
            'kända gaffeln. Jag spelar en sidofärg i stället.',
          en:
            'I do NOT lead trumps: a discard showed that all the remaining trumps sit together ' +
            'behind us, topping ours – every round of trumps gives away a trick straight into the ' +
            'known tenace. I play a side suit instead.',
        }),
      }
    }
    // Speldiagnosen runda 4: trumfdragningsplanen — vinner vår kombinerade
    // trumf styrkeprovet mot de osedda korten leds trumf (topp av sekvens,
    // annars lågt mot partnerns kombination) tills motståndarnas trumf är slut.
    if (
      state.trump !== null &&
      legal.some((c) => c.suit === state.trump) &&
      shouldDrawTrumps(state, seat)
    ) {
      return {
        card: leadFromSuit(legal.filter((c) => c.suit === state.trump)),
        reason: tx({
          sv:
            'Jag drar trumf: vår samlade trumf vinner styrkeprovet, så motståndarnas trumf ' +
            'ska bort innan de hinner ruffa våra vinnare.',
          en:
            "I draw trumps: our combined trumps are stronger, so the opponents' trumps " +
            'must go before they can ruff our winners.',
        }),
      }
    }
    return {
      card: unblockLead(state, seat, chooseLeadCard(pool, state.trump)),
      reason: bytt
        ? dubbelrenonsText + tx({ sv: 'Jag spelar ut ur min längsta färg bland de övriga – men underleder aldrig ett ess mot ett trumfkontrakt.', en: 'I lead from my longest of the other suits – but never underlead an ace against a suit contract.' })
        : tx({ sv: 'Jag är inne och spelar ut ur min längsta färg – men underleder aldrig ett ess mot ett trumfkontrakt.', en: 'I am on lead and lead from my longest suit – but never underlead an ace against a suit contract.' }),
    }
  }

  const led = state.currentTrick[0].card.suit
  const bestSeat = currentWinner(state.currentTrick, state.trump)
  const bestCard = state.currentTrick.find((pc) => pc.seat === bestSeat)!.card

  // Vid sakning (kan inte följa färg) vaktar spelförarsidan sina hotkort
  // (Steg B1, kast-vakten) – annars gäller gamla "kasta lågt".
  const guardReason = tx({ sv: 'Jag vaktar mina hotkort: sakar ur färgen där vår sida har störst överskott och behåller kort som kan växa till stick.', en: 'I guard my threat cards: I discard from the suit where our side has the most to spare and keep cards that can grow into tricks.' })
  const defenderGuardReason = tx({ sv: 'Jag vaktar min honnör: sakar ur en färg utan skyddsvärd honnör i stället för att blotta t.ex. en dam under motståndarnas ess-kung.', en: "I guard my honor: I discard from a suit with no honor worth protecting instead of baring, say, a queen under the opponents' ace-king." })

  // Partnern leder redan sticket → slösa inte, kasta lågt (ruffa aldrig partnern).
  if (side(bestSeat) === side(seat)) {
    // Fynd T (§8.12, 2026-10-26): partnern ledde en FÖRLORARE mot min renons för
    // stöld — jag stjäl när partnerns kort inte är ett säkert stick och en
    // motståndare spelar efter mig (partnern "vinner" bara tills fjärde hand
    // lägger). Mätningen S9: utan detta sakade stjälhanden (frö 20260764, −2).
    const stjal = declarerRuffsPartnersLoser(state, seat, legal, led, bestCard)
    if (stjal) return stjal
    // …MEN spelförarsidan gömmer sig inte bakom partnerns SLAGBARA kort: kan en
    // motståndare som spelar efter mig gå över, går jag själv upp och vinner
    // billigast (felrapport #48).
    // Fynd B: partnern ledde en hacka mot min korta hand i sang → säkra vinnaren läggs.
    const kortHand = declarerShortHandHonor(state, seat, legal, led)
    if (kortHand) return kortHand
    const winOver = winOverBeatablePartner(state, seat, legal, led, bestCard)
    if (winOver) return winOver
    // Försvararen ser TRÄKARLEN bakom sig och kryper inte ett stick som träkarlen
    // kan gå över (fältfynd 2026-09-13, Bricka 7).
    const seeDummy = defenderWinOverVisibleDummy(state, seat, legal, led, bestCard)
    if (seeDummy) return seeDummy
    // Försvaret spelar tredje hand HÖGT bakom en dold spelförare (felrapport #51 +
    // ägarnoteringen): tar mästaren / pressar honnören i stället för att krypa
    // sticket och skänka bort det gratis.
    const thirdHigh = defenderThirdHandHigh(state, seat, legal, led, bestCard)
    if (thirdHigh) return thirdHigh
    const guarded = guardedDiscard(state, seat, legal)
    if (guarded) return { card: guarded, reason: guardReason }
    const lav = signalsOn ? defenderFirstDiscardSignal(state, seat, legal) : null
    if (lav) return lav
    const defGuard = defenderGuardDiscard(state, seat, legal)
    if (defGuard) return { card: defGuard, reason: defenderGuardReason }
    const signal = signalsOn ? defensiveFollowSignal(state, seat, legal) : null
    if (signal) return signal
    return { card: lowAvoidRuff(legal, state.trump), reason: tx({ sv: 'Partnern vinner redan sticket – jag kastar lågt och ruffar aldrig partnerns stick.', en: "Partner is already winning the trick – I play low and never ruff partner's trick." }) }
  }

  // Andra hand (bara utspelet lagt än så länge, motståndaren leder) → lågt.
  // UNDANTAG (felrapport #12): med LÖPANDE toppvinnare i den ledda färgen
  // (2+ säkra vinnare) finns inget att spara på – gå upp med den billigaste
  // säkra vinnaren i stället för att skänka bort sticket (Väst la ♥8 ur
  // ♥AKQT98 och Nords knekt vann). Ett ENSAMT säkert kort (t.ex. torrt ess)
  // läggs fortfarande lågt – hold-up/andra hand lågt-doktrinen består. Har en
  // kvarvarande spelare visat renons i färgen kan honnören ruffas → lågt.
  if (state.currentTrick.length === 1) {
    const dhu = declarerHoldUp(state, seat, legal, led)
    if (dhu) return dhu
    const sure = legal.filter((c) => c.suit === led && isSureWinner(c, legal, playedCards(state)))
    // Speldiagnosen S0 (frö 20260731): "säker vinnare" räknas mot UTESTÅENDE
    // kort — men kortet som redan ligger i sticket måste också slås, annars
    // slösas en honnör under motståndarens (♣Q föll under utspelad ♣K ur
    // AQ42). Bara vinnare som faktiskt TAR sticket får väljas.
    const tarSticket = sure.filter((c) => beats(c, state.currentTrick[0].card, led, state.trump))
    if (sure.length >= 2 && tarSticket.length > 0) {
      const voids = shownVoids(state)
      const yetToPlay = (['N', 'E', 'S', 'W'] as Seat[]).filter(
        (s) => s !== seat && !state.currentTrick.some((pc) => pc.seat === s),
      )
      const ruffRisk =
        state.trump !== null && led !== state.trump && yetToPlay.some((s) => voids[s].has(led))
      if (!ruffRisk) {
        return {
          card: lowest(tarSticket),
          reason: tx({ sv: 'Löpande toppvinnare i färgen – jag går upp med den billigaste säkra vinnaren i stället för att maska bort sticket.', en: 'Solid top winners in the suit – I go up with the cheapest sure winner instead of finessing the trick away.' }),
        }
      }
    }
    // Speldiagnosen S0 (frö 20260772): SPELFÖRARSIDAN renons i den ledda
    // sidofärgen med trumf kvar → RUFFA lågt i stället för att saka. En trumf
    // vinner per definition sticket här (bara en annan trumf går över), så
    // doktrinen "ruffa bara när det vinner sticket" är uppfylld — sakreglerna
    // slösade i stället bort ess ("vaktar hotkorten") och tappade 5 stick.
    // Försvarets andra hand ändras INTE (partnern kan fortfarande vinna sticket).
    if (side(seat) === side(state.contract.declarer) && state.trump !== null && led !== state.trump) {
      const myTrumps = legal.filter((c) => c.suit === state.trump)
      if (myTrumps.length > 0 && !legal.some((c) => c.suit === led)) {
        // Speldiagnosen runda 4 (tävling 2026-08-11 bricka 1, stick 10): ruffa
        // INTE när den SYNLIGA partnern (fjärde hand) bevisligen vinner sticket
        // ändå — "ruffa aldrig partnerns stick" gäller även spelförarsidan.
        // Ärligt krav: partnerns kort slår utspelskortet OCH varje osett kort i
        // färgen, och motståndaren emellan har inte visat renons (kan inte
        // ruffa framför partnern). Då sakas i stället (vakterna nedan).
        const partner = PARTNER_SEAT[seat]
        const third = PARTNER_SEAT[state.currentTrick[0].seat]
        const seenLed = new Set<Rank>()
        for (const c of playedCards(state)) if (c.suit === led) seenLed.add(c.rank)
        for (const c of state.hands[partner]) if (c.suit === led) seenLed.add(c.rank)
        const unseenLed = ALL_RANKS.filter((r) => !seenLed.has(r))
        const partnerWins =
          !shownVoids(state)[third].has(led) &&
          state.hands[partner].some(
            (c) =>
              c.suit === led &&
              rankVal(c.rank) > rankVal(state.currentTrick[0].card.rank) &&
              unseenLed.every((r) => rankVal(c.rank) > rankVal(r)),
          )
        if (!partnerWins) {
          return {
            card: lowest(myTrumps),
            reason: tx({ sv: 'Jag är renons i den ledda färgen och ruffar lågt – trumfen vinner sticket i stället för att jag sakar bort en vinnare.', en: 'I am void in the led suit and ruff low – the trump wins the trick instead of me discarding a winner.' }),
          }
        }
      }
    }
    // Speldiagnosen runda 4 (tävling 2026-08-11 bricka 8, stick 1): ANDRA hand
    // på spelförarsidan täcker BILLIGT när den synliga partnern (fjärde hand)
    // har boss i den ledda färgen (♦J1084 lägger 8:an på ledd 7:a när partnern
    // håller AK2). Insatsen är gratis: slås täckningen över vinner partnerns
    // boss ändå; slås den inte är sticket vunnet OCH partnerns boss sparad.
    // Vakter: bara ett ÄKTA billigt försök (minst ett osett kort över täckningen
    // — ett ensamt säkert kort läggs fortfarande lågt, hold-up-doktrinen består)
    // och ingen känd renons hos mellanliggande motståndaren (ruffrisk).
    if (side(seat) === side(state.contract.declarer)) {
      const myInLed = legal.filter((c) => c.suit === led)
      const covers = myInLed.filter((c) => rankVal(c.rank) > rankVal(state.currentTrick[0].card.rank))
      if (covers.length > 0) {
        const partner = PARTNER_SEAT[seat]
        const third = PARTNER_SEAT[state.currentTrick[0].seat]
        const ruffRisk =
          state.trump !== null && led !== state.trump && shownVoids(state)[third].has(led)
        const seenLed = new Set<Rank>()
        for (const c of playedCards(state)) if (c.suit === led) seenLed.add(c.rank)
        for (const c of state.hands[seat]) if (c.suit === led) seenLed.add(c.rank)
        for (const c of state.hands[partner]) if (c.suit === led) seenLed.add(c.rank)
        const unseenLed = ALL_RANKS.filter((r) => !seenLed.has(r))
        const cover = lowest(covers)
        const genuineTry = unseenLed.some((r) => rankVal(r) > rankVal(cover.rank))
        const partnerBoss = state.hands[partner].some(
          (c) =>
            c.suit === led &&
            rankVal(c.rank) > rankVal(state.currentTrick[0].card.rank) &&
            unseenLed.every((r) => rankVal(c.rank) > rankVal(r)),
        )
        if (!ruffRisk && genuineTry && partnerBoss) {
          return {
            card: cover,
            reason: tx({
              sv:
                'Andra hand på spelförarsidan: jag täcker billigt – partnern har ändå boss bakom, ' +
                'så kortet kostar inget men kan vinna sticket gratis och sparar partnerns honnör.',
              en:
                "Second hand on declarer's side: I cover cheaply – partner has the boss card behind anyway, " +
                "so the card costs nothing but can win the trick for free and saves partner's honor.",
            }),
          }
        }
      }
    }
    // Speldiagnosen 2026-09-01 (fynd 2, frö 20260826): FÖRSVARETS andra hand är
    // inte blind för bordet. När SPELFÖRAREN leder (träkarlen spelar efter mig,
    // SYNLIG), partnern har VISAT renons i färgen (show-out) och jag har ett
    // kort som slår BÅDE det ledda kortet och bordets bästa kort — då vinner
    // jag sticket GARANTERAT, medan "andra hand lågt" garanterat skänker det
    // (partnern kan inte hjälpa). Allt räknat på ärlig information: spelade
    // kort + synligt bord. Vakter: bara i sang eller när trumfen leds (annars
    // kan renons-partnern ruffa), och bordet måste ha kort i färgen (annars
    // kan bordet ruffa över).
    if (
      side(seat) !== side(state.contract.declarer) &&
      state.currentTrick[0].seat === state.contract.declarer &&
      (state.trump === null || led === state.trump)
    ) {
      const dummy = dummyOf(state.contract)
      const partner = PARTNER_SEAT[seat]
      const dummyInLed = state.hands[dummy].filter((c) => c.suit === led)
      if (dummyInLed.length > 0 && shownVoids(state)[partner].has(led)) {
        const attSla = Math.max(
          rankVal(state.currentTrick[0].card.rank),
          ...dummyInLed.map((c) => rankVal(c.rank)),
        )
        const vinnare = legal.filter((c) => c.suit === led && rankVal(c.rank) > attSla)
        if (vinnare.length > 0) {
          return {
            card: lowest(vinnare),
            reason: tx({
              sv:
                'Andra hand ser bordet: partnern har visat renons och bordets bästa kort vinner ' +
                'annars sticket – jag går upp och tar det garanterade sticket billigast möjligt.',
              en:
                "Second hand sees dummy: partner has shown out and dummy's best card would otherwise " +
                'win the trick – I go up and take the sure trick as cheaply as possible.',
            }),
          }
        }
      }
    }
    const guarded = guardedDiscard(state, seat, legal)
    if (guarded) return { card: guarded, reason: guardReason }
    const lav = signalsOn ? defenderFirstDiscardSignal(state, seat, legal) : null
    if (lav) return lav
    const defGuard = defenderGuardDiscard(state, seat, legal)
    if (defGuard) return { card: defGuard, reason: defenderGuardReason }
    const signal = signalsOn ? defensiveFollowSignal(state, seat, legal) : null
    if (signal) return signal
    return { card: lowAvoidRuff(legal, state.trump), reason: tx({ sv: 'Andra hand lågt – jag sparar honnörerna till senare.', en: 'Second hand low – I save my honors for later.' }) }
  }

  // Tredje/fjärde hand: vinn billigast möjligt om något slår, annars kasta lågt.
  const winners = legal.filter((c) => beats(c, bestCard, led, state.trump))
  if (winners.length > 0) {
    // Holdup (speldiagnosen runda 7): försvaret tar inte esset i första varvet av
    // bordets långa färg utan sidoingång — se `defenderHoldUp`.
    const dHoldUp = declarerHoldUp(state, seat, legal, led)
    if (dHoldUp) return dHoldUp
    const holdUp = defenderHoldUp(state, seat, legal, led)
    if (holdUp) return holdUp
    // Träkarlen spelar EFTER oss (motspel, tredje hand) → öppen information:
    // "billigast" måste hålla även mot bordets bästa svar, annars går bordets
    // hacka över vår (felrapport #1: V slog ♥3 med ♥4, bordets ♥5 vann).
    // Toppar bordet allt vi har gäller gamla regeln (billigaste vinnaren).
    const iAmDefender = side(seat) !== side(state.contract.declarer)
    const dummy = dummyOf(state.contract)
    const dummyPlaysAfterUs = iAmDefender && !state.currentTrick.some((pc) => pc.seat === dummy)
    if (dummyPlaysAfterUs) {
      const dummyInLed = state.hands[dummy].filter((c) => c.suit === led)
      const dummyLegal = dummyInLed.length > 0 ? dummyInLed : state.hands[dummy]
      const holding = winners.filter((c) => !dummyLegal.some((d) => beats(d, c, led, state.trump)))
      if (holding.length > 0) {
        return {
          card: lowest(holding),
          reason: tx({ sv: 'Jag vinner sticket så billigt som möjligt – men högt nog att bordet inte går över.', en: 'I win the trick as cheaply as possible – but high enough that dummy cannot go over.' }),
        }
      }
    }
    // TREDJE HAND HÖGT (§8.6, felrapport #34 + #75): partnern ledde lågt och en
    // DOLD motståndare (spelföraren) spelar EFTER mig. Då duger inte den
    // billigaste vinnaren – han går över den lika billigt (Nord ♥5 → Öst ♥9,
    // felrapport #34; Nords ♥7 föll för Östs dolda ♥J, felrapport #75). Jag tar
    // mästaren / pressar fram hans honnör med min LÄGSTA honnör
    // (`defenderThirdHandHigh` – snålar med sekvensen och behåller en gaffel).
    // Gäller när den öppna TRÄKARLEN redan spelat (dummyPlaysAfterUs=false) – syns
    // bordet efter mig sköts finessvalet av grenen ovan – och även när träkarlen
    // som ANDRA hand SLOG partnerns utspel (bestCard = träkarlens kort, #75).
    // Både i sang och i TRUMF (ägarbeslut 2026-08-18 efter A/B-mätning: den gamla
    // "−1 i trumf, seed 20260761"-noteringen replikerade inte – netto neutralt-
    // till-bättre försvar över 209 trumfgivar; samma regel som partnern-vinner-
    // grenen ovan använder).
    const thirdHigh = defenderThirdHandHigh(state, seat, legal, led, bestCard)
    if (thirdHigh) return thirdHigh
    // Speldiagnosen S2 (frö 20260730): spelförarsidans tredje hand ser båda
    // händerna och följer FÄRGKOMBINATIONEN (t.ex. damen ur Q753 mot KJ982 —
    // inte "billigaste vinnaren" sjuan) när simuleringen är strikt bättre.
    const combo = declarerThirdHandSuitCard(state, seat, winners, led)
    if (combo) {
      return {
        card: combo,
        reason: tx({
          sv:
            'Jag ser båda våra händer och spelar färgkombinationen: det här kortet ger flest ' +
            'stick i färgen totalt – att vinna billigast skulle skänka bort en honnör senare.',
          en:
            'I see both our hands and play the suit combination: this card gives the most ' +
            'tricks in the suit overall – winning as cheaply as possible would give away an honor later.',
        }),
      }
    }
    // Fynd T (§8.12): en STÖLD är ett stick i sig — spelförarsidans tredje hand
    // renons i ledd sidofärg stjäl LÅGT och går inte "upp med toppen" (frö
    // 20260778: ♠J i stället för ♠5 lät motståndarnas ♠T9 växa, −2).
    if (!iAmDefender && state.trump !== null && led !== state.trump && !legal.some((c) => c.suit === led) && winners.every((c) => c.suit === state.trump)) {
      return {
        card: lowest(winners),
        reason: tx({ sv: 'Jag stjäl så billigt som möjligt: trumfen vinner sticket, och mina högre trumf sparas till trumfdragningen (§8.12).', en: 'I ruff as cheaply as possible: the trump wins the trick, and my higher trumps are saved for drawing trumps (§8.12).' }),
      }
    }
    // SPELFÖRARSIDANS TREDJE HAND med en DOLD försvarare bakom (felrapport #104,
    // Dagens tävling 2026-10-10 bricka 2 — ägaren: "denna typ av lågmask ser jag
    // datorn göra ofta, blir sällan bra för dem"): bordets ♦7 ur A74 "vann billigast"
    // över Nords ♦6 men föll för Syds ♦8, som fick in sig och körde klövern. En
    // "lågmask" är ett kort som FLERA osedda kort kan gå över (♦7 mot 8, J och Q).
    // Billigast får bara vara (a) ett säkert stick — alla högre kort sedda — eller
    // (b) en ÄKTA mask mot ett enda saknat kort (♥J ur AJ87 när bara ♥K är ute,
    // frö 20260767; damen ur KQ2 mot esset). Annars går vi upp med toppen (lägsta
    // av likvärdiga). Fjärde hand och motspelet berörs inte.
    if (!iAmDefender && state.currentTrick.length === 2) {
      const ours = [...state.hands[seat], ...state.hands[PARTNER_SEAT[seat]]]
      const played = playedCards(state)
      const seen = (r: Rank) => played.some((c) => c.suit === led && c.rank === r) || ours.some((c) => c.suit === led && c.rank === r)
      const oseddaOver = (c: Card) => RANK_LOW_TO_HIGH.slice(rankVal(c.rank) + 1).filter((r) => !seen(r)).length
      const hallbara = winners.filter((c) => c.suit === led && oseddaOver(c) <= 1)
      if (hallbara.length > 0) {
        const card = lowest(hallbara)
        return {
          card,
          reason: oseddaOver(card) === 0
            ? tx({ sv: 'Spelförarsidans tredje hand: jag vinner med det billigaste kort som försvararen bakom inte kan gå över.', en: "Third hand on declarer's side: I win with the cheapest card the defender behind me cannot beat." })
            : tx({ sv: 'Spelförarsidans tredje hand: äkta mask – bara ett saknat kort kan gå över, så jag masar; en lågmask mot flera osedda kort gör jag aldrig.', en: "Third hand on declarer's side: a genuine finesse – only one missing card can beat it, so I finesse; I never take a deep finesse against several unseen cards." }),
        }
      }
      // Inget hållbart kort: upp med toppen — det LÄGSTA kortet i toppsekvensen.
      const sorted = [...winners].sort((a, b) => rankVal(b.rank) - rankVal(a.rank))
      let top = sorted[0]
      for (let i = 1; i < sorted.length; i++) {
        const between = RANK_LOW_TO_HIGH.slice(rankVal(sorted[i].rank) + 1, rankVal(top.rank))
        if (!between.every(seen)) break
        top = sorted[i]
      }
      return {
        card: top,
        reason: tx({ sv: 'Spelförarsidans tredje hand: inget säkert stick finns – jag går upp med mitt högsta (lägsta av likvärdiga) så försvararen bakom inte vinner billigt.', en: "Third hand on declarer's side: there is no sure trick – I go up with my highest (the lowest of equals) so the defender behind me doesn't win cheaply." }),
      }
    }
    return { card: lowest(winners), reason: tx({ sv: 'Jag vinner sticket så billigt som möjligt.', en: 'I win the trick as cheaply as possible.' }) }
  }
  const guarded = guardedDiscard(state, seat, legal)
  if (guarded) return { card: guarded, reason: guardReason }
  const lav = signalsOn ? defenderFirstDiscardSignal(state, seat, legal) : null
  if (lav) return lav
  const defGuard = defenderGuardDiscard(state, seat, legal)
  if (defGuard) return { card: defGuard, reason: defenderGuardReason }
  const signal = signalsOn ? defensiveFollowSignal(state, seat, legal) : null
  if (signal) return signal
  return { card: lowAvoidRuff(legal, state.trump), reason: tx({ sv: 'Inget av mina kort vinner sticket – jag kastar lågt.', en: 'None of my cards wins the trick – I play low.' }) }
}

/** Väljer ett lagligt kort åt `seat` enligt enkla tumregler. */
export function botCard(state: PlayState, seat: Seat): Card {
  return botCardReasoned(state, seat).card
}

export interface SmartOpts {
  /** Antal Monte-Carlo-sampel per beslut. */
  samples?: number
  /** Nodbudget per DDS-körning (håller webbläsaren responsiv). */
  maxNodes?: number
  /** Max kort kvar i handen för att MC ska köras (annars tumregler). */
  maxCardsForMC?: number
  /** Läs botarnas markeringar in i hand-modellen (markeringar Steg 5). Default på. */
  decodeSignals?: boolean
  /** Slumpkälla för Monte-Carlo-samplingen. Default = Math.random (oförändrat
   *  beteende i appen). Seedas (t.ex. mulberry32) för att återskapa exakt kortval. */
  rng?: () => number
}

/**
 * Adaptiv Monte-Carlo-budget efter hur många kort som är kvar. Uppmätt (riktiga
 * givar, se historiken): DDS-kostnaden växer brant med kortantalet. Ju djupare in
 * i given (färre kort) desto billigare → fler sampel = högre kvalitet. Vid den
 * tänjda kanten (8 kort) skärs sampel/nodbudget ner så en körning stannar run
 * ett par sekunder – acceptabelt eftersom MC nu körs i en webworker (av
 * huvudtråden), aldrig fryser gränssnittet.
 */
export function mcBudget(cardsLeft: number): { samples: number; maxNodes: number } {
  if (cardsLeft <= 6) return { samples: 30, maxNodes: 200_000 }
  if (cardsLeft === 7) return { samples: 24, maxNodes: 150_000 }
  return { samples: 12, maxNodes: 110_000 } // 8 kort (tänjt fönster): bantad budget
}

/**
 * Bottens kortval MED bot-hjärnan (docs/bot-hjarna.md, Steg 3c). Använder
 * Monte-Carlo-DDS (`chooseCardMonteCarlo`) i slutspelet – när given är liten nog
 * att lösas snabbt – och faller annars tillbaka på de ärliga tumreglerna
 * (`botCard`). Hand-modellen seedas ur den verkliga auktionen (`calls`) plus
 * kända renonser från spelet (`shownVoids`). Ingen tjuvkik: modellen och
 * samplingen ser bara ärligt känd information.
 *
 * MC hoppas över (→ tumregler) när:
 *  • det bara finns ett lagligt kort (inget att välja på),
 *  • det är öppningsutspelet (trick 1, motspelet – utspelsdoktrin gäller, §8.3),
 *  • handen är större än `maxCardsForMC` (tidiga, tunga ställningar = för långsamt;
 *    vinsten ligger ändå i slutspelet: stickföring, ingångar, slutkast).
 */
const SUIT_GLYPH: Record<Suit, string> = { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' }

/**
 * §8.7 (felrapport #101 + ägarens hårddragning 2026-10-07): försvararen på
 * utspel tar sin MÄSTARE i en sidofärg i två lägen —
 *  (a) betsticket: exakt ett stick fattas för bet;
 *  (b) träkarlen (öppen) har bara ETT kort kvar i färgen: då är det förbjudet
 *      att spela lågt i färgen från handen — byt färg eller (nio gånger av tio)
 *      ta mästaren; vi tar den. BARA i trumfkontrakt (ägarbeslut 2026-12-04).
 * Ärlig räkning: "mästare" = alla högre kort spelade eller på egen hand
 * (`isSureWinner`), träkarlen kan inte stjäla (följer färg eller saknar trumf),
 * spelföraren är inte renons i färgen medan osedd trumf finns — varken VISAD
 * renons (sakning) eller renons GENOM RÄKNING (felrapport #102, 2026-10-09:
 * alla färgens återstående kort ligger synliga i egen hand + träkarlen → ingen
 * dold hand kan följa färg; spelföraren stjäl). Null = regeln gäller inte (då
 * väger andra regler/Monte-Carlo helheten).
 */
/**
 * ESSET I ANDRA HAND MOT LILLSLAM (felrapport #180, ägarbeslut 2026-12-22):
 * spelföraren leder ur handen mot träkarlen, jag sitter näst med esset, och
 * ALLA honnörer i färgen (K–10) är mina, spelade eller ligger på bordet. Då har
 * spelföraren inget att gissa — att krypa vinner inget stick, det ger bara ett
 * till (Nord kröp med ♥A5 mot bordets ♥KJ104 med damen spelad: 13 stick). Jag
 * tar esset. Finns en osedd honnör (damen dold) står "andra hand lågt" kvar.
 * Bara mot lillslam och aldrig i trumffärgen.
 */
function defenderTakesAceVsSlam(state: PlayState, seat: Seat): CardChoice | null {
  if (state.contract.level !== 6 || state.currentTrick.length !== 1) return null
  const declarer = state.contract.declarer
  if (side(seat) === side(declarer)) return null
  const dummy = dummyOf(state.contract)
  if (state.currentTrick[0].seat !== declarer || NEXT_SEAT[seat] !== dummy) return null
  const led = state.currentTrick[0].card.suit
  if (led === state.trump) return null
  const ess = legalCards(state, seat).find((k) => k.suit === led && k.rank === 'A')
  if (!ess) return null
  const mina = new Set(state.hands[seat].filter((k) => k.suit === led).map((k) => k.rank))
  const bordet = new Set(state.hands[dummy].filter((k) => k.suit === led).map((k) => k.rank))
  const spelade = new Set(playedCards(state).filter((k) => k.suit === led).map((k) => k.rank))
  for (const pc of state.currentTrick) if (pc.card.suit === led) spelade.add(pc.card.rank)
  const honnorer: Rank[] = ['K', 'Q', 'J', '10']
  if (!honnorer.some((r) => bordet.has(r))) return null
  if (honnorer.some((r) => !mina.has(r) && !bordet.has(r) && !spelade.has(r))) return null
  return {
    card: ess,
    reason: tx({
      sv:
        `Mot lillslam tar jag ${SUIT_GLYPH[led]}A nu: alla honnörer i färgen syns eller är spelade, så spelföraren har ` +
        'inget att gissa – att krypa vinner inget, det ger bara bort ett stick till.',
      en:
        `Against a small slam I take ${SUIT_GLYPH[led]}A now: every honor in the suit is visible or played, so declarer has ` +
        'nothing to guess – ducking gains nothing, it only gives away one more trick.',
    }),
  }
}

function defenderCashesSettingTrick(state: PlayState, seat: Seat): CardChoice | null {
  if (state.currentTrick.length !== 0) return null
  const declarer = state.contract.declarer
  if (side(seat) === side(declarer)) return null
  const ours = side(seat) === 'NS' ? state.tricksNS : state.tricksEW
  const forBet = 8 - state.contract.level // stick försvaret behöver för en bet
  const settingTrick = ours === forBet - 1
  const trump = state.trump
  const dummyHand = state.hands[dummyOf(state.contract)]
  const voids = shownVoids(state)
  const played = playedCards(state)
  const mine = state.hands[seat]
  // Felrapport #177 (ägarbeslut 2026-12-22): räcker mina SÄKRA stick till bet
  // tar jag dem — inte bara när exakt ett fattas. Nord var inne med ♠Q och ♥A,
  // försvaret hade tre stick och behövde fem; Monte-Carlo valde ♣J och 3NT gick
  // hem. Samma ärliga räkning som nedan (mästare, ingen stöld) för varje kort.
  const sakraStick = legalCards(state, seat).filter((card) => {
    if (card.suit === trump) return false
    if (!isSureWinner(card, mine, played)) return false
    if (trump === null) return true
    const iBordet = dummyHand.filter((c) => c.suit === card.suit).length
    if (iBordet === 0 && dummyHand.some((c) => c.suit === trump)) return false
    const osedda =
      13 - played.filter((c) => c.suit === card.suit).length - mine.filter((c) => c.suit === card.suit).length - iBordet
    return !((voids[declarer].has(card.suit) || osedda === 0) && unseenTrumpCount(state, seat) > 0)
  })
  if (ours < forBet - 1 && sakraStick.length >= 2 && ours + sakraStick.length >= forBet) {
    const card = sakraStick[0]
    return {
      card,
      reason: tx({
        sv:
          `Mina säkra stick räcker till bet och ${SUIT_GLYPH[card.suit]}${card.rank} är ett av dem – ` +
          'jag tar dem nu, innan spelföraren hinner få sina egna (§8.7).',
        en:
          `My sure tricks are enough to set the contract and ${SUIT_GLYPH[card.suit]}${card.rank} is one of them – ` +
          'I take them now, before declarer gets to cash his own (§8.7).',
      }),
    }
  }
  for (const card of legalCards(state, seat)) {
    if (card.suit === trump) continue
    if (!isSureWinner(card, mine, played)) continue
    const dummyInSuit = dummyHand.filter((c) => c.suit === card.suit).length
    if (trump !== null) {
      const dummyHasTrump = dummyHand.some((c) => c.suit === trump)
      if (dummyInSuit === 0 && dummyHasTrump) continue
      // Spelföraren renons? Visad (sakade i färgen) ELLER räknad: 13 − spelade
      // − mina − träkarlens = 0 osedda kort i färgen (#102: ♦KT65 mot bordets
      // ♦Q4, sju ruter spelade → Väst kan inte ha någon ruter kvar).
      const unseenInSuit =
        13 - played.filter((c) => c.suit === card.suit).length - mine.filter((c) => c.suit === card.suit).length - dummyInSuit
      const declarerVoid = voids[declarer].has(card.suit) || unseenInSuit === 0
      if (declarerVoid && unseenTrumpCount(state, seat) > 0) continue
    }
    const kort = `${SUIT_GLYPH[card.suit]}${card.rank}`
    if (settingTrick) {
      return {
        card,
        reason: tx({
          sv:
            `Ett stick till sätter kontraktet och ${kort} är ett säkert stick – ` +
            'jag tar det nu, innan spelföraren hinner saka bort sin förlorare (§8.7).',
          en:
            `One more trick sets the contract and ${kort} is a sure trick – ` +
            'I take it now, before declarer gets a chance to discard the loser (§8.7).',
        }),
      }
    }
    // (b) gäller bara i TRUMF (ägarbeslut 2026-12-04, frö 20260828): regeln
    // skyddar mot att spelföraren sakar bordets sista kort och stjäl. I sang
    // kan ingen stjäla — där gav "ta esset" ♥A ur A-D framför Syds ♥K, och
    // kungen blev god. Betsticket (a) ovan gäller i alla kontrakt.
    if (dummyInSuit === 1 && trump !== null) {
      return {
        card,
        reason: tx({
          sv:
            `Träkarlen har bara ett kort kvar i färgen och ${kort} är mästaren – jag spelar aldrig lågt ` +
            'i den färgen nu; jag tar sticket medan det går (§8.7).',
          en:
            `Dummy has only one card left in the suit and ${kort} is the master – I never play low ` +
            'in that suit now; I take the trick while I can (§8.7).',
        }),
      }
    }
  }
  return null
}

export function botCardSmartReasoned(
  state: PlayState,
  seat: Seat,
  calls: ResolvedCall[] = [],
  opts: SmartOpts = {},
): CardChoice {
  const choice = botCardSmartBase(state, seat, calls, opts)
  // AVBLOCKERING (ägaren 2026-10-10, bricka 7): efter det vanliga valet räknar
  // enfärgs-lösaren färgen på alla fördelningar budgivningen + spelet tillåter
  // och byter till ett kort i samma färg bara om det aldrig är sämre och ibland
  // bättre (unblock.ts). Öppningsutspelet rörs inte (utspelsdoktrinen, §8.3).
  if (state.completedTricks.length === 0 && state.currentTrick.length === 0) return choice
  if (legalCards(state, seat).length < 2) return choice
  const model = buildHandModel(calls, { voids: shownVoids(state) })
  applyOpeningLeadSignal(model, state, seat, { budstyrt: budstyrtOpeningLead(state, calls) })
  return avblockering(state, seat, choice.card, model) ?? choice
}

/**
 * Felrapport #163 (§8.16): i SANG spelar försvararen tillbaka partnerns
 * långfärg när partnern både LOVAT fem kort eller fler i budgivningen och själv
 * SPELAT färgen. Går före att casha en vinnare i en annan färg — ett ensamt ess
 * dit gör spelförarens kung stor, medan partnerns färg ger flera stick. Två
 * kort kvar: det högsta först (avblockerar); tre eller fler: det lägsta.
 * Ärlig information: egen hand, budgivningen och spelade kort.
 */
function defenderReturnsPartnersLongSuit(state: PlayState, seat: Seat, calls: ResolvedCall[]): CardChoice | null {
  if (state.currentTrick.length !== 0 || state.trump !== null || calls.length === 0) return null
  if (side(seat) === side(state.contract.declarer)) return null
  const partner = PARTNER_SEAT[seat]
  const lovat = buildHandModel(calls, {})[partner].length
  const voids = shownVoids(state)
  for (let i = state.completedTricks.length - 1; i >= 0; i--) {
    const first = state.completedTricks[i].cards[0]
    if (!first || first.seat !== partner) continue
    const suit = first.card.suit
    if (lovat[suit].min < 5 || voids[partner].has(suit)) continue
    const mina = state.hands[seat].filter((k) => k.suit === suit)
    if (mina.length === 0 || leadsUpToDummyStrength(state, seat, suit)) continue
    const card = mina.length <= 2 ? highest(mina) : lowest(mina)
    return {
      card,
      reason: tx({
        sv: `Partnern har visat minst fem ${SUIT_GLYPH[suit]} i budgivningen och spelat färgen själv – jag spelar den tillbaka i stället för att öppna en annan färg.`,
        en: `Partner has shown at least five ${SUIT_GLYPH[suit]} in the auction and led the suit – I return it instead of opening another suit.`,
      }),
    }
  }
  return null
}

export function botCardSmartBase(
  state: PlayState,
  seat: Seat,
  calls: ResolvedCall[],
  opts: SmartOpts,
): CardChoice {
  const legal = legalCards(state, seat)
  if (legal.length === 1) return { card: legal[0], reason: tx({ sv: 'Bara ett lagligt kort att spela.', en: 'Only one legal card to play.' }) }

  const openingLead = state.completedTricks.length === 0 && state.currentTrick.length === 0
  const cardsLeft = state.hands[seat].length
  const maxCards = opts.maxCardsForMC ?? 8
  if (openingLead) {
    // Hål A+G: budstyrt utspel (bara här – botCardReasoned/botCard är budblinda).
    // Bara motspelaren leder ut; och bara när auktionen faktiskt visar någon färg.
    const defender = side(seat) !== side(state.contract.declarer)
    if (defender && calls.length > 0) {
      const info = analyzeAuctionForLead(calls, seat)
      // Slam i sang: passivt utspel, om inte partnern bjudit en färg jag håller.
      const harPartnerfarg = info.partnerSuits.some((su) => legal.some((k) => k.suit === su))
      if (state.trump === null && state.contract.level >= 6 && !harPartnerfarg) return passivtSlamutspel(legal)
      if (info.partnerSuits.length > 0 || info.oppSuits.length > 0) {
        const choice = openingLeadWithAuction(legal, state.trump, info)
        return { card: unblockLead(state, seat, choice.card), reason: choice.reason }
      }
    }
    return botCardReasoned(state, seat)
  }
  // Felrapport #101 (2026-10-07, §8.7): behöver försvaret EXAKT ett stick till
  // för bet och jag har ett SÄKERT stick på utspel — ta det nu. Monte-Carlo
  // röstade på ♥7 (double-dummy lika bra, men bygger på att spelföraren inte
  // kan undkomma sin klöverförlorare) och ibland på en låg klöver (−1); en
  // människa tar betsticket när det finns: "sista chansen" innan det sakas bort.
  const cash = defenderCashesSettingTrick(state, seat)
  if (cash) return cash
  // §8.13 c (felrapport #192): ofarlig dubbelrenons hellre än att öppna
  // spelförarens enda sidofärg. Bot-hjärnan ser korten som likvärdiga (facit med
  // öppna kort gissar alltid rätt), så räkningen avgör före omröstningen.
  if (state.currentTrick.length === 0 && state.trump !== null && side(seat) !== side(state.contract.declarer)) {
    const lovat = buildHandModel(calls, {})[PARTNER_SEAT[seat]].length
    const ofarlig = harmlessRuffSluffLead(state, seat, legal, { spades: lovat.spades.min, hearts: lovat.hearts.min, diamonds: lovat.diamonds.min, clubs: lovat.clubs.min })
    if (ofarlig) return ofarlig
  }
  const slamess = defenderTakesAceVsSlam(state, seat)
  if (slamess) return slamess
  // Felrapport #163: partnerns bjudna OCH spelade långfärg i sang spelas tillbaka.
  const tillbaka = defenderReturnsPartnersLongSuit(state, seat, calls)
  if (tillbaka) return tillbaka

  if (cardsLeft > maxCards) {
    // §8.13: tumregeln är budblind, men renons GENOM RÄKNING behöver partnerns
    // lovade längd — bara den raden ur hand-modellen skickas med (försvarare på utspel).
    // §8.5: motståndarnas bjudna färger följer med, så att ett färgbyte efter
    // partnerns avskräckning hellre går till en objuden färg.
    const paUtspel = state.currentTrick.length === 0 && calls.length > 0 && side(seat) !== side(state.contract.declarer)
    const motstandarfarger = paUtspel ? analyzeAuctionForLead(calls, seat).oppSuits : []
    if (paUtspel && state.trump !== null) {
      const modell = buildHandModel(calls, {})
      const lovat = modell[PARTNER_SEAT[seat]].length
      const eget = modell[seat].length
      // Egen bjuden långfärg: budet lovade färgen (4+ i modellen; inklivets regel
      // ger 5+) OCH jag hade själv fem kort eller fler där från början.
      const minaSpelade = state.completedTricks.flatMap((t) => t.cards).filter((pc) => pc.seat === seat)
      const franBorjan = (su: Suit) =>
        state.hands[seat].filter((k) => k.suit === su).length + minaSpelade.filter((pc) => pc.card.suit === su).length
      const egnaLangfarger = (['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]).filter(
        (su) => eget[su].min >= 4 && franBorjan(su) >= 5,
      )
      return botCardReasoned(state, seat, {
        partnerLength: { spades: lovat.spades.min, hearts: lovat.hearts.min, diamonds: lovat.diamonds.min, clubs: lovat.clubs.min },
        motstandarfarger,
        egnaLangfarger,
      })
    }
    return botCardReasoned(state, seat, { motstandarfarger })
  }

  // Felrapport #89 (2026-09-28): FJÄRDE hand i försvaret när partnern REDAN
  // vinner sticket. Att gå över partnerns vinnare är rätt bara som AVBLOCKERING
  // (kort hand, t.ex. Kx, som annars fastnar under partnerns LÅNGA färg). Det
  // kräver att partnern faktiskt VISAT längd — öppningsutspelet i sang. Har
  // spelföraren själv angripit färgen (ledde ♦A sedan ♦2 ur handen) är längden
  // hans, och att "avblockera" skänker honom färgen: Nord ♦K6 över Syds
  // vinnande ♦Q (bricka 10) gjorde Östs ♦T98 goda. Monte-Carlo med 8–12 sampel
  // kan råka ge partnern längden (hand-modellen läser inte spelförarens
  // färgval) och rösta på kungen — människoregeln går före: kryp, om inte
  // partnern ledde ut i färgen (då får MC väga avblockeringen).
  if (state.currentTrick.length === 3 && side(seat) !== side(state.contract.declarer)) {
    const winner = currentWinner(state.currentTrick, state.trump)
    const led = state.currentTrick[0].card.suit
    const mineInLed = state.hands[seat].filter((c) => c.suit === led)
    const opening = state.completedTricks[0]?.cards[0] ?? state.currentTrick[0]
    const partnerShowedLength = state.trump === null && opening.seat === PARTNER_SEAT[seat] && opening.card.suit === led
    if (winner === PARTNER_SEAT[seat] && mineInLed.length > 0 && (mineInLed.length >= 3 || !partnerShowedLength)) {
      return {
        card: lowest(mineInLed),
        reason: tx({ sv: 'Partnern vinner redan sticket och jag är sist – jag går inte över partnerns vinnare (avblockering bara när partnern visat längd i färgen), så jag kryper.', en: "Partner is already winning the trick and I am last – I don't overtake partner's winner (I unblock only when partner has shown length in the suit), so I duck." }),
      }
    }
  }

  // Felrapport #154: saken blottar aldrig en färg där jag håller jämna steg med
  // bordets långfärg. Monte-Carlo såg korten som likvärdiga och lät det lägsta gå.
  const langd = defenderKeepsLengthWithDummy(state, seat, legal)
  if (langd) return langd

  const model = buildHandModel(calls, { voids: shownVoids(state) })
  // Signalavkodning (pt 50): skärp modellen med det öppningsutspelet avslöjar
  // (längd + ev. touchérande honnör), sett ur den agerande platsens synvinkel.
  applyOpeningLeadSignal(model, state, seat, { budstyrt: budstyrtOpeningLead(state, calls) })
  // Markeringar Steg 5: läs botarnas attitydmarkeringar under spelets gång.
  if (opts.decodeSignals !== false) applySignalReads(model, state, seat)
  const budget = mcBudget(cardsLeft)
  const choice = chooseCardMonteCarlo(state, seat, model, {
    samples: opts.samples ?? budget.samples,
    maxNodes: opts.maxNodes ?? budget.maxNodes,
    rng: opts.rng,
  })
  if (!choice) return botCardReasoned(state, seat)
  // Felrapport #162: §8.13 gäller även sent i given. Röstar bot-hjärnan på en
  // färg till dubbelrenons (stöld + sak) och det finns något annat att spela,
  // får tumregeln välja — den stryker de färgerna.
  if (state.currentTrick.length === 0 && state.trump !== null && side(seat) !== side(state.contract.declarer)) {
    const lovat = buildHandModel(calls, {})[PARTNER_SEAT[seat]].length
    const partnerLength = { spades: lovat.spades.min, hearts: lovat.hearts.min, diamonds: lovat.diamonds.min, clubs: lovat.clubs.min }
    const gava = new Set<Suit>([...ruffSluffSuits(state, seat, partnerLength), ...shortHandRuffSuits(state, seat)])
    if (gava.has(choice.card.suit) && legal.some((k) => !gava.has(k.suit))) {
      return botCardReasoned(state, seat, { partnerLength, motstandarfarger: analyzeAuctionForLead(calls, seat).oppSuits })
    }
  }
  // Avblockning gäller även bot-hjärnans val: på lead får ett stickekvivalent
  // DDS-kort aldrig krossa en synlig singel-honnör hos medspelaren (felrapport #17).
  const card = state.currentTrick.length === 0 ? unblockLead(state, seat, choice.card) : choice.card
  return {
    card,
    reason: tx({
      sv:
        `Bot-hjärnan tänkte som en expert: jag delade ut ${choice.samples} troliga lägen (utifrån ` +
        `budgivningen och korten som fallit) och spelade igenom dem – det här kortet gav flest stick i snitt.`,
      en:
        `The bot brain thought like an expert: I dealt ${choice.samples} likely layouts (based on ` +
        `the auction and the cards played so far) and played them all out – this card took the most tricks on average.`,
    }),
  }
}

/**
 * LIKA LÅNG SOM BORDET (felrapport #154, §8.15): en försvarare som sakar
 * behåller lika många kort som träkarlen i en färg där träkarlen har tre kort
 * eller fler och jag kan slå träkarlens lägsta — annars blir bordets sista kort
 * ett stick. Ärlig syn: egen hand + träkarlen. Gäller bara när jag har exakt
 * lika många kort som bordet i färgen (är jag redan kortare är loppet kört, är
 * jag längre har jag ett kort över) och det finns en annan färg att saka ur.
 * Ur den andra färgen går det lägsta kortet; är det färgens högsta ospelade
 * kort (en mästare) avstår regeln och Monte-Carlo får väga. null = gäller inte.
 */
function defenderKeepsLengthWithDummy(state: PlayState, seat: Seat, legal: Hand): CardChoice | null {
  if (side(seat) === side(state.contract.declarer)) return null
  if (state.currentTrick.length === 0) return null
  const led = state.currentTrick[0].card.suit
  if (legal.some((c) => c.suit === led)) return null // följer färg
  if (state.trump !== null && legal.some((c) => c.suit === state.trump)) return null // kan stjäla → andra regler
  const bordet = state.hands[dummyOf(state.contract)]
  const min = state.hands[seat]
  const i = (hand: Hand, su: Suit) => hand.filter((c) => c.suit === su)
  const skyddad = (su: Suit) => {
    const b = i(bordet, su)
    const m = i(min, su)
    return b.length >= 3 && m.length === b.length && Math.max(...m.map((c) => rankVal(c.rank))) > Math.min(...b.map((c) => rankVal(c.rank)))
  }
  const skyddade = (['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]).filter(skyddad)
  if (skyddade.length === 0) return null
  const fria = legal.filter((c) => !skyddade.includes(c.suit))
  if (fria.length === 0) return null
  const kort = lowest(fria)
  const played = playedCards(state)
  const mastare = !RANK_LOW_TO_HIGH.slice(rankVal(kort.rank) + 1).some((r) => !played.some((p) => p.suit === kort.suit && p.rank === r))
  if (mastare) return null
  const su = skyddade[0]
  return {
    card: kort,
    reason: tx({
      sv: `Jag sakar inte ur ${SUIT_NAME[su]}: bordet har ${i(bordet, su).length} kort kvar där och jag behöver lika många för att bordets sista kort inte ska bli ett stick. Jag sakar ur en annan färg.`,
      en: `I do not discard from ${SUIT_NAME_EN[su]}: dummy has ${i(bordet, su).length} cards left there and I need as many, or dummy's last card becomes a trick. I discard from another suit.`,
    }),
  }
}

/**
 * Sant om `botCardSmartReasoned` skulle köra Monte-Carlo (tung, sekunder) för det
 * här läget – i motsats till en direkt tumregel (öppningsutspel / ett lagligt kort
 * / över MC-fönstret). Gränssnittet använder detta för att avgöra om draget ska
 * räknas i en webworker (av huvudtråden) med en "tänker …"-indikator.
 */
export function usesMonteCarlo(state: PlayState, seat: Seat, opts: SmartOpts = {}): boolean {
  if (legalCards(state, seat).length <= 1) return false
  const openingLead = state.completedTricks.length === 0 && state.currentTrick.length === 0
  const maxCards = opts.maxCardsForMC ?? 8
  return !openingLead && state.hands[seat].length <= maxCards
}

/** Bottens kortval MED bot-hjärnan (docs/bot-hjarna.md, Steg 3c). Se `botCardSmartReasoned`. */
export function botCardSmart(
  state: PlayState,
  seat: Seat,
  calls: ResolvedCall[] = [],
  opts: SmartOpts = {},
): Card {
  return botCardSmartReasoned(state, seat, calls, opts).card
}
