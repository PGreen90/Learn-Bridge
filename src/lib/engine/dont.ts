// Punkt 25: DONT mot motståndarnas 1NT, systembok §7.5.
//
// DONT (Disturb Opponents' NoTrump): visa en- och tvåfärgshänder på 2-läget och
// kunna stanna lågt.
//
//   X  = enfärgshand (oftast 6+); relä till 2♣
//   2♣ = ♣ + en högre färg (5-4+)
//   2♦ = ♦ + en högre färg (5-4+)
//   2♥ = ♥ + ♠ (5-4+)
//   2♠ = enbart ♠ (6+), svagare än X följt av 2♠

import type { Hand, Suit } from '../../types/bridge'
import { hcp, lengths } from './hand'
import type { ResponseResult } from './responses'
import { tx } from '../../i18n/tx'

const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const RANK_ORDER: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const rankIdx = (s: Suit) => RANK_ORDER.indexOf(s)
const DONT_BID: Record<Suit, string> = { clubs: '2C', diamonds: '2D', hearts: '2H', spades: '2S' }

/** Vårt DONT-bud över motståndarnas 1NT-öppning. §7.5. */
export function dontOvercall(hand: Hand): ResponseResult {
  const p = hcp(hand)
  const len = lengths(hand)
  const byLength = [...RANK_ORDER].sort((a, b) => len[b] - len[a])
  const [s1, s2] = byLength

  // Tvåfärgshand (5-4+): bjud den LÄGRE av de två färgerna (visar lägre + högre).
  if (len[s1] >= 5 && len[s2] >= 4) {
    const lower = rankIdx(s1) < rankIdx(s2) ? s1 : s2
    const higher = lower === s1 ? s2 : s1
    return { call: DONT_BID[lower], rule: 'DONT tvåfärg', explanation: tx({ sv: `5-4+ i ${SYM[lower]}+${SYM[higher]} → ${SYM[lower]} (DONT, lägre färgen).`, en: `5-4+ in ${SYM[lower]}+${SYM[higher]} → ${SYM[lower]} (DONT, the lower suit).` }) }
  }

  // Enfärgshand 6+.
  const single = RANK_ORDER.find((s) => len[s] >= 6)
  if (single) {
    // Svag spader-enfärgare → 2♠ (svagare än X följt av 2♠).
    if (single === 'spades' && p <= 10) {
      return { call: '2S', rule: 'DONT 2♠ (spader)', explanation: tx({ sv: `svag enfärgshand i ♠ (6+) → 2♠.`, en: `weak one-suiter in ♠ (6+) → 2♠.` }) }
    }
    return { call: 'X', rule: 'DONT X (enfärg)', explanation: tx({ sv: `enfärgshand i ${SYM[single]} (6+) → X (relä till 2♣, rättar sedan).`, en: `one-suiter in ${SYM[single]} (6+) → X (relay to 2♣, then correct).` }) }
  }

  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'ingen en-/tvåfärgshand → pass.', en: 'no one- or two-suiter → Pass.' }) }
}

/** Advancers svar på partnerns DONT-bud. §7.5. */
export function advanceDONT(hand: Hand, partnerCall: string): ResponseResult {
  // Efter X: påtvingad relä 2♣ (partnern passar/rättar till sin riktiga färg).
  if (partnerCall === 'X') {
    return { call: '2C', rule: 'DONT relä', explanation: tx({ sv: 'svar på X → 2♣ (pass-eller-rätta åt partnern).', en: 'answer to X → 2♣ (pass or correct for partner).' }) }
  }
  const len = lengths(hand)
  // 2♣ / 2♦ = den lägre färgen + en HÖGRE (5-4+). Med stöd (3+) i den visade
  // lägre färgen passar vi; UTAN stöd relä:ar vi ETT steg upp (pass-eller-rätta)
  // så partnern rättar till sin högre färg – annars fastnar vi i en misfit i den
  // lägre färgen (felrapport #20: Nord passade 2♣ med singel klöver).
  if (partnerCall === '2C' || partnerCall === '2D') {
    const shown: Suit = partnerCall === '2C' ? 'clubs' : 'diamonds'
    if (len[shown] >= 3) {
      return { call: 'P', rule: 'pass', explanation: tx({ sv: `Stöd i ${SYM[shown]} → passa partnerns 2${SYM[shown]}.`, en: `Support in ${SYM[shown]} → pass partner's 2${SYM[shown]}.` }) }
    }
    const relay = partnerCall === '2C' ? '2D' : '2H'
    const relaySym = partnerCall === '2C' ? '2♦' : '2♥'
    return { call: relay, rule: 'DONT pass-eller-rätta', explanation: tx({ sv: `Korthet i ${SYM[shown]} → ${relaySym} (pass-eller-rätta: partnern rättar till sin högre färg).`, en: `Shortness in ${SYM[shown]} → ${relaySym} (pass or correct: partner corrects to the higher suit).` }) }
  }
  // Efter 2♥ (hjärter+spader, 5-4+): välj alltid den LÄNGSTA högfärgen, lika
  // långa → pass (ägarbeslut 2026-12-08, felrapport #142: ♠T963 ♥AK3 passade).
  // Ersätter #83-gränsen "högst två hjärter och 4+ spader".
  if (partnerCall === '2H' && len.spades > len.hearts) {
    return { call: '2S', rule: 'DONT pass-eller-rätta', explanation: tx({ sv: `Fler spader än hjärter mot partnerns 2♥ (♥+♠) → 2♠ (till spel).`, en: `More spades than hearts opposite partner's 2♥ (♥+♠) → 2♠ (to play).` }) }
  }
  // Efter 2♥ med hjärterstöd, eller 2♠ (enfärg): passa.
  return { call: 'P', rule: 'pass', explanation: tx({ sv: 'stöd i partnerns visade färg → pass.', en: 'support for partner\'s shown suit → Pass.' }) }
}
