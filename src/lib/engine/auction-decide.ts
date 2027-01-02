// BESLUTSTABELLEN — steg 3 "val" i den nya beslutsfunktionen
// (docs/motorbyte-plan.md §2, etapp 3). Varje stol bjuder som en människa:
// EGEN hand + auktionen hittills → ett bud. Ingen annan hand finns att läsa här,
// och det är konstruktionen som garanterar ärlig inferens (kikvakten,
// `kikvakt.test.ts`, bevisar det för varje familj som flyttar in).
//
// Tabellen växer familj för familj (etapp 3: den ostörda linjen, etapp 4:
// konkurrensen). En rad = ett LÄGE (ett villkor på fakta ur `auction-facts.ts`)
// → en kunskapsfunktion (openings.ts, responses*.ts, rebids.ts …). Lägena ska
// vara exakta och inbördes uteslutande, så ordningen i tabellen är ointressant;
// första rad vars läge stämmer OCH vars val ger ett bud väljer budet. Stämmer
// ingen rad svarar tabellen null och det gamla lagret (manus + detektorer i
// `auction-live.ts`) tar vid — tills alla familjer flyttat och det lagret rivs
// (etapp 5).
//
// Familjer som flyttat in:
//   1. Öppningen (2026-09-04): ingen har öppnat → `classifyOpening` med
//      position 1–4 i varvet från given och stolens sårbarhet.
//   2. Svaret (2026-09-04): partnern öppnade, motståndarna har passat, jag har
//      inte bjudit → svarsfunktionen för öppningsbudet (`responseDecision`),
//      passad hand → Drury över 1M; Gerber-handen frågar 4♣ över 1NT/2NT.
//      Öppningar utan svarsregler (4NT, 5m …) lämnas åt det gamla lagret.
//   3. Öppnarens återbud (2026-09-05): jag öppnade, partnern svarade ostört →
//      `openerSecondBid` med partnerns bud SOM JAG SER DET: bud + systemregel
//      härledd ur den nakna auktionen (`partnerResponseAsSeen`), aldrig ur
//      partnerns hand eller partnerns cachade regel. Gerber-frågan besvaras
//      med esssvaret. Svar utan återbudsregel lämnas åt det gamla lagret.
//   4a. Svararens andra bud (2026-09-05): jag svarade, partnern gav återbud
//      ostört → `responderSecondDecision`: manusets grenordning (systems on
//      efter 2♣–2♦–2NT / 2♣-positivt / hopp i egen minor / hopphöjning /
//      reverse–hoppskift / Jacoby–inverterad fit / splinter-relä / MSS /
//      1NT-återbudet, sedan `responderSecondBid`) där varje slamgren ger
//      KAPTENENS FÖRSTA STEG ur egen hand (`slamCaptainFirstStep` m.fl.).
//      Partnerns återbud läses med `rebidAsSeen`.
//   4b. Öppnarens tredje bud (2026-09-05): jag öppnade, partnern svarade, jag
//      gav återbud, partnern bjöd sitt andra bud — allt ostört →
//      `openerThirdDecision`: manusets grenar i samma ordning (2/1 försenat
//      stöd · NMF · fjärde färg · 1NT-auktionens inbjudan · semi-forcing 1NT ·
//      egen höjning + inbjudan · inverterad broms · reverse + preferens ·
//      2NT-checkback · 5-3-jakt · systems on efter 2♣–2♦–2NT · 2NT-öppningens
//      val efter Smolen/3NT-erbjudandet). Partnerns andra bud läses med
//      `secondAsSeen`; mitt eget återbud med samma `rebidAsSeen` som svararen
//      använder (den läser bara auktionen).
//   5. Slamutredningen per stol + svararens tredje bud (2026-09-05):
//      · raden *slam*: en slamsekvens pågår (kaptenens första slambud finns i
//        auktionen — `slamSituation` läser uppsättningen ur AUKTIONEN: trumf,
//        partnerns visade minimum, inbjudningsbud, kravläge) → nästa tur ur
//        EGEN hand: `slamTurn` (cue-ronden, 4NT, svar, placering, 5NT,
//        stopp, rättelse, inbjudans dom), `gerberTurn`, `exclusionTurn`,
//        `mssTurn`. Kaptenen (svararen) spelar upp sitt eget beslut på
//        prefixet för att få sin egen avsikt (samma hand, samma auktion);
//        öppnaren läser trumfen ur auktionen. Där 4NT är tvetydigt ur
//        öppnarens stol (reverse/hoppskift utan inbjudan, 2♣ med egen solid
//        färg, 4NT över 1NT-återbudet — bok-mot-motor-fynd 6) tiger raden.
//      · raden *svar3*: svararens tredje bud ur egen hand
//        (`responderThirdDecision`): slamsekvensens första steg efter 2/1-
//        försenat stöd och NMF-stöd, placeringarna efter NMF / fjärde färg /
//        inverterad broms / 2NT-checkback, systems on-placeringen efter
//        2♣–2♦–2NT.
//      · raden *fjärde*: öppnarens fjärde bud — valet efter Smolen och
//        3NT-erbjudandet i systems on efter 2♣–2♦–2NT.
//   Etapp 4 (konkurrensen):
//   E4.1. Inkliv och advance (2026-09-08):
//      · raden *inkliv*: motståndarna öppnade 1 i färg, vår sida tyst, direkt
//        sits eller balansering → `overcall` (enkelt inkliv, hoppinkliv, 1NT,
//        Michaels, ovanlig 2NT, upplysnings-X — eller pass).
//      · raden *advance*: advancerns första bud — partnerns naturliga inkliv
//        (1-/2-läget, svararen tyst) → `advanceOvercall`; tvåfärgsinkliv →
//        `advanceTwoSuiter` (även när de höjt sin färg); 1NT-inkliv →
//        sangsystemet (systems on).
//      · raden *inkliv2*: inklivarens andra tur — svaret på cue-höjningen
//        (tyst / efter deras vidarebud), svaret på fit-jumpen, stöd åt
//        advancerns nya färg, 1NT-inklivets fullföljd, Michaels-svaret på
//        pass-eller-rätta, tvåfärgsinklivets flykt/fortsättning.
//      · raden *advance2*: advancerns senare bud — preferens till inklivs-
//        färgen, tävla till fiten (lagen om totala stick), cue-bjudarens
//        fortsättning. Kunskapen bor i `overcall-continuations.ts`.
//   E4.2. Dubblingsfamiljen (2026-09-08): upplysningsdubblingen på VÅR sida.
//      · raden *dubbling*: de bjöd två 1-lägesfärger (1♦–P–1♥) och jag sitter
//        över svararen → `takeoutOfResponse` (4-4 i de objudna från 10 hp,
//        eller den starka 17+-enfärgshanden — eller pass).
//      · raden *x-svar*: partnerns X är senaste icke-pass (tvunget svar,
//        `answerTakeoutDouble`) eller de bjöd över X:et (fritt svar,
//        `advancerFreeBidAfterDouble`, annars pass).
//      · raden *x-dubblaren*: dubblarens senare turer — svaret på partnerns
//        cue, höjningen av svaret vägd mot vad svaret visade, det starka
//        återbudet (17+, X + egen färg) och dess dom, 3NT över partnerns 2NT,
//        straffdubblingen, sist preferens/tävla till fiten.
//      · raden *x-advancern*: advancerns senare bud — stödstegen på det starka
//        återbudet, domen på 3-hoppet, svaret på dubblarens cue efter min
//        responsiva X, straffdubblingen, sist preferens/tävla till fiten.
//      Kunskapen bor i `double-continuations.ts`.
//   E4.3. När de stör vår öppning (2026-09-08): negativ dubbling, stöddubbling,
//      Jordan. (Inklivet över vårt svar väntar på familj 4:s öppnarrader.)
//      · raden *svar-stört*: partnern öppnade 1 i färg, LHO störde (färg-
//        inkliv, 1NT, X, 2NT, cue), min första tur → `contestedResponse`
//        (negativ X, fritt bud, cue, konkurrenshöjning, NT med stopp; K3-
//        tabellen mot 1NT/tvåfärg; Jordan 2NT/XX/höjning mot deras X).
//        Tvåfärgsinklivet läses ur auktionen, aldrig ur motståndarens regel.
//      · raden *stöd-x*: jag öppnade 1 i färg, partnern svarade 1M, RHO klev
//        in i färg direkt efter → `supportDouble` (exakt 3 stöd = X; annars
//        det gamla lagret, familj 4).
//      · raderna *stöd-x-svar* / *stöd-x-öppnaren*: svaret på partnerns
//        stöddubbling (aldrig bortpassad) och stöddubblarens dom på svaret.
//      · raderna *negativ-x-öppnaren* / *negativ-dubblaren*: öppnarens svar
//        på den negativa dubblingen (rondkrav) och dubblarens andra tur
//        (höjning med fit, preferens, invit-fortsättning, 2NT).
//      · raderna *jordan-öppnaren* / *jordan-svararen*: svaret på Jordan 2NT
//        (3M/4M, aldrig pass) och Jordan-bjudarens dom på 3M-avslutet.
//      Kunskapen bor i `contested-opening.ts`; höjningen i `fit-raise.ts`.
//   E4.4. Öppnarens och svararens fortsättning när de stört (2026-09-08):
//      · raden *inkliv-över-svaret*: sandwich-sitsen (de bjöd 1x–P–1y, jag
//        sitter över svararen, dubblingen sa nej) → `overcallOfResponse`
//        (sunt enkelt inkliv i en objuden färg — eller pass; raden svarar
//        alltid, så manuset lägger inklivet ur RHO:s egen hand).
//      · raden *öppnaren-stört*: jag öppnade 1 i färg, motståndarna har
//        bjudit, familj 3:s öppnarrader tiger → svaret på cue-höjningen,
//        §5.4 (inklämt: 4M / X game try / 3M / pass), §5.10 (sang efter
//        minorhöjning), partnerns fria bud (höjning på 3-korts stöd, annars
//        det NYA återbudet utan fit: egen 6+, sang med stopp, ny färg utan
//        reverse, sist egen 5-korts), domen på 3M-inbjudan, §5.8 (rond två
//        när de konkurrerat över svaret — fiten mäts mot vad svaret lovade),
//        §5.9 A/B (återöppningen), sist svaret på partnerns cue.
//      · raden *svararen-stört*: partnern öppnade 1 i färg, motståndarna har
//        bjudit, familj 3:s svararrader tiger → domen på maximal dubbling,
//        domen på 2NT-inbjudan, fortsättningen efter höjt fritt bud, cue-
//        höjarens fortsättning, svaret på öppnarens återöppningsdubbling
//        (NYTT: straffpass / längsta färg), svaret på öppnarens cue (NYTT), negativ-
//        dubblarens 13+-cue (NYTT), fortsättningen efter fritt bud när
//        öppnaren inte höjde (NYTT: egen 6+ före fit, 13+ → utgång, annars
//        pass). Kunskapen bor i `contested-continuations.ts`.

import type { Bid, Hand, Rank, Seat, Suit } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { auctionFacts, forcingCallStillOpen, opponentsBidStrain, parseContractBid, SUIT_OF_LETTER, type AuctionFacts } from './auction-facts'
import { arUtspelsX, meaningOf, NY_FARG_PASSAD, rkcTrumfIForklaringen } from './auction-meaning'
import { dummyPoints } from './evaluation'
import { hcp, isBalanced, lengths } from './hand'
import { gerberAsk, gerberRebidFirstStep, gerberTurn, quantitativeAnswer } from './nt-slam'
import { classifyOpening } from './openings'
import { openerAfterDelayedMinorSupport, openerAnswer2NTCheckback, openerAnswer2NTMajorSeek, openerAnswerFourthSuit, openerAnswerNaturalThirdSuit, openerAnswerNMF, openerSecondBid, openerThirdAfterSemiForcingRebid, openerThirdBidAfterInvertedBrake, openerThirdBidAfterOwnRaise, openerThirdBidAfterPassedBrake, openerThirdBidAfterReverse, openerThirdBidAfterSemiForcing1NT, openerThirdBidIn1NTAuction } from './rebids'
import { NMF_SLAM_ZONE_HP, placeAfterTransferSupport, responderPlaceAfter2NTCheckback, responderPlaceAfterNMF, responderRebidIn2NTAuction, responderSecondBid } from './responder-rebids'
import { openerRebidAfter2NTResponse, PUPPET } from './responses-2nt'
import { respondToGerber } from './slam'
import { stordGerber, stordGerberTur, svaraStordGerber, type StordGerber } from './gerber-stord'
import { exclusionFirstStep, exclusionTurn, mssFirstStep, mssSetup, mssTurn, slamCaptainFirstStep, slamTurn, type SlamBid, type SlamContext, type SlamRole, type SlamSetup, type SlamTurn } from './slam-auction'
import { openerChoosesAfterSystemsOn, systemsOnFirstStep } from './strong-2nt-systemson'
import { respondToMajor, respondToMinor, type ResponseResult } from './responses'
import { respondToMajorPassed } from './responses-drury'
import { LÅGFÄRGSKRAV, openerAnswersMinorForce, responderAfterMinorForce, respondTo1NT } from './responses-nt'
import { openerThirdAfterSecondNegative, respondTo2C, responderAfterSecondNegative } from './responses-2c'
import { respondTo2NT } from './responses-2nt'
import { defendTheirGambling3NT, defendTheirGambling3NTSeat, respondToGambling3NT } from './gambling-3nt'
import { preemptOf, respondToPreempt } from './responses-preempt'
import { respondToWeakTwo, suitOfWeakTwo } from './responses-weak2'
import { advanceOvercall, advanceTwoSuiter, hasStopper, overcall, overcallOfResponse, takeoutOfResponse } from './overcalls'
import { michaelsContinues } from './michaels-continuations'
import { senCueContinues, senCueLage, senCueOppnar, senCueOppnarLage } from './sen-cue-continuations'
import { advanceJumpOvercall, jumpOvercallAdvanceSeat } from './advance-jump-overcall'
import { unusual2NTContinues } from './unusual-2nt-continuations'
import { advancerActsInCompetition, advancerFitPass, openerActsInCompetition, partnerSuitResponse, responderActsInCompetition } from './balancing-continuations'
import { raiseWithFit } from './fit-raise'
import { advancePartnerDONT, correctOwnDONTTwoSuiter, correctOwnDONTX, defendTheirNT, defendTheirNTSeat, ntDefenseFollowUpSeat, dontDoublerShowsSuit, ourNTContestedSeat, respondToOurNTInterference } from './nt-defense-continuations'
import { defendPreemptSeat, defendTheirPreempt, overcallNTSystemsOnSeat, preemptFollowUpSeat, respondInPreemptCompetition, respondToOvercallNTSystemsOn } from './preempt-defense-continuations'
import { competitiveRKCPlace, competitiveSlamTry } from './competitive-slam'
import { partnerShownTrumpLength, slamAnswerContinuation, slamAnswerSeat, slamAskTrump } from './slam-answer-continuations'
import { answerStrong2cDouble, strong2cAnswersPenaltyX, strong2cDoubleToAnswer, strong2cFreeBidToAnswer, strong2cOpenerActs, strong2cOpenerAfterFreeBid, strong2cOpenerContestedSeat, strong2cOpenerLeavesPenaltyX, strong2cOpenerSupports, strong2cPenaltyXSeat, strong2cResponderFirst, strong2cResponderFirstSeat, strong2cResponderPenaltyXSeat } from './strong-2c-contested'
import { kravpassLäge, kravpassVal } from './kravpass'
import { efterStraffpassLäge, efterStraffpassVal, sitterKvarEfterStraffdubbling } from './efter-straffpass'
import { stört2NT, stört2NTLäge } from './stort-2nt'
import { transferPreferens } from './transfer-preferens'
import { inklivEfter2cSvar, sangEfterNegativX, sangsvarXSomPass, stord2cSomOstord } from './stort-som-ostort'
import { stördInverteradEfterKontrollsvar, stördInverteradFrågarEss, stördInverteradKontrollhoppAttSvara, stördInverteradSvarPåKontrollhopp, stördInverteradBjuderUtgång, stördInverteradEfterNyFärg, stördInverteradSvarPåNyFärg, stördInverteradSvararen, stördInverteradSvararenBjuder, stördInverteradUtgångskravStår, stördInverteradÖppnaren, stördInverteradÖppnarenAvslutar, stördInverteradÖppnarenBjuder, stördInverteradÖppnarenIgen } from './inverted-minor-contested'
import { legalCalls, letterOfSuit, prettyBid } from './auction-rules'
import { rkcAskerContinuation, rkcAskerSeat } from './rkc-asker-continuations'
import { answerTransferGameChoice, answerTwoOverOneRaise, forcedMinimumBid, fourthSuitPlacementSeat, maybePenaltyDouble, maybePenaltyDoubleOf3NT, penaltyDoubleOf3NTSeat, penaltyDoubleSeat, placeGameAfterFourthSuit, transferGameChoiceSeat, twoOverOneRaiseSeat } from './catch-all-continuations'
import { artificialAnswerToMy1NTOvercall, overcallerAnswersCueInvite, secondCueBidderStops, advanceSeat, advancerCompetesToFit, advancerCompetesWithFourthTrump, balancingAdvanceSeat, overcallerCorrectsToOwnSuit, advancerPrefersOvercallSuit, advancerRebidsAfter1NTOvercall, advancerRespondsTo1NTOvercall, overcallerThirdAfter1NT, asCall, cueBidderContinues, our1NTOvercall, ourSideDoubled, overcallerAfterDisturbedMSS, overcallerAnswersAdvance, overcallerAnswersCue, overcallerAnswersFitJump, advancerDoubledTheirBidSeat, overcallerAfterAdvancersDouble, overcallerAfterSimpleRaise, overcallerAfterTryAnswer, overcallerCompetesAfterRaise, advancerAnswersOvercallerTry, overcallerCompetesAfterCue, overcallerPrefersAdvancerSuit, overcallerRaisesAdvance, overcallerAfterAdvancers1NT, overcallSeat, penaltyDoubleFirst, twoSuiterAdvanceSeat, twoSuiterContinues } from './overcall-continuations'
import { side } from './play'
import { tx, type Flersprak } from '../../i18n/tx'
import { föraVidareRkcAvsikt, markeraRkcAvsikt, rkcAvsikt } from './rkc-avsikt'
import { advanceStrongDoubleRebid, advancerAnswersCueRaise, advancerAnswersDouble, advancerAnswersSecondDouble, answerCueAfterDouble, answerStrongDoubleGameForce, doubleFamily, doublerAnswersAdvancers2NT, doublerDoublesAgain, doublerReopens, doublerPlacesAfterCueRaise, doublerWeighsAdvance, doubleSideCompetes, ownStrongDoubleRebid, responsiveDoublerWeighsAnswer, strongDoublerSecondRebid, strongDoublerWithoutSuit, takeoutDoubleOverbidToAnswer, takeoutDoubleToAnswer, takeoutOfResponseSeat } from './double-continuations'
import { kontrollbudslage, naturligtBud } from './kontrollbud'
import { openerInCueRaise, raiserInCueRaise } from './cue-raise-continuations'
import { answerPartnersCue, cueRaiserContinues, negativeDoublerCue, openerAnswersCueRaise, openerAnswersFreeBidInvite, openerCompetesAfterRaise, openerContestedSeat, openerRaisesFreeBid, openerRebidsAfterFreeBid, openerReopensAfterPartnerPass, openerReopensBalancing, openerAfterCompetitiveRaise, openerRebidsAfterTheirDouble, openerRondTwoInCompetition, openerStrongNTAfterMinorRaise, responderAfterFreeBid, responderAfterFreeBidRaise, responderAnswersMaximal, responderAnswersNTInvite, responderAnswersReopeningDouble, responderAnswersReopeningInvite, responderContestedSeat, responderEscapesOverStrong2NT } from './contested-continuations'
import { answerSupportRedouble, minorRedoublerContinues, minorRedoublerSeat, openerAfterMinorRedoubler, openerAfterMinorRedoublerSeat, openerAfterMinorXX, openerAfterMinorXXSeat, openerAfterSupportXX, openerAfterSupportXXSeat, openerSupportRedouble, supportRedoubleSeat, supportRedoubleToAnswer, supportRedoublerContinues, supportRedoublerRebid, supportRedoublerRebidSeat, supportRedoublerSeat } from './redubbling'
import { negativeDoublerAnswersCue, negativeDoublerCueSeat, openerPreferenceSeat, openerShowsOtherMajorAfterPreference, answerJordan, answerNegativeDoubleOverTheirBid, openerAfterMajorAnswer, openerAfterMajorAnswerSeat, answerPartnersNegativeDouble, answerPartnersSupportDouble, negativeDoubleOverbidToAnswer, showHandAfterOpenersDouble, showHandToAnswer, contestedResponse, contestedResponseSeat, jordanBidderAfterSignoff, jordanSignoffToAnswer, jordanToAnswer, negativeDoubleToAnswer, openerAfterRedoubler, openerAfterRedoublerSeat, redoublerContinues, negativeDoublerAnswersJump, negativeDoublerContinues, negativeDoublerJumpSeat, negativeDoublerSeat, openerAnswersNegativeInvit, openerSupportDouble, supportDoubleFollowUpToAnswer, supportDoubleSeat, supportDoubleToAnswer, supportDoublerContinues, supportDoublerPrefers } from './contested-opening'

/** Ett beslutat bud. `uncertain` följer med från kunskapsfunktionen (manusets `AuctionTurn` visar den). */
export interface DecidedCall extends ResolvedCall {
  uncertain?: boolean
}

/** Tabellens svar: budet + källan (`tabell:<familj>`, syns i auktionsdumpen). */
export interface Decision {
  call: DecidedCall
  källa: string
}

/** Allt en stol får veta: egen hand, auktionsläget (ur auktionen ensam) och sin sårbarhet. */
export interface Situation {
  hand: Hand
  facts: AuctionFacts
  vulnerable: boolean
}

interface Row {
  /** Familjens namn — blir källan `tabell:<id>`. */
  id: string
  /** Läget: när gäller raden? Bara fakta, aldrig handen. */
  läge: (f: AuctionFacts) => boolean
  /** Valet: kunskapsfunktionen som ger budet ur handen + läget. null = ingen regel för det här svaret än (nästa rad, sedan det gamla lagret). */
  välj: (s: Situation) => DecidedCall | null
}

/** Position i varvet från given (1:a–4:e hand) — bara meningsfull innan någon öppnat. */
function position(f: AuctionFacts): 1 | 2 | 3 | 4 {
  return (f.history.length + 1) as 1 | 2 | 3 | 4
}

/** Öppningar vi har svarsregler för. Övriga (4NT, 5♣ …) lämnas åt det gamla lagret. */
export const RESPONDABLE = new Set([
  '1C', '1D', '1H', '1S', '1NT', '2C', '2D', '2H', '2S', '2NT',
  '3C', '3D', '3H', '3S', '3NT', '4C', '4D', '4H', '4S',
])
const OPEN_SUIT: Record<string, 'clubs' | 'diamonds' | 'hearts' | 'spades'> = {
  '1C': 'clubs', '1D': 'diamonds', '1H': 'hearts', '1S': 'spades',
}

/**
 * Svararens första bud på partnerns ostörda öppning `openCall`, ur egen hand.
 * `responderPassed` = svararen är passad hand (Drury över 1♥/1♠, §6.7).
 * null = ingen svarsregel för det öppningsbudet. Delas av tabellraden och
 * manuset (`auction.ts`), så båda läser samma svar.
 */
export function responseDecision(openCall: string, hand: Hand, responderPassed = false): ResponseResult | null {
  if (!RESPONDABLE.has(openCall)) return null
  if (openCall === '2C') return respondTo2C(hand)
  const weak = suitOfWeakTwo(openCall)
  if (weak) return respondToWeakTwo(hand, weak)
  const preempt = preemptOf(openCall)
  if (preempt) return respondToPreempt(hand, preempt.suit, preempt.level)
  if (openCall === '1NT' || openCall === '2NT') {
    // NT-slam (§6.4): Gerber-handen frågar ess före den vanliga kedjan.
    const g = gerberAsk(hand, openCall)
    if (g) return { call: g.call as ResponseResult['call'], rule: g.rule, explanation: g.explanation }
    return openCall === '1NT' ? respondTo1NT(hand, 0, true) : respondTo2NT(hand)
  }
  if (openCall === '3NT') return respondToGambling3NT(hand)
  const suit = OPEN_SUIT[openCall]
  if (suit === 'hearts' || suit === 'spades') {
    return responderPassed ? respondToMajorPassed(hand, suit) : respondToMajor(hand, suit)
  }
  return respondToMinor(hand, suit, responderPassed)
}

/**
 * Partnerns bud nr `index` SOM JAG SER DET: budet + den systemregel som
 * återbudsfunktionerna dispatchar på, härledd ur den NAKNA auktionen
 * (regler bortskalade — som om alla bud vore människobud). Så läser
 * öppnaren aldrig partnerns hand, och inte heller partnerns egen motivering
 * (t.ex. ett "oklart" 1NT-svar ser ut som vilket 1NT-svar som helst).
 * null = betydelselagret namnger inte budet → ingen regel att dispatcha på.
 */
/**
 * Partnerns naturliga, icke-krävande sang som Gerber frågas över (ägarbeslut
 * 2026-10-09: "Gerber går alltid före kvant och hoppbud … fullt aktivt i alla
 * budgivningar där NT är etablerat som utgång"). Partnerns senaste bud är 2NT
 * eller 3NT, naturligt och inte krav enligt betydelselagret, ingen trumf satt,
 * motståndarna tysta. 1NT/2NT-ÖPPNINGEN, 2♣–2♦–2NT och 1NT-ÅTERBUDET har egna
 * sangsystem (Stayman/transfer/NMF/Gerber) och lämnas åt dem. Returnerar
 * sangbudets nivå och partnerns VISADE minimum, annars null.
 */
/** Gerber störd av ett 4-lägesinkliv (§6.4, #194) — läget för vår sida, annars null. */
function stordGerberLage(f: AuctionFacts): StordGerber | null {
  const g = stordGerber(f.history, (k) => f.meaning(k).rule === 'Gerber')
  return g && side(g.asker) === side(f.seat) ? g : null
}

/**
 * En pågående Gerber-dialog enligt BETYDELSELAGRET (felrapport #149): vår sidas
 * senaste 4♣ läses som Gerber, motståndarna har bara passat sedan dess, och
 * dialogen är högst fem bud lång. Returnerar frågaren och buden från 4♣.
 */
function gerberDialog(f: AuctionFacts): { asker: Seat; sofar: SlamBid[] } | null {
  const ours = f.ourContractBids
  let k = -1
  for (let i = ours.length - 1; i >= 1; i--) if (ours[i].bid === '4C') { k = i; break }
  if (k < 0 || ours.length - k > 5) return null
  const idx = f.history.indexOf(ours[k])
  if (f.history.slice(idx + 1).some((c) => side(c.seat) !== side(f.seat) && c.bid !== 'P')) return null
  if (f.history.slice(idx + 1).some((c) => c.bid === 'X' || c.bid === 'XX')) return null
  if (f.meaning(idx).rule !== 'Gerber') return null
  const asker = ours[k].seat
  return { asker, sofar: ours.slice(k).map((c) => ({ role: c.seat === asker ? 'svarare' : 'öppnare', call: c.bid })) }
}

export function gerberOverPartnerNT(f: AuctionFacts): { level: 2 | 3; shownMin: number } | null {
  const last = f.lastNonPass
  if (!last || last.seat !== f.partner || !(last.bid === '2NT' || last.bid === '3NT')) return null
  if (f.theirContractBids.length > 0 || !quietOrDoubledResponse(f)) return null
  if (f.jacobyTrump) return null
  const open = f.opening
  if (!open || open.strain === 'NT') return null
  const k = f.ourContractBids.indexOf(last)
  if (k <= 0) return null
  // Stark 2♣ har sitt eget sangsystem (2♣–2♦–2NT systems on, Puppet, 3NT = 25–27);
  // svararens 3NT där visar nästan inget — hela familjen lämnas utanför.
  if (open.level === 2 && open.strain === 'C') return null
  const idx = f.history.indexOf(last)
  const naken = f.history.map((c) => ({ seat: c.seat, bid: c.bid }) as ResolvedCall)
  const m = meaningOf(naken, idx)
  if (m.alert || m.forcing === 'utgangskrav' || m.forcing === 'krav-1-rond' || m.forcing === 'slamintresse') return null
  const rule = m.rule ?? ''
  if (/Jacoby|inverterad|Ogust|Gambling|Puppet|checkback|andra negativa|MSS|Stayman|Lebensohl|Texas|transfer/i.test(rule)) return null
  // Är ett 4♣ här Gerber enligt betydelselagret (naturlig sang, ingen satt trumf,
  // ingen egen klöverfärg)? Samma läsare som partnern använder — en enda sanning.
  const prov = meaningOf([...naken, { seat: f.seat, bid: '4C' } as ResolvedCall], naken.length)
  if (prov.rule !== 'Gerber') return null
  const level: 2 | 3 = last.bid === '2NT' ? 2 : 3
  const partnerIsOpener = last.seat === open.seat
  // Partnerns VISADE minimum för sangbudet (undre gräns, aldrig gissad styrka):
  //  öppnaren: 2NT 18–19 → 18 · passad höjning 3NT 18+ → 18 · 'rebid: 3NT' (16+ mot lång lågfärg) och reverse: 3NT → 16 · annars 12;
  //  svararen: 2NT = 11–12 → 11 · direkt 3NT = 13–15 → 13 · 3NT efter 2NT-återbud/hoppskift → 6,
  //  efter reverse eller öppnarens 16–18-inbjudan (hopp i egen färg/hopphöjning) → 8, annars 13 (1x–1y–1z–3NT = 13–15).
  let shownMin: number
  if (partnerIsOpener) shownMin = /18–19|passad höjning: 3NT/.test(rule) ? 18 : rule === 'rebid: 3NT' || /reverse: 3NT/.test(rule) ? 16 : 12
  else if (level === 2) shownMin = 11
  else if (k === 1) shownMin = 13
  else {
    const reb = f.ourContractBids.length > 2 ? rebidAsSeen(f, f.history.indexOf(f.ourContractBids[2]))?.rule ?? '' : ''
    shownMin = /18–19|hoppskift/.test(reb) ? 6 : /reverse|inbjudan/.test(reb) ? 8 : 13
  }
  return { level, shownMin }
}

export function partnerResponseAsSeen(f: AuctionFacts, index: number): ResponseResult | null {
  const naken = f.history.map((c) => ({ seat: c.seat, bid: c.bid }) as ResolvedCall)
  const m = meaningOf(naken, index)
  let rule = m.rule
  if (!rule) return null
  const bid = f.history[index].bid
  // Läsarens namn → återbudsfunktionens namn, där motorn själv använde flera
  // namn för samma bud (1m–1NT: '1NT'/'gap-hand 1NT'; 1NT–2NT: '2NT inbjudan').
  if (rule === 'NT-svar') rule = '1NT'
  if (rule === 'inbjudan' && bid === '2NT' && f.opening?.strain === 'NT') rule = '2NT inbjudan'
  return { call: bid, rule, explanation: m.text }
}

/**
 * Partnerns ÅTERBUD nr `index` som svararen ser det: bud + den regel som
 * svararens andra-buds-funktioner dispatchar på, härledd ur den NAKNA
 * auktionen. Läsaren använder registrets namn; där motorn själv använder ett
 * annat namn för samma bud översätts det här (tabellen nedan). Kontexten
 * (öppning + svar) avgör: efter 1M–1NT (semi-forcing) heter reverse/hoppskift/
 * hopp "rebid: …" i motorn. null = läsaren namnger inte budet.
 */
