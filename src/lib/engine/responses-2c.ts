// Budmotorns svar på partnerns starka, konstgjorda 2♣-öppning (22+ hp, krav).
// Härlett ur systemboken §4.4. Tre delar i en ostörd auktion:
//   1. respondTo2C            – svararens FÖRSTA bud (2♦ väntebud + positiva)
//   2. openerRebidAfter2C     – öppnarens återbud (2NT/3NT/4NT eller krav-färg)
//   3. responderSecondBidAfter2C – svararens andra bud (andra negativa m.m.)
//
// Avgränsning: efter öppnarens 2NT (22–24) använder svararen NT-konventionerna
// med 22–24 mittemot. Den grenen överlappar §4.3 och byggs senare – tills dess
// stannar auktionen där (markeras som öppen), precis som andra ofärdiga grenar.

import type { Hand, Suit } from '../../types/bridge'
import { hcp, isBalanced, lengths } from './hand'
import { playingTricks } from './evaluation'
import type { ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades'] // stigande budrang
const rankOf = (s: Suit) => RANK.indexOf(s)
const SUIT_OF_CALL: Record<string, Suit> = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' }
const isMajor = (s: Suit) => s === 'hearts' || s === 'spades'

function suitOfCall(call: string): Suit | null {
  const m = call.match(/^\d(C|D|H|S)$/)
  return m ? SUIT_OF_CALL[m[1]] : null
}

/** Längsta färgen med minst `min` kort; lika längd → högst rankad (mest beskrivande). */
function longestSuit(len: Record<Suit, number>, min: number): Suit | null {
  let best: Suit | null = null
  for (const s of RANK) {
    if (len[s] < min) continue
    if (best === null || len[s] > len[best] || (len[s] === len[best] && rankOf(s) > rankOf(best))) best = s
  }
  return best
}

/** Lägsta lagliga budet i `suit` ovanför färgbudet `refCall`. */
function levelAbove(suit: Suit, refCall: string): number {
  const refSuit = suitOfCall(refCall)
  const refLevel = parseInt(refCall[0], 10)
  return refSuit && rankOf(suit) > rankOf(refSuit) ? refLevel : refLevel + 1
}

// === 1. Svararens första svar på 2♣ (2♦ väntebud) ==========================

/** Vad svarar man på partnerns starka 2♣? Systembok §4.4. */
export function respondTo2C(hand: Hand): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)

  if (p >= 8) {
    // Positivt svar: visa en 5+ färg (högfärg på 2-läget, minor på 3-läget).
    const s5 = longestSuit(len, 5)
    if (s5) {
      const level = isMajor(s5) ? 2 : 3
      return {
        call: `${level}${BID[s5]}`,
        rule: '2♣-positivt',
        explanation: tx({
          sv: `8+ hp med 5+ ${SYM[s5]} → ${level}${SYM[s5]} (positivt, utgångskrav).`,
          en: `8+ HCP with 5+ ${SYM[s5]} → ${level}${SYM[s5]} (positive, game forcing).`,
        }),
      }
    }
    // Balanserad 8+ utan 5-korts färg → 2NT (positivt, GF).
    if (isBalanced(hand)) {
      return { call: '2NT', rule: '2♣-positivt', explanation: tx({ sv: `8+ balanserad → 2NT (positivt, utgångskrav).`, en: `8+ balanced → 2NT (positive, game forcing).` }) }
    }
  }

  // 0–7 hp (eller 8+ obalanserad utan biudbar 5-färg): 2♦ konstgjort väntebud.
  return { call: '2D', rule: '2♦ väntebud', explanation: tx({ sv: `Väntebud → 2♦ (konstgjort, säger inget om handen).`, en: `Waiting bid → 2♦ (artificial, says nothing about the hand).` }) }
}

// === 2. Öppnarens återbud efter svararens svar =============================

