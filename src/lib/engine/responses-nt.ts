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
import { tx } from '../../i18n/tx'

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
    return { call: '2C', rule: 'Stayman', explanation: tx({ sv: `${g(8)}+ hp, 5-4 i högfärgerna → 2♣ (Stayman; Smolen om öppnaren saknar högfärg).`, en: `${g(8)}+ HCP, 5-4 in the majors → 2♣ (Stayman; Smolen if opener has no major).` }) }
  }

  // ---- Garbage/drop-dead Stayman: svag hand (0–7), exakt 4-4 i högfärgerna,
  // kort klöver (4-4-4-1 eller 4-4-5-0) → 2♣ och PASSA öppnarens svar. Alla tre
  // svaren (2♦/2♥/2♠) landar i en 4-4-fit eller 4+ ruter, bättre än 1NT med
  // klöversingel/renons. Ingen 5-korts högfärg (då transfer i stället). ----
  if (p <= 7 && sp === 4 && he === 4 && len.clubs <= 1) {
    return { call: '2C', rule: 'Stayman', explanation: tx({ sv: `Svag (0–${g(7)}), 4-4 i högfärgerna + kort ♣ → 2♣ (garbage Stayman; passar öppnarens svar).`, en: `Weak (0–${g(7)}), 4-4 in the majors + short ♣ → 2♣ (garbage Stayman; passes opener's reply).` }) }
  }

  // ---- 5-5 i högfärgerna: transferriktningen KODAR styrkan (ägarbeslut) ----
  //  svag (0–7)   → 2♣ (garbage-route: passa hf-svar, annars 2 i bästa hf över 2♦)
  //  inbjudan(8–9)→ 2♦ (transfer ♥), sedan 2♠  = 5-5, inbjudan
  //  GF (10+)     → 2♥ (transfer ♠), sedan 3♥  = 5-5, GF
  if (sp === 5 && he === 5) {
    if (p >= 10) return { call: '2H', rule: 'Jacoby-transfer', explanation: tx({ sv: `5-5 i högfärgerna, utgångskrav → 2♥ (transfer till ♠; 3♥ sedan = 5-5).`, en: `5-5 in the majors, game forcing → 2♥ (transfer to ♠; 3♥ next = 5-5).` }) }
    if (p >= 8) return { call: '2D', rule: 'Jacoby-transfer', explanation: tx({ sv: `5-5 i högfärgerna, inbjudan → 2♦ (transfer till ♥; 2♠ sedan = 5-5).`, en: `5-5 in the majors, invitational → 2♦ (transfer to ♥; 2♠ next = 5-5).` }) }
    return { call: '2C', rule: 'Stayman', explanation: tx({ sv: `5-5 i högfärgerna, svag → 2♣ (garbage; passar högfärgssvar, annars 2 i bästa högfärg).`, en: `5-5 in the majors, weak → 2♣ (garbage; passes a major reply, otherwise 2 of the better major).` }) }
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
      return { call, rule: 'Texas', explanation: tx({ sv: `6+ ${targetSym} → ${shown} (Texas — transfer till ${targetSym}, utgång).`, en: `6+ ${targetSym} → ${shown} (Texas — transfer to ${targetSym}, game).` }) }
    }
    // Jacoby: 2♦ → ♥, 2♥ → ♠. Svag signoff upp till mild slam.
    const call = major === 'hearts' ? '2D' : '2H'
    const shown = major === 'hearts' ? '2♦' : '2♥'
    return { call, rule: 'Jacoby-transfer', explanation: tx({ sv: `5+ ${targetSym} → ${shown} (transfer till ${targetSym}).`, en: `5+ ${targetSym} → ${shown} (transfer to ${targetSym}).` }) }
  }

  // ---- 4-korts högfärg, inbjudan+ → Stayman ----
  if ((sp >= 4 || he >= 4) && p >= 8) {
    return { call: '2C', rule: 'Stayman', explanation: tx({ sv: `${g(8)}+ hp med 4+ högfärg → 2♣ (Stayman).`, en: `${g(8)}+ HCP with a 4+ major → 2♣ (Stayman).` }) }
  }

  // Härefter: ingen biudbar 4-korts högfärg.

  // ---- Minor Suit Stayman: 5-4+ i minorerna, GF/slam ----
  const mss = (len.clubs >= 5 && len.diamonds >= 4) || (len.diamonds >= 5 && len.clubs >= 4)
  if (mss && p >= 13) {
    return { call: '2S', rule: 'Minor Suit Stayman', explanation: tx({ sv: `${g(13)}+ hp, 5-4+ i minorerna utan högfärg → 2♠ (Minor Suit Stayman, utgångskrav/slam).`, en: `${g(13)}+ HCP, 5-4+ in the minors, no major → 2♠ (Minor Suit Stayman, game forcing/slam).` }) }
  }

  // ---- 6+ lågfärg, utgångskrav med slamintresse (felrapport #135): 10+ med
  // singel/renons, annars 14+. Öppnaren visar sina högfärgsstopp. ----
  const minor = len.clubs >= 6 ? 'clubs' : len.diamonds >= 6 ? 'diamonds' : null
  const kort = Math.min(sp, he, len.clubs, len.diamonds) <= 1
  if (lågfärgskrav && minor && p >= (kort ? 10 : 14)) {
    const [call, sym] = minor === 'clubs' ? ['3C', '♣'] : ['3D', '♦']
    return { call, rule: LÅGFÄRGSKRAV, explanation: tx({ sv: `6+ ${sym} och ${kort ? '10+ hp med en kort färg' : '14+ hp'} → 3${sym} (utgångskrav, slamintresse).`, en: `6+ ${sym} and ${kort ? '10+ HCP with a short suit' : '14+ HCP'} → 3${sym} (game forcing, slam interest).` }) }
  }

  // ---- NT-stegen (balanserade/övriga utan högfärg) ----
  if (p >= 16) {
    return { call: '4NT', rule: '4NT kvantitativ', explanation: tx({ sv: `${g(16)}+ balanserad → 4NT (kvantitativ slaminbjudan).`, en: `${g(16)}+ balanced → 4NT (quantitative slam invitation).` }) }
  }
  if (p >= 10) {
    return { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `${g(10)}+ hp utan högfärg → 3NT (till spel).`, en: `${g(10)}+ HCP, no major → 3NT (to play).` }) }
  }
  if (p >= 8) {
    return { call: '2NT', rule: '2NT inbjudan', explanation: tx({ sv: `Balanserad (${g(8)}–${g(9)}) → 2NT (inbjudan).`, en: `Balanced (${g(8)}–${g(9)}) → 2NT (invitational).` }) }
  }
  return { call: 'P', rule: 'pass', explanation: tx({ sv: `Ingen utgångschans → pass.`, en: `No game prospects → Pass.` }) }
}

