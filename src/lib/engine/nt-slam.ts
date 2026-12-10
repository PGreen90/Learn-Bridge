// Slamutredning över en naturlig sangöppning: Gerber 4♣ (§6.4) — ÄRLIGT.
//
// ÄGARBESLUT 2026-07-07 ("ärliga slamportar"): kaptenen (svararen) beslutar på
// SIN hand + partnerns VISADE intervall, aldrig på partnerns faktiska kort.
// Gerber-/kungsvaren är ärliga (svararens egen hand); kaptenen HÄRLEDER
// partnerns ess/kungar ur svaret + sin egen hand. Tvetydigheten i 4♦/5♦
// (0 eller 4) löses med egen hand (har jag ett ess kan partnern inte ha fyra),
// annars antas det låga (pessimistiskt → stannar hellre än chansar).
//
// Portarna (redan ärliga sedan tidigare):
//  • över 1NT (15–17): egen 18+ hp → Gerber (33+ mot minimum). 16–17 = den
//    kvantitativa 4NT-inbjudan i den vanliga svarskedjan.
//  • över 2NT (20–21): egen 13+ hp → Gerber. 11–12 = kvantitativ 4NT.
//  • över 1NT-ÅTERBUDET (1m–1M–1NT, 12–14; F1 familj A): egen 21+ hp → Gerber;
//    egen 19–20 hp → NY kvantitativ 4NT-inbjudan (öppnaren accepterar 6NT med
//    13–14, passar med 12). Förr räknade porten parets FAKTISKA hp — borttaget.

import type { Hand } from '../../types/bridge'
import { hcp, isBalanced, lengths } from './hand'
import { countAces, countKings, respondToGerber, respondToGerberKingAsk } from './slam'
import type { SlamBid, SlamRole, SlamTurn } from './slam-auction'
import { tx } from '../../i18n/tx'


/**
 * Kvalificerar svararens hand för Gerber (gemensamt för 1NT/2NT): balanserad,
 * ingen biudbar 4-korts högfärg (Stayman/transfer sköter dem) och inte 5-4+ i
 * minorerna (Minor Suit Stayman / minorfråga). Poänggränsen skiljer sig åt och
 * kollas av respektive wrapper.
 */
function qualifiesForGerber(responderHand: Hand): boolean {
  if (!isBalanced(responderHand)) return false
  const len = lengths(responderHand)
  if (len.spades >= 4 || len.hearts >= 4) return false
  const mss = (len.clubs >= 5 && len.diamonds >= 4) || (len.diamonds >= 5 && len.clubs >= 4)
  if (mss) return false
  return true
}

/**
 * Svararens FÖRSTA bud över partnerns naturliga 1NT/2NT när handen är en
 * Gerber-hand: 4♣. Bara svararens egen hand + det visade intervallet (över
 * 1NT 15–17: egen 18+; över 2NT 20–21: egen 13+). null = ingen slamhand → den
 * vanliga svarskedjan (respondTo1NT/respondTo2NT). Beslutstabellens rad för
 * svaret (auction-decide.ts) läser den här; manusets sekvenser nedan börjar
 * med samma bud, så tabell och manus kan aldrig glida isär.
 */
export function gerberAsk(responderHand: Hand, over: '1NT' | '2NT'): SlamTurn | null {
  if (!qualifiesForGerber(responderHand)) return null
  if (hcp(responderHand) < (over === '1NT' ? 18 : 13)) return null // därunder: kvantitativ 4NT i svarskedjan
  return { role: 'svarare', call: '4C', rule: 'Gerber', explanation: tx({ sv: `Balanserad, slamläge → 4♣ (Gerber, frågar ess).`, en: `Balanced, slam zone → 4♣ (Gerber, asks for aces).` }) }
}

/** Gerber-slamutredning över partnerns 1NT (visade 15–17). null = ingen slamhand. */
export function gerberInvestigation(openerHand: Hand, responderHand: Hand): SlamTurn[] | null {
  const ask = gerberAsk(responderHand, '1NT')
  if (!ask) return null
  return playGerber(openerHand, responderHand, 15)
}

/**
 * Gerber-slamutredning över partnerns 2NT (visade 20–21). null = ingen slamhand →
 * den vanliga 2NT-kedjan (respondTo2NT) fortsätter; 11–12 stannar som
 * kvantitativ 4NT (inbjudan) där.
 */
export function gerber2NTInvestigation(openerHand: Hand, responderHand: Hand): SlamTurn[] | null {
  const ask = gerberAsk(responderHand, '2NT')
  if (!ask) return null
  return playGerber(openerHand, responderHand, 20)
}