/** Öppnarens andra bud efter 2♣. §4.4. */
export function openerRebidAfter2C(hand: Hand, response: ResponseResult): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const bal = isBalanced(hand)

  // --- Efter 2♦ väntebud: visa jättehandens form ---
  if (response.call === '2D') {
    if (bal && p <= 24) return { call: '2NT', rule: 'rebid: 2NT (22–24)', explanation: tx({ sv: `Balanserad (22–24) → 2NT (ej krav).`, en: `Balanced (22–24) → 2NT (non-forcing).` }) }
    // 25–27 rebjuder 3NT och 28–30 4NT sedan 3NT-öppningen blev Gambling (2026-09-14).
    if (bal && p <= 27) return { call: '3NT', rule: 'rebid: 3NT (25–27)', explanation: tx({ sv: `Balanserad (25–27) → 3NT (ej krav).`, en: `Balanced (25–27) → 3NT (non-forcing).` }) }
    if (bal) return { call: '4NT', rule: 'rebid: 4NT (28–30)', explanation: tx({ sv: `Balanserad (28–30) → 4NT (ej krav).`, en: `Balanced (28–30) → 4NT (non-forcing).` }) }
    // Obalanserad jätte: naturlig 5+ färg, krav 1 rond. Ett 2♣-återbud i färg
    // LOVAR 5+ (live-prov 2026-09-12); den treifärgade jätten (4-4-4-1) utan
    // 5-korts färg får inte bjuda en 4-korts "krav-färg" — den bjuder 2NT.
    const s = longestSuit(len, 5)
    if (s) {
      const level = isMajor(s) ? 2 : 3
      return { call: `${level}${BID[s]}`, rule: 'rebid: krav-färg', explanation: tx({ sv: `Jättehand med 5+ ${SYM[s]} → ${level}${SYM[s]} (naturlig, krav 1 rond).`, en: `Very strong hand with 5+ ${SYM[s]} → ${level}${SYM[s]} (natural, forcing one round).` }) }
    }
    return { call: '2NT', rule: 'rebid: 2NT (22–24)', explanation: tx({ sv: `Stark treifärgshand utan 5-korts färg → 2NT.`, en: `Strong three-suiter without a 5-card suit → 2NT.` }), uncertain: true }
  }

  // --- Efter ett positivt svar: paret är i GF, sikta mot slam ---
  const rs = suitOfCall(response.call)
  if (rs) {
    if (len[rs] >= 3) {
      const lvl = parseInt(response.call[0], 10) + 1
      return { call: `${lvl}${BID[rs]}`, rule: 'rebid: stöd (GF)', explanation: tx({ sv: `3+ stöd i ${SYM[rs]} → ${lvl}${SYM[rs]} (sätter trumf, utgångskrav/slamintresse).`, en: `3+ support in ${SYM[rs]} → ${lvl}${SYM[rs]} (sets trumps, game forcing/slam interest).` }) }
    }
    const own = longestSuit(len, 5)
    if (own && own !== rs) {
      const lvl = levelAbove(own, response.call)
      return { call: `${lvl}${BID[own]}`, rule: 'rebid: egen färg (GF)', explanation: tx({ sv: `5+ ${SYM[own]} → ${lvl}${SYM[own]} (naturlig, utgångskrav).`, en: `5+ ${SYM[own]} → ${lvl}${SYM[own]} (natural, game forcing).` }) }
    }
  }
  // Efter 2NT-positivt (färglöst svar): jättehandens egen 5+ färg får aldrig
  // gömmas bakom 3NT (felrapport #17). Ägarbeslut 2026-07-04: 5-korts räcker för
  // att visa färgen naturligt (krav, GF) – inget hopp behövs, cue-bud kommer
  // sedan. Bara en genuint balanserad hand utan 5-färg bjuder 3NT.
  const ownSuit = longestSuit(len, 5)
  if (ownSuit) {
    const lvl = levelAbove(ownSuit, response.call)
    return { call: `${lvl}${BID[ownSuit]}`, rule: 'rebid: egen färg (GF)', explanation: tx({ sv: `5+ ${SYM[ownSuit]} → ${lvl}${SYM[ownSuit]} (naturlig, utgångskrav – visar färgen före 3NT).`, en: `5+ ${SYM[ownSuit]} → ${lvl}${SYM[ownSuit]} (natural, game forcing – shows the suit before 3NT).` }) }
  }
  // Balanserat positivt 2NT (8+) mittemot 25+ balanserad: öppnaren VET slammen
  // (25 + 8 = 33; 29 + 8 = 37) och bjuder den direkt — sedan 25–27 öppnar 2♣
  // (Gambling 3NT, 2026-09-14). Kaptenen på andra sidan räknar bara mot visade 22.
  if (response.call === '2NT' && bal && p >= 25) {
    return p >= 29
      ? { call: '7NT', rule: 'slamavslut', explanation: tx({ sv: `Balanserad 29+ mittemot partnerns positiva 2NT (8+) → 37+ ihop → 7NT.`, en: `Balanced 29+ opposite partner's positive 2NT (8+) → 37+ combined → 7NT.` }) }
      : { call: '6NT', rule: 'slamavslut', explanation: tx({ sv: `Balanserad 25+ mittemot partnerns positiva 2NT (8+) → 33+ ihop → 6NT.`, en: `Balanced 25+ opposite partner's positive 2NT (8+) → 33+ combined → 6NT.` }) }
  }
  // Balanserat positivt (2NT) utan 5-färg → 3NT — om svaret ligger under 3NT.
  // Svarade partnern 3NT eller högre (människobud) är utgången redan satt → pass.
  const responseLevel = parseInt(response.call[0], 10)
  if (response.call === '3NT' || responseLevel >= 4) {
    return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Utgången är redan bjuden och ingen egen 5-färg att visa → pass.`, en: `Game is already bid and no 5-card suit of your own to show → Pass.` }) }
  }
  return { call: '3NT', rule: 'rebid: 3NT (GF)', explanation: tx({ sv: `Ingen egen 5-färg → 3NT.`, en: `No 5-card suit of your own → 3NT.` }), uncertain: !bal }
}

// === 3. Svararens andra bud (andra negativa) ===============================

/** Svararens andra bud efter 2♣–2♦–(öppnarens krav-rebud). §4.4. */
export function responderSecondBidAfter2C(hand: Hand, response: ResponseResult, rebid: ResponseResult): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)

  // Bara den definierade grenen: 2♦ väntebud följt av öppnarens krav-färgrebud.
  // (Efter 2NT/3NT agerar svararen via NT-stegen – tas senare.)
  if (response.call !== '2D' || rebid.rule !== 'rebid: krav-färg') return null
  const rs = suitOfCall(rebid.call)
  if (!rs) return null

  // Andra negativa = 2NT (§5b beslut 6, 2026-09-07): riktig bottenhand (0–3)
  // UTAN fit och UTAN 5-kortsfärg, efter en högfärg. 3♣/3♦ är naturliga (0–7,
  // 5+ kort) — bjud din riktiga färg så 2♣-öppnaren får beskriva en gång till.
  if (p <= 3 && isMajor(rs) && len[rs] < 3 && !longestSuit(len, 5)) {
    return { call: '2NT', rule: 'andra negativa', explanation: tx({ sv: `Riktig bottenhand (0–3) utan fit och utan 5-kortsfärg → 2NT (andra negativa, säger inget om sang).`, en: `A true bust (0–3) with no fit and no 5-card suit → 2NT (second negative, says nothing about notrump).` }) }
  }

  // Stöd i öppnarens färg → höj till utgång (GF, slamintresse i minor).
  if (isMajor(rs) && len[rs] >= 3) {
    return { call: `4${BID[rs]}`, rule: 'höjning (GF)', explanation: tx({ sv: `3+ stöd → 4${SYM[rs]} (utgång).`, en: `3+ support → 4${SYM[rs]} (game).` }) }
  }
  if (!isMajor(rs) && len[rs] >= 4) {
    return { call: `4${BID[rs]}`, rule: 'höjning (GF)', explanation: tx({ sv: `4+ stöd i ${SYM[rs]} → 4${SYM[rs]} (utgångskrav, slamintresse).`, en: `4+ support in ${SYM[rs]} → 4${SYM[rs]} (game forcing, slam interest).` }) }
  }

  // Egen 5+ färg, naturlig (krav i GF). F5/E2 "finaste färg" (frö 20261040):
  // en egen MINOR som skulle SPRÄNGA 3NT (4♣/4♦) får inte gömma en 4-korts
  // högfärg som ryms under 3NT — då går högfärgssteget nedan före (4-4-fiten
  // i högfärgen är den finare utgången; minorn kan fortfarande visas senare).
  const own = longestSuit(len, 5)
  const ownMinorPast3NT = own && !isMajor(own) && own !== rs && levelAbove(own, rebid.call) >= 4
  if (ownMinorPast3NT && !isMajor(rs)) {
    for (const m of ['hearts', 'spades'] as Suit[]) {
      if (len[m] >= 4 && levelAbove(m, rebid.call) === 3) {
        return { call: `3${BID[m]}`, rule: 'ny färg (GF)', explanation: tx({ sv: `4+ ${SYM[m]} → 3${SYM[m]} (4-korts högfärg under 3NT går före egen minor förbi 3NT, utgångskrav).`, en: `4+ ${SYM[m]} → 3${SYM[m]} (a 4-card major below 3NT comes before your own minor past 3NT, game forcing).` }) }
      }
    }
  }
  if (own && own !== rs) {
    const lvl = levelAbove(own, rebid.call)
    return { call: `${lvl}${BID[own]}`, rule: 'ny färg (GF)', explanation: tx({ sv: `5+ ${SYM[own]} → ${lvl}${SYM[own]} (naturlig, utgångskrav).`, en: `5+ ${SYM[own]} → ${lvl}${SYM[own]} (natural, game forcing).` }) }
  }

  // Efter öppnarens MINOR-rebud: visa en 4-korts högfärg under 3NT (fel färg-
  // spåret fix 2). En 4-4-högfärgsfit hittas bara om svararen visar färgen —
  // och utan fit hos öppnaren spelas sangen dessutom från den STARKA handen
  // (öppnaren bjuder 3NT) i stället för från svararens tomma. Billigast först
  // (hjärter före spader: spaderfiten kan fortfarande hittas i nästa steg).
  if (!isMajor(rs)) {
    for (const m of ['hearts', 'spades'] as Suit[]) {
      if (len[m] >= 4 && levelAbove(m, rebid.call) === 3) {
        return { call: `3${BID[m]}`, rule: 'ny färg (GF)', explanation: tx({ sv: `4+ ${SYM[m]} → 3${SYM[m]} (4-korts högfärg under 3NT, utgångskrav – hittar 4-4-fiten).`, en: `4+ ${SYM[m]} → 3${SYM[m]} (4-card major below 3NT, game forcing – finds the 4-4 fit).` }) }
      }
    }
  }

  // Inget bättre → 3NT till spel.
  return { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Ingen fit → 3NT.`, en: `No fit → 3NT.` }) }
}