export function rebidAsSeen(f: AuctionFacts, index: number): ResponseResult | null {
  const naken = f.history.map((c) => ({ seat: c.seat, bid: c.bid }) as ResolvedCall)
  const m = meaningOf(naken, index)
  let rule = m.rule
  if (!rule) return null
  const bid = f.history[index].bid
  const open = f.opening!
  const openCall = `${open.level}${open.strain}`
  const respBid = f.ourContractBids[1]?.bid ?? ''
  const respStrain = parseContractBid(respBid)?.strain
  // Motorns namn beror på sammanhanget: efter ett 1-lägessvar i färg heter
  // höjning/rebud/2NT/utgång 'enkel höjning'/'rebjuden färg'/'2NT (18–19)'/
  // 'höjning till utgång'; efter 1M–1NT (semi-forcing) och svag tvåa behåller
  // de läsarens 'rebid: …'-namn. Efter 2♣ heter öppnarens naturliga färg
  // 'rebid: egen färg (GF)'. Adaptersvepet i auction-decide.test.ts vaktar.
  const oneLevelSuit = /^1[CDHS]$/.test(respBid)
  const semi = (openCall === '1H' || openCall === '1S') && respBid === '1NT'
  const cb = parseContractBid(bid)
  if (rule === 'rebid: stöd' && oneLevelSuit) rule = respStrain === 'C' || respStrain === 'D' ? 'höjning av minor' : 'enkel höjning'
  else if (rule === 'rebid: egen färg' && oneLevelSuit) rule = 'rebjuden färg'
  else if (rule === 'hopp i egen färg (inbjudan)' && semi) rule = 'rebid: hopp (inbjudan)'
  else if (rule === 'reverse' && semi) rule = 'rebid: reverse'
  else if (rule === 'hoppskift' && semi) rule = 'rebid: hoppskift'
  else if (rule === 'rebid: 2NT (18–19)' && oneLevelSuit) rule = '2NT (18–19)'
  else if (rule === 'rebid: utgång' && oneLevelSuit && cb && cb.strain === respStrain) rule = 'höjning till utgång'
  else if (rule === 'rebid: ny färg (GF)' && openCall === '2C') rule = 'rebid: egen färg (GF)'
  return { call: bid, rule, explanation: m.text }
}

/**
 * Partnerns ANDRA bud nr `index` som öppnaren ser det: bud + den regel som
 * öppnarens tredje-buds-funktioner dispatchar på, härledd ur den NAKNA
 * auktionen. Läsaren och motorn använder samma namn för allt tredje budet
 * beror på (NMF, fjärde färg, inbjudan, broms, preferens, checkback …); ett
 * undantag översätts här: efter 1M–1NT–2M säger motorn 'inbjudan' om
 * 3M-limithöjningen, läsaren 'inbjudan (limithöjning)'. Terminala namn (till
 * spel/utgång) skiljer sig men avgör inget tredje bud. Adaptersvepet i
 * auction-decide.test.ts vaktar. null = läsaren namnger inte budet.
 */
export function secondAsSeen(f: AuctionFacts, index: number): ResponseResult | null {
  const naken = f.history.map((c) => ({ seat: c.seat, bid: c.bid }) as ResolvedCall)
  const m = meaningOf(naken, index)
  let rule = m.rule
  if (!rule) return null
  const bid = f.history[index].bid
  const open = f.opening!
  const openCall = `${open.level}${open.strain}`
  const respBid = f.ourContractBids[1]?.bid ?? ''
  const rebidBid = f.ourContractBids[2]?.bid ?? ''
  const semi = (openCall === '1H' || openCall === '1S') && respBid === '1NT'
  if (rule === 'inbjudan (limithöjning)' && semi && rebidBid === `2${open.strain}`) rule = 'inbjudan'
  return { call: bid, rule, explanation: m.text }
}

/**
 * Ett senare bud nr `index` (öppnarens tredje, svararens placering …) som
 * partnern ser det: läsarens namn rakt av. Svararens tredje bud dispatchar
 * bara på öppnarens 'inverterad: stopp-visning' (samma namn i läsaren och
 * motorn); resten läser nivå/färg ur själva budet, så ett bud läsaren inte
 * namnger får tom regel i stället för att stoppa beslutet.
 */
export function thirdAsSeen(f: AuctionFacts, index: number): ResponseResult {
  const naken = f.history.map((c) => ({ seat: c.seat, bid: c.bid }) as ResolvedCall)
  const m = meaningOf(naken, index)
  return { call: f.history[index].bid, rule: m.rule ?? '', explanation: m.text }
}

const STRONG_2C_SHOWN_MIN = 22
/** Slamuppsättningen efter 1NT–3m: lågfärgen är trumf, kaptenen räknar mot visade 15. */
const minorForceSetup = (response: string, lastCall: string, partnerStarts: boolean): SlamSetup => ({
  trump: response === '3C' ? 'clubs' : 'diamonds', lastCall, ctx: { partnerMin: 15, gameForcing: true }, ...(partnerStarts ? { partnerStarts } : {}),
})
/** Sangtrappan när öppnaren valde 3NT på svararens högfärgsvisning: 33+ → 6NT, 31–32 → 4NT kvantitativ, annars null (pass). */
function ntLadderAfterNoFit(hand: Hand, shownMin: number): ResponseResult | null {
  const total = hcp(hand) + shownMin
  if (total >= 33) return { call: '6NT', rule: '6NT till spel', explanation: tx({ sv: `Ingen högfärgsfit; slamzon (${total} mot visade ${shownMin}) → 6NT.`, en: `No major fit; slam zone (${total} opposite ${shownMin} shown) → 6NT.` }) }
  if (total >= 31) return { call: '4NT', rule: '4NT kvantitativ', explanation: tx({ sv: `Ingen högfärgsfit; slaminbjudan → 4NT (kvantitativ: 6NT med maximum).`, en: `No major fit; slam invitation → 4NT (quantitative: 6NT with a maximum).` }) }
  return null
}
/** Svararens Puppet-placeringar efter 3♣–3♦ (2NT-öppningen) — öppnarens 4M efter dem sätter trumfen. */
const PUPPET_PLACEMENTS = new Set<string>([PUPPET.fourSpades, PUPPET.fourHearts, PUPPET.both, PUPPET.bothSlam])
/** Svararens transfer-placeringar (5♥4♠: 3♠ · 5-5: 4♥) — öppnarens 4M efter dem sätter trumfen på samma sätt. */
const TRANSFER_PLACEMENTS = new Set<string>([PUPPET.transferFourSpades, PUPPET.transferFiveHearts])
/** Har svararen visat en högfärg via Puppet/transfer så att öppnarens 4M-placering (`third`) sätter trumfen? */
function puppetPlacedFit(openCall: string, response: ResponseResult, second: ResponseResult, third: ResponseResult): Suit | null {
  if (openCall !== '2NT' || !/^4[HS]$/.test(third.call)) return null
  const placed = (response.rule === PUPPET.ask && PUPPET_PLACEMENTS.has(second.rule)) || (response.rule === PUPPET.transfer && TRANSFER_PLACEMENTS.has(second.rule))
  return placed ? suitOf(third.call) : null
}
/** Svararen visade en högfärg (Puppet 3♥/3♠/4♦/4♣ eller transfer + 3♠/4♥) och öppnaren valde 3NT — ingen fit. */
function puppetPlacedNoFit(response: ResponseResult, second: ResponseResult, third: ResponseResult): boolean {
  return third.call === '3NT' && ((response.rule === PUPPET.ask && PUPPET_PLACEMENTS.has(second.rule)) || (response.rule === PUPPET.transfer && TRANSFER_PLACEMENTS.has(second.rule)))
}
const LETTER: Record<Suit, string> = { clubs: 'C', diamonds: 'D', hearts: 'H', spades: 'S' }
const SYM: Record<Suit, string> = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' }
const isMajorSuit = (s: Suit) => s === 'hearts' || s === 'spades'
const suitOf = (call: string): Suit | null => {
  const cb = parseContractBid(call)
  return cb && cb.strain !== 'NT' ? SUIT_OF_LETTER[cb.strain] : null
}
const asResponse = (t: SlamTurn | ResponseResult): ResponseResult => föraVidareRkcAvsikt(t, { call: t.call as ResponseResult['call'], rule: t.rule, explanation: t.explanation })
const RANK: Suit[] = ['clubs', 'diamonds', 'hearts', 'spades']
const PARTNER: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' }
const STRAIN_ORDER = ['C', 'D', 'H', 'S', 'NT']
/** Budets rang i stegen (1♣=0 … 7NT=34); pass/X = -1. */
const bidRank = (call: string): number => {
  const cb = parseContractBid(call)
  return cb ? (cb.level - 1) * 5 + STRAIN_ORDER.indexOf(cb.strain) : -1
}
const isGameOrHigher = (call: string): boolean => {
  const cb = parseContractBid(call)
  if (!cb) return false
  return cb.level >= (cb.strain === 'NT' ? 3 : cb.strain === 'H' || cb.strain === 'S' ? 4 : 5)
}

// ---- Slamkontexten per läge ------------------------------------------------
//
// Vad kaptenen VET om partnern i varje slamgren — allt ur auktionen (regler +
// bud), aldrig ur någon hand. Trumfen ges utifrån: kaptenens första steg tar
// den ur egen hand, tabellens slamrad läser den ur auktionen. Delad av båda så
// att manuset och bordet aldrig räknar mot olika visade minimum.

/** Vad öppnarens Jacoby-/inverterade återbud visade (systembok §4.1/§4.2). */
const SHOWN_MIN: Record<string, number> = {
  'Jacoby: minimum': 12,
  'Jacoby: 3NT': 14,
  'Jacoby: slamintresse': 16,
  'Jacoby: sidofärg': 12,
  'Jacoby: kortfärg': 12,
  'inverterad: 3NT': 18,
  'inverterad: 2NT': 12,
  'inverterad: stopp-visning': 12,
  'inverterad: minimum': 12,
}

/**
 * Slamgrenens kontext efter öppning–svar–återbud, givet trumfen `trump`.
 * null = auktionen är ingen slamgren med den trumfen.
 */
export function slamContextFor(openCall: string, response: ResponseResult, rebid: ResponseResult, trump: Suit): { ctx: SlamContext; partnerShort?: Suit } | null {
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)
  const rebidSuit = suitOf(rebid.call)
  const majorTrump = isMajorSuit(trump)

  // Texas över 2NT fullföljd: 6+ högfärg är trumf (öppnaren lovar 2+); 4NT = RKC.
  if (openCall === '2NT' && response.rule === PUPPET.texas && rebid.rule === 'fullföljd Texas' && rebidSuit === trump && majorTrump) {
    return { ctx: { partnerMin: 20, gameForcing: true, hpOnly: true } }
  }

  // Stark 2♣ + positivt svar (§4.4): trumf funnen → kaptenen räknar mot visade 22+
  // med cue-ronden öppen; egen solid färg utan fit → bara driv (4NT).
  if (openCall === '2C' && response.rule === '2♣-positivt') {
    const fitTrump = rebid.rule === 'rebid: stöd (GF)' ? respSuit : rebid.rule === 'rebid: egen färg (GF)' ? rebidSuit : null
    if (fitTrump && trump === fitTrump) {
      // Öppnarens EGEN färg efter ett färgpositivt svar (§5b beslut 7, 2026-09-06):
      // kaptenens egen färg är aldrig ett kontrollbud (4♦ efter 2♣–3♦–3M är en
      // naturlig rebud), kontrollbuden ligger på 4-läget (över 3NT) i NY färg
      // och sätter öppnarens färg; 3+ stöd utan kontrollbud att visa bjuder
      // högfärgsutgången direkt (fast arrival) — ingen 5M-inbjudan i det läget.
      const ownSuitLine = rebid.rule === 'rebid: egen färg (GF)' && respSuit !== null
      // Inbjudan: 5M, eller 4m över öppnarens 3m. Har öppnaren redan bjudit 4m
      // ÄR 5m utgången — partnern kan inte skilja den från en inbjudan, så
      // ingen inbjudningsväg finns där (familj 5, 2026-09-05).
      const inviteCall = majorTrump
        ? ownSuitLine
          ? undefined
          : `5${LETTER[trump]}`
        : rebid.call === `4${LETTER[trump]}`
          ? undefined
          : `4${LETTER[trump]}`
      return {
        ctx: {
          partnerMin: STRONG_2C_SHOWN_MIN,
          inviteCall,
          gameForcing: true,
          cueFloor: majorTrump && !ownSuitLine ? undefined : '3NT',
          noCueIn: ownSuitLine ? respSuit! : undefined,
        },
      }
    }
    if (respSuit && trump === respSuit) return { ctx: { partnerMin: STRONG_2C_SHOWN_MIN } }
    return null
  }

  // Hopp i egen minor (1m–1M–3m, visade 16–18 med 6+) + 3+ fit → slamport.
  // Ägarbeslut 2026-10-07 (steg 4): 4m är TRÄFF + föredrar färgen före sang —
  // utgångskrav, ingen inbjudan; kontrollbuden (båda) kommer efter 4m, sedan
  // 4NT eller 5m. Förr: 4m = inbjudan som öppnaren accepterade rakt till 6m.
  if (
    (openCall === '1C' || openCall === '1D') &&
    response.rule === 'ny färg (1-läget)' &&
    rebid.rule === 'hopp i egen färg (inbjudan)' &&
    openerSuit && rebidSuit === openerSuit && trump === openerSuit
  ) {
    return { ctx: { partnerMin: 16, gameForcing: true } }
  }

  // Hopphöjning av min högfärg (1x–1M–3M, visade 16–18 med 4-korts stöd).
  const respMajor = response.call === '1H' ? 'hearts' : response.call === '1S' ? 'spades' : null
  if (rebid.rule === 'hopphöjning (inbjudan)' && respMajor && rebidSuit === respMajor && trump === respMajor) {
    // Kontrollbud före essfrågan (ägaren 2026-10-04): kaptenen med slamintresse visar
    // sin billigaste kontroll över 3M — budet självt etablerar utgången (ett
    // kontrollbud över 3M kan inte stanna under 4M), därav gameForcing.
    return { ctx: { partnerMin: 16, inviteCall: `5${LETTER[respMajor]}`, gameForcing: true } }
  }

  // Hoppskift (19+, utgångskrav) + svararens EGEN 1-lägeshögfärg som trumf
  // (felrapport #94, ägarbeslut 2026-09-30): "kan vi spela 7NT, vad saknas?" —
  // med lång egen färg och 33+ mot visade 19 ställs essfrågan direkt. Ingen
  // inbjudan under 33 (då placeras utgången i egen färg som förr); partnern
  // läser ett naket 4NT i hoppskiftets färg (§5b beslut 14) — kaptenen placerar
  // ändå i sin egen färg via `captainIntent`, och med dessa poäng spelar
  // frågefärgen ingen roll (ägaren).
  if (rebid.rule === 'hoppskift' && respSuit && isMajorSuit(respSuit) && trump === respSuit && response.call.startsWith('1')) {
    // Ägarbeslut 2026-10-02: 4NT gäller den senast ÄKTA bjudna färgen —
    // hoppskiftets. Kaptenen RÄKNAR därför svaret i den (som partnern), men
    // placerar i sin egen färg. Förr räknade kaptenen i egen färg (frö 20333311).
    // Ingen trumf är överenskommen här → inga kontrollbud (ett bud i öppnarens färg vore
    // en preferens, inte en kontroll): essfrågan direkt.
    return { ctx: { partnerMin: 19, countIn: rebidSuit ?? undefined } }
  }

  // Reverse (16+) / hoppskift (19+): trumf = öppnarens andra eller första färg.
  // 'rebid: hoppskift' = hoppskiftet efter 1M–1NT (16+), felrapport #108.
  if ((rebid.rule === 'reverse' || rebid.rule === 'hoppskift' || rebid.rule === 'rebid: hoppskift') && rebidSuit && openerSuit && (trump === rebidSuit || trump === openerSuit)) {
    const partnerMin = rebid.rule === 'hoppskift' ? 19 : 16
    // Lågfärgstrumf (kontrollbud före essfrågan, steg 5, 2026-10-09): 4m sätter
    // trumfen (krav) och öppnaren öppnar kontrollbudsronden; kaptenen frågar 4NT
    // efter kontrollbuden eller stannar i 5m. Förr: 4m = inbjudan med accept
    // rakt till 6m — "4→6 utan essfråga är förbjudet" (ägarbeslut 2026-10-07).
    if (!majorTrump) return { ctx: { partnerMin, gameForcing: true } }
    // Högfärg: öppnarens FÖRSTA färg är inte senast bjuden: naket 4NT läses i den
    // andra (§5b beslut 14) → bara inbjudningsbudet, som namnger trumfen.
    return { ctx: { partnerMin, inviteCall: `5${LETTER[trump]}`, inviteOnly: trump === openerSuit && trump !== rebidSuit } }
  }

  // Överenskommen trumf via Jacoby 2NT / inverterad minor → kaptenen räknar
  // mot vad öppnarens återbud visade (visat minimum per regel).
  const majorFit = response.rule === 'Jacoby 2NT' && (openerSuit === 'hearts' || openerSuit === 'spades')
  const minorFit = response.rule === 'inverterad minor' && (openerSuit === 'clubs' || openerSuit === 'diamonds')
  if ((majorFit || minorFit) && openerSuit && trump === openerSuit) {
    const openerShort = rebid.rule === 'Jacoby: kortfärg' ? (rebidSuit ?? undefined) : undefined
    return {
      ctx: {
        partnerMin: SHOWN_MIN[rebid.rule] ?? 12,
        // Lågfärgsfit (steg 5 budväg 2b, 2026-10-09): ingen 4m-inbjudan med accept
        // rakt till 6m — 4m sätter trumfen (krav), se svararens andra bud.
        inviteCall: majorFit ? `5${LETTER[openerSuit]}` : undefined,
        gameForcing: true,
        cueFloor: minorFit ? '3NT' : undefined,
        // Ägarbeslut 2026-12-28 (#193): mot öppnarens 3M (16+, slamintresse)
        // räknar Jacoby-svararen HP inför essfrågan — en singel A/K får inte
        // räknas två gånger (hp + korthet). Minimum avslutar i 4M och säger
        // "jag kan inte fråga"; öppnaren tar över (#189). Undantag: en
        // splintervärdig kortfärg (liten singel/renons — handen var för stark
        // för splintern, taket 13 hp) räknas som vanligt i stödpoängen.
        hpUtanKortfarg: majorFit && rebid.rule === 'Jacoby: slamintresse' ? true : undefined,
        // Ägarbeslut 2026-12-31 (detaljvalet i #193): samma princip i ALLA
        // Jacoby-fortsättningar — en singel A/K ger inga korthetspoäng. Byggt
        // smalt (bara de poängen stryks), så en hand utan singelhonnör räknar
        // sina stödpoäng precis som förut mot 4M/sidofärg/kortfärg/3NT.
        singelHonnorUtanKorthet: majorFit ? true : undefined,
      },
      partnerShort: openerShort,
    }
  }

  // Öppnarens 1NT-återbud (12–14): ingen slamgren direkt över sangen sedan
  // §5b beslut 1 (2026-09-05) — den jämna handen frågar Gerber/kvantitativt
  // (`gerberRebidFirstStep`), handen med färg går via New Minor Forcing och
  // sätter trumfen först; slamkontexten läses då i `slamSituation` (prefix 7).

  return null
}

/**
 * Slamgrenens kontext efter öppnarens TREDJE bud (familj 4b:s slamgrenar):
 * 2/1 med försenat lågfärgsstöd (kaptenen räknar mot 2NT:s visade 12, cue-
 * ronden över 3NT) och NMF där öppnaren visade 3-korts stöd (5-3-fit satt;
 * hoppet 3M = maximum 14). Trumfen läses ur `slamTrumpAfterThird`. null = ingen.
 */
export function slamContextAfterThird(openCall: string, response: ResponseResult, second: ResponseResult, third: ResponseResult, trump: Suit): { ctx: SlamContext } | null {
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)
  // Puppet Stayman (2026-09-15): öppnaren placerade 4M efter min 3♥/3♠/4♦/4♣
  // (2NT-öppningen) → trumfen satt på utgångsnivå; kaptenen räknar hp mot
  // visade 20: 33+ → 4NT, 31–32 → 5M-inbjudan. Efter 2♣–2♦–2NT visade
  // öppnarens 3♥/3♠ en 5-korts högfärg → samma port som över 2NT, mot 22.
  if (puppetPlacedFit(openCall, response, second, third) === trump) {
    return { ctx: { partnerMin: 20, inviteCall: `5${LETTER[trump]}`, gameForcing: true, hpOnly: true } }
  }
  // Felrapport #109 (2026-11-03): 2♣ + positivt svar, öppnarens färg TVÅ gånger
  // (6+) efter kaptenens egen rebud → hennes färg är trumf (8+ kända med 2+);
  // kaptenen räknar mot visade 22, utgångskrav (§4.4).
  if (openCall === '2C' && response.rule === '2♣-positivt' && second.rule === '2♣: rebud egen färg (GF)' && third.rule === 'rebid: egen färg (GF)' && suitOf(third.call) === trump && trump !== respSuit) {
    return { ctx: { partnerMin: STRONG_2C_SHOWN_MIN, gameForcing: true } }
  }
  if (second.rule === '2/1: försenat stöd' && openerSuit && !isMajorSuit(openerSuit) && trump === openerSuit) {
    return {
      ctx: {
        partnerMin: 12,
        // 4m över 3NT-förslaget inbjuder; över öppnarens 4m är 5m utgången (ingen inbjudan).
        inviteCall: third.call === '3NT' ? `4${LETTER[openerSuit]}` : undefined,
        gameForcing: true,
        cueFloor: '3NT',
      },
    }
  }
  if (second.rule === 'New Minor Forcing' && respSuit && isMajorSuit(respSuit) && suitOf(third.call) === respSuit && trump === respSuit) {
    return { ctx: { partnerMin: third.call.startsWith('3') ? 14 : 12, inviteCall: `5${LETTER[respSuit]}`, gameForcing: true } }
  }
  return null
}

/** Trumfen i familj 4b:s slamgrenar — entydig ur auktionen (fit bjuden av båda). */
function slamTrumpAfterThird(openCall: string, response: ResponseResult, second: ResponseResult, third: ResponseResult): Suit | null {
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)
  { const t = puppetPlacedFit(openCall, response, second, third); if (t) return t }
  if (second.rule === '2/1: försenat stöd' && openerSuit && !isMajorSuit(openerSuit)) return openerSuit
  if (second.rule === 'New Minor Forcing' && respSuit && isMajorSuit(respSuit) && suitOf(third.call) === respSuit) return respSuit
  return null
}

/**
 * Trumfen i en slamsekvens efter öppning–svar–återbud, läst ur AUKTIONEN
 * (öppnarens stol — hen ser inte kaptenens hand). Entydig där fiten är bjuden
 * eller konventionellt satt (Jacoby, inverterad, hopphöjning, hopp i egen
 * minor, 2♣ med stöd); i grenarna utan bjuden fit (reverse/hoppskift, 2♣ med
 * egen färg) syns trumfen i kaptenens INBJUDNINGSBUD (5M/4m), i ett
 * kontrollbud som sätter öppnarens färg — eller i ett NAKET 4NT, som är
 * essfrågan i den SENAST naturligt bjudna färgen (§5b beslut 14, 2026-09-06:
 * 1♦–1♠–2♥–4NT = hjärter; samma regel som det gamla lagrets `slamAskTrump`).
 * Över 1NT-återbudet är 4NT kvantitativt (§5.7). null → det gamla lagret.
 */
function slamTrumpFromAuction(openCall: string, response: ResponseResult, rebid: ResponseResult, firstSlamCall: string): Suit | null {
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)
  const rebidSuit = suitOf(rebid.call)
  const respMajor: Suit | null = response.call === '1H' ? 'hearts' : response.call === '1S' ? 'spades' : null

  if (openCall === '2C' && response.rule === '2♣-positivt') {
    if (rebid.rule === 'rebid: stöd (GF)') return respSuit
    if (rebid.rule === 'rebid: egen färg (GF)' && rebidSuit) {
      // Öppnarens egen färg utan bjuden fit (familj 6, 2026-09-05 — förut tiger):
      //  · 4NT = essfrågan i SENAST BJUDNA FÄRG, öppnarens (samma regel som det
      //    gamla lagret svarar en människa efter, `slamAskTrump`). Kaptenen som
      //    frågade med en egen självbärande färg i tankarna (§4.4 "utan trumf")
      //    får sin egen avsikt via `captainIntent`; att de två kan skilja sig
      //    åt är bok-mot-motor-fynd 14 (ägarbeslut).
      //  · Ett kontrollbud i NY färg (inte kaptenens egen) över öppnarens färg
      //    och under dess utgång sätter öppnarens färg — betydelselagrets
      //    konvention (etapp 1): den balanserade 2♣-svararen cue:ar redan på
      //    3-läget; efter ett färgpositivt bara högfärgen och bara på 4-läget
      //    (över 3NT — ny färg på 3-läget är naturlig). Kaptenens rebud i EGEN
      //    färg (2♣–3♦–3M–4♦) är naturlig (§5b beslut 7, 2026-09-06).
      if (firstSlamCall === '4NT') return rebidSuit
      // Slaminbjudan i öppnarens färg (5M / 4m över 3m, §4.4 "31–32") — öppnaren dömer.
      if (slamContextFor(openCall, response, rebid, rebidSuit)?.ctx.inviteCall === firstSlamCall) return rebidSuit
      const cueSuit = suitOf(firstSlamCall)
      const balanced = response.call === '2NT'
      const floor = balanced && isMajorSuit(rebidSuit) ? `3${LETTER[rebidSuit]}` : '3NT'
      const game = isMajorSuit(rebidSuit) ? `4${LETTER[rebidSuit]}` : `5${LETTER[rebidSuit]}`
      if (
        cueSuit && cueSuit !== rebidSuit && cueSuit !== respSuit &&
        (balanced || isMajorSuit(rebidSuit)) &&
        bidRank(firstSlamCall) > bidRank(floor) && bidRank(firstSlamCall) < bidRank(game)
      ) return rebidSuit
    }
    return null
  }
  if ((openCall === '1C' || openCall === '1D') && response.rule === 'ny färg (1-läget)' && rebid.rule === 'hopp i egen färg (inbjudan)' && openerSuit && rebidSuit === openerSuit) return openerSuit
  if (rebid.rule === 'hopphöjning (inbjudan)' && respMajor && rebidSuit === respMajor) return respMajor
  if (rebid.rule === 'reverse' || rebid.rule === 'hoppskift') {
    if (firstSlamCall === '4NT') return rebidSuit // senast bjudna färg = reversens/hoppskiftets (§5b beslut 14)
    for (const t of [rebidSuit, openerSuit]) {
      if (t && slamContextFor(openCall, response, rebid, t)?.ctx.inviteCall === firstSlamCall) return t
    }
    return null
  }
  if (openCall === '2NT' && response.rule === PUPPET.texas && rebid.rule === 'fullföljd Texas' && firstSlamCall === '4NT') return rebidSuit
  if (response.rule === 'Jacoby 2NT' && openerSuit && isMajorSuit(openerSuit)) return openerSuit
  if (response.rule === 'inverterad minor' && openerSuit && !isMajorSuit(openerSuit)) return openerSuit
  // 1NT-återbudet: inga slambud direkt över sangen utom Gerber 4♣/kvantitativ
  // 4NT (lästa ovan i `slamSituation`); färgslammen går via NMF (§5b beslut 1).
  if (response.rule === 'ny färg (1-läget)' && rebid.rule === '1NT (12–14)') return null
  return null
}

/**
 * Svararens plan bakom sitt andra bud. Sedan familj 6 (2026-09-05) läser
 * ingen manuskod planen: slamgrenarnas fortsättning spelas tur för tur ur EN
 * hand genom raden *slam*; `final` blir flaggan `avslut` på budet.
 */
export type SecondPlan =
  | { kind: 'call' }
  | { kind: 'final' }
  | { kind: 'slam'; setup: SlamSetup }
  | { kind: 'exclusion'; trump: Suit; partnerMin: number }
  | { kind: 'mss'; minor: Suit; rebidCall: string }
  /** Gerber 4♣ över 1NT-återbudet (jämn 21+, placerar i sang) eller kvantitativ 4NT (19–20) (§5.7). */
  | { kind: 'gerberRebid' }

export interface SecondDecision {
  turn: ResponseResult
  plan: SecondPlan
}

/**
 * Svararens ANDRA bud på partnerns ostörda återbud, ur egen hand: manusets
 * grenar i samma ordning, där varje slamgren ger kaptenens första steg
 * (`slamCaptainFirstStep` m.fl. — bara egen hand + partnerns visade minimum;
 * kontexten ur `slamContextFor`). `response` = mitt eget svar, `rebid` =
 * partnerns återbud, båda som de ses i auktionen. null = ingen regel (det
 * gamla lagret tar vid).
 */