/**
 * Slamutredning över öppnarens 1NT-ÅTERBUD (1m–1M–1NT, visade 12–14 bal; F1
 * familj A, jämn svarare). Kaptenen räknar SIN hp mot det visade intervallet:
 *  • 21+ (33 även mot minimum)  → driv: Gerber 4♣.
 *  • 19–20 (33 bara mot maximum) → kvantitativ 4NT-inbjudan; öppnaren dömer på
 *    SIN hand (13–14 → 6NT, 12 → pass).
 * null = under kanske-zonen → den vanliga kedjan (NMF / sang-stegen) står kvar.
 * Svararen måste vara jämn UTAN 5-korts färg — "jämn hand utan färg att visa"
 * (§5b beslut 1, 2026-09-05): 5-korts högfärg jagar 5-3-fit via NMF, och handen
 * med 6+ högfärg eller 5+ i öppnarens lågfärg visar färgen via NMF och frågar
 * sedan i den satta trumfen. Gerber frågar aldrig för en färg.
 */
/**
 * Svararens FÖRSTA slambud över öppnarens 1NT-återbud (12–14) ur EGEN hand:
 * jämn utan 5-korts färg, 21+ → Gerber 4♣; 19–20 → kvantitativ 4NT; annars null.
 */
export function gerberRebidFirstStep(responderHand: Hand): SlamTurn | null {
  if (!isBalanced(responderHand)) return null
  const len = lengths(responderHand)
  if (Math.max(len.clubs, len.diamonds, len.hearts, len.spades) >= 5) return null
  const p = hcp(responderHand)
  if (p >= 21) return { role: 'svarare', call: '4C', rule: 'Gerber', explanation: tx({ sv: `Balanserad, slamläge → 4♣ (Gerber, frågar ess).`, en: `Balanced, slam zone → 4♣ (Gerber, asks for aces).` }) }
  if (p >= 19) {
    // Slaminbjudande jämn hand (19–20): har svararen en 4-korts HÖGFÄRG (den hen
    // bjöd på 1-läget) håller vi budgivningen LÅG via New Minor Forcing i stället
    // för att hoppa 4NT kvantitativt (felrapport #73, ägarbeslut 2026-09-17) —
    // utgång är känd, så utforska öppnarens min/max + dolda fit först. `null` →
    // flödet faller till NMF. Utan 4-korts högfärg (svarade 1♦) → 4NT kvantitativt.
    if (len.hearts >= 4 || len.spades >= 4) return null
    return {
      role: 'svarare',
      call: '4NT',
      rule: 'kvantitativ 4NT',
      explanation: tx({ sv: `Jämn slaminbjudan mot visade 12–14 → 4NT (inbjuder 6NT; partnern går vidare med mer än minimum).`, en: `Balanced slam invitation opposite the shown 12–14 → 4NT (invites 6NT; partner bids on with more than a minimum).` }),
    }
  }
  return null
}


/**
 * Partnern dömer kaptenens kvantitativa 4NT över 1NT-återbudet på SIN hand mot
 * sitt eget visade intervall (`shownMin` = 12): mer än minimum → 6NT, annars pass.
 */
export function quantitativeAnswer(hand: Hand, shownMin: number): SlamTurn {
  return hcp(hand) >= shownMin + 1
    ? { role: 'öppnare', call: '6NT', rule: 'kvantitativ 4NT: accept', explanation: tx({ sv: `Mer än minimum → accepterar, 6NT.`, en: `More than a minimum → accepts, 6NT.` }) }
    : { role: 'öppnare', call: 'P', rule: 'kvantitativ 4NT: avböjer', explanation: tx({ sv: `Blott minimum → passar 4NT.`, en: `Bare minimum → passes 4NT.` }) }
}

// En funktion (inte en konstant), så texten följer det AKTIVA språket vid anropet.
const gerberAskTurn = (): SlamTurn => ({ role: 'svarare', call: '4C', rule: 'Gerber', explanation: tx({ sv: `Balanserad, slamläge → 4♣ (Gerber, frågar ess).`, en: `Balanced, slam zone → 4♣ (Gerber, asks for aces).` }) })

/** Spelar Gerber-dialogen till slut med två händer, tur för tur ur EN hand — bara facit-testernas förare sedan familj 6 (motorn går genom raden *slam*). */
function playGerber(openerHand: Hand, responderHand: Hand, partnerMin: number): SlamTurn[] {
  const turns: SlamTurn[] = [gerberAskTurn()]
  let role: SlamRole = 'öppnare'
  for (let guard = 0; guard < 6; guard++) {
    const t = gerberTurn(role, role === 'svarare' ? responderHand : openerHand, partnerMin, turns)
    if (!t || t.call === 'P') break // partnerns pass på placeringen är underförstått i manuset
    turns.push(t)
    role = role === 'svarare' ? 'öppnare' : 'svarare'
  }
  return turns
}

