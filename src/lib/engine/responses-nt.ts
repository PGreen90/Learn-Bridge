// Budmotorns svar på partnerns 1NT-öppning (15–17 balanserad), ostörd.
// Härlett ur systemboken §4.3. Returnerar samma form som övriga svarsmotorer.
//
// Detta är svararens FÖRSTA bud. Fortsättningar (Smolen efter 2♣–2♦, svararens
// rebud efter fullföljd transfer m.m.) hör till hela auktioner och tas i nästa
// steg. 3♣/3♦ (6+ kort, utgångskrav med slamintresse) byggda 2026-12-08
// (felrapport #135); 3♥/3♠ bjuds inte av motorn (överföringen täcker dem).

import type { Hand } from '../../types/bridge'
import { hcp, lengths } from './hand'
import type { ResponseResult } from './responses'
import { hasStopper } from './overcalls'

/** 1NT–3♣/3♦: 6+ kort, utgångskrav med slamintresse (§4.3). */
export const LÅGFÄRGSKRAV = 'lågfärg, slamintresse (1NT)'
export const LÅGFÄRGSKRAV_SVAR = 'stoppsvar på lågfärgen (1NT)'

/**
 * Vad svarar man på partnerns 1NT (15–17)? Systembok §4.3. `svagare` = hur många
 * hp partnerns sang ligger UNDER 15–17-skalan: 3 mot balanseringens 11–14
 * (§7.1, ägarbeslut 2026-12-08) — alla gränser höjs lika mycket. `lågfärgskrav` = 3♣/3♦
 * används (bara över vår ostörda 1NT-öppning, där fortsättningen finns).
 */
export function respondTo1NT(hand: Hand, svagare = 0, lågfärgskrav = false): ResponseResult {
  const p = hcp(hand) - svagare
  const g = (n: number) => n + svagare // gränsen som den ska läsas i förklaringen
  const len = lengths(hand)
  const sp = len.spades
  const he = len.hearts

  // ---- 5-4 i högfärgerna, inbjudan+ → Stayman (planerar Smolen vid GF) ----
  const fiveFourMajors = (sp === 5 && he === 4) || (he === 5 && sp === 4)
  if (fiveFourMajors && p >= 8) {
    return { call: '2C', rule: 'Stayman', explanation: `${g(8)}+ hp, 5-4 i högfärgerna → 2♣ (Stayman; Smolen om öppnaren saknar högfärg).` }
  }

  // ---- Garbage/drop-dead Stayman: svag hand (0–7), exakt 4-4 i högfärgerna,
  // kort klöver (4-4-4-1 eller 4-4-5-0) → 2♣ och PASSA öppnarens svar. Alla tre
  // svaren (2♦/2♥/2♠) landar i en 4-4-fit eller 4+ ruter, bättre än 1NT med
  // klöversingel/renons. Ingen 5-korts högfärg (då transfer i stället). ----
  if (p <= 7 && sp === 4 && he === 4 && len.clubs <= 1) {
    return { call: '2C', rule: 'Stayman', explanation: `Svag (0–${g(7)}), 4-4 i högfärgerna + kort ♣ → 2♣ (garbage Stayman; passar öppnarens svar).` }
  }

  // ---- 5-5 i högfärgerna: transferriktningen KODAR styrkan (ägarbeslut) ----
  //  svag (0–7)   → 2♣ (garbage-route: passa hf-svar, annars 2 i bästa hf över 2♦)
  //  inbjudan(8–9)→ 2♦ (transfer ♥), sedan 2♠  = 5-5, inbjudan
  //  GF (10+)     → 2♥ (transfer ♠), sedan 3♥  = 5-5, GF
  if (sp === 5 && he === 5) {
    if (p >= 10) return { call: '2H', rule: 'Jacoby-transfer', explanation: `5-5 i högfärgerna, utgångskrav → 2♥ (transfer till ♠; 3♥ sedan = 5-5).` }
    if (p >= 8) return { call: '2D', rule: 'Jacoby-transfer', explanation: `5-5 i högfärgerna, inbjudan → 2♦ (transfer till ♥; 2♠ sedan = 5-5).` }
    return { call: '2C', rule: 'Stayman', explanation: `5-5 i högfärgerna, svag → 2♣ (garbage; passar högfärgssvar, annars 2 i bästa högfärg).` }
  }

  // ---- 5+ högfärg → transfer (Jacoby) eller Texas ----
  const major = sp >= 5 && sp >= he ? 'spades' : he >= 5 ? 'hearts' : null
  if (major) {
    const L = len[major]
    const targetSym = major === 'hearts' ? '♥' : '♠'
    if (L >= 6 && p >= 10 && p <= 15) {
      // Texas: 4♦ → ♥, 4♥ → ♠. Utgång utan slamintresse.
      const call = major === 'hearts' ? '4D' : '4H'
      const shown = major === 'hearts' ? '4♦' : '4♥'
      return { call, rule: 'Texas', explanation: `6+ ${targetSym} → ${shown} (Texas — transfer till ${targetSym}, utgång).` }
    }
    // Jacoby: 2♦ → ♥, 2♥ → ♠. Svag signoff upp till mild slam.
    const call = major === 'hearts' ? '2D' : '2H'
    const shown = major === 'hearts' ? '2♦' : '2♥'
    return { call, rule: 'Jacoby-transfer', explanation: `5+ ${targetSym} → ${shown} (transfer till ${targetSym}).` }
  }

  // ---- 4-korts högfärg, inbjudan+ → Stayman ----
  if ((sp >= 4 || he >= 4) && p >= 8) {
    return { call: '2C', rule: 'Stayman', explanation: `${g(8)}+ hp med 4+ högfärg → 2♣ (Stayman).` }
  }

  // Härefter: ingen biudbar 4-korts högfärg.

  // ---- Minor Suit Stayman: 5-4+ i minorerna, GF/slam ----
  const mss = (len.clubs >= 5 && len.diamonds >= 4) || (len.diamonds >= 5 && len.clubs >= 4)
  if (mss && p >= 13) {
    return { call: '2S', rule: 'Minor Suit Stayman', explanation: `${g(13)}+ hp, 5-4+ i minorerna utan högfärg → 2♠ (Minor Suit Stayman, utgångskrav/slam).` }
  }

  // ---- 6+ lågfärg, utgångskrav med slamintresse (felrapport #135): 10+ med
  // singel/renons, annars 14+. Öppnaren visar sina högfärgsstopp. ----
  const minor = len.clubs >= 6 ? 'clubs' : len.diamonds >= 6 ? 'diamonds' : null
  const kort = Math.min(sp, he, len.clubs, len.diamonds) <= 1
  if (lågfärgskrav && minor && p >= (kort ? 10 : 14)) {
    const [call, sym] = minor === 'clubs' ? ['3C', '♣'] : ['3D', '♦']
    return { call, rule: LÅGFÄRGSKRAV, explanation: `6+ ${sym} och ${kort ? '10+ hp med en kort färg' : '14+ hp'} → 3${sym} (utgångskrav, slamintresse).` }
  }

  // ---- NT-stegen (balanserade/övriga utan högfärg) ----
  if (p >= 16) {
    return { call: '4NT', rule: '4NT kvantitativ', explanation: `${g(16)}+ balanserad → 4NT (kvantitativ slaminbjudan).` }
  }
  if (p >= 10) {
    return { call: '3NT', rule: '3NT till spel', explanation: `${g(10)}+ hp utan högfärg → 3NT (till spel).` }
  }
  if (p >= 8) {
    return { call: '2NT', rule: '2NT inbjudan', explanation: `Balanserad (${g(8)}–${g(9)}) → 2NT (inbjudan).` }
  }
  return { call: 'P', rule: 'pass', explanation: `Ingen utgångschans → pass.` }
}