export function responderSecondDecision(openCall: string, response: ResponseResult, rebid: ResponseResult, hand: Hand, passed = false): SecondDecision | null {
  if (rebid.call === 'P') return null
  const openerSuit = suitOf(openCall)
  const rl = lengths(hand)
  const slamStep = (trump: Suit): SecondDecision | null => {
    const c = slamContextFor(openCall, response, rebid, trump)
    if (!c) return null
    const first = slamCaptainFirstStep(hand, trump, rebid.call, c.ctx, c.partnerShort)
    return first ? { turn: asResponse(first), plan: { kind: 'slam', setup: { trump, lastCall: rebid.call, ctx: c.ctx, partnerShort: c.partnerShort } } } : null
  }

  // Systems on efter 2♣–2♦–2NT (22–24): Stayman/transfer som mot 2NT; resten
  // av sekvensen går genom raderna tredje/svar3/fjärde.
  if (openCall === '2C' && response.call === '2D' && rebid.call === '2NT') {
    const so = systemsOnFirstStep(hand)
    if (so) return { turn: so, plan: { kind: 'call' } }
  }

  // 2♣–2♦–3NT (25–27) / 4NT (28–30) — de stora balanserade händerna sedan
  // 3NT-öppningen blev Gambling (2026-09-14, §4.4): svararen räknar mot det
  // visade minimumet — 37+ storslam, 33+ lillslam i sang, annars pass.
  if (openCall === '2C' && response.call === '2D' && (rebid.call === '3NT' || rebid.call === '4NT')) {
    const shownMin = rebid.call === '3NT' ? 25 : 28
    const total = hcp(hand) + shownMin
    if (total >= 37) return { turn: { call: '7NT', rule: 'slamavslut', explanation: tx({ sv: `Storslamzon (37+) mot partnerns visade ${shownMin}+ balanserad → 7NT.`, en: `Grand slam zone (37+) opposite partner's shown balanced ${shownMin}+ → 7NT.` }) }, plan: { kind: 'final' } }
    if (total >= 33) return { turn: { call: '6NT', rule: 'slamavslut', explanation: tx({ sv: `Slamzon (33+) mot partnerns visade ${shownMin}+ balanserad → 6NT.`, en: `Slam zone (33+) opposite partner's shown balanced ${shownMin}+ → 6NT.` }) }, plan: { kind: 'final' } }
    return { turn: { call: 'P', rule: 'pass', explanation: tx({ sv: `Under slamzonen mot partnerns visade ${shownMin}–${shownMin + 2} → pass.`, en: `Below the slam zone opposite partner's shown ${shownMin}–${shownMin + 2} → Pass.` }) }, plan: { kind: 'final' } }
  }

  // Slamutredning efter stark 2♣ + positivt svar (§4.4): trumf funnen →
  // kaptenen räknar mot visade 22+; annars egen solid färg / 6NT mot 3NT.
  if (openCall === '2C' && response.rule === '2♣-positivt') {
    const respSuit = suitOf(response.call)
    const rebidSuit = suitOf(rebid.call)
    const trump2C =
      rebid.rule === 'rebid: stöd (GF)' && respSuit
        ? respSuit
        : rebid.rule === 'rebid: egen färg (GF)' && rebidSuit && rl[rebidSuit] >= 3
          ? rebidSuit
          : null
    if (trump2C) {
      const majorTrump = isMajorSuit(trump2C)
      const gameCall = majorTrump ? `4${LETTER[trump2C]}` : `5${LETTER[trump2C]}`
      const slam = slamStep(trump2C)
      // Ägarbeslut 2026-10-04 ("gärna kontrollbud före essfrågan"): med 4-korts
      // stöd i öppnarens LÅGFÄRG sätts trumfen först — 4m — och öppnaren öppnar
      // kontrollbudsronden, i stället för 4NT direkt (förr gick lågfärgen rakt på
      // essfrågan: "cue-utrymmet är trångt"). Med bara 3-korts stöd som förut.
      const fyraM = `4${LETTER[trump2C]}`
      if (slam && !majorTrump && rebid.rule === 'rebid: egen färg (GF)' && rebid.call === `3${LETTER[trump2C]}` && rl[trump2C] >= 4 && (slam.turn.call === '4NT' || slam.turn.call === fyraM)) {
        return {
          turn: {
            call: fyraM as ResponseResult['call'],
            rule: 'sätter trumfen (slamintresse)',
            explanation: tx({
              sv: `4+ stöd i partnerns ${SYM[trump2C]} och slamintresse mot visade ${STRONG_2C_SHOWN_MIN}+ → ${fyraM[0]}${SYM[trump2C]} sätter trumfen; partnern visar sin billigaste kontroll, essfrågan kommer efter kontrollbuden.`,
              en: `4+ support for partner's ${SYM[trump2C]} and slam interest opposite ${STRONG_2C_SHOWN_MIN}+ shown → ${fyraM[0]}${SYM[trump2C]} sets trumps; partner shows the cheapest control, the keycard ask comes after the control bids.`,
            }),
          },
          plan: { kind: 'slam', setup: { trump: trump2C, lastCall: fyraM, ctx: { partnerMin: STRONG_2C_SHOWN_MIN, gameForcing: true }, partnerStarts: true } },
        }
      }
      if (slam) return slam
      // Fast arrival (§5b beslut 7): 3+ stöd i öppnarens högfärg utan kontrollbud
      // i ny färg att visa → utgången direkt, ingen slamambition.
      const fastArrival = rebid.rule === 'rebid: egen färg (GF)' && majorTrump
      return {
        turn: {
          call: gameCall as ResponseResult['call'],
          rule: rebid.rule === 'rebid: stöd (GF)' ? 'till spel' : 'höjning (GF)',
          explanation: fastArrival
            ? tx({ sv: `3+ stöd i partnerns ${SYM[trump2C]} utan kontrollbud i ny färg att visa → ${gameCall[0]}${SYM[trump2C]} (fast arrival, ingen slamambition).`, en: `3+ support for partner's ${SYM[trump2C]} with no control bid in a new suit to show → ${gameCall[0]}${SYM[trump2C]} (fast arrival, no slam ambition).` })
            : tx({ sv: `under slamzonen mot partnerns visade ${STRONG_2C_SHOWN_MIN}+ → ${gameCall[0]}${SYM[trump2C]} (utgång).`, en: `below the slam zone opposite partner's shown ${STRONG_2C_SHOWN_MIN}+ → ${gameCall[0]}${SYM[trump2C]} (game).` }),
        },
        plan: { kind: 'final' },
      }
    }
    const topHonors = respSuit ? hand.filter((c) => c.suit === respSuit && (c.rank === 'A' || c.rank === 'K' || c.rank === 'Q')).length : 0
    // Ett naket 4NT här frågar i ÖPPNARENS färg (§5b beslut 14) — egen solid
    // färg utan fit rebjuds naturligt i stället (nedan), aldrig 4NT direkt.
    if (hcp(hand) + STRONG_2C_SHOWN_MIN >= 33) {
      if (rebid.rule === 'rebid: 3NT (GF)') {
        return { turn: { call: '6NT', rule: 'slamavslut', explanation: tx({ sv: `Slamzon mot visad balanserad ${STRONG_2C_SHOWN_MIN}+ → 6NT (sang behöver ingen fit).`, en: `Slam zone opposite a shown balanced ${STRONG_2C_SHOWN_MIN}+ → 6NT (notrump needs no fit).` }) }, plan: { kind: 'final' } }
      }
    }
    // Utan 3-stöd i öppnarens egen färg (§4.4 + §5b beslut 7, 2026-09-06):
    // rebjud egen färg med 6+, eller med 5 när handen är obalanserad (singel/
    // renons) eller färgen bra (två av A/K/Q) i annat än 5-3-3-2 — naturligt,
    // utgångskravet står (5-3-3-2 bjuder sang, även med bra färg: sangen ligger
    // under en rebud förbi 3NT); annars en ny färg under 3NT (5+, eller 4-korts
    // högfärg — finaste färgen före sangen); annars 3NT direkt (förnekar stöd
    // och slamintresse; öppnaren rättar till 4M med 6+, raden tredje). Räcker
    // inget → null (det gamla lagret som förut).
    if (rebid.rule === 'rebid: egen färg (GF)' && respSuit && rebidSuit) {
      const above = (call: string) => bidRank(call) > bidRank(rebid.call)
      const cheapestIn = (s: Suit): string | null => {
        for (let lvl = 2; lvl <= 5; lvl++) if (above(`${lvl}${LETTER[s]}`)) return `${lvl}${LETTER[s]}`
        return null
      }
      const ALL: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs']
      const shortSuit = ALL.some((s) => rl[s] <= 1)
      const fiveThreeThreeTwo = rl[respSuit] === 5 && !shortSuit && ALL.filter((s) => rl[s] === 2).length === 1
      const rebidOwn = cheapestIn(respSuit)
      if (rebidOwn && (rl[respSuit] >= 6 || (rl[respSuit] === 5 && (shortSuit || (topHonors >= 2 && !fiveThreeThreeTwo))))) {
        return {
          turn: {
            call: rebidOwn as ResponseResult['call'],
            rule: '2♣: rebud egen färg (GF)',
            explanation: tx({
              sv: `6+ ${SYM[respSuit]}, eller 5 i en obalanserad hand / bra 5, utan 3-korts stöd i partnerns ${SYM[rebidSuit]} → ${rebidOwn[0]}${SYM[respSuit]} (naturlig rebud, utgångskravet står).`,
              en: `6+ ${SYM[respSuit]}, or 5 in an unbalanced hand / a good 5, without 3-card support for partner's ${SYM[rebidSuit]} → ${rebidOwn[0]}${SYM[respSuit]} (natural rebid, the game force stands).`,
            }),
          },
          plan: { kind: 'call' },
        }
      }
      for (const s of ['spades', 'hearts', 'diamonds', 'clubs'] as Suit[]) {
        if (s === respSuit || s === rebidSuit) continue
        const call = cheapestIn(s)
        if (!call || bidRank(call) >= bidRank('3NT')) continue
        if (rl[s] >= 5 || (rl[s] >= 4 && isMajorSuit(s))) {
          return {
            turn: { call: call as ResponseResult['call'], rule: 'ny färg (GF)', explanation: tx({ sv: `${rl[s] >= 5 ? '5+' : '4+'} ${SYM[s]} under 3NT, utan 3-stöd i partnerns ${SYM[rebidSuit]} → ${call[0]}${SYM[s]} (naturlig, utgångskravet står).`, en: `${rl[s] >= 5 ? '5+' : '4+'} ${SYM[s]} below 3NT, without 3-card support for partner's ${SYM[rebidSuit]} → ${call[0]}${SYM[s]} (natural, the game force stands).` }) },
            plan: { kind: 'call' },
          }
        }
      }
      if (above('3NT')) {
        return { turn: { call: '3NT', rule: 'utgång', explanation: tx({ sv: `utan 3-stöd i partnerns ${SYM[rebidSuit]} och utan egen färg att rebjuda → 3NT (utgång; partnern rättar till 4 i högfärgen med 6+).`, en: `without 3-card support for partner's ${SYM[rebidSuit]} and no own suit to rebid → 3NT (game; partner corrects to 4 of the major with 6+).` }) }, plan: { kind: 'final' } }
      }
    }
  }

  // Hopp i egen minor (1m–1M–3m, visade 16–18 med 6+) + 3+ fit → slamport.
  // Ägarbeslut 2026-10-07 (kontrollbud före essfrågan, steg 4): med 3+ stöd och
  // 31+ ihop (stödpoäng golvade vid hp mot visade 16) bjuder svararen 4m =
  // träff i trumf + föredrar färgen före sang, utgångskrav. Öppnaren öppnar
  // kontrollbudsronden (partnerStarts); kaptenen frågar 4NT i slamzon eller
  // stannar i 5m. Förr: 4m = inbjudan (6m direkt vid accept), 17+ → 4NT direkt.
  if (
    (openCall === '1C' || openCall === '1D') &&
    response.rule === 'ny färg (1-läget)' &&
    rebid.rule === 'hopp i egen färg (inbjudan)' &&
    openerSuit && suitOf(rebid.call) === openerSuit &&
    rl[openerSuit] >= 3
  ) {
    const c = slamContextFor(openCall, response, rebid, openerSuit)
    const floor = Math.max(hcp(hand), dummyPoints(hand, openerSuit).dummyPoints) + (c?.ctx.partnerMin ?? 16)
    if (c && floor >= 31) {
      const fyraM = `4${LETTER[openerSuit]}`
      return {
        turn: {
          call: fyraM as ResponseResult['call'],
          rule: 'sätter trumfen (krav)',
          explanation: tx({
            sv: `3+ stöd i partnerns ${SYM[openerSuit]} och ${floor}+ ihop mot visade 16–18 → ${fyraM[0]}${SYM[openerSuit]} sätter trumfen (föredrar färgen före sang, krav). Partnern visar sin billigaste kontroll; essfrågan kommer efter kontrollbuden, annars 5${SYM[openerSuit]}.`,
            en: `3+ support for partner's ${SYM[openerSuit]} and ${floor}+ combined opposite 16–18 shown → ${fyraM[0]}${SYM[openerSuit]} sets trumps (prefers the suit to notrump, forcing). Partner shows the cheapest control; the keycard ask comes after the control bids, otherwise 5${SYM[openerSuit]}.`,
          }),
        },
        plan: { kind: 'slam', setup: { trump: openerSuit, lastCall: fyraM, ctx: c.ctx, partnerStarts: true } },
      }
    }
  }

  // Texas över 2NT fullföljd (2026-09-15, slamvägarna): 6+ högfärg — slamzonen
  // (33+ mot visade 20) frågar 4NT i högfärgen, annars står utgången (pass).
  if (openCall === '2NT' && response.rule === PUPPET.texas && rebid.rule === 'fullföljd Texas') {
    const t = suitOf(rebid.call)!
    const slam = slamStep(t)
    if (slam) return slam
    return { turn: { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Texas placerade utgången i ${SYM[t]}; under slamzonen → pass.`, en: `Texas placed the game in ${SYM[t]}; below the slam zone → Pass.` }) }, plan: { kind: 'final' } }
  }

  // Hopphöjning av min högfärg (1x–1M–3M, visade 16–18 med 4-korts stöd).
  const respMajor = response.call === '1H' ? 'hearts' : response.call === '1S' ? 'spades' : null
  if (rebid.rule === 'hopphöjning (inbjudan)' && respMajor && suitOf(rebid.call) === respMajor) {
    const slam = slamStep(respMajor)
    if (slam) return slam
  }

  // Reverse (16+) / hoppskift (19+): trumf säkrad på EGEN kunskap.
  if (rebid.rule === 'reverse' || rebid.rule === 'hoppskift') {
    const secondSuit = suitOf(rebid.call)
    // §5b beslut 3 (2026-09-05): 4+ stöd i reversens HÖGFÄRG → ingen slamport
    // direkt över reversen; svararen höjer billigt (stark) eller hoppar till
    // utgång (svag) i `fourthSuit`, och cue-ronden öppnas av öppnaren (raden
    // slam, prefix 4). Hoppskift och reverse i lågfärg som förut.
    // §5b beslut 14 (2026-09-06): ett naket 4NT frågar i den SENAST bjudna färgen
    // (reversens/hoppskiftets); med fit bara i öppnarens FÖRSTA färg visas
    // slamintresset med inbjudningsbudet (`inviteOnly` i kontexten).
    // Felrapport #94 (ägarbeslut 2026-09-30): 6+ i EGEN högfärg och slamzon
    // (hp + visade 19 ≥ 33) → essfrågan direkt med egen färg som trumf.
    const rs = suitOf(response.call)
    const ownMajor = rs && isMajorSuit(rs) && response.call.startsWith('1') && rl[rs] >= 6 ? rs : null
    if (rebid.rule === 'hoppskift' && ownMajor && hcp(hand) + 19 >= 33) {
      const slam = slamStep(ownMajor)
      if (slam) return slam
    }
    const firstSuitMin = rebid.rule === 'reverse' || openerSuit === 'hearts' || openerSuit === 'spades' ? 3 : 4
    const reverseMajorFit = rebid.rule === 'reverse' && secondSuit !== null && isMajorSuit(secondSuit) && rl[secondSuit] >= 4
    const trumpC = reverseMajorFit
      ? null
      : secondSuit && rl[secondSuit] >= 4
        ? secondSuit
        : openerSuit && rl[openerSuit] >= firstSuitMin
          ? openerSuit
          : null
    if (trumpC && !isMajorSuit(trumpC)) {
      // Lågfärgstrumf (steg 5, 2026-10-09): med 31+ ihop (stödpoäng golvade vid
      // hp mot visade 16/19) bjuder svararen 4m = sätter trumfen (krav).
      // Öppnaren öppnar kontrollbudsronden (partnerStarts); kaptenen frågar 4NT
      // i slamzon efter kontrollbuden eller stannar i 5m. Förr: 4m = inbjudan
      // (accept = 6m direkt), 33+ → 4NT direkt utan kontrollbud.
      const c = slamContextFor(openCall, response, rebid, trumpC)
      const floor = Math.max(hcp(hand), dummyPoints(hand, trumpC).dummyPoints) + (c?.ctx.partnerMin ?? 16)
      const fyraM = `4${LETTER[trumpC]}`
      if (c && floor >= 31 && bidRank(fyraM) > bidRank(rebid.call)) {
        const stod = trumpC === openerSuit ? `${firstSuitMin}+` : '4+'
        return {
          turn: {
            call: fyraM as ResponseResult['call'],
            rule: 'sätter trumfen (krav)',
            explanation: tx({
              sv: `${stod} stöd i partnerns ${SYM[trumpC]} och ${floor}+ ihop mot visade ${c.ctx.partnerMin}+ → ${fyraM[0]}${SYM[trumpC]} sätter trumfen (krav). Partnern visar sin billigaste kontroll; essfrågan kommer efter kontrollbuden, annars 5${SYM[trumpC]}.`,
              en: `${stod} support for partner's ${SYM[trumpC]} and ${floor}+ combined opposite ${c.ctx.partnerMin}+ shown → ${fyraM[0]}${SYM[trumpC]} sets trumps (forcing). Partner shows the cheapest control; the keycard ask comes after the control bids, otherwise 5${SYM[trumpC]}.`,
            }),
          },
          plan: { kind: 'slam', setup: { trump: trumpC, lastCall: fyraM, ctx: c.ctx, partnerStarts: true } },
        }
      }
    } else if (trumpC) {
      const slam = slamStep(trumpC)
      if (slam) return slam
    }
  }

  // Överenskommen trumf via Jacoby 2NT / inverterad minor → kaptenen räknar
  // mot vad öppnarens återbud visade (visat minimum per regel).
  const majorFit = response.rule === 'Jacoby 2NT' && (openerSuit === 'hearts' || openerSuit === 'spades')
  const minorFit = response.rule === 'inverterad minor' && (openerSuit === 'clubs' || openerSuit === 'diamonds')
  if ((majorFit || minorFit) && openerSuit) {
    const slam = slamStep(openerSuit)
    if (minorFit) {
      // Kontrollbud före essfrågan (steg 5 budväg 2b, 2026-10-09): har kaptenen
      // ett kontrollbud över 3NT cue:ar hon som förut; annars sätter 4m trumfen
      // (krav) med 31+ ihop — öppnaren visar sin billigaste kontroll, kaptenen
      // frågar 4NT eller stannar i 5m. Förr: 4m = inbjudan (accept = 6m direkt),
      // 33+ utan cue → 4NT direkt.
      if (slam && slam.turn.rule === 'cue-bid') return slam
      const c = slamContextFor(openCall, response, rebid, openerSuit)
      const floor = Math.max(hcp(hand), dummyPoints(hand, openerSuit).dummyPoints) + (c?.ctx.partnerMin ?? 12)
      const fyraM = `4${LETTER[openerSuit]}`
      if (c && floor >= 31 && rebid.call !== fyraM && bidRank(fyraM) > bidRank(rebid.call)) {
        return {
          turn: {
            call: fyraM as ResponseResult['call'],
            rule: 'sätter trumfen (krav)',
            explanation: tx({
              sv: `Inverterad fit och ${floor}+ ihop mot visade ${c.ctx.partnerMin}+ → ${fyraM[0]}${SYM[openerSuit]} sätter trumfen (krav). Partnern visar sin billigaste kontroll; essfrågan kommer efter kontrollbuden, annars 5${SYM[openerSuit]}.`,
              en: `Inverted minor fit and ${floor}+ combined opposite ${c.ctx.partnerMin}+ shown → ${fyraM[0]}${SYM[openerSuit]} sets trumps (forcing). Partner shows the cheapest control; the keycard ask comes after the control bids, otherwise 5${SYM[openerSuit]}.`,
            }),
          },
          plan: { kind: 'slam', setup: { trump: openerSuit, lastCall: fyraM, ctx: c.ctx, partnerStarts: true } },
        }
      }
    }
    if (slam) return slam
    // Ingen slamzon mot öppnarens visade minimum → placera UTGÅNGEN (läge 3,
    // 2026-09-28; Jacoby-sonden frön 20270045/20270296/20271311): förr fanns
    // inget bud här och kravvakten bjöd "ny färg" på 4-/5-läget (4♠ över 4♦ i
    // hjärter → 5♥ bet). Öppnarens 4M står redan; allt under det placeras i 4M.
    if (majorFit) {
      const game = `4${LETTER[openerSuit]}` as ResponseResult['call']
      if (rebid.call !== game && bidRank(rebid.call) < bidRank(game)) {
        return { turn: { call: game, rule: 'utgång', explanation: tx({ sv: `Öppnarens ${rebid.call} efter min Jacoby 2NT visade inget som räcker till slam mot mina värden → ${game[0]}${SYM[openerSuit]} (utgång).`, en: `Opener's ${rebid.call} after my Jacoby 2NT showed nothing that is enough for slam with my values → ${game[0]}${SYM[openerSuit]} (game).` }) }, plan: { kind: 'call' } }
      }
    }
  }

  // Exclusion efter splinter + relä (öppnarens slamintresse, visat minimum 15).
  if (response.rule === 'tvetydig splinter' && rebid.rule === 'splinter-relä' && (openerSuit === 'hearts' || openerSuit === 'spades')) {
    const first = exclusionFirstStep(hand, openerSuit, 15)
    if (first) return { turn: asResponse(first), plan: { kind: 'exclusion', trump: openerSuit, partnerMin: 15 } }
  }

  // MSS: minorfit funnen efter 1NT–2♠–3m.
  if (openCall === '1NT' && response.rule === 'Minor Suit Stayman' && (rebid.call === '3C' || rebid.call === '3D')) {
    const minor: Suit = rebid.call === '3C' ? 'clubs' : 'diamonds'
    return { turn: asResponse(mssFirstStep(hand, minor, rebid.call)), plan: { kind: 'mss', minor, rebidCall: rebid.call } }
  }
  // 1NT–3♣/3♦ (lågfärg, slamintresse, #135) och öppnarens stoppsvar.
  if (openCall === '1NT' && response.rule === LÅGFÄRGSKRAV && /^(3NT|3[HS]|4[CD])$/.test(rebid.call)) {
    const k = responderAfterMinorForce(hand, response.call, rebid.call)
    if (k !== 'slam') return { turn: k, plan: { kind: 'call' } }
    const setup = minorForceSetup(response.call, rebid.call, false)
    const first = slamCaptainFirstStep(hand, setup.trump, rebid.call, setup.ctx)
    const fem = `5${response.call[1]}`
    return first ? { turn: asResponse(first), plan: { kind: 'slam', setup } } : { turn: { call: fem, rule: 'till spel', explanation: tx({ sv: 'Slammen går inte att utreda → utgång i lågfärgen.', en: 'Slam cannot be investigated → game in the minor.' }) }, plan: { kind: 'call' } }
  }

  // Öppnarens 1NT-återbud (12–14, §5.7): den JÄMNA handen utan färg frågar
  // Gerber 4♣ (räknar 33 mot visade 12) eller inbjuder kvantitativt 4NT
  // (31–32). En färg — 6+ egen högfärg, 5+ i öppnarens lågfärg — visas FÖRST
  // via New Minor Forcing (`responderSecondBid`), och slammen frågas sedan i
  // den satta trumfen (§5b beslut 1, 2026-09-05; förr Gerber-med-placering i
  // egen färg och inbjudan 5M/4♦ direkt över sangen — bok-mot-motor-fynd 6+15).
  if (response.rule === 'ny färg (1-läget)' && rebid.rule === '1NT (12–14)') {
    const g = gerberRebidFirstStep(hand)
    if (g) return { turn: asResponse(g), plan: { kind: 'gerberRebid' } }
  }

  // Öppnaren HÖJDE min 2-över-1-HÖGFÄRG under utgång (1♠–2♥–3♥): trumfen är
  // satt och utgångskravet står → utgång 4M (felrapport #27; §5.3-fortsättningen
  // saknar fallet eftersom boten själv höjer direkt till utgång). En höjd
  // lågfärg fortsätter som förut i `responderRebidIn2over1Auction` (3NT med
  // stopp, naturlig högfärg, 5m sist). Slamutredningen här (cue-ronden med
  // satt trumf) hör till familj 5.
  if (response.rule === '2-över-1 GF') {
    const rs = suitOf(response.call)
    const rb = parseContractBid(rebid.call)
    if (rs && isMajorSuit(rs) && rb && rb.strain !== 'NT' && SUIT_OF_LETTER[rb.strain] === rs && rb.level < 4) {
      return {
        turn: { call: `4${LETTER[rs]}` as ResponseResult['call'], rule: '2/1 utgångskrav', explanation: tx({ sv: `Vårt 2-över-1-svar var utgångskrav och partnern höjde min ${SYM[rs]} → jag sätter utgång 4${SYM[rs]} (pass förbjudet).`, en: `Our 2-over-1 response was game forcing and partner raised my ${SYM[rs]} → I bid game, 4${SYM[rs]} (Pass is not allowed).` }) },
        plan: { kind: 'final' },
      }
    }
  }

  const second = responderSecondBid(openCall, response, rebid, hand, passed)
  return second ? { turn: second, plan: { kind: 'call' } } : null
}

/**
 * Öppnarens återbud på partnerns ostörda svar `seen` (bud + regel som öppnaren
 * ser det), ur egen hand. Gerber 4♣ besvaras med esssvaret; annars
 * `openerSecondBid`. null = ingen regel för svaret. Delas av tabellraden och
 * manuset (`auction.ts`).
 */
export function openerRebidDecision(openCall: string, seen: ResponseResult, hand: Hand): ResponseResult | null {
  if (seen.rule === 'Gerber' && seen.call === '4C' && (openCall === '1NT' || openCall === '2NT')) return respondToGerber(hand)
  if (openCall === '1NT' && seen.rule === LÅGFÄRGSKRAV) return openerAnswersMinorForce(hand, seen.call)
  return openerSecondBid(openCall, seen, hand)
}

/**
 * Öppnarens TREDJE bud på partnerns ostörda andra bud, ur egen hand: manusets
 * grenar i samma ordning. `response` = partnerns svar, `rebid` = mitt eget
 * återbud, `second` = partnerns andra bud — alla som de ses i auktionen.
 * null = ingen regel för läget (det gamla lagret tar vid: utgångsbud som
 * passas, 2/1-fortsättningar, preferens utan reverse …). Delas av tabellraden
 * och manuset (`auction.ts`).
 */
export function openerThirdDecision(openCall: string, response: ResponseResult, rebid: ResponseResult, second: ResponseResult, hand: Hand): ResponseResult | null {
  if (second.call === 'P') return null
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)

  // Systems on efter mitt 2NT-återbud på 2♣–2♦ (22–24): Stayman/transfer/
  // Texas/minorfråga/kvantitativ 4NT besvaras som mot en 2NT-öppning.
  if (openCall === '2C' && response.call === '2D' && rebid.call === '2NT') {
    return openerRebidAfter2NTResponse(second, hand, 24)
  }

  // Stark 2♣ + positivt svar + min egen färg + partnerns 3NT (§5b beslut 7,
  // 2026-09-06): 3NT förnekar 3-stöd och egen rebud. Med 6+ i min högfärg
  // rättar jag till 4M (minst 6-2), annars står 3NT (det gamla lagret passar).
  if (openCall === '2C' && response.rule === '2♣-positivt' && rebid.rule === 'rebid: egen färg (GF)' && second.call === '3NT') {
    const mine = suitOf(rebid.call)
    if (mine && isMajorSuit(mine) && lengths(hand)[mine] >= 6) {
      return { call: `4${LETTER[mine]}` as ResponseResult['call'], rule: 'rättelse till högfärg', explanation: tx({ sv: `6+ ${SYM[mine]} mot partnerns 3NT utan stöd → 4${SYM[mine]} (minst 6-2-fit, spelar bättre än sang).`, en: `6+ ${SYM[mine]} opposite partner's 3NT without support → 4${SYM[mine]} (at least a 6-2 fit, plays better than notrump).` }) }
    }
    return null
  }

  // Inbjudan i min ANDRA färg (1m–1♥–1♠–3♠; tyck till #159, 2026-12-21):
  // partnern hopphöjer högfärgen jag visade i återbudet. Regeln saknades — 3NT
  // kom ur reservraden. Samma gräns som §5.2 (ägarbeslut 2026-08-07): 14+
  // stödpoäng antar, annars pass.
  if (second.rule === 'hopphöjning (inbjudan)') {
    const mine = suitOf(rebid.call)
    if (mine && isMajorSuit(mine) && mine !== openerSuit && mine !== respSuit && second.call === `3${LETTER[mine]}`) {
      return openerThirdBidAfterOwnRaise(hand, mine)
    }
  }

  // 2NT-öppningen: efter svararens placering väljer öppnaren — Smolen (4 i
  // 5-färgen med 3+ stöd, annars 3NT) och 3NT-erbjudandet efter transfer
  // (4M med 3+ stöd). Annat är redan placerat.
  if (openCall === '2NT') return openerChoosesAfterSystemsOn(hand, response, second)

  // 2/1 med FÖRSENAT stöd i öppnarens lågfärg (1m–2m'–2NT–3m, felrapport #58):
  // öppnaren beskriver (3NT-förslag / 4m); kaptenen räknar sedan mot visade 12.
  if (second.rule === '2/1: försenat stöd' && openerSuit && !isMajorSuit(openerSuit)) {
    return openerAfterDelayedMinorSupport(hand, openerSuit)
  }

  // Svararens NATURLIGA nya färg efter 2/1 (1♠–2♣–2♦–2♥; §5b beslut 13,
  // 2026-09-07 — ingen fjärde färg efter 2/1): öppnaren höjer med fyra,
  // bjuder sang med håll, visar egen längd eller ger preferens.
  // Bara när jag visade en ANDRA färg (inte höjde partnerns — då är hens
  // nya färg cue/håll, inte naturlig), budet är billigast möjligt (ett hopp
  // är splinter) och ligger under 3NT (på 4-läget vore "sang" en essfråga).
  if (response.rule === '2-över-1 GF' && second.rule === '2/1: fortsättning' && openerSuit && respSuit) {
    const secondSuit = suitOf(rebid.call)
    const third = suitOf(second.call)
    const rebidCb = parseContractBid(rebid.call)
    if (secondSuit && third && rebidCb && secondSuit !== respSuit && third !== openerSuit && third !== secondSuit && third !== respSuit) {
      const cheapest = `${RANK.indexOf(third) > RANK.indexOf(secondSuit) ? rebidCb.level : rebidCb.level + 1}${LETTER[third]}`
      if (second.call === cheapest && bidRank(second.call) < bidRank('3NT')) {
        return openerAnswerNaturalThirdSuit(hand, openerSuit, secondSuit, respSuit, third, second.call)
      }
    }
  }

  // Partnerns 2NT-INBJUDAN över mitt 1NT-återbud (1x–1y–1NT–2NT, 11–12; kan
  // dölja en femkorts högfärg): bara pass / 3NT, oavsett stöd (ägarbeslut
  // 2026-09-29, felrapport #91). Min/max delas vid 12 / 13–14 som i §5.7.
  if (second.rule === 'inbjudan' && second.call === '2NT' && rebid.call === '1NT' && response.call.startsWith('1') && openerSuit) {
    return hcp(hand) >= 13
      ? { call: '3NT', rule: 'accepterar sanginbjudan', explanation: tx({ sv: `Maximum (13–14) mot partnerns 2NT-inbjudan → 3NT.`, en: `Maximum (13–14) opposite partner's 2NT invitation → 3NT.` }) }
      : { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Minimum (12) mot partnerns 2NT-inbjudan → pass.`, en: `Minimum (12) opposite partner's 2NT invitation → Pass.` }) }
  }

  // PASSAD hands naturliga lågfärg efter mitt 1NT-återbud (1x–1M–1NT–2m,
  // ägarens regel 2026-09-29): jag väljer färg och stannar lågt — 3+ kort i
  // partnerns högfärg → 2M, annars pass i lågfärgen.
  if (second.rule === 'ny lågfärg (passad hand)' && respSuit && isMajorSuit(respSuit)) {
    const minor = suitOf(second.call)
    const rule = 'preferens (passad hands lågfärg)'
    if (lengths(hand)[respSuit] >= 3) {
      return { call: `2${LETTER[respSuit]}` as ResponseResult['call'], rule, explanation: tx({ sv: `Partnern (passad hand) visade 5+ ${SYM[respSuit]} och 4+ ${minor ? SYM[minor] : 'lågfärgen'}; med 3+ ${SYM[respSuit]} väljer jag 2${SYM[respSuit]}.`, en: `Partner (passed hand) showed 5+ ${SYM[respSuit]} and 4+ ${minor ? SYM[minor] : 'in the minor'}; with 3+ ${SYM[respSuit]} I choose 2${SYM[respSuit]}.` }) }
    }
    return { call: 'P', rule, explanation: tx({ sv: `Partnern (passad hand) visade 5+ ${SYM[respSuit]} och 4+ ${minor ? SYM[minor] : 'lågfärgen'}; med högst två ${SYM[respSuit]} passar jag i lågfärgen.`, en: `Partner (passed hand) showed 5+ ${SYM[respSuit]} and 4+ ${minor ? SYM[minor] : 'in the minor'}; with at most two ${SYM[respSuit]} I pass the minor.` }) }
  }

  // New Minor Forcing (§5.7, utgångskrav): öppnaren svarar alltid.
  if (second.rule === 'New Minor Forcing' && openerSuit && respSuit && isMajorSuit(respSuit)) {
    const nmfMinor = suitOf(second.call)
    if (nmfMinor) {
      const unbid = RANK.find((s) => s !== openerSuit && s !== respSuit && s !== nmfMinor)!
      return openerAnswerNMF(hand, openerSuit, respSuit, nmfMinor, unbid)
    }
  }

  // Fjärde färg (§6.6, utgångskrav): öppnaren beskriver. Bokens grundmönster
  // — tre 1-lägesbud och fjärde färgen billigast på 2-läget (kunde den bjudits
  // på 1-läget är den naturlig) — och efter min REVERSE (1♦–1♠–2♥–3♣, fjärde
  // färgen på 3-läget; §5b beslut 2, 2026-09-06: konstlad även där). Annat →
  // gamla lagret.
  if (second.rule === 'fjärde färg krav' && openerSuit && respSuit) {
    const secondSuit = suitOf(rebid.call)
    const fourth = suitOf(second.call)
    const cb = parseContractBid(second.call)
    if (secondSuit && fourth && cb && cb.level === 2 && response.call.startsWith('1') && rebid.call.startsWith('1') && RANK.indexOf(fourth) < RANK.indexOf(secondSuit)) {
      return openerAnswerFourthSuit(hand, openerSuit, secondSuit, respSuit, fourth)
    }
    if (secondSuit && fourth && cb && cb.level === 3 && rebid.rule === 'reverse' && response.call.startsWith('1')) {
      return openerAnswerFourthSuit(hand, openerSuit, secondSuit, respSuit, fourth, 3)
    }
  }

  // 1NT–3♣/3♦ (#135): svararen placerade utgången (3NT/5m) efter mitt stoppsvar → pass.
  if (openCall === '1NT' && response.rule === LÅGFÄRGSKRAV && (second.call === '3NT' || second.call === `5${response.call[1]}`)) {
    return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: 'Partnern placerade utgången efter mitt stoppsvar → pass.', en: 'Partner placed the game after my stopper answer → Pass.' }) }
  }

  // Inbjudan i en 1NT-auktion (Stayman/transfer, felrapport #37) — och Smolen
  // efter Stayman (slutförandet 2026-09-13: svaret fanns bara efter 2NT).
  // … och ny färg på 3-läget efter överföringen (utgångskrav, #138/#139).
  if (openCall === '1NT' && (second.rule === 'inbjudan' || second.rule === 'Smolen' || (second.rule === 'ny färg (GF)' && response.rule === 'Jacoby-transfer'))) {
    const t = openerThirdBidIn1NTAuction(response, rebid, second, hand)
    if (t) return t
  }

  // Efter semi-forcing 1NT: inbjudan (3M/2NT/höjning) eller svararens egen
  // färg till spel (etapp 5 fix 2, felrapport #59).
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'semi-forcing 1NT' && (second.rule.startsWith('inbjudan') || second.rule === 'ny färg efter 1NT' || second.rule === 'dubbelanpassning')) {
    const t = openerThirdBidAfterSemiForcing1NT(hand, openerSuit as 'hearts' | 'spades', rebid, second)
    if (t) return t
  }

  // Partnerns SEMI-FORCING rebud av sin högfärg efter mitt 2M-återbud
  // (1♥–1♠–2♥–2♠; ägarens struktur 2026-09-28): 5+ kort, 10+ hp — jag passar
  // bara med minimum och högst två kort.
  if (second.rule === 'rebjuden färg (semi-forcing)' && openerSuit && isMajorSuit(openerSuit) && respSuit && isMajorSuit(respSuit)) {
    return openerThirdAfterSemiForcingRebid(hand, openerSuit as 'hearts' | 'spades', respSuit)
  }

  // Min enkla höjning av partnerns 1M + partnerns 3M-inbjudan: öppnaren
  // svarar alltid (systemfel #3 delfix 4b).
  if ((response.call === '1H' || response.call === '1S') && rebid.rule === 'enkel höjning' && second.rule === 'inbjudan' && second.call === `3${response.call[1]}`) {
    return openerThirdBidAfterOwnRaise(hand, respSuit as 'hearts' | 'spades')
  }

  // Partnerns andra negativa (2♣–2♦–2M–2NT, §5b beslut 6): jag får stanna lågt —
  // 3M/4M med 6+, andra färgen naturligt, annars 3M.
  if (openCall === '2C' && response.call === '2D' && rebid.rule === 'rebid: krav-färg' && second.rule === 'andra negativa') {
    const M = suitOf(rebid.call)
    if (M && isMajorSuit(M)) return openerThirdAfterSecondNegative(hand, M)
  }

  // Svararens broms efter min stopp-visning i den inverterade minorn (B13).
  if (second.rule === 'inverterad: broms' && openerSuit && !isMajorSuit(openerSuit)) {
    return openerThirdBidAfterInvertedBrake(hand, openerSuit, suitOf(rebid.call))
  }
  // Passad hands broms efter min stopp-visning på den enkla höjningen (§5b beslut 5).
  if (second.rule === 'passad höjning: broms' && openerSuit && !isMajorSuit(openerSuit)) {
    return openerThirdBidAfterPassedBrake(hand, openerSuit, suitOf(rebid.call))
  }

  // Min reverse + partnerns preferens tillbaka (delfix 4c).
  if (rebid.rule === 'reverse' && second.rule === 'preferens' && openerSuit && respSuit) {
    const reverseSuit = suitOf(rebid.call)
    if (reverseSuit) return openerThirdBidAfterReverse(hand, openerSuit, respSuit, reverseSuit, second.call)
  }

  // Systems on efter mitt 2NT-återbud: checkback resp. direkt 3M (5-3-jakt).
  if (second.rule === '2NT-checkback' && respSuit) return openerAnswer2NTCheckback(hand, respSuit)
  if (second.rule === '2NT-återbud (5-3-jakt)' && respSuit) return openerAnswer2NTMajorSeek(hand, respSuit)

  return null
}

