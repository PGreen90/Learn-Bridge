// Punkt 26: försvar mot konventionella och svaga öppningar, systembok §7.6.
//
//   defendStrongClub – Mathe mot stark 1♣ (X = båda hf, 1NT = båda minorer)
//   defendWeakTwo    – mot svaga tvåor (takeout X, 2NT 15–18, cue stark, naturligt)
//   defendMulti      – mot Multi 2♦ (X stark 13+, 2NT 15–18, 2♥/2♠ naturligt)
//   defendPreempt    – mot deras spärr 3-läget+ (takeout X, 3NT, cue, naturligt)

import type { Hand, Suit } from '../../types/bridge'
import { hcp, isBalanced, lengths } from './hand'
import { startingPoints } from './evaluation'
import type { ResponseResult } from './responses'
import { hasStopper } from './overcalls'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SUIT_OF_LETTER: Record<string, Suit> = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const rankIdx = (s: Suit) => RANK_ORDER.indexOf(s)

function longestOther(len: Record<Suit, number>, their: Suit, min: number): Suit | null {
  let best: Suit | null = null
  for (const s of RANK_ORDER) {
    if (s === their || len[s] < min) continue
    if (best === null || len[s] > len[best] || (len[s] === len[best] && rankIdx(s) > rankIdx(best))) best = s
  }
  return best
}

/** Är handen en upplysningsdubbling mot deras färg (`their`)? kort + stöd + styrka.
 *  `maxTheir` = max antal kort i deras färg (2 i direkt sits; 3 i balansering
 *  mot en svag tvåa — offshape-X i utpassningsläget, fix 5a). */
function isTakeout(hand: Hand, their: Suit, minHcp: number, maxTheir = 2): boolean {
  const len = lengths(hand)
  const unbid = RANK_ORDER.filter((s) => s !== their)
  return len[their] <= maxTheir && unbid.every((s) => len[s] >= 3) && hcp(hand) >= minHcp
}

