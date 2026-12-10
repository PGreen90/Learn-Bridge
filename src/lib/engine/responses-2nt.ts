// Budmotorns svar på partnerns 2NT-öppning (20–21 balanserad). Punkt 16 i
// arbetslistan. (3NT-öppningen är Gambling sedan 2026-09-14 — `gambling-3nt.ts`.)
//
// VIKTIGT: 2NT har INTE samma svarsstruktur som 1NT. Över 1NT (15–17) är utgång
// osäker → svararen har inbjudningsbud. Över 2NT (20–21) är paret i princip i
// utgångskrav så fort svararen har ~5 hp (20+5 = 25) → INGA inbjudningsbud.
// Konventionerna ligger dessutom ett steg upp: transfer = 3♦/3♥ — och 3♣ är
// **Puppet Stayman** (ägardirektiv 2026-09-15, `docs/puppet-stayman-plan.md`):
// 2NT-öppningen får ha 5-3-3-2 med en 5-korts högfärg, så 3♣ frågar FÖRST
// efter en 5-korts högfärg (svar 3♥/3♠), i andra hand en 4-korts (3♦ = minst
// en, 3NT = ingen). Vanlig Stayman hittade bara 4-4-fiten.
//
//   respondTo2NT             – svararens första bud över 2NT (GF-schema)
//   openerRebidAfter2NTResponse – öppnaren fullföljer Puppet/transfer/minorfråga
//
// Avgränsning: exakta slamverktyg (RKC, Gerber, storslam) hör till §6. Här är
// 4NT *kvantitativ* (inbjuder 6NT); slamporten efter en Puppet-fit ligger i
// beslutstabellen (`auction-decide.ts`).

import type { Hand, Suit } from '../../types/bridge'
import { hcp, lengths, suitHcp } from './hand'
import type { ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }

/** Regel-id:n i Puppet-strukturen (delas av betydelselagret och beslutstabellen). */
export const PUPPET = {
  ask: 'Puppet Stayman',
  answer: 'Puppet-svar',
  answerNone: 'Puppet-svar: ingen högfärg',
  fourSpades: 'Puppet: 4 spader',
  fourHearts: 'Puppet: 4 hjärter',
  both: 'Puppet: båda högfärgerna',
  bothSlam: 'Puppet: båda, slamintresse',
  /** Kaptenens trumfsättning efter öppnarens 5-korts: 3♠ över 3♥, 4♥ över 3♠ (slamintresse; sondens fynd 2026-09-15). */
  agree: 'Puppet: trumf satt, slamintresse',
  texas: 'Texas (2NT)',
  transfer: 'transfer (2NT)',
  choose: 'väljer utgång efter Puppet',
  transferFourSpades: 'transfer: 4 spader',
  transferFiveHearts: 'transfer: 5 hjärter',
} as const

// === Svar på 2NT-öppning (20–21) ===========================================

/**
 * Vad svarar man på partnerns 2NT (20–21)? GF-schema, inga inbjudningsbud.
 *  - 3♣ Puppet Stayman: utgångsvärden + minst en 3-korts högfärg (ägarbeslut
 *    2026-09-15: inget annat krav) — även 5♠4♥ (efter 3♦ visar 4♦ båda).
 *  - 3♦ → ♥, 3♥ → ♠ transfer (5+ högfärg; svag = signoff, stark = slam senare);
 *    5♥4♠ går ALLTID via transfern (visar spadern med 3♠ under 3NT), 5-5 via
 *    3♥ (visar hjärtern med 4♥).
 *  - 3♠ minorfråga (5-4+ minorer, slamintresse) — går före 3-korts-Puppet.
 *  - 3NT till spel (ingen 3-korts högfärg); 4♦/4♥ Texas (6+ högfärg, ren
 *    utgång); 4NT kvantitativ; 6NT.
 * `openerMin` = 20 för 2NT-öppningen, 22 för 2♣–2♦–2NT, 16 mot 2NT-inklivet.
 */
