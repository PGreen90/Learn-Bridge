// Systems-on efter 2♣–2♦–2NT (öppnarens 22–24 balanserade återbud). Svararen
// bjöd väntebudet 2♦ (0–7 hp) och använder EXAKT samma konventioner som mot en
// naturlig 2NT-öppning (Puppet Stayman/transfer/Texas) — bara med 22–24 mittemot
// i stället för 20–21, så poänggränserna sänks två steg (utgång redan från 3 hp).
//
// Sekvensen spelas tur för tur ur EN hand genom beslutstabellens rader
// (motorbytet etapp 3 familj 5, 2026-09-05): svararens första bud
// (`systemsOnFirstStep`, raden svar2), öppnarens svar (`openerRebidAfter2NTResponse`
// med 24 som maximum, raden tredje), svararens placering
// (`responderRebidIn2NTAuction` med 22 som minimum, raden svar3) och öppnarens
// val efter svararens placering (`openerChoosesAfterSystemsOn`, raden fjärde —
// samma funktion avgör öppnarens tredje bud efter en 2NT-ÖPPNING).
//
// Puppet Stayman (ägardirektiv 2026-09-15): öppnarens val efter svararens
// Puppet-fortsättning (3♥ = 4 spader / 3♠ = 4 hjärter / 4♦ & 4♣ = båda) och
// efter transfer + andra högfärgen (3♠ = 5♥4♠, 4♥ = 5-5).

import type { Hand, Suit } from '../../types/bridge'
import { hcp, lengths } from './hand'
import { betterFourCardMajor, PUPPET, respondTo2NT } from './responses-2nt'
import type { ResponseResult } from './responses'
import { tx, type Flersprak } from '../../i18n/tx'

const OPENER_MIN = 22 // öppnaren visade 22–24 med sitt 2NT-återbud
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const BID: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }

/** Vilken 5-korts högfärg har svararen visat med sin transfer, om någon? */
function fiveCardMajorShown(resp: ResponseResult): Suit | null {
  if (resp.rule === 'transfer (2NT)') return resp.call === '3D' ? 'hearts' : 'spades'
  return null
}

/** Svararens FÖRSTA bud efter 2♣–2♦–2NT ur EGEN hand (sangsystemet mot 22–24). null = för svag (passar 2NT). */
export function systemsOnFirstStep(responderHand: Hand): ResponseResult | null {
  const resp = respondTo2NT(responderHand, OPENER_MIN)
  return resp.call === 'P' ? null : resp
}

/**
 * Öppnarens val efter svararens placering i sangsystemet (2NT-öppning eller
 * 2♣–2♦–2NT), ur EGEN hand:
 *  · efter Puppet 3♣–3♦ och svararens 3♥ (4 spader) / 3♠ (4 hjärter): 4 i den
 *    högfärgen med 4-korts stöd, annars 3NT; efter 4♦/4♣ (båda): den bättre
 *    4-korts högfärgen (3♦ lovade minst en);
 *  · efter transfer + 3♠ (5♥4♠): 4♠ med 4 spader, 4♥ med 3 hjärter, annars 3NT;
 *    efter transfer + 4♥ (5-5): 4♠ med fler spader än hjärter, annars står 4♥;
 *  · efter 3NT-erbjudandet efter en transfer (exakt 5-korts högfärg): 4 i
 *    högfärgen med 3+ stöd (5-3-fit), annars står 3NT.
 * `resp` = svararens bud över sangen, `place` = svararens placering,
 * `openerMax` = mitt visade maximum (21 / 24 / 18 — styr accepten av 4NT). null =
 * inget val att göra (redan placerat).
 */