/** Öppnarens svar på 1NT–3♣/3♦: 3NT = båda högfärgerna stoppade, 3♥/3♠ = bara den, 4m = ingen. */
export function openerAnswersMinorForce(hand: Hand, response: string): ResponseResult {
  const m = response[1]
  const sym = m === 'C' ? '♣' : '♦'
  const [h, s] = [hasStopper(hand, 'hearts'), hasStopper(hand, 'spades')]
  if (h && s) return { call: '3NT', rule: LÅGFÄRGSKRAV_SVAR, explanation: tx({ sv: 'Stopp i båda högfärgerna → 3NT.', en: 'Stoppers in both majors → 3NT.' }) }
  if (h || s) return { call: h ? '3H' : '3S', rule: LÅGFÄRGSKRAV_SVAR, explanation: tx({ sv: `Stopp i ${h ? '♥ men inte i ♠ → 3♥' : '♠ men inte i ♥ → 3♠'} (krav).`, en: `Stopper in ${h ? '♥ but not ♠ → 3♥' : '♠ but not ♥ → 3♠'} (forcing).` }) }
  return { call: `4${m}`, rule: LÅGFÄRGSKRAV_SVAR, explanation: tx({ sv: `Inget högfärgsstopp → 4${sym} (krav).`, en: `No major-suit stopper → 4${sym} (forcing).` }) }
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
  if (answer === `4${m}`) return slam ? 'slam' : { call: `5${m}`, rule: 'till spel', explanation: tx({ sv: `Högfärgerna är öppna i sang och slamvärden saknas → 5${sym}.`, en: `The majors are wide open in notrump and slam values are lacking → 5${sym}.` }) }
  const stopp = luckor.every((s) => hasStopper(hand, s))
  if (slam && !(luckor.length && stopp && hcp(hand) < 16)) {
    return { call: `4${m}`, rule: 'sätter trumfen (krav)', explanation: tx({ sv: `Slamvärden mot visade 15 → 4${sym} sätter trumfen (krav). Partnern visar sin billigaste kontroll.`, en: `Slam values opposite a shown 15 → 4${sym} sets trumps (forcing). Partner shows the cheapest control.` }) }
  }
  if (answer === '3NT') return { call: 'P', rule: 'svararens pass', explanation: tx({ sv: 'Båda högfärgerna är stoppade och slamvärden saknas → pass.', en: 'Both majors are stopped and slam values are lacking → Pass.' }) }
  return stopp
    ? { call: '3NT', rule: 'till spel', explanation: tx({ sv: 'Jag har stoppet som saknas → 3NT.', en: 'I hold the missing stopper → 3NT.' }) }
    : { call: `5${m}`, rule: 'till spel', explanation: tx({ sv: `Ingen av oss stoppar ${luckor[0] === 'hearts' ? '♥' : '♠'} och slamvärden saknas → 5${sym}.`, en: `Neither of us stops ${luckor[0] === 'hearts' ? '♥' : '♠'} and slam values are lacking → 5${sym}.` }) }
}