/** Mathe mot stark (konstgjord) 1♣. §7.6. */
export function defendStrongClub(hand: Hand): ResponseResult {
  const len = lengths(hand)
  if (len.hearts >= 4 && len.spades >= 4) {
    return { call: 'X', rule: 'Mathe X (högfärger)', explanation: tx({ sv: 'båda högfärgerna (4-4+) → X.', en: 'both majors (4-4+) → X.' }) }
  }
  if (len.clubs >= 4 && len.diamonds >= 4) {
    return { call: '1NT', rule: 'Mathe 1NT (minorer)', explanation: tx({ sv: 'båda minorerna (4-4+) → 1NT.', en: 'both minors (4-4+) → 1NT.' }) }
  }
  // Naturligt inkliv med en 5+ färg (klöver är deras konstgjorda färg).
  const suit = longestOther(len, 'clubs', 5)
  if (suit && hcp(hand) >= 8) {
    const lvl = rankIdx(suit) > rankIdx('clubs') ? 1 : 2
    return { call: `${lvl}${BID[suit]}`, rule: 'naturligt inkliv', explanation: tx({ sv: `8+ hp med 5+ ${SYM[suit]} → ${lvl}${SYM[suit]} (naturligt).`, en: `8+ HCP with 5+ ${SYM[suit]} → ${lvl}${SYM[suit]} (natural).` }) }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen Mathe-hand → pass.', en: 'no Mathe hand → Pass.' }) }
}

/**
 * Mot motståndarnas svaga tvåöppning (`theirSuit` på 2-läget). §7.6.
 * `takeoutFloor` = HP-golvet för upplysningsdubblingen (ägarbeslut 2026-07-04:
 * 12 ej sårbar / 13 sårbar direkt, 10 i balansering).
 * `balancing` (fix 5a, "låna en kung" i utpassningsläget — 2♥–P–P–P såldes):
 *   - takeout-X tillåter 3 kort i deras färg (offshape-X; golvet 10 står kvar),
 *   - naturligt inkliv som ryms på 2-LÄGET från 7 hp (10 − lånad kung),
 *   - 2NT = 12–15 med stopp (lånad kung från direkta 15–18).
 * Cue-kravet (15+, 5-5) är oförändrat — det vilar på form, inte lånat utrymme.
 * TAKET (etapp 6 hål 3, 2026-07-27): fönstren hade inget utlopp uppåt — en
 * balanserad 21-poängare passade ut 2♦ (frö 20260767). Nu:
 *   - 3NT till spel: balanserad 19+ (balansering 16+, lånad kung) med stopp,
 *     eller stark 6+ minor (två av topp-3-honnörerna) med stopp från 15,
 *   - 17+ som inte ryms i något fönster → X (sälj aldrig given).
 */
export function defendWeakTwo(hand: Hand, theirSuit: Suit, takeoutFloor = 12, balancing = false): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)

  // Cue (stark/Michaels-aktig): 5-5 i två sidofärger OCH en genuint stark hand.
  // Ägarbeslut 2026-07-04 (felrapport #18): golv 15 hp – budet är krav och tvingar
  // partnern upp på 3-läget, så en svag 5-5-hand (som förr cue-bjöd på 6 hp och
  // sedan spelade cuet dubblat) får aldrig göra det. Svaga tvåfärgshänder passar
  // eller inkliver naturligt i stället.
  const twoLongOther = RANK_ORDER.filter((s) => s !== theirSuit && len[s] >= 5)
  if (twoLongOther.length >= 2 && p >= 15) {
    return { call: `3${BID[theirSuit]}`, rule: 'cue (stark tvåfärg)', explanation: tx({ sv: `15+ hp, 5-5 i ${SYM[twoLongOther[0]]}+${SYM[twoLongOther[1]]} → cue ${SYM[theirSuit]} (stark tvåfärg, krav).`, en: `15+ HCP, 5-5 in ${SYM[twoLongOther[0]]}+${SYM[twoLongOther[1]]} → cuebid ${SYM[theirSuit]} (strong two-suiter, forcing).` }) }
  }
  // 2NT-inkliv: 15–18 balanserad med stopp (balansering: 12–15 — lånad kung).
  const ntFloor = balancing ? 12 : 15
  const ntCeil = balancing ? 15 : 18
  if (isBalanced(hand) && p >= ntFloor && p <= ntCeil && hasStopper(hand, theirSuit)) {
    return { call: '2NT', rule: `2NT-inkliv (${ntFloor}–${ntCeil})`, explanation: tx({ sv: `Balanserad (${ntFloor}–${ntCeil} hp) med stopp → 2NT-inkliv.`, en: `Balanced (${ntFloor}–${ntCeil} HCP) with a stopper → 2NT overcall.` }) }
  }
  // Upplysningsdubbling (takeout). I balansering räcker ≤3 kort i deras färg.
  // Ligger FÖRE 3NT-taket: kan handen dubbla (kort i deras färg) är X:et mer
  // flexibelt även med 19+ — 3NT är utloppet för händer med LÄNGD i deras färg.
  if (isTakeout(hand, theirSuit, takeoutFloor, balancing ? 3 : 2)) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `${takeoutFloor}+ hp, korthet i ${SYM[theirSuit]}, stöd i övriga → X.`, en: `${takeoutFloor}+ HCP, short in ${SYM[theirSuit]}, support for the other suits → X.` }) }
  }
  // 3NT till spel (TAKET, etapp 6 hål 3): balanserad över 2NT-fönstret med
  // stopp, eller en stark 6+ minor (två topphonnörer = spelkälla) med stopp.
  const ntGameFloor = balancing ? 16 : 19
  const strongMinor = (['clubs', 'diamonds'] as Suit[]).find(
    (s) =>
      s !== theirSuit &&
      len[s] >= 6 &&
      hand.filter((c) => c.suit === s && (c.rank === 'A' || c.rank === 'K' || c.rank === 'Q')).length >= 2,
  )
  if (hasStopper(hand, theirSuit) && ((isBalanced(hand) && p >= ntGameFloor) || (strongMinor && p >= 15))) {
    const why = strongMinor && !(isBalanced(hand) && p >= ntGameFloor)
      ? { sv: `stark 6+ ${SYM[strongMinor]} (spelkälla) och stopp i ${SYM[theirSuit]}`, en: `strong 6+ ${SYM[strongMinor]} (source of tricks) and a stopper in ${SYM[theirSuit]}` }
      : { sv: `balanserad med stopp i ${SYM[theirSuit]}`, en: `balanced with a stopper in ${SYM[theirSuit]}` }
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `${why.sv} → 3NT till spel.`, en: `${why.en} → 3NT to play.` }) }
  }
  // Naturligt inkliv med en 5+ färg (balansering: 2-lägesbud redan från 7 hp).
  const suit = longestOther(len, theirSuit, 5)
  if (suit) {
    const lvl = rankIdx(suit) > rankIdx(theirSuit) ? 2 : 3
    const floor = balancing && lvl === 2 ? 7 : 10
    if (p >= floor && p <= 16) {
      return { call: `${lvl}${BID[suit]}`, rule: 'naturligt inkliv', explanation: tx({ sv: `5+ ${SYM[suit]} → ${lvl}${SYM[suit]} (naturligt).`, en: `5+ ${SYM[suit]} → ${lvl}${SYM[suit]} (natural).` }) }
    }
  }
  // 17+ som inte fick plats i något fönster: sälj ALDRIG given — X (upplysning;
  // partnern svarar, och den starka handen får beskriva sig på nästa varv).
  if (p >= 17) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `17+ hp – för stark för att sälja given → X (upplysning).`, en: `17+ HCP – too strong to sell out → X (takeout).` }) }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen lämplig aktion → pass.', en: 'no suitable action → Pass.' }) }
}