export function respondTo2NT(hand: Hand, openerMin = 20): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const sp = len.spades
  const he = len.hearts
  // Poänggränser härledda ur öppnarens minsta styrka. Utgång ≈ 25, slaminbjudan
  // ≈ 31, slam ≈ 33 tillsammans → tröskeln = (total) − openerMin. Med
  // openerMin=20 blir det exakt 5/11/13.
  const game = 25 - openerMin
  const slamInvite = 31 - openerMin
  const slam = 33 - openerMin

  const puppet = (why: { sv: string; en: string }): ResponseResult => ({
    call: '3C', rule: PUPPET.ask,
    explanation: tx({
      sv: `${why.sv} → 3♣ (Puppet Stayman: frågar efter partnerns 5-korts högfärg, i andra hand en 4-korts).`,
      en: `${why.en} → 3♣ (Puppet Stayman: asks for partner's 5-card major, otherwise a 4-card one).`,
    }),
  })

  // ---- 5-4 i högfärgerna med utgångsvärden (beslut 2, hybriden) ----------
  if (p >= game && he === 5 && sp === 4) {
    return { call: '3D', rule: 'transfer (2NT)', explanation: tx({ sv: `5 ♥ och 4 ♠ → 3♦ (transfer till hjärter; spadern visas sedan med 3♠).`, en: `5 ♥ and 4 ♠ → 3♦ (transfer to hearts; spades shown next with 3♠).` }) }
  }
  if (p >= game && sp === 5 && he === 4) return puppet({ sv: '5 ♠ och 4 ♥', en: '5 ♠ and 4 ♥' })

  // ---- 5+ högfärg → transfer eller Texas ----
  const major: Suit | null = sp >= 5 && sp >= he ? 'spades' : he >= 5 ? 'hearts' : null
  if (major) {
    const L = len[major]
    const sym = SYM[major]
    // Texas: 6+ kort och utgångsvärden → sätt direkt. Slamhanden (33+) frågar
    // 4NT (RKC i högfärgen) över fullföljningen; 31–32 nöjer sig med utgång.
    if (L >= 6 && p >= game) {
      const call = major === 'hearts' ? '4D' : '4H'
      const shown = major === 'hearts' ? '4♦' : '4♥'
      return { call, rule: 'Texas (2NT)', explanation: tx({
        sv: `6+ ${sym} → ${shown} (Texas — transfer till ${sym}, utgång${p >= slam ? '; sedan 4NT som essfråga' : ' utan slamiver'}).`,
        en: `6+ ${sym} → ${shown} (Texas — transfer to ${sym}, game${p >= slam ? '; then 4NT as keycard ask' : ' with no slam interest'}).`,
      }) }
    }
    // Transfer på 3-läget: 3♦ → ♥, 3♥ → ♠. Svag = signoff i delkontrakt, slam = 11+.
    const call = major === 'hearts' ? '3D' : '3H'
    const shown = major === 'hearts' ? '3♦' : '3♥'
    const strength = p < game
      ? { sv: 'signoff i delkontrakt', en: 'partscore sign-off' }
      : p >= slamInvite ? { sv: 'slamintresse', en: 'slam interest' } : { sv: 'utgång', en: 'game' }
    const fiveFive = sp >= 5 && he >= 5 && p >= game
      ? { sv: '; hjärtern visas sedan med 4♥', en: '; hearts shown next with 4♥' }
      : { sv: '', en: '' }
    return { call, rule: 'transfer (2NT)', explanation: tx({
      sv: `5+ ${sym} → ${shown} (transfer till ${sym}, ${strength.sv}${fiveFive.sv}).`,
      en: `5+ ${sym} → ${shown} (transfer to ${sym}, ${strength.en}${fiveFive.en}).`,
    }) }
  }

  // ---- 4-korts högfärg, utgångsvärden → Puppet ----
  if ((sp >= 4 || he >= 4) && p >= game) return puppet({ sv: '4-korts högfärg', en: '4-card major' })

  // ---- Minorfråga: 5-4+ i minorerna med slamintresse → 3♠ ----
  const minors = (len.clubs >= 5 && len.diamonds >= 4) || (len.diamonds >= 5 && len.clubs >= 4)
  if (minors && p >= slamInvite) {
    return { call: '3S', rule: 'minorfråga (2NT)', explanation: tx({ sv: `5-4+ i minorerna med slamvärden → 3♠ (frågar efter minorfit).`, en: `5-4+ in the minors with slam values → 3♠ (asks for a minor fit).` }) }
  }

  // ---- 3-korts högfärg, utgångsvärden → Puppet (letar partnerns 5-korts) ----
  if ((sp >= 3 || he >= 3) && p >= game) return puppet({ sv: '3-korts högfärg (en 5-3-fit hos partnern spelar bättre än sang)', en: '3-card major (a 5-3 fit with partner plays better than notrump)' })

  // ---- NT-stegen ----
  if (p >= slam) {
    return { call: '6NT', rule: '6NT till spel', explanation: tx({ sv: `Balanserad, slamzon → 6NT.`, en: `Balanced, slam zone → 6NT.` }) }
  }
  if (p >= slamInvite) {
    return { call: '4NT', rule: '4NT kvantitativ', explanation: tx({ sv: `Balanserad slaminbjudan → 4NT (kvantitativ, inbjuder 6NT).`, en: `Balanced slam invitation → 4NT (quantitative, invites 6NT).` }) }
  }
  if (p >= game) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Utgångsvärden utan 3-korts högfärg → 3NT (till spel).`, en: `Game values without a 3-card major → 3NT (to play).` }) }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: `För svagt för utgång → pass.`, en: `Too weak for game → Pass.` }) }
}

/** Öppnarens Puppet-svar ur EGEN hand: 5-korts högfärg först, sedan 4-korts, annars 3NT. */
export function puppetAnswer(hand: Hand): ResponseResult {
  const len = lengths(hand)
  if (len.hearts >= 5) return { call: '3H', rule: PUPPET.answer, explanation: tx({ sv: '5 ♥ → 3♥ (svar på Puppet Stayman).', en: '5 ♥ → 3♥ (answer to Puppet Stayman).' }) }
  if (len.spades >= 5) return { call: '3S', rule: PUPPET.answer, explanation: tx({ sv: '5 ♠ → 3♠ (svar på Puppet Stayman).', en: '5 ♠ → 3♠ (answer to Puppet Stayman).' }) }
  if (len.hearts >= 4 || len.spades >= 4) return { call: '3D', rule: PUPPET.answer, explanation: tx({ sv: 'minst en 4-korts högfärg, ingen 5-korts → 3♦ (partnern visar sin högfärg).', en: 'at least one 4-card major, no 5-card major → 3♦ (partner shows a major).' }) }
  return { call: '3NT', rule: PUPPET.answerNone, explanation: tx({ sv: 'varken 4- eller 5-korts högfärg → 3NT.', en: 'neither a 4- nor a 5-card major → 3NT.' }) }
}

/** Öppnarens BÄTTRE 4-korts högfärg (flest honnörspoäng; lika → hjärter), eller null utan 4-korts. */
export function betterFourCardMajor(hand: Hand): Suit | null {
  const len = lengths(hand)
  const majors = (['hearts', 'spades'] as Suit[]).filter((m) => len[m] >= 4)
  if (majors.length === 0) return null
  if (majors.length === 1) return majors[0]
  return suitHcp(hand, 'spades') > suitHcp(hand, 'hearts') ? 'spades' : 'hearts'
}

/** Öppnaren fullföljer svararens 2NT-svar (Puppet/transfer/Texas/minorfråga).
 * `openerMax` = övre gränsen på öppnarens styrka (21 för 2NT-öppning, 24 för
 * 2♣–2♦–2NT-återbudet) → styr acceptansen av en kvantitativ 4NT. */
export function openerRebidAfter2NTResponse(response: ResponseResult, hand: Hand, openerMax = 21): ResponseResult | null {
  const p = hcp(hand)
  const len = lengths(hand)

  switch (response.rule) {
    case PUPPET.ask:
      return puppetAnswer(hand)
    case 'transfer (2NT)': {
      const target: Suit = response.call === '3D' ? 'hearts' : 'spades'
      return { call: `3${BID[target]}`, rule: 'fullföljd transfer', explanation: tx({ sv: `fullföljer transfern → 3${SYM[target]}.`, en: `completes the transfer → 3${SYM[target]}.` }) }
    }
    case 'Texas (2NT)': {
      const target: Suit = response.call === '4D' ? 'hearts' : 'spades'
      return { call: `4${BID[target]}`, rule: 'fullföljd Texas', explanation: tx({ sv: `fullföljer Texas → 4${SYM[target]}.`, en: `completes Texas → 4${SYM[target]}.` }) }
    }
    case 'minorfråga (2NT)':
      if (len.clubs >= 4) return { call: '4C', rule: 'minorsvar', explanation: tx({ sv: '4+ ♣ → 4♣.', en: '4+ ♣ → 4♣.' }) }
      if (len.diamonds >= 4) return { call: '4D', rule: 'minorsvar', explanation: tx({ sv: '4+ ♦ (förnekar 4 ♣) → 4♦.', en: '4+ ♦ (denies 4 ♣) → 4♦.' }) }
      return { call: '3NT', rule: 'minorsvar', explanation: tx({ sv: 'ingen 4+ minor → 3NT.', en: 'no 4+ minor → 3NT.' }) }
    case '3NT till spel':
      return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'till spel → pass.', en: 'to play → Pass.' }) }
    case '4NT kvantitativ':
      return p >= openerMax ? { call: '6NT', rule: 'accepterar slaminbjudan', explanation: tx({ sv: `Maximum → 6NT.`, en: `Maximum → 6NT.` }) } : { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum → pass.`, en: `Minimum → Pass.` }) }
    case '6NT till spel':
      return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'slam satt → pass.', en: 'slam bid → Pass.' }) }
    default:
      return null
  }
}