/** Svararens plan bakom sitt tredje bud (slamgrenen fortsätter genom raden *slam*). */
export type ThirdPlan = { kind: 'call' } | { kind: 'slam'; setup: SlamSetup }

export interface ThirdDecision {
  turn: ResponseResult
  plan: ThirdPlan
}

/**
 * Svararens TREDJE bud på öppnarens ostörda tredje bud, ur egen hand: slam-
 * sekvensens första steg där öppnarens tredje bud satte trumfen (2/1 försenat
 * stöd, NMF-stöd), annars placeringarna (NMF, fjärde färg, inverterad broms,
 * 2NT-checkback) och systems on-placeringen efter 2♣–2♦–2NT. `response`/
 * `second` = mina bud, `rebid`/`third` = partnerns, alla som de ses i
 * auktionen. null = ingen regel (det gamla lagret tar vid: fjärde färg med
 * 18+ hp, utgångsbud som passas …). Delas av tabellraden och manuset.
 */
/**
 * Säkra stick i en SOLID långfärg — en färg som spelar för sig själv utan
 * stöd: AKQJ + 6 kort (motståndarnas sju är slut eller under mina efter tre
 * ronder, utom vid 7-0) eller AKQ + 7 kort. Då är varje kort ett stick;
 * annars 0. Läser bara EN hand.
 */
function solidSuitTricks(hand: Hand, suit: Suit): number {
  const ranks = new Set(hand.filter((c) => c.suit === suit).map((c) => c.rank))
  const has = (...r: Rank[]) => r.every((x) => ranks.has(x))
  if ((ranks.size >= 6 && has('A', 'K', 'Q', 'J')) || (ranks.size >= 7 && has('A', 'K', 'Q'))) return ranks.size
  return 0
}

/** 2♣-öppningens visade minimum (§4.4: 22+ hp balanserat eller ~9 spelstick). */
const TWO_CLUBS_SHOWN_MIN = 22

export function responderThirdDecision(openCall: string, response: ResponseResult, rebid: ResponseResult, second: ResponseResult, third: ResponseResult, hand: Hand): ThirdDecision | null {
  if (third.call === 'P') return null
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)

  // 2♣-linjen, svararens tredje bud (facit-kön frö 20261372, motorbytets
  // slutförande 2026-09-13): min SOLIDA egna långfärg (spelar utan stöd — se
  // `solidSuitTricks`) visad två gånger (positivt svar + rebud), öppnaren
  // rebjöd sin egen färg två gånger (ingen fit för min). Kaptensregeln (§5.2)
  // mot 2♣:s visade minimum 22: mina hp + 22 ≥ 33 → slam, och trumfen blir
  // min solida färg (den behöver ingen fit — partnern kan vara renons). Eller
  // rå stickstyrka: 9+ egna säkra stick mot 2♣:s ≈ 3–4. Storslam kräver
  // visshet → alltid 6, aldrig 7.
  if (openCall === '2C' && respSuit && suitOf(second.call) === respSuit) {
    const openerRebidSuit = suitOf(rebid.call)
    const thirdCb = parseContractBid(third.call)
    if (openerRebidSuit && openerRebidSuit !== respSuit && suitOf(third.call) === openerRebidSuit && thirdCb && thirdCb.level < 6) {
      const tricks = solidSuitTricks(hand, respSuit)
      const slamZone = hcp(hand) + TWO_CLUBS_SHOWN_MIN >= 33
      if (tricks >= 9 || (tricks > 0 && slamZone)) {
        const slam = `6${LETTER[respSuit]}` as ResponseResult['call']
        return {
          turn: {
            call: slam, rule: '2♣: lillslam på solid egen färg',
            explanation: tricks >= 9
              ? tx({ sv: `Min ${SYM[respSuit]} är solid (varje kort ett stick, 9+) och partnerns 2♣ lovar 22+ → 6${SYM[respSuit]} (storslam kräver visshet).`, en: `My ${SYM[respSuit]} suit is solid (every card a trick, 9+) and partner's 2♣ promises 22+ → 6${SYM[respSuit]} (a grand slam needs certainty).` })
              : tx({ sv: `Slamzonen nådd mot 2♣:s visade 22+ (33+ ihop) och min ${SYM[respSuit]} är solid — spelar utan stöd → 6${SYM[respSuit]} (storslam kräver visshet).`, en: `Slam zone reached opposite the 22+ shown by 2♣ (33+ combined) and my ${SYM[respSuit]} suit is solid — plays without support → 6${SYM[respSuit]} (a grand slam needs certainty).` }),
          },
          plan: { kind: 'call' },
        }
      }
    }
  }
  // 1NT–överföring–2M–ny färg–3M: trumfen är satt och utgångskravet står → 4M
  // (med slamvärden, 16+, 4NT = essfrågan i högfärgen).
  if (openCall === '1NT' && response.rule === 'Jacoby-transfer' && second.rule === 'ny färg (GF)') {
    const placed = placeAfterTransferSupport(response.call, third.call, hand)
    if (placed) return { turn: placed, plan: { kind: 'call' } }
  }
  const slamStep = (trump: Suit): ThirdDecision | null => {
    const c = slamContextAfterThird(openCall, response, second, third, trump)
    if (!c) return null
    const first = slamCaptainFirstStep(hand, trump, third.call, c.ctx)
    return first ? { turn: asResponse(first), plan: { kind: 'slam', setup: { trump, lastCall: third.call, ctx: c.ctx } } } : null
  }

  // Felrapport #109 (2026-11-03): öppnaren rebjöd sin färg TVÅ gånger (6+) efter
  // mitt positiva svar och min egen rebud (ingen fit för min) — med 2+ kort i
  // hennes färg är 8+ trumf kända → hennes färg är trumf, kaptensregeln mot
  // visade 22 (12 + 22 = 34 → 4NT; förr föll läget till "inbjudande hopp" 5♣).
  if (openCall === '2C' && response.rule === '2♣-positivt' && second.rule === '2♣: rebud egen färg (GF)' && third.rule === 'rebid: egen färg (GF)') {
    const t = suitOf(third.call)
    if (t && t !== respSuit && suitOf(rebid.call) === t && lengths(hand)[t] >= 2) {
      const slam = slamStep(t)
      if (slam) return slam
    }
  }

  // Mitt semi-forcing 2♠ (1♥–1♠–2♥–2♠, 5+ spader, 10+; ägarens struktur
  // 2026-09-28) — öppnaren svarade: 3♠ = tre spader men minimum → 4♠ bara med
  // 12; 3♥ = två spader men 14–15 → 4♥ med två hjärter och 12, 3NT med 12 utan,
  // annars pass. Utgång (4♠) står.
  if (second.rule === 'rebjuden färg (semi-forcing)' && openerSuit && respSuit && isMajorSuit(openerSuit) && isMajorSuit(respSuit)) {
    const p = hcp(hand)
    const len = lengths(hand)
    const pass = (why: Flersprak): ThirdDecision => ({ turn: { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `${why.sv} → pass.`, en: `${why.en} → Pass.` }) }, plan: { kind: 'call' } })
    if (third.call === `3${LETTER[respSuit]}`) {
      return p >= 12
        ? { turn: { call: `4${LETTER[respSuit]}` as ResponseResult['call'], rule: 'utgång', explanation: tx({ sv: `Öppnaren visade tre ${SYM[respSuit]} (minimum) och jag har 12 → 4${SYM[respSuit]}.`, en: `Opener showed three ${SYM[respSuit]} (minimum) and I have 12 → 4${SYM[respSuit]}.` }) }, plan: { kind: 'call' } }
        : pass({ sv: `Öppnaren visade tre ${SYM[respSuit]} men minimum, jag har 10–11`, en: `Opener showed three ${SYM[respSuit]} but a minimum, I have 10–11` })
    }
    if (third.call === `3${LETTER[openerSuit]}`) {
      if (p < 12) return pass({ sv: `Öppnaren har 14–15 med 6+ ${SYM[openerSuit]}, jag har 10–11`, en: `Opener has 14–15 with 6+ ${SYM[openerSuit]}, I have 10–11` })
      return len[openerSuit] >= 2
        ? { turn: { call: `4${LETTER[openerSuit]}` as ResponseResult['call'], rule: 'utgång', explanation: tx({ sv: `Öppnaren har 14–15 med 6+ ${SYM[openerSuit]}, jag har 12 och två kort → 4${SYM[openerSuit]}.`, en: `Opener has 14–15 with 6+ ${SYM[openerSuit]}, I have 12 and two cards → 4${SYM[openerSuit]}.` }) }, plan: { kind: 'call' } }
        : { turn: { call: '3NT', rule: 'till spel', explanation: tx({ sv: `Öppnaren har 14–15 med 6+ ${SYM[openerSuit]}, jag har 12 men bara en ${SYM[openerSuit]} → 3NT.`, en: `Opener has 14–15 with 6+ ${SYM[openerSuit]}, I have 12 but only one ${SYM[openerSuit]} → 3NT.` }) }, plan: { kind: 'call' } }
    }
    if (third.call.startsWith('4')) return pass({ sv: 'Öppnaren bjöd utgång', en: 'Opener bid game' })
  }

  // Min dubbelanpassning 4♦ (läge 3, ägarbeslut 2026-09-28): öppnaren bjöd
  // 4♠ (utgång står) eller ett kontrollbud (4♥) — jag har 10–11 (12+ gick
  // Jacoby), inget slamintresse → 4♠.
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'semi-forcing 1NT' && second.rule === 'dubbelanpassning' && openerSuit) {
    const game = `4${LETTER[openerSuit]}`
    if (third.call === game) return { turn: { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Öppnaren satte utgången ${SYM[openerSuit]} på min dubbelanpassning → pass.`, en: `Opener bid game in ${SYM[openerSuit]} over my double fit → Pass.` }) }, plan: { kind: 'call' } }
    if (bidRank(third.call) < bidRank(game)) return { turn: { call: game as ResponseResult['call'], rule: 'utgång', explanation: tx({ sv: `Öppnarens kontrollbud (${third.call}) efter min dubbelanpassning — med 10–11 har jag inget slamintresse → ${game.replace(LETTER[openerSuit], SYM[openerSuit])}.`, en: `Opener's control bid (${third.call}) after my double fit — with 10–11 I have no slam interest → ${game.replace(LETTER[openerSuit], SYM[openerSuit])}.` }) }, plan: { kind: 'call' } }
  }

  // Min inbjudan i ny färg på 3-läget efter semi-forcing 1NT (§5b beslut 11):
  // öppnaren svarade (pass/3M/4x/3NT/5m) — hon placerade, jag passar.
  if ((openCall === '1H' || openCall === '1S') && response.rule === 'semi-forcing 1NT' && second.rule === 'inbjudan (ny färg)') {
    return { turn: { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Öppnaren svarade på min inbjudan (${third.call}) → pass.`, en: `Opener answered my invitation (${third.call}) → Pass.` }) }, plan: { kind: 'call' } }
  }

  // Puppet Stayman över 2NT-öppningen (2026-09-15): öppnaren placerade 4M efter
  // min Puppet-fortsättning → slamporten (4NT vid 33+, 5M-inbjudan 31–32),
  // annars pass — utgången står.
  {
    const t = puppetPlacedFit(openCall, response, second, third)
    if (t) {
      const slam = slamStep(t)
      if (slam) return slam
      return { turn: { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Öppnaren placerade utgången i ${SYM[t]} → pass.`, en: `Opener placed the game in ${SYM[t]} → Pass.` }) }, plan: { kind: 'call' } }
    }
  }
  // Öppnaren valde 3NT på min högfärgsvisning (ingen fit): sangtrappan mot visade 20.
  if (openCall === '2NT' && puppetPlacedNoFit(response, second, third)) {
    const q = ntLadderAfterNoFit(hand, 20)
    return q ? { turn: q, plan: { kind: 'call' } } : { turn: { call: 'P', rule: 'svararens pass', explanation: tx({ sv: 'Ingen fit och under slamzonen → 3NT står.', en: 'No fit and below the slam zone → 3NT stands.' }) }, plan: { kind: 'call' } }
  }
  // Texas fullföljd (2NT–4♦/4♥–4M): slamzonen frågar 4NT i högfärgen, annars står utgången.
  if (openCall === '2NT' && response.rule === PUPPET.texas && rebid.rule === 'fullföljd Texas') {
    return null // (svar2-raden tar Texas: öppnarens fullföljning är partnerns ANDRA bud — se responderSecondDecision)
  }

  // Systems on efter 2♣–2♦–2NT: svararen placerar (Puppet / 4M / 3NT / pass;
  // trumfsättningen 3♠/4♥ med slamvärden går genom slamraden, prefix 6).
  if (openCall === '2C' && response.call === '2D' && rebid.call === '2NT') {
    const p = responderRebidIn2NTAuction(second, third, hand, 22)
    return p ? { turn: p, plan: { kind: 'call' } } : null
  }

  // 2/1 med FÖRSENAT stöd (ägarbeslut 2026-09-03, felrapport #58): 1m–2m'–2NT–3m
  // satte trumf med slamintresse; öppnaren har beskrivit (3NT-förslag / 4m).
  // Nu räknar kaptenen mot 2NT:s visade 12 (ärliga slamportar): cue-ronden
  // över 3NT, driv 33+, inbjudan 31–32 — annars placeras utgången.
  if (second.rule === '2/1: försenat stöd' && openerSuit && !isMajorSuit(openerSuit)) {
    const slam = slamStep(openerSuit)
    if (slam) return slam
    const place: ResponseResult =
      third.call === '3NT'
        ? { call: 'P', rule: 'svararens pass', explanation: tx({ sv: `Under slamzonen mot visade 12 → 3NT står (pass).`, en: `Below the slam zone opposite 12 shown → 3NT stands (Pass).` }) }
        : { call: `5${LETTER[openerSuit]}` as ResponseResult['call'], rule: 'höjning till utgång', explanation: tx({ sv: `Under slamzonen → 5${SYM[openerSuit]} (utgång i den satta trumfen).`, en: `Below the slam zone → 5${SYM[openerSuit]} (game in the agreed trump suit).` }) }
    return { turn: place, plan: { kind: 'call' } }
  }

  // Min NATURLIGA nya färg efter 2/1 (§5b beslut 13) och öppnarens svar:
  // placera utgången — 4 i min högfärg om partnern höjde den, 4M i öppnarens
  // rebjudna 6+-högfärg med 2+ stöd, annars 3NT (förr passade det gamla
  // lagret öppnarens 2NT mitt i utgångskravet). 18+ → gamla vägen (slam).
  if (second.rule === '2/1: fortsättning' && third.rule === '2/1: svar på ny färg' && respSuit) {
    if (isGameOrHigher(third.call)) return null
    const mySuit = suitOf(second.call)
    const thirdSuit = suitOf(third.call)
    const secondSuit = suitOf(rebid.call)
    const rl3 = lengths(hand)
    const rule = '2/1: placerar utgång'
    if (mySuit && isMajorSuit(mySuit) && thirdSuit === mySuit) {
      return { turn: { call: `4${LETTER[mySuit]}` as ResponseResult['call'], rule, explanation: tx({ sv: `Partnern höjde min ${SYM[mySuit]} → 4${SYM[mySuit]} (utgång i fiten).`, en: `Partner raised my ${SYM[mySuit]} → 4${SYM[mySuit]} (game in the fit).` }) }, plan: { kind: 'call' } }
    }
    if (openerSuit && isMajorSuit(openerSuit) && thirdSuit === openerSuit && rl3[openerSuit] >= 2) {
      return { turn: { call: `4${LETTER[openerSuit]}` as ResponseResult['call'], rule, explanation: tx({ sv: `Partnern rebjöd sin ${SYM[openerSuit]} (6+) och jag har 2+ → 4${SYM[openerSuit]} (utgång).`, en: `Partner rebid the ${SYM[openerSuit]} suit (6+) and I have 2+ → 4${SYM[openerSuit]} (game).` }) }, plan: { kind: 'call' } }
    }
    if (secondSuit && isMajorSuit(secondSuit) && thirdSuit === secondSuit && rl3[secondSuit] >= 3) {
      return { turn: { call: `4${LETTER[secondSuit]}` as ResponseResult['call'], rule, explanation: tx({ sv: `Partnern rebjöd sin andrafärg ${SYM[secondSuit]} (5+) och jag har 3+ → 4${SYM[secondSuit]} (utgång).`, en: `Partner rebid the second suit ${SYM[secondSuit]} (5+) and I have 3+ → 4${SYM[secondSuit]} (game).` }) }, plan: { kind: 'call' } }
    }
    if (bidRank('3NT') <= bidRank(third.call)) return null
    return { turn: { call: '3NT', rule, explanation: tx({ sv: `Utgångskravet står och ingen fit hittad → 3NT.`, en: `The game force stands and no fit was found → 3NT.` }) }, plan: { kind: 'call' } }
  }

  // NMF (§5.7): visade öppnaren 3-korts stöd i min högfärg är 5-3-fiten
  // satt → cue-ronden är gratis under utgång (§6.2); annars placeringen.
  if (second.rule === 'New Minor Forcing' && openerSuit && respSuit && isMajorSuit(respSuit)) {
    const nmfMinor = suitOf(second.call)
    if (!nmfMinor) return null
    // Cue-ronden är gratis bara i UTGÅNGSKRAV: NMF lovar 13+ (ägarbeslut
    // 2026-09-29), hp-spärren står kvar för stolen som bjudit NMF på mindre.
    if (suitOf(third.call) === respSuit && lengths(hand)[respSuit] >= 5 && hcp(hand) >= 13) {
      const slam = slamStep(respSuit)
      if (slam) return slam
    }
    // §5b beslut 1 (2026-09-05): inget stöd visat → visa FÄRGEN med slamvärden
    // (19+ hp = 31 mot visade 12, hp-räkning §5.2): 6+ egen högfärg → 3M
    // (utgångskrav, slamintresse; öppnaren sätter trumfen med 4M), 5+ i
    // öppnarens lågfärg → 3m (stöd, slamintresse; öppnaren beskriver 3NT/4m).
    // Slammen frågas sedan i den satta trumfen (raden slam, prefix 7). Under
    // 19 placeras utgången (6+ högfärg → 4M i `responderPlaceAfterNMF`).
    if (suitOf(third.call) !== respSuit && hcp(hand) >= NMF_SLAM_ZONE_HP) {
      const len = lengths(hand)
      const ownMajor = `3${LETTER[respSuit]}`
      if (len[respSuit] >= 6 && bidRank(ownMajor) > bidRank(third.call)) {
        return {
          turn: { call: ownMajor as ResponseResult['call'], rule: 'NMF: rebjuder egen högfärg', explanation: tx({ sv: `6+ ${SYM[respSuit]} och slamvärden mot visade 12–14 → 3${SYM[respSuit]} (utgångskrav; partnern sätter trumfen, sedan essfrågan i ${SYM[respSuit]}).`, en: `6+ ${SYM[respSuit]} and slam values opposite 12–14 shown → 3${SYM[respSuit]} (game forcing; partner agrees trumps, then the keycard ask in ${SYM[respSuit]}).` }) },
          plan: { kind: 'call' },
        }
      }
      const raise = `3${LETTER[openerSuit]}`
      if (!isMajorSuit(openerSuit) && len[openerSuit] >= 5 && bidRank(raise) > bidRank(third.call)) {
        return {
          turn: { call: raise as ResponseResult['call'], rule: 'NMF: höjer öppnarens lågfärg', explanation: tx({ sv: `5+ ${SYM[openerSuit]} (partnern lovade 3+) och slamvärden mot visade 12–14 → 3${SYM[openerSuit]}: trumfen satt, utgångskrav, slamintresse.`, en: `5+ ${SYM[openerSuit]} (partner promised 3+) and slam values opposite 12–14 shown → 3${SYM[openerSuit]}: trumps agreed, game forcing, slam interest.` }) },
          plan: { kind: 'call' },
        }
      }
    }
    const otherMajor: Suit = respSuit === 'hearts' ? 'spades' : 'hearts'
    const unbid = RANK.find((s) => s !== openerSuit && s !== respSuit && s !== nmfMinor)!
    const cb = parseContractBid(third.call)!
    return { turn: responderPlaceAfterNMF(hand, respSuit, otherMajor, nmfMinor, openerSuit, unbid, { level: cb.level, strain: cb.strain }), plan: { kind: 'call' } }
  }

  // Fjärde färg (§6.6): öppnaren har beskrivit → placerar utgången: höjde
  // öppnaren min högfärg → 4 i den, annars 3NT. Bara MODESTA utgångshänder;
  // 18+ har slamintresse och går den gamla vägen (felrapport #42).
  if (second.rule === 'fjärde färg krav' && respSuit) {
    if (isGameOrHigher(third.call)) return null
    // Felrapport #103 (ägarbeslut 2026-10-09): öppnarens stöd efter fjärde färg
    // lovar TRE kort — med bara fyra egna finns ingen 8-kortsfit. Vanlig
    // utgångshand (under 18) → 3NT till spel; 18+ → 2NT = krav med
    // slamintresse (öppnaren 3NT med minimum, 4NT med maximum). 4M bara med 5+.
    const stodd = isMajorSuit(respSuit) && suitOf(third.call) === respSuit && third.rule === 'svar på fjärde färg'
    if (stodd && lengths(hand)[respSuit] <= 4) {
      if (hcp(hand) >= 18 && bidRank('2NT') > bidRank(third.call)) {
        return { turn: { call: '2NT', rule: 'fjärde färg: 2NT (krav)', explanation: tx({ sv: `Partnern visade 3-korts stöd i ${SYM[respSuit]} men jag har bara fyra — ingen fit. 18+ hp → 2NT: krav med slamintresse; partnern bjuder 3NT med minimum (12–14), 4NT med maximum (15–17).`, en: `Partner showed 3-card support for ${SYM[respSuit]} but I have only four — no fit. 18+ HCP → 2NT: forcing with slam interest; partner bids 3NT with a minimum (12–14), 4NT with a maximum (15–17).` }) }, plan: { kind: 'call' } }
      }
      if (hcp(hand) < 18 && bidRank('3NT') > bidRank(third.call)) {
        return { turn: { call: '3NT', rule: 'fjärde färg: placerar utgång', explanation: tx({ sv: `Partnern visade 3-korts stöd i ${SYM[respSuit]} men jag har bara fyra kort — ingen 8-kortsfit → 3NT (till spel).`, en: `Partner showed 3-card support for ${SYM[respSuit]} but I have only four cards — no 8-card fit → 3NT (to play).` }) }, plan: { kind: 'call' } }
      }
    }
    if (hcp(hand) >= 18) return null
    if (isMajorSuit(respSuit) && suitOf(third.call) === respSuit && lengths(hand)[respSuit] >= 5 && bidRank(`4${LETTER[respSuit]}`) > bidRank(third.call)) {
      return { turn: { call: `4${LETTER[respSuit]}` as ResponseResult['call'], rule: 'fjärde färg: utgång i fit', explanation: tx({ sv: `Fjärde färg var krav; partnern höjde min ${SYM[respSuit]} → utgång 4${SYM[respSuit]}.`, en: `Fourth suit was forcing; partner raised my ${SYM[respSuit]} → game, 4${SYM[respSuit]}.` }) }, plan: { kind: 'call' } }
    }
    if (bidRank('3NT') <= bidRank(third.call)) return null // öppnaren ligger redan över 3NT (hoppande fjärde färg) → gamla lagret
    return { turn: { call: '3NT', rule: 'fjärde färg: placerar utgång', explanation: tx({ sv: `Fjärde färg var krav (utgångsvärden); partnern har beskrivit sin hand → placerar 3NT.`, en: `Fourth suit was forcing (game values); partner has described the hand → places 3NT.` }) }, plan: { kind: 'call' } }
  }

  // Efter min andra negativa (2♣–2♦–2M–2NT, §5b beslut 6) placerar jag: pass,
  // höjning med 3 trumf och något av värde, eller preferens.
  if (openCall === '2C' && response.call === '2D' && rebid.rule === 'rebid: krav-färg' && second.rule === 'andra negativa') {
    const M = suitOf(rebid.call)
    if (M && isMajorSuit(M)) return { turn: responderAfterSecondNegative(hand, M, third), plan: { kind: 'call' } }
  }

  // B13 (2026-08-07): efter öppnarens ANDRA stopp-visning över min broms
  // täcker jag resten (3NT) eller tar 5m. Samma för passad hands broms på den
  // enkla höjningen (§5b beslut 5) — öppnaren driver då med 18+.
  if (
    ((second.rule === 'inverterad: broms' && third.rule === 'inverterad: stopp-visning') ||
      (second.rule === 'passad höjning: broms' && third.rule === 'passad höjning: stopp-visning')) &&
    openerSuit &&
    !isMajorSuit(openerSuit)
  ) {
    const shown1 = suitOf(rebid.call)
    const shown2 = suitOf(third.call)
    const rest = RANK.filter((s) => s !== openerSuit && s !== shown1 && s !== shown2)
    const driver = second.rule === 'passad höjning: broms' ? '18+' : '15+'
    const turn: ResponseResult = rest.every((s) => hasStopper(hand, s))
      ? { call: '3NT', rule: '3NT till spel', explanation: tx({ sv: `Öppnaren driver (${driver}) och resten är täckt → 3NT (till spel).`, en: `Opener is driving (${driver}) and the rest is stopped → 3NT (to play).` }) }
      : { call: `5${LETTER[openerSuit]}` as ResponseResult['call'], rule: 'höjning till utgång', explanation: tx({ sv: `Öppnaren driver (${driver}) men 3NT är otäckt → 5${SYM[openerSuit]} (minorutgång).`, en: `Opener is driving (${driver}) but a suit is unstopped for 3NT → 5${SYM[openerSuit]} (minor-suit game).` }) }
    return { turn, plan: { kind: 'call' } }
  }

  // Systems on: efter öppnarens svar på checkbacken placerar jag 4-4-fiten
  // / 5-3-fiten eller passar 3NT.
  if (second.rule === '2NT-checkback' && respSuit) {
    return { turn: responderPlaceAfter2NTCheckback(hand, respSuit, third), plan: { kind: 'call' } }
  }

  return null
}