/** Mot Multi 2♦ (svag tvåa i okänd högfärg). §7.6. */
export function defendMulti(hand: Hand): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  if (isBalanced(hand) && p >= 15 && p <= 18 && hasStopper(hand, 'diamonds')) {
    return { call: '2NT', rule: '2NT (15–18)', explanation: tx({ sv: `Balanserad (15–18 hp) → 2NT.`, en: `Balanced (15–18 HCP) → 2NT.` }) }
  }
  // Naturligt högfärgsinkliv (2♥/2♠) med 5+.
  const major = (['hearts', 'spades'] as Suit[]).find((m) => len[m] >= 5)
  if (major && p >= 10 && p <= 15) {
    return { call: `2${BID[major]}`, rule: 'naturligt inkliv', explanation: tx({ sv: `(10–15 hp) med 5+ ${SYM[major]} → 2${SYM[major]}.`, en: `(10–15 HCP) with 5+ ${SYM[major]} → 2${SYM[major]}.` }) }
  }
  // X = stark/takeout-aktig (~13+).
  if (p >= 13) {
    return { call: 'X', rule: 'X (stark/takeout)', explanation: tx({ sv: `13+ hp – stark/takeout-aktig → X.`, en: `13+ HCP – strong/takeout-style → X.` }) }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen lämplig aktion → pass.', en: 'no suitable action → Pass.' }) }
}

/**
 * Mot deras spärr på 3-läget eller högre — öppning ELLER öppning+spärrhöjning
 * (etapp 6 hål 4: 2♠–P–3♠ / 1♣–P–3♣ stängde auktionen helt förr). §7.6.
 * `balancing` (ägarbeslut 2026-07-28, "låna en kung" som mot svaga tvåor):
 * X 14→11 (off-shape med 3 kort i deras färg ok) och färg 13→10 — men BARA på
 * 3-läget (Mätning #18: rabatten mot en 4-lägesöppning väckte på 11 hp och
 * köpte en dyr uppoffring, frö 20261533). 3NT-fönstret rabatteras via sitt
 * EGET golv nedan, inte med kungen.
 * `raised` = deras öppning + spärrhöjning (hål 4-mönstret): mer visat hos dem
 * → 3NT till spel kräver samma som mot en svag tvåa (19 direkt / 16
 * balansering, Mätning #18: 16 direkt över höjningen stod på Kx-håll och gick
 * djupt bet, frö 20261045 — X:et är bättre där och tar nu över).
 * Naturliga inklivet har taket 16 (som mot svaga tvåor) och 17+ utan fönster
 * dubblar — sälj aldrig given (samma utlopp som hål 3 gav `defendWeakTwo`).
 */