// === 4. Efter andra negativa (2♣–2♦–2M–2NT), §4.4 "Vid miss" ==============
// §5b beslut 6 (2026-09-07): svararen har visat 0–3 utan fit och utan
// 5-kortsfärg. Öppnaren får stanna lågt — inget krav längre.

/** Öppnarens tredje bud efter partnerns andra negativa (2NT) på kravfärgen `M`. */
export function openerThirdAfterSecondNegative(hand: Hand, M: Suit): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  // Utgången på egen hand: 6+ trumf och 24+, eller 9½+ spelstick (solid lång
  // färg; 2♣ öppnas på 8½) — partnern lovade bara 0–3 utan fit.
  if (len[M] >= 6 && (p >= 24 || playingTricks(hand) >= 9.5)) {
    return { call: `4${BID[M]}`, rule: 'utgång', explanation: tx({ sv: `6+ ${SYM[M]} och ${p >= 24 ? '24+' : '9½+ spelstick'} → 4${SYM[M]} (utgång på egen hand trots bottenhanden).`, en: `6+ ${SYM[M]} and ${p >= 24 ? '24+' : '9½+ playing tricks'} → 4${SYM[M]} (game on your own despite partner's bust).` }) }
  }
  if (len[M] >= 6) {
    return { call: `3${BID[M]}`, rule: 'rebid: egen färg', explanation: tx({ sv: `6+ ${SYM[M]} mittemot bottenhanden → 3${SYM[M]} (ej krav, partnern får passa).`, en: `6+ ${SYM[M]} opposite a bust → 3${SYM[M]} (non-forcing, partner may pass).` }) }
  }
  const second = (['hearts', 'spades', 'diamonds', 'clubs'] as Suit[]).filter((s) => s !== M && len[s] >= 4).sort((a, b) => len[b] - len[a])[0]
  if (second) {
    return { call: `3${BID[second]}`, rule: 'rebid: ny färg', explanation: tx({ sv: `Andra färgen, 4+ ${SYM[second]} → 3${SYM[second]} (naturligt, ej krav — partnern väljer).`, en: `Second suit, 4+ ${SYM[second]} → 3${SYM[second]} (natural, non-forcing — partner chooses).` }) }
  }
  return { call: `3${BID[M]}`, rule: 'rebid: egen färg', explanation: tx({ sv: `Inget bättre mittemot bottenhanden → 3${SYM[M]} (ej krav).`, en: `Nothing better opposite a bust → 3${SYM[M]} (non-forcing).` }) }
}