/**
 * Öppnarens FJÄRDE bud (efter sex ostörda kontraktsbud): valet efter Smolen
 * och 3NT-erbjudandet i systems on efter 2♣–2♦–2NT. `second` = partnerns
 * bud över 2NT, `fourth` = partnerns placering. null = ingen regel.
 */
export function openerFourthDecision(openCall: string, response: ResponseResult, rebid: ResponseResult, second: ResponseResult, fourth: ResponseResult, hand: Hand, third?: ResponseResult): ResponseResult | null {
  if (fourth.call === 'P') return null
  // Felrapport #103 (ägarbeslut 2026-10-09): partnerns 2NT efter min 3-korts-
  // stödvisning på fjärde färgen = krav med slamintresse (18+, bara fyra kort i
  // högfärgen). Jag dömer på min hand: minimum (12–14) → 3NT, maximum (15–17) → 4NT.
  if (second.rule === 'fjärde färg krav' && third?.rule === 'svar på fjärde färg' && suitOf(third.call) === suitOf(response.call) && fourth.call === '2NT') {
    if (hcp(hand) >= 15) return { call: '4NT', rule: 'fjärde färg: 4NT (maximum)', explanation: tx({ sv: `Partnerns 2NT = krav med slamintresse (18+); jag har maximum (15–17) → 4NT, partnern placerar 6NT.`, en: `Partner's 2NT = forcing with slam interest (18+); I have a maximum (15–17) → 4NT, partner places 6NT.` }) }
    return { call: '3NT', rule: 'fjärde färg: 3NT (minimum)', explanation: tx({ sv: `Partnerns 2NT = krav med slamintresse (18+); jag har minimum (12–14) → 3NT (till spel).`, en: `Partner's 2NT = forcing with slam interest (18+); I have a minimum (12–14) → 3NT (to play).` }) }
  }
  if (openCall === '2C' && response.call === '2D' && rebid.call === '2NT') return openerChoosesAfterSystemsOn(hand, second, fourth, 24)
  // Efter partnerns andra negativa (2♣–2♦–2M–2NT, §5b beslut 6) placerade
  // partnern kontraktet (preferens/höjning) — inget krav finns, jag passar.
  if (openCall === '2C' && response.call === '2D' && rebid.rule === 'rebid: krav-färg' && second.rule === 'andra negativa') {
    return { call: 'P', rule: 'rebid: pass', explanation: tx({ sv: `Partnern placerade kontraktet efter sin andra negativa (${fourth.call}) → pass.`, en: `Partner placed the contract after the second negative (${fourth.call}) → Pass.` }) }
  }

  // §5b beslut 1 (2026-09-05): efter mitt NMF-svar utan stöd visade partnern
  // sin färg med slamvärden — 3M (6+) → jag sätter trumfen med 4M (min sang
  // lovade 2+; kaptenen frågar 4NT eller inbjuder 5M); 3m i min lågfärg (5+
  // stöd) → 3NT-förslag med alla sidofärger täckta, annars 4m (trumfen
  // bekräftad, utgångskravet står — samma beskrivning som 2/1-försenat stöd).
  const openerSuit = suitOf(openCall)
  const respSuit = suitOf(response.call)
  if (second.rule === 'New Minor Forcing' && rebid.rule === '1NT (12–14)' && openerSuit && respSuit && isMajorSuit(respSuit)) {
    if (fourth.call === `3${LETTER[respSuit]}`) {
      return { call: `4${LETTER[respSuit]}` as ResponseResult['call'], rule: 'NMF: trumfen satt', explanation: tx({ sv: `Partnern rebjöd ${SYM[respSuit]} (6+, slamintresse) och min sang lovade 2+ kort → 4${SYM[respSuit]} sätter trumfen; partnern frågar vidare.`, en: `Partner rebid ${SYM[respSuit]} (6+, slam interest) and my notrump promised 2+ cards → 4${SYM[respSuit]} sets trumps; partner asks further.` }) }
    }
    if (!isMajorSuit(openerSuit) && fourth.call === `3${LETTER[openerSuit]}`) return openerAfterDelayedMinorSupport(hand, openerSuit, 'NMF')
  }
  return null
}

// ---- Slamsekvensen som den syns i auktionen ---------------------------------

/** En pågående slamsekvens läst ur auktionen ensam (öppnarens stol kan inte se mer). */
export interface SlamSituation {
  kind: 'slam' | 'gerber' | 'exclusion' | 'mss' | 'kvantitativ'
  captain: Seat
  /** Antal av vår sidas kontraktsbud före kaptenens första slambud. */
  prefix: number
  setup?: SlamSetup
  partnerMin?: number
  trump?: Suit
  minor?: Suit
  rebidCall?: string
  /** Sekvensens bud hittills (från och med kaptenens första slambud). */
  sofar: SlamBid[]
  /** Den allmänna kontrollbudsregeln (inte en specifik slamgren) — kaptenens egen avsikt räknas inte om. */
  generisk?: boolean
}

/**
 * Läser den pågående slamsekvensen ur auktionen (bara fakta): ostörd, vår
 * sida bjöd öppning–svar–…, och kaptenens (svararens) första slambud finns.
 * null = ingen slamsekvens (eller en vars trumf inte går att läsa ur auktionen).
 */
export function slamSituation(f: AuctionFacts): SlamSituation | null {
  return slamSituationSpecifik(f) ?? kontrollbudsSituation(f) ?? placeringsSituation(f)
}

/**
 * Partnern har PLACERAT utgången (4♥/4♠/5♣/5♦) i en färg jag bjudit naturligt
 * (ägarbeslut 2026-09-24: 1♦–1♠–2♣–2♦–2♥–4♥ — inget kontrollbud, partnern har
 * troligen ca 12 hp). Handen som inte kunnat visa sin styrka blir kapten:
 * kaptensregeln mot partnerns ca 12 (egen hand med fördelning via
 * `slamCaptainFirstStep`): 31+ → 4NT och beslut på svaren (ingen slaminbjudan —
 * "4 ess och trumfdam är alltid slam"), annars pass.
 * Förr passade den starka handen alltid ("pass (ingen regel)"), även med 21 hp.
 */
function placeringsSituation(f: AuctionFacts): SlamSituation | null {
  const open = f.opening
  if (!open || f.theirContractBids.length > 0) return null
  if (!quietOrDoubledResponse(f)) return null // ostört — eller bara deras X av svaret, som linjen bjuder över
  const ours = f.ourContractBids
  if (!ours.length || ours[0].seat !== open.seat || ours[0] !== f.contractBids[0]) return null
  const p = ours.findIndex((c) => /^(4[HS]|5[CD])$/.test(c.bid))
  if (p < 1) return null
  const utg = ours[p]
  const idx = f.history.indexOf(utg)
  if (!naturligtBud(f.history, idx)) return null
  const captain = PARTNER[utg.seat]
  const trump = suitOf(utg.bid)!
  const jagBjod = ours.slice(0, p).some((c) => c.seat === captain && suitOf(c.bid) === trump && naturligtBud(f.history, f.history.indexOf(c)))
  if (!jagBjod) return null
  // Bara beslutet ÖVER placeringen — efter 4NT tar essfrågans egna rader vid.
  if (ours.length > p + 1) return null
  // Styrkan ska INTE ha kunnat visas ("om du sitter på en väldigt stark hand och
  // inte har kunnat visa det"): öppning 1 i färg, och inga egna hopp, reverser
  // eller sangbud (2NT-återbudet visade redan 18–19 — partnern räknade med det).
  if (open.level !== 1 || open.strain === 'NT') return null
  for (const c of ours.slice(0, p)) {
    if (c.seat !== captain) continue
    const i = f.history.indexOf(c)
    const cb = parseContractBid(c.bid)
    if (!cb || cb.strain === 'NT') return null
    if (/reverse|hopp|stark/i.test(meaningOf(f.history, i).rule ?? '')) return null
    const fore = f.history.slice(0, i).filter((x) => parseContractBid(x.bid)).pop()
    const minstaNiva = [1, 2, 3, 4, 5, 6, 7].find((l) => !fore || bidRank(`${l}${cb.strain}`) > bidRank(fore.bid))!
    if (cb.level > minstaNiva) return null // hopp
  }
  const sofar: SlamBid[] = []
  const ctx: SlamContext = { partnerMin: 12, essfragaFran: 31 }
  return { kind: 'slam', captain, prefix: p + 1, generisk: true, sofar, setup: { trump, lastCall: utg.bid, ctx } }
}

/**
 * Den ALLMÄNNA kontrollbudsregeln (ägarbeslut 2026-09-24): färgen satt (båda har
 * bjudit den naturligt) + en ny färg på 4-läget = kontrollbud, oavsett budföljd.
 * Reserv när ingen specifik slamgren ovan träffar — förr passades kontrollbudet
 * i varje budföljd utanför listan (kontrollbudssvepet: 546 av 851 passade).
 * Kontrollbud tillsvidare bara på 4-läget (`cueTak`); utgångskrav (budet självt
 * har passerat 3M / 3NT). Ärlig inferens: läget läses bara ur auktionen.
 */
function kontrollbudsSituation(f: AuctionFacts): SlamSituation | null {
  const open = f.opening
  if (!open || f.theirContractBids.length > 0) return null
  if (!quietOrDoubledResponse(f)) return null // ostört — eller bara deras X av svaret, som linjen bjuder över
  const ours = f.ourContractBids
  if (!ours.length || ours[0].seat !== open.seat || ours[0] !== f.contractBids[0]) return null
  const lage = kontrollbudslage(f.history, f.seat)
  if (!lage) return null
  const k = ours.indexOf(f.history[lage.cueIndex])
  if (k < 1) return null
  const opener = open.seat
  const captain = PARTNER[opener]
  const sofar: SlamBid[] = ours.slice(k).map((c) => ({ role: c.seat === captain ? 'svarare' : 'öppnare', call: c.bid }))
  const ctx: SlamContext = { partnerMin: 12, gameForcing: true, cueTak: '4S' }
  return {
    kind: 'slam', captain, prefix: k, generisk: true, sofar,
    // partnerStarts bara för kontrollbud UNDER utgång — öppnarens 4♠ i hjärter (över
    // utgången) besvaras med 5♥ direkt i slamTurn.
    setup: { trump: lage.trump, lastCall: ours[k - 1].bid, ctx, partnerStarts: ours[k].seat === opener && bidRank(ours[k].bid) < bidRank(lage.trump === 'hearts' || lage.trump === 'spades' ? `4${LETTER[lage.trump]}` : `5${LETTER[lage.trump]}`) },
  }
}