export function defendPreempt(hand: Hand, theirSuit: Suit, level: number, balancing = false, raised = false): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const borrow = balancing && level === 3 // "låna en kung" gäller bara 3-läget

  // 3NT till spel: stopp i deras färg + utgångsvärden, balanserad.
  const ntFloor = raised ? (balancing ? 16 : 19) : 16
  if (level === 3 && isBalanced(hand) && p >= ntFloor && hasStopper(hand, theirSuit)) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Balanserad med stopp i ${SYM[theirSuit]} → 3NT.`, en: `Balanced with a stopper in ${SYM[theirSuit]} → 3NT.` }) }
  }
  // Över deras SPÄRRHÖJNING i direkt läge (ägarbeslut 2026-10-08, provspel frö
  // 20272831): dubblingen är starkare — "bra 13+ med fördelning" = 13+
  // startpoäng, högst två kort i deras färg, stöd i övriga. Svararen får då
  // hoppa 4M med 5+ högfärg, 7+ och kontroll (doubles.ts). Balanseringen
  // behåller kungalånet (11, tre kort ok).
  // Med en egen 5+ färg kliver handen in naturligt (facit frö 20260729, 13 hp 5-5).
  if (raised && !borrow && len[theirSuit] <= 2 && RANK_ORDER.every((s) => s === theirSuit || len[s] >= 3) && !longestOther(len, theirSuit, 5) && startingPoints(hand).startingPoints >= 13) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `Bra 13+ med fördelning (startpoäng), högst två i ${SYM[theirSuit]}, stöd i övriga → X över deras spärrhöjning (takeout; partnern hoppar 4M med 5+ högfärg, 7+ och kontroll).`, en: `Good 13+ with distribution (starting points), at most two ${SYM[theirSuit]}, support for the other suits → X over their preemptive raise (takeout; partner jumps to 4M with a 5+ major, 7+ and a control).` }) }
  }
  // Upplysningsdubbling (takeout): kort i deras färg, stöd i övriga, 14+ (högre nivå).
  if (isTakeout(hand, theirSuit, borrow ? 11 : 14, borrow ? 3 : 2)) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `${borrow ? 11 : 14}+ hp, korthet i ${SYM[theirSuit]}, stöd i övriga → X (takeout).`, en: `${borrow ? 11 : 14}+ HCP, short in ${SYM[theirSuit]}, support for the other suits → X (takeout).` }) }
  }
  // Naturligt inkliv med en bra 5+ färg (på nivån ovanför). Tak 16 — starkare
  // händer dubblar först och visar färgen sedan (§7.2-principen).
  const suit = longestOther(len, theirSuit, 5)
  if (suit && p >= (borrow ? 10 : 13) && p <= 16) {
    const lvl = rankIdx(suit) > rankIdx(theirSuit) ? level : level + 1
    return { call: `${lvl}${BID[suit]}`, rule: 'naturligt inkliv', explanation: tx({ sv: `5+ ${SYM[suit]} → ${lvl}${SYM[suit]} (naturligt).`, en: `5+ ${SYM[suit]} → ${lvl}${SYM[suit]} (natural).` }) }
  }
  // 17+ som inte fick plats i något fönster: sälj ALDRIG given → X (upplysning;
  // partnern svarar, och den starka handen får beskriva sig på nästa varv).
  if (p >= 17) {
    return { call: 'X', rule: 'upplysningsdubbling', explanation: tx({ sv: `17+ hp – för stark för att sälja given → X (upplysning).`, en: `17+ HCP – too strong to sell out → X (takeout).` }) }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen lämplig aktion → pass (spärren tar plats).', en: 'no suitable action → Pass (the preempt takes away bidding space).' }) }
}

/**
 * §7.6-försvar mot EN av motståndarnas svaga/spärr-öppningar (Fynd #2 delbit 2).
 * Dispatchar på öppningsbudet:
 *   2♦/2♥/2♠  → svag tvåa → `defendWeakTwo` (2♣ = stark/konstgjord, ej försvar här),
 *   3-läget+  → spärr     → `defendPreempt`.
 * `vulnerable` styr upplysningsdubblingens golv mot svaga tvåor (ägarbeslut
 * 2026-07-04): direkt 12 hp ej sårbar / 13 sårbar, balansering 10 hp.
 * `balancing` lånar en kung i BÅDA försvaren (svag tvåa sedan fix 5a, spärr
 * sedan etapp 6 hål 4, ägarbeslut 2026-07-28).
 * Returnerar null om `openingCall` inte är en svag tvåa/spärr (1-läget, 1NT, 2♣…).
 */
export function conventionalDefense(
  hand: Hand,
  openingCall: string,
  opts: { vulnerable: boolean; balancing: boolean },
): ResponseResult | null {
  const m = /^([234])([CDHS])$/.exec(openingCall)
  if (!m) return null
  const level = Number(m[1])
  const their = SUIT_OF_LETTER[m[2]]
  if (level === 2) {
    if (their === 'clubs') return null // 2♣ = stark/konstgjord – ingen §7.6-takeout
    const floor = opts.balancing ? 10 : opts.vulnerable ? 13 : 12
    return defendWeakTwo(hand, their, floor, opts.balancing)
  }
  return defendPreempt(hand, their, level, opts.balancing)
}