/**
 * Gerber-dialogen (§6.4) en tur i taget ur EN hand, efter kaptenens 4♣ (`sofar[0]`):
 * öppnarens ess-svar, kaptenens placering (4NT stopp / 5♣ kungfråga / 6NT),
 * öppnarens kungsvar, kaptenens 6NT/7NT. Ess-/kungsvaren är öppnarens egna;
 * kaptenen härleder antalet ur SVARET + sin egen hand (aldrig partnerns kort).
 * `partnerMin` = undre gränsen i partnerns visade intervall (storslamszonen
 * räknas alltid mot minimum — aldrig hopp om maximum). null = ingen tur.
 */
export function gerberTurn(role: SlamRole, hand: Hand, partnerMin: number, sofar: SlamBid[]): SlamTurn | null {
  if (sofar.length === 0 || sofar[0].role !== 'svarare' || sofar[0].call !== '4C') return null
  if (sofar[sofar.length - 1].role === role) return null
  const after = sofar.slice(1)
  if (after.length === 0) {
    const a = respondToGerber(hand)
    return { role: 'öppnare', call: a.call, rule: a.rule, explanation: a.explanation }
  }
  // Kaptenen placerar i sang: stoppet 4NT, slammen 6/7NT. Gerber frågar aldrig
  // för en egen färg (§5b beslut 1, 2026-09-05): färgen visas först (NMF) och
  // slammen går via 4NT RKC i den satta trumfen.
  const place = (level: 4 | 5 | 6 | 7): string => `${level}NT`
  const namn = (call: string): string => call
  const aceCall = after[0].call
  if (after.length === 1) {
    // Härled partnerns ess ur svaret + egen hand. 4♦ = 0 ELLER 4: har kaptenen
    // själv ett ess är 4 omöjligt (bara 4 finns) → 0; med 0 egna ess antas det
    // låga (pessimistiskt — hellre missa en extrem slam än chansa).
    const ownAces = countAces(hand)
    const partnerAces = aceCall === '4H' ? 1 : aceCall === '4S' ? 2 : aceCall === '4NT' ? 3 : 0
    const aceCertain = aceCall !== '4D' || ownAces >= 1
    const missing = 4 - ownAces - partnerAces
    if (missing >= 2) return { role: 'svarare', call: place(4), rule: 'Gerber: stannar', explanation: tx({ sv: `två ess saknas → stannar i ${namn(place(4))}.`, en: `two aces missing → stops in ${namn(place(4))}.` }) }
    const floor = hcp(hand) + partnerMin
    if (missing === 0 && aceCertain && floor >= 37) {
      // Alla ess + storslamszon mot visat minimum → kungfråga 5♣, placera 6/7.
      return { role: 'svarare', call: '5C', rule: 'Gerber kungfråga', explanation: tx({ sv: `alla ess + storslamszon → 5♣ (frågar kungar).`, en: `all the aces + grand slam zone → 5♣ (asks for kings).` }) }
    }
    return { role: 'svarare', call: place(6), rule: 'slamavslut', explanation: missing === 0 ? tx({ sv: `alla ess → ${namn(place(6))}.`, en: `all the aces → ${namn(place(6))}.` }) : tx({ sv: `ett ess saknas → ${namn(place(6))} (lillslam).`, en: `one ace missing → ${namn(place(6))} (small slam).` }) }
  }
  if (after[1].call !== '5C') {
    // Kaptenen placerade (4NT stannar / 6NT / 7NT) → partnern passar. Sägs
    // uttryckligen så att 4NT-stoppet aldrig läses som en essfråga.
    return after.length === 2 ? { role: 'öppnare', call: 'P', rule: 'pass', explanation: tx({ sv: `partnern placerade i ${after[1].call} → pass.`, en: `partner placed the contract in ${after[1].call} → Pass.` }) } : null
  }
  if (after.length === 2) {
    const k = respondToGerberKingAsk(hand)
    return { role: 'öppnare', call: k.call, rule: k.rule, explanation: k.explanation }
  }
  if (after.length === 3) {
    // Härled kungarna ur svaret + egen hand (5♦ = 0 eller 4 → egen kung avgör).
    const kingCall = after[2].call
    const ownKings = countKings(hand)
    const partnerKings = kingCall === '5H' ? 1 : kingCall === '5S' ? 2 : kingCall === '5NT' ? 3 : 0
    const grand = ownKings + partnerKings >= 3
    return { role: 'svarare', call: grand ? place(7) : place(6), rule: 'slamavslut', explanation: grand ? tx({ sv: `alla ess + kungarna räcker → storslam ${namn(place(7))}.`, en: `all the aces + enough kings → grand slam ${namn(place(7))}.` }) : tx({ sv: `alla ess men för få kungar → ${namn(place(6))}.`, en: `all the aces but too few kings → ${namn(place(6))}.` }) }
  }
  return null
}