function slamSituationSpecifik(f: AuctionFacts): SlamSituation | null {
  const open = f.opening
  if (!open || f.theirContractBids.length > 0) return null
  if (!quietOrDoubledResponse(f)) return null // ostört — eller bara deras X av svaret, som linjen bjuder över
  const ours = f.ourContractBids
  if (ours.length < 2 || ours[0].seat !== open.seat || ours[0] !== f.contractBids[0]) return null
  const opener = open.seat
  const captain = PARTNER[opener]
  for (let i = 0; i < ours.length; i++) if (ours[i].seat !== (i % 2 === 0 ? opener : captain)) return null
  const openCall = `${open.level}${open.strain}`
  const at = (i: number) => f.history.indexOf(ours[i])
  const sofarFrom = (k: number): SlamBid[] => ours.slice(k).map((c) => ({ role: c.seat === captain ? 'svarare' : 'öppnare', call: c.bid }))

  // Gerber 4♣ direkt över 1NT/2NT-öppningen (§6.4).
  if ((openCall === '1NT' || openCall === '2NT') && ours[1].bid === '4C') {
    const resp = partnerResponseAsSeen(f, at(1))
    if (resp?.rule === 'Gerber') return { kind: 'gerber', captain, prefix: 1, partnerMin: openCall === '1NT' ? 15 : 20, sofar: sofarFrom(1) }
    return null
  }
  // Gerber / kvantitativ 4NT över partnerns naturliga 2NT-återbud eller 3NT
  // (ägarbeslut 2026-10-09, "Gerber överallt där sang är utgång"): frågaren kan
  // vara vilken stol som helst; dialogens roller räknas från frågaren
  // (`svarare` = frågaren). Läses ur fakta före frågan — aldrig ur händerna.
  for (let k = 2; k < ours.length; k++) {
    if (ours[k].bid !== '4C' && ours[k].bid !== '4NT') continue
    const fK = auctionFacts(f.history.slice(0, f.history.indexOf(ours[k])), ours[k].seat)
    const g = gerberOverPartnerNT(fK)
    if (!g) continue
    const asker = ours[k].seat
    const sofar: SlamBid[] = ours.slice(k).map((c) => ({ role: c.seat === asker ? 'svarare' : 'öppnare', call: c.bid }))
    return { kind: ours[k].bid === '4C' ? 'gerber' : 'kvantitativ', captain: asker, prefix: k, partnerMin: g.shownMin, sofar, generisk: true }
  }
  if (ours.length < 4) return null
  const response = partnerResponseAsSeen(f, at(1))
  const rebid = rebidAsSeen(f, at(2))
  if (!response || !rebid) return null
  const openerSuit = suitOf(openCall)
  const first = ours[3].bid

  // Hopp i egen lågfärg + svararens 4m (1m–1M–3m–4m; ägarbeslut 2026-10-07,
  // steg 4): 4m sätter trumfen (träff, föredrar färgen före sang, krav).
  // Öppnaren öppnar kontrollbudsronden (partnerStarts), kaptenen räknar mot
  // visade 16. Förr lästes 4m som slaminbjudan (accept = 6m direkt).
  if (
    (openCall === '1C' || openCall === '1D') &&
    response.rule === 'ny färg (1-läget)' &&
    rebid.rule === 'hopp i egen färg (inbjudan)' &&
    openerSuit && suitOf(rebid.call) === openerSuit && first === `4${LETTER[openerSuit]}`
  ) {
    const ctx: SlamContext = { partnerMin: 16, gameForcing: true }
    return { kind: 'slam', captain, prefix: 4, setup: { trump: openerSuit, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
  }

  // Reverse (16+) / hoppskift (19+) + svararens 4m i en av öppnarens LÅGFÄRGER
  // (kontrollbud före essfrågan, steg 5, 2026-10-09): 4m sätter trumfen (krav);
  // öppnaren öppnar kontrollbudsronden (partnerStarts), kaptenen räknar mot
  // visade 16/19. Förr lästes 4m som slaminbjudan (accept = 6m direkt).
  // Efter 1M–1NT heter hoppskiftet 'rebid: hoppskift' och visar 16+ (felrapport
  // #108, 2026-11-01: 1♥–1NT–3♦–4♦ lästes inte som slamgren → öppnaren passade
  // partnerns kontrollbud 4♠).
  if ((rebid.rule === 'reverse' || rebid.rule === 'hoppskift' || rebid.rule === 'rebid: hoppskift') && response.call.startsWith('1') && /^4[CD]$/.test(first)) {
    const rs = suitOf(rebid.call)
    const t = [rs, openerSuit].find((s) => s && !isMajorSuit(s) && first === `4${LETTER[s]}`) ?? null
    if (t) {
      const ctx: SlamContext = { partnerMin: rebid.rule === 'hoppskift' ? 19 : 16, gameForcing: true }
      return { kind: 'slam', captain, prefix: 4, setup: { trump: t, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
    }
  }

  // Puppet Stayman (2026-09-15, sondens fynd): efter öppnarens 5-korts högfärg
  // (3♥/3♠) sätter kaptenen trumfen med den andra högfärgen (3♠ / 4♥) =
  // slamintresse; öppnaren öppnar cue-ronden (`partnerStarts`) eller stannar i
  // 4M; kaptenen räknar hp mot visade 20 (33+ → 4NT, 31–32 → 5M). 4NT DIREKT
  // över svaret är kvantitativt (ingen slamsekvens) — förr lästes det som
  // essfråga och öppnaren svarade 5♦ (frö 20265815/20271194).
  if (openCall === '2NT' && response.rule === PUPPET.ask && rebid.rule === PUPPET.answer && (rebid.call === '3H' || rebid.call === '3S')) {
    const t = suitOf(rebid.call)!
    const agree = rebid.call === '3H' ? '3S' : '4H'
    if (first !== agree) return null
    const ctx: SlamContext = { partnerMin: 20, inviteCall: `5${LETTER[t]}`, gameForcing: true, hpOnly: true }
    return { kind: 'slam', captain, prefix: 4, setup: { trump: t, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
  }
  // 2♣–2♦–2NT: öppnarens 4M efter svararens högfärgsvisning (Puppet 3♥/3♠/4♦/4♣
  // eller transfer + 3♠/4♥) sätter trumfen — kaptenens första slambud är ours[7]
  // (4NT vid 33+ mot 22, 5M-inbjudan 31–32). Texas fullföljd: kaptenens 4NT är
  // ours[5]. Öppnarens 3NT på högfärgsvisningen → 4NT är KVANTITATIVT.
  if (openCall === '2C' && response.call === '2D' && rebid.call === '2NT' && ours.length >= 5) {
    const b3 = ours[3].bid, b4 = ours[4].bid
    if ((b3 === '4D' || b3 === '4H') && b4 === (b3 === '4D' ? '4H' : '4S')) {
      if (ours.length >= 6 && ours[5].bid !== '4NT') return null
      const t: Suit = b3 === '4D' ? 'hearts' : 'spades'
      return { kind: 'slam', captain, prefix: 5, setup: { trump: t, lastCall: b4, ctx: { partnerMin: 22, gameForcing: true, hpOnly: true } }, sofar: sofarFrom(5) }
    }
    if (ours.length >= 7) {
      const b5 = ours[5].bid, b6 = ours[6].bid
      const puppetShow = b3 === '3C' && b4 === '3D' && ['3H', '3S', '4C', '4D'].includes(b5)
      const transferShow = (b3 === '3D' && b4 === '3H' && b5 === '3S') || (b3 === '3H' && b4 === '3S' && b5 === '4H')
      if (puppetShow || transferShow) {
        if (/^4[HS]$/.test(b6)) {
          const t = suitOf(b6)!
          return { kind: 'slam', captain, prefix: 7, setup: { trump: t, lastCall: b6, ctx: { partnerMin: 22, inviteCall: `5${LETTER[t]}`, gameForcing: true, hpOnly: true } }, sofar: sofarFrom(7) }
        }
        if (b6 === '3NT' && (ours.length === 7 || ours[7].bid === '4NT')) return { kind: 'kvantitativ', captain, prefix: 7, partnerMin: 22, sofar: sofarFrom(7) }
      }
    }
  }
  // 2NT-öppningen: öppnarens 3NT på min högfärgsvisning → kaptenens 4NT är kvantitativt (partnern dömer mot 20).
  if (openCall === '2NT' && ours.length >= 5 && ours[4].bid === '3NT' && (ours.length === 5 || ours[5].bid === '4NT')) {
    const second = secondAsSeen(f, at(3))
    if (second && puppetPlacedNoFit(response, second, thirdAsSeen(f, at(4)))) return { kind: 'kvantitativ', captain, prefix: 5, partnerMin: 20, sofar: sofarFrom(5) }
  }
  if (openCall === '2C' && response.call === '2D' && rebid.call === '2NT' && ours.length >= 6 && ours[3].bid === '3C' && (ours[4].bid === '3H' || ours[4].bid === '3S')) {
    const t: Suit = ours[4].bid === '3H' ? 'hearts' : 'spades'
    const agree = ours[4].bid === '3H' ? '3S' : '4H'
    if (ours[5].bid !== agree) return null
    const ctx: SlamContext = { partnerMin: 22, inviteCall: `5${LETTER[t]}`, gameForcing: true, hpOnly: true }
    return { kind: 'slam', captain, prefix: 6, setup: { trump: t, lastCall: agree, ctx, partnerStarts: true }, sofar: sofarFrom(6) }
  }

  // Stark 2♣ + positivt svar + öppnarens egen LÅGFÄRG på 3-läget, och kaptenen
  // höjer till 4m (ägarbeslut 2026-10-04): trumfen är satt, öppnaren öppnar
  // kontrollbudsronden (billigaste kontroll under 5m, annars 5m).
  if (openCall === '2C' && response.rule === '2♣-positivt' && rebid.rule === 'rebid: egen färg (GF)') {
    const rs = suitOf(rebid.call)
    if (rs && !isMajorSuit(rs) && rebid.call === `3${LETTER[rs]}` && first === `4${LETTER[rs]}`) {
      const ctx: SlamContext = { partnerMin: STRONG_2C_SHOWN_MIN, gameForcing: true }
      return { kind: 'slam', captain, prefix: 4, setup: { trump: rs, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
    }
  }

  // §5b beslut 3 (2026-09-05): reverse + kaptenens BILLIGA höjning av reversens
  // högfärg (1♦–1♠–2♥–3♥) = stark, utgångskrav, slamintresse. Öppnaren öppnar
  // cue-ronden på 4-läget (`partnerStarts`); kaptenen räknar mot visade 16.
  if (rebid.rule === 'reverse' && response.rule === 'ny färg (1-läget)') {
    const rs = suitOf(rebid.call)
    if (rs && isMajorSuit(rs) && first === `3${LETTER[rs]}`) {
      const ctx: SlamContext = { partnerMin: 16, inviteCall: `5${LETTER[rs]}`, gameForcing: true }
      return { kind: 'slam', captain, prefix: 4, setup: { trump: rs, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
    }
  }

  // Kaptenen höjer öppnarens NYA högfärg i en 2/1 GF-auktion (1♥–2♦–2♠–3♠;
  // live-prov 2026-09-11): höjningen sätter högfärgen som trumf, GF står, och
  // öppnaren öppnar cue-ronden (`partnerStarts`) — precis som efter reverse +
  // billig höjning (beslut 3). Skillnaden: öppnaren har bara visat minimum efter
  // ett 2/1 (partnerMin 12). Utan detta föll läget till `pass (ingen regel)` —
  // motorn passade partnerns kontrollbud, ett krav som aldrig får passas.
  if (response.rule === '2-över-1 GF' && rebid.rule === 'rebid: ny färg (GF)') {
    const rs = suitOf(rebid.call)
    if (rs && isMajorSuit(rs) && first === `3${LETTER[rs]}`) {
      const ctx: SlamContext = { partnerMin: 12, inviteCall: `5${LETTER[rs]}`, gameForcing: true, strictDrive: true }
      return { kind: 'slam', captain, prefix: 4, setup: { trump: rs, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
    }
  }

  // §5b beslut 12 (2026-09-08): svararens HOPP till 4m efter 1m–2m′–2NT =
  // trumf satt + slamdriv (4+ stöd, 33+ mot visade 12, ingen sanghand).
  // Öppnaren öppnar cue-ronden (billigaste kontroll under 5m, annars 5m);
  // kaptenen fortsätter (cue/4NT/avslut). Boten själv bjuder det billiga 3m.
  // Inverterad minor + svararens 4m (steg 5 budväg 2b, 2026-10-09): trumfen satt,
  // öppnaren öppnar kontrollbudsronden; kaptenen räknar mot återbudets visade
  // minimum. Förr lästes 4m som slaminbjudan (accept = 6m direkt).
  if (openerSuit && !isMajorSuit(openerSuit) && response.rule === 'inverterad minor' && first === `4${LETTER[openerSuit]}` && rebid.call !== first) {
    const ctx: SlamContext = { partnerMin: SHOWN_MIN[rebid.rule] ?? 12, gameForcing: true, cueFloor: '3NT' }
    return { kind: 'slam', captain, prefix: 4, setup: { trump: openerSuit, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
  }
  if (openerSuit && !isMajorSuit(openerSuit) && response.rule === '2-över-1 GF' && rebid.call === '2NT' && first === `4${LETTER[openerSuit]}`) {
    const ctx: SlamContext = { partnerMin: 12, gameForcing: true }
    return { kind: 'slam', captain, prefix: 4, setup: { trump: openerSuit, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
  }

  // Felrapport #171 (2026-12-18): 2-över-1 i lågfärg, öppnaren höjer (1♥–2♦–3♦)
  // och svararens 4m bekräftar trumfen. Öppnaren öppnar kontrollbudsronden
  // (billigaste kontroll under 5m, annars 5m); kaptenen räknar mot visade 12.
  // Förr fanns ingen gren: öppnaren föll till krav-minimibudet 4♥ och svararen
  // passade — 36 hp med ruterfit spelade 4♥, och ett kontrollbud 4♠ passades.
  {
    const rs = suitOf(response.call)
    if (response.rule === '2-över-1 GF' && rs && !isMajorSuit(rs) && rebid.call === `3${LETTER[rs]}` && first === `4${LETTER[rs]}`) {
      const ctx: SlamContext = { partnerMin: 12, gameForcing: true }
      return { kind: 'slam', captain, prefix: 4, setup: { trump: rs, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
    }
  }

  // Gerber över 1NT-återbudet (§5.7): 1m–1M–1NT–4♣. Och 4NT direkt över
  // sang-återbudet är KVANTITATIVT (den jämna 19–20-handen; standard-2/1) —
  // partnern dömer på sin hand mot visade 12–14 (familj 6, 2026-09-05).
  if (response.rule === 'ny färg (1-läget)' && rebid.rule === '1NT (12–14)') {
    if (first === '4C') return { kind: 'gerber', captain, prefix: 3, partnerMin: 12, sofar: sofarFrom(3) }
    if (first === '4NT') return { kind: 'kvantitativ', captain, prefix: 3, partnerMin: 12, sofar: sofarFrom(3) }
  }
  // Exclusion efter splinter + relä (§6.5).
  if (response.rule === 'tvetydig splinter' && rebid.rule === 'splinter-relä' && openerSuit && isMajorSuit(openerSuit) && /^5[CDHS]$/.test(first) && suitOf(first) !== openerSuit) {
    return { kind: 'exclusion', captain, prefix: 3, trump: openerSuit, partnerMin: 15, sofar: sofarFrom(3) }
  }
  // Kortfärgssvaret på splinterreläet (§4.1, rena steg — §5b beslut 4,
  // 2026-09-07): trumfen är öppnarens högfärg, svararen (kaptenen, 12+ GF)
  // har visat sin kortfärg. Öppnaren öppnar cue-ronden (billigaste kontroll
  // under utgång) eller avslutar 4M — med honnörer mittemot kortheten
  // nedvärderade; kaptenen räknar sedan mot öppnarens visade 12. Förr låg
  // fortsättningen i det gamla lagret (5m i kaptenens KORTA färg, pass på
  // 4♥-svaret).
  if (response.rule === 'tvetydig splinter' && rebid.rule === 'splinter-relä' && openerSuit && isMajorSuit(openerSuit)) {
    const steps = openerSuit === 'hearts' ? ['4C', '4D', '4H'] : ['3NT', '4C', '4D']
    const idx = steps.indexOf(first)
    if (idx >= 0) {
      const captainShort = RANK.filter((s) => s !== openerSuit)[idx]
      const ctx: SlamContext = { partnerMin: 12, inviteCall: `5${LETTER[openerSuit]}`, gameForcing: true, captainShort }
      return { kind: 'slam', captain, prefix: 4, setup: { trump: openerSuit, lastCall: first, ctx, partnerStarts: true }, sofar: sofarFrom(4) }
    }
  }
  // 1NT–3m (#135): svararens 4m sätter trumfen och öppnaren öppnar
  // kontrollbudsronden; öppnarens 4m (inget stopp) → kaptenen börjar.
  if (openCall === '1NT' && response.rule === LÅGFÄRGSKRAV) {
    const fyra = `4${response.call[1]}`
    if (rebid.call === fyra && first !== `5${response.call[1]}`) return { kind: 'slam', captain, prefix: 3, setup: minorForceSetup(response.call, fyra, false), sofar: sofarFrom(3) }
    if (rebid.call !== fyra && first === fyra) return { kind: 'slam', captain, prefix: 4, setup: minorForceSetup(response.call, fyra, true), sofar: sofarFrom(4) }
    return null
  }
  // MSS: minorfit funnen efter 1NT–2♠–3m.
  if (openCall === '1NT' && response.rule === 'Minor Suit Stayman' && (rebid.call === '3C' || rebid.call === '3D')) {
    const minor: Suit = rebid.call === '3C' ? 'clubs' : 'diamonds'
    return { kind: 'mss', captain, prefix: 3, minor, rebidCall: rebid.call, setup: mssSetup(minor, rebid.call), sofar: sofarFrom(3) }
  }
  // Familj 4b:s slamgrenar: trumfen sattes av öppnarens tredje bud.
  if (ours.length >= 6) {
    const second = secondAsSeen(f, at(3))
    const third = thirdAsSeen(f, at(4))
    if (second && third) {
      // §5b beslut 1 (2026-09-05): efter NMF utan visat stöd satte KAPTENEN
      // trumfen själv — 3M (6+ egen högfärg) eller 3m (5+ i öppnarens lågfärg)
      // — och öppnaren svarade (4M / 3NT-förslag / 4m). Kaptenen räknar hp
      // mot visade 12 (§5.2); i lågfärgen är cue-ronden öppen över 3NT.
      if (ours.length >= 7 && second.rule === 'New Minor Forcing' && response.rule === 'ny färg (1-läget)' && rebid.rule === '1NT (12–14)') {
        const respSuit = suitOf(response.call)
        const fourth = ours[5].bid
        const fifth = ours[6].bid
        if (respSuit && isMajorSuit(respSuit) && suitOf(third.call) !== respSuit && fourth === `3${LETTER[respSuit]}` && fifth === `4${LETTER[respSuit]}`) {
          const ctx: SlamContext = { partnerMin: 12, inviteCall: `5${LETTER[respSuit]}`, gameForcing: true, hpOnly: true }
          return { kind: 'slam', captain, prefix: 7, setup: { trump: respSuit, lastCall: fifth, ctx }, sofar: sofarFrom(7) }
        }
        if (openerSuit && !isMajorSuit(openerSuit) && fourth === `3${LETTER[openerSuit]}` && (fifth === '3NT' || fifth === `4${LETTER[openerSuit]}`)) {
          const ctx: SlamContext = { partnerMin: 12, inviteCall: fifth === '3NT' ? `4${LETTER[openerSuit]}` : undefined, gameForcing: true, cueFloor: '3NT', hpOnly: true }
          return { kind: 'slam', captain, prefix: 7, setup: { trump: openerSuit, lastCall: fifth, ctx }, sofar: sofarFrom(7) }
        }
      }
      // Felrapport #109 (2026-11-03): 2♣–positivt–3x–egen rebud–4x (öppnarens
      // färg två gånger = 6+) och kaptenens NAKNA 4NT = essfrågan i öppnarens
      // färg (senast äkta bjudna, §4.4/§6.1); kaptenen räknar mot visade 22.
      // Bara när fjärde budet ÄR 4NT — svararens 4M där är naturlig (6+ egen).
      if (openCall === '2C' && response.rule === '2♣-positivt' && second.rule === '2♣: rebud egen färg (GF)' && third.rule === 'rebid: egen färg (GF)' && ours[5].bid === '4NT') {
        const t = suitOf(third.call)
        if (t && t !== suitOf(response.call)) {
          const ctx: SlamContext = { partnerMin: STRONG_2C_SHOWN_MIN, gameForcing: true }
          return { kind: 'slam', captain, prefix: 5, setup: { trump: t, lastCall: third.call, ctx }, sofar: sofarFrom(5) }
        }
      }
      const t5 = slamTrumpAfterThird(openCall, response, second, third)
      const c5 = t5 ? slamContextAfterThird(openCall, response, second, third, t5) : null
      if (t5 && c5) return { kind: 'slam', captain, prefix: 5, setup: { trump: t5, lastCall: third.call, ctx: c5.ctx }, sofar: sofarFrom(5) }
    }
  }
  // Slamgrenarna efter öppning–svar–återbud.
  const trump = slamTrumpFromAuction(openCall, response, rebid, first)
  if (!trump) return null
  const c = slamContextFor(openCall, response, rebid, trump)
  if (!c) return null
  return { kind: 'slam', captain, prefix: 3, setup: { trump, lastCall: rebid.call, ctx: c.ctx, partnerShort: c.partnerShort }, sofar: sofarFrom(3) }
}

/**
 * KAPTENENS (svararens) visade minimum, läst ur hens FÖRSTA svar — det
 * öppnaren räknar sin egen hand mot när hen tar över som kapten (felrapport
 * #189, ägarbeslut 2026-12-23, §6.2). Bara svar med ett uttalat golv står här;
 * övriga (2♣–2♦, svar på sangöppningar m.fl.) ger inget → öppnaren tar inte över.
 */
const KAPTENENS_GOLV: Record<string, number> = {
  '2♣-positivt': 8,
  '2-över-1 GF': 12,
  'Jacoby 2NT': 12,
  'tvetydig splinter': 12,
  'inverterad minor': 10,
  'ny färg (1-läget)': 6,
}
function kaptenensVisadeMinimum(f: AuctionFacts): { captainMin?: number } {
  const ours = f.ourContractBids
  if (ours.length < 2 || !f.opening || ours[0].seat !== f.opening.seat) return {}
  const svar = partnerResponseAsSeen(f, f.history.indexOf(ours[1]))
  const golv = svar ? KAPTENENS_GOLV[svar.rule] : undefined
  return golv === undefined ? {} : { captainMin: golv }
}

/** Nästa tur i den lästa slamsekvensen för stolen `role`, ur `hand`. */
function slamSituationTurn(sit: SlamSituation, role: SlamRole, hand: Hand): SlamTurn | null {
  switch (sit.kind) {
    case 'gerber':
      return gerberTurn(role, hand, sit.partnerMin!, sit.sofar)
    case 'kvantitativ':
      // Partnern dömer inbjudan på SIN hand; kaptenen har inget mer att säga.
      return role === 'öppnare' && sit.sofar.length === 1 ? quantitativeAnswer(hand, sit.partnerMin!) : null
    case 'exclusion':
      return exclusionTurn(role, hand, sit.trump!, sit.partnerMin!, sit.sofar)
    case 'mss':
      return mssTurn(role, hand, sit.minor!, sit.rebidCall!, sit.sofar)
    case 'slam':
      return slamTurn(role, hand, sit.setup!, sit.sofar)
  }
}

/**
 * Kaptenens EGEN avsikt: samma beslut som gav det första slambudet, spelat
 * upp igen på prefixet (samma hand, samma auktion). Där avsikten stämmer med
 * budet i auktionen gäller den (trumfen ur egen hand); annars den lästa
 * uppsättningen — kaptenstolen kan ha bjudit av någon annan (människan).
 */
function captainIntent(sit: SlamSituation, f: AuctionFacts, hand: Hand): SlamSituation {
  const ours = f.ourContractBids
  const at = (i: number) => f.history.indexOf(ours[i])
  const openCall = `${f.opening!.level}${f.opening!.strain}`
  if (sit.prefix >= ours.length) return sit // kaptenens första slambud läggs nu (prefix 7: trumfen entydig ur auktionen)
  const firstCall = ours[sit.prefix].bid
  if (sit.prefix === 3) {
    const response = partnerResponseAsSeen(f, at(1))
    const rebid = rebidAsSeen(f, at(2))
    const dec = response && rebid ? responderSecondDecision(openCall, response, rebid, hand) : null
    if (dec && dec.turn.call === firstCall) {
      if (dec.plan.kind === 'slam') return { ...sit, kind: 'slam', setup: dec.plan.setup }
      if (dec.plan.kind === 'exclusion') return { ...sit, kind: 'exclusion', trump: dec.plan.trump, partnerMin: dec.plan.partnerMin }
      if (dec.plan.kind === 'mss') return { ...sit, kind: 'mss', minor: dec.plan.minor, rebidCall: dec.plan.rebidCall }
    }
  } else if (sit.prefix === 5) {
    const response = partnerResponseAsSeen(f, at(1))
    const rebid = rebidAsSeen(f, at(2))
    const second = secondAsSeen(f, at(3))
    const third = thirdAsSeen(f, at(4))
    const dec = response && rebid && second && third ? responderThirdDecision(openCall, response, rebid, second, third, hand) : null
    if (dec && dec.turn.call === firstCall && dec.plan.kind === 'slam') return { ...sit, kind: 'slam', setup: dec.plan.setup }
  }
  return sit
}

/**
 * Kaptenens tur i en slamsekvens vars trumf INTE går att läsa ur auktionen
 * (naket 4NT efter reverse/hoppskift eller över 1NT-återbudet — bok-mot-motor-
 * fynd 14): kaptenen vet ändå vad hon menade. Samma uppspelning som
 * `captainIntent`, men från noll: hennes eget beslut på prefixet måste ge
 * exakt budet i auktionen och en slamplan, annars null (människan i
 * kaptenstolen kan ha menat något annat). Familj 6, 2026-09-05 — förut
 * spelade manuset upp fortsättningen med båda händerna.
 */
function captainOwnSituation(f: AuctionFacts, hand: Hand): SlamSituation | null {
  const open = f.opening
  if (!open || f.theirContractBids.length > 0) return null
  if (!quietOrDoubledResponse(f)) return null // ostört — eller bara deras X av svaret, som linjen bjuder över
  const ours = f.ourContractBids
  const captain = PARTNER[open.seat]
  if (f.seat !== captain || ours.length < 5 || ours.length % 2 === 0) return null // kaptenens tur efter sitt första slamsteg
  if (ours[0] !== f.contractBids[0]) return null
  for (let i = 0; i < ours.length; i++) if (ours[i].seat !== (i % 2 === 0 ? open.seat : captain)) return null
  const sofarFrom = (k: number): SlamBid[] => ours.slice(k).map((c) => ({ role: c.seat === captain ? 'svarare' : 'öppnare', call: c.bid }))
  for (const prefix of [3, 5] as const) {
    if (ours.length <= prefix) break
    const guess: SlamSituation = { kind: 'slam', captain, prefix, sofar: sofarFrom(prefix) }
    const mine = captainIntent(guess, f, hand)
    if (mine !== guess) return mine
  }
  return null
}

/**
 * Deras upplysningsdubbling av vårt SVAR (1♦–P–1♥–X, etapp 4 familj 2): X:et
 * tar ingen budyta, så den ostörda linjen fortsätter som om inget hänt
 * ("systems on") — öppnaren ger sitt vanliga återbud, svararen sitt vanliga
 * andra bud. Returnerar det X:et när det är deras ENDA aktion och ligger direkt
 * efter vårt svar, annars null. (Förr föll öppnarens återbud här till det gamla
 * lagrets catch-all: 2NT på 12 hp, 3NT på 14, pass med 7-korts färg.)
 */
function xOfResponse(f: AuctionFacts): ResolvedCall | null {
  const marks = f.history.filter((c) => c.bid === 'X' || c.bid === 'XX')
  if (marks.length !== 1 || marks[0].bid !== 'X' || side(marks[0].seat) === side(f.seat)) return null
  const resp = f.ourContractBids[1]
  if (!resp || f.history.indexOf(marks[0]) !== f.history.indexOf(resp) + 1) return null
  return marks[0]
}
/**
 * Deras upplysningsdubbling av vår ÖPPNING följd av partnerns naturliga
 * 1-lägessvar i en färg (1♦–X–1♠, ägarstruktur 2026-11-16): svaret bjuds "som
 * om dubblingen inte fanns", så linjen fortsätter ostört så länge de inte
 * bjuder något mer — `decideFromTable` frågar då tabellen med X:et läst som
 * ett pass. Bara 1-lägets färgsvar: 1NT och 2-lägets nya färg över X är
 * begränsade (inte kravgrundande som ostört) och hör till konkurrensraderna.
 */
function xOfOpeningWithNaturalResponse(f: AuctionFacts): ResolvedCall | null {
  const marks = f.history.filter((c) => c.bid === 'X' || c.bid === 'XX')
  if (marks.length !== 1 || marks[0].bid !== 'X' || side(marks[0].seat) === side(f.seat)) return null
  const open = f.opening
  const resp = f.ourContractBids[1]
  if (!open || open.level !== 1 || !resp || side(open.seat) !== side(f.seat)) return null
  const x = f.history.indexOf(marks[0])
  if (x !== open.index + 1 || f.history.indexOf(resp) !== x + 1) return null
  const rb = parseContractBid(resp.bid)
  if (!rb || rb.level !== 1) return null
  // 1NT-svaret räknas bara över en LÅGFÄRGSÖPPNING (felrapport #157): där är
  // det samma naturliga 1NT som ostört. Över 1M är ostört 1NT semi-forcing.
  if (rb.strain === 'NT' && open.strain !== 'C' && open.strain !== 'D') return null
  return marks[0]
}
/**
 * De DUBBLAR i vår splinterlinje (1♥–3♠ / 1♠–3♥, felrapport #136/#140): trumfen
 * är redan satt och dubblingen tar ingen budyta, så linjen fortsätter som
 * ostört — `decideFromTable` läser X:en som pass. Bara X direkt över vårt bud,
 * inga egna bud från dem och ingen XX från oss. Tom lista = inte läget. (Förr
 * teg slamraden och 4♦ = "kort ruter" höjdes till 5♦ som en äkta färg.)
 */
function xInSplinterLine(f: AuctionFacts): ResolvedCall[] {
  const marks = f.history.filter((c) => c.bid === 'X' || c.bid === 'XX')
  if (!marks.length || !f.weOpened || f.theirContractBids.length > 0) return []
  const ours = f.ourContractBids
  if (ours.length < 2 || ours[1].seat !== PARTNER[ours[0].seat]) return []
  if (!['1H 3S', '1S 3H'].includes(`${ours[0].bid} ${ours[1].bid}`)) return []
  const svar = f.history.indexOf(ours[1])
  const överVårtBud = (x: ResolvedCall) => {
    const i = f.history.indexOf(x)
    return x.bid === 'X' && side(x.seat) !== side(f.seat) && i > svar && ours.includes(f.history[i - 1])
  }
  return marks.every(överVårtBud) ? marks : []
}
/** Ostört (inga X/XX alls) — eller bara deras X av svaret, som linjen bjuder över. */
function quietOrDoubledResponse(f: AuctionFacts): boolean {
  return !f.history.some((c) => c.bid === 'X' || c.bid === 'XX') || xOfResponse(f) !== null
}

/**
 * Partnern REDUBBLADE vårt kontrakt på 3-läget eller högre och det är min tur
 * direkt (ägarstruktur 2026-11-16, förslag #128): XX = styrka, "vi spelar
 * här". Returnerar det redubblade kontraktet, annars null. Kontraktet måste
 * vara ÄKTA — sang, en färg vår sida bjudit två gånger, eller minst utgång —
 * så ett dubblat kontrollbud/konstgjort bud aldrig blir slutkontrakt.
 */
function partnerRedoubledToPlay(f: AuctionFacts): ResolvedCall | null {
  const xx = f.lastNonPass
  if (!xx || xx.bid !== 'XX' || xx.seat !== f.partner) return null
  const kontrakt = f.lastContract
  if (!kontrakt || side(kontrakt.seat) !== side(f.seat)) return null
  const cb = parseContractBid(kontrakt.bid)
  if (!cb || cb.level < 3) return null
  const bjudenTvå = f.ourContractBids.filter((c) => parseContractBid(c.bid)?.strain === cb.strain).length >= 2
  if (cb.strain !== 'NT' && !bjudenTvå && !isGameOrHigher(kontrakt.bid)) return null
  return kontrakt
}

const TABELL: Row[] = [
  // KRAVPASS (felrapport #155, ägarbeslut 2026-12-16, §7.10): vi öppnade och
  // bjöd utgång frivilligt, de bjuder över — vi passar aldrig ut dem odubblade.
  // Först i tabellen: ingen annan rad får passa ut offringen.
  {
    id: 'kravpass',
    läge: (f) => kravpassLäge(f.history, f.seat) !== null,
    välj: ({ hand, facts }) => {
      const k = kravpassVal(hand, facts.history, facts.seat)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // EFTER VÅRT STRAFFPASS (felrapport #187, ägarbeslut 2026-12-22, §5.9): de
  // flyr från vår stående dubbling — X är straff, pass är krav t.o.m. 3-läget.
  {
    id: 'efter-straffpass',
    läge: (f) => efterStraffpassLäge(f.history, f.seat) !== null,
    välj: ({ hand, facts }) => {
      const k = efterStraffpassVal(hand, facts.history, facts.seat)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'efter-straffpass-sitter-kvar',
    läge: (f) => sitterKvarEfterStraffdubbling(f.history, f.seat) !== null,
    välj: ({ facts }) => asCall(facts.seat, sitterKvarEfterStraffdubbling(facts.history, facts.seat)!),
  },
  // Partnerns redubbling på 3-läget+ = "vi spelar här" (ägarstruktur
  // 2026-11-16, förslag #128). Först i tabellen: ingen annan rad får bjuda
  // vidare (förr höjde kravsteget 4♠XX → 5♠ → 6♠ → 7♠).
  {
    id: 'xx-vi-spelar-här',
    läge: (f) => partnerRedoubledToPlay(f) !== null,
    välj: ({ facts }) => {
      const k = partnerRedoubledToPlay(facts)!
      return {
        seat: facts.seat, bid: 'P', rule: 'pass på partnerns redubbling',
        explanation: tx({
          sv: `Partnerns redubbling på 3-läget eller högre visar styrka och säger "vi spelar här" → pass (${prettyBid(k.bid)} redubblat står).`,
          en: `Partner's redouble at the three level or higher shows strength and says "we play here" → Pass (${prettyBid(k.bid)} redoubled stands).`,
        }),
      }
    },
  },
  // Redubblingen på 1-läget (ägarstruktur 2026-11-16, redubbling.ts):
  //   1M–(X)–XX = exakt tre stöd, 8+ → öppnaren 2M svag / 3M 14–15 / 4M 16+.
  //   1m–(X)–XX = 8+ utan fyrkorts högfärg → naturligt, straff-X av flykten,
  //   öppnarens pass är krav (vi passar inte ut dem).
  //   1x–(P)–1M–(X)–XX = stödredubbling (exakt tre) + svaren.
  // Raderna ligger före positionsraderna: återbudet läser annars deras X av
  // svaret som "systems on" och tiger om stödet.
  {
    id: 'xx-stöd-öppnaren',
    läge: (f) => openerAfterSupportXXSeat(f),
    välj: ({ hand, facts }) => {
      const k = openerAfterSupportXX(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'xx-stöd-redubblaren',
    läge: (f) => supportRedoublerSeat(f),
    välj: ({ hand, facts }) => {
      const k = supportRedoublerContinues(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'xx-lågfärg-öppnaren',
    läge: (f) => openerAfterMinorXXSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerAfterMinorXX(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'xx-lågfärg-redubblaren',
    läge: (f) => minorRedoublerSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = minorRedoublerContinues(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'xx-lågfärg-öppnaren-dom',
    läge: (f) => openerAfterMinorRedoublerSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerAfterMinorRedoubler(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stöd-xx',
    läge: (f) => supportRedoubleSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerSupportRedouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stöd-xx-svar',
    läge: (f) => supportRedoubleToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = answerSupportRedouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stöd-xx-öppnaren',
    läge: (f) => supportRedoublerRebidSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = supportRedoublerRebid(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Familj 5 — slamutredningen per stol. En slamsekvens pågår (kaptenens
  // första slambud finns i den ostörda auktionen). Raden spänner över
  // budpositionerna — en slamsekvens är en delauktion inne i den ostörda
  // linjen — och ligger därför först; tiger den (inte min tur, sekvensen är
  // slut, oläsbar trumf) får positionsraderna ordet. Kaptenen får sin egen
  // avsikt även när trumfen inte syns i auktionen (`captainOwnSituation`).
  {
    id: 'slam',
    läge: (f) => slamSituation(f) !== null || (f.opening !== null && f.role === 'svarare' && f.ourContractBids.length >= 5),
    välj: ({ hand, facts }) => {
      const read = slamSituation(facts)
      const sit = read ?? captainOwnSituation(facts, hand)
      if (!sit) return null
      const role: SlamRole = facts.seat === sit.captain ? 'svarare' : 'öppnare'
      const mine0 = role === 'svarare' && read && !read.generisk ? captainIntent(read, facts, hand) : sit
      // Kaptenen räknar parets KÄNDA trumf (egen längd + partnerns visade) —
      // ägarens slamtabell (10 = damen räknas som hållen, 8 = slam på fyra
      // nyckelkort). Gäller båda stolarna: svararen visar damen på tio kända trumf.
      // … och räknar nyckelkorten i den färg partnern FAKTISKT läste essfrågan i
      // (`countIn`) — "4NT gäller den senast äkta bjudna färgen" för båda.
      const mittAsk = facts.history.findIndex((c) => c.seat === facts.seat && c.bid === '4NT')
      const lästAv = mittAsk >= 0 ? partnernsRkcTrumf(auctionFacts(facts.history.slice(0, mittAsk), facts.seat), facts.history[mittAsk]) : null
      const partnernsAsk = facts.history.findIndex((c) => c.seat === facts.partner && c.bid === '4NT')
      const svaretsTrumf = partnernsAsk >= 0 ? forklaradRkcTrumf(facts.history, partnernsAsk) : null
      const mine: SlamSituation = mine0.kind === 'slam' && mine0.setup
        ? {
            ...mine0,
            setup: {
              ...mine0.setup,
              ctx: {
                ...mine0.setup.ctx,
                knownTrumps: lengths(hand)[mine0.setup.trump] + partnerShownTrumpLength(facts, mine0.setup.trump),
                ...(role === 'svarare' && lästAv && lästAv !== mine0.setup.trump ? { countIn: lästAv } : {}),
                // Öppnaren läser kaptenens visade minimum ur svaret (#189).
                ...(role === 'öppnare' ? kaptenensVisadeMinimum(facts) : {}),
                // Svararen på essfrågan räknar i den färg FÖRKLARINGEN av 4NT anger
                // (#196: förklaringen sa ruter, svaret räknades i spader).
                ...(role === 'öppnare' && svaretsTrumf && svaretsTrumf !== mine0.setup.trump
                  ? { countIn: svaretsTrumf, knownTrumps: lengths(hand)[svaretsTrumf] + partnerShownTrumpLength(facts, svaretsTrumf) }
                  : {}),
              },
            },
          }
        : mine0
      // Den specifika grenen har inget svar (t.ex. öppnarens kontrollbud efter
      // inverterad minor) → den allmänna kontrollbudsregeln tar över.
      const allm = read && !read.generisk ? kontrollbudsSituation(facts) : null
      const t = slamSituationTurn(mine, role, hand) ?? (allm ? slamSituationTurn(allm, facts.seat === allm.captain ? 'svarare' : 'öppnare', hand) : null)
      if (!t) return null
      return föraVidareRkcAvsikt(t, { seat: facts.seat, bid: t.call, rule: t.rule, explanation: t.explanation })
    },
  },
  // 2♣ – positivt svar – (inkliv), felrapport #137/#141: stöd höjs som ostört
  // (före straffdubblingen), och svararen tar ut X till 6NT med 33 ihop + stopp.
  {
    id: 'stört-2♣-positivt',
    läge: (f) => inklivEfter2cSvar(f.history) !== null,
    välj: ({ hand, facts }) => {
      const k = strong2cOpenerSupports(hand, facts) ?? (strong2cPenaltyXSeat(facts) ? strong2cAnswersPenaltyX(hand, facts) : null)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Sang efter vår negativa dubbling (1♦–(1♥)–X–P–1NT, #137/#141): Gerber-
  // /kvantitativdialogen som ostört, mot öppnarens visade 12.
  {
    id: 'gerber-efter-negativ-x',
    läge: (f) => sangEfterNegativX(f.history) !== null,
    välj: ({ hand, facts }) => {
      const s = sangEfterNegativX(facts.history)!
      const jag: SlamRole = facts.seat === s.dubblaren ? 'svarare' : 'öppnare'
      const bud = s.efter.filter((c) => c.bid !== 'P')
      let t: SlamTurn | null = null
      if (bud.length === 0) {
        const len = lengths(hand)
        if (jag !== 'svarare' || s.efter.length || !isBalanced(hand) || RANK.some((x) => len[x] >= 5)) return null
        const ihop = hcp(hand) + 12
        if (ihop >= 33) t = { role: jag, call: '4C', rule: 'Gerber', explanation: tx({ sv: `Jämn hand och minst 33 ihop mot partnerns visade 12 → 4♣ (Gerber, frågar ess).`, en: `Balanced hand and at least 33 combined opposite partner's shown 12 → 4♣ (Gerber, asks for aces).` }) }
        else if (ihop >= 31) t = { role: jag, call: '4NT', rule: 'kvantitativ 4NT', explanation: tx({ sv: `Jämn hand, 31–32 ihop mot partnerns visade 12 → 4NT (kvantitativ: partnern bjuder 6NT med mer än minimum).`, en: `Balanced hand, 31–32 combined opposite partner's shown 12 → 4NT (quantitative: partner bids 6NT with more than a minimum).` }) }
      } else if (bud[0].seat === s.dubblaren && bud[0].bid === '4C') {
        t = gerberTurn(jag, hand, 12, bud.map((c) => ({ role: c.seat === s.dubblaren ? 'svarare' : 'öppnare', call: c.bid })))
      } else if (bud.length === 1 && bud[0].seat === s.dubblaren && bud[0].bid === '4NT' && jag === 'öppnare') {
        t = quantitativeAnswer(hand, 12)
      }
      return t ? { seat: facts.seat, bid: t.call as Bid, rule: t.rule, explanation: t.explanation } : null
    },
  },
  // Konkurrens-slam (etapp 7 hål D, §6.10; flyttad hit i etapp 4 familj 1 —
  // steget låg FÖRE konkurrensdetektorerna i det gamla lagret och behåller
  // den platsen här, före etapp 4:s rader): den kontroll-kompletta kaptenen
  // frågar 4NT mot partnerns hopp i en högfärgsfit, och placerar på svaret.
  // Läget: motståndarna har bjudit och vår sida har minst ett kontraktsbud;
  // funktionerna själva avgör om triggern/placeringen gäller (annars null).
  {
    id: 'konkurrens-slam',
    läge: (f) => f.opponentsHaveBid && f.ourContractBids.length >= 1,
    välj: ({ hand, facts }) => {
      const k = competitiveRKCPlace(hand, facts) ?? competitiveSlamTry(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Gerber överallt där sang är etablerad utgång (ägarbeslut 2026-10-09): över
  // partnerns naturliga 2NT-återbud eller naturliga 3NT frågar kaptenen — vilken
  // stol som helst — 4♣ med 33+ mot partnerns visade minimum, FÖRE kvantitativ
  // 4NT och före hopp till 6NT; 31–32 inbjuder 4NT. Över 2NT-återbudet bara den
  // jämna handen utan 5-korts färg (en färg visas via checkback först). Ligger
  // före positionsraderna så den svaga handens 3NT aldrig passas av en slamhand.
  {
    id: 'gerber-sang',
    läge: (f) => f.opening !== null && gerberOverPartnerNT(f) !== null,
    välj: ({ hand, facts }) => {
      const g = gerberOverPartnerNT(facts)!
      const len = lengths(hand)
      if (RANK.some((s) => len[s] === 0)) return null
      if (g.level === 2 && (!isBalanced(hand) || RANK.some((s) => len[s] >= 5))) return null
      const legal = legalCalls(facts.history, facts.seat)
      const floor = hcp(hand) + g.shownMin
      if (floor >= 33 && legal.includes('4C')) return { seat: facts.seat, bid: '4C' as Bid, rule: 'Gerber', explanation: tx({ sv: `Sang är utgången och ${hcp(hand)} + partnerns visade ${g.shownMin} ≥ 33 → 4♣ (Gerber: frågar ess före slammen).`, en: `Notrump is the game and ${hcp(hand)} + partner's shown ${g.shownMin} ≥ 33 → 4♣ (Gerber: asks for aces before slam).` }) }
      if (floor >= 31 && legal.includes('4NT')) return { seat: facts.seat, bid: '4NT' as Bid, rule: 'kvantitativ 4NT', explanation: tx({ sv: `Sang är utgången och ${hcp(hand)} + partnerns visade ${g.shownMin} = ${floor} (31–32) → 4NT (kvantitativ: partnern bjuder 6NT med mer än minimum).`, en: `Notrump is the game and ${hcp(hand)} + partner's shown ${g.shownMin} = ${floor} (31–32) → 4NT (quantitative: partner bids 6NT with more than a minimum).` }) }
      return null
    },
  },
  // Gerber störd av ett inkliv (felrapport #194, ägarbeslut 2026-12-23, §6.4):
  // de kliver in på 4-läget direkt över vår Gerber-fråga → pass = 0 ess, X = 1,
  // billigaste budet = 2, nästa steg = 3; frågaren placerar som ostört och
  // passar aldrig ut inklivet. Förr saknades regeln: svaret föll till
  // *partner-färg* ("fit i partnerns klöver" → 5♣ med tre ess).
  {
    id: 'gerber-störd',
    läge: (f) => { const g = stordGerberLage(f); return g !== null && (g.ess !== null || f.seat === PARTNER[g.asker]) },
    välj: ({ hand, facts }) => {
      const g = stordGerberLage(facts)!
      const open = facts.opening && side(facts.opening.seat) === side(facts.seat) ? facts.history[facts.opening.index].bid : null
      const partnerMin = open === '1NT' ? 15 : open === '2NT' ? 20 : 0
      const t = g.ess === null ? svaraStordGerber(hand, g) : stordGerberTur(facts.seat, hand, partnerMin, g)
      return t ? { seat: facts.seat, bid: t.call as Bid, rule: t.rule, explanation: t.explanation } : null
    },
  },
  // Gerber-vakten (felrapport #149): säger BETYDELSELAGRET att vår sidas 4♣ är
  // Gerber ska dialogen föras — svaret, frågarens placering, passet på den —
  // även där raderna ovan inte själva frågar (t.ex. 2♣–2♦–2NT–3♦–3♥–3NT–4♣).
  // Förr föll svaret till catch-allen: 5♣ "stöd för partnerns klöver".
  {
    id: 'gerber-vakt',
    läge: (f) => gerberDialog(f) !== null,
    välj: ({ hand, facts }) => {
      const g = gerberDialog(facts)!
      const t = gerberTurn(facts.seat === g.asker ? 'svarare' : 'öppnare', hand, 0, g.sofar)
      return t ? { seat: facts.seat, bid: t.call as Bid, rule: t.rule, explanation: t.explanation } : null
    },
  },
  // Inkliv över VÅR 2NT-öppning (felrapport #169, ägarbeslut 2026-12-18, §4.3c):
  // X = fyrkorts högfärg 5+ hp · 3♥/3♠ = femkortsfärg, krav · 3NT · pass 0–4 ·
  // öppnaren väcker med X. Förr passades inklivet ut med 30 hp (regeln saknades).
  {
    id: 'stört-2nt',
    läge: (f) => stört2NTLäge(f.history, f.seat) !== null,
    välj: ({ hand, facts }) => stört2NT(hand, facts.history, facts.seat),
  },
  // Öppnarens preferens efter överföring + svararens andra färg i konkurrens
  // (felrapport #183, ägarbeslut 2026-12-21, §4.3): minst lika många kort i
  // överföringsfärgen → 3 i den, annars pass. Förr saknades regeln (pass).
  {
    id: 'transfer-preferens',
    läge: (f) => f.opening !== null,
    välj: ({ hand, facts }) => transferPreferens(hand, facts.history, facts.seat),
  },
  // Familj 1 — öppningen. Ingen har öppnat (inga kontraktsbud; X/XX kan inte
  // komma före ett bud), så stolen är i öppningsposition. Positionen styr
  // lättöppningen i 3:e hand och regeln om 15 i 4:e (systemboken §3).
  {
    id: 'öppning',
    läge: (f) => f.opening === null,
    välj: ({ hand, facts, vulnerable }) => {
      const o = classifyOpening(hand, vulnerable, position(facts))
      return { seat: facts.seat, bid: o.call, rule: o.rule, explanation: o.explanation, uncertain: o.uncertain }
    },
  },
  // Familj 2 — svaret. Partnern öppnade (enda kontraktsbudet), inget har hänt
  // sedan dess utom pass (ingen störning, ingen X), och jag har inte bjudit.
  // Passad hand läses ur fakta (Drury). Öppningar utan svarsregler lämnas åt
  // det gamla lagret genom att läget inte träffar.
  {
    id: 'svar',
    läge: (f) =>
      f.opening !== null &&
      f.role === 'svarare' &&
      f.contractBids.length === 1 &&
      f.lastNonPass !== null &&
      f.lastNonPass.seat === f.opening.seat &&
      f.lastNonPass.bid === `${f.opening.level}${f.opening.strain}` &&
      RESPONDABLE.has(f.lastNonPass.bid),
    välj: ({ hand, facts }) => {
      const open = facts.lastNonPass!.bid
      const r = responseDecision(open, hand, facts.passedHand[facts.seat])!
      return { seat: facts.seat, bid: r.call, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
    },
  },
  // Familj 3 — öppnarens återbud. Jag öppnade, partnern svarade (vår sidas två
  // enda kontraktsbud), motståndarna har bara passat (inget inkliv; deras X av
  // svaret tolereras — systems on, se `xOfResponse`), och svaret (eller det
  // X:et) är det senaste som hänt. Partnerns bud läses som jag ser det.
  {
    id: 'återbud',
    läge: (f) =>
      f.opening !== null &&
      f.opening.seat === f.seat &&
      f.ourContractBids.length === 2 &&
      f.theirContractBids.length === 0 &&
      f.ourContractBids[1].seat === f.partner &&
      (f.lastNonPass === f.ourContractBids[1] || f.lastNonPass === xOfResponse(f)) &&
      quietOrDoubledResponse(f),
    välj: ({ hand, facts }) => {
      const seen = partnerResponseAsSeen(facts, facts.history.indexOf(facts.ourContractBids[1]))
      if (!seen) return null
      const r = openerRebidDecision(`${facts.opening!.level}${facts.opening!.strain}`, seen, hand)
      if (!r) return null
      return { seat: facts.seat, bid: r.call, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
    },
  },
  // Familj 4a — svararens andra bud. Vår sida har exakt tre kontraktsbud
  // (öppning, mitt svar, partnerns återbud), motståndarna bara pass, ingen X,
  // och partnerns återbud är det senaste som hänt.
  {
    id: 'svar2',
    läge: (f) =>
      f.opening !== null &&
      f.role === 'svarare' &&
      f.ourContractBids.length === 3 &&
      f.theirContractBids.length === 0 &&
      f.ourContractBids[1].seat === f.seat &&
      f.ourContractBids[2].seat === f.partner &&
      f.lastNonPass === f.ourContractBids[2] &&
      quietOrDoubledResponse(f),
    välj: ({ hand, facts }) => {
      const response = partnerResponseAsSeen(facts, facts.history.indexOf(facts.ourContractBids[1]))
      const rebid = rebidAsSeen(facts, facts.history.indexOf(facts.ourContractBids[2]))
      if (!response || !rebid) return null
      const dec = responderSecondDecision(`${facts.opening!.level}${facts.opening!.strain}`, response, rebid, hand, facts.passedHand[facts.seat])
      if (!dec) return null
      const t = dec.turn
      return föraVidareRkcAvsikt(t, { seat: facts.seat, bid: t.call, rule: t.rule, explanation: t.explanation, uncertain: t.uncertain })
    },
  },
  // Familj 4b — öppnarens tredje bud. Vår sida har exakt fyra kontraktsbud
  // (min öppning, partnerns svar, mitt återbud, partnerns andra bud),
  // motståndarna bara pass, ingen X, och partnerns andra bud är det senaste.
  {
    id: 'tredje',
    läge: (f) =>
      f.opening !== null &&
      f.opening.seat === f.seat &&
      f.ourContractBids.length === 4 &&
      f.theirContractBids.length === 0 &&
      f.ourContractBids[1].seat === f.partner &&
      f.ourContractBids[2].seat === f.seat &&
      f.ourContractBids[3].seat === f.partner &&
      f.lastNonPass === f.ourContractBids[3] &&
      quietOrDoubledResponse(f),
    välj: ({ hand, facts }) => {
      const at = (i: number) => facts.history.indexOf(facts.ourContractBids[i])
      const response = partnerResponseAsSeen(facts, at(1))
      const rebid = rebidAsSeen(facts, at(2))
      const second = secondAsSeen(facts, at(3))
      if (!response || !rebid || !second) return null
      const r = openerThirdDecision(`${facts.opening!.level}${facts.opening!.strain}`, response, rebid, second, hand)
      if (!r) return null
      return { seat: facts.seat, bid: r.call, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
    },
  },
  // Familj 5 — svararens tredje bud. Vår sida har exakt fem kontraktsbud
  // (öppning, mitt svar, återbud, mitt andra bud, partnerns tredje bud),
  // motståndarna bara pass, ingen X, och partnerns tredje bud är det senaste.
  {
    id: 'svar3',
    läge: (f) =>
      f.opening !== null &&
      f.role === 'svarare' &&
      f.ourContractBids.length === 5 &&
      f.theirContractBids.length === 0 &&
      f.ourContractBids[1].seat === f.seat &&
      f.ourContractBids[2].seat === f.partner &&
      f.ourContractBids[3].seat === f.seat &&
      f.ourContractBids[4].seat === f.partner &&
      f.lastNonPass === f.ourContractBids[4] &&
      quietOrDoubledResponse(f),
    välj: ({ hand, facts }) => {
      const at = (i: number) => facts.history.indexOf(facts.ourContractBids[i])
      const response = partnerResponseAsSeen(facts, at(1))
      const rebid = rebidAsSeen(facts, at(2))
      const second = secondAsSeen(facts, at(3))
      const third = thirdAsSeen(facts, at(4))
      if (!response || !rebid || !second || !third) return null
      const dec = responderThirdDecision(`${facts.opening!.level}${facts.opening!.strain}`, response, rebid, second, third, hand)
      if (!dec) return null
      const t = dec.turn
      return föraVidareRkcAvsikt(t, { seat: facts.seat, bid: t.call, rule: t.rule, explanation: t.explanation, uncertain: t.uncertain })
    },
  },
  // Puppet-slamvägarna (2026-09-15): svararens FJÄRDE bud i 2♣–2♦–2NT-vägen
  // efter öppnarens 3NT på högfärgsvisningen — sangtrappan mot visade 22.
  {
    id: 'svar4',
    läge: (f) =>
      f.opening !== null &&
      f.role === 'svarare' &&
      f.ourContractBids.length === 7 &&
      f.theirContractBids.length === 0 &&
      f.ourContractBids.every((c, i) => c.seat === (i % 2 === 0 ? f.partner : f.seat)) &&
      f.lastNonPass === f.ourContractBids[6] &&
      quietOrDoubledResponse(f),
    välj: ({ hand, facts }) => {
      const b = facts.ourContractBids.map((c) => c.bid)
      // Felrapport #103: efter min 2NT (krav, slamintresse) på fjärde färg +
      // öppnarens stöd dömde öppnaren — 3NT = minimum (jag passar), 4NT = maximum
      // (15+; med mina 18+ är det 33+ → 6NT).
      if (b[5] === '2NT' && (b[6] === '3NT' || b[6] === '4NT')) {
        const at4 = (i: number) => facts.history.indexOf(facts.ourContractBids[i])
        const second4 = secondAsSeen(facts, at4(3))
        if (second4?.rule === 'fjärde färg krav') {
          // 21+ mot visade 12 (33) frågar Gerber i raden gerber-sang före denna; här bara passet.
          if (b[6] === '3NT') return { seat: facts.seat, bid: 'P' as Bid, rule: 'svararens pass', explanation: tx({ sv: 'Partnern visade minimum (3NT) på mitt 2NT-krav → pass.', en: 'Partner showed a minimum (3NT) over my forcing 2NT → Pass.' }) }
          if (hcp(hand) + 15 >= 33) return { seat: facts.seat, bid: '6NT' as Bid, rule: 'slamavslut', explanation: tx({ sv: `Partnern visade maximum (4NT, 15–17) på mitt 2NT-krav; ${hcp(hand)} + 15 ≥ 33 → 6NT.`, en: `Partner showed a maximum (4NT, 15–17) over my forcing 2NT; ${hcp(hand)} + 15 ≥ 33 → 6NT.` }) }
          return { seat: facts.seat, bid: 'P' as Bid, rule: 'svararens pass', explanation: tx({ sv: 'Partnerns 4NT (maximum) räcker inte till 33 ihop → pass.', en: "Partner's 4NT (maximum) does not reach 33 combined → Pass." }) }
        }
      }
      if (b[0] !== '2C' || b[1] !== '2D' || b[2] !== '2NT' || b[6] !== '3NT') return null
      const puppetShow = b[3] === '3C' && b[4] === '3D' && ['3H', '3S', '4C', '4D'].includes(b[5])
      const transferShow = (b[3] === '3D' && b[4] === '3H' && b[5] === '3S') || (b[3] === '3H' && b[4] === '3S' && b[5] === '4H')
      if (!puppetShow && !transferShow) return null
      const q = ntLadderAfterNoFit(hand, 22)
      return q ? { seat: facts.seat, bid: q.call as Bid, rule: q.rule, explanation: q.explanation } : { seat: facts.seat, bid: 'P' as Bid, rule: 'svararens pass', explanation: tx({ sv: 'Ingen fit och under slamzonen → 3NT står.', en: 'No fit and below the slam zone → 3NT stands.' }) }
    },
  },
  // Familj 5 — öppnarens fjärde bud (systems on efter 2♣–2♦–2NT). Vår sida
  // har exakt sex kontraktsbud, motståndarna bara pass, ingen X, partnerns
  // placering är det senaste.
  {
    id: 'fjärde',
    läge: (f) =>
      f.opening !== null &&
      f.opening.seat === f.seat &&
      f.ourContractBids.length === 6 &&
      f.theirContractBids.length === 0 &&
      f.ourContractBids.every((c, i) => c.seat === (i % 2 === 0 ? f.seat : f.partner)) &&
      f.lastNonPass === f.ourContractBids[5] &&
      quietOrDoubledResponse(f),
    välj: ({ hand, facts }) => {
      const at = (i: number) => facts.history.indexOf(facts.ourContractBids[i])
      const response = partnerResponseAsSeen(facts, at(1))
      const rebid = rebidAsSeen(facts, at(2))
      const second = secondAsSeen(facts, at(3))
      const fourth = thirdAsSeen(facts, at(5))
      if (!response || !rebid || !second || !fourth) return null
      const third = thirdAsSeen(facts, at(4))
      const r = openerFourthDecision(`${facts.opening!.level}${facts.opening!.strain}`, response, rebid, second, fourth, hand, third ?? undefined)
      if (!r) return null
      return { seat: facts.seat, bid: r.call, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
    },
  },

  // ---- Etapp 4 familj 1 — inkliv och advance (2026-09-08) -------------------
  // Inklivssitsen: motståndarna öppnade 1 i färg och vår sida har inte sagt
  // ett ljud — direkt sits eller balansering (utpassningsläget, "låna en
  // kung"). Hela §7.1–7.2-arsenalen ur `overcall`; pass är också ett beslut,
  // så raden svarar alltid (samma sitsar som manusets konkurrensrond och det
  // gamla lagrets `maybeOvercall` hade).
  // Sen cue efter deras 1NT-svar (felrapport #110, ägarens struktur 2026-11-10):
  // (1m)–P–(1NT)–P–(P)–2m = båda högfärgerna, minst 4-4, 13+ hp. Advancern
  // passar aldrig (preferens / cue 8+); inklivaren svarar cuen och passar
  // preferensen. Före inklivs-/advance-raderna, som inte känner läget.
  {
    id: 'sen-cue',
    läge: (f) => { if (senCueOppnarLage(f.history, f.seat)) return true; const l = senCueLage(f.history, f.seat); return l !== null && !l.stort },
    välj: ({ hand, facts }) => { const k = senCueOppnar(hand, facts) ?? senCueContinues(hand, facts); return k ? asCall(facts.seat, k) : null },
  },
  {
    id: 'inkliv',
    läge: (f) => overcallSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const s = overcallSeat(facts)!
      const partnerPassed = facts.history.some((c) => c.seat === facts.partner && c.bid === 'P')
      const r = overcall(hand, s.openBid, s.balancing, partnerPassed)
      const note = s.balancing && r.call !== 'P' ? tx({ sv: ' (balansering – utpassningsläget: lättare krav, "låna en kung")', en: ' (balancing – pass-out seat: lighter requirements, "borrow a king")' }) : ''
      return { seat: facts.seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation + note, uncertain: r.uncertain }
    },
  },
  // Advancerns första bud. Tre lägen, inbördes uteslutande (partnerns enda
  // kontraktsbud är ett naturligt färginkliv / ett tvåfärgsbud / 1NT):
  //  · naturligt inkliv på 1- eller 2-läget (ej hopp), svararen passade →
  //    `advanceOvercall` (höjning, cue = limithöjning+, ny färg, NT, fit-jump);
  //  · Michaels / ovanlig 2NT → `advanceTwoSuiter`: preferens till den längsta
  //    av partnerns visade färger, över det senaste kontraktsbudet (de kan ha
  //    höjt sin egen färg); i konkurrens finns spelrum för pass;
  //  · 1NT-inkliv, svararen passade → sangsystemet (§4.3 systems on).
  //  · svagt hoppinkliv (sunt förnuft-lagret hål 1, 2026-09-22) → `advanceJumpOvercall`:
  //    3NT 15+ med stopp · ny färg 15+ (ej krav) · null → spärrhöjningen i
  //    raden *partner-färg* (3+ stöd) — förr pass utan regel utan stöd.
  {
    id: 'advance',
    läge: (f) => advanceSeat(f) !== null || twoSuiterAdvanceSeat(f) !== null || our1NTOvercall(f)?.overcaller === f.partner || jumpOvercallAdvanceSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const hopp = advanceJumpOvercall(hand, facts)
      if (hopp) return asCall(facts.seat, hopp)
      const a = advanceSeat(facts)
      if (a) {
        const r = advanceOvercall(hand, a.partnerSuit, a.theirSuit, a.level)
        return { seat: facts.seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
      }
      const t = twoSuiterAdvanceSeat(facts)
      if (t) {
        // Ostörd Michaels: bridgebum-strukturen (avslut / cue / spärr / 3NT / 2NT-fråga).
        const m = t.contested ? null : (michaelsContinues(hand, facts) ?? unusual2NTContinues(hand, facts))
        if (m) return asCall(facts.seat, m)
        const r = advanceTwoSuiter(hand, t.partnerCall, t.theirSuit, t.contested, facts.lastContract!.bid)
        return { seat: facts.seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
      }
      const nt = advancerRespondsTo1NTOvercall(hand, facts)
      return nt ? asCall(facts.seat, nt) : null
    },
  },
  // Advancerns första bud efter partnerns BALANSINKLIV (ägarrapport 2026-09-14,
  // bricka 12: 1♦–P–P–1♥–P–?). Höjningskunskapen med advancer-rabatten
  // (`raiseWithFit`) först; fit utan höjning → PASS (`advancerFitPass`, aldrig
  // ny färg med stöd); utan stöd gäller direkt-sitsens tabell (`advanceOvercall`:
  // ny färg 5+/8+, sang med stopp, annars pass). Förr föll sitsen till
  // slutkärnans catch-all, som bjöd 1♠ på ♠KQ42 ♥QJ32 mot partnerns 1♥.
  {
    id: 'advance-balans',
    läge: (f) => balancingAdvanceSeat(f) !== null && f.partnerLastSuit !== null,
    välj: ({ hand, facts }) => {
      const a = balancingAdvanceSeat(facts)!
      const partnerSuit = facts.partnerLastSuit!
      const fit = raiseWithFit(hand, facts, partnerSuit) ?? advancerFitPass(hand, facts, partnerSuit)
      if (fit) return fit
      const r = advanceOvercall(hand, a.partnerSuit, a.theirSuit, a.level)
      return { seat: facts.seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
    },
  },
  // Inklivarens andra tur: jag var först på vår sida (inklivaren) över deras
  // öppning. Kunskapsfunktionerna läser själva sitt exakta läge ur auktionen
  // (mitt naturliga inkliv + partnerns cue/nya färg; mitt 1NT-inkliv +
  // partnerns systemsvar; mitt tvåfärgsinkliv dubblat/överbjudet; sist
  // "tävla till fiten" när partnern visat en 2-lägesfärg och de hittat sin
  // fit) och svarar null annars — då gäller det gamla lagret som förut.
  // Har någon på vår sida dubblat är det dubblingsfamiljens läge (familj 2).
  // Straffdubblingen prövas först i båda raderna — samma företräde som det
  // gamla lagrets `maybePenaltyDouble` hade före de här fortsättningarna.
  {
    id: 'inkliv2',
    läge: (f) => f.opening !== null && !f.weOpened && f.role === 'inklivare' && f.ourContractBids.length >= 1 && f.ourContractBids[0].seat === f.seat && !ourSideDoubled(f),
    välj: ({ hand, facts, vulnerable }) => {
      const k =
        penaltyDoubleFirst(hand, facts) ??
        michaelsContinues(hand, facts) ??
        unusual2NTContinues(hand, facts) ??
        overcallerAnswersCue(hand, facts) ??
        // Felrapport #119: cue-bjudarens 3M efter mitt minimisvar är en inbjudan
        overcallerAnswersCueInvite(hand, facts) ??
        overcallerCompetesAfterCue(hand, facts) ??
        overcallerAnswersFitJump(hand, facts) ??
        // Felrapport #85/#86: efter advancerns enkla höjning (försök/invit/utgång/pass)
        overcallerAfterSimpleRaise(hand, facts) ??
        // Felrapport #93: öppnaren bjöd vidare efter höjningen → tävla 3M med sex kort
        // … och i ozon med 13+ hp även på fem kort (förslag #123, ägarbeslut 2026-11-15)
        overcallerCompetesAfterRaise(hand, facts, vulnerable) ??
        overcallerAfterTryAnswer(hand, facts) ??
        overcallerRaisesAdvance(hand, facts) ??
        // Felrapport #161: mitt återbud efter partnerns 1NT på inklivet (§7.1)
        overcallerAfterAdvancers1NT(hand, facts) ??
        overcallerAnswersAdvance(hand, facts) ??
        // Felrapport #138/#139: mitt tredje bud i sangsystemet (inbjudan, utgångsval, ny färg)
        overcallerThirdAfter1NT(hand, facts) ??
        // Felrapport #131: partnerns MSS stört → 3NT med stopp i deras färg
        overcallerAfterDisturbedMSS(hand, facts) ??
        overcallerCorrectsToOwnSuit(hand, facts) ??
        twoSuiterContinues(hand, facts) ??
        overcallerPrefersAdvancerSuit(hand, facts) ??
        advancerCompetesToFit(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Advancerns senare bud: partnern gjorde vår sidas första KONTRAKTSBUD över
  // deras öppning (inklivet) och ingen på vår sida har dubblat — dubblingens
  // flöden (dubblarens vakter, den starka X:en) är familj 2 och ligger kvar i
  // det gamla lagret, som därför även behåller "tävla till fiten" för den som
  // själv dubblade. Raden *advance* hade inget att säga. Preferens till
  // inklivsfärgen när partnern visat två färger · tävla till fiten efter
  // deras fitvisning · cue-bjudarens fortsättning efter inklivarens svar.
  // null → det gamla lagret.
  {
    id: 'advance2',
    läge: (f) =>
      f.opening !== null &&
      !f.weOpened &&
      f.ourContractBids.length >= 1 &&
      f.ourContractBids[0].seat === f.partner &&
      !ourSideDoubled(f) &&
      // Systems on efter partnerns 2NT-inkliv (även dubblat) har sin egen rad.
      overcallNTSystemsOnSeat(f) === null,
    välj: ({ hand, facts }) => {
      const k =
        penaltyDoubleFirst(hand, facts) ??
        michaelsContinues(hand, facts) ??
        unusual2NTContinues(hand, facts) ??
        advancerRebidsAfter1NTOvercall(hand, facts) ??
        advancerAnswersOvercallerTry(hand, facts) ??
        advancerPrefersOvercallSuit(hand, facts) ??
        // Förslag #123: fyra trumf mot femkortsinklivet = nio → 3M över deras bud.
        advancerCompetesWithFourthTrump(hand, facts) ??
        advancerCompetesToFit(hand, facts) ??
        cueBidderContinues(hand, facts, 'inklivare') ??
        secondCueBidderStops(facts)
      if (k) return asCall(facts.seat, k)
      // Familj 5 (a): advancern efter deras X/höjning — höj med fit / egen färg /
      // sang (samma kunskap som `offBookResponse`, avgränsad till konkurrens).
      return advancerActsInCompetition(hand, facts)
    },
  },

  // Inklivaren efter partnerns dubbling av deras bud över inklivet (felrapport
  // #90): kort i deras färg / 6+ egen färg → drar ur (rebjuder, utgång med 7+),
  // annars sitter kvar. Raden inkliv2 kräver att vår sida INTE dubblat.
  {
    id: 'inklivaren-efter-partnerns-x',
    läge: (f) => advancerDoubledTheirBidSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = overcallerAfterAdvancersDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },

  // ---- Etapp 4 familj 2 — dubblingsfamiljen (2026-09-08) ------------------
  // Dubblingssitsen efter två bjudna färger: motståndarna öppnade 1 i färg och
  // svarade 1 i ny färg, vår sida tyst, jag sitter över svararen. X lovar 4-4 i
  // de objudna (10+) eller den starka 17+-enfärgshanden. (Förr modellerade
  // manuset bara den starka dubblingen — den vanliga 4-4:an fanns bara i det
  // gamla lagret.) Passet lämnas åt det gamla lagret (null): samma stol äger
  // INKLIVET över svaret, som väntar på familj 4 — öppnarens konkurrens-
  // återbud måste finnas i tabellen innan RHO får kliva in över svaret i
  // botauktionerna (etapp 4 familj 3 prövade raden: utan öppnarraden föll
  // återbudet till det gamla lagrets catch-all — 4♠ på 13 hp, reverse på
  // 14 — se planens logg 2026-09-08). Manusets gamla stöddubblingsrond, som
  // bjöd inklivet bara när ÖPPNAREN hade exakt tre stöd (en kik), är riven.
  {
    id: 'dubbling',
    läge: (f) => takeoutOfResponseSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const s = takeoutOfResponseSeat(facts)!
      const r = takeoutOfResponse(hand, s.openSuit, s.respSuit)
      if (r.call === 'P') return null
      return { seat: facts.seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation }
    },
  },
  // Advancerns svar på partnerns upplysningsdubbling (även dubblarens svar på
  // partnerns responsiva X): tvunget när partnerns X är senaste icke-pass,
  // fritt när de bjöd över X:et. Raden svarar alltid (fritt läge utan bud =
  // pass). Läget läses av de två lägesläsarna själva.
  // Utspelsmarkeringen (§6.2, #193): vår sidas X av deras kontrollbud/
  // essfrågesvar bad om ett utspel, inte om ett bud — vi passar, också över
  // deras redubbling (dubblaren har själv längden om de sitter kvar).
  {
    id: 'utspels-x',
    läge: (f) => utspelsXPaVarSida(f),
    välj: ({ facts }) => ({ seat: facts.seat, bid: 'P' as Bid, rule: 'pass', explanation: tx({ sv: `Dubblingen av deras konstgjorda bud var en utspelsmarkering, ingen upplysningsdubbling — den ber inte om något bud → pass.`, en: `The double of their artificial bid was lead-directing, not takeout — it asks for no bid → Pass.` }) }) as ResolvedCall,
  },
  {
    id: 'x-svar',
    läge: (f) => doubleFamily(f) !== null && (takeoutDoubleToAnswer(f) !== null || takeoutDoubleOverbidToAnswer(f) !== null),
    välj: ({ hand, facts }) => {
      const k = advancerAnswersDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Dubblarens senare turer: jag dubblade först på vår sida (upplysningen).
  // Ordningen är det gamla lagrets: cuet (krav) och höjningen av svaret var
  // tvingande vakter; sedan det starka X-flödet, 3NT över partnerns 2NT,
  // straffdubblingen, och sist preferens/tävla till fiten. null → det gamla
  // lagret (t.ex. den jämna 17+-handen utan egen färg, docs/bevaka.md).
  {
    id: 'x-dubblaren',
    läge: (f) => {
      const d = doubleFamily(f)
      return d !== null && d.doubler === f.seat && takeoutDoubleToAnswer(f) === null && takeoutDoubleOverbidToAnswer(f) === null
    },
    välj: ({ hand, facts }) => {
      const k =
        doublerPlacesAfterCueRaise(hand, facts) ??
        answerCueAfterDouble(hand, facts) ??
        doublerDoublesAgain(hand, facts) ?? // deras rebud över partnerns påtvingade svar, <4 stöd: X igen (2026-10-08)
        doublerWeighsAdvance(hand, facts) ??
        ownStrongDoubleRebid(hand, facts) ??
        strongDoublerWithoutSuit(hand, facts) ??
        strongDoublerSecondRebid(hand, facts) ??
        doublerAnswersAdvancers2NT(hand, facts) ??
        penaltyDoubleFirst(hand, facts) ??
        doublerReopens(hand, facts) ??
        doubleSideCompetes(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Advancerns senare bud: partnern dubblade först på vår sida. Stödstegen på
  // det starka återbudet och domen på 3-hoppet (tvång), svaret på dubblarens
  // cue efter min responsiva X (krav), straffdubblingen, sist preferens/tävla
  // till fiten. null → det gamla lagret.
  {
    id: 'x-advancern',
    läge: (f) => {
      const d = doubleFamily(f)
      return d !== null && d.doubler === f.partner && takeoutDoubleToAnswer(f) === null && takeoutDoubleOverbidToAnswer(f) === null
    },
    välj: ({ hand, facts }) => {
      const k =
        advancerAnswersSecondDouble(hand, facts) ?? // upprepad X = aldrig pass (ägarbeslut 2026-10-08)
        advancerAnswersCueRaise(hand, facts) ??
        answerCueAfterDouble(hand, facts) ??
        advanceStrongDoubleRebid(hand, facts) ??
        answerStrongDoubleGameForce(hand, facts) ??
        responsiveDoublerWeighsAnswer(hand, facts) ??
        penaltyDoubleFirst(hand, facts) ??
        doubleSideCompetes(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // ---- Etapp 4 familj 3 — när de stör vår öppning (2026-09-08) -------------
  // Svararens första tur när LHO stört partnerns 1-läges färgöppning: negativ
  // dubbling, fritt bud, cue, konkurrenshöjning, NT med stopp, K3-tabellen
  // mot 1NT/tvåfärgsinkliv, Jordan 2NT/XX/höjning mot deras X — eller pass.
  // Raden svarar alltid (samma beslut som manuset förr tog i sin
  // konkurrensrond; vid bordet föll svararen förr till det gamla lagrets
  // catch-all när LHO:s inkliv inte var det manuset gissat).
  {
    id: 'svar-stört',
    läge: (f) => contestedResponseSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const s = contestedResponseSeat(facts)!
      const r = contestedResponse(hand, s.openerSuit, s.theirCall)
      return { seat: facts.seat, bid: r.call, rule: r.rule, explanation: r.explanation, uncertain: r.uncertain }
    },
  },
  // Öppnarens stöddubbling: 1x–(P)–1M–(färginkliv) med exakt 3 stöd → X.
  // Annars null: öppnarens övriga konkurrensåterbud är familj 4:s.
  // Öppnaren efter redubblarens andra bud (felrapport #98): partnerns X är
  // straff (pass), 3M inbjudan (4M med 14+), 4M till spel.
  {
    id: 'öppnaren-efter-xx',
    läge: (f) => openerAfterRedoublerSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerAfterRedoubler(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stöd-x',
    läge: (f) => supportDoubleSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerSupportDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Svaret på partnerns stöddubbling — aldrig bortpassad (pass bara som
  // medvetet straffpass) — och stöddubblarens dom på svaret (15+ accepterar,
  // utgångsbud står, fritt bud passas aldrig).
  {
    id: 'stöd-x-svar',
    läge: (f) => supportDoubleToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = answerPartnersSupportDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stöd-x-öppnaren',
    läge: (f) => supportDoubleFollowUpToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = supportDoublerContinues(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Felrapport #147: partnern visar en ANDRA färg efter min stöddubbling (de
  // har bjudit vidare, så fönstret ovan är stängt) → preferens / höjning.
  {
    id: 'stöd-x-preferens',
    läge: (f) => f.opening !== null && f.opening.seat === f.seat && f.lastNonPass !== null && f.lastNonPass.seat === f.partner,
    välj: ({ hand, facts }) => {
      const k = supportDoublerPrefers(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Störd stark 2♣, svararens FÖRSTA tur över inklivet (felrapport #151 resten,
  // ägarbeslut 2026-12-16, §7.9): egen färg / sang / X = straff / pass — och
  // öppnaren låter straffdubblingen stå. Förr "pass (ingen regel)" × 2.
  {
    id: 'stört-2♣-svararen',
    läge: (f) => strong2cResponderFirstSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = strong2cResponderFirst(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stört-2♣-straff-x-står',
    läge: (f) => strong2cResponderPenaltyXSeat(f) !== null,
    välj: ({ facts }) => {
      const k = strong2cOpenerLeavesPenaltyX(facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Störd stark 2♣, svararens FRIA färgbud över inklivet (felrapport #151):
  // öppnaren bjuder vidare som efter ett positivt svar — aldrig pass.
  {
    id: 'stört-2♣-fritt-bud',
    läge: (f) => strong2cFreeBidToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = strong2cOpenerAfterFreeBid(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Störd stark 2♣ (felrapport #127, ägarbeslut 2026-11-15, §7.9): öppnaren
  // passar aldrig ut inklivet — lång färg, sang med stopp, annars X — och
  // svararen bjuder alltid på den dubblingen. Förr "pass (ingen regel)".
  {
    id: 'stört-2♣-öppnaren',
    läge: (f) => strong2cOpenerContestedSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = strong2cOpenerActs(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'stört-2♣-x-svar',
    läge: (f) => strong2cDoubleToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = answerStrong2cDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Störd inverterad lågfärgshöjning (felrapport #129, ägarstruktur
  // 2026-11-22, §4.2): 1m–2m–(inkliv på 2-läget). Öppnaren: pass (krav) / X /
  // sang med stopp / ny färg / 3m / 3 i deras färg / kontrollhopp. Svararen
  // passar aldrig öppnarens pass eller X. Förr "pass (ingen regel)" × 2.
  {
    id: 'störd-inverterad-öppnaren',
    läge: (f) => stördInverteradÖppnaren(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradÖppnarenBjuder(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'störd-inverterad-svararen',
    läge: (f) => stördInverteradSvararen(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradSvararenBjuder(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Efter öppnarens kontrollhopp: svararen visar billigaste kontrollen (annars
  // 5m), öppnaren frågar 4NT när allt är kontrollerat. Förr höjdes hoppet
  // "med stöd" (4♦ → 5♦ mot partnerns renons).
  {
    id: 'störd-inverterad-kontrollsvar',
    läge: (f) => stördInverteradKontrollhoppAttSvara(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradSvarPåKontrollhopp(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'störd-inverterad-essfråga',
    läge: (f) => stördInverteradEfterKontrollsvar(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradFrågarEss(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'störd-inverterad-svar-på-ny-färg',
    läge: (f) => stördInverteradEfterNyFärg(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradSvarPåNyFärg(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'störd-inverterad-utgångskravet-står',
    läge: (f) => stördInverteradUtgångskravStår(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradBjuderUtgång(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'störd-inverterad-öppnaren-igen',
    läge: (f) => stördInverteradÖppnarenIgen(f) !== null,
    välj: ({ hand, facts }) => {
      const k = stördInverteradÖppnarenAvslutar(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Öppnarens svar på partnerns negativa dubbling (rondkrav — aldrig pass)
  // och negativ-dubblarens andra tur (höjning med fit, svag preferens,
  // invit-fortsättning, 2NT; 13+ och tysta händer → det gamla lagret).
  {
    id: 'negativ-x-öppnaren',
    läge: (f) => negativeDoubleToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = answerPartnersNegativeDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Öppnaren efter negativ-dubblarens högfärgssvar på öppnarens X (felrapport #185).
  {
    id: 'negativ-x-öppnaren-efter-högfärgssvaret',
    läge: (f) => openerAfterMajorAnswerSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerAfterMajorAnswer(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Öppnarens svar på den negativa dubblingen när FJÄRDE hand bjudit vidare
  // (felrapport #88, ägarens struktur 2026-09-28): 4-korts högfärg / 5+ egen
  // färg / X "visa din hand" — aldrig tiga.
  {
    id: 'negativ-x-öppnaren-efter-deras-bud',
    läge: (f) => negativeDoubleOverbidToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = answerNegativeDoubleOverTheirBid(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Öppnaren efter negativ-dubblarens preferens till öppningsfärgen (experterna,
  // 2026-10-08): preferensen visade den ANDRA högfärgen — bjud den med fyra, annars pass.
  {
    id: 'negativ-x-öppnaren-efter-preferens',
    läge: (f) => openerPreferenceSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const k = openerShowsOtherMajorAfterPreference(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Negativ-dubblaren visar sin hand på öppnarens X (felrapport #88): höjning
  // med stöd, egen färg, sang med stopp, annars pass — aldrig utgångsblås.
  {
    id: 'negativ-dubblaren-visar-handen',
    läge: (f) => showHandToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = showHandAfterOpenersDouble(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Negativ-dubblarens andra tur: partnerns billiga svar (`negativeDoublerContinues`)
  // eller partnerns invit-hopp (`negativeDoublerAnswersJump`, slutförandet 2026-09-13).
  {
    id: 'negativ-dubblaren',
    läge: (f) => negativeDoublerSeat(f) !== null || negativeDoublerJumpSeat(f) !== null || negativeDoublerCueSeat(f) !== null,
    välj: ({ hand, facts, vulnerable }) => {
      const k = negativeDoublerAnswersCue(hand, facts) ?? negativeDoublerContinues(hand, facts, vulnerable) ?? negativeDoublerAnswersJump(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // Felrapport #146: de DUBBLADE partnerns svar på min negativa dubbling
  // (1♦–(2♣)–X–P–2♠–(X)). Preferensen tillbaka till öppningsfärgen — "partnerns
  // färg var inte min högfärg" — gäller då ännu mer; förr pass utan regel i
  // 2♠ dubblat på två trumf. Bara den preferensen, inget annat ur raden ovan.
  {
    id: 'negativ-dubblaren-dubblad',
    läge: (f) => f.lastNonPass !== null && f.lastNonPass.bid === 'X' && side(f.lastNonPass.seat) !== side(f.seat),
    välj: ({ hand, facts, vulnerable }) => {
      const x = facts.lastNonPass!
      const i = facts.history.indexOf(x)
      if (i < 1 || facts.history[i - 1].seat !== facts.partner || !parseContractBid(facts.history[i - 1].bid)) return null
      const utan = facts.history.map((c) => (c === x ? ({ ...c, bid: 'P' } as ResolvedCall) : c))
      const fU = auctionFacts(utan, facts.seat)
      if (!negativeDoublerSeat(fU)) return null
      const k = negativeDoublerContinues(hand, fU, vulnerable)
      return k && k.rule === 'negativ-dubblarens preferens (visar andra högfärgen)' ? asCall(facts.seat, k) : null
    },
  },
  // Jordan 2NT över deras X av vår 1M-öppning: öppnaren svarar alltid (3M
  // minimum, 4M med 15+ stödpoäng); Jordan-bjudaren höjer 3M-avslutet med 13+.
  {
    id: 'jordan-öppnaren',
    läge: (f) => jordanToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = answerJordan(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  {
    id: 'jordan-svararen',
    läge: (f) => jordanSignoffToAnswer(f) !== null,
    välj: ({ hand, facts }) => {
      const k = jordanBidderAfterSignoff(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // ---- Etapp 4 familj 4 — öppnarens och svararens fortsättning (2026-09-08)
  // Sandwich-sitsen: samma läge som raden *dubbling* (den sa nej) → det sunda
  // enkla inklivet i en objuden färg, annars ett uttryckligt pass. Raden svarar
  // alltid, så RHO:s inkliv över vårt svar bjuds i botauktionerna ur RHO:s
  // egen hand (manusets kik-rond som familj 3 rev ersätts av ett riktigt beslut).
  {
    id: 'inkliv-över-svaret',
    läge: (f) => takeoutOfResponseSeat(f) !== null,
    välj: ({ hand, facts }) => {
      const s = takeoutOfResponseSeat(facts)!
      const r = overcallOfResponse(hand, s.openSuit, s.respSuit)
      return { seat: facts.seat, bid: r.call as Bid, rule: r.rule, explanation: r.explanation }
    },
  },
  // Felrapport #168 (2026-12-18): 1M–2NT (Jacoby, utgångskrav med stöd) och
  // motståndarna kliver in. Utgångskravet STÅR — ingen i paret stannar under
  // 4M. Förr passade öppnaren inklivet ("ingen regel"), svararen bjöd ett
  // "tävlande" 3♥ och öppnaren passade igen: 3♥ med 26 hp och nio trumf.
  // Grundskyddet: den som är i tur under 4M bjuder utgången. (Vad pass, X och
  // ny färg ska visa med EXTRA styrka är en öppen ägarfråga, docs/senare.md.)
  {
    id: 'stört-jacoby',
    läge: (f) => jacobyStörd(f) !== null,
    välj: ({ facts }) => {
      const game = jacobyStörd(facts)!
      return { seat: facts.seat, bid: game, rule: 'utgång', explanation: tx({ sv: `Jacoby 2NT är utgångskrav med trumfstöd – motståndarnas inkliv ändrar inte det → ${prettyBid(game)} (utgången bjuds, vi stannar aldrig lägre).`, en: `Jacoby 2NT is game forcing with trump support – the opponents' overcall does not change that → ${prettyBid(game)} (game is bid, we never stop lower).` }) }
    },
  },
  // Öppnarens senare turer när de stört. Ordningen är det gamla lagrets
  // (svaret på cue-höjningen låg efter straffdubblingen men kan aldrig
  // krocka med den: partnerns cue är senaste kontraktsbud). null → det gamla
  // lagret (straffdubblingen, catch-allen, kravvakten) som förut.
  {
    id: 'öppnaren-stört',
    läge: (f) => openerContestedSeat(f),
    välj: ({ hand, facts, vulnerable }) => {
      const k =
        // Hål D steg 2 (2026-09-30): cue-höjningen av vår HÖGFÄRG — svaret,
        // kontrollbudsronden, essfrågans svar (`cue-raise-continuations.ts`);
        // lågfärgens svar står kvar i `openerAnswersCueRaise`.
        openerInCueRaise(hand, facts) ??
        openerAnswersCueRaise(hand, facts) ??
        openerCompetesAfterRaise(hand, facts) ??
        openerStrongNTAfterMinorRaise(hand, facts) ??
        openerRaisesFreeBid(hand, facts) ??
        openerRebidsAfterFreeBid(hand, facts) ??
        openerAnswersFreeBidInvite(hand, facts) ??
        openerRondTwoInCompetition(hand, facts, vulnerable) ??
        openerAnswersNegativeInvit(hand, facts) ??
        openerReopensAfterPartnerPass(hand, facts) ??
        openerReopensBalancing(hand, facts) ??
        answerPartnersCue(hand, facts) ??
        // Felrapport #84: partnerns konkurrenshöjning (pass under utgång) och
        // 6+-rebudet efter deras X + partnerns pass — FÖRE familj 5:s catch-all.
        openerAfterCompetitiveRaise(hand, facts) ??
        openerRebidsAfterTheirDouble(hand, facts)
      if (k) return asCall(facts.seat, k)
      // Familj 5 (b): öppnaren efter deras X + höjning — höj med fit / egen färg /
      // sang (samma kunskap som `offBookResponse`; kravvakten körs efter för null).
      return openerActsInCompetition(hand, facts)
    },
  },
  // Svararens senare turer när de stört (familj 3:s *svar-stört* tar första
  // turen, *negativ-dubblaren*/*stöd-x-svar*/*jordan-svararen* sina lägen).
  {
    id: 'svararen-stört',
    läge: (f) => responderContestedSeat(f),
    välj: ({ hand, facts, vulnerable }) => {
      const k =
        // Felrapport #98: redubblarens andra bud (partnerns pass efter XX är inget minimum).
        redoublerContinues(hand, facts) ??
        // Felrapport #153: öppnarens 3M-inbjudan efter min preferens på återöppningsdubblingen.
        responderAnswersReopeningInvite(hand, facts) ??
        responderAnswersMaximal(hand, facts) ??
        responderAnswersReopeningDouble(hand, facts) ??
        responderAnswersNTInvite(hand, facts) ??
        responderAfterFreeBidRaise(hand, facts) ??
        // Hål D steg 2: höjaren efter öppnarens 3NT/kontrollbud/4M (efter det
        // billiga 3M lämnar den ordet till `cueRaiserContinues` som förut).
        raiserInCueRaise(hand, facts) ??
        cueRaiserContinues(hand, facts) ??
        answerPartnersCue(hand, facts) ??
        negativeDoublerCue(hand, facts) ??
        responderEscapesOverStrong2NT(hand, facts) ??
        responderAfterFreeBid(hand, facts)
      if (k) return asCall(facts.seat, k)
      // Familj 5 (c + balansering): svararens balanserings-/återöppningssvar och
      // K1-resten (passad negativ-dubblare mot öppnarens andra X) — samma kunskap
      // som `offBookResponse`; kravvakten körs efter för null-fallen.
      return responderActsInCompetition(hand, facts, vulnerable)
    },
  },

  // ---- Etapp 4 familj 6 — försvar mot 1NT (2026-09-09) ---------------------
  // Deras 1NT-öppning, vår sidas första försvarsaktion (direkt sits eller
  // balansering): naturligt inkliv / DONT (§7.5), ur egen hand. Förr modellerade
  // manuset denna rond; fortsättningarna (advancerns relä, X-arens rättelse,
  // Lebensohl, värde-X, flykt) flyttar in i samma familj.
  {
    id: 'försvar-1nt',
    läge: (f) => defendTheirNTSeat(f) !== null,
    välj: ({ hand, facts }) => defendTheirNT(hand, facts.seat, defendTheirNTSeat(facts)!.balancing),
  },
  // Deras Gambling 3NT-öppning (§3.1, 2026-09-14), vår sidas första försvar
  // (direkt sits eller balansering): v1 = naturlig 4M med bra 6+ färg och
  // öppningsstyrka, annars pass. Straff-X/Klinger-takeout är SENARE.
  {
    id: 'försvar-gambling-3nt',
    läge: (f) => defendTheirGambling3NTSeat(f) !== null,
    välj: ({ hand, facts }) => defendTheirGambling3NT(hand, facts),
  },
  // Fortsättningen på vårt 1NT-försvar: advancern svarar på partnerns DONT, och
  // vår egen DONT-X/tvåfärg rättas efter partnerns relä.
  {
    id: 'dont-advance',
    läge: (f) => ntDefenseFollowUpSeat(f),
    välj: ({ hand, facts }) =>
      advancePartnerDONT(hand, facts) ?? correctOwnDONTX(hand, facts) ?? correctOwnDONTTwoSuiter(hand, facts) ?? dontDoublerShowsSuit(hand, facts),
  },
  // Störning över VÅRT 1NT: Lebensohl (deras naturliga inkliv), värde-X-flödet
  // (deras DONT + partnerns straff-X), och flykt-straffet efter vår XX. null →
  // det gamla lagret (answerTransferGameChoice m.fl. som inte flyttat).
  {
    id: 'vårt-1nt-stört',
    läge: (f) => ourNTContestedSeat(f),
    välj: ({ hand, facts }) => respondToOurNTInterference(hand, facts),
  },

  // ---- Etapp 4 familj 7 — försvar mot svaga tvåor och spärrar (2026-09-09) --
  // Deras svaga tvåa (2♦/2♥/2♠) eller spärr (3-läget+), vår sidas FÖRSTA försvar:
  // direkt sits, balansering (utpassningssitsen), eller efter deras spärrhöjning
  // (2♠–P–3♠). Naturligt inkliv / takeout-X / 2NT / cue / 3NT (§7.6), ur egen
  // hand. Förr modellerade manuset §7.6-ronderna (direkt + balansering) och en
  // väckningsdetektor (`defendRaisedPreempt`) bar spärrhöjningen — nu ett beslut
  // som alla andra. 2♣ = stark och försvaras inte här (faller vidare).
  {
    id: 'försvar-svag2',
    läge: (f) => defendPreemptSeat(f),
    välj: ({ hand, facts, vulnerable }) => defendTheirPreempt(hand, facts, vulnerable),
  },
  // Fortsättningen i preempt-konkurrensen: advancern svarar partnerns tvåfärgs-
  // cue över deras svaga tvåa (krav, aldrig pass), och svararen svarar på störning
  // av VÅR svaga tvåa/spärr (XX värden / fortsatt spärr). null → det gamla lagret.
  {
    id: 'svag2-fortsättning',
    läge: (f) => preemptFollowUpSeat(f),
    välj: ({ hand, facts }) => respondInPreemptCompetition(hand, facts),
  },
  // Systems on efter VÅRT naturliga 2NT-inkliv över deras svaga tvåa/spärr
  // (live-prov 2026-09-11): advancerns transfers/3NT, inklivarens fullföljning
  // (super-accept), advancerns rebud. Förr föll advancerns 3♦ till "naturlig ny
  // färg" och partnern passade. null → gamla lagret.
  {
    id: 'svag2-2nt-systemson',
    läge: (f) => overcallNTSystemsOnSeat(f) !== null,
    välj: ({ hand, facts }) => respondToOvercallNTSystemsOn(hand, facts),
  },

  // ---- Etapp 5 familj 2 — fyra små "sista utväg"-svar (2026-09-10) ---------
  // Flyttade ur auction-live.ts detektorkedjan (catch-all-continuations.ts).
  // Alla har smala, inbördes uteslutande lägen → 0 ändrade bud. De ligger före
  // *slam-forts* (den generella slam-utvägen) så en specifik placering vinner.
  // partnerns 3NT efter fullföljd transfer = välj utgång (felrapport #13).
  {
    id: 'transfer-utgång',
    läge: (f) => transferGameChoiceSeat(f),
    välj: ({ hand, facts }) => answerTransferGameChoice(hand, facts),
  },
  // straffdubbling av deras höga färgkontrakt (3+ läget), vår sida 2+ bud.
  {
    id: 'straff-x',
    läge: (f) => penaltyDoubleSeat(f) !== null,
    välj: ({ hand, facts }) => maybePenaltyDouble(hand, facts),
  },
  // straffdubbling av deras 3 SANG (felrapport #203, ägarbeslut 2026-12-29, §7.11):
  // poängen räcker inte för dem (20+ hp själv, eller 25+ med partnerns öppning)
  // och jag har håll i varje färg de visat — eller fem säkra stick utanför deras
  // färg (utan håll bara med eget utspel). Förr saknades regeln: budet kom ur
  // resonemangslagret, vars spärr bara räknade toppstick från ess.
  {
    id: 'straff-x-3nt',
    läge: (f) => penaltyDoubleOf3NTSeat(f) !== null,
    välj: ({ hand, facts }) => maybePenaltyDoubleOf3NT(hand, facts),
  },
  // placera utgång efter att MIN fjärde färg (krav) besvarats (18+ → null,
  // slammaskineriet i det gamla lagret tar vid, felrapport #42).
  {
    id: 'fjärde-färg-placering',
    läge: (f) => fourthSuitPlacementSeat(f),
    välj: ({ hand, facts }) => placeGameAfterFourthSuit(hand, facts),
  },
  // sätt utgång efter att öppnaren höjt vår 2/1-färg (felrapport #27).
  {
    id: '2/1-utgång',
    läge: (f) => twoOverOneRaiseSeat(f),
    välj: ({ hand, facts }) => answerTwoOverOneRaise(hand, facts),
  },
  // ---- Live-prov etapp 6 — RKC-frågarens placering (2026-09-12) ------------
  // Slammaskineriet (raden *slam*) modellerar kaptenen som SVARAREN. När
  // ÖPPNAREN driver slammen (stark 2♣ → färg → höjning → 4NT RKC) matchar ingen
  // slamrad och läget föll till PASS, med 5♥ läst som naturlig hjärter. Den här
  // raden placerar frågaren seat-agnostiskt — inklusive trumfdam-frågan (5♥)
  // och damsvaret — och gäller bara när raden *slam* ovan tigit (öppnaren-som-
  // kapten). Läget gatar på partnerns 5/6-lägessvar + att vår sida frågat 4NT;
  // funktionen avgör om någon av de tre bitarna faktiskt gäller (annars null).
  {
    id: 'rkc-frågare',
    läge: (f) => rkcAskerSeat(f),
    välj: ({ hand, facts }) => {
      const k = rkcAskerContinuation(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // ---- Etapp 4 familj 8 — slam-svarssvepet (2026-09-10) --------------------
  // De slam-beslut som INTE hörde till den kanoniska ostörda sekvensen (raden
  // *slam*) eller konkurrens-slaminvitet (raden *konkurrens-slam*) — essfrågan
  // 4NT (1430 RKC) och kungfrågan 5NT besvaras oavsett hur trumfen sattes,
  // stoppbudet rättas (felrapport #9/#10/#60), partnerns naturliga 3NT höjs till
  // 6NT (#42), och 3NT-stoppen trevar/accepterar (etapp 7 hål 2). De fyrade förr
  // som detektorer när linjen tog slut — SISTA utvägen, efter manus OCH
  // positionsraderna. Raden ligger därför SIST i tabellen (samma företräde): en
  // positionsrad som äger budet (t.ex. öppnarens naturliga rebud på ett direkt
  // 4NT över 2♣) behåller det, och slam-svaret gäller bara där inget annat tog
  // budet. Läget gatar på partnerns slamrelevanta bud; valet avgör om en vakt
  // faktiskt gäller (annars null → det gamla lagret).
  {
    id: 'slam-forts',
    läge: (f) => slamAnswerSeat(f),
    välj: ({ hand, facts }) => {
      const k = slamAnswerContinuation(hand, facts)
      return k ? asCall(facts.seat, k) : null
    },
  },
  // ---- Etapp 5 familj 3 — slutkärnan: de två sista catch-allerna (2026-09-11)
  // De ligger SIST: varje positionsrad ovan äger sina bud, så de här fångar bara
  // det som annars föll till det gamla lagrets `offBookResponse`/`honorForce`.
  // Gaten är ett FAKTUM, inte manusets djup-proxy `built.open`: `!partnerSignedOff`
  // (partnern har inte avslutat) hindrar dem från att återöppna en AVGJORD auktion
  // (t.ex. `1NT–2♥–2♠–2NT–3♠` — partnern avböjde). Kunskapen är oförändrad
  // (`partnerSuitResponse` i fit-raise/balancing, `forcedMinimumBid` i catch-all).
  // Passad hands nya färg i andra ronden (felrapport #190, ägarbeslut 2026-12-23,
  // §5.2): naturlig och ej krav — öppnaren passar med två eller fler kort i
  // färgen. Förr lästes 3♣ som rondkrav och öppnaren rebjöd sin egen färg.
  {
    id: 'passad-hand-ny-färg',
    läge: (f) => {
      const p = f.lastContract
      return !!p && p.seat === f.partner && f.meaning(f.history.indexOf(p)).rule === NY_FARG_PASSAD
    },
    välj: ({ hand, facts }) => {
      const s = SUIT_OF_LETTER[parseContractBid(facts.lastContract!.bid)!.strain]
      if (!s || lengths(hand)[s] < 2) return null
      return { seat: facts.seat, bid: 'P' as Bid, rule: 'pass', explanation: tx({ sv: 'Partnern är passad hand: den nya färgen är naturlig och ej krav → pass.', en: "Partner is a passed hand: the new suit is natural and non-forcing → Pass." }) }
    },
  },
  {
    id: 'partner-färg',
    // Felrapport #131: partnerns konstgjorda systemsvar på mitt 1NT-inkliv är
    // ingen färg (2♠ = lågfärgerna, 2♥ = spader) — den höjs aldrig "med fit".
    läge: (f) => f.partnerLastSuit !== null && !f.partnerSignedOff && !artificialAnswerToMy1NTOvercall(f),
    välj: ({ hand, facts, vulnerable }) => partnerSuitResponse(hand, facts, vulnerable),
  },
  {
    id: 'krav-minimibud',
    läge: (f) => f.force !== null && !f.partnerSignedOff,
    välj: ({ hand, facts }) => forcedMinimumBid(hand, facts),
  },
  // ---- Sista vakten: partnerns KRAVBUD besvaras alltid (2026-09-25) ---------
  // Ägarens krav (felrapport #82 forts.: 2♦–P–2NT–P–3♣–(3♠)–4♠ passades ut):
  // "detta måste funka i alla lager". Läser betydelselagrets kravnivå på
  // partnerns senaste bud — krav 1 rond eller utgångskrav, obesvarat av
  // motståndarna — och tvingar fram ett naturligt minimibud när ingen
  // positionsrad ovan och inget kravfaktum (`force`) tog budet. Samma kunskap
  // som *krav-minimibud* (rebjud egen färg → stöd → ny färg → sang).
  {
    id: 'krav-svar (vakt)',
    läge: (f) => f.force === null && !f.partnerSignedOff && partnerForcingBidUnanswered(f),
    välj: ({ hand, facts }) => forcedMinimumBid(hand, facts),
  },
]

/**
 * Vår 1M–2NT (Jacoby) som motståndarna stört med ett BUD efter 2NT, och ingen
 * av oss har ännu bjudit utgång i högfärgen: returnerar 4M när det är lagligt
 * (deras bud ligger under 4M), annars null. Läses bara ur auktionen.
 */
function jacobyStörd(f: AuctionFacts): Bid | null {
  const open = f.opening
  if (!open || !f.weOpened || open.level !== 1 || (open.strain !== 'H' && open.strain !== 'S')) return null
  const ours = f.ourContractBids
  if (ours.length < 2 || ours[1].bid !== '2NT' || ours[1].seat !== PARTNER[open.seat]) return null
  const i2 = f.history.indexOf(ours[1])
  if (f.history.slice(open.index + 1, i2).some((c) => c.bid !== 'P')) return null // ostört fram till 2NT
  if (meaningOf(f.history, i2).rule !== 'Jacoby 2NT') return null
  if (!f.theirContractBids.some((c) => f.history.indexOf(c) > i2)) return null
  const game = `4${open.strain}` as Bid
  // Bara medan paret inte bjudit något annat än högfärgen under utgång (3M):
  // nya färger, sang och dubblingar från oss lämnas åt övriga rader.
  if (ours.slice(2).some((c) => c.bid !== `3${open.strain}`)) return null
  if (f.history.slice(i2 + 1).some((c) => (c.seat === f.seat || c.seat === PARTNER[f.seat]) && (c.bid === 'X' || c.bid === 'XX'))) return null
  return legalCalls(f.history, f.seat).includes(game) ? game : null
}

/**
 * Är partnerns senaste bud (kontraktsbud/X/XX) ett KRAV enligt betydelselagret,
 * och har ingen motståndare bjudit efter det? Då får stolen inte passa.
 */
function partnerForcingBidUnanswered(f: AuctionFacts): boolean {
  const { history, seat } = f
  let i = -1
  for (let k = history.length - 1; k >= 0; k--) {
    const c = history[k]
    if (c.seat === PARTNER[seat] && c.bid !== 'P') { i = k; break }
    if (c.seat === PARTNER[seat] && c.bid === 'P') return false // partnerns senaste call var pass
  }
  if (i < 0) return false
  for (let k = i + 1; k < history.length; k++) {
    const c = history[k]
    if (side(c.seat) !== side(seat) && c.bid !== 'P') {
      // Deras DUBBLING av partnerns CUE i deras egen färg släpper inte kravet
      // (ägarbeslut #107, Tyck till #130: Ö/V passade ut 4♦ dubblat i
      // motståndarnas färg). Allt annat de bjuder → andra rader.
      const cue = parseContractBid(history[i].bid)
      const dubbladCue = (c.bid === 'X' || c.bid === 'XX') && !!cue && cue.strain !== 'NT' && opponentsBidStrain(history.slice(0, i), seat, cue.strain)
      if (!dubbladCue) return false
    }
  }
  const fz = f.meaning(i).forcing
  return (fz === 'krav-1-rond' || fz === 'utgangskrav') && forcingCallStillOpen(history, i, seat)
}

/**
 * Tabellens beslut för stolen i `facts.seat`, eller null när ingen rad täcker
 * läget än (då gäller det gamla lagret). Läser aldrig någon annan hand.
 */
export function decideFromTable(hand: Hand, facts: AuctionFacts, vulnerable: boolean): Decision | null {
  // "Som om dubblingen inte fanns" (ägarstruktur 2026-11-16): efter 1x–(X)–1y
  // och inga bud från dem läses X:et som ett pass, så hela den ostörda linjen
  // (återbud, svararens andra bud …) gäller. Tiger den faller vi till tabellen.
  const x = xOfOpeningWithNaturalResponse(facts)
  if (x && facts.theirContractBids.length === 0) {
    const utan = facts.history.map((c) => (c === x ? ({ ...c, bid: 'P' } as ResolvedCall) : c))
    const d = decideFromRows(hand, auctionFacts(utan, facts.seat), vulnerable)
    if (d) return d
  }
  // Deras utspelsmarkering av vårt kontrollbud/essfrågesvar (§6.2, #193) tar
  // ingen budyta: vi bjuder vidare som om dubblingen inte fanns — aldrig XX för
  // att spela där, aldrig pass som lämnar partnern i det dubblade kontrollbudet.
  const utanUtspelsX = utspelsXSomPass(facts)
  if (utanUtspelsX) {
    if (utanUtspelsX.slice(-3).every((c) => c.bid === 'P')) {
      // Partnern redubblade ändå (människan): tillbaka till trumfen, billigast.
      const trumf = facts.agreedTrump ?? facts.jacobyTrump
      const bud = trumf && legalCalls(facts.history, facts.seat).find((b) => b.endsWith(letterOfSuit(trumf)) && b.length === 2)
      if (bud) return { call: { seat: facts.seat, bid: bud, rule: 'tillbaka till trumfen', explanation: tx({ sv: `Kontrollbudet blev dubblat och redubblat — ingen vill spela där: tillbaka till trumfen.`, en: `The control bid was doubled and redoubled — nobody wants to play there: back to the trump suit.` }) } as ResolvedCall, källa: 'tabell:utspels-x (redubblat)' }
    } else {
      const d = decideFromRows(hand, auctionFacts(utanUtspelsX, facts.seat), vulnerable)
      if (d) return d
    }
  }
  const splinterX = xInSplinterLine(facts)
  if (splinterX.length) {
    const utan = facts.history.map((c) => (splinterX.includes(c) ? ({ ...c, bid: 'P' } as ResolvedCall) : c))
    return decideFromRows(hand, auctionFacts(utan, facts.seat), vulnerable)
  }
  // Vår 1NT: deras X av Stayman-svaret, den fullföljda överföringen eller senare
  // bud tar ingen budyta → systemet fortsätter som ostört (§4.3).
  const utanSangX = facts.weOpened ? sangsvarXSomPass(facts.history) : null
  if (utanSangX) {
    const d = utanSangX.slice(-3).every((c) => c.bid === 'P') ? null : decideFromRows(hand, auctionFacts(utanSangX, facts.seat), vulnerable)
    if (d) return d
  }
  // 2♣–svar–(inkliv) där öppnaren kunde bjuda som ostört: inklivet läses som pass
  // och systemet fortsätter (§7.9, #137/#141). Bara för vår egen sida.
  const utan2c = facts.weOpened ? stord2cSomOstord(facts.history) : null
  if (utan2c) {
    const d = decideFromRows(hand, auctionFacts(utan2c, facts.seat), vulnerable)
    if (d) return d
  }
  return decideFromRows(hand, facts, vulnerable)
}

/**
 * Deras utspelsmarkering(ar) av VÅRT kontrollbud/essfrågesvar lästa som pass
 * (och vår egen redubbling av dem likaså) — när de inte bjudit något kontrakt
 * efteråt. Annars null.
 */
function utspelsXSomPass(f: AuctionFacts): ResolvedCall[] | null {
  const h = f.history
  const xs = h.map((_, i) => i).filter((i) => h[i].bid === 'X' && side(h[i].seat) !== side(f.seat) && arUtspelsX(h, i))
  if (!xs.length) return null
  if (h.slice(xs[0] + 1).some((c) => side(c.seat) !== side(f.seat) && c.bid !== 'P' && !xs.includes(h.indexOf(c)))) return null
  return h.map((c, i) => (xs.includes(i) || (i > xs[0] && c.bid === 'XX') ? ({ ...c, bid: 'P' } as ResolvedCall) : c))
}

/** Partnerns (eller min egen) dubbling på vår sida var en utspelsmarkering och vi har inte bjudit något kontrakt. */
function utspelsXPaVarSida(f: AuctionFacts): boolean {
  if (f.history.some((c) => side(c.seat) === side(f.seat) && parseContractBid(c.bid))) return false
  return f.history.some((c, i) => c.bid === 'X' && side(c.seat) === side(f.seat) && arUtspelsX(f.history, i))
}

function decideFromRows(hand: Hand, facts: AuctionFacts, vulnerable: boolean): Decision | null {
  for (const row of TABELL) {
    if (!row.läge(facts)) continue
    const call = row.välj({ hand, facts, vulnerable })
    if (!call) continue
    const vaktad = rkcTrumfvakt(call, facts)
    if (vaktad) return { call: vaktad, källa: vaktad === call ? `tabell:${row.id}` : `tabell:${row.id} (trumfvakt)` }
  }
  return null
}

/** Färgen förklaringen av essfrågan på plats `askIdx` anger som trumf (betydelselagret), som Suit. */
function forklaradRkcTrumf(history: ResolvedCall[], askIdx: number): Suit | null {
  const st = rkcTrumfIForklaringen(history, askIdx)
  return st ? (SUIT_OF_LETTER[st as 'C' | 'D' | 'H' | 'S'] ?? null) : null
}

/**
 * Trumfen PARTNERN läser i mitt 4NT: slamradens lästa situation när den svarar
 * (kanonisk slamsekvens), annars `slamAskTrump` (raden slam-forts) — samma
 * ordning som tabellen frågar i. null = partnern läser ingen essfråga.
 */
function partnernsRkcTrumf(facts: AuctionFacts, call: ResolvedCall): Suit | null {
  const fP = auctionFacts([...facts.history, call], PARTNER[facts.seat])
  const sit = slamSituation(fP)
  // Slamraden svarar i den färg förklaringen av 4NT anger (#196), annars i
  // uppsättningens trumf — samma ordning som raden själv.
  if (sit?.kind === 'slam' && sit.setup) return forklaradRkcTrumf(fP.history, fP.history.length - 1) ?? sit.setup.trump
  return slamAskTrump(fP)
}

/**
 * TRUMFVAKTEN (ägarbeslut 2026-10-02, §6.1: "4NT gäller alltid den senast ÄKTA
 * bjudna färgen" — för frågaren OCH svararen). Kaptenens essfråga säger vilken
 * trumf den menar (markören `rkcAvsikt` — förr "… ♠ som trumf" i den svenska
 * förklaringen, som byter språk). Läser partnern en ANNAN
 * färg bjuds frågan inte: kaptenen bjuder sin trumf naturligt först (då är den
 * senast äkta bjudna färg rundan efter), eller — om inget sådant bud ryms under
 * 4NT — avstår, och raderna efter får ordet. Förr frågade kaptenen efter
 * hoppskift i EGEN färg medan partnern svarade i hoppskiftets (felrapport #94;
 * frö 20437408: 7♠ med ♠KQ ute). Returnerar budet oförändrat när allt stämmer.
 */
function rkcTrumfvakt(call: ResolvedCall, facts: AuctionFacts): ResolvedCall | null {
  if (call.bid !== '4NT' || call.rule !== '1430 RKC') return call
  const avsikt = rkcAvsikt(call)
  if (!avsikt) return call
  const min = avsikt.fråga
  const partnerns = partnernsRkcTrumf(facts, call)
  if (partnerns === min) return call
  // Partnern läser en annan FÄRG: frågan står kvar, men räknas i partnerns färg
  // (slamraden sätter `countIn` när svaret kommer) och kontraktet placeras i min.
  const egen = avsikt.placera
  if (partnerns) {
    return markeraRkcAvsikt(
      {
        ...call,
        explanation: tx({
          sv: `Slamzon → 4NT (frågar nyckelkort, ${SYM[partnerns]} som trumf — den senast äkta bjudna färgen; kontraktet placeras i ${SYM[egen]}).`,
          en: `Slam zone → 4NT (asks for keycards with ${SYM[partnerns]} as trumps — the last genuinely bid suit; the contract is placed in ${SYM[egen]}).`,
        }),
      },
      { fråga: partnerns, placera: egen },
    )
  }
  // Partnern läser INGEN essfråga (sidans senaste bud var sang → kvantitativt).
  const legal = legalCalls(facts.history, facts.seat)
  const bud = [1, 2, 3, 4].map((n) => `${n}${LETTER[egen]}` as ResolvedCall['bid']).find((b) => legal.includes(b))
  if (!bud) return null
  const spel = isGameOrHigher(bud)
  return {
    seat: facts.seat,
    bid: bud,
    rule: spel ? 'utgång' : 'sätter trumfen före essfrågan',
    explanation: tx({
      sv: `Slamzon, men ett 4NT nu vore kvantitativt (sidans senaste bud var sang). Bjuder ${SYM[egen]} naturligt först${spel ? ' (utgång)' : '; essfrågan kommer rundan efter'}.`,
      en: `Slam zone, but 4NT now would be quantitative (our side's last bid was notrump). Bids ${SYM[egen]} naturally first${spel ? ' (game)' : '; the keycard ask comes next round'}.`,
    }),
  }
}