export function openerChoosesAfterSystemsOn(hand: Hand, resp: ResponseResult, place: ResponseResult, openerMax = 21): ResponseResult | null {
  const oLen = lengths(hand)
  // Kvantitativ 4NT direkt över mitt Puppet-svar (3♦/3♥/3♠/3NT): maximum → 6NT, annars pass. 6NT står.
  if (resp.rule === PUPPET.ask && place.call === '4NT') {
    return hcp(hand) >= openerMax ? { call: '6NT', rule: 'accepterar slaminbjudan', explanation: tx({ sv: 'Maximum mot partnerns kvantitativa 4NT → 6NT.', en: "Maximum opposite partner's quantitative 4NT → 6NT." }) } : { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Minimum mot partnerns kvantitativa 4NT → pass.', en: "Minimum opposite partner's quantitative 4NT → Pass." }) }
  }
  if (resp.rule === PUPPET.ask && place.call === '6NT') return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Partnern satte 6NT → pass.', en: 'Partner placed the contract in 6NT → Pass.' }) }
  const game = (m: Suit, why: Flersprak): ResponseResult => ({ call: `4${BID[m]}`, rule: PUPPET.choose, explanation: tx({ sv: `${why.sv} → 4${SYM[m]}.`, en: `${why.en} → 4${SYM[m]}.` }) })

  if (resp.rule === PUPPET.ask) {
    if (place.call === '3H') return oLen.spades >= 4 ? game('spades', { sv: 'partnern visade 4 spader och jag har 4', en: 'partner showed 4 spades and I have 4' }) : { call: '3NT', rule: PUPPET.choose, explanation: tx({ sv: 'partnern visade 4 spader, jag har inte 4 → 3NT.', en: "partner showed 4 spades, I don't have 4 → 3NT." }) }
    if (place.call === '3S') return oLen.hearts >= 4 ? game('hearts', { sv: 'partnern visade 4 hjärter och jag har 4', en: 'partner showed 4 hearts and I have 4' }) : { call: '3NT', rule: PUPPET.choose, explanation: tx({ sv: 'partnern visade 4 hjärter, jag har inte 4 → 3NT.', en: "partner showed 4 hearts, I don't have 4 → 3NT." }) }
    if (place.call === '4D' || place.call === '4C') {
      const m = betterFourCardMajor(hand)
      return m ? game(m, { sv: `partnern visade båda högfärgerna${place.call === '4C' ? ' med slamintresse' : ''} — min bättre 4-korts är ${SYM[m]}`, en: `partner showed both majors${place.call === '4C' ? ' with slam interest' : ''} — my better 4-card major is ${SYM[m]}` }) : null
    }
    return null
  }

  if (resp.rule === 'transfer (2NT)') {
    // Kvantitativ 4NT efter transfern (exakt 5-korts, jämn): max + 3-korts stöd → 6 i högfärgen, max → 6NT, annars pass.
    if (place.call === '4NT') {
      const m = fiveCardMajorShown(resp)!
      if (hcp(hand) < openerMax) return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Minimum mot partnerns kvantitativa 4NT → pass.', en: "Minimum opposite partner's quantitative 4NT → Pass." }) }
      if (oLen[m] >= 3) return { call: `6${BID[m]}`, rule: 'accepterar slaminbjudan', explanation: tx({ sv: `Maximum med 3-korts stöd i partnerns 5-korts ${SYM[m]} → 6${SYM[m]}.`, en: `Maximum with 3-card support for partner's 5-card ${SYM[m]} → 6${SYM[m]}.` }) }
      return { call: '6NT', rule: 'accepterar slaminbjudan', explanation: tx({ sv: 'Maximum utan stöd → 6NT.', en: 'Maximum without support → 6NT.' }) }
    }
    if (place.call === '6NT') return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Partnern satte 6NT → pass.', en: 'Partner placed the contract in 6NT → Pass.' }) }
    if (place.rule === PUPPET.transferFourSpades || (place.call === '3S' && resp.call === '3D')) {
      if (oLen.spades >= 4) return { call: '4S', rule: 'väljer högfärgsutgång', explanation: tx({ sv: 'partnern visade 5 hjärter och 4 spader; 4-korts spader → 4♠ (4-4-fit).', en: 'partner showed 5 hearts and 4 spades; 4-card spades → 4♠ (4-4 fit).' }) }
      if (oLen.hearts >= 3) return { call: '4H', rule: 'väljer högfärgsutgång', explanation: tx({ sv: 'partnern visade 5 hjärter och 4 spader; 3-korts hjärter → 4♥ (5-3-fit).', en: 'partner showed 5 hearts and 4 spades; 3-card hearts → 4♥ (5-3 fit).' }) }
      return { call: '3NT', rule: 'till spel', explanation: tx({ sv: 'partnern visade 5 hjärter och 4 spader; varken 3 hjärter eller 4 spader → 3NT.', en: 'partner showed 5 hearts and 4 spades; neither 3 hearts nor 4 spades → 3NT.' }) }
    }
    if (place.rule === PUPPET.transferFiveHearts || (place.call === '4H' && resp.call === '3H')) {
      if (oLen.spades > oLen.hearts) return { call: '4S', rule: 'väljer högfärgsutgång', explanation: tx({ sv: 'partnern visade 5 spader och 5 hjärter; fler spader → 4♠.', en: 'partner showed 5 spades and 5 hearts; more spades → 4♠.' }) }
      return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'partnern visade 5 spader och 5 hjärter; minst lika många hjärter → 4♥ står.', en: 'partner showed 5 spades and 5 hearts; at least as many hearts → 4♥ stands.' }) }
    }
    if (place.call === '3NT') {
      const m = fiveCardMajorShown(resp)
      if (m && oLen[m] >= 3) {
        const call = m === 'spades' ? '4S' : '4H'
        return { call, rule: 'väljer högfärgsutgång', explanation: tx({ sv: `3-korts stöd i den visade 5-korts högfärgen → ${m === 'spades' ? '4♠' : '4♥'}.`, en: `3-card support for the 5-card major shown → ${m === 'spades' ? '4♠' : '4♥'}.` }) }
      }
    }
  }
  return null
}