/** Svararens placering efter öppnarens fortsättning på andra negativa. `M` = öppnarens kravfärg. */
export function responderAfterSecondNegative(hand: Hand, M: Suit, third: ResponseResult): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const pass = (why: { sv: string; en: string }): ResponseResult => ({ call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) })
  const level = parseInt(third.call[0], 10)
  if (level >= 4 || third.call.endsWith('NT')) return pass({ sv: 'öppnaren placerade kontraktet', en: 'opener has placed the contract' })
  const shown = suitOfCall(third.call)
  if (shown === M) {
    // 3M (ej krav): höj till utgång bara med 3 trumf och något av värde (2+ hp).
    if (len[M] >= 3 && p >= 2) return { call: `4${BID[M]}`, rule: 'höjning', explanation: tx({ sv: `3 trumf och ${p} hp mittemot jättehanden → 4${SYM[M]} (höjer bottenhandens max).`, en: `3 trumps and ${p} HCP opposite the very strong hand → 4${SYM[M]} (raises with the top of a bust).` }) }
    return pass({ sv: 'bottenhand utan trumfstöd – 3' + SYM[M] + ' räcker', en: 'bust without trump support – 3' + SYM[M] + ' is enough' })
  }
  if (shown) {
    // Öppnarens andra färg (ej krav): stanna med 4+, annars preferens till kravfärgen om den ryms på 3-läget.
    if (len[shown] >= 4) return pass({ sv: `4+ ${SYM[shown]} – öppnarens andra färg står`, en: `4+ ${SYM[shown]} – opener's second suit stands` })
    if (rankOf(M) > rankOf(shown)) return { call: `3${BID[M]}`, rule: 'preferens', explanation: tx({ sv: `Preferens till öppnarens första färg → 3${SYM[M]} (ej krav).`, en: `Preference to opener's first suit → 3${SYM[M]} (non-forcing).` }) }
    return pass({ sv: 'ingen bättre plats', en: 'no better spot' })
  }
  return pass({ sv: 'öppnaren placerade kontraktet', en: 'opener has placed the contract' })
}