/** Öppnarens svar på 1NT–3♣/3♦: 3NT = båda högfärgerna stoppade, 3♥/3♠ = bara den, 4m = ingen. */
export function openerAnswersMinorForce(hand: Hand, response: string): ResponseResult {
  const m = response[1]
  const sym = m === 'C' ? '♣' : '♦'
  const [h, s] = [hasStopper(hand, 'hearts'), hasStopper(hand, 'spades')]
  if (h && s) return { call: '3NT', rule: LÅGFÄRGSKRAV_SVAR, explanation: 'Stopp i båda högfärgerna → 3NT.' }
  if (h || s) return { call: h ? '3H' : '3S', rule: LÅGFÄRGSKRAV_SVAR, explanation: `Stopp i ${h ? '♥ men inte i ♠ → 3♥' : '♠ men inte i ♥ → 3♠'} (krav).` }
  return { call: `4${m}`, rule: LÅGFÄRGSKRAV_SVAR, explanation: `Inget högfärgsstopp → 4${sym} (krav).` }
}

/**
 * Svararens fortsättning. Slamvärden = 16 (31 mot visade 15), där kortheten i
 * högfärgen öppnaren INTE stoppar räknas (singel 3, renons 5 — inga bortkastade
 * honnörer mittemot). Slamvärden → 4m sätter trumfen; annars sang med eget stopp
 * i luckan, i sista hand 5m. Efter öppnarens 4m: `slam` = kaptenen utreder.
 */
export function responderAfterMinorForce(hand: Hand, response: string, answer: string): ResponseResult | 'slam' {
  const m = response[1]
  const sym = m === 'C' ? '♣' : '♦'
  const len = lengths(hand)
  const korthet = (s: 'hearts' | 'spades') => (len[s] === 0 ? 5 : len[s] === 1 ? 3 : 0)
  const luckor: ('hearts' | 'spades')[] = answer === '3NT' ? [] : answer === '3H' ? ['spades'] : answer === '3S' ? ['hearts'] : ['hearts', 'spades']
  const slam = hcp(hand) + Math.max(0, ...luckor.map(korthet)) >= 16
  if (answer === `4${m}`) return slam ? 'slam' : { call: `5${m}`, rule: 'till spel', explanation: `Högfärgerna är öppna i sang och slamvärden saknas → 5${sym}.` }
  const stopp = luckor.every((s) => hasStopper(hand, s))
  if (slam && !(luckor.length && stopp && hcp(hand) < 16)) {
    return { call: `4${m}`, rule: 'sätter trumfen (krav)', explanation: `Slamvärden mot visade 15 → 4${sym} sätter trumfen (krav). Partnern visar sin billigaste kontroll.` }
  }
  if (answer === '3NT') return { call: 'P', rule: 'svararens pass', explanation: 'Båda högfärgerna är stoppade och slamvärden saknas → pass.' }
  return stopp
    ? { call: '3NT', rule: 'till spel', explanation: 'Jag har stoppet som saknas → 3NT.' }
    : { call: `5${m}`, rule: 'till spel', explanation: `Ingen av oss stoppar ${luckor[0] === 'hearts' ? '♥' : '♠'} och slamvärden saknas → 5${sym}.` }
}
