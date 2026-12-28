// BETYDELSELAGRET (motorbytet etapp 1, docs/motorbyte-plan.md §2 steg 1).
//
// Varje bud i en auktion får sin SYSTEMBETYDELSE ur auktionen ENSAM: regelnamn,
// kravnivå, om budet är konstgjort, och förklaringstexten. Lagret läser bara —
// det väljer inga bud. Samma funktion tjänar bot och människa:
//
//   (1) Bär budet en regel från motorn (`call.rule`) används den — regeln är då
//       en CACHE av vad lagret skulle ha härlett (källa 'regel', säker).
//   (2) Saknas regel (människans bud, eller ett botbud med regeln bortskalad)
//       härleds betydelsen ur buden runt bordet (källa 'härledd').
//
// Kärnlöftet (ärvt från tolkningslagret): ALLTID en förklaring, aldrig tomt.
//
// Målet är att (2) alltid stämmer med (1). Det vaktas av BETYDELSESVEPET
// (`auction-meaning.probe.test.ts`): för varje botbud jämförs den härledda
// kravnivån och alert-flaggan med regelregistrets (`rules.ts`). En avvikelse är
// ett hål i det här lagret — lagas här, inte i motorn. `interpretCall` i
// `auction-interpret.ts` är en tunn läsare av `meaningOf` (texterna vaktas av
// förklaringssvepet och `auction-interpret.test.ts`).

import type { Bid, Forcing, Seat } from '../../types/bridge'
import { stordGerber } from './gerber-stord'
import type { ResolvedCall } from '../bidding'
import { forcingOf, isAlertRule, ruleInfo } from './rules'
import { PUPPET } from './responses-2nt'
import { LÅGFÄRGSKRAV, LÅGFÄRGSKRAV_SVAR } from './responses-nt'
import { senCueLage } from './sen-cue-continuations'
import { kravpassLäge } from './kravpass'
import { efterStraffpassLäge } from './efter-straffpass'
import { inklivEfter2cSvar, konstgjordaSangsvar, sangEfterNegativX, sangsvarXSomPass, stord2cSomOstord } from './stort-som-ostort'
import { cueRaiseSequenceIn, cueRaiseSteg } from './cue-raise-sequence'
import { tx, type Flersprak } from '../../i18n/tx'
import { aktivtSprak } from '../../i18n/sprak'
import { regelRubrik } from './regelnamn'
import { stört2NTLäge } from './stort-2nt'
import { transferPreferensLäge } from './transfer-preferens'
import { dubbladÖverföringLäge, DUBBLAD_ÖVERFÖRING_MIN } from './dubblad-overforing'

/** Hur säker tolkningen är. Visas för användaren så hen vet hur mycket att lita på. */
export type Confidence = 'säker' | 'trolig' | 'gissning'

export interface CallInterpretation {
  /** Förklaringstext – ALLTID ifylld. */
  text: string
  confidence: Confidence
  /** Kravnivå om den går att härleda (annars utelämnad). */
  forcing?: Forcing
  /** Regelnamn ur registret (`rules.ts`) när härledningen kan namnge regeln. */
  rule?: string
}

/**
 * Texten på BÅDA språken, per tolkning som det här lagret byggt (språkplanen
 * etapp 4). `text` är det aktiva språkets mening; logik som förr läste ord i
 * texten (RKC-trumfen, "utgångskrav", resonemangslagrets konventionsfilter)
 * läser i stället den svenska KÄLLAN härifrån — den byter aldrig språk, så
 * beteendet är detsamma på alla språk. Hänger på objektet (WeakMap): inga
 * typer eller fält ändras.
 */
const KALLA = new WeakMap<CallInterpretation, Flersprak>()

/** Registrera källtexten för en tolkning. Returnerar samma objekt. */
function märk<T extends CallInterpretation>(ci: T, text: Flersprak): T {
  KALLA.set(ci, text)
  return ci
}

/** Källtexten (alla språk) för en tolkning ur det här lagret, annars undefined. */
function källtext(ci: CallInterpretation): Flersprak | undefined {
  return KALLA.get(ci)
}

/**
 * Tolkningens text på SVENSKA (källan) — för logik som matchar ord i texten.
 * Faller tillbaka på `text` för texter som inte byggts här (motorns egna
 * förklaringar på bud med regel).
 */
export function svenskTolkningstext(ci: CallInterpretation): string {
  return KALLA.get(ci)?.sv ?? ci.text
}

/** En kopia av `ci` med texten utbytt (`f` körs på varje språk) — källan följer med. */
function medText<T extends CallInterpretation>(ci: T, f: (s: string, sprak: 'sv' | 'en') => string, extra: Partial<CallInterpretation> = {}): T {
  const k = KALLA.get(ci)
  if (!k) return { ...ci, ...extra, text: f(ci.text, aktivtSprak() === 'sv' ? 'sv' : 'en') }
  const ny: Flersprak = { sv: f(k.sv, 'sv'), en: f(k.en, 'en') }
  return märk({ ...ci, ...extra, text: tx(ny) }, ny)
}

/** Ett buds systembetydelse, läst ur auktionen ensam. */
export interface Meaning extends CallInterpretation {
  /** Konstgjort (alertpliktigt) bud. */
  alert: boolean
  /** 'regel' = ur motorns regel på budet (cache) · 'härledd' = ur auktionen. */
  källa: 'regel' | 'härledd'
}

/**
 * Etiketten på människans bud när det avviker från motorns val (`useGame.onBid`).
 * Det är INGEN regel: budet betyder det auktionen säger, så betydelsen härleds
 * (felrapport #92 — förr lästes etiketten som en regel utan kravnivå, och
 * partnern passade människans kravbud).
 */
export const EGET_BUD = 'eget bud'

/**
 * Betydelsen av bud nr `index` i `history`. Läser BARA auktionen — aldrig en
 * hand — vilket kikvakten (`kikvakt.test.ts`) låser fast.
 */
export function meaningOf(history: ResolvedCall[], index: number): Meaning {
  const call = history[index]
  const prior = history.slice(0, index)

  // Människans egna bud: härled ur auktionen, men behåll bordets förklaringstext.
  if (call.rule === EGET_BUD) {
    const d = deriveMeaning({ seat: call.seat, bid: call.bid } as ResolvedCall, prior)
    const egen = call.explanation?.trim()
    const m: Meaning = { ...d, text: egen || d.text, alert: isAlertRule(d.rule), källa: 'härledd' }
    const k = källtext(d)
    return !egen && k ? märk(m, k) : m
  }

  // (1) Motorn satte en regel → använd dess förklaring + kravnivå (säker).
  if (call.rule) {
    const info = ruleInfo(call.rule)
    const text = call.explanation?.trim() || describeRule(call.rule)
    return { rule: call.rule, text, confidence: 'säker', forcing: info.forcing, alert: info.alert, källa: 'regel' }
  }

  // (2) Härledning ur auktionen.
  const d = deriveMeaning(call, prior)
  const m: Meaning = { ...d, alert: isAlertRule(d.rule), källa: 'härledd' }
  const k = källtext(d)
  return k ? märk(m, k) : m
}

/**
 * SYSTEMS ON EFTER VÅRT 1NT I KONKURRENS (ägarens spec 2026-09-18, §7.5,
 * docs/1nt-systems-on-plan.md). Vårt 1NT har störts av ETT bud i direkt sits (X
 * eller ett 2-lägesbud) och motståndarna är därefter tysta. Specialfallen tolkas
 * uttryckligen (stulet bud, Lebensohl över 2♥/2♠ — se `interpretLebensohl` —
 * sang med stopp över 2♣/2♦, straff-X i andra ronden, återöppningen). Allt annat VIRTUALISERAS:
 * deras bud → pass, stulet X → budet det stal, och den vanliga tolkaren läser
 * auktionen som ostörd — det är precis vad "systems on" betyder.
 */
/**
 * LEBENSOHL över deras 2♥/2♠ på vårt 1NT (ägarbeslut 2026-12-16, felrapport
 * #152, §7.5). `rest` = allt efter deras inkliv (bara vår sida har bjudit).
 * undefined = inte Lebensohl (Texas på 4-läget) → den vanliga systems on-läsaren;
 * null = Lebensohl-följd utan egen text → övriga lager.
 */
function interpretLebensohl(call: ResolvedCall, opener: Seat, T: string, rest: ResolvedCall[]): CallInterpretation | null | undefined {
  const responder = PARTNER[opener]
  const O = T === 'H' ? 'S' : 'H'
  const their = `2${SYMBOL[T]}`
  const cb = parseBid(call.bid)
  const första = rest[0]
  if (första ? /^4/.test(första.bid) : cb?.level === 4) return undefined
  const cue = `3${T}`

  // Svararens första bud.
  if (rest.length === 0 && call.seat === responder) {
    if (call.bid === 'X') return R('Lebensohl: upplysningsdubbling', { sv: `Upplysningsdubbling av deras ${their} — 8+ hp utan lång egen färg. Partnern bjuder fyrkorts ${NAME[O]}, sang med stopp eller sin bästa lågfärg — och får passa för straff med längd i ${NAME[T]}.`, en: `Takeout double of their ${their} — 8+ HCP without a long suit of my own. Partner bids four ${NAME_EN[O]}, notrump with a stopper or the best minor — and may pass for penalty with length in ${NAME_EN[T]}.` }, 'krav-1-rond')
    if (!cb) return null
    if (call.bid === '2S') return R('stört 1NT: slutbud', { sv: `2♠ över deras 2♥ — slutbud: 5+ spader och svag hand (0–7 hp). Partnern passar.`, en: `2♠ over their 2♥ — sign-off: 5+ spades and a weak hand (0–7 HCP). Partner passes.` }, 'avslut')
    if (call.bid === '2NT') return R('Lebensohl 2NT', { sv: `2 sang — Lebensohl: ber partnern bjuda 3♣. Sedan pass eller en lägre färg = slutbud med svag hand; en färg över deras = inbjudan; 3 sang eller överbudet = utgång MED stopp i ${NAME[T]}. Säger inget om sang.`, en: `2NT — Lebensohl: asks partner to bid 3♣. Then pass or a lower suit = sign-off with a weak hand; a suit above theirs = invitation; 3NT or the cue bid = game WITH a ${NAME_EN[T]} stopper. Says nothing about notrump.` }, 'krav-1-rond')
    if (call.bid === cue) return R('Lebensohl: Stayman utan stopp', { sv: `${cb.level}${SYMBOL[T]} — överbud = Stayman: utgångskrav med fyra ${NAME[O]}, UTAN stopp i ${NAME[T]} (direkt förnekar stopp).`, en: `${cb.level}${SYMBOL[T]} — cue bid = Stayman: game forcing with four ${NAME_EN[O]}, WITHOUT a ${NAME_EN[T]} stopper (direct denies a stopper).` }, 'utgangskrav')
    if (call.bid === '3NT') return R('Lebensohl: 3NT utan stopp', { sv: `3 sang direkt — utgångsvärden (10+) utan stopp i ${NAME[T]} och utan fyrkorts ${NAME[O]}. Partnern passar med eget stopp, annars flyr vi till en lågfärg.`, en: `3NT directly — game values (10+) without a ${NAME_EN[T]} stopper and without four ${NAME_EN[O]}. Partner passes with a stopper, otherwise we run to a minor.` })
    if (cb.level === 3 && cb.strain !== 'NT') return R('stört 1NT: utgångskrav i färg', { sv: `3${SYMBOL[cb.strain]} direkt över deras ${their} — utgångskrav med 5+ ${NAME[cb.strain]} (svaga händer går via 2 sang).`, en: `3${SYMBOL[cb.strain]} directly over their ${their} — game forcing with 5+ ${NAME_EN[cb.strain]} (weak hands go through 2NT).` }, 'utgangskrav')
    return null
  }
  if (!första || första.seat !== responder) return null

  // Öppnarens svar.
  if (rest.length === 2 && call.seat === opener && cb) {
    if (första.bid === '2NT') return call.bid === '3C' ? R('Lebensohl: relä 3♣', { sv: `3♣ — tvingat svar på partnerns Lebensohl-2NT. Säger inget om klöver eller styrka.`, en: `3♣ — forced reply to partner's Lebensohl 2NT. Says nothing about clubs or strength.` }, 'krav-1-rond') : null
    if (första.bid === 'X') {
      if (cb.strain === O) return R('stört 1NT: svar på upplysningsdubblingen', { sv: `${cb.level}${SYMBOL[O]} — svar på upplysningsdubblingen: fyra ${NAME[O]}, billigast. Säger inget om styrkan.`, en: `${cb.level}${SYMBOL[O]} — reply to the takeout double: four ${NAME_EN[O]}, cheapest. Says nothing about strength.` }, 'ej-krav')
      if (cb.strain === 'NT') return R('stört 1NT: svar på upplysningsdubblingen', { sv: `${cb.level} sang — svar på upplysningsdubblingen: stopp i ${NAME[T]} utan fyrkorts ${NAME[O]}; ${cb.level === 2 ? 'minimum' : 'maximum'}.`, en: `${cb.level}NT — reply to the takeout double: a ${NAME_EN[T]} stopper without four ${NAME_EN[O]}; ${cb.level === 2 ? 'minimum' : 'maximum'}.` }, 'ej-krav')
      if (cb.level === 3 && (cb.strain === 'C' || cb.strain === 'D')) return R('stört 1NT: svar på upplysningsdubblingen', { sv: `3${SYMBOL[cb.strain]} — svar på upplysningsdubblingen: längsta lågfärgen, utan fyrkorts ${NAME[O]} och utan stopp i ${NAME[T]}.`, en: `3${SYMBOL[cb.strain]} — reply to the takeout double: longest minor, without four ${NAME_EN[O]} and without a ${NAME_EN[T]} stopper.` }, 'ej-krav')
      return null
    }
    if (första.bid === cue) {
      if (cb.strain === O) return R('stört 1NT: svar på Stayman-överbudet', { sv: `${cb.level}${SYMBOL[O]} — fyra ${NAME[O]} på partnerns Stayman-överbud.`, en: `${cb.level}${SYMBOL[O]} — four ${NAME_EN[O]} in reply to partner's Stayman cue bid.` }, cb.level === 4 ? 'avslut' : 'utgangskrav')
      if (call.bid === '3NT') return R('stört 1NT: svar på Stayman-överbudet', { sv: `3 sang — ingen fyrkorts ${NAME[O]}, men stopp i ${NAME[T]} (partnern förnekade stopp).`, en: `3NT — no four ${NAME_EN[O]}, but a ${NAME_EN[T]} stopper (partner denied one).` }, 'avslut')
      if (cb.level === 4) return R('stört 1NT: svar på Stayman-överbudet', { sv: `4${SYMBOL[cb.strain]} — ingen fyrkorts ${NAME[O]} och inget stopp i ${NAME[T]}: längsta lågfärgen.`, en: `4${SYMBOL[cb.strain]} — no four ${NAME_EN[O]} and no ${NAME_EN[T]} stopper: longest minor.` }, 'ej-krav')
      return null
    }
    if (första.bid === '3NT') return cb.level === 4 && cb.strain !== 'NT' ? R('stört 1NT: flyr 3NT utan stopp', { sv: `4${SYMBOL[cb.strain]} — ingen av oss har stopp i ${NAME[T]} (partnerns direkta 3 sang förnekade stopp): längsta lågfärgen.`, en: `4${SYMBOL[cb.strain]} — neither of us stops ${NAME_EN[T]} (partner's direct 3NT denied a stopper): longest minor.` }, 'ej-krav') : null
    const fb = parseBid(första.bid)
    if (fb && fb.level === 3 && fb.strain !== 'NT') {
      if (cb.strain === fb.strain && cb.level === 4) return R('stört 1NT: höjer kravfärgen', { sv: `4${SYMBOL[cb.strain]} — stöd för partnerns kravfärg (5+ ${NAME[cb.strain]}).`, en: `4${SYMBOL[cb.strain]} — support for partner's forcing suit (5+ ${NAME_EN[cb.strain]}).` })
      if (call.bid === '3NT') return R('stört 1NT: 3NT på kravfärgen', { sv: `3 sang — utan stöd för partnerns ${NAME[fb.strain]}${fb.strain === 'C' || fb.strain === 'D' ? `, med stopp i ${NAME[T]}` : ''}.`, en: `3NT — without support for partner's ${NAME_EN[fb.strain]}${fb.strain === 'C' || fb.strain === 'D' ? `, with a ${NAME_EN[T]} stopper` : ''}.` }, 'avslut')
    }
    return null
  }

  // Svararens fortsättning efter reläet 2NT – 3♣.
  if (rest.length === 4 && call.seat === responder && första.bid === '2NT' && rest[2].bid === '3C' && cb) {
    if (call.bid === cue) return R('Lebensohl: Stayman med stopp', { sv: `${cb.level}${SYMBOL[T]} via 2 sang — överbud = Stayman: utgångskrav med fyra ${NAME[O]}, MED stopp i ${NAME[T]} (långsamt visar stopp).`, en: `${cb.level}${SYMBOL[T]} via 2NT — cue bid = Stayman: game forcing with four ${NAME_EN[O]}, WITH a ${NAME_EN[T]} stopper (slow shows the stopper).` }, 'utgangskrav')
    if (call.bid === '3NT') return R('Lebensohl: 3NT med stopp', { sv: `3 sang via 2 sang — utgångsvärden (10+) med stopp i ${NAME[T]}, utan fyrkorts ${NAME[O]} (långsamt visar stopp). Till spel.`, en: `3NT via 2NT — game values (10+) with a ${NAME_EN[T]} stopper, without four ${NAME_EN[O]} (slow shows the stopper). To play.` }, 'avslut')
    if (cb.level === 3 && cb.strain !== 'NT') {
      return bidRank(cb) > bidRank({ level: 3, strain: T } as ParsedBid)
        ? R('stört 1NT: inbjudan via 2NT', { sv: `3${SYMBOL[cb.strain]} via 2 sang — inbjudan: 5+ ${NAME[cb.strain]} och 8–9 hp (färgen låg över deras, så den kunde inte bjudas som slutbud på 2-läget).`, en: `3${SYMBOL[cb.strain]} via 2NT — invitation: 5+ ${NAME_EN[cb.strain]} and 8–9 HCP (the suit ranked above theirs, so it could not be a sign-off at the two level).` }, 'inbjudan')
        : R('stört 1NT: slutbud', { sv: `3${SYMBOL[cb.strain]} via 2 sang — slutbud: lång ${NAME[cb.strain]} och svag hand. Partnern passar.`, en: `3${SYMBOL[cb.strain]} via 2NT — sign-off: long ${NAME_EN[cb.strain]} and a weak hand. Partner passes.` }, 'avslut')
    }
  }
  return null
}

/**
 * INKLIV ÖVER VÅR 2NT-ÖPPNING (ägarbeslut 2026-12-18, felrapport #169, §4.3c):
 * deras färgbud på 3-läget direkt över 2NT, sedan tysta. X = fyrkorts högfärg
 * 5+ hp · 3♥/3♠ = femkortsfärg, krav · 3NT till spel · öppnaren väcker med X.
 * null = utanför strukturen (pass, senare placeringar) → övriga lager.
 */
/**
 * ÖVERFÖRING + ANDRA FÄRG I KONKURRENS (felrapport #183, ägarbeslut 2026-12-21, §4.3):
 * svararen passade den fullföljda överföringen och bjuder efter deras balansering
 * en andra färg på 3-läget; öppnaren ger preferens. null = inte det läget.
 */
function interpretTransferPreference(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const cb = parseBid(call.bid)
  if (!cb) return null
  const efter = transferPreferensLäge([...prior, call], call.seat)
  if (efter?.andra && efter.andraIndex === prior.length + 1 && call.seat === efter.responder) {
    const m = efter.major, a = efter.andra
    return R('transfer: andra färg i konkurrens', { sv: `3${SYMBOL[a]} — fem ${NAME[m]} (överföringen) och fyra+ ${NAME[a]}, svag hand som passade 2${SYMBOL[m]}. Inte krav: partnern väljer 3${SYMBOL[m]} med minst lika många ${NAME[m]}, annars pass.`, en: `3${SYMBOL[a]} — five ${NAME_EN[m]} (the transfer) and four+ ${NAME_EN[a]}, a weak hand that passed 2${SYMBOL[m]}. Not forcing: partner picks 3${SYMBOL[m]} with at least as many ${NAME_EN[m]}, else passes.` })
  }
  const l = transferPreferensLäge(prior, call.seat)
  if (l?.andra && call.seat === l.opener && prior.length === l.andraIndex! + 1 && call.bid === `3${l.major}`) {
    return R('transfer: preferens', { sv: `3${SYMBOL[l.major]} — preferens till partnerns visade femkortsfärg: minst lika många ${NAME[l.major]} som ${NAME[l.andra]}. Ingen inbjudan.`, en: `3${SYMBOL[l.major]} — preference for partner's shown five-card suit: at least as many ${NAME_EN[l.major]} as ${NAME_EN[l.andra]}. Not an invitation.` })
  }
  return null
}

/**
 * DUBBLAD ÖVERFÖRING efter deras balanserande 2NT över vår svaga tvåa (felrapport
 * #173, ägarbeslut 2026-12-21, §7.7): dubblingen visar värden, öppnaren bjuder om
 * sin färg av skyldighet. null = inte det läget.
 */
function interpretDubbladÖverföring(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const l = dubbladÖverföringLäge(prior)
  if (!l) return null
  const överf = l.target === 'H' ? '3♦' : '3♥'
  if (prior.length === l.t + 1 && call.seat === l.partner && call.bid === 'X') {
    return R('dubblad överföring: värden', { sv: `Dubbling — av deras konstgjorda ${överf} (överföring till ${NAME[l.target]}): visar värden (${DUBBLAD_ÖVERFÖRING_MIN}+ hp) mot partnerns svaga tvåa, inte färgen. Partnern är skyldig att bjuda om sin ${NAME[l.our]}.`, en: `Double — of their artificial ${överf} (transfer to ${NAME_EN[l.target]}): shows values (${DUBBLAD_ÖVERFÖRING_MIN}+ HCP) opposite partner's weak two, not the suit. Partner is obliged to rebid ${NAME_EN[l.our]}.` })
  }
  if (prior.length === l.t + 3 && prior[l.t + 1].bid === 'X' && call.seat === l.opener && call.bid === `3${l.our}`) {
    return R('dubblad överföring: öppnarens återbud', { sv: `3${SYMBOL[l.our]} — skyldighet efter partnerns värdedubbling: öppnaren bjuder om sin färg. Lovar varken extra längd eller styrka.`, en: `3${SYMBOL[l.our]} — an obligation after partner's value-showing double: the opener rebids the suit. Promises neither extra length nor strength.` })
  }
  return null
}

/**
 * DEN STARKA DUBBLARENS ÅTERBUD (felrapport #178, §7.3): (1x)–X–(P)–svar–(P)–?
 * med partnerns svar billigast i färg. Sang med stopp = 17–19 / 20–21 / 22+
 * (`strongDoublerContinues`), egen färg billigast = 17+ och inte krav, hopp en
 * nivå = 20+ (ägarbeslut 2026-12-18, #170). Förr gav budlådan de allmänna
 * reservtexterna ("1NT 6–11 hp", "hoppbud 7–10 hp"). null = inte det läget.
 */
/** Negativ-dubblarens HÖGFÄRGSSVAR på öppnarens X (felrapport #185):
 *  1m–(y)–X–(z)–X–(P/XX)–3M, båda högfärgerna objudna. */
function interpretMajorAnswerToOpenersDouble(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const cb = parseBid(call.bid)
  if (!cb || (cb.strain !== 'H' && cb.strain !== 'S')) return null
  const o = prior.findIndex((c) => c.bid !== 'P')
  const rest = prior.slice(o).map((c) => c.bid)
  if (o < 0 || (rest.length !== 6) || prior[o].seat !== PARTNER[call.seat]) return null
  const [op, ov, x1, adv, x2, sist] = rest
  const pOp = parseBid(op), pOv = parseBid(ov), pAdv = parseBid(adv)
  if (!pOp || pOp.level !== 1 || !pOv || !pAdv || x1 !== 'X' || x2 !== 'X' || (sist !== 'P' && sist !== 'XX')) return null
  if ([pOp, pOv, pAdv].some((p) => p.strain === 'H' || p.strain === 'S' || p.strain === 'NT')) return null
  return R('visar handen efter öppnarens dubbling', { sv: `${cb.level}${SYMBOL[cb.strain]} — svar på öppnarens dubbling: minst fyra ${NAME[cb.strain]}. Ej krav, öppnaren kan vara minimum.`, en: `${cb.level}${SYMBOL[cb.strain]} — answer to opener's double: at least four ${NAME_EN[cb.strain]}. Non-forcing, opener may be minimum.` })
}

function interpretStrongDoublerRebid(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const cb = parseBid(call.bid)
  if (!cb) return null
  const o = prior.findIndex((c) => c.bid !== 'P')
  if (o < 0 || prior.length !== o + 5) return null
  const open = parseBid(prior[o].bid)
  if (!open || open.level !== 1 || open.strain === 'NT' || SIDE[prior[o].seat] === SIDE[call.seat]) return null
  if (prior[o + 1].seat !== call.seat || prior[o + 1].bid !== 'X' || prior[o + 2].bid !== 'P' || prior[o + 4].bid !== 'P') return null
  const adv = parseBid(prior[o + 3].bid)
  if (!adv || adv.strain === 'NT' || adv.strain === open.strain) return null
  // Partnerns svar på billigaste nivån (ett hopp visar 9–11 och har egna regler).
  const RANG: Record<string, number> = { C: 0, D: 1, H: 2, S: 3 }
  const billigast = RANG[adv.strain] > RANG[open.strain] ? 1 : 2
  if (adv.level !== billigast) return null
  const deras = NAME[open.strain]
  const derasEn = NAME_EN[open.strain]
  if (cb.strain === 'NT') {
    if (cb.level > 3) return null
    const billigasteSang = adv.level === 1 ? 1 : 2
    const spann = cb.level === 3 ? '22+' : cb.level === billigasteSang ? (billigasteSang === 2 ? '17–21' : '17–19') : '20–21'
    return R('stark dubblare: fortsätter', {
      sv: `${cb.level} sang — stark dubbling utan egen femkortsfärg: ${spann} hp, jämn hand med stopp i deras ${deras}. Inte krav — partnerns svar var tvingat och kan vara mycket svagt.`,
      en: `${cb.level}NT — a strong double without a five-card suit: ${spann} HCP, balanced with a stopper in their ${derasEn}. Not forcing — partner's answer was forced and may be very weak.`,
    }, 'ej-krav')
  }
  if (cb.strain === open.strain || cb.strain === adv.strain) return null
  const billigastEgen = RANG[cb.strain] > RANG[adv.strain] ? adv.level : adv.level + 1
  const utgång = cb.strain === 'H' || cb.strain === 'S' ? 4 : 5
  const namn = NAME[cb.strain], namnEn = NAME_EN[cb.strain], sym = SYMBOL[cb.strain]
  if (cb.level === billigastEgen) {
    return R('starkt återbud', {
      sv: `${cb.level}${sym} — dubbling och sedan egen färg: 17+ hp och 5+ ${namn}, för stark för ett enkelt inkliv. Starkt men inte krav — partnern passar bara med under 6 hp utan stöd.`,
      en: `${cb.level}${sym} — a double followed by a suit of one's own: 17+ HCP and 5+ ${namnEn}, too strong for a simple overcall. Strong but not forcing — partner passes only with fewer than 6 HCP and no support.`,
    })
  }
  if (cb.level === billigastEgen + 1 && cb.level <= utgång) {
    return R('starkt återbud (hopp)', {
      sv: `${cb.level}${sym} — dubbling och sedan hopp i egen färg: 20+ hp och 5+ ${namn}. Hoppet håller budgivningen vid liv, eftersom ett enkelt återbud får passas.`,
      en: `${cb.level}${sym} — a double followed by a jump in one's own suit: 20+ HCP and 5+ ${namnEn}. The jump keeps the auction alive, since a simple rebid may be passed.`,
    })
  }
  return null
}

function interpretOur2NTContested(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const l = stört2NTLäge(prior, call.seat)
  if (!l || call.bid === 'P') return null
  const t = `3${SYMBOL[l.their]}`
  const key = l.ours.join(' ')
  const cb = parseBid(call.bid)
  if (call.seat === l.responder) {
    if (key === '') {
      if (call.bid === 'X') return R('stört 2NT: X visar högfärg', { sv: `Dubbling — visar minst en fyrkorts högfärg och 5+ hp över deras ${t} på vårt 2 sang. Inte straff; partnern bjuder sin fyrkorts högfärg, annars 3 sang.`, en: `Double — shows at least one four-card major and 5+ HCP over their ${t} on our 2NT. Not penalty; partner bids a four-card major, else 3NT.` })
      if (cb && cb.level === 3 && isMajor(cb.strain)) return R('stört 2NT: femkorts högfärg', { sv: `3${SYMBOL[cb.strain]} — 5+ ${NAME[cb.strain]} och 5+ hp över deras ${t}. Krav: partnern höjer med tre kort, annars 3 sang.`, en: `3${SYMBOL[cb.strain]} — 5+ ${NAME_EN[cb.strain]} and 5+ HCP over their ${t}. Forcing: partner raises with three cards, else 3NT.` })
      if (call.bid === '3NT') return R('stört 2NT: 3NT', { sv: `3 sang — till spel: 5+ hp och ingen högfärg att visa över deras ${t}.`, en: `3NT — to play: 5+ HCP and no major to show over their ${t}.` })
      return null
    }
    if (key === 'X 3H' && call.bid === '3S') return R('stört 2NT: rättar till spader', { sv: `3♠ — min fyrkorts högfärg är spader, inte hjärter. Partnern höjer med fyra spader, annars 3 sang.`, en: `3♠ — my four-card major is spades, not hearts. Partner raises with four spades, else 3NT.` })
    if (key === 'P X' && cb) return R('stört 2NT: uttag', { sv: `${cb.level}${SYMBOL[cb.strain]} — uttag på partnerns väckningsdubbling: svag hand (0–4 hp), längsta färgen.`, en: `${cb.level}${SYMBOL[cb.strain]} — takeout of partner's reopening double: weak hand (0–4 HCP), longest suit.` })
    return null
  }
  if (key === 'P' && call.bid === 'X') return R('stört 2NT: väckning', { sv: `Dubbling — väckning: deras ${t} passades runt till 2 sang-öppnaren. Partnern (0–4 hp) tar ut i sin längsta färg, eller passar med längd i deras färg.`, en: `Double — reopening: their ${t} was passed round to the 2NT opener. Partner (0–4 HCP) takes out into the longest suit, or passes with length in their suit.` })
  if (key === 'X' && cb && isMajor(cb.strain)) return R('stört 2NT: svar på X', { sv: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns dubbling: fyra (eller fem) ${NAME[cb.strain]}.`, en: `${cb.level}${SYMBOL[cb.strain]} — answer to partner's double: four (or five) ${NAME_EN[cb.strain]}.` })
  if (key === 'X' && call.bid === '3NT') return R('stört 2NT: 3NT', { sv: `3 sang — ingen fyrkorts högfärg att visa på partnerns dubbling.`, en: `3NT — no four-card major to show over partner's double.` })
  return null
}

function interpretOur1NTContested(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || open.cb.strain !== 'NT' || SIDE[open.seat] !== SIDE[call.seat]) return null
  const i = prior.findIndex((c) => c.seat === open.seat && c.bid === '1NT')
  const inter = prior[i + 1]
  if (!inter || SIDE[inter.seat] === SIDE[open.seat]) return null
  if (inter.bid !== 'X' && !/^2[CDHS]$/.test(inter.bid)) return null
  if (call.bid === 'P') return null // ett pass kan vara 8+ utan stopp — läses av pass-tolkaren
  const responder = PARTNER[open.seat]
  const rest = prior.slice(i + 2)
  const their = inter.bid === 'X' ? 'dubbling' : `${inter.bid[0]}${SYMBOL[inter.bid[1]]}`
  const theirEn = inter.bid === 'X' ? 'double' : `${inter.bid[0]}${SYMBOL[inter.bid[1]]}`
  const overMajor = inter.bid === '2H' || inter.bid === '2S'

  // Straff-X i andra ronden: svararen passade inklivet först.
  if (call.bid === 'X' && call.seat === responder && rest[0]?.seat === responder && rest[0].bid === 'P') {
    return R('straff-X (andra ronden)', { sv: `Dubbling (straff) — jag passade deras inkliv över vårt 1 sang med värden (8+ hp) och dubblar nu när budgivningen kommit tillbaka.`, en: `Double (penalty) — I passed their overcall of our 1NT with values (8+ HCP) and double now that the bidding has come back.` })
  }
  if (rest.some((c) => SIDE[c.seat] !== SIDE[open.seat] && c.bid !== 'P')) return null // de bjöd vidare → övriga lager

  // --- Lebensohl över deras 2♥/2♠ (ägarbeslut 2026-12-16, felrapport #152) ----
  if (overMajor) {
    const leb = interpretLebensohl(call, open.seat, inter.bid[1], rest)
    if (leb !== undefined) return leb
  }

  // --- Svararens FÖRSTA bud -------------------------------------------------
  if (call.seat === responder && rest.length === 0) {
    if (call.bid === 'X') {
      if (inter.bid === '2C') return R('stulet bud: Stayman', { sv: `Dubbling = Stayman (stulet bud) — motståndaren bjöd 2♣ som jag ville bjuda; frågar efter partnerns 4-korts högfärg. Inte straff.`, en: `Double = Stayman (stolen bid) — the opponent bid the 2♣ I wanted to bid; asks for partner's 4-card major. Not penalty.` })
      if (inter.bid === '2D') return R('stulet bud: överföring', { sv: `Dubbling = överföring till hjärter (stulet bud) — motståndaren bjöd 2♦ som jag ville bjuda; visar 5+ hjärter, partnern bjuder 2♥. Inte straff.`, en: `Double = transfer to hearts (stolen bid) — the opponent bid the 2♦ I wanted to bid; shows 5+ hearts, partner bids 2♥. Not penalty.` })
      return null
    }
    if (call.bid === 'XX') return R('straff/värden', { sv: `Redubbling — värden (8+ hp), jämn hand: vi äger given mitt emot 15–17.`, en: `Redouble — values (8+ HCP), balanced hand: we own the deal opposite 15–17.` })
    const cb = parseBid(call.bid)
    if (!cb) return null
    if (inter.bid !== 'X' && cb.strain === 'NT' && cb.level === 2) return R('2NT inbjudan', { sv: `2 sang — inbjudan: 8–9 hp, jämn hand med trolig stopp i deras färg.`, en: `2NT — invitational: 8–9 HCP, balanced hand with a likely stopper in their suit.` })
    if (inter.bid !== 'X' && cb.strain === 'NT' && cb.level === 3) return R('3NT till spel', { sv: `3 sang — till spel: 10+ hp, jämn hand med trolig stopp i deras färg.`, en: `3NT — to play: 10+ HCP, balanced hand with a likely stopper in their suit.` })
  }

  // --- Öppnarens återöppning: svararen passade, inkliv passat runt ------------
  if (call.seat === open.seat && rest.length === 2 && rest.every((c) => c.bid === 'P')) {
    const cb = parseBid(call.bid)
    if (cb && cb.level === 2 && isMajor(cb.strain)) {
      return R('återöppning med högfärg (1NT)', { sv: `2${SYMBOL[cb.strain]} — återöppning: 5+ ${NAME[cb.strain]} i 1 sang-handen, till spel (partnern passade deras inkliv).`, en: `2${SYMBOL[cb.strain]} — reopening: 5+ ${NAME_EN[cb.strain]} in the 1NT hand, to play (partner passed their overcall).` })
    }
    return null
  }

  const resp = rest[0]

  // --- Allt annat: läs auktionen som OSTÖRD (systems on) ----------------------
  const stolen = inter.bid === '2C' || inter.bid === '2D' ? inter.bid : null
  if (resp && resp.seat === responder && resp.bid === 'X' && !stolen) return null // X utan stulet bud: övriga lager
  const virtuell = prior.map((c, k) => {
    if (k === i + 1) return { ...c, bid: 'P' as Bid, rule: undefined }
    if (k === i + 2 && c.bid === 'X' && stolen) return { ...c, bid: stolen as Bid, rule: undefined }
    return c
  })
  if (call.bid === 'X' || call.bid === 'XX') return null
  const d = deriveUndisturbed(call, virtuell)
  return medText(d, (text, sprak) => sprak === 'sv'
    ? `${text} (Systems on: deras ${their} över vårt 1 sang ändrar inte systemet.)`
    : `${text} (Systems on: their ${theirEn} over our 1NT doesn't change the system.)`)
}

/**
 * STÖRD ÖVERFÖRING efter vårt 1NT (ägarens regler 2026-09-20, systemboken §7.5):
 * fjärde hand bjuder en FÄRG efter svararens överföring — 1NT–(pass/X/2x)–
 * överföring–(färgbud). Öppnaren tävlar med 3–4 korts stöd (utgång med 16+ med
 * fördelning), svararen går till utgång med 8+ hp / 10+ med fördelning. Speglar
 * beslutet i nt-transfer-stord.ts; utan den här läsaren tolkades överföringsbudet
 * som naturlig färg ("ny färg", "kort i partnerns hjärter").
 */
function interpretDisturbedTransfer(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || open.cb.strain !== 'NT' || SIDE[open.seat] !== SIDE[call.seat]) return null
  const i = prior.findIndex((c) => c.seat === open.seat && c.bid === '1NT')
  const [inter, resp, fjarde] = [prior[i + 1], prior[i + 2], prior[i + 3]]
  if (!inter || !resp || !fjarde || resp.seat !== PARTNER[open.seat]) return null
  let M: 'H' | 'S' | null = null
  if (inter.bid === 'P' || inter.bid === 'X' || inter.bid === '2C') M = resp.bid === '2D' ? 'H' : resp.bid === '2H' ? 'S' : null
  else if (inter.bid === '2D') M = resp.bid === 'X' ? 'H' : resp.bid === '2H' ? 'S' : null
  if (!M) return null
  const fcb = parseBid(fjarde.bid)
  if (!fcb || fcb.strain === 'NT' || fcb.strain === M || SIDE[fjarde.seat] === SIDE[open.seat]) return null
  const rest = prior.slice(i + 4)
  const cb = parseBid(call.bid)
  const their = `${fcb.level}${SYMBOL[fcb.strain]}`

  // Öppnarens tur direkt efter deras färgbud.
  if (call.seat === open.seat && rest.length === 0) {
    if (call.bid === 'P') return R('pass', { sv: `Pass — ingen plikt att tävla över deras ${their}: högst två kort i partnerns ${NAME[M]} (eller minimum när deras bud tagit 3-läget).`, en: `Pass — no duty to compete over their ${their}: at most two cards in partner's ${NAME_EN[M]} (or a minimum when their bid has taken the three level).` })
    if (!cb || cb.strain !== M) return null
    if (cb.level === 4) return R('störd överföring: utgång', { sv: `4${SYMBOL[M]} — utgång: 3–4 korts stöd i partnerns ${NAME[M]} och 16+ med fördelning (oskyddade honnörer i deras färg räknas bort).`, en: `4${SYMBOL[M]} — game: 3–4-card support for partner's ${NAME_EN[M]} and 16+ with distribution (unprotected honors in their suit are discounted).` })
    return R('störd överföring: tävlar', { sv: `${cb.level}${SYMBOL[M]} — tävlar över deras ${their}: 3–4 korts stöd i partnerns ${NAME[M]}, under 16 med fördelning. Ingen inbjudan — partnern går till utgång med 8+ hp (eller 10+ med fördelning), annars pass.`, en: `${cb.level}${SYMBOL[M]} — competes over their ${their}: 3–4-card support for partner's ${NAME_EN[M]}, under 16 with distribution. Not an invitation — partner bids game with 8+ HCP (or 10+ with distribution), otherwise Pass.` })
  }
  // Svararens tur när budet kommit tillbaka: [öppnarens bud, pass].
  if (call.seat === PARTNER[open.seat] && rest.length === 2 && rest[0].seat === open.seat && rest[1].bid === 'P') {
    const ocb = parseBid(rest[0].bid)
    const tavlade = !!ocb && ocb.strain === M && ocb.level < 4
    if (call.bid === 'P' && tavlade) return R('svararens pass', { sv: `Pass — överföringen var till spel: under 8 hp och under 10 med fördelning.`, en: `Pass — the transfer was to play: under 8 HCP and under 10 with distribution.` })
    if (cb && cb.strain === M && cb.level === 4) {
      return tavlade
        ? R('störd överföring: till utgång', { sv: `4${SYMBOL[M]} — till utgång: partnern visade 3–4 korts stöd, och jag har 8+ hp eller 10+ med fördelning.`, en: `4${SYMBOL[M]} — to game: partner showed 3–4-card support, and I have 8+ HCP or 10+ with distribution.` })
        : rest[0].bid === 'P' ? R('störd överföring: till utgång', { sv: `4${SYMBOL[M]} — till utgång på egen färg: 6+ ${NAME[M]} och 8+ hp eller 10+ med fördelning (partnern passade = högst två kort).`, en: `4${SYMBOL[M]} — to game on my own suit: 6+ ${NAME_EN[M]} and 8+ HCP or 10+ with distribution (partner's pass = at most two cards).` }) : null
    }
    if (call.bid === '3NT' && rest[0].bid === 'P') {
      return R('störd överföring: till utgång', { sv: `3 sang — till utgång: exakt fem ${NAME[M]} och 8+ hp eller 10+ med fördelning (partnern passade = högst två kort i ${NAME[M]}).`, en: `3NT — to game: exactly five ${NAME_EN[M]} and 8+ HCP or 10+ with distribution (partner's pass = at most two cards in ${NAME_EN[M]}).` })
    }
  }
  return null
}

/**
 * MICHAELS-FORTSÄTTNINGEN, ostörd (bridgebum + ägarens besked 2026-09-22, §7.2).
 * Speglar besluten i michaels-continuations.ts. Utan läsaren förklarades
 * advancerns tvingade preferens som "höjning — du har stöd" och inklivarens
 * inbjudan likadant.
 */
function interpretMichaelsContinuation(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || open.cb.strain === 'NT' || SIDE[open.seat] === SIDE[call.seat]) return null
  const oi = prior.findIndex((c) => c.seat === open.seat && parseBid(c.bid))
  const ci = prior.findIndex((c, i) => i > oi && c.bid !== 'P')
  if (ci < 0) return null
  const cue = prior[ci]
  if (SIDE[cue.seat] !== SIDE[call.seat] || cue.bid !== `2${open.cb.strain}`) return null
  const tail = prior.slice(ci + 1)
  if (tail.some((c) => SIDE[c.seat] !== SIDE[call.seat] && c.bid !== 'P')) return null
  const ours = tail.filter((c) => SIDE[c.seat] === SIDE[call.seat])
  const T = open.cb.strain
  const overMinor = T === 'C' || T === 'D'
  const M = overMinor ? null : T === 'H' ? 'S' : 'H'
  const visad = (st: string) => (overMinor ? st === 'H' || st === 'S' : st === M)
  const lag = !overMinor // Michaels över högfärg visar även RUTER (två högsta objudna)
  const adv = PARTNER[cue.seat]
  const cb = parseBid(call.bid)
  const billigast = overMinor || T === 'H' ? 2 : 3
  const b = (n: number, st: string) => n + SYMBOL[st]

  // Advancerns första tur.
  if (call.seat === adv && ours.length === 0) {
    if (!cb) return null
    if (cb.strain === T && cb.level === 3) return R('advance Michaels: cue (utgångsintresse)', { sv: b(3, T) + ' — cue: utgångsintresse med 8+ hp och 3+ stöd i ' + (overMinor ? 'en av partnerns högfärger' : 'partnerns ' + NAME[M!]) + '. Krav — partnern visar sin styrka (svag: billigaste färgen på lägsta nivå).', en: b(3, T) + ' — cuebid: game interest with 8+ HCP and 3+ support for ' + (overMinor ? 'one of partner\'s majors' : 'partner\'s ' + NAME_EN[M!]) + '. Forcing — partner shows strength (weak: cheapest suit at the lowest level).' })
    const fjarde = ['C', 'D', 'H', 'S'].find((st) => st !== T && !(overMinor ? st === 'H' || st === 'S' : st === M || st === 'D'))
    if (cb.strain === fjarde && cb.level <= 3) return R('advance Michaels: egen färg', { sv: b(cb.level, cb.strain) + ' — egen färg: sex kort eller fler i ' + NAME[cb.strain] + ' och högst ETT kort i båda partnerns färger. Naturligt, ej krav.', en: b(cb.level, cb.strain) + ' — own suit: six or more ' + NAME_EN[cb.strain] + ' and at most ONE card in each of partner\'s suits. Natural, non-forcing.' })
    if (call.bid === '3NT') return R('advance Michaels: 3NT', { sv: '3 sang — avslut: stark jämn hand utan stöd i partnerns högfärg' + (overMinor ? 'er' : '') + ', med stopp i deras ' + NAME[T] + '.', en: '3NT — sign-off: strong balanced hand without support for partner\'s major' + (overMinor ? 's' : '') + ', with a stopper in their ' + NAME_EN[T] + '.' })
    if (lag && cb.strain === 'D' && cb.level === 3) return R('advance tvåfärg (preferens)', { sv: '3♦ — preferens till partnerns ruter: avslut. Budet är tvingat (partnern får inte passa Michaels) och kan ha 0 poäng.', en: '3♦ — preference to partner\'s diamonds: sign-off. The bid is forced (partner may not pass Michaels) and can be 0 points.' })
    if (visad(cb.strain)) {
      if (cb.level === billigast) return R('advance tvåfärg (preferens)', { sv: b(cb.level, cb.strain) + ' — preferens till partnerns ' + NAME[cb.strain] + ' på lägsta nivå: avslut. Budet är tvingat (partnern får inte passa Michaels) och kan ha 0 poäng; med utgångsintresse hade jag cue-bjudit.', en: b(cb.level, cb.strain) + ' — preference to partner\'s ' + NAME_EN[cb.strain] + ' at the lowest level: sign-off. The bid is forced (partner may not pass Michaels) and can be 0 points; with game interest I would have cuebid.' })
      if (cb.level === billigast + 1 && cb.level < 4) return R('advance Michaels: spärrhöjning', { sv: b(cb.level, cb.strain) + ' — spärrhopp: fyrkorts stöd i partnerns ' + NAME[cb.strain] + ' och en svag hand (under 8 hp). Ingen inbjudan.', en: b(cb.level, cb.strain) + ' — preemptive jump: four-card support for partner\'s ' + NAME_EN[cb.strain] + ' and a weak hand (under 8 HCP). Not an invitation.' })
      if (cb.level === 4) return R('advance Michaels: utgång', { sv: b(4, cb.strain) + ' — utgång: stöd i partnerns ' + NAME[cb.strain] + ' och 12+ hp.', en: b(4, cb.strain) + ' — game: support for partner\'s ' + NAME_EN[cb.strain] + ' and 12+ HCP.' })
    }
    return null
  }
  const acb = ours[0] ? parseBid(ours[0].bid) : null
  if (!acb) return null
  const advCue = acb.strain === T && acb.level === 3

  // Inklivarens andra tur.
  if (call.seat === cue.seat && ours.length === 1) {
    if (advCue) {
      if (!cb) return null
      const svagt = overMinor ? call.bid === '3H' : call.bid === '3S'
      if (svagt) return R('Michaels: svag efter cue', { sv: b(cb.level, cb.strain) + ' — svag Michaels (under 11 hp): billigaste färgen på lägsta nivå som svar på partnerns cue.' + (overMinor ? ' Säger inget om vilken högfärg som är bäst.' : ''), en: b(cb.level, cb.strain) + ' — weak Michaels (under 11 HCP): cheapest suit at the lowest level in answer to partner\'s cuebid.' + (overMinor ? ' Says nothing about which major is better.' : '') })
      return R('Michaels: stark efter cue', { sv: b(cb.level, cb.strain) + ' — stark Michaels (11+ hp) som svar på partnerns cue: utgångskrav' + (cb.level === 4 ? ', med egen bärande ' + NAME[cb.strain] : ' — partnern väljer utgång i sin fit') + '.', en: b(cb.level, cb.strain) + ' — strong Michaels (11+ HCP) in answer to partner\'s cuebid: game forcing' + (cb.level === 4 ? ', with a self-sufficient ' + NAME_EN[cb.strain] + ' suit' : ' — partner chooses game in the fit') + '.' })
    }
    if (lag && ours[0].bid === '3D' && call.bid === 'P') return R('Michaels: passar avslutet', { sv: 'Pass — partnerns preferens till ruter var tvingad och kan vara 0 poäng.', en: 'Pass — partner\'s preference to diamonds was forced and can be 0 points.' })
    if (!visad(acb.strain)) return null
    const sparr = acb.level > billigast
    if (call.bid === 'P') return R('Michaels: passar avslutet', { sv: sparr ? 'Pass — partnerns hopp var spärr; under 16 hp.' : 'Pass — partnerns preferens var tvingad och kan vara 0 poäng; under 15 hp.', en: sparr ? 'Pass — partner\'s jump was preemptive; under 16 HCP.' : 'Pass — partner\'s preference was forced and can be 0 points; under 15 HCP.' })
    if (!cb || cb.strain !== acb.strain) return null
    if (cb.level === 4) return R('Michaels: utgång', { sv: sparr ? b(4, cb.strain) + ' — utgång: 16+ hp mot partnerns fyrkorts stöd.' : b(4, cb.strain) + ' — utgång på egen hand: 18+ hp och 5-5 (partnerns preferens kan vara 0 poäng).', en: sparr ? b(4, cb.strain) + ' — game: 16+ HCP opposite partner\'s four-card support.' : b(4, cb.strain) + ' — game on my own: 18+ HCP and 5-5 (partner\'s preference can be 0 points).' })
    if (cb.level === acb.level + 1) return R('Michaels: inbjudan', { sv: b(cb.level, cb.strain) + ' — inbjudan: 15–17 hp. Partnerns preferens var tvingad (kan vara 0 poäng); hon bjuder utgång med 8+ hp, passar annars.', en: b(cb.level, cb.strain) + ' — invitational: 15–17 HCP. Partner\'s preference was forced (can be 0 points); partner bids game with 8+ HCP, otherwise passes.' })
    return null
  }
  // Advancerns andra tur.
  if (call.seat === adv && ours.length === 2) {
    const bcb = parseBid(ours[1].bid)
    if (!bcb) return null
    if (advCue && cb && visad(cb.strain)) {
      return cb.level === 4
        ? R('Michaels: utgång efter cue', { sv: b(4, cb.strain) + ' — utgång i min fit efter cuen.', en: b(4, cb.strain) + ' — game in my fit after the cuebid.' })
        : R('Michaels: stannar efter cue', { sv: b(cb.level, cb.strain) + ' — till spel: partnern visade en svag Michaels, och min fit är ' + NAME[cb.strain] + '.', en: b(cb.level, cb.strain) + ' — to play: partner showed a weak Michaels, and my fit is ' + NAME_EN[cb.strain] + '.' })
    }
    if (advCue && call.bid === 'P') return R('Michaels: stannar efter cue', { sv: 'Pass — partnern visade en svag Michaels och budet ligger i min fit.', en: 'Pass — partner showed a weak Michaels and the bid is in my fit.' })
    if (!advCue && visad(acb.strain) && bcb.strain === acb.strain && bcb.level === acb.level + 1 && bcb.level < 4) {
      if (call.bid === 'P') return R('Michaels: avböjer inbjudan', { sv: 'Pass — avböjer partnerns inbjudan: under 8 hp.', en: 'Pass — declines partner\'s invitation: under 8 HCP.' })
      if (cb && cb.strain === acb.strain && cb.level === 4) return R('Michaels: accepterar inbjudan', { sv: b(4, cb.strain) + ' — accepterar partnerns inbjudan (15–17 hp) med 8+ hp.', en: b(4, cb.strain) + ' — accepts partner\'s invitation (15–17 HCP) with 8+ HCP.' })
    }
  }
  return null
}

/**
 * OVANLIG 2NT — FORTSÄTTNINGEN, ostörd (ägarbeslut 2026-09-21/22, §7.2). Speglar
 * besluten i unusual-2nt-continuations.ts. Utan läsaren förklarades advancerns
 * tvingade preferens som "ny färg — naturligt, minst 4 kort".
 */
function interpretUnusual2NTContinuation(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || open.cb.strain === 'NT' || SIDE[open.seat] === SIDE[call.seat]) return null
  const oi = prior.findIndex((c) => c.seat === open.seat && parseBid(c.bid))
  const ci = prior.findIndex((c, i) => i > oi && c.bid !== 'P')
  if (ci < 0) return null
  const nt = prior[ci]
  if (SIDE[nt.seat] !== SIDE[call.seat] || nt.bid !== '2NT') return null
  const tail = prior.slice(ci + 1)
  if (tail.some((c) => SIDE[c.seat] !== SIDE[call.seat] && c.bid !== 'P')) return null
  const ours = tail.filter((c) => SIDE[c.seat] === SIDE[call.seat])
  const T = open.cb.strain
  const objudna = ['C', 'D', 'H', 'S'].filter((st) => st !== T)
  const visade = objudna.slice(0, 2)
  const fjarde = objudna[2]
  const hjarter = visade[1] === 'H'
  const lag = (st: string) => st === 'C' || st === 'D'
  const adv = PARTNER[nt.seat]
  const cb = parseBid(call.bid)
  const b = (n: number, st: string) => n + SYMBOL[st]

  // Advancerns första tur.
  if (call.seat === adv && ours.length === 0) {
    if (!cb) return null
    if (cb.strain === T && cb.level === 3) {
      return hjarter
        ? R('advance ovanlig 2NT: cue (utgångsintresse)', { sv: b(3, T) + ' — cue: utgångsintresse med 8+ hp och 3+ stöd i partnerns hjärter. Krav — partnern visar sin styrka (svag: billigaste färgen på lägsta nivå; 11+ hp: 4♥).', en: b(3, T) + ' — cuebid: game interest with 8+ HCP and 3+ support for partner\'s hearts. Forcing — partner shows strength (weak: cheapest suit at the lowest level; 11+ HCP: 4♥).' })
        : R('advance ovanlig 2NT: cue (utgångsintresse)', { sv: b(3, T) + ' — cue: utgångsintresse med 11+ hp och 3+ stöd i en av partnerns lågfärger. Krav — partnern visar sin styrka (svag: 4♣; 11+ hp: 4♦ eller 5 i en sexkortsfärg).', en: b(3, T) + ' — cuebid: game interest with 11+ HCP and 3+ support for one of partner\'s minors. Forcing — partner shows strength (weak: 4♣; 11+ HCP: 4♦ or 5 in a six-card suit).' })
    }
    if (cb.strain === fjarde && cb.level === 3) return R('advance ovanlig 2NT: egen färg', { sv: b(3, cb.strain) + ' — egen färg: sex kort eller fler i ' + NAME[cb.strain] + ' och högst ETT kort i båda partnerns färger. Naturligt, ej krav.', en: b(3, cb.strain) + ' — own suit: six or more ' + NAME_EN[cb.strain] + ' and at most ONE card in each of partner\'s suits. Natural, non-forcing.' })
    if (call.bid === '3NT') return R('advance ovanlig 2NT: 3NT', { sv: '3 sang — avslut: 15+ hp utan trekorts stöd i partnerns färger, med stopp i deras ' + NAME[T] + '.', en: '3NT — sign-off: 15+ HCP without three-card support for partner\'s suits, with a stopper in their ' + NAME_EN[T] + '.' })
    if (!visade.includes(cb.strain)) return null
    if (cb.level === 3) return R('advance tvåfärg (preferens)', { sv: b(3, cb.strain) + ' — preferens till partnerns ' + NAME[cb.strain] + ' på lägsta nivå: avslut. Budet är tvingat (partnern får inte passa 2 sang) och kan ha 0 poäng; med utgångsintresse hade jag cue-bjudit.', en: b(3, cb.strain) + ' — preference to partner\'s ' + NAME_EN[cb.strain] + ' at the lowest level: sign-off. The bid is forced (partner may not pass 2NT) and can be 0 points; with game interest I would have cuebid.' })
    if (lag(cb.strain) && cb.level === 4) return R('advance ovanlig 2NT: spärrhöjning', { sv: b(4, cb.strain) + ' — spärrhopp: fyrkorts stöd i partnerns ' + NAME[cb.strain] + ' och en svag hand (under 8 hp). Ingen inbjudan.', en: b(4, cb.strain) + ' — preemptive jump: four-card support for partner\'s ' + NAME_EN[cb.strain] + ' and a weak hand (under 8 HCP). Not an invitation.' })
    if (lag(cb.strain) && cb.level === 5) return R('advance ovanlig 2NT: utgång', { sv: b(5, cb.strain) + ' — utgång: stöd i partnerns ' + NAME[cb.strain] + ' och 12+ hp.', en: b(5, cb.strain) + ' — game: support for partner\'s ' + NAME_EN[cb.strain] + ' and 12+ HCP.' })
    return null
  }
  const acb = ours[0] ? parseBid(ours[0].bid) : null
  if (!acb) return null
  const advCue = acb.strain === T && acb.level === 3

  // Inklivarens andra tur.
  if (call.seat === nt.seat && ours.length === 1) {
    if (advCue) {
      if (!cb) return null
      const svagt = hjarter ? cb.level === 3 : call.bid === '4C'
      if (svagt) return R('efter ovanlig 2NT: svag efter cue', { sv: b(cb.level, cb.strain) + ' — svag tvåfärgshand (under 11 hp): billigaste färgen på lägsta nivå som svar på partnerns cue. Säger inget om vilken färg som är bäst.', en: b(cb.level, cb.strain) + ' — weak two-suiter (under 11 HCP): cheapest suit at the lowest level in answer to partner\'s cuebid. Says nothing about which suit is better.' })
      return R('efter ovanlig 2NT: stark efter cue', { sv: b(cb.level, cb.strain) + ' — stark tvåfärgshand (11+ hp) som svar på partnerns cue: utgångskrav' + (call.bid === '4D' ? ' — partnern väljer utgång i sin fit' : cb.level === 5 ? ', med egen sexkorts ' + NAME[cb.strain] : '') + '.', en: b(cb.level, cb.strain) + ' — strong two-suiter (11+ HCP) in answer to partner\'s cuebid: game forcing' + (call.bid === '4D' ? ' — partner chooses game in the fit' : cb.level === 5 ? ', with a six-card ' + NAME_EN[cb.strain] + ' suit' : '') + '.' })
    }
    if (!visade.includes(acb.strain)) return null
    const hj = acb.strain === 'H'
    const sparr = !hj && acb.level === 4
    if (call.bid === 'P') return R('efter ovanlig 2NT: passar avslutet', { sv: sparr ? 'Pass — partnerns hopp var spärr; under 16 hp.' : 'Pass — partnerns preferens var tvingad och kan vara 0 poäng; under ' + (hj ? '18' : '17') + ' hp.', en: sparr ? 'Pass — partner\'s jump was preemptive; under 16 HCP.' : 'Pass — partner\'s preference was forced and can be 0 points; under ' + (hj ? '18' : '17') + ' HCP.' })
    if (!cb || cb.strain !== acb.strain) return null
    if (cb.level === (hj ? 4 : 5)) return R('efter ovanlig 2NT: utgång', { sv: sparr ? b(5, cb.strain) + ' — utgång: 16+ hp mot partnerns fyrkorts stöd.' : b(cb.level, cb.strain) + ' — utgång på egen hand: ' + (hj ? '18' : '20') + '+ hp och 5-5 (partnerns preferens kan vara 0 poäng).', en: sparr ? b(5, cb.strain) + ' — game: 16+ HCP opposite partner\'s four-card support.' : b(cb.level, cb.strain) + ' — game on my own: ' + (hj ? '18' : '20') + '+ HCP and 5-5 (partner\'s preference can be 0 points).' })
    if (!hj && acb.level === 3 && cb.level === 4) return R('efter ovanlig 2NT: inbjudan', { sv: b(4, cb.strain) + ' — inbjudan: 17–19 hp. Partnerns preferens var tvingad (kan vara 0 poäng); hon bjuder utgång med 8+ hp, passar annars.', en: b(4, cb.strain) + ' — invitational: 17–19 HCP. Partner\'s preference was forced (can be 0 points); partner bids game with 8+ HCP, otherwise passes.' })
    return null
  }
  // Advancerns andra tur.
  if (call.seat === adv && ours.length === 2) {
    const bcb = parseBid(ours[1].bid)
    if (!bcb) return null
    if (advCue && cb && visade.includes(cb.strain)) {
      return cb.level === (cb.strain === 'H' ? 4 : 5)
        ? R('efter ovanlig 2NT: utgång efter cue', { sv: b(cb.level, cb.strain) + ' — utgång i min fit efter cuen.', en: b(cb.level, cb.strain) + ' — game in my fit after the cuebid.' })
        : R('efter ovanlig 2NT: stannar efter cue', { sv: b(cb.level, cb.strain) + ' — till spel: partnern visade en svag tvåfärgshand, och min fit är ' + NAME[cb.strain] + '.', en: b(cb.level, cb.strain) + ' — to play: partner showed a weak two-suiter, and my fit is ' + NAME_EN[cb.strain] + '.' })
    }
    if (advCue && call.bid === 'P') return R('efter ovanlig 2NT: stannar efter cue', { sv: 'Pass — budet ligger i min fit.', en: 'Pass — the bid is in my fit.' })
    if (!advCue && lag(acb.strain) && visade.includes(acb.strain) && acb.level === 3 && bcb.strain === acb.strain && bcb.level === 4) {
      if (call.bid === 'P') return R('efter ovanlig 2NT: avböjer inbjudan', { sv: 'Pass — avböjer partnerns inbjudan: under 8 hp.', en: 'Pass — declines partner\'s invitation: under 8 HCP.' })
      if (cb && cb.strain === acb.strain && cb.level === 5) return R('efter ovanlig 2NT: accepterar inbjudan', { sv: b(5, cb.strain) + ' — accepterar partnerns inbjudan (17–19 hp) med 8+ hp.', en: b(5, cb.strain) + ' — accepts partner\'s invitation (17–19 HCP) with 8+ HCP.' })
    }
  }
  return null
}

/**
 * ADVANCERN ÖVER PARTNERNS SVAGA HOPPINKLIV (sunt förnuft hål 1, ägarbeslut
 * 2026-09-22, §7.1). Speglar advance-jump-overcall.ts: 3NT = 15+ med stopp;
 * ny färg = 5+ kort och 15+, ej krav.
 */
function interpretJumpOvercallAdvance(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || open.cb.strain === 'NT' || SIDE[open.seat] === SIDE[call.seat]) return null
  const oi = prior.findIndex((c) => c.seat === open.seat && parseBid(c.bid))
  if (prior.length !== oi + 3) return null
  const ov = prior[oi + 1]
  if (ov.seat !== PARTNER[call.seat] || prior[oi + 2].bid !== 'P') return null
  const ocb = parseBid(ov.bid)
  if (!ocb || ocb.strain === 'NT' || ocb.strain === open.cb.strain) return null
  const order = ['C', 'D', 'H', 'S']
  const cheapest = order.indexOf(ocb.strain) > order.indexOf(open.cb.strain) ? 1 : 2
  if (ocb.level !== cheapest + 1) return null
  const cb = parseBid(call.bid)
  if (!cb) return null
  if (call.bid === '3NT') return R('advance hoppinkliv: 3NT', { sv: '3 sang — avslut: 15+ hp och stopp i deras ' + NAME[open.cb.strain] + ' mot partnerns svaga hoppinkliv (6+ kort, 6–10 hp).', en: '3NT — sign-off: 15+ HCP and a stopper in their ' + NAME_EN[open.cb.strain] + ' opposite partner\'s weak jump overcall (6+ cards, 6–10 HCP).' })
  if (cb.strain !== ocb.strain && cb.strain !== open.cb.strain && cb.strain !== 'NT' && cb.level <= 3) {
    return R('advance hoppinkliv: ny färg', { sv: cb.level + SYMBOL[cb.strain] + ' — ny färg mot partnerns svaga hoppinkliv: 5+ kort och 15+ hp, utan stopp i deras färg. Naturligt, ej krav — partnern höjer med 3+ stöd.', en: cb.level + SYMBOL[cb.strain] + ' — new suit opposite partner\'s weak jump overcall: 5+ cards and 15+ HCP, without a stopper in their suit. Natural, non-forcing — partner raises with 3+ support.' })
  }
  return null
}

/**
 * Sen cue efter deras 1NT-svar (felrapport #110, ägarens struktur 2026-11-10):
 * (1m)–P–(1NT)–P–(P)–2m = båda högfärgerna, minst 4-4, 13+ hp. Speglar
 * `sen-cue-continuations.ts` bud för bud.
 */
function interpretSenCue(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const cb = parseBid(call.bid)
  // Själva cuen: läget finns först när budet lagts.
  const medBudet = senCueLage([...prior, call], call.seat)
  if (medBudet && medBudet.ink === call.seat && medBudet.ours.length === 0 && !medBudet.stort && cb && senCueLage(prior, call.seat) === null) {
    return R('sen cue (båda högfärgerna)', { sv: cb.level + SYMBOL[cb.strain] + ' — sen cue i öppnarens lågfärg efter deras 1 sang: båda högfärgerna, minst 4-4, och 13+ hp. Krav — partnern får inte passa (preferens på 2-läget; cue med 8+ hp och stöd).', en: cb.level + SYMBOL[cb.strain] + ' — late cuebid in opener\'s minor after their 1NT: both majors, at least 4-4, and 13+ HCP. Forcing — partner may not pass (preference at the two level; cuebid with 8+ HCP and support).' })
  }
  const l = senCueLage(prior, call.seat)
  if (!l || l.stort) return null
  const T = l.theirL
  const n = l.ours.length
  if (call.seat === l.adv && n === 0) {
    if (!cb) return null
    if (cb.strain === T && cb.level === 3) return R('advance sen cue: cue (utgångsintresse)', { sv: '3' + SYMBOL[T] + ' — cue: utgångsintresse med 8+ hp och 3+ stöd i en av partnerns högfärger. Krav — partnern visar minimum (3♥) eller maximum (3♠).', en: '3' + SYMBOL[T] + ' — cuebid: game interest with 8+ HCP and 3+ support for one of partner\'s majors. Forcing — partner shows minimum (3♥) or maximum (3♠).' })
    if ((cb.strain === 'H' || cb.strain === 'S') && cb.level === 2) return R('advance sen cue: preferens', { sv: '2' + SYMBOL[cb.strain] + ' — preferens till partnerns ' + NAME[cb.strain] + ' på lägsta nivå: avslut. Budet är tvingat (den sena cuen får inte passas) och kan ha 0 poäng; med utgångsintresse hade jag cue-bjudit.', en: '2' + SYMBOL[cb.strain] + ' — preference to partner\'s ' + NAME_EN[cb.strain] + ' at the lowest level: sign-off. The bid is forced (the late cuebid may not be passed) and can be 0 points; with game interest I would have cuebid.' })
    return null
  }
  const advCue = l.ours[0]?.bid === '3' + T
  if (call.seat === l.ink && n === 1) {
    if (advCue && call.bid === '3H') return R('sen cue: minimum efter cue', { sv: '3♥ — minimum (13–14 hp) som svar på partnerns cue. Säger inget om vilken högfärg som är bäst.', en: '3♥ — minimum (13–14 HCP) in answer to partner\'s cuebid. Says nothing about which major is better.' })
    if (advCue && call.bid === '3S') return R('sen cue: maximum efter cue', { sv: '3♠ — maximum (15+ hp) som svar på partnerns cue: utgångskrav, partnern väljer utgång i sin fit.', en: '3♠ — maximum (15+ HCP) in answer to partner\'s cuebid: game forcing, partner chooses game in the fit.' })
    if (!advCue && call.bid === 'P') return R('sen cue: passar avslutet', { sv: 'Pass — partnerns preferens var tvingad och kan vara 0 poäng.', en: 'Pass — partner\'s preference was forced and can be 0 points.' })
    return null
  }
  if (call.seat === l.adv && n === 2 && advCue) {
    if (call.bid === 'P') return R('sen cue: stannar efter cue', { sv: 'Pass — partnern visade minimum och budet ligger i min fit.', en: 'Pass — partner showed a minimum and the bid is in my fit.' })
    if (!cb || (cb.strain !== 'H' && cb.strain !== 'S')) return null
    return cb.level === 4
      ? R('sen cue: utgång efter cue', { sv: '4' + SYMBOL[cb.strain] + ' — utgång i min fit efter cuen.', en: '4' + SYMBOL[cb.strain] + ' — game in my fit after the cuebid.' })
      : R('sen cue: stannar efter cue', { sv: cb.level + SYMBOL[cb.strain] + ' — till spel: partnern visade minimum, och min fit är ' + NAME[cb.strain] + '.', en: cb.level + SYMBOL[cb.strain] + ' — to play: partner showed a minimum, and my fit is ' + NAME_EN[cb.strain] + '.' })
  }
  return null
}

/**
 * GERBER STÖRD AV ETT INKLIV (felrapport #194, ägarbeslut 2026-12-23, §6.4):
 * de kliver in på 4-läget direkt över vår Gerber-fråga. Svaret räknas från
 * inklivet — pass = 0 ess, X = 1, billigaste budet = 2, nästa steg = 3 — och
 * frågarens stopp/kungfråga läses som i ostörd Gerber. Samma läsare som
 * tabellraden *gerber-störd* (`gerber-stord.ts`).
 */
function interpretStordGerber(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const h = [...prior, call]
  const g = stordGerber(h, (i) => meaningOf(h, i).rule === 'Gerber')
  if (!g || g.ess === null) return null
  const sym = (b: string) => b.replace('NT', ' sang').replace('C', '♣').replace('D', '♦').replace('H', '♥').replace('S', '♠')
  const symEn = (b: string) => b.replace('C', '♣').replace('D', '♦').replace('H', '♥').replace('S', '♠')
  const ink = sym(g.inkliv)
  const at = prior.length - g.idx
  if (at === 2) {
    const n = g.ess
    const bud = n === 0 ? 'Pass' : n === 1 ? 'X' : sym(call.bid)
    const budEn = n === 0 ? 'Pass' : n === 1 ? 'X' : symEn(call.bid)
    const steg = `pass = 0 ess, X = 1, ${sym(g.svar[2])} = 2, ${sym(g.svar[3])} = 3`
    const stegEn = `Pass = 0 aces, X = 1, ${symEn(g.svar[2])} = 2, ${symEn(g.svar[3])} = 3`
    const inte = n === 0 ? ' Inte ett förslag att spela där — partnern bjuder vidare.' : n === 1 ? ' Inte en straffdubbling — partnern bjuder vidare.' : ''
    const inteEn = n === 0 ? ' Not a suggestion to play there — partner bids on.' : n === 1 ? ' Not a penalty double — partner bids on.' : ''
    return R('Gerber', {
      sv: `${bud} — svar på Gerber efter deras inkliv ${ink}: ${n} ess (${steg}).${inte}`,
      en: `${budEn} — answer to Gerber after their ${symEn(g.inkliv)} overcall: ${n} ${n === 1 ? 'ace' : 'aces'} (${stegEn}).${inteEn}`,
    })
  }
  if (at === 4 && call.seat === g.asker && g.efter.length === 1) {
    if (call.bid === '5C') return R('Gerber kungfråga', { sv: `5♣ — kungfråga (Gerber) efter ess-svaret. Partnern svarar 5♦ = 0/4 kungar, 5♥ = 1, 5♠ = 2, 5 sang = 3. Säger inget om klöver.`, en: `5♣ — king ask (Gerber) after the ace answer. Partner answers 5♦ = 0/4 kings, 5♥ = 1, 5♠ = 2, 5NT = 3. Says nothing about clubs.` })
    if (call.bid === '4NT' || call.bid === '5NT') return R('Gerber: stannar', { sv: `${sym(call.bid)} — stannar efter Gerber-svaret: två ess saknas. Till spel, ingen essfråga.`, en: `${call.bid} — stops after the Gerber answer: two aces are missing. To play, not an ace ask.` })
  }
  return null
}

/**
 * LÄGEN DÄR STÖRNINGEN INTE ÄNDRAR SYSTEMET (felrapporterna #137–#141,
 * 2026-12-08). Speglar besluten i tabellen genom samma läsare
 * (`stort-som-ostort.ts`):
 *  · 2♣–svar–(inkliv): öppnarens ostörda bud och allt därefter läses som ostört;
 *    X efter väntebudet 2♦ är §7.9-dubblingen.
 *  · vår 1NT där de dubblar efter öppnarens svar på Stayman/överföring: som ostört.
 *  · sang efter vår negativa dubbling: 4♣ = Gerber, 4NT = kvantitativt.
 *  · vårt 1NT-INKLIV: fortsättningen läses som efter en 1NT-öppning (systems on);
 *    balanseringens 11–14 har tre hp högre gränser.
 */
function interpretSomOstort(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || call.bid === 'P') return null
  const viÖppnade = SIDE[open.seat] === SIDE[call.seat]

  const l = viÖppnade ? inklivEfter2cSvar(prior) : null
  // 2♣–(inkliv)–pass–pass–öppnarens färg/2NT som ostört: allt därefter läses som
  // efter väntebudet 2♦ (felrapport #151 resten).
  const direkt = viÖppnade && !l ? stord2cSomOstord(prior) : null
  if (direkt) return deriveUndisturbed(call, direkt)
  if (l) {
    const ostörd = stord2cSomOstord([...prior, call])
    if (ostörd) return deriveUndisturbed(call, ostörd.slice(0, -1))
    if (l.svar === '2D') {
      const passat = prior.map((c, k) => (k === l.inkliv - 1 ? ({ seat: c.seat, bid: 'P' } as ResolvedCall) : c))
      return interpretStrong2cContested(call, passat)
    }
  }

  const utanX = viÖppnade && parseBid(call.bid) ? sangsvarXSomPass(prior) : null
  if (utanX) return deriveUndisturbed(call, utanX)

  const s = viÖppnade ? sangEfterNegativX(prior) : null
  if (s) {
    const bud = s.efter.filter((c) => c.bid !== 'P')
    const cb = parseBid(call.bid)
    if (bud.length === 0 && call.seat === s.dubblaren) {
      if (call.bid === '4C') return R('Gerber', { sv: `4♣ — Gerber: essfråga över partnerns sang. Partnern svarar 4♦ = 0/4 ess, 4♥ = 1, 4♠ = 2, 4NT = 3. Säger inget om klöver.`, en: `4♣ — Gerber: ace ask over partner's notrump. Partner answers 4♦ = 0/4 aces, 4♥ = 1, 4♠ = 2, 4NT = 3. Says nothing about clubs.` })
      if (call.bid === '4NT') return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan över partnerns sang: bjud 6 sang med mer än minimum, passa annars.`, en: `4NT — quantitative slam invitation over partner's notrump: bid 6NT with more than a minimum, otherwise pass.` })
    }
    if (cb && bud[0]?.bid === '4C' && bud[0].seat === s.dubblaren) {
      const svar = (vad: string, en: string): string | undefined => ({ D: `0 eller 4 ${vad}`, H: `1 ${en}`, S: `2 ${vad}`, NT: `3 ${vad}` } as Record<string, string>)[cb.strain]
      const ess = svar('ess', 'ess')
      const svarEn = (vad: string, en: string): string | undefined => ({ D: `0 or 4 ${vad}`, H: `1 ${en}`, S: `2 ${vad}`, NT: `3 ${vad}` } as Record<string, string>)[cb.strain]
      const essEn = svarEn('aces', 'ace')
      if (bud.length === 1 && cb.level === 4 && ess) return R('Gerber', { sv: `${B(cb)} — svar på Gerber: ${ess}. Säger inget om ${NAME[cb.strain]}.`, en: `${BE(cb)} — answer to Gerber: ${essEn}. Says nothing about ${NAME_EN[cb.strain]}.` })
      if (bud.length === 2 && call.bid === '4NT') return R('Gerber: stannar', { sv: `4 sang — stannar efter Gerber-svaret: två ess saknas. Till spel, ingen essfråga.`, en: `4NT — stops after the Gerber answer: two aces are missing. To play, not an ace ask.` })
      if (bud.length === 2 && call.bid === '5C') return R('Gerber kungfråga', { sv: `5♣ — kungfråga (Gerber) efter ess-svaret. Partnern svarar 5♦ = 0/4 kungar, 5♥ = 1, 5♠ = 2, 5 sang = 3. Säger inget om klöver.`, en: `5♣ — king ask (Gerber) after the ace answer. Partner answers 5♦ = 0/4 kings, 5♥ = 1, 5♠ = 2, 5NT = 3. Says nothing about clubs.` })
      const kungar = svar('kungar', 'kung')
      const kungarEn = svarEn('kings', 'king')
      if (bud.length === 3 && bud[2].bid === '5C' && cb.level === 5 && kungar) return R('Gerber kungfråga', { sv: `${B(cb)} — svar på Gerbers kungfråga: ${kungar}. Säger inget om ${NAME[cb.strain]}.`, en: `${BE(cb)} — answer to Gerber's king ask: ${kungarEn}. Says nothing about ${NAME_EN[cb.strain]}.` })
    }
  }

  // Vårt naturliga 1NT-inkliv över deras 1-läges färgöppning: vår sidas första
  // aktion, och sedan dess bara pass eller X från dem.
  if (!viÖppnade && open.cb.level === 1 && open.cb.strain !== 'NT' && parseBid(call.bid)) {
    const k = prior.findIndex((c) => SIDE[c.seat] === SIDE[call.seat] && c.bid !== 'P')
    if (k < 0 || prior[k].bid !== '1NT') return null
    const efter = prior.slice(k)
    const öppningen = prior.findIndex((c) => c.bid !== 'P')
    if (prior.slice(öppningen + 1, k).some((c) => c.bid !== 'P')) return null
    if (efter.some((c) => SIDE[c.seat] !== SIDE[call.seat] && c.bid !== 'P' && c.bid !== 'X') || efter[1]?.bid === 'X') return null
    const våra = efter.filter((c) => SIDE[c.seat] === SIDE[call.seat] && c.bid !== 'P')
    // Första svaret på 2-läget läses redan av sangsystemet i `interpretContractBidRaw`.
    if (våra.length === 1 && !/^(2NT|3[CDHS]|3NT)$/.test(call.bid)) return null
    const d = deriveUndisturbed(call, efter.map((c) => (c.bid === 'X' ? ({ seat: c.seat, bid: 'P' } as ResolvedCall) : c)))
    if (k !== öppningen + 3) return d
    // Balanseringens 1NT (11–14): samma texter med balanseringens gränser, på varje språk.
    return medText(d, (text, sprak) => sprak === 'sv'
      ? text.replace('8–9 hp', '11–12 hp').replace('16–17 hp', '13–14 hp').replace('15–17', '11–14')
      : text.replace('8–9 HCP', '11–12 HCP').replace('16–17 HCP', '13–14 HCP').replace('15–17', '11–14'))
  }
  return null
}

/**
 * KRAVPASS (felrapport #155, ägarbeslut 2026-12-16, §7.10): vi öppnade och bjöd
 * utgång frivilligt, de bjuder över. Pass i första hand är krav, X är straff,
 * och sista hand passar aldrig.
 */
function interpretKravpass(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const l = kravpassLäge(prior, call.seat)
  if (!l) return null
  const their = `${l.their.level}${SYMBOL[l.their.bid.slice(1)]}`
  const namn = NAME[l.their.bid.slice(1)]
  const namnEn = NAME_EN[l.their.bid.slice(1)]
  if (call.bid === 'P') {
    if (l.roll !== 'första') return null
    return R('kravpass', { sv: `Pass över deras ${their} — KRAV: vi bjöd utgång frivilligt, så vi passar aldrig ut dem odubblade. Visar korthet i ${namn} och lämnar valet till partnern: dubbla eller bjuda vidare.`, en: `Pass over their ${their} — FORCING: we bid game voluntarily, so we never pass them out undoubled. Shows shortness in ${namnEn} and leaves the choice to partner: double or bid on.` }, 'krav-1-rond')
  }
  if (call.bid === 'X') {
    return l.roll === 'första'
      ? R('kravpass: straffdubbling', { sv: `Straffdubbling av deras ${their} — vi bjöd utgång frivilligt och de bjuder över: minst två kort i ${namn} och inget som talar för att bjuda högre.`, en: `Penalty double of their ${their} — we bid game voluntarily and they bid on: at least two cards in ${namnEn} and nothing that suggests bidding higher.` })
      : R('kravpass: straffdubbling', { sv: `Straffdubbling av deras ${their} — partnerns pass var krav och jag har inget extra att bjuda vidare på. Vi passar aldrig ut dem odubblade.`, en: `Penalty double of their ${their} — partner's pass was forcing and I have nothing extra to bid on with. We never pass them out undoubled.` })
  }
  const cb = parseBid(call.bid)
  if (!cb || !l.trumf || cb.strain !== l.utgång.slice(1) || cb.level !== 5) return null
  return R('kravpass: bjuder vidare', { sv: `${cb.level}${SYMBOL[cb.strain]} över deras ${their} — vill spela högre: extra längd i ${NAME[cb.strain]} och korthet i ${namn}.`, en: `${cb.level}${SYMBOL[cb.strain]} over their ${their} — wants to play higher: extra length in ${NAME_EN[cb.strain]} and shortness in ${namnEn}.` })
}

/**
 * EFTER VÅRT STRAFFPASS (felrapport #187, ägarbeslut 2026-12-22, §5.9): vår
 * dubbling stod för straff och de flyr till en ny färg t.o.m. 3-läget. X är
 * straff, pass i första hand är krav och sista hand passar aldrig.
 */
function interpretEfterStraffpass(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const l = efterStraffpassLäge(prior, call.seat)
  if (!l) return null
  const their = `${l.their.level}${SYMBOL[l.their.strain]}`
  const namn = NAME[l.their.strain]
  const namnEn = NAME_EN[l.their.strain]
  if (call.bid === 'P') {
    if (l.roll !== 'första') return null
    return R('efter straffpass: kravpass', { sv: `Pass över deras ${their} — KRAV: vi lät vår dubbling stå för straff, så de spelar aldrig odubblat. För lite i ${namn} för att dubbla själv; partnern dubblar eller bjuder.`, en: `Pass over their ${their} — FORCING: we left our double in for penalty, so they never play undoubled. Too little in ${namnEn} to double myself; partner doubles or bids.` }, 'krav-1-rond')
  }
  if (call.bid === 'X') {
    return l.roll === 'första'
      ? R('efter straffpass: straffdubbling', { sv: `Straffdubbling av deras ${their} — vi lät vår förra dubbling stå för straff och de flyr: fyra kort i ${namn}, eller tre med två honnörer.`, en: `Penalty double of their ${their} — we left our previous double in for penalty and they run: four cards in ${namnEn}, or three with two honors.` })
      : R('efter straffpass: straffdubbling', { sv: `Straffdubbling av deras ${their} — partnerns pass var krav. Oftast tre eller fler kort i ${namn}; de spelar aldrig odubblat.`, en: `Penalty double of their ${their} — partner's pass was forcing. Usually three or more cards in ${namnEn}; they never play undoubled.` })
  }
  const cb = parseBid(call.bid)
  if (!cb || cb.strain === 'NT' || cb.level > 3) return null
  return l.roll === 'första'
    ? R('efter straffpass: bjuder egen färg', { sv: `${cb.level}${SYMBOL[cb.strain]} över deras ${their} — vill hellre spela än försvara: 6+ ${NAME[cb.strain]} och högst singel i ${namn}.`, en: `${cb.level}${SYMBOL[cb.strain]} over their ${their} — would rather play than defend: 6+ ${NAME_EN[cb.strain]} and at most a singleton in ${namnEn}.` })
    : R('efter straffpass: bjuder i stället för att dubbla', { sv: `${cb.level}${SYMBOL[cb.strain]} över deras ${their} — partnerns pass var krav: högst två kort i ${namn}, så jag bjuder i stället för att dubbla (preferens till partnerns färg eller egen femkortsfärg).`, en: `${cb.level}${SYMBOL[cb.strain]} over their ${their} — partner's pass was forcing: at most two cards in ${namnEn}, so I bid instead of doubling (preference to partner's suit or a five-card suit of my own).` })
}

function deriveMeaning(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation {
  const stordG = interpretStordGerber(call, prior)
  if (stordG) return stordG
  const kravpass = interpretKravpass(call, prior)
  if (kravpass) return kravpass
  const efterStraffpass = interpretEfterStraffpass(call, prior)
  if (efterStraffpass) return efterStraffpass
  const senCue = interpretSenCue(call, prior)
  if (senCue) return senCue
  const michaels = interpretMichaelsContinuation(call, prior)
  if (michaels) return michaels
  const ovanlig = interpretUnusual2NTContinuation(call, prior)
  if (ovanlig) return ovanlig
  const hopp = interpretJumpOvercallAdvance(call, prior)
  if (hopp) return hopp
  const disturbed = interpretDisturbedTransfer(call, prior)
  if (disturbed) return disturbed
  const transferPref = interpretTransferPreference(call, prior)
  if (transferPref) return transferPref
  const dubbladT = interpretDubbladÖverföring(call, prior)
  if (dubbladT) return dubbladT
  const hfSvar = interpretMajorAnswerToOpenersDouble(call, prior)
  if (hfSvar) return hfSvar
  const starkX = interpretStrongDoublerRebid(call, prior)
  if (starkX) return starkX
  const stort2nt = interpretOur2NTContested(call, prior)
  if (stort2nt) return stort2nt
  const contested = interpretOur1NTContested(call, prior)
  if (contested) return contested
  const weakTwo = interpretOurWeakTwoContested(call, prior)
  if (weakTwo) return weakTwo
  const adv3 = interpretAdvanceOver3LevelOvercall(call, prior)
  if (adv3) return adv3
  const somOstört = interpretSomOstort(call, prior)
  if (somOstört) return somOstört
  const stort2c = interpretStrong2cContested(call, prior)
  if (stort2c) return stort2c
  const inverterad = interpretInvertedContested(call, prior)
  if (inverterad) return inverterad
  return deriveUndisturbed(call, prior)
}

/**
 * STÖRD INVERTERAD LÅGFÄRGSHÖJNING (felrapport #129, ägarstruktur 2026-11-22,
 * §4.2): 1m–2m (inverterad, krav)–(färginkliv på 2-läget). Öppnarens pass är
 * KRAV och frågar efter stopp, dubblingen är samma hand med mer styrka (inte
 * straff), sang lovar stopp, 3 i deras färg är utgångskrav och ett hopp i ny
 * färg är ett kontrollbud. Svararen passar aldrig öppnarens pass eller X.
 * Speglar `inverted-minor-contested.ts`.
 */
function interpretInvertedContested(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || (open.cb.strain !== 'C' && open.cb.strain !== 'D')) return null
  if (SIDE[open.seat] !== SIDE[call.seat]) return null
  const m = open.cb.strain
  const h = prior.findIndex((c, i) => i > prior.findIndex((x) => parseBid(x.bid)) && c.seat === PARTNER[open.seat] && c.bid !== 'P')
  if (h < 0 || prior[h].bid !== `2${m}`) return null
  if (prior.slice(0, h).some((c) => SIDE[c.seat] !== SIDE[open.seat] && c.bid !== 'P')) return null
  const inkliv = prior[h + 1]
  const tb = inkliv ? parseBid(inkliv.bid) : null
  if (!tb || tb.level !== 2 || tb.strain === 'NT') return null
  if (meaningOf(prior, h).rule !== 'inverterad minor') return null
  const efter = prior.slice(h + 2)
  const their = `2${SYMBOL[tb.strain]}`
  const mNamn = NAME[m]
  const mNamnEn = NAME_EN[m]
  const dNamn = NAME[tb.strain]
  const dNamnEn = NAME_EN[tb.strain]
  const cb = parseBid(call.bid)
  // Öppnarens tur direkt över inklivet.
  if (efter.length === 0 && call.seat === open.seat) {
    if (call.bid === 'P') return R('störd inverterad: pass', { sv: `Pass över deras ${their} — KRAV: minimum (12–13) utan stopp i ${dNamn}, utan ny fyrkortsfärg och utan femte ${mNamn}. Frågar partnern: har du stopp bjuder vi sang, annars 3${SYMBOL[m]}.`, en: `Pass over their ${their} — FORCING: minimum (12–13) without a stopper in ${dNamnEn}, without a new four-card suit and without a fifth ${NAME1_EN[m]}. Asks partner: with a stopper we bid notrump, otherwise 3${SYMBOL[m]}.` })
    if (call.bid === 'X') return R('störd inverterad: dubbling', { sv: `Dubbling av deras ${their} — inte straff: 14–15 hp utan stopp i ${dNamn}, utan ny fyrkortsfärg och utan femte ${mNamn}. Frågar partnern efter stopp.`, en: `Double of their ${their} — not penalty: 14–15 HCP without a stopper in ${dNamnEn}, without a new four-card suit and without a fifth ${NAME1_EN[m]}. Asks partner for a stopper.` })
    if (!cb) return null
    if (cb.strain === 'NT') return R('störd inverterad: sang', { sv: cb.level === 2 ? `2 sang — stopp i deras ${dNamn}, 12–15 hp.` : `3 sang — stopp i deras ${dNamn}, 16+ hp.`, en: cb.level === 2 ? `2NT — stopper in their ${dNamnEn}, 12–15 HCP.` : `3NT — stopper in their ${dNamnEn}, 16+ HCP.` }, cb.level >= 3 ? 'avslut' : undefined)
    if (cb.strain === tb.strain) return cb.level === 3 ? R('störd inverterad: utgångskrav', { sv: `3${SYMBOL[tb.strain]} i deras färg — utgångskrav: 16+ hp och 5+ ${mNamn}.`, en: `3${SYMBOL[tb.strain]} in their suit — game forcing: 16+ HCP and 5+ ${mNamnEn}.` }) : null
    if (cb.strain === m) return cb.level === 3 ? R('störd inverterad: minimum', { sv: `3${SYMBOL[m]} — fem ${mNamn}, 12–15 hp, ingen stopp i ${dNamn}. Ej krav.`, en: `3${SYMBOL[m]} — five ${mNamnEn}, 12–15 HCP, no stopper in ${dNamnEn}. Non-forcing.` }) : null
    const order = ['C', 'D', 'H', 'S']
    const billigast = order.indexOf(cb.strain) > order.indexOf(tb.strain) ? 2 : 3
    if (cb.level > billigast) return R('störd inverterad: kontrollhopp', { sv: `Hopp till ${cb.level}${SYMBOL[cb.strain]} — kontrollbud (kort ${NAME[cb.strain]}): 16+ hp och lång ${mNamn}, slamintresse. Sang ser inte ut som slutbudet.`, en: `Jump to ${cb.level}${SYMBOL[cb.strain]} — control bid (short ${NAME_EN[cb.strain]}): 16+ HCP and long ${mNamnEn}, slam interest. Notrump doesn't look like the final contract.` })
    return R('störd inverterad: ny färg', { sv: `${cb.level}${SYMBOL[cb.strain]} — naturlig fyrkortsfärg bredvid fem ${mNamn}, ingen stopp i ${dNamn}. Krav en rond.`, en: `${cb.level}${SYMBOL[cb.strain]} — natural four-card suit alongside five ${mNamnEn}, no stopper in ${dNamnEn}. Forcing one round.` })
  }
  // Efter öppnarens kontrollhopp: svararens kontrollbud / 5m, öppnarens 5m.
  const hoppCb = efter.length >= 2 ? parseBid(efter[0].bid) : null
  const varHopp = !!hoppCb && hoppCb.strain !== 'NT' && hoppCb.strain !== m && hoppCb.strain !== tb.strain &&
    hoppCb.level > (['C', 'D', 'H', 'S'].indexOf(hoppCb.strain) > ['C', 'D', 'H', 'S'].indexOf(tb.strain) ? 2 : 3)
  if (varHopp && efter[1].bid === 'P' && cb) {
    if (efter.length === 2 && call.seat === PARTNER[open.seat]) {
      if (cb.strain === m && cb.level === 5) return R('svar på kontrollhopp: ingen kontroll', { sv: `5${SYMBOL[m]} — ingen kontroll att visa efter partnerns kontrollhopp. Slutbud.`, en: `5${SYMBOL[m]} — no control to show after partner's control jump. Sign-off.` })
      if (cb.strain !== 'NT' && cb.strain !== m && cb.strain !== hoppCb!.strain && (cb.level === 4 || (cb.level === 5 && ['C', 'D', 'H', 'S'].indexOf(cb.strain) < ['C', 'D', 'H', 'S'].indexOf(m)))) {
        return R('svar på kontrollhopp: kontrollbud', { sv: `${cb.level}${SYMBOL[cb.strain]} — kontrollbud: ess, kung eller kortfärg i ${NAME[cb.strain]}. Svar på partnerns kontrollhopp, ${mNamn} är trumf.`, en: `${cb.level}${SYMBOL[cb.strain]} — control bid: ace, king or shortness in ${NAME_EN[cb.strain]}. Answer to partner's control jump, ${mNamnEn} are trumps.` })
      }
      return null
    }
    if (efter.length === 4 && call.seat === open.seat && efter[3].bid === 'P' && cb.strain === m && cb.level === 5) {
      return R('efter kontrollsvaret: stannar i utgång', { sv: `5${SYMBOL[m]} — en färg saknar kontroll, ingen slam. Slutbud.`, en: `5${SYMBOL[m]} — one suit lacks a control, no slam. Sign-off.` })
    }
    return null
  }
  // Svararen efter öppnarens nya färg (krav en rond): höjning med fyra kort.
  const e0 = efter.length >= 1 ? parseBid(efter[0].bid) : null
  const nyFärg = !!e0 && e0.strain !== 'NT' && e0.strain !== tb.strain && e0.strain !== m
    && e0.level === (['C', 'D', 'H', 'S'].indexOf(e0.strain) > ['C', 'D', 'H', 'S'].indexOf(tb.strain) ? 2 : 3)
  if (nyFärg && e0 && cb && efter.length === 2 && call.seat === PARTNER[open.seat] && efter[1].bid === 'P' && cb.strain === e0.strain) {
    return R('störd inverterad: svararen stöder nya färgen', { sv: cb.level >= 4 && (cb.strain === 'H' || cb.strain === 'S')
      ? `${cb.level}${SYMBOL[cb.strain]} — fyra kort i partnerns nya färg och 13+ hp: utgång.`
      : `${cb.level}${SYMBOL[cb.strain]} — fyra kort i partnerns nya färg, 10–12 hp. Ej krav.`, en: cb.level >= 4 && (cb.strain === 'H' || cb.strain === 'S')
      ? `${cb.level}${SYMBOL[cb.strain]} — four cards in partner's new suit and 13+ HCP: game.`
      : `${cb.level}${SYMBOL[cb.strain]} — four cards in partner's new suit, 10–12 HCP. Non-forcing.` }, cb.level >= 4 ? 'avslut' : undefined)
  }
  // Svararen efter öppnarens pass/X eller nya färg (motståndaren passade).
  if (efter.length === 2 && call.seat === PARTNER[open.seat] && (efter[0].bid === 'P' || efter[0].bid === 'X' || nyFärg) && efter[1].bid === 'P') {
    if (!cb) return null
    const fråga = efter[0].bid === 'P' ? 'pass' : efter[0].bid === 'X' ? 'dubbling' : 'nya färg'
    const frågaEn = efter[0].bid === 'P' ? 'pass' : efter[0].bid === 'X' ? 'double' : 'new suit'
    if (cb.strain === 'NT' && cb.level <= 3) return R('störd inverterad: svararen med stopp', { sv: cb.level === 2 ? `2 sang — svar på partnerns ${fråga}: stopp i ${dNamn}, 10–12 hp.` : `3 sang — svar på partnerns ${fråga}: stopp i ${dNamn}, 13+ hp.`, en: cb.level === 2 ? `2NT — answer to partner's ${frågaEn}: stopper in ${dNamnEn}, 10–12 HCP.` : `3NT — answer to partner's ${frågaEn}: stopper in ${dNamnEn}, 13+ HCP.` }, cb.level >= 3 ? 'avslut' : undefined)
    if (cb.strain === tb.strain && cb.level === 3) return R('störd inverterad: svararen utan stopp (13+)', { sv: `3${SYMBOL[tb.strain]} i deras färg — svar på partnerns ${fråga}: ingen stopp i ${dNamn}, men 13+ hp. Utgångskrav.`, en: `3${SYMBOL[tb.strain]} in their suit — answer to partner's ${frågaEn}: no stopper in ${dNamnEn}, but 13+ HCP. Game forcing.` })
    if (cb.strain === m && cb.level === 3) return R('störd inverterad: svararen utan stopp (minimum)', { sv: `3${SYMBOL[m]} — svar på partnerns ${fråga}: ingen stopp i ${dNamn} och minimum (10–12). Ej krav.`, en: `3${SYMBOL[m]} — answer to partner's ${frågaEn}: no stopper in ${dNamnEn} and a minimum (10–12). Non-forcing.` })
    return null
  }
  // Utgångskravet står: jag bjöd 3 i deras färg, partnern svarade 4m → 5m.
  if (call.bid === `5${m}` && efter.length >= 4) {
    const e = efter.length
    if (efter[e - 1].bid === 'P' && efter[e - 2].bid === `4${m}` && efter[e - 3].bid === 'P' && efter[e - 4].bid === `3${tb.strain}` && efter[e - 4].seat === call.seat) {
      return R('störd inverterad: utgång efter utgångskravet', { sv: `5${SYMBOL[m]} — utgång: budet i deras färg var utgångskrav och partnerns 4${SYMBOL[m]} nekade stopp i ${dNamn}.`, en: `5${SYMBOL[m]} — game: the bid in their suit was game forcing and partner's 4${SYMBOL[m]} denied a stopper in ${dNamnEn}.` })
    }
  }
  // Öppnarens tredje tur efter svararens 2NT / 3m.
  if (efter.length === 4 && call.seat === open.seat && (efter[0].bid === 'P' || efter[0].bid === 'X') && efter[1].bid === 'P' && efter[3].bid === 'P' && (efter[2].bid === '2NT' || efter[2].bid === `3${m}`)) {
    if (call.bid === '3NT' && efter[2].bid === '2NT') return R('störd inverterad: öppnaren höjer sangen', { sv: '3 sang — öppnaren höjer partnerns 2 sang till utgång.', en: '3NT — opener raises partner\'s 2NT to game.' })
    if (call.bid === 'P') return R('störd inverterad: öppnaren passar', { sv: efter[2].bid === '2NT' ? 'Pass — minimum mot partnerns 2 sang (10–12 med stopp).' : `Pass — 3${SYMBOL[m]} står: ingen stopp och inga extra värden.`, en: efter[2].bid === '2NT' ? 'Pass — minimum opposite partner\'s 2NT (10–12 with a stopper).' : `Pass — 3${SYMBOL[m]} stands: no stopper and no extra values.` })
  }
  return null
}

/**
 * STÖRD STARK 2♣ (felrapport #127, ägarbeslut 2026-11-15, §7.9): de klev in i
 * en färg över vår 2♣ och svararen passade. Öppnaren passar aldrig ut inklivet:
 * färg = naturlig 5+, sang = jämn hand med stopp, X = tvingar partnern att
 * bjuda. Svararens bud på den dubblingen lovar ingenting. Förr lästes buden
 * som en vanlig 1-lägesöppnares ("återöppningsdubbling", "2NT 18–19", "4+ kort").
 */
function interpretStrong2cContested(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 2 || open.cb.strain !== 'C' || SIDE[open.seat] !== SIDE[call.seat]) return null
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[call.seat] && c.bid !== 'P')
  const theirs = prior.filter((c) => SIDE[c.seat] !== SIDE[call.seat] && parseBid(c.bid))
  const last = theirs[theirs.length - 1]
  const tb = last ? parseBid(last.bid) : null
  if (!tb || tb.strain === 'NT' || tb.level > 4) return null
  const their = `${tb.level}${SYMBOL[tb.strain]}`
  // Svararens FÖRSTA tur direkt över inklivet (ägarbeslut 2026-12-16, skola 1):
  // pass = svag eller väntande · X = straff · sang = positivt med stopp.
  if (call.seat === PARTNER[open.seat] && ours.length === 1 && theirs.length === 1 && prior.length === prior.indexOf(last) + 1 && prior.indexOf(last) === prior.findIndex((c) => c.bid !== 'P') + 1) {
    if (call.bid === 'P') return R('stört 2♣: svararens pass', { sv: `Pass över deras ${their} — svag hand eller inget bra bud (ingen femkortsfärg med 8+ och ingen sang med stopp). Partnern passar aldrig ut inklivet, så passet är inget slutbud.`, en: `Pass over their ${their} — a weak hand or no good bid (no five-card suit with 8+ and no notrump bid with a stopper). Partner never passes out the overcall, so the pass does not end the auction.` })
    if (call.bid === 'X') return R('stört 2♣: straffdubbling', { sv: `Straffdubbling av deras ${their} — längd och honnörer i ${NAME[tb.strain]} (minst fyra kort med två honnörer). Partnern låter den normalt stå.`, en: `Penalty double of their ${their} — length and honors in ${NAME_EN[tb.strain]} (at least four cards with two honors). Partner normally leaves it in.` })
    const cb = parseBid(call.bid)
    if (cb && cb.strain === 'NT') return R('stört 2♣: svararens sang', { sv: `${cb.level} sang över deras ${their} — naturligt och positivt: 8+ hp, jämn hand med stopp i ${NAME[tb.strain]}. Utgångskrav.`, en: `${cb.level}NT over their ${their} — natural and positive: 8+ HCP, balanced with a stopper in ${NAME_EN[tb.strain]}. Game forcing.` }, 'utgangskrav')
    return null
  }
  // Öppnarens andra tur: bara 2♣ från vår sida hittills, pass på deras bud.
  if (call.seat === open.seat && ours.length === 1 && prior.filter((c) => c.seat === open.seat).length === 1) {
    if (prior.slice(prior.indexOf(last) + 1).some((c) => c.bid !== 'P')) return null
    if (call.bid === 'P') return null
    if (call.bid === 'X') return R('stört 2♣: dubbling', { sv: `Dubbling — 2♣-öppnaren passar aldrig ut deras ${their}: stark hand utan lång färg och utan sang att bjuda. Tvingar partnern att bjuda sin längsta färg.`, en: `Double — the 2♣ opener never passes out their ${their}: strong hand without a long suit and without a notrump bid available. Forces partner to bid the longest suit.` })
    const cb = parseBid(call.bid)
    if (!cb) return null
    if (cb.strain === 'NT') return R('stört 2♣: sang', { sv: `${cb.level} sang — 2♣-öppnaren passar aldrig ut deras ${their}: stark jämn hand (22+) med stopp i ${NAME[tb.strain]}. Naturligt.`, en: `${cb.level}NT — the 2♣ opener never passes out their ${their}: strong balanced hand (22+) with a stopper in ${NAME_EN[tb.strain]}. Natural.` })
    if (cb.strain === tb.strain) return null
    return R('stört 2♣: egen färg', { sv: `${cb.level}${SYMBOL[cb.strain]} — 2♣-öppnaren passar aldrig ut deras ${their}: naturligt, 5+ ${NAME[cb.strain]} i den starka handen. Krav för en rond.`, en: `${cb.level}${SYMBOL[cb.strain]} — the 2♣ opener never passes out their ${their}: natural, 5+ ${NAME_EN[cb.strain]} in the strong hand. Forcing for one round.` }, 'krav-1-rond')
  }
  // Svararens tvingade bud på öppnarens dubbling.
  if (call.seat === PARTNER[open.seat] && ours.length === 2 && ours[1].seat === open.seat && ours[1].bid === 'X' && !prior.some((c) => c.seat === call.seat && c.bid !== 'P')) {
    const cb = parseBid(call.bid)
    if (!cb || cb.strain === 'NT' || cb.strain === tb.strain) return null
    return R('svar på 2♣-öppnarens dubbling', { sv: `${cb.level}${SYMBOL[cb.strain]} — tvingat svar på 2♣-öppnarens dubbling: längsta färgen, lovar ingenting (kan vara noll poäng).`, en: `${cb.level}${SYMBOL[cb.strain]} — forced answer to the 2♣ opener's double: longest suit, promises nothing (can be zero points).` })
  }
  return null
}

/**
 * Advancern över partnerns 3-LÄGESINKLIV (ej hopp) över deras svaga tvåa, och
 * inklivarens svar (ägarbeslut 2026-09-25): ny färg = naturlig 5+, 12+, avslag
 * från partnerns färg; inklivaren bjuder 3NT med stopp / utgång med 3-korts stöd.
 */
function interpretAdvanceOver3LevelOvercall(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 2 || open.cb.strain === 'C' || open.cb.strain === 'NT' || SIDE[open.seat] === SIDE[call.seat]) return null
  const theirs = prior.filter((c) => SIDE[c.seat] !== SIDE[call.seat] && c.bid !== 'P')
  if (theirs.length !== 1) return null
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[call.seat] && c.bid !== 'P')
  const ov = ours[0] ? parseBid(ours[0].bid) : null
  if (!ov || ov.strain === 'NT' || ov.level !== 3) return null
  const order = ['C', 'D', 'H', 'S']
  if (order.indexOf(ov.strain) > order.indexOf(open.cb.strain)) return null // hopp, inte lägsta nivå
  const cb = parseBid(call.bid)
  if (!cb || cb.strain === 'NT' && ours.length === 1) return null
  const tname = NAME[open.cb.strain]
  const tnameEn = NAME_EN[open.cb.strain]
  if (ours.length === 1 && ours[0].seat === PARTNER[call.seat]) {
    if (cb.strain === 'NT' || cb.strain === ov.strain || cb.strain === open.cb.strain) return null
    return R('advance 3-lägesinkliv: ny färg', { sv: `${cb.level}${SYMBOL[cb.strain]} — naturligt mot partnerns 3-lägesinkliv: ${cb.level >= 4 ? '6+' : '5+'} ${NAME[cb.strain]}, 12+ hp, avslag från partnerns ${NAME[ov.strain]} (högst 2 kort). Partnern bjuder 3NT med stopp i ${tname} eller utgång med 3-korts stöd.`, en: `${cb.level}${SYMBOL[cb.strain]} — natural opposite partner's three-level overcall: ${cb.level >= 4 ? '6+' : '5+'} ${NAME_EN[cb.strain]}, 12+ HCP, a misfit for partner's ${NAME_EN[ov.strain]} (at most 2 cards). Partner bids 3NT with a stopper in ${tnameEn} or game with 3-card support.` })
  }
  if (ours.length === 2 && ours[0].seat === call.seat && ours[1].seat === PARTNER[call.seat]) {
    const adv = parseBid(ours[1].bid)
    if (!adv || adv.strain === 'NT' || adv.strain === ov.strain) return null
    if (cb.strain === 'NT' && cb.level === 3) return R('advance 3-lägesinkliv: svar', { sv: `3 sang — stopp i deras ${tname} mot partnerns naturliga ${NAME[adv.strain]}; till spel.`, en: `3NT — stopper in their ${tnameEn} opposite partner's natural ${NAME_EN[adv.strain]}; to play.` })
    if (cb.strain === adv.strain) return R('advance 3-lägesinkliv: svar', { sv: `${cb.level}${SYMBOL[cb.strain]} — 3+ stöd i partnerns ${NAME[adv.strain]}: utgång.`, en: `${cb.level}${SYMBOL[cb.strain]} — 3+ support for partner's ${NAME_EN[adv.strain]}: game.` })
    if (cb.strain === ov.strain) return R('advance 3-lägesinkliv: svar', { sv: `${cb.level}${SYMBOL[cb.strain]} — rebjuder egen färg (6+): inget stopp i ${tname}, inget stöd.`, en: `${cb.level}${SYMBOL[cb.strain]} — rebids own suit (6+): no stopper in ${tnameEn}, no support.` })
  }
  return null
}

/**
 * VÅR SVAGA TVÅA + DERAS FÄRGINKLIV (ägarens struktur 2026-09-25, §7.8 b):
 * 2NT = Ogust (systems on, krav) · 3NT = till spel 18+ med stopp · ny färg = 5+,
 * 12+, förnekar 2-korts stöd, krav 1 rond · X av deras 3-lägesbud = straff.
 * Cue i deras färg läses av cue-grenen (stark höjning). Senare bud (Ogust-svaret,
 * placeringen) VIRTUALISERAS: deras inkliv → pass, ostörda tolkaren läser resten.
 */
function interpretOurWeakTwoContested(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 2 || open.cb.strain === 'C' || open.cb.strain === 'NT' || SIDE[open.seat] !== SIDE[call.seat]) return null
  const theirs = prior.filter((c) => SIDE[c.seat] !== SIDE[call.seat] && c.bid !== 'P')
  if (theirs.length !== 1) return null
  const ov = parseBid(theirs[0].bid)
  if (!ov || ov.strain === 'NT') return null // bara ett färginkliv (ingen X)
  if (call.bid === 'P' || call.bid === 'XX') return null
  // Vår sidas KONTRAKTSBUD (en egen X räknas inte som bud här).
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[call.seat] && !!parseBid(c.bid))
  if (ours.some((c) => parseBid(c.bid)?.strain === ov.strain)) return null // cue-sekvens → cue-grenen
  const responder = PARTNER[open.seat]
  const wname = NAME[open.cb.strain]
  const wnameEn = NAME_EN[open.cb.strain]
  const tname = NAME[ov.strain]
  const tnameEn = NAME_EN[ov.strain]
  const unbid = ['S', 'H', 'D', 'C'].filter((s) => s !== open.cb.strain && s !== ov.strain)
  if (call.bid === 'X') {
    if (call.seat === responder && ov.level >= 3 && prior[prior.length - 1].seat !== call.seat) {
      return T({ text: { sv: `Dubbling av deras ${ov.level}${SYMBOL[ov.strain]} — STRAFF: trumfstack i ${tname} och styrka efter partnerns svaga tvåa (dubbling på 3-läget är straff). Partnern får passa.`, en: `Double of their ${ov.level}${SYMBOL[ov.strain]} — PENALTY: trump stack in ${tnameEn} and strength after partner's weak two (a double at the three level is penalty). Partner may pass.` }, confidence: 'trolig', rule: 'straffdubbling', forcing: 'ej-krav' })
    }
    // Deras 2-lägesinkliv (ägarbeslut 2026-09-25): upplysning — de två objudna
    // färgerna lika långa (minst 4-4), förnekar partnerns färg helt.
    if (call.seat === responder && ov.level === 2 && ours.length === 1 && !prior.some((c) => c.seat === call.seat && c.bid === 'P' && prior.indexOf(c) > prior.indexOf(theirs[0]))) {
      return R('negativ dubbling', { sv: `Upplysningsdubbling — ${NAME[unbid[0]]} och ${NAME[unbid[1]]} lika långa (minst 4-4), högst 1 kort i partnerns ${wname}, 10+ hp; partnern bjuder sin längsta av dem. Krav.`, en: `Takeout double — ${NAME_EN[unbid[0]]} and ${NAME_EN[unbid[1]]} of equal length (at least 4-4), at most 1 card in partner's ${wnameEn}, 10+ HCP; partner bids the longer of them. Forcing.` })
    }
    return null
  }
  const cb = parseBid(call.bid)
  if (!cb) return null
  // Öppnarens svar på partnerns upplysningsdubbling: längsta objudna färgen.
  const lastOurs = [...prior].reverse().find((c) => SIDE[c.seat] === SIDE[call.seat] && c.bid !== 'P')
  if (call.seat === open.seat && ours.length === 1 && lastOurs?.bid === 'X' && ov.level === 2 && call.bid === '2NT') {
    return R('svar på negativ dubbling: 2NT', { sv: `2 sang — svar på partnerns upplysningsdubbling: högst två kort i både ${NAME[unbid[0]]} och ${NAME[unbid[1]]}, men stopp i deras ${tname}. Naturligt, ej krav (svag tvåa, 6–11 hp).`, en: `2NT — answer to partner's takeout double: at most two cards in both ${NAME_EN[unbid[0]]} and ${NAME_EN[unbid[1]]}, but a stopper in their ${tnameEn}. Natural, non-forcing (weak two, 6–11 HCP).` })
  }
  if (call.seat === open.seat && ours.length === 1 && lastOurs?.bid === 'X' && ov.level === 2 && cb.strain === open.cb.strain && cb.level === 3) {
    return R('svar på negativ dubbling: egen färg', { sv: `3${SYMBOL[cb.strain]} — svar på partnerns upplysningsdubbling: högst två kort i både ${NAME[unbid[0]]} och ${NAME[unbid[1]]} och inget stopp i deras ${tname}; bjuder om sin egen färg. Ej krav.`, en: `3${SYMBOL[cb.strain]} — answer to partner's takeout double: at most two cards in both ${NAME_EN[unbid[0]]} and ${NAME_EN[unbid[1]]} and no stopper in their ${tnameEn}; rebids the suit. Non-forcing.` })
  }
  if (call.seat === responder && ours.length === 2 && ours[1].bid === '2NT' && ours[1].seat === open.seat && ov.level === 2 && cb.level === 3 && unbid.includes(cb.strain) && prior.some((c) => c.seat === responder && c.bid === 'X')) {
    return R('negativ-dubblaren tar ut 2NT', { sv: `3${SYMBOL[cb.strain]} — tar ut partnerns 2 sang: minst fem ${NAME[cb.strain]}. Ej krav.`, en: `3${SYMBOL[cb.strain]} — takes out partner's 2NT: at least five ${NAME_EN[cb.strain]}. Non-forcing.` })
  }
  if (call.seat === open.seat && ours.length === 1 && lastOurs?.bid === 'X' && unbid.includes(cb.strain)) {
    return R('svar på negativ dubbling', { sv: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns upplysningsdubbling: min längsta av ${NAME[unbid[0]]}/${NAME[unbid[1]]}. Ej krav.`, en: `${cb.level}${SYMBOL[cb.strain]} — answer to partner's takeout double: my longer of ${NAME_EN[unbid[0]]}/${NAME_EN[unbid[1]]}. Non-forcing.` })
  }
  if (call.seat === responder && ours.length === 1) {
    if (cb.strain === ov.strain) return null // cue = stark höjning (cue-grenen)
    if (cb.strain === open.cb.strain && cb.level === 3) {
      return T({ text: { sv: `3${SYMBOL[cb.strain]} — tävlande höjning över deras inkliv: 2 kort i partnerns ${wname} med värden (10+), eller 3+ som spärr. Ej krav.`, en: `3${SYMBOL[cb.strain]} — competitive raise over their overcall: 2 cards in partner's ${wnameEn} with values (10+), or 3+ as a preempt. Non-forcing.` }, confidence: 'trolig', rule: 'konkurrenshöjning', forcing: 'ej-krav' })
    }
    if (cb.level === 2 && cb.strain === 'NT') return R('Ogust', { sv: `2 sang — Ogust, systems on över deras inkliv: konstgjord fråga om styrka och färgkvalitet (svar 3♣ = min/dålig, 3♦ = min/bra, 3♥ = max/dålig, 3♠ = max/bra, 3NT = max/utmärkt). Krav. Säger inget om sang.`, en: `2NT — Ogust, systems on over their overcall: artificial ask about strength and suit quality (answers 3♣ = min/poor, 3♦ = min/good, 3♥ = max/poor, 3♠ = max/good, 3NT = max/excellent). Forcing. Says nothing about notrump.` })
    if (cb.level === 3 && cb.strain === 'NT') return R('3NT till spel', { sv: `3 sang — till spel: 18+ hp med stopp i deras ${tname}.`, en: `3NT — to play: 18+ HCP with a stopper in their ${tnameEn}.` })
    if (cb.strain !== 'NT' && cb.strain !== open.cb.strain && cb.level <= 3) {
      return R('ny färg (krav)', { sv: `${cb.level}${SYMBOL[cb.strain]} — naturligt: 5+ ${NAME[cb.strain]}, 12+ hp, förnekar 2-korts stöd i partnerns ${wname} (högst 1 kort). Krav 1 rond.`, en: `${cb.level}${SYMBOL[cb.strain]} — natural: 5+ ${NAME_EN[cb.strain]}, 12+ HCP, denies 2-card support for partner's ${wnameEn} (at most 1 card). Forcing one round.` })
    }
    return null
  }
  // Senare bud: systems on — läs som ostört (deras inkliv → pass). Bara när
  // inklivet kom FÖRE svararens svar (annars är det ingen systems-on-sekvens
  // utan t.ex. 2♦–P–2NT–P–3♣–(3♠)–4♠, där 4♠ är ett cue — cue-grenen).
  if (ours.length < 2 || prior.indexOf(theirs[0]) > prior.indexOf(ours[1])) return null
  const virtual = prior.map((c) => (SIDE[c.seat] !== SIDE[call.seat] && c.bid !== 'P' ? { seat: c.seat, bid: 'P' as Bid } : c))
  const u = undisturbed(call.seat, virtual)
  if (!u || u.bids.length < 2) return null
  const m = afterWeakTwo(call.seat, cb, u)
  return m ? medText(m, (text, sprak) => sprak === 'sv' ? `${text} (systems on över deras inkliv.)` : `${text} (systems on over their overcall.)`) : null
}

function deriveUndisturbed(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation {
  if (call.bid === 'P') return interpretPass(call.seat, prior)
  if (call.bid === 'X') return interpretDouble(call.seat, prior)
  if (call.bid === 'XX') return interpretRedouble(call.seat, prior)

  const cb = parseBid(call.bid)
  if (!cb) return T({ text: { sv: 'Bud utan känd betydelse.', en: 'Bid with no known meaning.' }, confidence: 'gissning' })
  return interpretContractBid(call.seat, cb, prior)
}

const PARTNER: Record<Seat, Seat> = { N: 'S', S: 'N', E: 'W', W: 'E' }
const SIDE: Record<Seat, 'NS' | 'EW'> = { N: 'NS', S: 'NS', E: 'EW', W: 'EW' }

// Färgsymbol/namn för texterna (samma stil som motorns övriga förklaringar).
const SYMBOL: Record<string, string> = { C: '♣', D: '♦', H: '♥', S: '♠', NT: 'sang' }
const NAME: Record<string, string> = {
  C: 'klöver',
  D: 'ruter',
  H: 'hjärter',
  S: 'spader',
  NT: 'sang',
}
/** Engelska motsvarigheterna (färgnamn med gemener i löptext). */
const NAME_EN: Record<string, string> = {
  C: 'clubs',
  D: 'diamonds',
  H: 'hearts',
  S: 'spades',
  NT: 'notrump',
}
/** Singular ("a fifth club"). */
const NAME1_EN: Record<string, string> = { C: 'club', D: 'diamond', H: 'heart', S: 'spade' }

const CONTRACT_BID = /^([1-7])(C|D|H|S|NT)$/

interface ParsedBid {
  level: number
  strain: string // 'C' | 'D' | 'H' | 'S' | 'NT'
}

function parseBid(bid: Bid): ParsedBid | null {
  const m = CONTRACT_BID.exec(bid)
  return m ? { level: Number(m[1]), strain: m[2] } : null
}

/** Utgångsnivå för en färg/sang (3NT, 4 i hf, 5 i lf). */
function isGameLevel(cb: ParsedBid): boolean {
  if (cb.strain === 'NT') return cb.level >= 3
  if (cb.strain === 'H' || cb.strain === 'S') return cb.level >= 4
  return cb.level >= 5 // klöver/ruter
}

// ---- Läsa av historiken (utan att se händerna) -----------------------------

/** Första kontraktsbudet i historiken = öppningen (eller null om passat runt). */
function opening(prior: ResolvedCall[]): { seat: Seat; cb: ParsedBid } | null {
  for (const c of prior) {
    const cb = parseBid(c.bid)
    if (cb) return { seat: c.seat, cb }
  }
  return null
}

/**
 * Vilka färger en Michaels-cue visar, givet öppningsfärgen.
 *  - över 1♥ → spader + ruter   - över 1♠ → hjärter + ruter (ägarbeslut
 *    2026-09-22: alltid de två HÖGSTA objudna; ovanlig 2NT = de två lägsta)
 *  - över 1♣/1♦ → BÅDA högfärgerna (♥ och ♠)
 */
function michaelsSuits(openerStrain: string): string[] {
  if (openerStrain === 'H') return ['S', 'D']
  if (openerStrain === 'S') return ['H', 'D']
  if (openerStrain === 'C' || openerStrain === 'D') return ['H', 'S']
  return []
}

/**
 * Är `c` ett direkt cue-bud i öppningsfärgen (Michaels) av motståndarsidan? Det
 * känns igen på position även utan att motorn satt en regel: samma färg som
 * öppningen, på motståndarsidan, som sidans första aktion.
 */
function isMichaelsCue(c: ResolvedCall, before: ResolvedCall[]): boolean {
  const open = opening(before)
  if (!open || open.cb.level !== 1 || open.cb.strain === 'NT') return false
  const cb = parseBid(c.bid)
  if (!cb || cb.strain !== open.cb.strain) return false
  if (SIDE[c.seat] === SIDE[open.seat]) return false
  // c måste vara sidans FÖRSTA kontraktsbud (inget tidigare på samma sida).
  const earlierForSide = before.some((x) => SIDE[x.seat] === SIDE[c.seat] && parseBid(x.bid))
  return !earlierForSide
}

/**
 * Färgerna som `seat` har VISAT så här långt, läst ur buden. Naturliga färgbud
 * räknas; en Michaels-cue tolkas som de färger den visar (inte cue-färgen
 * bokstavligt); sang räknas inte som en visad färg.
 */
function suitsShown(seat: Seat, prior: ResolvedCall[]): Set<string> {
  const shown = new Set<string>()
  prior.forEach((c, i) => {
    if (c.seat !== seat) return
    const cb = parseBid(c.bid)
    if (!cb || cb.strain === 'NT') return
    const before = prior.slice(0, i)
    if (c.rule?.startsWith('Michaels') || isMichaelsCue(c, before)) {
      const open = opening(before)
      if (open) michaelsSuits(open.cb.strain).forEach((s) => shown.add(s))
      return
    }
    // En cue i motståndarnas färg är inte en egen färg.
    if (!isCueOfOpponentSuit(c.seat, cb.strain, before)) shown.add(cb.strain)
  })
  return shown
}

/** Har motståndarsidan (sett från `seat`) bjudit `strain` som ett kontraktsbud? */
function isCueOfOpponentSuit(seat: Seat, strain: string, prior: ResolvedCall[]): boolean {
  if (strain === 'NT') return false
  return prior.some((c) => {
    const cb = parseBid(c.bid)
    return cb && cb.strain === strain && SIDE[c.seat] !== SIDE[seat]
  })
}

/** Har motståndarsidan (sett från `seat`) gjort något kontraktsbud alls? (konkurrens) */
function opponentsHaveBid(seat: Seat, prior: ResolvedCall[]): boolean {
  return prior.some((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid))
}

/** Har den EGNA sidan (sett från `seat`) redan gjort ett kontraktsbud? */
function ownSideHasBid(seat: Seat, prior: ResolvedCall[]): boolean {
  return prior.some((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
}

/** Färgerna en Michaels-cue visar, i läsbar svensk form (för texten). */
function michaelsPhrase(openerStrain: string): string {
  const suits = michaelsSuits(openerStrain)
  const bada = suits[0] === 'H' && suits[1] === 'S'
  return bada ? `båda högfärgerna (${NAME[suits[0]]} och ${NAME[suits[1]]})` : `${NAME[suits[0]]} och ${NAME[suits[1]]} (de två högsta objudna färgerna)`
}
function michaelsPhraseEn(openerStrain: string): string {
  const suits = michaelsSuits(openerStrain)
  const bada = suits[0] === 'H' && suits[1] === 'S'
  return bada ? `both majors (${NAME_EN[suits[0]]} and ${NAME_EN[suits[1]]})` : `${NAME_EN[suits[0]]} and ${NAME_EN[suits[1]]} (the two highest unbid suits)`
}

/**
 * Har partnern just gjort en NEGATIV DUBBLING vars visade högfärg(er) `seat`
 * (öppnaren) nu ska välja bland? Mönstret (§7.3): `seat` öppnade 1 i färg,
 * motståndarna klev in i färg, partnerns senaste icke-pass är X. Dubblingen
 * visar 4+ kort i de OBJUDNA högfärgerna – öppnarens färgval där är ett SVAR
 * graderat efter styrka, aldrig en egen spärr (felrapport #9).
 */
function negativeDoubleShown(seat: Seat, prior: ResolvedCall[]): Set<string> {
  const none = new Set<string>()
  const open = opening(prior)
  if (!open || open.seat !== seat || open.cb.level !== 1 || open.cb.strain === 'NT') return none
  const lastNonPass = [...prior].reverse().find((c) => c.bid !== 'P')
  if (!lastNonPass || lastNonPass.seat !== PARTNER[seat] || lastNonPass.bid !== 'X') return none
  // Vår sidas enda kontraktsbud är öppningen (annars är X:et något annat).
  const ourBids = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  if (ourBids.length !== 1) return none
  // Deras inkliv i färg = senaste kontraktsbudet, på motståndarsidan.
  const last = lastContract(prior)
  if (!last || SIDE[last.seat] === SIDE[seat] || last.cb.strain === 'NT') return none
  const shown = new Set<string>()
  for (const m of ['H', 'S']) {
    if (m !== open.cb.strain && m !== last.cb.strain) shown.add(m)
  }
  return shown
}

/**
 * Färg (strain) som BÅDA i paret bjudit naturligt = överenskommen trumf
 * (senast bjudna om flera). null när ingen fit är överenskommen.
 */
function agreedSuit(seat: Seat, prior: ResolvedCall[]): string | null {
  const own = suitsShown(seat, prior)
  const partner = suitsShown(PARTNER[seat], prior)
  const allaEnade = [...own].filter((s) => partner.has(s))
  if (allaEnade.length === 0) return null
  // En överenskommen HÖGFÄRG viker aldrig för en lågfärg (ägarbeslut 2026-12-26,
  // #196) — samma regel som `agreedTrump` i faktalagret.
  const högfärger = allaEnade.filter((s) => s === 'H' || s === 'S')
  const agreed = högfärger.length > 0 ? högfärger : allaEnade
  for (let i = prior.length - 1; i >= 0; i--) {
    const cb = parseBid(prior[i].bid)
    if (cb && agreed.includes(cb.strain)) return cb.strain
  }
  return agreed[0]
}

const STRAIN_RANK: Record<string, number> = { C: 0, D: 1, H: 2, S: 3, NT: 4 }
/** Rangordning av ett kontraktsbud (nivå + färg) för "under utgång"-jämförelser. */
function bidRank(cb: ParsedBid): number {
  return cb.level * 5 + STRAIN_RANK[cb.strain]
}

/**
 * Högfärgerna som `seat`s EGNA negativa dubbling lovade (4+ i de objudna
 * högfärgerna), eller tom mängd. Mönstret: partnern öppnade 1 i färg, mot-
 * ståndarna klev in i färg, och `seat`s första aktion var X. (Skiljer sig från
 * `negativeDoubleShown`, som ser det från ÖPPNARENS sida när hen väljer färg.)
 */
function negDoubleMajorsBy(seat: Seat, prior: ResolvedCall[]): Set<string> {
  const none = new Set<string>()
  const open = opening(prior)
  if (!open || open.seat !== PARTNER[seat] || open.cb.level !== 1 || open.cb.strain === 'NT') return none
  const myFirst = prior.find((c) => c.seat === seat && c.bid !== 'P')
  if (!myFirst || myFirst.bid !== 'X') return none
  const overcall = prior.find((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid))
  if (!overcall) return none
  const oc = parseBid(overcall.bid)!
  const shown = new Set<string>()
  for (const m of ['H', 'S']) if (m !== open.cb.strain && m !== oc.strain) shown.add(m)
  return shown
}

/**
 * En ETABLERAD 8-korts HÖGFÄRGSFIT sett från `seat`: antingen en högfärg BÅDA
 * bjudit naturligt, eller en högfärg partnern valt som svar på `seat`s negativa
 * dubbling (dubblingen lovade 4+ i den → 4+4 = fit). Med en sådan fit är trumf
 * redan bestämd, så nya färgbud under utgång blir kontrollbud (cue). null = ingen.
 */
function establishedMajorFit(seat: Seat, prior: ResolvedCall[]): string | null {
  const agreed = agreedSuit(seat, prior)
  if (agreed === 'H' || agreed === 'S') return agreed
  const negMajors = negDoubleMajorsBy(seat, prior)
  if (negMajors.size) {
    const partner = suitsShown(PARTNER[seat], prior)
    for (const m of ['S', 'H']) if (negMajors.has(m) && partner.has(m)) return m
  }
  return null
}

/**
 * Trumfen 4NT-essfrågan gäller när ingen färg är ÖVERENSKOMMEN: sidans senaste
 * naturliga färgbud före frågan (felrapport #10 – 4NT på partnerns spärr).
 * Var sidans senaste bud SANG är 4NT kvantitativt → null.
 */
function askTrumpFallback(seat: Seat, prior: ResolvedCall[]): string | null {
  for (let i = prior.length - 1; i >= 0; i--) {
    const c = prior[i]
    if (SIDE[c.seat] !== SIDE[seat]) continue
    const cb = parseBid(c.bid)
    if (!cb) continue
    if (cb.strain === 'NT') return null
    if (isCueOfOpponentSuit(c.seat, cb.strain, prior.slice(0, i))) continue
    return cb.strain
  }
  return null
}

/**
 * Har partnern (sett från `seat`) visat en NATURLIG 1NT som `seat` nu kan köra
 * 1NT-systemet mot? Sant när partnerns SENASTE kontraktsbud är 1NT (bara pass
 * efter, dvs. ostört) OCH det är partnerns FÖRSTA kontraktsbud – då är 1NT:et en
 * öppning eller ett inkliv (balanserad 15-ish), inte ett 1NT-ÅTERBUD (som i
 * stället visar minimibalans efter egen färg → 2♣ blir checkback, inte Stayman).
 */
function partnerNaturalNT(seat: Seat, prior: ResolvedCall[]): boolean {
  const partner = PARTNER[seat]
  const last = lastContract(prior)
  if (!last || last.seat !== partner || last.cb.strain !== 'NT' || last.cb.level !== 1) return false
  const partnerContracts = prior.filter((c) => c.seat === partner && parseBid(c.bid))
  if (partnerContracts.length !== 1) return false
  // Har motståndaren stört EFTER 1NT (dubblat eller bjudit) är systemet AV —
  // svararens bud är då naturliga/Lebensohl, inte Stayman/transfer (familj 9).
  const ntIdx = prior.map((c, i) => ({ c, i })).reverse().find((x) => x.c.seat === partner && parseBid(x.c.bid))!.i
  if (prior.slice(ntIdx + 1).some((c) => SIDE[c.seat] !== SIDE[seat] && c.bid !== 'P')) return false
  // Har JAG redan bjudit ett kontraktsbud är partnerns 1NT ett SVAR på min
  // färg (semi-forcing 1NT, §4.1) — mitt 2♣ är då naturlig ny färg, inte
  // Stayman (felrapport #59: 1♠–1NT–2♣ lästes som Stayman).
  return !prior.some((c) => c.seat === seat && parseBid(c.bid))
}

/**
 * Svararens NY FÄRG efter eget 1NT-svar (1M–1NT–2x–2y, §5.1; felrapport #59):
 * partnern öppnade 1♥/1♠, jag svarade 1NT, partnern bjöd en naturlig ny färg
 * på 2-läget, och jag bjuder nu en tredje färg på 2-läget. Ostört. Naturligt,
 * 5+ kort (oftast 6), svag hand utan stöd — partnern får passa.
 */
function responderNewSuitAfter1NT(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): boolean {
  if (cb.level !== 2 || cb.strain === 'NT') return false
  const contracts = prior.map((c) => ({ c, cb: parseBid(c.bid) })).filter((x) => x.cb) as { c: ResolvedCall; cb: ParsedBid }[]
  if (contracts.length !== 3) return false
  const [open, nt, rebid] = contracts
  if (open.c.seat !== PARTNER[seat] || open.cb.level !== 1 || (open.cb.strain !== 'H' && open.cb.strain !== 'S')) return false
  if (nt.c.seat !== seat || nt.cb.level !== 1 || nt.cb.strain !== 'NT') return false
  if (rebid.c.seat !== PARTNER[seat] || rebid.cb.level !== 2 || rebid.cb.strain === 'NT' || rebid.cb.strain === open.cb.strain) return false
  return cb.strain !== open.cb.strain && cb.strain !== rebid.cb.strain
}

/**
 * Öppnarens ÅTERBUD i ny färg efter partnerns 1NT-svar (1♥/1♠–1NT–2x, §5.1;
 * felrapport #59): `seat` öppnade 1M, partnern svarade 1NT, ostört, och `seat`
 * bjuder nu en LÄGRE ny färg på 2-läget (2♠ över 1♥ är reverse och lämnas).
 * Naturligt, 3+ kort (2♥ över 1♠: 4+), minimum, ej krav.
 */
function openerNewSuitAfter1NTResponse(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): boolean {
  if (cb.level !== 2 || cb.strain === 'NT') return false
  const contracts = prior.map((c) => ({ c, cb: parseBid(c.bid) })).filter((x) => x.cb) as { c: ResolvedCall; cb: ParsedBid }[]
  if (contracts.length !== 2) return false
  const [open, nt] = contracts
  if (open.c.seat !== seat || open.cb.level !== 1 || (open.cb.strain !== 'H' && open.cb.strain !== 'S')) return false
  if (nt.c.seat !== PARTNER[seat] || nt.cb.level !== 1 || nt.cb.strain !== 'NT') return false
  return cb.strain !== open.cb.strain && STRAIN_RANK[cb.strain] < STRAIN_RANK[open.cb.strain]
}

/**
 * Essfrågesekvensen (1430 RKC, §6.1) sedd från `seat` (felrapport #60): vår
 * sidas 4NT-essfråga med härledd trumf, partnerns stegsvar (om givet) och om
 * frågaren därefter stannat i 5-trumf. null = ingen essfråga, eller
 * motståndarna har bjudit in i sekvensen.
 */
function rkcSequence(
  seat: Seat,
  prior: ResolvedCall[],
): { asker: Seat; trump: string; answer?: ParsedBid; signoff: boolean; queenAsk?: ParsedBid; queenAnswer?: ParsedBid; bidsAfter: number } | null {
  const askIdx = prior.findIndex((c) => c.bid === '4NT' && SIDE[c.seat] === SIDE[seat])
  if (askIdx < 0) return null
  const asker = prior[askIdx].seat
  const before = prior.slice(0, askIdx)
  // Trumfen är den 4NT-förklaringen SJÄLV anger (Jacoby-fiten, Texas, cue-höjningen
  // … — #95-granskningen: efter 1♥–2NT–4♦–4NT lästes ruter som trumf och stoppet
  // 5♥ som damfråga). Bara när den läsningen saknas gäller den enkla härledningen.
  const fyraSang = deriveMeaning({ seat: asker, bid: '4NT' } as ResolvedCall, before)
  // Ett 4NT i Gerber-dialogen (svaret "3 ess" eller stoppet) är ingen essfråga —
  // miljonsvepet: 2NT–4♣–4NT–5♣ (kungfrågan) lästes som ett RKC-svar.
  if (fyraSang.rule?.startsWith('Gerber')) return null
  // Läses ur den SVENSKA källtexten (byter aldrig språk) — samma beteende på alla språk.
  const named = RKC_TRUMP_I_TEXT.exec(svenskTolkningstext(fyraSang))
  const trump = named ? STRAIN_OF_NAME[named[1]] : (agreedSuit(asker, before) ?? askTrumpFallback(asker, before))
  if (!trump) return null
  const after = prior.slice(askIdx + 1).filter((c) => parseBid(c.bid))
  if (after.some((c) => SIDE[c.seat] !== SIDE[seat])) return null
  const answer = after[0] && after[0].seat === PARTNER[asker] ? parseBid(after[0].bid)! : undefined
  const signoff = !!(answer && after[1] && after[1].seat === asker && after[1].bid === `5${trump}`)
  // Trumfdam-frågan (§6.1): frågarens nästa bud = billigaste icke-trumf över
  // ett 5♣/5♦-svar; partnerns bud därefter är damsvaret.
  const ask = answer ? queenAskOver(trump, answer) : null
  const asked = !!(ask && after[1] && after[1].seat === asker && after[1].bid === `${ask.level}${ask.strain}`)
  const queenAsk = asked ? ask! : undefined
  const queenAnswer = asked && after[2] && after[2].seat === PARTNER[asker] ? parseBid(after[2].bid)! : undefined
  return { asker, trump, answer, signoff, queenAsk, queenAnswer, bidsAfter: after.length }
}

/**
 * Exclusion-läget (§6.5): ostört 1M – 3 i andra högfärgen (tvetydig splinter) –
 * relä (3NT över 1♥–3♠, 3♠ över 1♠–3♥). `rest` = kontraktsbuden därefter
 * (hoppet 5x, stegsvaret, placeringen). null = inte den sekvensen.
 */
function exclusionSequence(prior: ResolvedCall[]): { trump: string; opener: Seat; responder: Seat; rest: ParsedBid[] } | null {
  if (prior.some((c) => c.bid === 'X' || c.bid === 'XX')) return null
  const cbs = prior.filter((c) => parseBid(c.bid)).map((c) => ({ seat: c.seat, cb: parseBid(c.bid)! }))
  if (cbs.length < 3 || cbs.some((b) => SIDE[b.seat] !== SIDE[cbs[0].seat])) return null
  const [open, resp, relay] = cbs
  const M = open.cb.strain
  if (open.cb.level !== 1 || (M !== 'H' && M !== 'S')) return null
  if (resp.seat !== PARTNER[open.seat] || resp.cb.level !== 3 || resp.cb.strain !== (M === 'H' ? 'S' : 'H')) return null
  if (relay.seat !== open.seat || relay.cb.level !== 3 || relay.cb.strain !== (M === 'H' ? 'NT' : 'S')) return null
  return { trump: M, opener: open.seat, responder: resp.seat, rest: cbs.slice(3).map((b) => b.cb) }
}

/** Så anger varje 4NT-essfrågetext sin trumf ("essfråga (1430 RKC) med hjärter som
 *  trumf") — `rkcSequence` läser trumfen härifrån, så frasen måste stå kvar. */
const RKC_TRUMP_I_TEXT = /essfråga \(1430 RKC\) med (klöver|ruter|hjärter|spader) som trumf/
const STRAIN_OF_NAME: Record<string, string> = { klöver: 'C', ruter: 'D', hjärter: 'H', spader: 'S' }

/**
 * Färgen essfrågans FÖRKLARING anger som trumf för budet på plats `askIdx`
 * ('C' | 'D' | 'H' | 'S'), eller null när budet inte förklaras som 1430 RKC.
 * Svararen räknar sina nyckelkort i just den färgen (felrapport #196:
 * förklaringen sa ruter, svaret räknades i spader).
 */
export function rkcTrumfIForklaringen(history: ResolvedCall[], askIdx: number): string | null {
  const ask = history[askIdx]
  if (!ask || ask.bid !== '4NT') return null
  const m = deriveMeaning({ seat: ask.seat, bid: '4NT' } as ResolvedCall, history.slice(0, askIdx))
  if (m.rule !== '1430 RKC') return null
  const named = RKC_TRUMP_I_TEXT.exec(svenskTolkningstext(m))
  return named ? STRAIN_OF_NAME[named[1]] : null
}

/** Trumfdam-frågan över nyckelkortssvaret `answer`: billigaste färgbud över ett
 *  5♣/5♦-svar som ligger UNDER stoppbudet 5-trumf (annars kan damen inte nekas i
 *  5-trumf — då finns ingen fråga, se `queenAskCall` i rkc-asker-continuations.ts). */
function queenAskOver(trump: string, answer: ParsedBid): ParsedBid | null {
  if (answer.level !== 5 || (answer.strain !== 'C' && answer.strain !== 'D')) return null
  const order = ['C', 'D', 'H', 'S']
  const strain = order.slice(order.indexOf(answer.strain) + 1).find((s) => s !== trump)
  return strain && rankAbove(trump, strain) ? { level: 5, strain } : null
}

/**
 * Har partnern just bjudit en 2-läges KONVENTION över `seat`s egen naturliga
 * 1NT (öppning eller inkliv) som `seat` nu svarar på? Sant när sidans
 * kontraktsbud är exakt två — `seat`s 1NT och partnerns 2♣/2♦/2♥ — och
 * partnerns bud är auktionens senaste kontraktsbud (ostört). Returnerar
 * partnerns strain ('C' = Stayman, 'D'/'H' = transfer), annars null.
 */
function partnerNTConventionToAnswer(seat: Seat, prior: ResolvedCall[]): string | null {
  const contracts = prior.map((c) => ({ c, cb: parseBid(c.bid) })).filter((x) => x.cb) as { c: ResolvedCall; cb: ParsedBid }[]
  const ours = contracts.filter((x) => SIDE[x.c.seat] === SIDE[seat])
  if (ours.length !== 2) return null
  const [mine, partners] = ours
  if (mine.c.seat !== seat || mine.cb.level !== 1 || mine.cb.strain !== 'NT') return null
  if (partners.c.seat !== PARTNER[seat] || partners.cb.level !== 2 || !['C', 'D', 'H'].includes(partners.cb.strain)) return null
  if (contracts[contracts.length - 1] !== partners) return null // ostört efter konventionen
  if (contracts.indexOf(partners) !== contracts.indexOf(mine) + 1) return null // ostört mellan 1NT och svaret
  return partners.cb.strain
}

/** Senaste kontraktsbudet före `prior`s slut (för pass/dubbel-texter). */
function lastContract(prior: ResolvedCall[]): { seat: Seat; cb: ParsedBid } | null {
  for (let i = prior.length - 1; i >= 0; i--) {
    const cb = parseBid(prior[i].bid)
    if (cb) return { seat: prior[i].seat, cb }
  }
  return null
}

/**
 * Är auktionen (ostört) den kanoniska 1x–1y–2NT-familjen (§5.2, systems on efter
 * naturligt 2NT-återbud)? Läser bara kontraktsbudens mönster: 1-läges färgöppning
 * (öppnaren) – 1-läges HÖGfärgssvar (svararen) – 2NT (samma öppnare). Returnerar
 * öppnare + öppningsfärg + svararens högfärg + alla kontraktsbud, annars null.
 */
function twoNTRebidContext(
  seat: Seat,
  prior: ResolvedCall[],
): { opener: Seat; responder: Seat; opened: string; responderMajor: string; bids: ParsedBid[] } | null {
  if (opponentsHaveBid(seat, prior)) return null
  const cbs: { seat: Seat; cb: ParsedBid }[] = []
  for (const c of prior) {
    const p = parseBid(c.bid)
    if (p) cbs.push({ seat: c.seat, cb: p })
  }
  if (cbs.length < 3) return null
  const [b0, b1, b2] = cbs
  if (b0.cb.level !== 1 || b0.cb.strain === 'NT') return null // 1-läges färgöppning
  if (b1.cb.level !== 1 || (b1.cb.strain !== 'H' && b1.cb.strain !== 'S')) return null // 1-läges HÖGfärgssvar
  if (b2.cb.level !== 2 || b2.cb.strain !== 'NT') return null // 2NT-återbud
  if (b0.seat !== b2.seat || b1.seat !== PARTNER[b0.seat]) return null
  return { opener: b0.seat, responder: b1.seat, opened: b0.cb.strain, responderMajor: b1.cb.strain, bids: cbs.map((x) => x.cb) }
}

// ---- Tolkningen ------------------------------------------------------------

/**
 * Tolka budet på plats `index` i historiken. Returnerar ALLTID en text.
 * Prioritet: (1) motorns egen regel om den finns → säker; annars (2) en
 * heuristisk avläsning ur buden runt bordet → trolig/gissning.
 */
/**
 * Är VÅR sida i 2-över-1-utgångskrav (§4.2), läst enbart ur auktionen?
 * Ostört (inget kontraktsbud från motståndarna), partnerskapets öppning 1 i
 * färg, svararens FÖRSTA bud en ny LÄGRE färg på 2-läget, svararen opassad
 * före sitt svar — och utgång ännu inte nådd. Felrapport #58: kravet syntes
 * inte i förklaringarna (2♣ lästes som "krav 1 rond", 2NT som "inbjudan").
 */
function twoOverOneGameForce(seat: Seat, prior: ResolvedCall[]): boolean {
  const contracts: Array<{ c: ResolvedCall; cb: ParsedBid; i: number }> = []
  prior.forEach((c, i) => {
    const cb = parseBid(c.bid)
    if (cb) contracts.push({ c, cb, i })
  })
  if (contracts.length < 2) return false
  if (contracts.some((x) => SIDE[x.c.seat] !== SIDE[seat])) return false // ostört
  const open = contracts[0]
  if (open.cb.level !== 1 || open.cb.strain === 'NT') return false
  const responder = PARTNER[open.c.seat]
  const resp = contracts.find((x) => x.c.seat === responder)
  if (!resp || resp.cb.level !== 2 || resp.cb.strain === 'NT' || resp.cb.strain === open.cb.strain) return false
  // 2/1 = svararens 2-lägessvar i ny färg: över 1♥/1♠ en LÄGRE färg (2♣/2♦, 2♥ över
  // 1♠); över 1♣/1♦ den andra lågfärgen (1♣–2♦ räknas som 2/1 i systemet, §4.2 —
  // svaga hoppskift finns inte). 2♥/2♠ över 1m är inget 2/1.
  const isMajorOpen = open.cb.strain === 'H' || open.cb.strain === 'S'
  if (isMajorOpen ? rankAbove(resp.cb.strain, open.cb.strain) : resp.cb.strain === 'H' || resp.cb.strain === 'S') return false
  if (prior.slice(0, resp.i).some((c) => c.seat === responder && c.bid === 'P')) return false // passad hand
  return !isGameLevel(contracts[contracts.length - 1].cb)
}

/** Är budet som bjuds NU självt ett 2-över-1-svar (samma villkor som `twoOverOneGameForce`)? */
function isTwoOverOneResponse(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): boolean {
  if (cb.level !== 2 || cb.strain === 'NT') return false
  const withBid = [...prior, { seat, bid: `2${cb.strain}` } as ResolvedCall]
  return twoOverOneGameForce(seat, withBid)
}

function interpretContractBid(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation {
  const raw = interpretContractBidRaw(seat, cb, prior)
  // 2-över-1-utgångskravet (§4.2) färgar VARJE bud under utgång i en ostörd
  // 2/1-auktion: ingen får passa. Kravmärket lyfts till utgångskrav och texten
  // får en rad om den inte redan säger det (felrapport #58).
  if (
    !isGameLevel(cb) &&
    raw.forcing !== 'utgangskrav' &&
    raw.forcing !== 'slamintresse' &&
    twoOverOneGameForce(seat, prior)
  ) {
    // "Säger texten redan det?" läses ur den SVENSKA källtexten — samma beteende på alla språk.
    const sägerDet = /utgångskrav/i.test(svenskTolkningstext(raw))
    return medText(raw, (text, sprak) => {
      const note = sägerDet
        ? ''
        : sprak === 'sv'
          ? ' Utgångskravet från 2-över-1 gäller — ingen av er får passa under utgång.'
          : ' The 2/1 game force applies — neither of you may pass below game.'
      return text + note
    }, { forcing: 'utgangskrav' })
  }
  return raw
}

function interpretContractBidRaw(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation {
  const sym = SYMBOL[cb.strain]
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  const competitive = opponentsHaveBid(seat, prior)
  const partnerSuits = suitsShown(PARTNER[seat], prior)
  const ownSuits = suitsShown(seat, prior)

  // Öppningsbud (inget kontraktsbud före)? Nivån avgör (§3): 1-läget =
  // öppningshand, 2♣ = stark konstgjord, 2♦/2♥/2♠ = svag tvåa, 3-läget = spärr
  // (7-korts), 4-läget = spärr (8+). Felrapport #54: 3♣ kallades "öppningshand".
  if (!opening(prior)) {
    if (cb.strain === 'NT') {
      // 3NT = Gambling (§3.1, 2026-09-14): solid lågfärg, inte en balanserad hand.
      if (cb.level === 3) return R('Gambling 3NT', { sv: `Öppningsbud 3 sang — Gambling: solid 7+ lågfärg (AKQ i topp), inget ess eller kung vid sidan om, ingen renons. Partnern passar med håll i sidofärgerna, annars 4♣ = pass eller rätta.`, en: `Opening bid 3NT — Gambling: solid 7+ minor (AKQ on top), no ace or king outside, no void. Partner passes with stoppers in the side suits, otherwise 4♣ = pass or correct.` })
      const range = cb.level === 1 ? '15–17 hp' : '20–21 hp'
      const rangeEn = cb.level === 1 ? '15–17 HCP' : '20–21 HCP'
      return R(cb.level === 1 ? '1NT' : '2NT', { sv: `Öppningsbud ${cb.level} sang — balanserad hand, ${range}.`, en: `Opening bid ${cb.level}NT — balanced hand, ${rangeEn}.` })
    }
    if (cb.level === 1) {
      const major = cb.strain === 'H' || cb.strain === 'S'
      return R(major ? '5-korts högfärg' : 'minor-regeln', { sv: `Öppningsbud 1${sym} — visar en öppningshand (${major ? "11+" : "12+"} hp) med ${major ? '5+' : '3+'} ${name}.`, en: `Opening bid 1${sym} — shows an opening hand (${major ? "11+" : "12+"} HCP) with ${major ? '5+' : '3+'} ${nameEn}.` })
    }
    if (cb.level === 2 && cb.strain === 'C') {
      return R('stark 2♣', { sv: `Öppningsbud 2♣ — stark, konstgjord öppning (22+ hp eller ~8½+ spelstick), krav. Säger inget om klöver.`, en: `Opening bid 2♣ — strong, artificial opening (22+ HCP or ~8½+ playing tricks), forcing. Says nothing about clubs.` })
    }
    if (cb.level === 2) {
      return R('svag tvåa', { sv: `Öppningsbud 2${sym} — svag tvåöppning: 6–11 hp med en 6-korts ${name}.`, en: `Opening bid 2${sym} — weak two: 6–11 HCP with a 6-card ${nameEn} suit.` })
    }
    if (cb.level === 3) {
      return R('spärr', { sv: `Öppningsbud 3${sym} — spärröppning: svag hand (under öppningsstyrka) med 7-korts ${name}.`, en: `Opening bid 3${sym} — preemptive opening: weak hand (below opening strength) with a 7-card ${nameEn} suit.` })
    }
    if (cb.level === 4 && (cb.strain === 'H' || cb.strain === 'S')) {
      return R('spärr', { sv: `Öppningsbud 4${sym} — spärr till utgång: svag hand med lång ${name} (8+ kort, ~7+ spelstick).`, en: `Opening bid 4${sym} — preempt to game: weak hand with long ${nameEn} (8+ cards, ~7+ playing tricks).` })
    }
    return R('spärr', { sv: `Öppningsbud ${cb.level}${sym} — spärröppning: svag hand med mycket lång ${name} (8+ kort).`, en: `Opening bid ${cb.level}${sym} — preemptive opening: weak hand with very long ${nameEn} (8+ cards).` })
  }

  // Essfrågesekvensen (1430 RKC, §6.1) — felrapport #60: svaret 5♣ lästes som
  // "naturlig klöver", stoppbudet 5♥ och rättelsen 6♥ som utgångshöjningar.
  const rkc = cb.level >= 5 ? rkcSequence(seat, prior) : null
  if (rkc) {
    const tsym = SYMBOL[rkc.trump]
    if (!rkc.answer && seat === PARTNER[rkc.asker] && cb.level === 5) {
      const step: Record<string, string> = {
        C: '1 eller 4 nyckelkort', D: '0 eller 3 nyckelkort',
        H: '2 (eller 5) nyckelkort utan trumfdam', S: '2 (eller 5) nyckelkort med trumfdam',
      }
      const stepEn: Record<string, string> = {
        C: '1 or 4 keycards', D: '0 or 3 keycards',
        H: '2 (or 5) keycards without the trump queen', S: '2 (or 5) keycards with the trump queen',
      }
      if (step[cb.strain]) {
        return R('1430 RKC', { sv: `5${sym} — svar på essfrågan: ${step[cb.strain]} (1430 RKC, ${NAME[rkc.trump]} som trumf). Säger inget om ${name}.`, en: `5${sym} — answer to the ace ask: ${stepEn[cb.strain]} (1430 RKC, ${NAME_EN[rkc.trump]} as trumps). Says nothing about ${nameEn}.` })
      }
    }
    // Trumfdam-frågan och dess svar (§6.1) — felrapport #95: frågan 5♦ och
    // svaret 6♣ (dam + klöverkung) lästes som "placerar utgången i ruter/klöver".
    const ask = rkc.answer ? queenAskOver(rkc.trump, rkc.answer) : null
    if (ask && rkc.bidsAfter === 1 && seat === rkc.asker && same(cb, ask.level, ask.strain)) {
      return R(
        'trumfdam-fråga',
        { sv: `5${sym} — trumfdam-fråga: har du damen i ${NAME[rkc.trump]}? Svar: 5${tsym} = nej · 5 sang = ja, utan sidokung · annan färg = ja, plus kungen i den färgen. Säger inget om ${name}.`, en: `5${sym} — trump queen ask: do you have the queen of ${NAME_EN[rkc.trump]}? Answers: 5${tsym} = no · 5NT = yes, no side king · other suit = yes, plus the king of that suit. Says nothing about ${nameEn}.` },
      )
    }
    if (rkc.queenAsk && rkc.bidsAfter === 2 && seat === PARTNER[rkc.asker] && cb.level <= 6) {
      if (same(cb, 5, rkc.trump)) return R('trumfdam: nej', { sv: `5${tsym} — svar på trumfdam-frågan: ingen trumfdam (tillbaka till trumf).`, en: `5${tsym} — answer to the trump queen ask: no trump queen (back to trumps).` })
      if (same(cb, 5, 'NT')) return R('trumfdam: ja, ingen sidokung', { sv: `5 sang — svar på trumfdam-frågan: trumfdam, men ingen sidokung att visa. Säger inget om sang.`, en: `5NT — answer to the trump queen ask: trump queen, but no side king to show. Says nothing about notrump.` })
      if (cb.strain !== 'NT' && (cb.level === 5 || rankAbove(rkc.trump, cb.strain))) {
        return R('trumfdam: ja + kung', { sv: `${cb.level}${sym} — svar på trumfdam-frågan: trumfdam och kungen i ${name}.`, en: `${cb.level}${sym} — answer to the trump queen ask: trump queen and the king of ${nameEn}.` })
      }
    }
    if (rkc.queenAnswer && rkc.bidsAfter === 3 && seat === rkc.asker && same(cb, 6, rkc.trump) && rkc.queenAnswer.strain !== rkc.trump) {
      return R('slamavslut', { sv: `6${tsym} — lillslam: trumfdamen visad.`, en: `6${tsym} — small slam: the trump queen was shown.` })
    }
    if (rkc.answer && !rkc.signoff && seat === rkc.asker && cb.strain === rkc.trump) {
      if (cb.level === 5) {
        return R(
          'RKC: stopp',
          { sv: `5${tsym} — stopp efter essfrågan: räknat lågt saknas två nyckelkort. ` +
            `Partnern passar med det låga antalet i sitt svar och bjuder 6${tsym} med det höga.`, en: `5${tsym} — sign-off after the ace ask: counting low, two keycards are missing. ` +
            `Partner passes with the low count in the answer and bids 6${tsym} with the high count.` },
          'avslut',
        )
      }
      if (cb.level === 6) {
        return R('slamavslut', { sv: `6${tsym} — lillslam: nyckelkortssvaret räckte (högst ett nyckelkort saknas).`, en: `6${tsym} — small slam: the keycard answer was enough (at most one keycard missing).` })
      }
    }
    if (rkc.answer && rkc.signoff && seat === PARTNER[rkc.asker] && cb.level === 6 && cb.strain === rkc.trump) {
      const high = rkc.answer.strain === 'C' ? '4' : rkc.answer.strain === 'D' ? '3' : '5'
      return R('RKC: rättelse', { sv: `6${tsym} — rättelse över stoppbudet: svaret 5${SYMBOL[rkc.answer.strain]} var tvetydigt och jag har det höga antalet (${high} nyckelkort).`, en: `6${tsym} — correction over the sign-off: the 5${SYMBOL[rkc.answer.strain]} answer was ambiguous and I have the high count (${high} keycards).` })
    }
  }

  // Exclusion (§6.5) efter tvetydig splinter + relä — #95-granskningen: hoppet
  // 5x lästes som "hoppbud, lång färg" / slaminbjudan och stegsvaren som utgång.
  const exc = cb.level >= 5 ? exclusionSequence(prior) : null
  if (exc) {
    const tname = NAME[exc.trump]
    const tnameEn = NAME_EN[exc.trump]
    const [ask, answer] = exc.rest
    if (!ask && seat === exc.responder && cb.level === 5 && cb.strain !== 'NT' && cb.strain !== exc.trump) {
      return R(
        'Exclusion',
        { sv: `5${sym} — Exclusion: renons i ${name}, frågar efter nyckelkort med ${tname} som trumf — esset i ${name} räknas inte. ` +
          `Partnern svarar i steg: 1:a = 1/4 nyckelkort, 2:a = 0/3, 3:e = 2 utan trumfdam, 4:e = 2 med. Säger inget om längd i ${name}.`, en: `5${sym} — Exclusion: void in ${nameEn}, asks for keycards with ${tnameEn} as trumps — the ace of ${nameEn} doesn't count. ` +
          `Partner answers in steps: 1st = 1/4 keycards, 2nd = 0/3, 3rd = 2 without the trump queen, 4th = 2 with. Says nothing about length in ${nameEn}.` },
      )
    }
    const frågad = !!ask && ask.level === 5 && ask.strain !== 'NT' && ask.strain !== exc.trump
    if (frågad && !answer && seat === exc.opener) {
      const step = bidRank(cb) - bidRank(ask)
      const steg = ['1 eller 4 nyckelkort', '0 eller 3 nyckelkort', '2 nyckelkort utan trumfdam', '2 nyckelkort med trumfdam'][step - 1]
      const stegEn = ['1 or 4 keycards', '0 or 3 keycards', '2 keycards without the trump queen', '2 keycards with the trump queen'][step - 1]
      if (steg) {
        return R('Exclusion', { sv: `${B(cb)} — svar på Exclusion (steg ${step}): ${steg}, esset i ${NAME[ask.strain]} borträknat (${tname} som trumf). Säger inget om ${name}.`, en: `${BE(cb)} — answer to Exclusion (step ${step}): ${stegEn}, the ace of ${NAME_EN[ask.strain]} excluded (${tnameEn} as trumps). Says nothing about ${nameEn}.` })
      }
    }
    if (frågad && answer && exc.rest.length === 2 && seat === exc.responder && same(cb, 5, exc.trump)) {
      return R('Exclusion: stopp', { sv: `5${SYMBOL[exc.trump]} — stopp efter Exclusion-svaret: två nyckelkort saknas.`, en: `5${SYMBOL[exc.trump]} — sign-off after the Exclusion answer: two keycards are missing.` })
    }
  }

  // Öppnarens återbud i ny färg efter partnerns 1NT-svar (1M–1NT–2x, §5.1;
  // felrapport #59: lästes som Stayman / "minst 4 kort, krav 1 rond").
  if (!competitive && openerNewSuitAfter1NTResponse(seat, cb, prior)) {
    const minLen = cb.strain === 'H' ? '4+' : '3+ (oftast 4+)'
    const minLenEn = cb.strain === 'H' ? '4+' : '3+ (usually 4+)'
    return T({
      rule: 'rebid: ny färg',
      text: { sv: `2${sym} — återbud i ny färg efter partnerns 1 sang: naturligt, ${minLen} ${name}, minimum (~12–15 hp). Partnern får passa.`, en: `2${sym} — rebid in a new suit after partner's 1NT: natural, ${minLenEn} ${nameEn}, minimum (~12–15 HCP). Partner may pass.` },
      confidence: 'trolig',
      forcing: 'ej-krav',
    })
  }

  // Svararens ny färg efter eget 1NT-svar (1M–1NT–2x–2y, §5.1; felrapport #59).
  // Regelnamnet är motorns (`responderSecondBid`) — öppnarens tredje bud dispatchar på det.
  if (!competitive && responderNewSuitAfter1NT(seat, cb, prior)) {
    return T({
      rule: 'ny färg efter 1NT',
      text: { sv: `2${sym} — egen färg efter 1 sang-svaret: naturligt, 5+ ${name} (oftast 6), svag hand utan stöd för partnern. Partnern får passa.`, en: `2${sym} — own suit after the 1NT response: natural, 5+ ${nameEn} (usually 6), weak hand without support for partner. Partner may pass.` },
      confidence: 'trolig',
      forcing: 'ej-krav',
    })
  }

  // Systems on efter vårt 2NT-inkliv över deras svaga tvåa/spärr (live-prov
  // 2026-09-11): advancerns transfers/3NT, fullföljningen, rebudet. Före de
  // naturliga färgreglerna så 3♦ inte läses som "naturlig ny färg".
  const ntSystemsOn = interpretOvercallNTSystemsOn(seat, cb, prior)
  if (ntSystemsOn) return ntSystemsOn

  // Försvar mot 1NT (familj 9): DONT över deras 1NT, Lebensohl över vårt.
  const ntDef = interpretNTDefenseSuit(seat, cb, prior)
  if (ntDef) return ntDef

  // Direkt cue i motståndarnas öppningsfärg som vår sidas FÖRSTA aktion (inte ens
  // en dubbling före) = Michaels (tvåfärgshand). Har vår sida redan dubblat är
  // cuen däremot ett starkt krav, inte Michaels (familj 9).
  if (cb.strain !== 'NT' && isCueOfOpponentSuit(seat, cb.strain, prior) && !ownSideActed(seat, prior)) {
    const open = opening(prior)!
    const oppS = opponentSuits(seat, prior)
    if (open.cb.level === 1 && oppS.size === 1 && cb.strain === open.cb.strain) {
      return R('Michaels', { sv: `Michaels cue-bud (${cb.level}${sym}) — tvåfärgshand: ${michaelsPhrase(open.cb.strain)}, oftast 5–5.`, en: `Michaels cuebid (${cb.level}${sym}) — two-suiter: ${michaelsPhraseEn(open.cb.strain)}, usually 5–5.` })
    }
    // SENT cue (felrapport #80): motståndarna har visat två färger eller mer —
    // Michaels finns bara direkt över öppningen. Cuet är konstgjort: styrka och
    // de objudna färgerna; partnern beskriver sin hand. Krav.
    const unbid = ['S', 'H', 'D', 'C'].filter((s) => !oppS.has(s))
    const vis =
      unbid.length === 2
        ? `tvåfärgshand i de objudna färgerna ${NAME[unbid[0]]} och ${NAME[unbid[1]]} (oftast 5-5)`
        : unbid.length === 1
          ? `styrka och den objudna färgen ${NAME[unbid[0]]}`
          : 'styrka utan klar egen färg (frågar efter stopp för sang)'
    const visEn =
      unbid.length === 2
        ? `a two-suiter in the unbid suits ${NAME_EN[unbid[0]]} and ${NAME_EN[unbid[1]]} (usually 5-5)`
        : unbid.length === 1
          ? `strength and the unbid suit ${NAME_EN[unbid[0]]}`
          : 'strength without a clear suit of its own (asks for a stopper for notrump)'
    return T({
      text: { sv: `Cue-bud i motståndarnas ${name} (${cb.level}${sym}) — konstgjort (de har visat ${oppS.size} färger, så ingen tvåfärgscue över öppningen): ${vis}. Krav — partnern beskriver sin hand.`, en: `Cuebid in the opponents' ${nameEn} (${cb.level}${sym}) — artificial (they have shown ${oppS.size} suits, so no two-suited cuebid over the opening): ${visEn}. Forcing — partner describes the hand.` },
      confidence: 'trolig',
      forcing: 'krav-1-rond',
    })
  }

  // Systems on över partnerns naturliga 1NT (öppning ELLER inkliv): på 2-läget
  // är klöver/ruter/hjärter/spader KONVENTION, inte naturliga färger (felrapport
  // #53 + systems-on-bygget). 2♣ = Stayman, 2♦/2♥ = Jacoby-transfer, 2♠ = Minor
  // Suit Stayman. Betydelsen läses ur budet, aldrig ur handen.
  if (cb.level === 2 && partnerNaturalNT(seat, prior)) {
    if (cb.strain === 'C') {
      return R(
        'Stayman',
        { sv: `2♣ — Stayman: frågar efter partnerns 4-korts högfärg (svar 2♦ = ingen, ` +
          `2♥/2♠ = den högfärgen). Säger inget om klöver.`, en: `2♣ — Stayman: asks for partner's 4-card major (answers 2♦ = none, ` +
          `2♥/2♠ = that major). Says nothing about clubs.` },
      )
    }
    if (cb.strain === 'D' || cb.strain === 'H') {
      const target = cb.strain === 'D' ? 'hjärter' : 'spader'
      const targetEn = cb.strain === 'D' ? 'hearts' : 'spades'
      return R('Jacoby-transfer', { sv: `2${sym} — Jacoby-transfer: visar 5+ ${target}, partnern bjuder ${target} (säger inget om ${name}).`, en: `2${sym} — Jacoby transfer: shows 5+ ${targetEn}, partner bids ${targetEn} (says nothing about ${nameEn}).` })
    }
    if (cb.strain === 'S') {
      return R('Minor Suit Stayman', { sv: `2♠ — Minor Suit Stayman: 5-4+ i lågfärgerna utan högfärg, utgångs-/slamintresse (säger inget om spader).`, en: `2♠ — Minor Suit Stayman: 5-4+ in the minors without a major, game/slam interest (says nothing about spades).` })
    }
  }

  // Sangöppnarens/-inklivarens SVAR på partnerns konvention (felrapport #57:
  // 2♦ på Stayman lästes som "naturligt, minst 4 ruter"). Svaret på Stayman är
  // konvention (§4.3); fullföljd transfer lovar inget om egen längd.
  const conv = partnerNTConventionToAnswer(seat, prior)
  if (conv === 'C' && cb.level === 2) {
    if (cb.strain === 'D') {
      return R('Stayman-svar', { sv: `2♦ — svar på Stayman: ingen 4-korts högfärg. Säger inget om ruter.`, en: `2♦ — answer to Stayman: no 4-card major. Says nothing about diamonds.` })
    }
    if (cb.strain === 'H') {
      return R('Stayman-svar', { sv: `2♥ — svar på Stayman: 4 hjärter (kan ha 4 spader också).`, en: `2♥ — answer to Stayman: 4 hearts (may also have 4 spades).` })
    }
    if (cb.strain === 'S') {
      return R('Stayman-svar', { sv: `2♠ — svar på Stayman: 4 spader, förnekar 4 hjärter.`, en: `2♠ — answer to Stayman: 4 spades, denies 4 hearts.` })
    }
  }
  if ((conv === 'D' && cb.strain === 'H') || (conv === 'H' && cb.strain === 'S')) {
    if (cb.level === 2) {
      return R('fullföljd transfer', { sv: `2${sym} — fullföljer partnerns Jacoby-transfer (partnern visade 5+ ${name}). Säger inget om egen längd i ${name}.`, en: `2${sym} — completes partner's Jacoby transfer (partner showed 5+ ${nameEn}). Says nothing about own length in ${nameEn}.` })
    }
    if (cb.level === 3) {
      return R('superaccept', { sv: `3${sym} — superaccept av transfern: 4-korts ${name} och maximum, inbjuder utgång.`, en: `3${sym} — super-accept of the transfer: 4-card ${nameEn} support and a maximum, invites game.` }, 'inbjudan')
    }
  }

  // Systems on efter naturligt 2NT-återbud (1x–1y–2NT, §5.2). Checkbacken och
  // 5-3-jakten är KONVENTION — 3♣ är inte naturlig klöver. Läses ur sekvensen.
  const twoNT = twoNTRebidContext(seat, prior)
  if (twoNT) {
    const otherMajor = twoNT.responderMajor === 'H' ? 'S' : 'H'
    const n = twoNT.bids.length // antal kontraktsbud FÖRE detta
    const last = twoNT.bids[n - 1]

    // Steg 1 – svararens bud direkt efter 2NT (tre kontraktsbud före).
    if (n === 3 && seat === twoNT.responder) {
      if (cb.level === 3 && cb.strain === 'C') {
        return R('2NT-checkback', { sv: `3♣ — checkback efter partnerns 2NT-återbud (18–19 balanserad): frågar efter en dold 4-korts ${NAME[otherMajor]} eller 3-korts stöd i din ${NAME[twoNT.responderMajor]} (5+). Konstgjort — säger inget om klöver.`, en: `3♣ — checkback after partner's 2NT rebid (18–19 balanced): asks for a hidden 4-card ${NAME_EN[otherMajor]} suit or 3-card support for your ${NAME_EN[twoNT.responderMajor]} (5+). Artificial — says nothing about clubs.` })
      }
      if (cb.level === 3 && cb.strain === twoNT.responderMajor) {
        return R('2NT-återbud (5-3-jakt)', { sv: `3${sym} — visar en 5-korts ${name} och söker partnerns dolda 3-korts stöd (5-3-fit). Partnern höjer 4${sym} med stöd, annars 3NT.`, en: `3${sym} — shows a 5-card ${nameEn} suit and looks for partner's hidden 3-card support (5-3 fit). Partner raises to 4${sym} with support, otherwise 3NT.` })
      }
      if (cb.level === 3 && cb.strain === 'NT') {
        return R('3NT till spel', { sv: `3NT — till spel mittemot 18–19 balanserad; ingen högfärgsfit att jaga.`, en: `3NT — to play opposite 18–19 balanced; no major fit to look for.` })
      }
    }

    // Steg 2 – öppnarens svar på 3♣-checkbacken (sista budet före = 3♣).
    if (n === 4 && seat === twoNT.opener && last.level === 3 && last.strain === 'C') {
      if (cb.level === 3 && cb.strain === otherMajor) {
        return R('svar på 2NT-checkback', { sv: `3${sym} — svar på checkbacken: visar din dolda 4-korts ${name} (4-4-fit).`, en: `3${sym} — answer to the checkback: shows your hidden 4-card ${nameEn} suit (4-4 fit).` })
      }
      if (cb.level === 3 && cb.strain === twoNT.responderMajor) {
        return R('svar på 2NT-checkback', { sv: `3${sym} — svar på checkbacken: 3-korts stöd i partnerns ${name} (5-3-fit).`, en: `3${sym} — answer to the checkback: 3-card support for partner's ${nameEn} (5-3 fit).` })
      }
      if (cb.level === 3 && cb.strain === 'NT') {
        return R('svar på 2NT-checkback', { sv: `3NT — svar på checkbacken: varken dold 4-korts ${NAME[otherMajor]} eller 3-stöd i ${NAME[twoNT.responderMajor]}.`, en: `3NT — answer to the checkback: neither a hidden 4-card ${NAME_EN[otherMajor]} suit nor 3-card support for ${NAME_EN[twoNT.responderMajor]}.` }, 'avslut')
      }
    }

    // Steg 2b – öppnarens svar på svararens direkta 3M (5-3-jakt).
    if (n === 4 && seat === twoNT.opener && last.level === 3 && last.strain === twoNT.responderMajor) {
      if (cb.level === 4 && cb.strain === twoNT.responderMajor) {
        return R('svar på 2NT-återbud (5-3-jakt)', { sv: `4${sym} — höjer partnerns 5-korts ${name} med 3-korts stöd (5-3-fit, till spel).`, en: `4${sym} — raises partner's 5-card ${nameEn} with 3-card support (5-3 fit, to play).` })
      }
      if (cb.level === 3 && cb.strain === 'NT') {
        return R('svar på 2NT-återbud (5-3-jakt)', { sv: `3NT — bara 2-korts ${NAME[twoNT.responderMajor]}, ingen 5-3-fit → till spel i sang.`, en: `3NT — only 2-card ${NAME_EN[twoNT.responderMajor]}, no 5-3 fit → to play in notrump.` })
      }
    }

    // Steg 3 – svararen placerar den hittade högfärgsfiten (4♥/4♠).
    if (n === 5 && seat === twoNT.responder && cb.level === 4 && cb.strain !== 'NT') {
      return R('placering efter 2NT-checkback', { sv: `Utgång 4${sym} — placerar den högfärgsfit checkbacken hittade.`, en: `Game 4${sym} — places the contract in the major fit the checkback found.` })
    }
  }

  // Den OSTÖRDA 2/1-auktionen (motorbytet etapp 1): systembokens struktur §4–§6.
  if (!competitive) {
    const u = undisturbed(seat, prior)
    if (u) {
      const r = undisturbedMeaning(seat, cb, u, prior)
      if (r) return r
    }
  }

  // Svar på partnerns NEGATIVA dubbling: X:et visade 4+ kort i objudna
  // högfärger – öppnarens färgval är ett graderat SVAR, ingen egen spärr
  // (felrapport #9: 3♥/4♥ lästes som "lång färg, begränsad styrka").
  const negDblSuits = negativeDoubleShown(seat, prior)
  if (cb.strain !== 'NT' && negDblSuits.has(cb.strain)) {
    const last = lastContract(prior)!
    const minLevel = last.cb.level + (rankAbove(cb.strain, last.cb.strain) ? 0 : 1)
    if (isGameLevel(cb)) {
      return T({
        text: { sv: `Svar på partnerns negativa dubbling — utgång i ${name} (${cb.level}${sym}): partnern visade 4+ ${name}, du har fit och utgångsvärden.`, en: `Answer to partner's negative double — game in ${nameEn} (${cb.level}${sym}): partner showed 4+ ${nameEn}, you have a fit and game values.` },
        confidence: 'trolig',
        forcing: 'avslut',
      })
    }
    if (cb.level > minLevel) {
      return T({
        text: { sv: `Svar på partnerns negativa dubbling — hoppet till ${cb.level}${sym} är INBJUDANDE: partnern visade 4+ ${name}, du har fit och extra styrka (~16+).`, en: `Answer to partner's negative double — the jump to ${cb.level}${sym} is INVITATIONAL: partner showed 4+ ${nameEn}, you have a fit and extra strength (~16+).` },
        confidence: 'trolig',
        forcing: 'inbjudan',
      })
    }
    return T({
      text: { sv: `Svar på partnerns negativa dubbling — ${cb.level}${sym} väljer ${name} (partnern visade 4+ kort) med minimihand.`, en: `Answer to partner's negative double — ${cb.level}${sym} chooses ${nameEn} (partner showed 4+ cards) with a minimum hand.` },
      confidence: 'trolig',
      forcing: 'ej-krav',
    })
  }

  // Med en ETABLERAD 8-korts högfärgsfit är trumf redan bestämd. Ett nytt
  // FÄRGBUD under utgång (4♣/4♦/4♥ när spader är trumf) är då ett KONTROLLBUD
  // (cue) som visar första-rondskontroll och slamintresse – inte en färghöjning
  // och inte en höjning av partnerns andra färg. (Ägarrapport 2026-08-05, giv
  // 20261272: 4♣ lästes felaktigt som "stark höjning av partnerns ruter".)
  const majorFit = establishedMajorFit(seat, prior)
  if (
    majorFit &&
    cb.strain !== 'NT' &&
    cb.strain !== majorFit &&
    cb.level === 4 &&
    bidRank(cb) < bidRank({ level: 4, strain: majorFit })
  ) {
    return R('cue-bid', { sv: `Kontrollbud (${cb.level}${sym}) — ${NAME[majorFit]} är redan trumf (8-korts fit), så ${cb.level}${sym} visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name} och slamintresse. Partnern cue:ar tillbaka en egen kontroll eller stannar i 4${SYMBOL[majorFit]}.`, en: `Control bid (${cb.level}${sym}) — ${NAME_EN[majorFit]} are already trumps (8-card fit), so ${cb.level}${sym} shows a control (ace, king-queen, singleton or void — the opponents can't take two quick tricks) in ${nameEn} and slam interest. Partner cuebids a control back or stops in 4${SYMBOL[majorFit]}.` })
  }

  // Inklivarens utgångsförsök efter advancerns ENKLA höjning, och advancerns
  // svar (felrapport #85/#86, ägarbeslut 2026-09-26). Läses FÖRE de generiska
  // höjnings-/nyfärgsläsarna (förr: "ny färg 4+" resp. "lagen om totala stick").
  const tryCtx = overcallerAfterRaiseContext(seat, prior)
  if (tryCtx) {
    const M = tryCtx.major
    if (cb.strain === M && cb.level === 3) return R('inklivarens utgångsinvit', { sv: `${cb.level}${sym} — utgångsinvit: 16–17 hp utan 4-korts sidofärg mittemot din höjning (6–9). Partnern bjuder 4${SYMBOL[M]} med 8–9, passar med 6–7.`, en: `${cb.level}${sym} — game invitation: 16–17 HCP without a 4-card side suit opposite your raise (6–9). Partner bids 4${SYMBOL[M]} with 8–9, passes with 6–7.` })
    if (cb.strain === M && cb.level === 4) return R('inklivaren till utgång', { sv: `${cb.level}${sym} — 18+ totalpoäng mittemot din höjning (6–9). Till spel.`, en: `${cb.level}${sym} — 18+ total points opposite your raise (6–9). To play.` })
    if (cb.strain !== 'NT' && cb.strain !== M && !tryCtx.theirs.has(cb.strain) && bidRank(cb) < bidRank({ level: 3, strain: M })) {
      return R('inklivarens utgångsförsök (ny färg)', { sv: `${cb.level}${sym} — utgångsförsök: 16+ hp, 5+ ${NAME[M]} och 4 ${name}. Ej krav: partnern bjuder 3${SYMBOL[M]} med minimum (6–7) och 4${SYMBOL[M]} med maximum (8–9).`, en: `${cb.level}${sym} — game try: 16+ HCP, 5+ ${NAME_EN[M]} and 4 ${nameEn}. Non-forcing: partner bids 3${SYMBOL[M]} with a minimum (6–7) and 4${SYMBOL[M]} with a maximum (8–9).` })
    }
  }
  const ansCtx = advancerAnswersTryContext(seat, prior)
  if (ansCtx && cb.strain === ansCtx.major) {
    if (cb.level === 3) return R('advancern avböjer utgångsförsöket', { sv: `${cb.level}${sym} — avböjer partnerns utgångsförsök: minimum (6–7) för höjningen. Avslut.`, en: `${cb.level}${sym} — declines partner's game try: minimum (6–7) for the raise. Sign-off.` })
    if (cb.level === 4) return R('advancern accepterar utgångsförsöket', { sv: `${cb.level}${sym} — accepterar partnerns ${ansCtx.invite ? 'utgångsinvit' : 'utgångsförsök'}: maximum (8–9) för höjningen. Till spel.`, en: `${cb.level}${sym} — accepts partner's ${ansCtx.invite ? 'game invitation' : 'game try'}: maximum (8–9) for the raise. To play.` })
  }

  // Störd stark 2♣ (felrapport #151): partnern öppnade 2♣ (konstgjort), de
  // klev in i en färg och detta är mitt första bud — en EGEN färg, aldrig en
  // höjning (förr lästes 2♣–(2♥)–3♣ som "stöd för partnerns klöver", ej krav).
  {
    const bud = prior.filter((c) => c.bid !== 'P')
    const inkliv = bud.length === 2 ? parseBid(bud[1].bid) : null
    if (bud.length === 2 && bud[0].seat === PARTNER[seat] && bud[0].bid === '2C' && SIDE[bud[1].seat] !== SIDE[seat] && inkliv && inkliv.strain !== 'NT' && cb.strain !== 'NT' && cb.strain !== inkliv.strain) {
      return R('fritt bud över störd 2♣', { sv: `${cb.level}${sym} — egen färg över deras inkliv: naturligt, 5+ ${name}. Partnerns 2♣ var konstgjort, så budet är ingen höjning. Utgångskrav.`, en: `${cb.level}${sym} — own suit over their overcall: natural, 5+ ${nameEn}. Partner's 2♣ was artificial, so this is not a raise. Game forcing.` }, 'utgangskrav')
    }
  }

  // Stöd/höjning i partnerns visade färg.
  if (cb.strain !== 'NT' && partnerSuits.has(cb.strain)) {
    const comp = competitive ? ' Samtidigt tar du budet vidare i konkurrensen.' : ''
    const compEn = competitive ? ' At the same time you push the bidding on in the competition.' : ''
    if (isGameLevel(cb)) {
      return T({
        text: { sv: `Utgångsbud i ${name} (${cb.level}${sym}) — du stöder partnerns ${name} och höjer till utgång.${comp}`, en: `Game bid in ${nameEn} (${cb.level}${sym}) — you support partner's ${nameEn} and raise to game.${compEn}` },
        confidence: 'trolig',
        forcing: 'avslut',
      })
    }
    if (isJumpRaise(cb, PARTNER[seat], prior)) {
      // En hopphöjning i konkurrens är preemptiv (lagen om totala stick, ej krav)
      // om jag INTE är öppnaren; öppnarens hopphöjning är ett utgångsförsök. (Familj 9.)
      if (opponentsInterfered(seat, prior) && !iAmOpener(seat, prior)) {
        return T({
          text: { sv: `Höjning i ${name} (${cb.level}${sym}) — konkurrenshöjning med hopp: fördelningsstöd som tar upp budgivningen (lagen om totala stick), inte en styrkeinbjudan.${comp}`, en: `Raise in ${nameEn} (${cb.level}${sym}) — competitive jump raise: distributional support that takes up bidding space (Law of Total Tricks), not a strength invitation.${compEn}` },
          confidence: 'trolig',
          forcing: 'ej-krav',
        })
      }
      return T({
        text: { sv: `Inbjudande höjning i ${name} (${cb.level}${sym}) — bra stöd men begränsad styrka. Partnern kan stanna eller gå vidare mot utgång (och slam med kontrollbud).${comp}`, en: `Invitational raise in ${nameEn} (${cb.level}${sym}) — good support but limited strength. Partner can stop or go on toward game (and slam with control bids).${compEn}` },
        confidence: 'trolig',
        forcing: 'inbjudan',
      })
    }
    // Har JAG dubblat (upplysning) och höjer nu partnerns svarsfärg = jag har
    // mer än ett minimum → inbjudande (dubblaren höjer). (Familj 9.)
    if (iDoubledFirst(seat, prior) && opponentsInterfered(seat, prior)) {
      const open = opening(prior)
      if (open && SIDE[open.seat] !== SIDE[seat]) {
        return T({
          text: { sv: `Dubblaren höjer partnerns ${name} (${cb.level}${sym}) — inbjudande: du dubblade och höjer nu, alltså extra styrka utöver ett minimum.`, en: `The doubler raises partner's ${nameEn} (${cb.level}${sym}) — invitational: you doubled and now raise, so extra strength beyond a minimum.` },
          confidence: 'trolig',
          forcing: 'inbjudan',
        })
      }
    }
    // En enkel höjning i konkurrens (även efter en dubbling) är ej krav; en
    // höjning av partnerns SPÄRR är ett avslut (lagen om totala stick). (Familj 9.)
    return T({
      text: { sv: `Höjning i ${name} (${cb.level}${sym}) — du har stöd för partnerns färg.${comp}`, en: `Raise in ${nameEn} (${cb.level}${sym}) — you have support for partner's suit.${compEn}` },
      confidence: 'trolig',
      forcing: raisesPartnerPreempt(seat, cb, prior) ? 'avslut' : opponentsInterfered(seat, prior) ? 'ej-krav' : undefined,
    })
  }

  // Hål D steg 2 (2026-09-30, §7.8 c): buden EFTER partnerns cue-höjning av vår
  // högfärgsöppning — öppnarens svar, kontrollbudsronden, essfrågan och
  // avsluten. Ligger före cue-blocket: höjarens 4♦ i deras färg är här ett
  // kontrollbud, inte en ny cue-höjning.
  {
    const cr = cueRaiseFortsattning(seat, cb, prior)
    if (cr) return cr
  }

  // Felrapport #100 (2026-10-06): NEGATIV-DUBBLARENS STOPPFRÅGA. Partnern
  // öppnade 1 i färg, jag dubblade negativt, partnern svarade i färg — min cue
  // i deras färg är ingen slamhöjning utan en FRÅGA: utgångsvärden utan stopp
  // i deras färg; partnern bjuder 3NT med stopp, annars färg. Och partnerns
  // svar på den frågan: sang = stopp, färg = inget stopp (frågaren placerar).
  {
    const sf = stoppfragan(seat, cb, prior)
    if (sf) return sf
  }


  // Äkta cue i motståndarnas färg när vår sida redan bjudit = stark höjning av
  // partnerns färg. Advancerns/svararens cue-höjning av partnerns färg är en
  // konstlad limithöjning+ (krav 1 rond, alertpliktig); öppnarens och den
  // negativa dubblarens cue är däremot ett utgångskrav i konkurrens och alertas
  // inte i registret. (Familj 9: rollen avgör.)
  if (cb.strain !== 'NT' && !ownSuits.has(cb.strain) && isCueOfOpponentSuit(seat, cb.strain, prior)) {
    const partnerSuit = [...partnerSuits][0]
    const where = partnerSuit ? ` av partnerns ${NAME[partnerSuit]}` : ''
    const whereEn = partnerSuit ? ` of partner's ${NAME_EN[partnerSuit]}` : ''
    const text: Flersprak = {
      sv: `Cue-bud i motståndarnas ${name} (${cb.level}${sym}) — stark höjning${where} (minst limithöjning, krav). Partnern kan stanna eller gå vidare mot slam med kontrollbud.`,
      en: `Cuebid in the opponents' ${nameEn} (${cb.level}${sym}) — strong raise${whereEn} (at least a limit raise, forcing). Partner can stop or go on toward slam with control bids.`,
    }
    const iDoubled = prior.some((c) => c.seat === seat && c.bid === 'X')
    // Rapport #144 (2026-12-13, bok §5.8): ÖPPNARENS cue efter partnerns
    // naturliga svar och deras konkurrens är ingen höjning — den visar extra
    // utan ett klart naturligt bud och ber svararen välja utgång. Speglar
    // beslutsraden i contested-continuations.ts (ett eget bud, ett svar från
    // partnern, ingen dubbling från vår sida).
    const arKontrakt = (b: string) => /^[1-7](C|D|H|S|NT)$/.test(b)
    const mina = prior.filter((c) => c.seat === seat && arKontrakt(c.bid))
    const partnerns = prior.filter((c) => c.seat === PARTNER[seat] && arKontrakt(c.bid))
    const partnerDubblade = prior.some((c) => c.seat === PARTNER[seat] && (c.bid === 'X' || c.bid === 'XX'))
    if (iAmOpener(seat, prior) && !iDoubled && !partnerDubblade && mina.length === 1 && partnerns.length === 1) {
      return R('öppnarens cue (extra i konkurrens)', {
        sv: `Cue-bud i motståndarnas ${name} (${cb.level}${sym}) — extra styrka (15+) utan ett klart naturligt bud. Lovar inget stöd i din färg. Krav: du väljer utgång — 3NT med stopp i ${name}, annars din egen långa färg eller stöd i partnerns färg.`,
        en: `Cuebid in the opponents' ${nameEn} (${cb.level}${sym}) — extra values (15+) without a clear natural bid. Does not promise support for your suit. Forcing: you choose the game — 3NT with a stopper in ${nameEn}, otherwise your own long suit or support for partner's suit.`,
      }, Number(partnerns[0].bid[0]) >= 2 ? 'utgangskrav' : 'krav-1-rond') // 2-lägessvaret (10+) + 15 = utgång; mot ett 1-lägessvar (6+) bara rondkrav
    }
    if (!iAmOpener(seat, prior) && !iDoubled) return R('cue (limithöjning+)', text)
    // Öppnarens/dubblarens cue är ett utgångskrav i konkurrens (alertpliktigt cue).
    return R('cue (krav)', text)
  }

  // Öppnarens svar på partnerns cue-höjning över den EGNA svaga tvåan
  // (felrapport #82): egen färg = minimum/utgång, 3NT = maximum med stopp.
  {
    const cueAns = weakTwoCueAnswer(seat, cb, prior)
    if (cueAns) return cueAns
  }

  // Rebjuden egen färg. I konkurrens: svararens fria rebud visar extra
  // (inbjudan); öppnarens/inklivarens rebud är minimum (ej krav). (Familj 9.)
  if (cb.strain !== 'NT' && ownSuits.has(cb.strain)) {
    return T({
      text: { sv: `Rebjuder ${name} (${cb.level}${sym}) — visar extra längd i färgen (oftast 6+ kort).`, en: `Rebids ${nameEn} (${cb.level}${sym}) — shows extra length in the suit (usually 6+ cards).` },
      confidence: 'trolig',
      forcing: opponentsInterfered(seat, prior) ? (freeResponder(seat, prior) && !iAmOpener(seat, prior) ? 'inbjudan' : 'ej-krav') : undefined,
    })
  }

  // Sangbud.
  if (cb.strain === 'NT') {
    // 4NT med ÖVERENSKOMMEN trumf (båda i paret har bjudit färgen) är aldrig
    // naturligt: essfrågan 1430 RKC (§6.1). Felrapport #9. Utan överenskommen
    // trumf gäller standardregeln (felrapport #10): essfråga även när sidans
    // senaste naturliga bud var en FÄRG (t.ex. 4NT på partnerns spärr) –
    // kvantitativt bara över sang.
    if (cb.level === 4) {
      const trump = agreedSuit(seat, prior) ?? askTrumpFallback(seat, prior)
      if (trump) {
        return R(
          '1430 RKC',
          { sv: `4 sang — essfråga (1430 RKC) med ${NAME[trump]} som trumf. ` +
            `Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`, en: `4NT — ace ask (1430 RKC) with ${NAME_EN[trump]} as trumps. ` +
            `Partner answers in steps: 5♣ = 1/4 keycards, 5♦ = 0/3, 5♥ = 2 without the trump queen, 5♠ = 2 with.` },
        )
      }
    }
    const stopp = competitive
      ? opponentSuits(seat, prior).size >= 2
        ? ' (lovar stopp i motståndarnas färger)'
        : ' (lovar stopp i motståndarnas färg)'
      : ''
    const stoppEn = competitive
      ? opponentSuits(seat, prior).size >= 2
        ? " (promises stoppers in the opponents' suits)"
        : " (promises a stopper in the opponents' suit)"
      : ''
    // 2NT-KONVENTIONER i konkurrens (familj 9), lästa ur sitsen:
    const nt2 = interpretCompetitive2NT(seat, cb, prior)
    if (nt2) return nt2
    // 1NT-INKLIV: motståndarna öppnade och vår sida är ännu objuden. Ett direkt
    // 1NT-inkliv visar 15–18 balanserad med stopp i deras färg (kör 1NT-systemet);
    // i balansering (deras öppning har gått pass runt) 11–14. Felrapport #52 –
    // lästes felaktigt som ett svagt svar (6–11 hp). Facit: overcalls.ts §7.
    if (cb.level === 1 && !ownSideHasBid(seat, prior)) {
      const open = opening(prior)!
      const theirSuit = open.cb.strain !== 'NT' ? NAME[open.cb.strain] : 'motståndarnas färg'
      const theirSuitEn = open.cb.strain !== 'NT' ? NAME_EN[open.cb.strain] : "the opponents' suit"
      const balancing = inBalancingSeat(prior)
      const range = balancing ? '11–14 hp' : '15–18 hp'
      const rangeEn = balancing ? '11–14 HCP' : '15–18 HCP'
      const kind = balancing ? '1NT-inkliv i balansering (återöppning)' : '1NT-inkliv'
      const kindEn = balancing ? '1NT overcall in the balancing seat (reopening)' : '1NT overcall'
      return T({
        text: { sv: `1 sang — ${kind}: ${range}, balanserad med stopp i ${theirSuit} (kör 1NT-systemet).`, en: `1NT — ${kindEn}: ${rangeEn}, balanced with a stopper in ${theirSuitEn} (runs the 1NT system).` },
        confidence: 'trolig',
        forcing: 'ej-krav',
      })
    }
    if (cb.level >= 3) {
      return T({ text: { sv: `${cb.level} sang — till spel, balanserad hand${stopp}.`, en: `${cb.level}NT — to play, balanced hand${stoppEn}.` }, confidence: 'trolig', forcing: 'avslut' })
    }
    // Öppnarens EGET sangåterbud efter att ha öppnat i FÄRG beskriver styrka/form
    // (budsystem.md §5.2), inte en svag hand: 1NT = balanserad minimihand
    // (~12–14 hp; 15–17 hade öppnat 1NT), 2NT = stark balanserad (~18–19 hp).
    // Felrapport #24: 1NT-återbudet kallades felaktigt "svag balanserad hand".
    const open = opening(prior)
    // Öppnarens 2NT-återbud efter partnerns 2-ÖVER-1 (§5.3, felrapport #58):
    // ingen hoppstyrka utan "balanserad utan extra form" — och hela auktionen
    // är utgångskrav, så partnern får aldrig passa.
    if (cb.level === 2 && open && open.seat === seat && open.cb.strain !== 'NT' && twoOverOneGameForce(seat, prior)) {
      return T({
        text: { sv: `Återbud 2 sang efter partnerns 2-över-1 — balanserad hand utan extra form (~12–15 hp). Utgångskravet gäller: partnern får inte passa.`, en: `2NT rebid after partner's 2/1 — balanced hand without extra shape (~12–15 HCP). The game force applies: partner may not pass.` },
        confidence: 'trolig',
        forcing: 'utgangskrav',
      })
    }
    if (open && open.seat === seat && open.cb.strain !== 'NT') {
      if (cb.level === 1) {
        return T({
          text: { sv: `Återbud 1 sang — balanserad minimihand (~12–14 hp; 15–17 hade öppnat 1 sang)${stopp}.`, en: `1NT rebid — balanced minimum hand (~12–14 HCP; with 15–17 I would have opened 1NT)${stoppEn}.` },
          confidence: 'trolig',
          forcing: competitive ? 'ej-krav' : undefined,
        })
      }
      // 2NT-återbud: uncontested hopp = 18–19 hp (inbjuder utgång); i konkurrens
      // är öppnarens 2NT ett naturligt återbud (ej krav). (Familj 9.)
      return T({
        text: { sv: `Återbud 2 sang — stark balanserad hand (~18–19 hp), inbjuder utgång${stopp}.`, en: `2NT rebid — strong balanced hand (~18–19 HCP), invites game${stoppEn}.` },
        confidence: 'trolig',
        forcing: competitive ? 'ej-krav' : 'inbjudan',
      })
    }
    // Övriga sangbud (svararens/advancerns): begränsat svar, inte en spärr. I
    // konkurrens är svaret/advancen naturligt och ej krav (familj 9).
    const range = cb.level === 1 ? '6–11 hp, balanserad, saknar stöd och bättre bud' : 'inbjudande balanserad hand (~11–12 hp)'
    const rangeEn = cb.level === 1 ? '6–11 HCP, balanced, no support and no better bid' : 'invitational balanced hand (~11–12 HCP)'
    const otherForcing = competitive ? 'ej-krav' : cb.level === 2 ? 'inbjudan' : undefined
    return T({ text: { sv: `${cb.level} sang — ${range}${stopp}.`, en: `${cb.level}NT — ${rangeEn}${stoppEn}.` }, confidence: 'trolig', forcing: otherForcing })
  }

  // 2-ÖVER-1 (§4.2, felrapport #58): svararens FÖRSTA bud, en ny LÄGRE färg
  // på 2-läget över partnerns 1-färgsöppning, ostört och opassad = utgångskrav.
  if (isTwoOverOneResponse(seat, cb, prior)) {
    return T({
      text: { sv: `${cb.level}${sym} — 2-över-1: naturligt, 4+ (oftast 5+) ${name} och 12+ hp. Utgångskrav — ingen av er får passa under utgång.`, en: `${cb.level}${sym} — 2/1: natural, 4+ (usually 5+) ${nameEn} and 12+ HCP. Game forcing — neither of you may pass below game.` },
      confidence: 'trolig',
      forcing: 'utgangskrav',
    })
  }

  // Ny färg med hopp. Ett HOPPINKLIV (motståndarna öppnade, vår sida gör sin
  // första aktion) är ett svagt spärrinkliv (ej krav); annars ett svagt hoppskift
  // som inbjuder. (Familj 9.)
  const last = lastContract(prior)
  const isJump = last ? cb.level > last.cb.level + (rankAbove(cb.strain, last.cb.strain) ? 0 : 1) : false
  if (isJump) {
    const open = opening(prior)
    const jumpOvercall = !!open && SIDE[open.seat] !== SIDE[seat] && !ownSideActed(seat, prior)
    if (jumpOvercall) {
      // På utgångsnivå (felrapport #80): lång färg, till spel eller offring — inte
      // det svaga 2-/3-lägeshoppet på ~7–10 hp.
      if (cb.level >= 4) {
        return T({
          text: { sv: `Spärrinkliv på utgångsnivå i ${name} (${cb.level}${sym}) — lång färg (7+ kort), till spel eller som offring; styrkan ligger i formen, inte i honnörspoängen. Ej krav.`, en: `Preemptive overcall at game level in ${nameEn} (${cb.level}${sym}) — long suit (7+ cards), to make or as a sacrifice; the strength lies in the shape, not the high-card points. Non-forcing.` },
          confidence: 'trolig',
          forcing: 'ej-krav',
        })
      }
      return T({
        text: { sv: `Hoppinkliv i ${name} (${cb.level}${sym}) — spärrartat inkliv: lång färg (6+ kort, gärna 7) med begränsad styrka (~7–10 hp). Ej krav.`, en: `Jump overcall in ${nameEn} (${cb.level}${sym}) — preemptive overcall: long suit (6+ cards, preferably 7) with limited strength (~7–10 HCP). Non-forcing.` },
        confidence: 'trolig',
        forcing: 'ej-krav',
      })
    }
    const partnerSuit = [...partnerSuits][0]
    const short = partnerSuit ? `, ofta kort i partnerns ${NAME[partnerSuit]}` : ''
    const shortEn = partnerSuit ? `, often short in partner's ${NAME_EN[partnerSuit]}` : ''
    return T({
      text: { sv: `Hoppbud i ${name} (${cb.level}${sym}) — lång färg (6+ kort, gärna 7) med begränsad styrka (~7–10 hp)${short}; inbjuder till utgång i ${name}.`, en: `Jump bid in ${nameEn} (${cb.level}${sym}) — long suit (6+ cards, preferably 7) with limited strength (~7–10 HCP)${shortEn}; invites game in ${nameEn}.` },
      confidence: 'trolig',
      forcing: 'inbjudan',
    })
  }
  // INKLIV utan hopp (felrapport #80): motståndarna öppnade och vår sida gör sin
  // FÖRSTA aktion i en ny färg (inte deras). Direkt eller i balansering = enkelt
  // inkliv (§7.1: bra 5+ färg, färgkvalitet före poäng); sent — när de redan
  // visat två färger — lång färg och spelstyrka snarare än poäng. Förr lästes
  // det som "ny färg, minst 4 kort".
  {
    const open = opening(prior)
    if (open && SIDE[open.seat] !== SIDE[seat] && !ownSideActed(seat, prior) && !isCueOfOpponentSuit(seat, cb.strain, prior)) {
      const oppS = opponentSuits(seat, prior)
      if (oppS.size >= 2 || cb.level >= 4) {
        return T({
          text: { sv: `Inkliv i ${name} (${cb.level}${sym}) sent i motståndarnas budgivning — lång färg (6+ kort), spelstyrka snarare än poäng; kan vara en offring. Ej krav.`, en: `Overcall in ${nameEn} (${cb.level}${sym}) late in the opponents' auction — long suit (6+ cards), playing strength rather than points; may be a sacrifice. Non-forcing.` },
          confidence: 'trolig',
          forcing: 'ej-krav',
        })
      }
      const bal = inBalancingSeat(prior)
      const range =
        cb.level === 1
          ? bal ? '5–16 hp (i balansering, "lånad kung")' : '8–16 hp'
          : cb.level === 2
            ? bal ? '7–16 hp (i balansering, "lånad kung")' : '10–16 hp'
            : '~11–16 hp'
      const rangeEn =
        cb.level === 1
          ? bal ? '5–16 HCP (in the balancing seat, "borrowed king")' : '8–16 HCP'
          : cb.level === 2
            ? bal ? '7–16 HCP (in the balancing seat, "borrowed king")' : '10–16 HCP'
            : '~11–16 HCP'
      const langd = cb.level === 1 ? '5+' : '5+ (oftast 6)'
      const langdEn = cb.level === 1 ? '5+' : '5+ (usually 6)'
      return T({
        text: { sv: `Inkliv i ${name} (${cb.level}${sym}) — naturligt: bra ${langd} ${name}, ${range}. Färgkvalitet går före poäng. Ej krav.`, en: `Overcall in ${nameEn} (${cb.level}${sym}) — natural: good ${langdEn} ${nameEn}, ${rangeEn}. Suit quality comes before points. Non-forcing.` },
        confidence: 'trolig',
        forcing: 'ej-krav',
      })
    }
  }
  // (Flykten över deras X av vårt 1 sang finns inte längre: systems on sedan
  // 2026-09-18 — läses av interpretOur1NTContested.)
  {
    const o = opening(prior)
    const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && c.bid !== 'P')
    // Svag rymning över partnerns 2 sang-återbud i KONKURRENS (fältfynd
    // 2026-09-10, ägarbeslut B; byggd 2026-09-13): svararen som bara passat
    // bjuder 3 i en högfärg = 5+ kort, för svag för sang — till spel (avslut).
    const theirBids = prior.filter((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid))
    if (
      o && o.seat === PARTNER[seat] && o.cb.level === 1 && o.cb.strain !== 'NT' && cb.level === 3 && isMajor(cb.strain) &&
      theirBids.length > 0 && ours.length === 2 && ours.every((c) => c.seat === PARTNER[seat]) && ours[1].bid === '2NT'
    ) {
      return T({
        text: { sv: `Svag rymning ${cb.level}${sym} — 5+ ${name}, för svag för sang; till spel över partnerns 2 sang-återbud i konkurrens. Ej krav.`, en: `Weak escape ${cb.level}${sym} — 5+ ${nameEn}, too weak for notrump; to play over partner's 2NT rebid in competition. Non-forcing.` },
        confidence: 'trolig',
        forcing: 'avslut',
      })
    }
  }
  // Har JAG dubblat och bjuder nu en NY färg visar det värden utöver dubblingen:
  // upplysningsdubblaren (motståndarna öppnade) är stark och forcerande ('starkt
  // återbud'); den negativa dubblaren (vår sida öppnade) är inbjudande. (Familj 9.)
  if (opponentsInterfered(seat, prior) && iDoubledFirst(seat, prior)) {
    const open = opening(prior)
    // Dubblade PARTNERN efter min upplysningsdubbling (responsiv X) är min färg
    // det TVINGADE svaret på den — inte ett starkt återbud (frö 20271014,
    // slutförandet 2026-09-13: "17+, krav" gav catch-allen 5♣ på 10 hp).
    if (open && SIDE[open.seat] !== SIDE[seat] && prior.some((c) => c.seat === PARTNER[seat] && c.bid === 'X')) {
      return T({ text: { sv: `Svar på partnerns responsiva dubbling (${cb.level}${sym}) — väljer ${name} som partnern bad om; tvingat, lovar inget utöver upplysningsdubblingen (12–15). Ej krav.`, en: `Answer to partner's responsive double (${cb.level}${sym}) — chooses ${nameEn} as partner asked; forced, promises nothing beyond the takeout double (12–15). Non-forcing.` }, confidence: 'trolig', forcing: 'ej-krav' })
    }
    if (open && SIDE[open.seat] !== SIDE[seat]) {
      return T({ text: { sv: `Starkt återbud i ny färg (${cb.level}${sym}) — du dubblade och bjuder nu egen ${name}: en stark hand (~17+), krav.`, en: `Strong rebid in a new suit (${cb.level}${sym}) — you doubled and now bid your own ${nameEn}: a strong hand (~17+), forcing.` }, confidence: 'trolig', forcing: 'krav-1-rond' })
    }
    return T({ text: { sv: `Ny färg ${name} (${cb.level}${sym}) efter din negativa dubbling — inbjudande med värden och egen längd.`, en: `New suit ${nameEn} (${cb.level}${sym}) after your negative double — invitational with values and length of your own.` }, confidence: 'trolig', forcing: 'inbjudan' })
  }

  // Öppnarens svar på partnerns NEGATIVA dubbling när fjärde hand bjudit vidare
  // (felrapport #88, ägarens struktur 2026-09-28): 1x–(y)–X–(z)–bud = svaret på
  // dubblingen — 4+ i en objuden högfärg, kan vara minimum. Ej krav.
  {
    const open = opening(prior)
    const ourBids = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && !!parseBid(c.bid))
    const partnerX = prior.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
    const theirBids = prior.filter((c) => SIDE[c.seat] !== SIDE[seat] && !!parseBid(c.bid))
    if (
      open && open.seat === seat && open.cb.level === 1 && open.cb.strain !== 'NT' &&
      ourBids.length === 1 && partnerX.length === 1 && partnerX[0].bid === 'X' &&
      theirBids.length === 2 && prior.indexOf(theirBids[1]) > prior.indexOf(partnerX[0]) &&
      theirBids[0].bid !== '1NT' && cb.strain !== open.cb.strain && isMajor(cb.strain)
    ) {
      return R('svar på negativ dubbling', { sv: `${B(cb)} — svar på partnerns negativa dubbling trots deras ${theirBids[1].bid.replace('C', '♣').replace('D', '♦').replace('H', '♥').replace('S', '♠')}: 4+ ${name}, kan vara minimum. Ej krav.`, en: `${BE(cb)} — answer to partner's negative double despite their ${theirBids[1].bid.replace('C', '♣').replace('D', '♦').replace('H', '♥').replace('S', '♠')}: 4+ ${nameEn}, can be a minimum. Non-forcing.` }, 'ej-krav')
    }
  }

  // Ett fritt bud i ny färg på 2-läget i konkurrens lovar 5+ (med 4 kort dubblar
  // man för att visa färgen) — live-prov 2026-09-12. Ett 1-läges fritt bud, och
  // ostörda nya färger, är 4+.
  const twoLevelFreeBid = opponentsInterfered(seat, prior) && freeResponder(seat, prior) && cb.level >= 2
  // Öppnarens REVERSE (högre ny färg på 2-läget) i konkurrens = 5-4 utan stopp i
  // deras färg, rondkrav (ägarregel 2026-09-12) — som en ostörd reverse.
  const openReverse = opening(prior)
  // Bara efter partnerns FRIA BUD (kontraktsbud) och när vår sida inte dubblat —
  // annars är det svaret på en negativ dubbling (ej krav), inte 5-4-budet.
  const partnerFreeBid = prior.some((c) => c.seat === PARTNER[seat] && !!parseBid(c.bid))
  const ourDoubled = prior.some((c) => SIDE[c.seat] === SIDE[seat] && c.bid === 'X')
  const openerReverse = !!openReverse && openReverse.cb.strain !== 'NT' && iAmOpener(seat, prior) &&
    partnerFreeBid && !ourDoubled &&
    cb.strain !== openReverse.cb.strain && cb.level >= 2 && rankAbove(cb.strain, openReverse.cb.strain)
  return T({
    text: { sv: twoLevelFreeBid
      ? `Fritt bud i ny färg ${name} (${cb.level}${sym}) — naturligt, 5+ ${name} och värden (10+), rondkrav (med bara 4 kort dubblar man i stället).`
      : openerReverse && opponentsInterfered(seat, prior)
      ? `Reverse i konkurrens (${cb.level}${sym}) — 5-4 (5 i öppningsfärgen + 4 ${name}) utan stopp i deras färg, rondkrav.`
      : `Ny färg ${name} (${cb.level}${sym}) — naturligt, visar minst 4 kort i ${name}.`, en: twoLevelFreeBid
      ? `Free bid in a new suit, ${nameEn} (${cb.level}${sym}) — natural, 5+ ${nameEn} and values (10+), forcing one round (with only 4 cards you double instead).`
      : openerReverse && opponentsInterfered(seat, prior)
      ? `Reverse in competition (${cb.level}${sym}) — 5-4 (5 in the opening suit + 4 ${nameEn}) without a stopper in their suit, forcing one round.`
      : `New suit ${nameEn} (${cb.level}${sym}) — natural, shows at least 4 cards in ${nameEn}.` },
    confidence: 'trolig',
    // Ny färg i konkurrens (även efter en ren dubbling): svararens fria bud och
    // öppnarens reverse är krav 1 rond, övriga inkliv/advance/återbud är
    // naturliga och ej krav; helt ostört är en ny färg krav 1 rond. (Familj 9.)
    forcing: opponentsInterfered(seat, prior) ? (freeResponder(seat, prior) || openerReverse ? 'krav-1-rond' : 'ej-krav') : 'krav-1-rond',
  })
}

/**
 * Inklivaren efter advancerns ENKLA höjning (felrapport #85/#86): jag klev in
 * naturligt på 1-läget i en HÖGFÄRG över deras färgöppning, partnern höjde
 * enkelt (2M) och det är senaste kontraktsbudet; vår sida har inte dubblat.
 */
function overcallerAfterRaiseContext(seat: Seat, prior: ResolvedCall[]): { major: string; theirs: Set<string> } | null {
  const open = opening(prior)
  if (!open || SIDE[open.seat] === SIDE[seat] || open.cb.strain === 'NT') return null
  if (prior.some((c) => SIDE[c.seat] === SIDE[seat] && (c.bid === 'X' || c.bid === 'XX'))) return null
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  if (ours.length !== 2 || ours[0].seat !== seat || ours[1].seat !== PARTNER[seat]) return null
  const mine = parseBid(ours[0].bid)!
  const adv = parseBid(ours[1].bid)!
  const theirs = opponentSuits(seat, prior)
  if (mine.level !== 1 || (mine.strain !== 'H' && mine.strain !== 'S') || theirs.has(mine.strain)) return null
  if (adv.strain !== mine.strain || adv.level !== 2) return null
  const last = lastContract(prior)
  if (!last || last.seat !== PARTNER[seat]) return null
  return { major: mine.strain, theirs }
}

/**
 * Advancern svarar på inklivarens utgångsförsök/utgångsinvit (felrapport
 * #85/#86): partnern klev in 1M, jag höjde 2M, partnern bjöd ny färg under 3M
 * (försök) eller 3M (invit) som senaste kontraktsbud.
 */
function advancerAnswersTryContext(seat: Seat, prior: ResolvedCall[]): { major: string; invite: boolean } | null {
  const open = opening(prior)
  if (!open || SIDE[open.seat] === SIDE[seat] || open.cb.strain === 'NT') return null
  if (prior.some((c) => SIDE[c.seat] === SIDE[seat] && (c.bid === 'X' || c.bid === 'XX'))) return null
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  if (ours.length !== 3 || ours[0].seat !== PARTNER[seat] || ours[1].seat !== seat || ours[2].seat !== PARTNER[seat]) return null
  const oc = parseBid(ours[0].bid)!
  const raise = parseBid(ours[1].bid)!
  const tryBid = parseBid(ours[2].bid)!
  const theirs = opponentSuits(seat, prior)
  if (oc.level !== 1 || (oc.strain !== 'H' && oc.strain !== 'S') || theirs.has(oc.strain)) return null
  if (raise.strain !== oc.strain || raise.level !== 2) return null
  const invite = tryBid.strain === oc.strain && tryBid.level === 3
  const newSuit = tryBid.strain !== 'NT' && tryBid.strain !== oc.strain && !theirs.has(tryBid.strain) && bidRank(tryBid) < bidRank({ level: 3, strain: oc.strain })
  if (!invite && !newSuit) return null
  const last = lastContract(prior)
  if (!last || last.seat !== PARTNER[seat]) return null
  return { major: oc.strain, invite }
}

/** Rankar `a` direkt över `b` på samma nivå (för hopp-bedömning)? */
function rankAbove(a: string, b: string): boolean {
  const order = ['C', 'D', 'H', 'S', 'NT']
  return order.indexOf(a) > order.indexOf(b)
}

/** Är budet en HÖJNING med hopp i `partner`s färg (mer än enkel höjning)? */
function isJumpRaise(cb: ParsedBid, partner: Seat, prior: ResolvedCall[]): boolean {
  let partnerLevel = 0
  for (const c of prior) {
    const p = parseBid(c.bid)
    if (c.seat === partner && p && p.strain === cb.strain) partnerLevel = p.level
  }
  return partnerLevel > 0 && cb.level > partnerLevel + 1
}

// ---- Kravnivå i KONKURRENS (motorbytet etapp 4 familj 9) --------------------
// De generiska läsarna (ny färg, höjning, rebjuden färg) satte ingen kravnivå i
// störda auktioner. Den härleds ur ROLLEN — vem öppnade och vem jag är —
// eftersom systemet ger samma budtyp olika kravnivå beroende på stolen:
//   • ny färg: svararens (opassade) FRIA bud är krav 1 rond; inkliv/advance/
//     öppnarens återbud är naturliga och ej krav.
//   • höjning: en enkel höjning i konkurrens är ej krav (utom höjning av en
//     spärr, som är ett avslut).
//   • rebjuden egen färg: svararens fria rebud visar extra (inbjudan); öppnarens/
//     inklivarens rebud är minimum (ej krav).
// Läses ur den nakna auktionen, aldrig ur handen (kikvakten låser det).

/** Har motståndarsidan (sett från `seat`) gjort NÅGON aktion (bud, X eller XX)? */
function opponentsInterfered(seat: Seat, prior: ResolvedCall[]): boolean {
  return prior.some((c) => SIDE[c.seat] !== SIDE[seat] && c.bid !== 'P')
}

/** Har den EGNA sidan (sett från `seat`) gjort någon aktion (även X/XX)? */
function ownSideActed(seat: Seat, prior: ResolvedCall[]): boolean {
  return prior.some((c) => SIDE[c.seat] === SIDE[seat] && c.bid !== 'P')
}

/**
 * Sitter budgivaren i UTPASSNINGSLÄGET (balansering): de två senaste buden är
 * pass, så ett pass till hade avslutat budgivningen. (Felrapport #80: förr
 * räckte det att vår sida passat NÅGON gång — P–1♥–X lästes som balansering.)
 */
function inBalancingSeat(prior: ResolvedCall[]): boolean {
  return prior.length >= 3 && prior[prior.length - 1].bid === 'P' && prior[prior.length - 2].bid === 'P'
}

/**
 * Passade `seat` EFTER att en motståndare redan klivit in (contract-bud)? Då har
 * hen tackat nej till ett fritt bud och är begränsad — senare färgbud är svar
 * (t.ex. på återöppningsdubbling), inte krav. En pass som given (före inklivet)
 * räknas inte: den fria svararen får fortfarande bjuda krav.
 */
function passedOverOvercall(seat: Seat, prior: ResolvedCall[]): boolean {
  return prior.some(
    (c, i) => c.seat === seat && c.bid === 'P' && prior.slice(0, i).some((x) => SIDE[x.seat] !== SIDE[seat] && parseBid(x.bid)),
  )
}

/**
 * Är budet ett FRITT bud av svararen — min sida öppnade, partnern är öppnaren,
 * och jag har inte passat bort ett fritt bud över ett inkliv? Svararens fria nya
 * färg är krav 1 rond ('fritt bud').
 */
function freeResponder(seat: Seat, prior: ResolvedCall[]): boolean {
  const open = opening(prior)
  if (!open || SIDE[open.seat] !== SIDE[seat] || open.seat === seat) return false
  // Bara efter en 1-läges FÄRGÖppning finns ett kravande fritt bud. Över partnerns
  // 1NT är svararens nya färg naturlig/Lebensohl (systems on), aldrig krav.
  if (open.cb.strain === 'NT') return false
  // Det fria budet är svararens FÖRSTA frivilliga handling: har jag redan
  // agerat (t.ex. en negativ dubbling) eller passat över ett inkliv är senare
  // färgbud svar, inte krav.
  if (prior.some((c) => c.seat === seat && c.bid !== 'P')) return false
  return !passedOverOvercall(seat, prior)
}

/**
 * Öppnarens svar på partnerns cue över den egna svaga tvåan (felrapport #82:
 * 2♦–(2♠)–3♠–(P)–?). Partnerns cue = stark höjning (krav); öppnarens egen färg
 * på lägsta nivå = minimum, på utgångsnivå = utgång, 3NT = maximum med stopp.
 */
function weakTwoCueAnswer(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.seat !== seat || open.cb.level !== 2 || open.cb.strain === 'C' || open.cb.strain === 'NT') return null
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  if (ours.length !== 2 || ours[1].seat !== PARTNER[seat]) return null
  const cue = parseBid(ours[1].bid)!
  if (!isCueOfOpponentSuit(PARTNER[seat], cue.strain, prior.slice(0, prior.indexOf(ours[1])))) return null
  const deras = NAME[cue.strain]
  const derasEn = NAME_EN[cue.strain]
  if (cb.strain === open.cb.strain) {
    const game = (isMajor(cb.strain) && cb.level === 4) || (!isMajor(cb.strain) && cb.level === 5)
    return game
      ? T({ text: { sv: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns cue i deras ${deras} (stark höjning): utgång i ${NAME[cb.strain]}.`, en: `${cb.level}${SYMBOL[cb.strain]} — answer to partner's cuebid in their ${derasEn} (strong raise): game in ${NAME_EN[cb.strain]}.` }, confidence: 'trolig', forcing: 'avslut' })
      : T({ text: { sv: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns cue i deras ${deras} (stark höjning): minimum (6–8 hp), lägsta bud i egen färg. Partnern får passa.`, en: `${cb.level}${SYMBOL[cb.strain]} — answer to partner's cuebid in their ${derasEn} (strong raise): minimum (6–8 HCP), cheapest bid in own suit. Partner may pass.` }, confidence: 'trolig', forcing: 'ej-krav' })
  }
  if (cb.strain === 'NT' && cb.level === 3) {
    return T({ text: { sv: `3 sang — svar på partnerns cue i deras ${deras} (stark höjning): maximum (9–11 hp) med stopp i deras ${deras}; till spel.`, en: `3NT — answer to partner's cuebid in their ${derasEn} (strong raise): maximum (9–11 HCP) with a stopper in their ${derasEn}; to play.` }, confidence: 'trolig', forcing: 'avslut' })
  }
  return null
}

/**
 * Hål D steg 2 (ägarens struktur 2026-09-28, §7.8 c): vår sidas bud EFTER
 * partnerns cue-höjning av vår 1♥/1♠-öppning, lästa ur auktionen ensam
 * (`cue-raise-sequence.ts` — samma läsare som beslutstabellen). Öppnarens
 * första svar: 3M = minimum, 3NT = 14–15 med stopp, ny färg under 4M =
 * kontrollbud (13+), 4M = ingen kontroll. Sedan kontrollbud från båda, 4M =
 * inget mer att visa / stannar, 4NT = 1430 RKC i trumfen. Höjarens bud efter
 * öppnarens billiga 3M tolkas som förut (null här).
 */
/**
 * Felrapport #100: negativ-dubblarens cue som STOPPFRÅGA, och svaret på den.
 * Mönstret: partnern (öppnaren) öppnade 1 i färg, LHO klev in i färg, jag
 * dubblade, partnern svarade i färg (vår sidas två kontraktsbud), och nu
 * (a) cue-bjuder jag deras färg → fråga, eller (b) partnern cue-bjöd nyss och
 * jag (öppnaren) svarar: sang = stopp, egen färg = inget stopp.
 */
function stoppfragan(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.level !== 1 || open.cb.strain === 'NT') return null
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid as Bid))
  const theirs = prior.filter((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid as Bid))
  if (theirs.length !== 1) return null
  const theirStrain = parseBid(theirs[0].bid as Bid)!.strain
  if (theirStrain === 'NT') return null
  const tsym = SYMBOL[theirStrain]
  // (a) Dubblaren frågar.
  if (open.seat === PARTNER[seat] && cb.strain === theirStrain) {
    const mine = prior.filter((c) => c.seat === seat && c.bid !== 'P')
    if (mine.length !== 1 || mine[0].bid !== 'X') return null
    if (ours.length !== 2 || ours[1].seat !== PARTNER[seat] || parseBid(ours[1].bid as Bid)!.strain === 'NT') return null
    return T({
      text: { sv: `Cue-bud i motståndarnas ${NAME[theirStrain]} (${cb.level}${tsym}) — stoppfråga efter den negativa dubblingen: utgångsvärden men inget stopp i ${tsym}. Krav — partnern bjuder 3NT med stopp i ${tsym}, annars sin färg.`, en: `Cuebid in the opponents' ${NAME_EN[theirStrain]} (${cb.level}${tsym}) — stopper ask after the negative double: game values but no stopper in ${tsym}. Forcing — partner bids 3NT with a stopper in ${tsym}, otherwise the own suit.` },
      confidence: 'trolig',
      forcing: 'utgangskrav',
      rule: 'negativ-dubblarens cue (utgångskrav)',
    })
  }
  // (b) Öppnaren svarar på frågan.
  if (open.seat === seat && ours.length === 3 && ours[2].seat === PARTNER[seat] && parseBid(ours[2].bid as Bid)!.strain === theirStrain) {
    const dbl = prior.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
    if (dbl.length !== 2 || dbl[0].bid !== 'X') return null
    // Felrapport #107: bara pass — eller EN motståndardubbling — sedan cuet.
    const sedanCuet = prior.slice(prior.indexOf(ours[2]) + 1).filter((c) => c.bid !== 'P')
    if (sedanCuet.length > 1 || sedanCuet.some((c) => c.bid !== 'X' || SIDE[c.seat] === SIDE[seat])) return null
    if (cb.strain === 'NT') {
      return T({ text: { sv: `${cb.level} sang — svar på partnerns stoppfråga: stopp i motståndarnas ${NAME[theirStrain]}; till spel.`, en: `${cb.level}NT — answer to partner's stopper ask: stopper in the opponents' ${NAME_EN[theirStrain]}; to play.` }, confidence: 'trolig', forcing: 'avslut', rule: 'svar på partnerns cue' })
    }
    return T({ text: { sv: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns stoppfråga: inget stopp i ${tsym}, visar ${NAME[cb.strain]} i stället. Partnern placerar kontraktet (krav).`, en: `${cb.level}${SYMBOL[cb.strain]} — answer to partner's stopper ask: no stopper in ${tsym}, shows ${NAME_EN[cb.strain]} instead. Partner places the contract (forcing).` }, confidence: 'trolig', forcing: 'krav-1-rond', rule: 'svar på partnerns cue' })
  }
  return null
}

function cueRaiseFortsattning(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation | null {
  const bid = `${cb.level}${cb.strain}`
  const seq = cueRaiseSequenceIn([...prior, { seat, bid }], seat)
  if (!seq || seq.after.length === 0) return null
  const last = seq.after[seq.after.length - 1]
  if (last.seat !== seat || last.bid !== bid) return null
  const steg = cueRaiseSteg(bid, seq)
  const M = NAME[seq.trumpStrain]
  const MEn = NAME_EN[seq.trumpStrain]
  const msym = SYMBOL[seq.trumpStrain]
  const deras = NAME[seq.theirStrain]
  const derasEn = NAME_EN[seq.theirStrain]
  const kontroll = cb.strain === 'NT' ? '' : `(ess, singel, renons eller KQ i ${NAME[cb.strain]})`
  const kontrollEn = cb.strain === 'NT' ? '' : `(ace, singleton, void or KQ in ${NAME_EN[cb.strain]})`
  if (seat === seq.opener) {
    if (seq.after.length === 1) {
      if (steg === 'minimum') return R('svar på cue-höjning', { sv: `${B(cb)} — svar på partnerns cue i deras ${deras} (limithöjning eller bättre): minimum (högst 12 hp), billigaste bud i ${M}. Partnern får passa med limitvärden.`, en: `${BE(cb)} — answer to partner's cuebid in their ${derasEn} (limit raise or better): minimum (at most 12 HCP), cheapest bid in ${MEn}. Partner may pass with limit values.` })
      if (steg === '3NT') return R('svar på cue-höjning: 3NT (14–15)', { sv: `3 sang — svar på partnerns cue-höjning: 14–15 balanserad med stopp i deras ${deras}. Partnern väljer pass, 4${msym} eller ett kontrollbud.`, en: `3NT — answer to partner's cue raise: 14–15 balanced with a stopper in their ${derasEn}. Partner chooses Pass, 4${msym} or a control bid.` })
      if (steg === 'kontrollbud') return R('svar på cue-höjning: kontrollbud', { sv: `${B(cb)} — kontrollbud ${kontroll} på partnerns cue-höjning: 13+ hp, ${M} är trumf. Utgångskrav — partnern cue:ar sin egen kontroll eller stannar i 4${msym}.`, en: `${BE(cb)} — control bid ${kontrollEn} over partner's cue raise: 13+ HCP, ${MEn} are trumps. Game forcing — partner cuebids an own control or stops in 4${msym}.` })
      if (steg === 'utgång') return R('svar på cue-höjning: utgång (ingen kontroll)', { sv: `${B(cb)} — utgång på partnerns cue-höjning: 13+ hp men ingen äkta kontroll (ess, singel, renons eller KQ) att visa.`, en: `${BE(cb)} — game over partner's cue raise: 13+ HCP but no real control (ace, singleton, void or KQ) to show.` })
      return null
    }
    if (steg === 'kontrollbud') return R('kontrollbud efter cue-höjning', { sv: `${B(cb)} — kontrollbud ${kontroll}; ${M} är trumf. Partnern väljer 4${msym} eller 4 sang.`, en: `${BE(cb)} — control bid ${kontrollEn}; ${MEn} are trumps. Partner chooses 4${msym} or 4NT.` })
    if (steg === 'utgång') return R('cue-höjning: inget mer att visa', { sv: `${B(cb)} — inget mer att visa efter kontrollbuden. Partnern frågar 4 sang med 16+ hp och alla sidofärger kontrollerade mellan oss, annars pass.`, en: `${BE(cb)} — nothing more to show after the control bids. Partner asks with 4NT with 16+ HCP and all side suits controlled between us, otherwise passes.` })
    return null
  }
  // Höjaren (cue-bjudaren).
  const prev = seq.after[seq.after.length - 2]
  const prevSteg = prev ? cueRaiseSteg(prev.bid, seq) : null
  if (steg === 'kontrollbud') {
    return R('kontrollbud efter cue-höjning', { sv: prevSteg === '3NT'
      ? `${B(cb)} — kontrollbud ${kontroll} över öppnarens 3 sang: slamintresse (16+ hp), ${M} är trumf.`
      : `${B(cb)} — kontrollbud ${kontroll}: visar min kontroll oavsett styrka; ${M} är trumf.`, en: prevSteg === '3NT'
      ? `${BE(cb)} — control bid ${kontrollEn} over opener's 3NT: slam interest (16+ HCP), ${MEn} are trumps.`
      : `${BE(cb)} — control bid ${kontrollEn}: shows my control regardless of strength; ${MEn} are trumps.` })
  }
  if (steg === '4NT') return R('1430 RKC', { sv: `4 sang — essfråga (1430 RKC) med ${M} som trumf: 16+ hp och alla sidofärger kontrollerade mellan oss. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`, en: `4NT — ace ask (1430 RKC) with ${MEn} as trumps: 16+ HCP and all side suits controlled between us. Partner answers in steps: 5♣ = 1/4 keycards, 5♦ = 0/3, 5♥ = 2 without the trump queen, 5♠ = 2 with.` })
  if (steg === 'utgång') {
    if (prevSteg === '3NT') return R('cue-höjning: rättar till trumf', { sv: `${B(cb)} — rättar till ${M} över öppnarens 3 sang (4+ trumf eller ojämn hand); till spel.`, en: `${BE(cb)} — corrects to ${MEn} over opener's 3NT (4+ trumps or an unbalanced hand); to play.` })
    if (prevSteg === 'kontrollbud' || prevSteg === 'utgång') return R('cue-höjning: stannar i utgång', { sv: `${B(cb)} — stannar i utgång efter kontrollbuden: ingen ny kontroll att visa, inget slamintresse.`, en: `${BE(cb)} — stops in game after the control bids: no new control to show, no slam interest.` })
  }
  return null
}

/** Är jag ÖPPNAREN (min sida öppnade och det första budet var mitt)? */
function iAmOpener(seat: Seat, prior: ResolvedCall[]): boolean {
  const open = opening(prior)
  return !!open && open.seat === seat
}

/** Var `seat`s FÖRSTA aktion en dubbling? (Upplysnings-/negativ dubblare.) */
function iDoubledFirst(seat: Seat, prior: ResolvedCall[]): boolean {
  const first = prior.find((c) => c.seat === seat && c.bid !== 'P')
  return first?.bid === 'X'
}

/** Höjer budet partnerns SPÄRR (svag tvåa/spärröppning i samma färg)? Då är höjningen ett avslut. */
function raisesPartnerPreempt(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): boolean {
  const open = opening(prior)
  if (!open || open.seat !== PARTNER[seat] || open.cb.strain !== cb.strain) return false
  return open.cb.level >= 3 || (open.cb.level === 2 && open.cb.strain !== 'C')
}

/**
 * 2NT-konventionerna i konkurrens (familj 9), lästa ur sitsen:
 *  - Jordan 2NT: (1x)–X–2NT, svararens konstlade limithöjning+ (inbjudan, alert).
 *  - Lebensohl 2NT: 2NT efter deras inkliv av vårt 1NT (relä till 3♣; ej krav, alert).
 *  - 2NT-inkliv: naturligt 15–18 över deras svaga tvåa/spärr (ej krav).
 *  - ovanlig 2NT: vår sidas första bud, 2NT över deras 1-färgsöppning = de två
 *    lägsta objudna färgerna (ej krav, alert).
 * null = inget känt 2NT-mönster (faller till standardgrenarna).
 */
function interpretCompetitive2NT(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation | null {
  if (cb.level !== 2 || cb.strain !== 'NT') return null
  const open = opening(prior)
  if (!open) return null
  const partner = PARTNER[seat]
  const iHaveBid = prior.some((c) => c.seat === seat && parseBid(c.bid))
  const oppDoubled = prior.some((c) => SIDE[c.seat] !== SIDE[seat] && c.bid === 'X')
  const oppOvercalled = prior.some((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid))

  // Jordan 2NT: partnern öppnade 1 i färg, motståndaren dubblade, jag (svararen)
  // svarar 2NT som konstlad limithöjning eller bättre.
  if (open.seat === partner && open.cb.level === 1 && open.cb.strain !== 'NT' && !iHaveBid && oppDoubled && !oppOvercalled) {
    return R('Jordan 2NT', { sv: `2 sang (Jordan) — konstlad höjning av partnerns ${NAME[open.cb.strain]}: limithöjning eller bättre (10+ med stöd), krav till minst 3 i färgen. Säger inget om sang.`, en: `2NT (Jordan) — artificial raise of partner's ${NAME_EN[open.cb.strain]}: limit raise or better (10+ with support), forcing to at least three of the suit. Says nothing about notrump.` })
  }

  // Motståndarna öppnade och vår sida är ännu OBJUDEN (inte ens en dubbling).
  if (SIDE[open.seat] !== SIDE[seat] && !ownSideActed(seat, prior) && open.cb.strain !== 'NT') {
    const preempt = open.cb.level >= 3 || (open.cb.level === 2 && open.cb.strain !== 'C')
    if (preempt) {
      return R('2NT-inkliv (15–18)', { sv: `2 sang — naturligt 2NT-inkliv över deras ${NAME[open.cb.strain]}: 15–18 hp, balanserad med stopp. Ej krav.`, en: `2NT — natural 2NT overcall over their ${NAME_EN[open.cb.strain]}: 15–18 HCP, balanced with a stopper. Non-forcing.` })
    }
    if (open.cb.level === 1) {
      return R('ovanlig 2NT', { sv: `2 sang (ovanlig sang) — tvåfärgshand: de två lägsta objudna färgerna (minst 5–5), 8+ hp, svag eller stark. Krav — partnern får inte passa ostört, hon väljer en av färgerna.`, en: `2NT (Unusual 2NT) — two-suiter: the two lowest unbid suits (at least 5–5), 8+ HCP, weak or strong. Forcing — partner may not pass in an uncontested auction, partner chooses one of the suits.` })
    }
  }
  return null
}

/**
 * Systems on efter VÅRT naturliga 2NT-inkliv över deras svaga tvåa/spärr
 * (live-prov 2026-09-11): advancerns transfer (3♦→hjärter, 3♥→spader) och 3NT,
 * inklivarens fullföljning (3M / super-accept 4M) och advancerns rebud (3NT
 * inbjudan / 4M med 6-korts högfärg). Läst ur auktionen ensam. null = inget
 * systems-on-mönster (faller till de naturliga grenarna).
 */
function interpretOvercallNTSystemsOn(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation | null {
  const open = opening(prior)
  if (!open || open.cb.strain === 'NT' || SIDE[open.seat] === SIDE[seat]) return null
  const theirPreempt = open.cb.level >= 3 || (open.cb.level === 2 && open.cb.strain !== 'C')
  if (!theirPreempt) return null
  if (prior.some((c) => c.bid === 'XX')) return null
  if (prior.filter((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid)).length !== 1) return null // de bara öppnade
  const ourBids = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  if (ourBids.length === 0 || ourBids[0].bid !== '2NT') return null
  const openingIdx = prior.findIndex((c) => parseBid(c.bid))
  // Direkt (15–18) eller balansering (12–15); de får ha dubblat 2NT direkt
  // (då bara överföringarna, som flykt) — ägarbeslut 2026-12-21, felrapport #173.
  const ntIdx = prior.indexOf(ourBids[0])
  const balancing = ntIdx === openingIdx + 3 && prior[openingIdx + 1].bid === 'P' && prior[openingIdx + 2].bid === 'P'
  if (ntIdx !== openingIdx + 1 && !balancing) return null
  const xs = prior.map((c, k) => (c.bid === 'X' ? k : -1)).filter((k) => k >= 0)
  // De får också ha dubblat vår överföring — inklivaren fullföljer ändå.
  const tIdx = ourBids[1] && /^3[DH]$/.test(ourBids[1].bid) ? prior.indexOf(ourBids[1]) : -1
  const transferDoubled = xs.length === 1 && tIdx >= 0 && xs[0] === tIdx + 1
  if (xs.length > 1 || (xs.length === 1 && xs[0] !== ntIdx + 1 && !transferDoubled)) return null
  const doubled = xs.length === 1 && xs[0] === ntIdx + 1
  const spann = balancing ? '12–15' : '15–18'
  const overcaller = ourBids[0].seat
  const advancer = PARTNER[overcaller]

  // Advancerns svar på 2NT-inklivet.
  if (ourBids.length === 1 && seat === advancer) {
    if (doubled && !same(cb, 3, 'D') && !same(cb, 3, 'H')) return null // dubblat: bara överföringarna
    if (same(cb, 3, 'C')) return R(PUPPET.ask, { sv: `3♣ — Puppet Stayman över partnerns 2NT-inkliv: frågar efter en 5-korts högfärg (svar 3♥/3♠), i andra hand en 4-korts (3♦ = minst en, 3NT = ingen). Utgångsvärden mot ${spann} och minst en 3-korts högfärg. Säger inget om klöver.`, en: `3♣ — Puppet Stayman over partner's 2NT overcall: asks for a 5-card major (answers 3♥/3♠), secondly a 4-card one (3♦ = at least one, 3NT = none). Game values opposite ${spann} and at least one 3-card major. Says nothing about clubs.` })
    if (same(cb, 3, 'D')) return R('2NT-inkliv: transfer', { sv: `3♦ — transfer till hjärter (5+ ♥): systems on över partnerns 2NT-inkliv. Partnern bjuder 3♥.`, en: `3♦ — transfer to hearts (5+ ♥): systems on over partner's 2NT overcall. Partner bids 3♥.` })
    if (same(cb, 3, 'H')) return R('2NT-inkliv: transfer', { sv: `3♥ — transfer till spader (5+ ♠): systems on över partnerns 2NT-inkliv. Partnern bjuder 3♠.`, en: `3♥ — transfer to spades (5+ ♠): systems on over partner's 2NT overcall. Partner bids 3♠.` })
    if (same(cb, 3, 'NT')) return R('2NT-inkliv: till spel', { sv: `3 sang — till spel: balanserad utan 3-korts högfärg mittemot partnerns ${spann}.`, en: `3NT — to play: balanced without a 3-card major opposite partner's ${spann}.` })
    return null
  }
  const puppet = same(parseBid(ourBids[1]?.bid ?? '') ?? { level: 0, strain: 'NT' }, 3, 'C')
  // Inklivaren svarar på Puppet Stayman / fullföljer transfern.
  if (ourBids.length === 2 && seat === overcaller) {
    if (puppet) return puppetAnswerMeaning(cb)
    const t = parseBid(ourBids[1].bid)
    if (!t || t.level !== 3 || (t.strain !== 'D' && t.strain !== 'H')) return null
    const target = t.strain === 'D' ? 'H' : 'S'
    const tname = target === 'H' ? 'hjärter' : 'spader'
    const tnameEn = target === 'H' ? 'hearts' : 'spades'
    if (same(cb, 3, target)) return R('2NT-inkliv: fullföljd transfer', transferDoubled
      ? { sv: `3${SYMBOL[target]} — fullföljer transfern till ${tname}, även dubblad: sangbjudaren fullföljer alltid. Säger inget om stödet.`, en: `3${SYMBOL[target]} — completes the transfer to ${tnameEn}, even doubled: the notrump bidder always completes. Says nothing about support.` }
      : { sv: `3${SYMBOL[target]} — fullföljer transfern till ${tname}.`, en: `3${SYMBOL[target]} — completes the transfer to ${tnameEn}.` })
    if (!balancing && !doubled && !transferDoubled && same(cb, 4, target)) return R('2NT-inkliv: super-accept', { sv: `4${SYMBOL[target]} — super-accept: maximum (17–18) med 3-korts stöd → hopp till utgång.`, en: `4${SYMBOL[target]} — super-accept: maximum (17–18) with 3-card support → jump to game.` })
    return null
  }
  // Advancerns rebud efter Puppet-svaret / efter enkel fullföljning (3♥/3♠).
  if (ourBids.length === 3 && seat === advancer) {
    const c = parseBid(ourBids[2].bid)
    if (!c) return null
    if (puppet) return puppetContinuationMeaning(cb, c, spann)
    if (c.level !== 3 || (c.strain !== 'H' && c.strain !== 'S')) return null
    if (same(cb, 3, 'NT')) return R('2NT-inkliv: inbjudan', { sv: `3 sang — inbjudan med stopp i deras färg: partnern väljer 3 sang eller utgång i högfärgen.`, en: `3NT — invitation with a stopper in their suit: partner chooses 3NT or game in the major.` })
    if (same(cb, 4, c.strain)) return R('2NT-inkliv: utgång', { sv: `4${SYMBOL[c.strain]} — utgång: 6-korts ${c.strain === 'H' ? 'hjärter' : 'spader'}.`, en: `4${SYMBOL[c.strain]} — game: 6-card ${c.strain === 'H' ? 'heart' : 'spade'} suit.` })
    return null
  }
  // Inklivarens val efter advancerns Puppet-placering.
  if (ourBids.length === 4 && seat === overcaller && puppet) {
    const a = parseBid(ourBids[2].bid)
    const place = parseBid(ourBids[3].bid)
    if (a && place) return puppetChoiceMeaning(cb, { level: 3, strain: 'C' }, a, place)
  }
  return null
}

/**
 * Färgbud i 1NT-försvaret (familj 9), läst ur sitsen:
 *  - DONT över DERAS 1NT-öppning: direkt 2-lägesinkliv (2♠ = spader-enfärg, annars
 *    tvåfärg) och 2♣-relät efter partnerns DONT-X. Konstlat, ej krav.
 *  - Lebensohl över VÅRT 1NT (de klev in i färg): svararens nya färg på 3-läget
 *    är Lebensohl direkt (Stayman-artat, utgångskrav).
 * null = inget 1NT-försvarsmönster.
 */
function interpretNTDefenseSuit(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation | null {
  if (cb.strain === 'NT') return null
  const open = opening(prior)
  if (!open || open.cb.strain !== 'NT' || open.cb.level !== 1) return null

  // DONT — försvar mot DERAS 1NT-öppning. Vår sidas FÖRSTA aktion sätter DONT
  // igång (X = enfärg, 2♣/2♦/2♥ = tvåfärg; 2♠ är NATURLIG spaderöverkliv, inte
  // DONT); därefter är alla våra färgbud DONT-fortsättningar (pass-eller-rätta,
  // rättelse, relä) — konstlade och ej krav.
  if (SIDE[open.seat] !== SIDE[seat]) {
    const ourActions = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && c.bid !== 'P')
    const first = ourActions[0]
    const weStartedDONT = !!first && (first.bid === 'X' || /^2[CDH]$/.test(first.bid))
    // Vår FÖRSTA aktion: direkt/balanserande DONT-tvåfärg (ej 2♠, som är naturlig).
    if (ourActions.length === 0) {
      if (cb.level === 2 && cb.strain !== 'S') {
        return R('DONT tvåfärg', { sv: `${cb.level}${SYMBOL[cb.strain]} (DONT) — tvåfärgshand: ${NAME[cb.strain]} och en högre färg (minst 5–4). Konstlat.`, en: `${cb.level}${SYMBOL[cb.strain]} (DONT) — two-suiter: ${NAME_EN[cb.strain]} and a higher suit (at least 5–4). Artificial.` })
      }
      return null // 2♠ / annan nivå: naturligt inkliv
    }
    // Vi är i en DONT-auktion → färgfortsättningarna är konstlade (ej krav).
    if (weStartedDONT && cb.level <= 3) {
      if (cb.strain === 'C' && first.bid === 'X') {
        return R('DONT relä', { sv: `2♣ (DONT-relä) — svar på partnerns DONT-dubbling: bjud din enfärg. Konstlat, säger inget om klöver.`, en: `2♣ (DONT relay) — answer to partner's DONT double: bid your one-suiter. Artificial, says nothing about clubs.` })
      }
      return R('DONT tvåfärg', { sv: `${cb.level}${SYMBOL[cb.strain]} — DONT-fortsättning (pass-eller-rätta/rättelse): väljer färg i den konstlade sekvensen. Ej krav.`, en: `${cb.level}${SYMBOL[cb.strain]} — DONT continuation (pass or correct/correction): chooses a suit in the artificial sequence. Non-forcing.` })
    }
    return null
  }

  return null
}

function interpretPass(seat: Seat, prior: ResolvedCall[]): CallInterpretation {
  if (!opening(prior)) {
    return T({ text: { sv: 'Pass — avstår från att öppna (handen når inte öppningskraven).', en: 'Pass — declines to open (the hand doesn\'t meet the opening requirements).' }, confidence: 'trolig', forcing: 'avslut' })
  }
  const trailing = countTrailingPasses(prior)
  if (trailing >= 2) {
    const last = lastContract(prior)
    const where = last ? ` Ni stannar i ${last.cb.level}${SYMBOL[last.cb.strain]}.` : ''
    const whereEn = last ? ` You stop in ${last.cb.level}${SYMBOL[last.cb.strain]}.` : ''
    return T({ text: { sv: `Pass — budgivningen är slut.${where}`, en: `Pass — the auction is over.${whereEn}` }, confidence: 'säker', forcing: 'avslut' })
  }
  if (opponentsHaveBid(seat, prior)) {
    return T({ text: { sv: 'Pass — ingen ytterligare handling i den här ronden.', en: 'Pass — no further action this round.' }, confidence: 'trolig' })
  }
  return T({ text: { sv: 'Pass.', en: 'Pass.' }, confidence: 'trolig' })
}

function countTrailingPasses(prior: ResolvedCall[]): number {
  let n = 0
  for (let i = prior.length - 1; i >= 0 && prior[i].bid === 'P'; i--) n++
  return n
}

/** Färgerna motståndarsidan (sett från `seat`) har bjudit naturligt. */
function opponentSuits(seat: Seat, prior: ResolvedCall[]): Set<string> {
  const s = new Set<string>()
  for (const c of prior) {
    const cb = parseBid(c.bid)
    if (cb && cb.strain !== 'NT' && SIDE[c.seat] !== SIDE[seat]) s.add(cb.strain)
  }
  return s
}

/**
 * Tolka en dubbling UR AUKTIONEN (ägarprincip 2026-08-19: inga gissningar –
 * betydelsen härleds, aldrig "straff" på måfå). Kategorierna skiljs på VEM som
 * öppnade och om partnern hunnit svara:
 *   negativ (partnern öppnade, jag ännu objuden) · stöd (jag öppnade, partnern
 *   svarade i färg) · återöppning (jag öppnade, partnern passade) · upplysning
 *   (ingen egen budgivning) · straff (1NT / utgång) · utgångsförsök (fit finns) ·
 *   kooperativ (låg dubbling utan fit, båda sidor har bjudit).
 */
/** Regeln på dubblingen av deras kontrollbud/essfrågesvar (§6.2, felrapport #193). */
export const UTSPELS_X = 'utspelsdubbling'
/** Konstgjorda slambud i FÄRG: kontrollbud, Gerber och svaren på essfrågan — budet visar inte färgen. */
const SLAM_KONSTGJORT = /^(cue-bid|svar på kontrollhopp: kontrollbud|Gerber|Gerber kungfråga)$|nyckelkort/

/**
 * Är bud nr `i` en dubbling av motståndarnas konstgjorda slambud (kontrollbud,
 * Gerber, svar på essfrågan)? Då är den UTSPELSMARKERING — aldrig upplysning
 * (ägarbeslut 2026-12-23, #193). Läser bara auktionen.
 */
export function arUtspelsX(history: ResolvedCall[], i: number): boolean {
  if (history[i]?.bid !== 'X') return false
  let k = i - 1
  while (k >= 0 && history[k].bid === 'P') k--
  const c = history[k]
  const cb = c && parseBid(c.bid)
  if (!cb || cb.strain === 'NT' || SIDE[c.seat] === SIDE[history[i].seat]) return false
  const rule = meaningOf(history, k).rule
  return !!rule && SLAM_KONSTGJORT.test(rule)
}

function interpretDouble(seat: Seat, prior: ResolvedCall[]): CallInterpretation {
  const open = opening(prior)
  const last = lastContract(prior)
  if (!last) return T({ text: { sv: 'Dubbelt.', en: 'Doubled.' }, confidence: 'trolig' })

  // (00) UTSPELSMARKERING (§6.2, #193): deras kontrollbud/essfrågesvar visar inte
  //      färgen, så det finns inget att begära upplysning om. Partnern passar.
  if (last.cb.strain !== 'NT' && arUtspelsX([...prior, { seat, bid: 'X' } as ResolvedCall], prior.length)) {
    const b = `${last.cb.level}${SYMBOL[last.cb.strain]}`
    return R(UTSPELS_X, { sv: `Dubbling av deras konstgjorda ${b} — utspelsmarkering: längd och honnörer i ${NAME[last.cb.strain]}, och gärna straff om de stannar där. Ingen upplysningsdubbling — partnern passar.`, en: `Double of their artificial ${b} — lead-directing: length and honors in ${NAME_EN[last.cb.strain]}, and happy to defend if they stop there. Not a takeout double — partner passes.` }, 'ej-krav')
  }

  const partner = PARTNER[seat]
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  const ownHasBid = ours.length > 0
  const seatHasBid = prior.some((c) => c.seat === seat && parseBid(c.bid))
  const doubledIsOpp = SIDE[last.seat] !== SIDE[seat]
  const doubledName = last.cb.strain === 'NT' ? 'sang' : NAME[last.cb.strain]
  const doubledNameEn = last.cb.strain === 'NT' ? 'notrump' : NAME_EN[last.cb.strain]

  // (0) REDUBBLARENS DUBBLING (§7.8 b, felrapport #124) — jag redubblade deras
  //     upplysningsdubbling ("vi äger given"); min X på deras flykt är STRAFF,
  //     aldrig en negativ dubbling (XX är inget kontraktsbud, så (1) tog den förr).
  if (prior.some((c) => c.seat === seat && c.bid === 'XX') && doubledIsOpp && last.cb.strain !== 'NT') {
    return R('redubblaren: straffdubbling', { sv: `Straffdubbling — du redubblade (styrka, "vi äger given") och dubblar nu deras flykt till ${last.cb.level}${SYMBOL[last.cb.strain]}: längd med honnörer i ${doubledName}. Partnern passar.`, en: `Penalty double — you redoubled (strength, "we own the deal") and now double their escape to ${last.cb.level}${SYMBOL[last.cb.strain]}: length with honors in ${doubledNameEn}. Partner passes.` })
  }

  // (0b) DERAS KONSTGJORDA SVAR PÅ SANG (1NT–P–2♥–X, 2026-12-08): budet visar inte
  //      färgen, så det finns inget att begära upplysning om — X:et visar färgen
  //      själv (samma efter deras 1NT-inkliv, fast vår sida öppnat). Ej krav.
  const konstgjorda = doubledIsOpp ? konstgjordaSangsvar(prior, last.seat) : []
  const senast = prior.filter((c) => parseBid(c.bid)).pop()
  if (senast && konstgjorda.includes(senast)) {
    return T({
      text: { sv: `Dubbling av deras konstgjorda ${last.cb.level}${SYMBOL[last.cb.strain]} — visar längd och honnörer i ${doubledName}, ett bra utspel för partnern. Ingen upplysningsdubbling; partnern får passa.`, en: `Double of their artificial ${last.cb.level}${SYMBOL[last.cb.strain]} — shows length and honors in ${doubledNameEn}, a good lead for partner. Not a takeout double; partner may pass.` },
      confidence: 'trolig',
      forcing: 'ej-krav',
    })
  }

  // (1) NEGATIV DUBBLING — partnern öppnade 1 i färg, motståndaren klev in, och
  //     detta är svararens FÖRSTA aktion. Visar 4+ i objuden högfärg (takeout).
  if (
    open && open.seat === partner && open.cb.level === 1 && open.cb.strain !== 'NT' &&
    !seatHasBid && ours.length === 1 &&
    doubledIsOpp && last.cb.strain !== 'NT' && last.cb.level <= 3
  ) {
    const oppSuits = opponentSuits(seat, prior)
    const majors = ['H', 'S'].filter((m) => m !== open.cb.strain && !oppSuits.has(m))
    // Experterna (2026-10-08): på 1-läget lovar X:et BÅDA högfärgerna (minst 4-4);
    // över ett 2-lägesinkliv bara MINST EN av dem (9+ hp), och öppnaren hoppar
    // inte i en högfärg dubblaren kanske saknar.
    const shown =
      majors.length === 2
        ? last.cb.level === 1
          ? 'båda de objudna högfärgerna (minst 4-4; en ensam fyrkorts bjuds naturligt)'
          : 'minst en fyrkorts högfärg (hjärter eller spader), 9+ hp'
        : majors.length === 1
          ? `4+ ${NAME[majors[0]]} (den objudna högfärgen)`
          : 'de objudna färgerna (minst 4-4 i lågfärgerna)'
    const shownEn =
      majors.length === 2
        ? last.cb.level === 1
          ? 'both unbid majors (at least 4-4; a lone four-card major is bid naturally)'
          : 'at least one four-card major (hearts or spades), 9+ HCP'
        : majors.length === 1
          ? `4+ ${NAME_EN[majors[0]]} (the unbid major)`
          : 'the unbid suits (at least 4-4 in the minors)'
    return R('negativ dubbling', { sv: `Negativ dubbling — visar ${shown} och ungefär svarsstyrka; takeout-artad, ber partnern välja färg (INTE straff).`, en: `Negative double — shows ${shownEn} and roughly responding strength; takeout-like, asks partner to choose a suit (NOT penalty).` })
  }

  // (2) STÖDDUBBLING — jag öppnade, partnern svarade i NY färg, motståndaren klev
  //     in ≤ 2 av svararens färg. Visar exakt 3-korts stöd i partnerns färg.
  if (open && open.seat === seat && open.cb.level === 1 && open.cb.strain !== 'NT') {
    const partnerBid = prior.find((c) => c.seat === partner && parseBid(c.bid))
    const pcb = partnerBid ? parseBid(partnerBid.bid) : null
    if (
      pcb && pcb.strain !== 'NT' && pcb.strain !== open.cb.strain &&
      ours.length === 2 && doubledIsOpp &&
      bidRank(last.cb) <= bidRank({ level: 2, strain: pcb.strain })
    ) {
      return R('stöddubbling', { sv: `Stöddubbling — visar exakt 3-korts stöd i partnerns ${NAME[pcb.strain]} (med 4-korts stöd höjer man färgen i stället).`, en: `Support double — shows exactly 3-card support for partner's ${NAME_EN[pcb.strain]} (with 4-card support you raise the suit instead).` })
    }
  }

  // (2b) ÖPPNARENS DUBBLING EFTER PARTNERNS NEGATIVA DUBBLING när fjärde hand
  //      bjudit vidare (felrapport #88): "visa din hand" — varken 4-korts
  //      högfärg eller 5+ i öppningsfärgen. Krav 1 rond.
  if (open && open.seat === seat && open.cb.level === 1 && open.cb.strain !== 'NT' && ours.length === 1 && doubledIsOpp && last.cb.strain !== 'NT') {
    const partnerX = prior.filter((c) => c.seat === partner && c.bid !== 'P')
    const theirBids = prior.filter((c) => SIDE[c.seat] !== SIDE[seat] && !!parseBid(c.bid))
    if (partnerX.length === 1 && partnerX[0].bid === 'X' && theirBids.length === 2 && prior.indexOf(theirBids[1]) > prior.indexOf(partnerX[0]) && theirBids[0].bid !== '1NT') {
      return R('öppnarens dubbling (visa din hand)', { sv: `Dubbling — svar på partnerns negativa dubbling trots deras ${last.cb.level}${SYMBOL[last.cb.strain]}: antingen fyra kort i båda högfärgerna (välj högfärg) eller ingen färg att visa på den här nivån (ingen objuden fyrkorts högfärg, och öppningsfärgen är inte lång nog att bjudas om: fem kort på 3-läget, sex på 4-läget). Partnern bjuder en fyrkorts högfärg först, annars beskriver hen sin hand. Krav 1 rond.`, en: `Double — answer to partner's negative double despite their ${last.cb.level}${SYMBOL[last.cb.strain]}: either four cards in both majors (pick a major) or no suit to show at this level (no unbid four-card major, and the opening suit isn't long enough to rebid: five cards at the three level, six at the four level). Partner bids a four-card major first, otherwise describes the hand. Forcing one round.` })
    }
  }

  // (3) ÅTERÖPPNINGSDUBBLING — jag öppnade, motståndarna klev in och partnern
  //     passade; det kom tillbaka till mig. Takeout, extra värden, säljer inte billigt.
  //     UNDANTAG (felrapport #186): har jag redan PASSAT en gång efter öppningen
  //     och de sedan bjuder utgång, är dubblingen straff (fall 6) — ville jag
  //     tävla hade jag bjudit tidigare.
  const passatEfterÖppningen = prior.slice(prior.findIndex((c) => !!parseBid(c.bid)) + 1).some((c) => c.seat === seat && c.bid === 'P')
  if (
    open && open.seat === seat && ours.length === 1 &&
    doubledIsOpp && last.cb.strain !== 'NT' &&
    !(isGameLevel(last.cb) && passatEfterÖppningen) &&
    prior.some((c) => c.seat === partner && c.bid === 'P')
  ) {
    return R(
      'öppnarens återöppningsdubbling (partnern passade)',
      { sv: `Återöppningsdubbling — takeout: du öppnade, motståndarna klev in och partnern passade. Du återöppnar med kort i ${doubledName} och extra värden och ber partnern välja (partnern kan sitta kvar för straff).`, en: `Reopening double — takeout: you opened, the opponents overcalled and partner passed. You reopen with shortness in ${doubledNameEn} and extra values and ask partner to choose (partner can leave it in for penalty).` },
    )
  }

  // (4) UPPLYSNINGSDUBBLING — vår sida har inte bjudit; direkt takeout av
  //     motståndarnas färgbud (även deras spärr på 3-läget) i balansering/direkt.
  if (!ownHasBid && doubledIsOpp && last.cb.strain !== 'NT' && last.cb.level <= 3) {
    const oppS = [...opponentSuits(seat, prior)]
    // SEN dubbling (felrapport #80): motståndarna har visat två färger och nått
    // 3-läget (styrka) — ingen upplysningsdubbling längre utan straff/utspels-
    // dirigering: styrka i den dubblade färgen. Ej krav.
    if (oppS.length >= 2 && last.cb.level >= 3) {
      return T({
        text: { sv: `Dubbling av deras ${last.cb.level}${SYMBOL[last.cb.strain]} — straff/utspelsdirigerande: styrka i ${doubledName} (motståndarna har visat två färger och utgångsvärden, så ingen upplysningsdubbling). Partnern får passa.`, en: `Double of their ${last.cb.level}${SYMBOL[last.cb.strain]} — penalty/lead-directing: strength in ${doubledNameEn} (the opponents have shown two suits and game values, so not a takeout double). Partner may pass.` },
        confidence: 'trolig',
        forcing: 'ej-krav',
      })
    }
    const balancing = inBalancingSeat(prior)
    const bal = balancing ? ' i balansering' : ''
    const extra = balancing ? ' (lättare styrka, återöppnar budgivningen)' : ''
    // Deras konstgjorda sangsvar är ingen visad färg: 1NT–2♥–2♠–X = kort i spader.
    const äkta = oppS.filter((x) => prior.some((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid)?.strain === x && !konstgjorda.includes(c)))
    const kort = äkta.length >= 2 ? `kort i deras ${äkta.map((s) => NAME[s]).join(' och ')}` : `kort i ${doubledName} (högst tre)`
    const balEn = balancing ? ' in the balancing seat' : ''
    const extraEn = balancing ? ' (lighter strength, reopens the bidding)' : ''
    const kortEn = äkta.length >= 2 ? `short in their ${äkta.map((s) => NAME_EN[s]).join(' and ')}` : `short in ${doubledNameEn} (at most three)`
    // Både den direkta/balanserande upplysningsdubblingen och den responsiva (mot
    // motståndarnas höjning efter partnerns dubbling) är krav 1 rond + alert —
    // registrets 'upplysningsdubbling' bär den kravnivån och alerten.
    return R('upplysningsdubbling', { sv: `Upplysningsdubbling${bal} — ber partnern välja färg: ${kort}, stöd i de övriga${extra}.`, en: `Takeout double${balEn} — asks partner to choose a suit: ${kortEn}, support for the others${extraEn}.` })
  }

  // (5) DUBBLING AV 1 SANG. Deras 1NT-ÖPPNING dubblas som DONT (enfärgshand,
  //     konstgjord, ej krav). Ett 1NT-INKLIV (någon har redan öppnat i färg)
  //     dubblas för straff — visar styrka, ej krav.
  if (last.cb.strain === 'NT' && last.cb.level === 1 && doubledIsOpp) {
    const doubledIsOpening = open?.seat === last.seat && open.cb.strain === 'NT'
    if (doubledIsOpening && !ownHasBid) {
      return R('DONT X (enfärg)', { sv: 'Dubbling av deras 1 sang-öppning (DONT) — en enfärgshand: partnern bjuder 2♣ som relä, du visar din färg (INTE straff).', en: 'Double of their 1NT opening (DONT) — a one-suiter: partner bids 2♣ as a relay, you show your suit (NOT penalty).' })
    }
    return R('straffdubbling', { sv: 'Straffdubbling av 1 sang — visar styrka (~15+, ofta en bättre hand än 1NT-budgivaren); ni tar poäng på att straffa.', en: 'Penalty double of 1NT — shows strength (~15+, often a better hand than the 1NT bidder); you score by defending doubled.' })
  }

  // (6) STRAFF mot utgång/slam — motståndarna når spel eller offrar.
  if (isGameLevel(last.cb)) {
    return R('straffdubbling', { sv: `Straffdubbling — du tror motståndarnas ${last.cb.level}${SYMBOL[last.cb.strain]} går bet.`, en: `Penalty double — you expect the opponents' ${last.cb.level}${SYMBOL[last.cb.strain]} to go down.` })
  }

  // (7) UTGÅNGSFÖRSÖK (maximal) — ni har en högfärgsfit och motståndarna trängde
  //     upp budet UNDER er färg (partnern kan fortfarande bjuda 3 i färgen över
  //     dubblingen). Ligger deras bud ÖVER 3 i vår färg är dubblingen straff, inte
  //     maximal (familj 9). Dubblingen ber partnern bjuda utgången med det övre.
  const agreed = agreedSuit(seat, prior)
  if (agreed && (agreed === 'H' || agreed === 'S') && doubledIsOpp && bidRank(last.cb) < bidRank({ level: 3, strain: agreed })) {
    return R(
      'maximal dubbling (game try)',
      { sv: `Utgångsförsök via dubbling (maximal) — ni har en ${NAME[agreed]}fit och motståndarna trängde upp budgivningen. Dubblingen ber partnern bjuda utgången i ${NAME[agreed]} med det övre av sin styrka, annars passa.`, en: `Game try by double (maximal) — you have a ${NAME1_EN[agreed]} fit and the opponents pushed up the bidding. The double asks partner to bid game in ${NAME_EN[agreed]} with the upper range of strength, otherwise pass.` },
    )
  }

  // (8) KOOPERATIV/STRAFF DUBBLING — låg dubbling där vår sida redan bjudit men
  //     ingen maximal-sits: värden + kort i färgen, ej krav (partnern väljer
  //     straff, bud eller pass). Registrets 'straffdubbling' bär ej krav.
  return R('straffdubbling', { sv: `Kooperativ dubbling — visar värden och längd eller honnörer i ${doubledName}. Ingen ren straffdubbling: partnern väljer att straffa, bjuda vidare eller passa.`, en: `Cooperative double — shows values and length or honors in ${doubledNameEn}. Not a pure penalty double: partner chooses to defend, bid on or pass.` })
}

function interpretRedouble(seat: Seat, prior: ResolvedCall[]): CallInterpretation {
  // Deras utspelsmarkering av vårt kontrollbud/essfrågesvar (§6.2, #193): ingen
  // vill spela i den färgen — redubblingen ändrar inget, budgivningen fortsätter.
  const xIdx = prior.map((c) => c.bid).lastIndexOf('X')
  if (xIdx >= 0 && prior.slice(xIdx + 1).every((c) => c.bid === 'P') && arUtspelsX(prior, xIdx)) {
    return T({
      text: { sv: `Redubbling av det dubblade konstgjorda budet — inget förslag att spela här: budgivningen fortsätter som om dubblingen inte fanns. Partnern passar inte.`, en: `Redouble of the doubled artificial bid — not a suggestion to play here: the auction continues as if the double had not happened. Partner does not pass.` },
      confidence: 'trolig',
      forcing: 'krav-1-rond',
    })
  }
  // Ägarstruktur 2026-11-16 (förslag #128): XX av VÅRT kontrakt på 3-läget
  // eller högre = styrka, "vi spelar här" — partnern passar.
  const last = lastContract(prior)
  if (last && SIDE[last.seat] === SIDE[seat] && last.cb.level >= 3) {
    return T({
      text: { sv: `Redubbling — styrka: vi spelar ${last.cb.level}${SYMBOL[last.cb.strain]} redubblat. Partnern passar.`, en: `Redouble — strength: we play ${last.cb.level}${SYMBOL[last.cb.strain]} redoubled. Partner passes.` },
      confidence: 'trolig',
      forcing: 'avslut',
    })
  }
  // Redubblingen på 1-läget (ägarstruktur 2026-11-16, redubbling.ts) — läst ur
  // auktionen: 1M–(X)–XX = exakt tre stöd, 8+; 1m–(X)–XX = 8+ utan fyrkorts
  // högfärg; 1x–(P)–1M–(X)–XX = stödredubbling (exakt tre).
  const aktiva = prior.filter((c) => c.bid !== 'P')
  const n = prior.length
  const x = prior[n - 1]
  const under = prior[n - 2]
  const underCb = under ? parseBid(under.bid) : null
  if (x && x.bid === 'X' && SIDE[x.seat] !== SIDE[seat] && underCb && underCb.level === 1 && underCb.strain !== 'NT' && under.seat === PARTNER[seat]) {
    const våra = aktiva.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
    const märken = aktiva.filter((c) => c.bid === 'X' || c.bid === 'XX').length
    if (märken === 1 && aktiva.length === 2) {
      if (isMajor(underCb.strain)) {
        return R('redubbling (tre stöd)', { sv: `Redubbling — exakt tre kort i ${NAME[underCb.strain]} och 8+ hp. Öppnaren visar sin styrka: 2${SYMBOL[underCb.strain]} svag, 3${SYMBOL[underCb.strain]} med 14–15, 4${SYMBOL[underCb.strain]} med 16+.`, en: `Redouble — exactly three ${NAME_EN[underCb.strain]} and 8+ HCP. Opener shows strength: 2${SYMBOL[underCb.strain]} weak, 3${SYMBOL[underCb.strain]} with 14–15, 4${SYMBOL[underCb.strain]} with 16+.` })
      }
      return R('redubbling', { sv: `Redubbling — 8+ hp utan fyrkorts högfärg. Vi passar inte ut deras flykt; en dubbling av flykten är straff.`, en: `Redouble — 8+ HCP without a four-card major. We don't let their escape go; a double of the escape is penalty.` })
    }
    if (märken === 1 && våra.length === 2 && våra[0].seat === seat && våra[1] === under && isMajor(underCb.strain) && parseBid(våra[0].bid)!.level === 1 && parseBid(våra[0].bid)!.strain !== 'NT') {
      return R('stödredubbling', { sv: `Stödredubbling — exakt tre kort i partnerns ${NAME[underCb.strain]} (samma löfte som stöddubblingen). Säger inget om styrkan.`, en: `Support redouble — exactly three cards in partner's ${NAME_EN[underCb.strain]} (the same promise as the support double). Says nothing about strength.` })
    }
  }
  return T({
    text: { sv: 'Redubbelt — visar styrka (oftast 10+ hp), ofta efter motståndarnas upplysningsdubbling.', en: 'Redoubled — shows strength (usually 10+ HCP), often after the opponents\' takeout double.' },
    confidence: 'trolig',
    forcing: 'krav-1-rond',
  })
}

// ==== Den ostörda auktionen (motorbytet etapp 1) =============================
// Läser 2/1-systemets ostörda struktur (docs/budsystem.md §4–§6) ur buden
// ensamma: vem öppnade, vad svararen svarade, var i auktionen vi står. Där
// systemboken namnger en konvention sätts regelnamnet ur registret (`rules.ts`),
// så kravnivå och alert kommer ur SAMMA källa som motorns egna bud.
// Betydelsesvepet (`auction-meaning.probe.test.ts`) vaktar att läsningen
// stämmer med regeln motorn satte.

interface OurBid {
  seat: Seat
  cb: ParsedBid
}

interface Undisturbed {
  opener: Seat
  responder: Seat
  /** Vår sidas kontraktsbud i ordning; [0] är öppningen. */
  bids: OurBid[]
  /** Svararen passade före öppningen (passad hand → Drury, inga kravsvar). */
  responderPassed: boolean
}

/**
 * Auktionen sedd från `seat`s sida när motståndarna bara passat, annars null.
 * Undantag (etapp 4 familj 2, 2026-09-08): deras upplysningsdubbling av vårt
 * SVAR (1♦–P–1♥–X) tar ingen budyta — linjen fortsätter som ostörd ("systems
 * on"), så det X:et tolereras när det är deras enda aktion och ligger direkt
 * efter svaret. Samma regel som tabellens `xOfResponse` (auction-decide.ts).
 */
function undisturbed(seat: Seat, prior: ResolvedCall[]): Undisturbed | null {
  const open = opening(prior)
  if (!open || SIDE[open.seat] !== SIDE[seat]) return null
  const responder = PARTNER[open.seat]
  const bids: OurBid[] = []
  let responderPassed = false
  let doubledResponse = false
  for (const c of prior) {
    if (c.bid === 'P') {
      if (bids.length === 0 && c.seat === responder) responderPassed = true
      continue
    }
    if (SIDE[c.seat] !== SIDE[seat]) {
      if (c.bid === 'X' && bids.length === 2 && !doubledResponse) { doubledResponse = true; continue }
      return null // motståndarna har bjudit/dubblat
    }
    const cb = parseBid(c.bid)
    if (!cb) return null // egen X/XX — ingen ostörd auktion
    bids.push({ seat: c.seat, cb })
  }
  return { opener: open.seat, responder, bids, responderPassed }
}

const isMajor = (s: string) => s === 'H' || s === 'S'
const isMinor = (s: string) => s === 'C' || s === 'D'
const otherMajor = (s: string) => (s === 'H' ? 'S' : 'H')
const same = (a: ParsedBid, level: number, strain: string) => a.level === level && a.strain === strain
/** "3♥" / "2 sang" */
const B = (cb: ParsedBid) => (cb.strain === 'NT' ? `${cb.level} sang` : `${cb.level}${SYMBOL[cb.strain]}`)
/** "3♥" / "2NT" (engelska texterna). */
const BE = (cb: ParsedBid) => (cb.strain === 'NT' ? `${cb.level}NT` : `${cb.level}${SYMBOL[cb.strain]}`)
/** Lägsta nivån `strain` kan bjudas på över `over`. */
const minLevelOver = (over: ParsedBid, strain: string) => over.level + (rankAbove(strain, over.strain) ? 0 : 1)
const isJumpOver = (over: ParsedBid, cb: ParsedBid) => cb.level > minLevelOver(over, cb.strain)
const gameIn = (strain: string): ParsedBid => ({ level: strain === 'NT' ? 3 : isMajor(strain) ? 4 : 5, strain })

/** Ett bud med regelnamn ur registret — kravnivå + alert kommer därifrån. */
function R(rule: string, text: Flersprak, forcing: Forcing | undefined = forcingOf(rule)): CallInterpretation {
  return märk({ text: tx(text), confidence: 'trolig', rule, forcing }, text)
}
/** Ett naturligt bud utan namngiven regel. */
function N(text: Flersprak, forcing?: Forcing): CallInterpretation {
  return märk({ text: tx(text), confidence: 'trolig', forcing }, text)
}
/** En tolkning skriven som objekt, med texten på alla språk. */
function T(u: Omit<CallInterpretation, 'text'> & { text: Flersprak }): CallInterpretation {
  return märk({ ...u, text: tx(u.text) }, u.text)
}
/** Utgång eller högre = till spel; annars den angivna kravnivån. */
const below = (cb: ParsedBid, forcing: Forcing): Forcing => (isGameLevel(cb) ? 'avslut' : forcing)

/** Trumf som satts konventionellt (Jacoby/Bergen/splinter/inverterad/höjning), utan att båda bjudit färgen. */
function conventionalTrump(u: Undisturbed): string | null {
  if (u.bids.length < 2) return null
  const open = u.bids[0].cb
  const resp = u.bids[1].cb
  if (open.level === 1 && isMajor(open.strain)) {
    if (resp.strain === open.strain) return open.strain // höjning
    if (same(resp, 2, 'NT') && !u.responderPassed) return open.strain // Jacoby 2NT
    if (resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D' || isMajor(resp.strain))) return open.strain // Bergen / tvetydig splinter
    if (u.responderPassed && resp.level === 2 && isMinor(resp.strain)) return open.strain // Drury
  }
  if (open.level === 1 && isMinor(open.strain) && resp.strain === open.strain) return open.strain // inverterad
  // Stark 2♣ är konstlad: 2♣–3♣ (positivt, egen klöver) är ingen höjning av öppningsfärgen.
  if (open.level >= 2 && open.strain !== 'NT' && !same(open, 2, 'C') && resp.strain === open.strain) return open.strain
  return null
}

/** Är vår sida i utgångskrav (läst ur buden)? */
function gameForced(u: Undisturbed, seat: Seat, prior: ResolvedCall[]): boolean {
  // Puppet Stayman över 2 sang (2026-09-15): 3♣ lovar utgångsvärden → utgångskrav
  // (även efter 2♣–2♦–2NT, där sangen i sig inte var krav).
  if (puppetAsked(u)) return true
  const open = u.bids[0].cb
  const resp = u.bids[1]?.cb
  if (same(open, 2, 'C')) {
    // 2♣: krav tills utgång, utom efter 2NT/3NT-återbudet (ej krav) och efter andra negativa.
    if (u.bids.length >= 3 && resp && same(resp, 2, 'D') && u.bids[2].cb.strain === 'NT') return false
    if (secondNegativeIndex(u) >= 0) return false
    return true
  }
  if (!resp) return false
  if (open.level === 1 && isMajor(open.strain) && !u.responderPassed) {
    if (same(resp, 2, 'NT')) return true // Jacoby 2NT
    if (resp.level === 3 && isMajor(resp.strain) && resp.strain !== open.strain) return true // tvetydig splinter
  }
  if (twoOverOneGameForce(seat, prior)) return true
  // Hoppskift av öppnaren (1x–1y–3z i ny färg).
  if (u.bids.length >= 3) {
    const reb = u.bids[2].cb
    if (reb.strain !== 'NT' && reb.strain !== open.strain && reb.strain !== resp.strain && isJumpOver(resp, reb)) return true
    // Fjärde färg krav av svararen.
    if (u.bids.length >= 4 && isFourthSuit(u, u.bids[3].cb)) return true
    // Reverse + svararens billiga höjning av reversens högfärg (§5b beslut 3): utgångskrav.
    if (reverseMajorRaise(u)) return true
    // NMF + öppnarens visade stöd (1x–1M–1NT–2m–2M/3M): fördröjt högfärgsstöd, GF
    // och cue-ronden öppen (§6.2 "New Minor Forcing → öppnarens fördröjda högfärgsstöd").
    if (u.bids.length >= 5 && isNMF(u, u.bids[3].cb) && u.bids[4].cb.strain === resp.strain) return true
    // NMF utan visat stöd + svararens färgvisning (§5b beslut 1, 2026-09-05):
    // 3M = 6+ egen högfärg, 3m = 5+ i öppnarens lågfärg — slamintresse, utgångskrav.
    if (nmfSuitShown(u)) return true
    // Öppnarens NYA (fjärde) färg i rond 3 efter svararens preferens = krav.
    if (u.bids.length >= 5 && u.bids[4].seat === u.opener) {
      const w5 = u.bids[4].cb
      const shown = new Set(u.bids.slice(0, 4).map((b) => b.cb.strain))
      if (w5.strain !== 'NT' && !shown.has(w5.strain)) return true
    }
  }
  return false
}

/** Index i `u.bids` för svararens ANDRA NEGATIVA efter 2♣–2♦–färg, eller −1. */
function secondNegativeIndex(u: Undisturbed): number {
  const b = u.bids
  if (b.length < 4 || !same(b[0].cb, 2, 'C') || !same(b[1].cb, 2, 'D')) return -1
  const reb = b[2].cb
  if (reb.strain === 'NT') return -1
  return isSecondNegative(reb, b[3].cb) ? 3 : -1
}

/**
 * Svararens andra negativa: 2NT över öppnarens 2♥/2♠-kravfärg (2♣–2♦–2M–2NT) —
 * §5b beslut 6 (2026-09-07): 0–3 utan fit och utan 5-kortsfärg; 3♣/3♦ är
 * naturliga. Förr var 3♣ andra negativa.
 */
function isSecondNegative(rebid: ParsedBid, cb: ParsedBid): boolean {
  return rebid.level === 2 && isMajor(rebid.strain) && same(cb, 2, 'NT')
}

/**
 * Reverse i HÖGFÄRG (1x–1y–2M, M över x) följd av svararens billiga höjning 3M
 * (§5b beslut 3, 2026-09-05): stark, utgångskrav — öppnaren öppnar cue-ronden,
 * och ett 4-lägesbud i vilken sidofärg som helst (även egen) är ett kontrollbud.
 */
function reverseMajorRaise(u: Undisturbed): boolean {
  const b = u.bids
  if (b.length < 4) return false // gäller även passad hand (motorn höjer likadant)
  const [open, resp, reb, raise] = b.map((x) => x.cb)
  if (resp.level !== 1 || resp.strain === 'NT') return false
  const reverse = reb.level === 2 && reb.strain !== 'NT' && reb.strain !== open.strain && reb.strain !== resp.strain && rankAbove(reb.strain, open.strain)
  return reverse && isMajor(reb.strain) && b[3].seat === u.responder && same(raise, 3, reb.strain)
}

/**
 * Kaptenen höjde öppnarens NYA högfärg efter ett 2/1-svar (1♥–2♦–2♠–3♠):
 * höjningen sätter högfärgen som trumf i en redan GF-auktion, och öppnarens
 * senare bud i sin FÖRSTA färg (1♥→4♥) är ett kontrollbud, inte naturligt —
 * samma logik som `reverseMajorRaise`, men via 2/1-vägen (live-prov 2026-09-11).
 */
function twoOverOneMajorRaise(u: Undisturbed): boolean {
  const b = u.bids
  if (b.length < 4) return false
  const [open, resp, reb] = b.map((x) => x.cb)
  if (open.level !== 1 || open.strain === 'NT') return false
  if (resp.level !== 2 || resp.strain === 'NT' || resp.strain === open.strain) return false // 2-över-1
  if (reb.level !== 2 || reb.strain === 'NT' || reb.strain === open.strain || reb.strain === resp.strain) return false // öppnarens nya färg
  if (!isMajor(reb.strain)) return false
  return b[3].seat === u.responder && same(b[3].cb, 3, reb.strain)
}

/**
 * Svararens 4m som SATTE trumfen i en av öppnarens lågfärger (kontrollbud före
 * essfrågan, steg 4–5, 2026-10-07/09): efter öppnarens hopp i egen lågfärg
 * (1m–1M–3m–4m), reverse (1m–1M–2x–4m) eller hoppskift (1x–1y–3z–4m). Därefter
 * är varje nytt 4-lägesbud under 5m ett kontrollbud — även i egen visad färg
 * (1♦–1♠–3♣–4♣–4♦ = ruterkontroll) och i partnerns högfärg (1♣–1♥–3♣–4♣–4♥ är
 * en hjärterkontroll, ingen placering av utgången).
 */
function minorTrumpSetAt4(u: Undisturbed): boolean {
  const b = u.bids
  if (b.length < 4) return false
  const [open, resp, reb, four] = b.map((x) => x.cb)
  // 2-över-1 i lågfärg + öppnarens höjning + svararens 4m (felrapport #171:
  // 1♥–2♦–3♦–4♦): trumfen är satt, 4-lägesbuden under 5m är kontrollbud.
  if (open.level === 1 && open.strain !== 'NT' && resp.level === 2 && isMinor(resp.strain) && resp.strain !== open.strain && reb.level === 3 && reb.strain === resp.strain && b[3].seat === u.responder && four.level === 4 && four.strain === resp.strain) return true
  if (open.level !== 1 || open.strain === 'NT' || resp.level !== 1 || reb.strain === 'NT') return false
  if (b[3].seat !== u.responder || four.level !== 4 || !isMinor(four.strain)) return false
  const jumpOwnMinor = isMinor(open.strain) && reb.strain === open.strain && reb.level === 3 && resp.strain !== 'NT'
  const reverse = reb.level === 2 && reb.strain !== open.strain && reb.strain !== resp.strain && rankAbove(reb.strain, open.strain)
  const jumpShift = reb.strain !== open.strain && reb.strain !== resp.strain && isJumpOver(resp, reb)
  if (jumpOwnMinor) return four.strain === open.strain
  if (reverse || jumpShift) return four.strain === open.strain || four.strain === reb.strain
  return false
}

/** Fjärde färg (§6.6): tre färger bjudna av oss, detta är den fjärde, inte alla på 1-läget, opassad hand, ingen reverse före. */
function isFourthSuit(u: Undisturbed, cb: ParsedBid): boolean {
  if (u.bids.length < 3 || cb.strain === 'NT' || u.responderPassed) return false
  const [open, resp, reb] = u.bids.map((b) => b.cb)
  // Efter ett 2-över-1-svar finns ingen fjärde färg — utgångskravet räcker en
  // gång, svararens nya färg är naturlig (§5b beslut 13, ägarbeslut 2026-09-05).
  if (open.level === 1 && open.strain !== 'NT' && resp.level === 2 && resp.strain !== 'NT' && resp.strain !== open.strain) return false
  const suits = new Set([open.strain, resp.strain, reb.strain].filter((s) => s !== 'NT'))
  if (suits.size !== 3 || suits.has(cb.strain)) return false
  // Fjärde färg är konstlad även efter en reverse (1♦–1♠–2♥–3♣): en håll-/
  // beskrivningsfråga i ett läge som redan är utgångskrav (§5b beslut 2,
  // 2026-09-06 — boken §6.6 rättad).
  return cb.level > 1
}

/**
 * Svararens färgvisning efter NMF utan visat stöd (§5b beslut 1, 2026-09-05):
 * 3M = rebud av egen högfärg (6+), 3m = höjning av öppnarens lågfärg (5+ stöd)
 * — båda slamintresse och utgångskrav. Returnerar färgen eller null.
 */
function nmfSuitShown(u: Undisturbed): string | null {
  const b = u.bids
  if (b.length < 6 || !isNMF(u, b[3].cb) || b[5].seat !== u.responder) return null
  const open = b[0].cb
  const resp = b[1].cb
  const cb = b[5].cb
  if (cb.level !== 3) return null
  if (cb.strain === resp.strain && b[4].cb.strain !== resp.strain) return resp.strain
  if (cb.strain === open.strain && isMinor(open.strain)) return open.strain
  return null
}

/**
 * Fjärde färg + öppnarens 3-korts stöd i svararens högfärg (1♣–1♥–1♠–2♦–2♥;
 * felrapport #103, ägarbeslut 2026-10-09): svararens femte bud — 4M = 5+ kort,
 * 3NT = bara fyra kort, till spel, 2NT = bara fyra kort men 18+ (krav,
 * slamintresse); öppnarens sjätte — 3NT minimum, 4NT maximum; svararens
 * sjunde — 6NT.
 */
function afterFourthSuitSupport(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  if (n < 5 || u.responderPassed) return null
  const [open, resp, reb, four, five] = b.map((x) => x.cb)
  if (open.level !== 1 || open.strain === 'NT' || resp.level !== 1 || resp.strain === 'NT' || !isMajor(resp.strain)) return null
  if (reb.level !== 1 || reb.strain === 'NT' || reb.strain === open.strain || reb.strain === resp.strain) return null
  const fourthSuit = four.level === 2 && four.strain !== 'NT' && four.strain !== open.strain && four.strain !== resp.strain && four.strain !== reb.strain
  if (!fourthSuit || b[3].seat !== u.responder) return null
  if (!(five.level === 2 && five.strain === resp.strain && b[4].seat === u.opener)) return null
  const sym = SYMBOL[resp.strain]
  if (n === 5 && seat === u.responder) {
    if (same(cb, 2, 'NT')) return R('fjärde färg: 2NT (krav)', { sv: `2 sang — partnerns stöd lovar tre ${NAME[resp.strain]}, jag har bara fyra: ingen fit. 18+ hp, krav med slamintresse — partnern bjuder 3 sang med minimum (12–14), 4 sang med maximum (15–17).`, en: `2NT — partner's support promises three ${NAME_EN[resp.strain]}, I have only four: no fit. 18+ HCP, forcing with slam interest — partner bids 3NT with a minimum (12–14), 4NT with a maximum (15–17).` }, 'utgangskrav')
    if (same(cb, 3, 'NT')) return R('fjärde färg: placerar utgång', { sv: `3 sang — partnerns stöd lovar tre ${NAME[resp.strain]}, jag har bara fyra: ingen 8-kortsfit. Till spel.`, en: `3NT — partner's support promises three ${NAME_EN[resp.strain]}, I have only four: no 8-card fit. To play.` }, 'avslut')
    if (same(cb, 4, resp.strain)) return R('fjärde färg: utgång i fit', { sv: `4${sym} — 5+ ${NAME[resp.strain]} mot partnerns tre: utgång i fiten.`, en: `4${sym} — 5+ ${NAME_EN[resp.strain]} opposite partner's three: game in the fit.` }, 'avslut')
    return null
  }
  if (n === 6 && seat === u.opener && same(b[5].cb, 2, 'NT')) {
    if (same(cb, 3, 'NT')) return R('fjärde färg: 3NT (minimum)', { sv: `3 sang — minimum (12–14) på partnerns 2 sang-krav. Till spel.`, en: `3NT — minimum (12–14) over partner's forcing 2NT. To play.` }, 'avslut')
    if (same(cb, 4, 'NT')) return R('fjärde färg: 4NT (maximum)', { sv: `4 sang — maximum (15–17) på partnerns 2 sang-krav (18+): partnern placerar 6 sang.`, en: `4NT — maximum (15–17) over partner's forcing 2NT (18+): partner places 6NT.` }, 'slamintresse')
    return null
  }
  if (n === 7 && seat === u.responder && same(b[5].cb, 2, 'NT') && same(b[6].cb, 4, 'NT') && same(cb, 6, 'NT')) {
    return R('slamavslut', { sv: `6 sang — partnern visade maximum (15–17) mot mina 18+: 33+ ihop.`, en: `6NT — partner showed a maximum (15–17) opposite my 18+: 33+ combined.` }, 'avslut')
  }
  if (n === 7 && seat === u.responder && same(b[5].cb, 2, 'NT') && same(b[6].cb, 3, 'NT') && same(cb, 6, 'NT')) {
    return R('slamhöjning av 3NT', { sv: `6 sang — partnern visade minimum (3 sang, 12–14), men 21+ mot visade 12 är 33: kaptensregeln driver.`, en: `6NT — partner showed a minimum (3NT, 12–14), but 21+ opposite the 12 shown is 33: captaincy decides.` }, 'avslut')
  }
  return null
}

/** Läsningarna kring färgvisningen efter NMF: svararens 3M/3m (femte budet) och öppnarens svar (sjätte). */
function afterNMFSuitShow(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (n === 5 && seat === u.responder && isNMF(u, b[3].cb) && cb.level === 3) {
    const open = b[0].cb
    const resp = b[1].cb
    if (cb.strain === resp.strain && b[4].cb.strain !== resp.strain) return R('NMF: rebjuder egen högfärg', { sv: `${B(cb)} — rebjuder ${name} efter NMF: 6+ kort, slamintresse. Utgångskrav — partnern sätter trumfen (4 i färgen).`, en: `${BE(cb)} — rebids ${nameEn} after NMF: 6+ cards, slam interest. Game forcing — partner sets trumps (four of the suit).` }, 'utgangskrav')
    if (cb.strain === open.strain && isMinor(open.strain)) return R('NMF: höjer öppnarens lågfärg', { sv: `${B(cb)} — höjer partnerns ${name} efter NMF: 5+ stöd, slamintresse. Utgångskrav — partnern föreslår 3 sang med håll runtom, annars 4 i färgen.`, en: `${BE(cb)} — raises partner's ${nameEn} after NMF: 5+ support, slam interest. Game forcing — partner suggests 3NT with all suits stopped, otherwise four of the suit.` }, 'utgangskrav')
    return null
  }
  if (n === 6 && seat === u.opener) {
    const shown = nmfSuitShown(u)
    if (!shown) return null
    if (isMajor(shown) && same(cb, 4, shown)) return R('NMF: trumfen satt', { sv: `${B(cb)} — sätter ${name} som trumf (2+ kort mot partnerns 6+); partnern frågar vidare.`, en: `${BE(cb)} — sets ${nameEn} as trumps (2+ cards opposite partner's 6+); partner asks further.` })
    if (isMinor(shown) && same(cb, 3, 'NT')) return R('NMF: sangförslag', { sv: `3 sang — alla sidofärger täckta; ${NAME[shown]} är trumf om partnern går vidare (kontrollbud över 3 sang).`, en: `3NT — all side suits covered; ${NAME_EN[shown]} are trumps if partner goes on (control bids over 3NT).` })
    if (isMinor(shown) && same(cb, 4, shown)) return R('NMF: höjning (GF)', { sv: `${B(cb)} — 3 sang otäckt: trumfen bekräftad, utgångskravet står.`, en: `${BE(cb)} — 3NT not covered: trumps confirmed, the game force stands.` }, 'utgangskrav')
  }
  return null
}

/**
 * Svararens nya lågfärg på 2-läget efter 1x–1M–1NT — formen bakom både New
 * Minor Forcing (opassad hand) och passad hands naturliga lågfärg.
 */
function isNewMinorShape(u: Undisturbed, cb: ParsedBid): boolean {
  // `cb` är (kandidaten till) svararens ANDRA bud — anropas både när det bjuds
  // (n = 3) och senare i auktionen med u.bids[3].
  if (u.bids.length < 3 || cb.level !== 2 || !isMinor(cb.strain)) return false
  const [open, resp, reb] = u.bids.map((b) => b.cb)
  if (!same(reb, 1, 'NT') || resp.level !== 1 || !isMajor(resp.strain)) return false
  return cb.strain !== open.strain
}

/**
 * New Minor Forcing (§5.7): efter 1x–1M–1NT bjuder svararen en obruten lågfärg
 * på 2-läget — konstgjort, UTGÅNGSKRAV (13+ hp; ägarbeslut 2026-09-29,
 * felrapport #91). Gäller INTE passad hand: den kan inte ha utgångskrav, så
 * lågfärgen är då naturlig (`isPassedHandNewMinor`).
 */
function isNMF(u: Undisturbed, cb: ParsedBid): boolean {
  return !u.responderPassed && isNewMinorShape(u, cb)
}

/** Passad hands NATURLIGA nya lågfärg efter 1x–1M–1NT: 5-4, 8+ hp, ej krav. */
function isPassedHandNewMinor(u: Undisturbed, cb: ParsedBid): boolean {
  return u.responderPassed && isNewMinorShape(u, cb)
}

function undisturbedMeaning(seat: Seat, cb: ParsedBid, u: Undisturbed, prior: ResolvedCall[]): CallInterpretation | null {
  const open = u.bids[0].cb
  const ntBase = naturalNTBase(u)
  // 2♣–2♦–4NT = 28–30 balanserad (§4.4) — före slamzonen, som annars läser RKC.
  const strong2CRebid4NT = same(open, 2, 'C') && u.bids.length === 2 && same(u.bids[1].cb, 2, 'D') && same(cb, 4, 'NT') && seat === u.opener
  return (
    (same(open, 3, 'NT') ? afterGambling3NT(seat, cb, u) : null) ??
    (strong2CRebid4NT ? afterStrongTwoClubs(seat, cb, u) : null) ??
    slamZone(seat, cb, u, prior) ??
    (ntBase >= 0 ? overNaturalNT(seat, cb, u, ntBase) : null) ??
    (same(open, 2, 'C') ? afterStrongTwoClubs(seat, cb, u) : null) ??
    (open.level === 1 && isMajor(open.strain) ? afterOneMajor(seat, cb, u, prior) : null) ??
    (open.level === 1 && isMinor(open.strain) ? afterOneMinor(seat, cb, u, prior) : null) ??
    (open.level === 2 && open.strain !== 'NT' ? afterWeakTwo(seat, cb, u) : null) ??
    (open.level >= 3 && open.strain !== 'NT' ? afterPreempt(seat, cb, u) : null)
  )
}

/** Index i `u.bids` för den naturliga sang som sangsystemet spelas mot (1NT/2NT-öppning, 2♣–2♦–2NT/3NT/4NT), eller −1. En 3NT-ÖPPNING är Gambling (§3.1) — inget sangsystem över den. */
function naturalNTBase(u: Undisturbed): number {
  const b = u.bids
  if (b[0].cb.strain === 'NT') return b[0].cb.level <= 2 ? 0 : -1
  if (b.length >= 3 && same(b[0].cb, 2, 'C') && same(b[1].cb, 2, 'D') && b[2].cb.strain === 'NT') return 2
  return -1
}

/** Bjöd svararen 3♣ Puppet Stayman över en 2-lägessang (2NT-öppning / 2♣–2♦–2NT)? */
function puppetAsked(u: Undisturbed): boolean {
  const k = naturalNTBase(u)
  return k >= 0 && u.bids[k].cb.level === 2 && u.bids.length > k + 1 && same(u.bids[k + 1].cb, 3, 'C')
}

/** Puppet Stayman där öppnaren svarade 3♥/3♠ (5-korts högfärg): svararens nya färg under utgång är då ett kontrollbud som sätter den. */
function puppetFiveCardShown(u: Undisturbed): boolean {
  if (!puppetAsked(u)) return false
  const k = naturalNTBase(u)
  const a = u.bids[k + 2]?.cb
  return !!a && a.level === 3 && (a.strain === 'H' || a.strain === 'S')
}

// ---- Slamzonen: essfrågor, cue-bud, kvantitativa bud, avslut ---------------

function slamZone(seat: Seat, cb: ParsedBid, u: Undisturbed, prior: ResolvedCall[]): CallInterpretation | null {
  const n = u.bids.length
  const last = u.bids[n - 1].cb
  const partnerLast = u.bids[n - 1].seat === PARTNER[seat]
  const gf = gameForced(u, seat, prior)
  const nat = naturalSuits(u, gf)
  const own = nat.suits.get(seat)!
  const partnerS = nat.suits.get(PARTNER[seat])!
  const agreed = nat.agreed
  const trump = nat.trump
  const sym = SYMBOL[cb.strain]
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  const lastWasCue = partnerLast && nat.cues.has(n - 1)

  // Puppet Stayman (2026-09-15): kaptenens trumfsättning efter öppnarens 5-korts
  // högfärg (3♠ över 3♥ / 4♥ över 3♠) och det KVANTITATIVA 4NT direkt över ett
  // Puppet-svar — läses före allt annat i slamzonen (annars blev 4NT en essfråga).
  // Transfer över 2 sang fullföljd: 4NT = kvantitativt (exakt 5-korts, jämn), 6NT till spel.
  // Texas fullföljd: 4NT = essfråga i högfärgen (6+ kort, trumfen är känd).
  {
    const k = naturalNTBase(u)
    if (k >= 0 && u.bids[k].cb.level === 2 && n === k + 3 && seat === u.responder) {
      const r = u.bids[k + 1].cb
      const c = u.bids[k + 2].cb
      if ((same(r, 3, 'D') && same(c, 3, 'H')) || (same(r, 3, 'H') && same(c, 3, 'S'))) {
        if (same(cb, 4, 'NT')) return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan efter transfern: exakt 5-korts ${NAME[c.strain]}, jämn hand. Partnern bjuder 6 ${NAME[c.strain]} med maximum och 3-korts stöd, 6 sang med maximum, passar annars.`, en: `4NT — quantitative slam invitation after the transfer: exactly five ${NAME_EN[c.strain]}, balanced hand. Partner bids 6${SYMBOL[c.strain]} with a maximum and 3-card support, 6NT with a maximum, otherwise passes.` })
        if (same(cb, 6, 'NT')) return R('6NT till spel', { sv: `6 sang — lillslam i sang efter transfern (exakt 5-korts, jämn hand i slamzonen).`, en: `6NT — small slam in notrump after the transfer (exactly five cards, balanced hand in the slam zone).` })
      }
      if ((same(r, 4, 'D') && same(c, 4, 'H')) || (same(r, 4, 'H') && same(c, 4, 'S'))) {
        if (same(cb, 4, 'NT')) return R('1430 RKC', { sv: `4 sang — essfråga (1430 RKC) med ${NAME[c.strain]} som trumf (Texas visade 6+). Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`, en: `4NT — ace ask (1430 RKC) with ${NAME_EN[c.strain]} as trumps (Texas showed 6+). Partner answers in steps: 5♣ = 1/4 keycards, 5♦ = 0/3, 5♥ = 2 without the trump queen, 5♠ = 2 with.` })
      }
    }
    // Öppnarens accept av den kvantitativa 4NT efter transfern: 6 i högfärgen (max + 3-korts stöd) eller 6 sang.
    if (k >= 0 && u.bids[k].cb.level === 2 && n === k + 4 && seat === u.opener && same(last, 4, 'NT') && cb.level === 6) {
      const r = u.bids[k + 1].cb
      const c = u.bids[k + 2].cb
      if ((same(r, 3, 'D') && same(c, 3, 'H')) || (same(r, 3, 'H') && same(c, 3, 'S'))) {
        return R('accepterar slaminbjudan', { sv: `${B(cb)} — accepterar den kvantitativa slaminbjudan (maximum${cb.strain !== 'NT' ? ', med 3-korts stöd i partnerns 5-korts' : ''}).`, en: `${BE(cb)} — accepts the quantitative slam invitation (maximum${cb.strain !== 'NT' ? ', with 3-card support for partner\'s five-card suit' : ''}).` })
      }
    }
    // Öppnarens 3 sang på svararens högfärgsvisning (Puppet 3♥/3♠/4♦/4♣, transfer + 3♠/4♥) → 4NT är kvantitativt.
    if (k >= 0 && u.bids[k].cb.level === 2 && seat === u.responder && same(last, 3, 'NT') && partnerLast && n === k + 5 && same(cb, 4, 'NT')) {
      return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan: partnern valde 3 sang på min högfärgsvisning (ingen fit). Bjud 6 sang med maximum, passa med minimum.`, en: `4NT — quantitative slam invitation: partner chose 3NT over my major-suit showing (no fit). Bid 6NT with a maximum, pass with a minimum.` })
    }
  }
  if (puppetAsked(u) && n === naturalNTBase(u) + 3 && seat === u.responder) {
    const a = u.bids[n - 1].cb
    if (same(a, 3, 'H') && same(cb, 3, 'S')) return R(PUPPET.agree, { sv: `3♠ — hjärter är trumf (partnerns 5-korts), slamintresse. Säger inget om spader. Partnern visar en kontroll under 4♥ eller stannar i 4♥.`, en: `3♠ — hearts are trumps (partner's five-card suit), slam interest. Says nothing about spades. Partner shows a control below 4♥ or stops in 4♥.` })
    if (same(a, 3, 'S') && same(cb, 4, 'H')) return R(PUPPET.agree, { sv: `4♥ — spader är trumf (partnerns 5-korts), slamintresse. Säger inget om hjärter. Partnern visar en kontroll under 4♠ eller stannar i 4♠.`, en: `4♥ — spades are trumps (partner's five-card suit), slam interest. Says nothing about hearts. Partner shows a control below 4♠ or stops in 4♠.` })
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan utan högfärgsfit efter Puppet Stayman: bjud 6 sang med maximum, passa med minimum.`, en: `4NT — quantitative slam invitation without a major fit after Puppet Stayman: bid 6NT with a maximum, pass with a minimum.` })
    if (same(cb, 6, 'NT')) return R('6NT till spel', { sv: `6 sang — lillslam i sang, ingen högfärgsfit.`, en: `6NT — small slam in notrump, no major fit.` })
  }

  // Sjöbergs 5NT (§6.3): frågaren bjuder 5NT efter nyckelkortssvaret.
  const rkc = rkcSequence(seat, prior)
  if (rkc && rkc.answer && seat === rkc.asker && same(cb, 5, 'NT')) {
    return R('Sjöberg 5NT', { sv: `5 sang — kungfråga (Sjöberg): alla fem nyckelkort är på plats (storslam med tre av fyra kungar i paret); partnern visar VILKEN kung (6 i färgen, 6 i trumf = ingen).`, en: `5NT — king ask: all five keycards are present (grand slam with three of the four kings in the partnership); partner shows WHICH king (six of the suit; six of trumps = none).` })
  }
  if (rkc && rkc.answer && cb.level >= 6 && same(last, 5, 'NT') && seat === PARTNER[rkc.asker]) {
    const tsym = SYMBOL[rkc.trump]
    if (cb.strain === rkc.trump && cb.level === 6) return R('Sjöberg 5NT', { sv: `6${tsym} — svar på kungfrågan: ingen sidokung.`, en: `6${tsym} — answer to the king ask: no side king.` })
    if (cb.strain === rkc.trump && cb.level === 7) return R('Sjöberg 5NT', { sv: `7${tsym} — svar på kungfrågan: två eller alla tre användbara kungar.`, en: `7${tsym} — answer to the king ask: two or all three useful kings.` })
    return R('Sjöberg 5NT', { sv: `${B(cb)} — svar på kungfrågan: kungen i ${name}.`, en: `${BE(cb)} — answer to the king ask: the king of ${nameEn}.` })
  }
  // Slam i överenskommen trumf = avslut.
  if (cb.level >= 6 && cb.strain !== 'NT' && (trump === cb.strain || (rkc && rkc.trump === cb.strain))) {
    return R('slamavslut', { sv: `${B(cb)} — ${cb.level === 7 ? 'storslam' : 'lillslam'} i ${name}, till spel.`, en: `${BE(cb)} — ${cb.level === 7 ? 'grand slam' : 'small slam'} in ${nameEn}, to play.` })
  }
  if (same(cb, 6, 'NT')) return R('6NT till spel', { sv: `6 sang — lillslam i sang, till spel.`, en: `6NT — small slam in notrump, to play.` })
  if (same(cb, 7, 'NT')) return R('slamavslut', { sv: `7 sang — storslam i sang, till spel.`, en: `7NT — grand slam in notrump, to play.` })

  // Gerber (§6.4): hopp till 4♣ direkt över partnerns naturliga 1NT/2NT (öppning eller
  // återbud) — men inte när en färg redan är trumf (1♣–2♣–2NT–4♣ är en klöverhöjning).
  const partnerNT = partnerLast && last.strain === 'NT' && isNaturalNT(u, n - 1)
  // 1♣–2♦–2NT–4♣ är ingen Gerber utan hopphöjningen i 2/1 (§5b beslut 12).
  const jumpRaise2over1 = (k: number) => k === 3 && same(u.bids[0].cb, 1, 'C') && u.bids[1].cb.level === 2 && u.bids[1].cb.strain === 'D' && same(u.bids[2].cb, 2, 'NT') && !u.responderPassed
  // Ägarbeslut 2026-10-09: Gerber överallt där sang är utgången — även över ett
  // naturligt 3NT (den svaga handen som satte 3NT vet inget om partnerns styrka).
  // Naturligt bara när budgivaren själv redan bjudit klöver två gånger.
  const ownClubsTwice = (k: number) => klöverkrav(u) || u.bids.slice(0, k).filter((x) => x.seat === u.bids[k]?.seat && x.cb.strain === 'C').length >= 2
  if (partnerNT && !trump && last.level <= 3 && same(cb, 4, 'C') && !jumpRaise2over1(n) && !klöverkrav(u) && u.bids.slice(0, n).filter((x) => x.seat === seat && x.cb.strain === 'C').length < 2) {
    return R('Gerber', { sv: `4♣ — Gerber: essfråga över partnerns sang. Partnern svarar 4♦ = 0/4 ess, 4♥ = 1, 4♠ = 2, 4NT = 3. Säger inget om klöver.`, en: `4♣ — Gerber: ace ask over partner's notrump. Partner answers 4♦ = 0/4 aces, 4♥ = 1, 4♠ = 2, 4NT = 3. Says nothing about clubs.` })
  }
  if (n >= 2 && same(last, 4, 'C') && partnerLast && !trump && !jumpRaise2over1(n - 1) && !ownClubsTwice(n - 1) && u.bids[n - 2].seat === seat && u.bids[n - 2].cb.strain === 'NT' && u.bids[n - 2].cb.level <= 3 && isNaturalNT(u, n - 2) && cb.level === 4) {
    const ess: Record<string, string> = { D: '0 eller 4 ess', H: '1 ess', S: '2 ess', NT: '3 ess' }
    const essEn: Record<string, string> = { D: '0 or 4 aces', H: '1 ace', S: '2 aces', NT: '3 aces' }
    if (ess[cb.strain]) return R('Gerber', { sv: `${B(cb)} — svar på Gerber: ${ess[cb.strain]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`, en: `${BE(cb)} — answer to Gerber: ${essEn[cb.strain]}. Says nothing about ${cb.strain === 'NT' ? 'notrump' : nameEn}.` })
  }
  // Gerbers kungfråga 5♣ efter ess-svaret, och svaren på den (§6.4) —
  // #95-granskningen: 5♣ lästes som "stannar i utgång efter kontrollbuden".
  const gerberAt = (k: number) =>
    k >= 1 && same(u.bids[k].cb, 4, 'C') && !trump && !jumpRaise2over1(k) && !ownClubsTwice(k) && u.bids[k - 1].seat !== u.bids[k].seat && u.bids[k - 1].cb.strain === 'NT' && u.bids[k - 1].cb.level <= 3 && isNaturalNT(u, k - 1)
  if (gerberAt(n - 2) && u.bids[n - 2].seat === seat && partnerLast && last.level === 4 && last.strain !== 'NT' && same(cb, 4, 'NT')) {
    return R('Gerber: stannar', { sv: `4 sang — stannar efter Gerber-svaret: två ess saknas. Till spel, ingen essfråga.`, en: `4NT — stops after the Gerber answer: two aces are missing. To play, not an ace ask.` })
  }
  if (gerberAt(n - 2) && u.bids[n - 2].seat === seat && partnerLast && last.level === 4 && same(cb, 5, 'C')) {
    return R('Gerber kungfråga', { sv: `5♣ — kungfråga (Gerber) efter ess-svaret. Partnern svarar 5♦ = 0/4 kungar, 5♥ = 1, 5♠ = 2, 5 sang = 3. Säger inget om klöver.`, en: `5♣ — king ask (Gerber) after the ace answer. Partner answers 5♦ = 0/4 kings, 5♥ = 1, 5♠ = 2, 5NT = 3. Says nothing about clubs.` })
  }
  if (gerberAt(n - 3) && partnerLast && same(last, 5, 'C') && cb.level === 5) {
    const kungar: Record<string, string> = { D: '0 eller 4 kungar', H: '1 kung', S: '2 kungar', NT: '3 kungar' }
    const kungarEn: Record<string, string> = { D: '0 or 4 kings', H: '1 king', S: '2 kings', NT: '3 kings' }
    if (kungar[cb.strain]) return R('Gerber kungfråga', { sv: `${B(cb)} — svar på Gerbers kungfråga: ${kungar[cb.strain]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`, en: `${BE(cb)} — answer to Gerber's king ask: ${kungarEn[cb.strain]}. Says nothing about ${cb.strain === 'NT' ? 'notrump' : nameEn}.` })
  }

  // 4NT: kvantitativt över partnerns sangöppning/3NT utan trumf — annars essfråga
  // (över ett 1NT/2NT-ÅTERBUD med egen visad färg som trumf, §5.7).
  if (same(cb, 4, 'NT')) {
    const ntBase = naturalNTBase(u)
    if (partnerNT && !trump && (ntBase === n - 1 || last.level === 3)) {
      return last.level === 3 && ntBase < 0
        ? R('slamtrevare efter 3NT', { sv: `4 sang — slamtrevare över partnerns 3 sang: kvantitativ inbjudan, bjud 6 sang med maximum, passa annars.`, en: `4NT — slam try over partner's 3NT: quantitative invitation, bid 6NT with a maximum, otherwise pass.` })
        : R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan över partnerns sang: bjud 6 sang med maximum, passa med minimum.`, en: `4NT — quantitative slam invitation over partner's notrump: bid 6NT with a maximum, pass with a minimum.` })
    }
    // 4NT direkt över partnerns sang-ÅTERBUD (1x–1M–1NT/2NT–4NT) är kvantitativt
    // (§5.7; motorbytet familj 6, 2026-09-05): essfrågan för en egen färg går
    // via Gerber 4♣ där, så partnern aldrig behöver gissa vad 4NT menar.
    if (partnerLast && !trump && last.strain === 'NT' && last.level <= 2 && u.bids.slice(0, n - 1).some((b) => b.seat === PARTNER[seat] && b.cb.strain !== 'NT')) {
      return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan över partnerns sang-återbud: bjud 6 sang med maximum, passa med minimum.`, en: `4NT — quantitative slam invitation over partner's notrump rebid: bid 6NT with a maximum, pass with a minimum.` })
    }
    // Naket 4NT utan satt trumf = essfrågan i sidans SENAST naturligt bjudna
    // färg (§5b beslut 14, 2026-09-06: 1♦–1♠–2♥–4NT = hjärter) — inte frågarens
    // egen färg.
    const t = trump ?? askTrumpFallback(seat, prior)
    if (t) {
      return R('1430 RKC', { sv: `4 sang — essfråga (1430 RKC) med ${NAME[t]} som trumf. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`, en: `4NT — ace ask (1430 RKC) with ${NAME_EN[t]} as trumps. Partner answers in steps: 5♣ = 1/4 keycards, 5♦ = 0/3, 5♥ = 2 without the trump queen, 5♠ = 2 with.` })
    }
    return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan: bjud 6 sang med maximum, passa annars.`, en: `4NT — quantitative slam invitation: bid 6NT with a maximum, otherwise pass.` })
  }
  if (n >= 2 && same(last, 4, 'NT') && partnerLast && !trump && u.bids[n - 2].cb.strain === 'NT' && u.bids[n - 2].seat === seat) {
    if (same(cb, 6, 'NT')) return R('accepterar slaminbjudan', { sv: `6 sang — accepterar den kvantitativa slaminbjudan (maximum).`, en: `6NT — accepts the quantitative slam invitation (maximum).` })
  }

  // 5M direkt över partnerns 1NT-återbud (1x–1M–1NT–5M) är ingen slaminbjudan
  // sedan §5b beslut 1 (2026-09-05): inbjudan/essfrågan går via New Minor
  // Forcing (§5.7). Budet läses som utgång-plus i egen färg, till spel.
  if (!rkc && cb.level === 5 && isMajor(cb.strain) && n === 3 && partnerLast && same(last, 1, 'NT') && u.bids[1].cb.level === 1 && seat === u.responder) {
    return N({ sv: `5${sym} — 6+ ${name}, till spel. Slaminbjudan över 1 sang-återbudet går via New Minor Forcing (§5.7), inte 5${sym}.`, en: `5${sym} — 6+ ${nameEn}, to play. A slam invitation over the 1NT rebid goes through New Minor Forcing (§5.7), not 5${sym}.` }, 'avslut')
  }
  // Slaminbjudan 5M (kaptensregeln 31–32) och accepten 6M.
  if (!rkc && cb.level === 5 && isMajor(cb.strain)) {
    return R('slaminbjudan', { sv: `5${sym} — slaminbjudan i ${name}: bjud 6${sym} med mer än blott minimum, passa annars.`, en: `5${sym} — slam invitation in ${nameEn}: bid 6${sym} with more than a bare minimum, otherwise pass.` })
  }
  if (trump && isMajor(trump) && same(cb, 6, trump) && partnerLast && same(last, 5, trump)) {
    return R('slaminbjudan: accept', { sv: `6${sym} — accepterar slaminbjudan.`, en: `6${sym} — accepts the slam invitation.` })
  }

  // Avslut i trumf efter partnerns kontrollbud.
  if (trump && lastWasCue && cb.strain === trump && isGameLevel(cb)) {
    return R('cue: avslut', { sv: `${B(cb)} — stannar i utgång efter kontrollbuden: inget mer att visa.`, en: `${BE(cb)} — stops in game after the control bids: nothing more to show.` })
  }

  // Kontrollbud som SÄTTER trumfen (utgångskrav utan satt trumf): svararens
  // 4-lägesbud över 3NT under utgång i partnerns färg (regeln i impliedCueTrump).
  if (!trump && gf && seat === u.responder) {
    const ps = [...u.bids].reverse().find((b) => b.seat === PARTNER[seat] && partnerS.has(b.cb.strain))?.cb.strain ?? null
    const balanced = (u.bids.length > 1 && same(u.bids[0].cb, 2, 'C') && same(u.bids[1].cb, 2, 'NT')) || puppetFiveCardShown(u)
    const t = impliedCueTrump(cb, ps, partnerS, own, balanced)
    if (t) {
      return R('cue-bid', { sv: `Kontrollbud ${B(cb)} — sätter partnerns ${NAME[t]} som trumf och visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name}, slamintresse. Partnern cue:ar en egen kontroll eller stannar i ${gameIn(t).level}${SYMBOL[t]}.`, en: `Control bid ${BE(cb)} — sets partner's ${NAME_EN[t]} as trumps and shows a control (ace, king-queen, singleton or void — the opponents can't take two quick tricks) in ${nameEn}, slam interest. Partner cuebids an own control or stops in ${gameIn(t).level}${SYMBOL[t]}.` })
    }
  }

  // Cue-bud (§6.2): trumf satt, ny färg under utgång i trumfen — i minorfit bara ÖVER 3NT.
  // (Är trumfen satt av båda och partnern just cue:at svarar motorn med cue även i en
  // egen visad färg: 1♥–1♠–1NT–2♦–2♠–3♦–3♥. Utan pågående cue-rond är egen färg naturlig.)
  // Efter reverse + stark höjning (§5b beslut 3) öppnar öppnaren cue-ronden — även i egen visad färg (1♦–1♠–2♥–3♥–4♦).
  // Efter svararens trumfsättande 4m (steg 4–5) är varje 4-lägesbud under 5m ett kontrollbud, även i egen visad färg.
  if (trump && cb.strain !== 'NT' && cb.strain !== trump && n >= 2 && ((agreed && lastWasCue) || !own.has(cb.strain) || (n >= 4 && (reverseMajorRaise(u) || minorTrumpSetAt4(u))))) {
    const game = gameIn(trump)
    const belowGame = bidRank(cb) < bidRank(game)
    // En cue-rond kan pressas FÖRBI utgången: har partnern just cue:at och
    // trumfen är satt, är nästa nya färg ett kontrollbud även över utgången
    // (1♥–2♦–2♠–3♠–4♥–5♣ — klöver-cuet måste till 5-läget), men under lillslam
    // i trumfen (live-prov 2026-09-11).
    const cueRoundPastGame = lastWasCue && !belowGame && bidRank(cb) < bidRank({ level: 6, strain: trump })
    const ok =
      (belowGame &&
        (isMajor(trump) ? cb.level === 4 || (cb.level === 3 && gf && n >= 3) : bidRank(cb) > bidRank({ level: 3, strain: 'NT' })))
      || cueRoundPastGame
    // Öppnarens svar på Jacoby 2NT och kortfärgssvaren på splinterreläet är egna regler (afterOneMajor).
    const jacobyReply = n === 2 && same(u.bids[1].cb, 2, 'NT') && seat === u.opener
    const splinterReply = n === 3 && u.bids[1].cb.level === 3 && isMajor(u.bids[1].cb.strain) && u.bids[1].cb.strain !== u.bids[0].cb.strain && seat === u.responder
    // I partnerns färg är budet ett cue bara när trumfen är satt på riktigt (annars en höjning).
    const inPartnerSuit = partnerS.has(cb.strain)
    // Utgång i partnerns högfärg utanför en cue-rond är en PLACERING, inget kontrollbud
    // (ägarbeslut 2026-09-24: 1♦–1♠–2♣–2♦–2♥–4♥ — partnern placerar med ca 12 hp).
    // — men inte när svararens 4m redan satte lågfärgen som trumf (1♣–1♥–3♣–4♣–4♥ = kontroll).
    const placering = inPartnerSuit && isMajor(cb.strain) && cb.level === 4 && !lastWasCue && !minorTrumpSetAt4(u)
    if (ok && !jacobyReply && !splinterReply && !placering && (!inPartnerSuit || agreed)) {
      const tsym = SYMBOL[trump]
      return R('cue-bid', { sv: `Kontrollbud ${B(cb)} — ${NAME[trump]} är trumf, så budet visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name} och slamintresse. Partnern cue:ar en egen kontroll eller stannar i ${game.level}${tsym}.`, en: `Control bid ${BE(cb)} — ${NAME_EN[trump]} are trumps, so the bid shows a control (ace, king-queen, singleton or void — the opponents can't take two quick tricks) in ${nameEn} and slam interest. Partner cuebids an own control or stops in ${game.level}${tsym}.` })
    }
  }
  return null
}

/**
 * Svararens 4-lägesbud i UTGÅNGSKRAV utan satt trumf (2♣-auktioner, 2/1) som
 * cue:ar och sätter partnerns senaste färg som trumf — så som motorn spelar det:
 *  · över 3NT och under utgång i partnerns färg, i en NY färg — aldrig i en
 *    egen visad färg (§5b beslut 7, 2026-09-06: 2♣–3♦–3M–4♦ är en naturlig
 *    rebud; 2♣–2♥–2♠–3♥–3♠–4♥ en placering; 1♠–2♣–2♠–3♣–3♠–4♣ en rebud),
 *  · partnerns färg HÖGfärg: ett cue (den balanserade svararen redan på 3-läget),
 *  · partnerns färg LÅGfärg: bara när svararen inte visat någon egen färg
 *    (2♣–2NT–3♦–4♣); annars är budet naturligt (andra färgen / egen färg).
 * 2♣-öppnarens 4-lägesfärger är alltid naturliga (§4.4 "naturlig färgrebud").
 * Returnerar trumfen eller null.
 */
function impliedCueTrump(cb: ParsedBid, partnerSuit: string | null, partnerShown: Set<string>, ownShown: Set<string>, balancedResponder: boolean): string | null {
  if (!partnerSuit || cb.strain === 'NT' || cb.level < 3) return null
  if (partnerShown.has(cb.strain)) return null // höjning/placering, inte cue
  if (ownShown.has(cb.strain)) return null // egen visad färg = rebud/placering, aldrig ett trumfsättande cue
  if (bidRank(cb) >= bidRank(gameIn(partnerSuit))) return null
  if (isMajor(partnerSuit)) {
    if (cb.level === 4) return partnerSuit
    return balancedResponder ? partnerSuit : null // 3-läget: bara den balanserade svararen (2♣–2NT–3♥–3♠); efter 2♦ är ny färg naturlig
  }
  if (bidRank(cb) <= bidRank({ level: 3, strain: 'NT' })) return null
  return ownShown.size === 0 ? partnerSuit : null
}

interface NaturalSuits {
  suits: Map<Seat, Set<string>>
  /** Index i `u.bids` för buden som var kontrollbud. */
  cues: Set<number>
  /** Trumf satt på riktigt: båda bjöd färgen naturligt, eller ett kontrollbud satte partnerns färg. */
  agreed: string | null
  /** Trumf: äkta överenskommen, konventionellt satt (Jacoby/Bergen/…) eller underförstådd av ett kontrollbud. */
  trump: string | null
}

/**
 * Vår sidas NATURLIGA färger per stol (konstgjorda bud räknas inte: 2♣/2♦-
 * väntebud, Stayman/transfer/MSS/Texas/Gerber, Bergen, tvetydig splinter,
 * Drury, kortfärgs- och stoppvisningar, NMF, fjärde färg, checkback) — plus
 * kontrollbuden och den trumf de förutsätter. Räknas i EN genomgång av buden.
 */
function naturalSuits(u: Undisturbed, gf: boolean): NaturalSuits {
  const suits = new Map<Seat, Set<string>>([[u.opener, new Set()], [u.responder, new Set()]])
  const cues = new Set<number>()
  const open = u.bids[0].cb
  const ntBase = naturalNTBase(u)
  let agreed: string | null = null
  let trump: string | null = null
  let gerber = -1 // index för Gerber 4♣ (frågan + svaren efter den är konstlade)
  const lastSuit = new Map<Seat, string>()
  u.bids.forEach((b, k) => {
    const cb = b.cb
    if (cb.strain === 'NT') {
      if (k === 1 && !trump) trump = conventionalTrump(u) // Jacoby 2NT
      return
    }
    const mine = suits.get(b.seat)!
    const theirs = suits.get(PARTNER[b.seat])!
    const artificial = (): boolean => {
      if (k === 0) return same(cb, 2, 'C')
      if (same(open, 2, 'C') && k === 1 && same(cb, 2, 'D')) return true
      if (ntBase >= 0) {
        const L = u.bids[ntBase].cb.level
        if (k === ntBase + 1) return cb.level === L + 1 || (cb.level === 4 && (cb.strain === 'C' || cb.strain === 'D' || cb.strain === 'H'))
        if (k === ntBase + 2) {
          const r = u.bids[ntBase + 1].cb
          if (same(r, L + 1, 'C') && cb.strain === 'D') return true // Stayman: ingen högfärg
          if ((same(r, L + 1, 'D') || same(r, L + 1, 'H')) && cb.level >= L + 1) return true // fullföljd transfer / superaccept
          if (same(r, 2, 'S') && L === 1 && isMajor(cb.strain)) return true // MSS: stoppvisning
          if (r.level === 3 && isMinor(r.strain) && L === 1 && cb.level === 3 && isMajor(cb.strain)) return true // 1NT–3m: stoppvisning
        }
        // Puppet Stayman över 2 sang (2026-09-15): svararens fortsättning efter
        // 3♦ är konstlad (3♥ = 4 spader, 3♠ = 4 hjärter, 4♦/4♣ = båda).
        if (k === ntBase + 3 && L === 2) {
          const r = u.bids[ntBase + 1].cb
          const a = u.bids[ntBase + 2].cb
          if (same(r, 3, 'C') && same(a, 3, 'D') && (cb.level === 3 || (cb.level === 4 && (cb.strain === 'C' || cb.strain === 'D')))) return true
        }
      }
      if (open.level === 1 && isMajor(open.strain)) {
        if (k === 1 && cb.level === 3 && cb.strain !== open.strain) return true // Bergen / tvetydig splinter
        if (k === 1 && u.responderPassed && cb.level === 2 && isMinor(cb.strain)) return true // Drury
        if (k === 2 && same(u.bids[1].cb, 2, 'NT') && !u.responderPassed && cb.level === 3 && cb.strain !== open.strain) return true // Jacoby: kortfärg
        if (k === 3 && u.bids[1].cb.level === 3 && isMajor(u.bids[1].cb.strain) && u.bids[1].cb.strain !== open.strain && cb.level === 4) return true // kortfärgssvar
      }
      if (open.level === 1 && isMinor(open.strain) && u.bids.length > 1 && same(u.bids[1].cb, 2, open.strain)) {
        if (k >= 2 && cb.strain !== open.strain && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return true // stoppvisning
      }
      if (k === 3 && (isNMF(u, cb) || isFourthSuit(u, cb))) return true
      if (k === 3 && u.bids[2].cb.strain === 'NT' && u.bids[2].cb.level === 2 && same(cb, 3, 'C') && u.bids[1].cb.level === 1) return true // checkback
      return false
    }
    // Ett konstgjort svar (Bergen, tvetydig splinter, Drury) sätter ändå trumfen
    // — annars läses kortfärgssvaret på splinterreläet som ett trumfsättande
    // kontrollbud (§5b beslut 4, 2026-09-07).
    if (k === 1 && !trump) trump = conventionalTrump(u)
    // Puppet Stayman (2026-09-15): kaptenens trumfsättning (3♠ över 3♥ / 4♥ över
    // 3♠) sätter öppnarens 5-korts högfärg som trumf — öppnarens 4♣/4♦ därefter
    // är kontrollbud.
    if (ntBase >= 0 && k === ntBase + 3 && u.bids[ntBase].cb.level === 2 && same(u.bids[ntBase + 1].cb, 3, 'C')) {
      const a = u.bids[ntBase + 2].cb
      if ((same(a, 3, 'H') && same(cb, 3, 'S')) || (same(a, 3, 'S') && same(cb, 4, 'H'))) {
        trump = a.strain
        agreed = a.strain
        cues.add(k)
        return
      }
    }
    // Gerber 4♣ direkt över partnerns naturliga 1NT/2NT (öppning ELLER återbud,
    // §6.4) är konstlad, liksom ess-svaren, kungfrågan 5♣ och kungsvaren — annars
    // "enas" paret om klöver/svarsfärgen och svaren läses som kontrollbud/utgång
    // (#95-granskningen: 1♣–1♥–1NT–4♣–4♥ = "placerar utgången i hjärter").
    if (gerber >= 0 && k > gerber && cb.level <= 5) return
    const prev = k >= 1 ? u.bids[k - 1] : null
    const hopphöjning2över1 = k === 3 && same(open, 1, 'C') && same(u.bids[1].cb, 2, 'D') && same(u.bids[2].cb, 2, 'NT') && !u.responderPassed
    const egnaKlöver = u.bids.slice(0, k).filter((x) => x.seat === b.seat && x.cb.strain === 'C').length + (klöverkrav(u) ? 1 : 0)
    if (same(cb, 4, 'C') && !trump && prev && prev.seat !== b.seat && prev.cb.strain === 'NT' && prev.cb.level <= 3 && isNaturalNT(u, k - 1) && !hopphöjning2över1 && egnaKlöver < 2) {
      gerber = k
      return
    }
    if (artificial()) return
    const above3NT = bidRank(cb) > bidRank({ level: 3, strain: 'NT' })
    // Kontrollbud med satt trumf.
    // Efter reverse + stark höjning (§5b beslut 3) är även ett 4-lägesbud i EGEN
    // visad färg ett kontrollbud (1♦–1♠–2♥–3♥–4♦ = ruterkontroll, inte ruter).
    const cueInOwnSuit = k >= 4 && (reverseMajorRaise(u) || twoOverOneMajorRaise(u) || minorTrumpSetAt4(u))
    if (trump && cb.strain !== trump && ((agreed && cues.has(k - 1)) || !mine.has(cb.strain) || cueInOwnSuit) && k >= 2) {
      const belowGame = bidRank(cb) < bidRank(gameIn(trump))
      if (belowGame && ((isMajor(trump) && (cb.level === 4 || (cb.level === 3 && gf))) || (isMinor(trump) && above3NT))) {
        cues.add(k)
        return
      }
    }
    // Svararens kontrollbud som SÄTTER trumfen i utgångskrav.
    if (!trump && gf && k >= 2 && b.seat === u.responder) {
      const balanced = same(open, 2, 'C') && same(u.bids[1].cb, 2, 'NT')
      const t = impliedCueTrump(cb, lastSuit.get(u.opener) ?? null, theirs, mine, balanced)
      if (t) {
        cues.add(k)
        trump = t
        agreed = t // trumfen är satt på riktigt: partnerns cue i svararens färg är ett cue, inte en höjning
        return
      }
    }
    mine.add(cb.strain)
    lastSuit.set(b.seat, cb.strain)
    // Öppnarens svar på fjärde färg i svararens högfärg lovar TRE kort (§6.6) —
    // ingen 8-kortsfit är känd, så ingen trumf sätts (felrapport #103; ett
    // senare 4♣ över 3NT är Gerber, inte ett kontrollbud med högfärgen som trumf).
    const fjärdeFärgsStöd = k === 4 && b.seat === u.opener && cb.level === 2 && cb.strain === u.bids[1].cb.strain && isMajor(cb.strain) && u.bids[3].cb.level === 2 && u.bids[3].cb.strain !== 'NT' && isFourthSuit(u, u.bids[3].cb)
    if (fjärdeFärgsStöd) return
    // En överenskommen HÖGFÄRG viker aldrig för en lågfärg (ägarbeslut 2026-12-26,
    // #196: 1♦–1♠–2♠–3♦ — rutern är bjuden av båda, men spadern är trumf).
    const högfärgStår = !!agreed && isMajor(agreed) && isMinor(cb.strain)
    if (theirs.has(cb.strain) && !högfärgStår) {
      agreed = cb.strain
      trump = cb.strain
    } else if (k === 1 && !trump) trump = conventionalTrump(u)
  })
  return { suits, cues, agreed, trump }
}

/** Är sang nr `k` i `u.bids` en NATURLIG sang (öppning, 2♣–2♦–2NT/3NT, sangåterbud) — inte Jacoby 2NT/Ogust/relä? */
function isNaturalNT(u: Undisturbed, k: number): boolean {
  const cb = u.bids[k].cb
  if (cb.strain !== 'NT') return false
  if (k === 0) return cb.level <= 2 // 3NT-öppningen är Gambling (konstlad, §3.1)
  const open = u.bids[0].cb
  if (k === 1) {
    if (open.level === 1 && isMajor(open.strain) && cb.level === 2) return u.responderPassed // Jacoby (opassad)
    if (open.level === 2 && open.strain !== 'NT' && cb.level === 2) return false // Ogust
    return true
  }
  if (same(open, 2, 'C') && k === 2) return true
  return true
}

// ---- Sangsystemet (§4.3) över 1NT / 2NT / 2♣–2♦–2NT ----------------------

/** 1NT–3♣ (6+ klöver, utgångskrav): ett senare 4♣ är klöver, aldrig Gerber. */
const klöverkrav = (u: Undisturbed): boolean => u.bids.length >= 2 && same(u.bids[0].cb, 1, 'NT') && same(u.bids[1].cb, 3, 'C')

function overNaturalNT(seat: Seat, cb: ParsedBid, u: Undisturbed, k: number): CallInterpretation | null {
  const rel = u.bids.slice(k)
  const base = rel[0].cb
  const L = base.level
  const m = rel.length
  const ntOpener = rel[0].seat
  const meOpener = seat === ntOpener
  const sym = SYMBOL[cb.strain]
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  const mot = L === 1 ? '15–17' : L === 2 && k === 0 ? '20–21' : L === 2 ? '22–24' : '25–27'

  if (m === 1 && !meOpener) {
    // Svararens första bud över sangen.
    if (cb.level === L + 1) {
      if (cb.strain === 'C') {
        if (L === 1) return R('Stayman', { sv: `2♣ — Stayman: frågar efter partnerns 4-korts högfärg (svar 2♦ = ingen, 2♥/2♠ = den högfärgen). Säger inget om klöver.`, en: `2♣ — Stayman: asks for partner's 4-card major (answers 2♦ = none, 2♥/2♠ = that major). Says nothing about clubs.` })
        return R(PUPPET.ask, { sv: `3♣ — Puppet Stayman: frågar efter partnerns 5-korts högfärg (svar 3♥/3♠), i andra hand en 4-korts (3♦ = minst en, 3NT = ingen). Lovar utgångsvärden och minst en 3-korts högfärg. Säger inget om klöver.`, en: `3♣ — Puppet Stayman: asks for partner's 5-card major (answers 3♥/3♠), secondly a 4-card one (3♦ = at least one, 3NT = none). Promises game values and at least one 3-card major. Says nothing about clubs.` })
      }
      if (cb.strain === 'D' || cb.strain === 'H') {
        const target = cb.strain === 'D' ? 'hjärter' : 'spader'
        const targetEn = cb.strain === 'D' ? 'hearts' : 'spades'
        return R(L === 1 ? 'Jacoby-transfer' : 'transfer (2NT)', { sv: `${B(cb)} — Jacoby-transfer: visar 5+ ${target}, partnern bjuder ${target} (säger inget om ${name}).`, en: `${BE(cb)} — Jacoby transfer: shows 5+ ${targetEn}, partner bids ${targetEn} (says nothing about ${nameEn}).` })
      }
      if (cb.strain === 'S') {
        return L === 1
          ? R('Minor Suit Stayman', { sv: `2♠ — Minor Suit Stayman: 5-4+ i lågfärgerna utan högfärg, utgångs-/slamintresse (säger inget om spader).`, en: `2♠ — Minor Suit Stayman: 5-4+ in the minors without a major, game/slam interest (says nothing about spades).` })
          : R('minorfråga (2NT)', { sv: `3♠ — minorfråga: 5-4+ i lågfärgerna, slamintresse. Säger inget om spader.`, en: `3♠ — minor ask: 5-4+ in the minors, slam interest. Says nothing about spades.` })
      }
      if (cb.strain === 'NT' && L === 1) return R('inbjudan', { sv: `2 sang — inbjudan till 3 sang: 8–9 hp balanserad, ingen 4-korts högfärg.`, en: `2NT — invitation to 3NT: 8–9 HCP balanced, no 4-card major.` })
      if (cb.strain === 'NT' && L === 2) return R('3NT till spel', { sv: `3 sang — till spel mittemot ${mot} balanserad.`, en: `3NT — to play opposite ${mot} balanced.` })
    }
    if (cb.level === 3 && isMinor(cb.strain) && L === 1) {
      return R(LÅGFÄRGSKRAV, { sv: `3${sym} — naturligt: 6+ ${name}, utgångskrav med slamintresse. Partnern visar högfärgsstopp: 3 sang = båda, 3♥/3♠ = bara den, 4${sym} = ingen.`, en: `3${sym} — natural: 6+ ${nameEn}, game forcing with slam interest. Partner shows major stoppers: 3NT = both, 3♥/3♠ = only that one, 4${sym} = none.` })
    }
    if (cb.level === L + 2 && cb.strain !== 'NT' && L === 1) {
      return N({ sv: `3${sym} — naturligt: 6+ ${name} med utgångsstyrka och slamintresse. Utgångskrav.`, en: `3${sym} — natural: 6+ ${nameEn} with game strength and slam interest. Game forcing.` }, 'utgangskrav')
    }
    if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — till spel: balanserad utgångshand mittemot ${mot}, ingen 4-korts högfärg att leta.`, en: `3NT — to play: balanced game hand opposite ${mot}, no 4-card major to look for.` })
    if (cb.level === 4 && (cb.strain === 'D' || cb.strain === 'H')) {
      const target = cb.strain === 'D' ? 'hjärter' : 'spader'
      const targetEn = cb.strain === 'D' ? 'hearts' : 'spades'
      return R(L === 1 ? 'Texas' : 'Texas (2NT)', { sv: `${B(cb)} — Texas-transfer: 6+ ${target} med utgångsstyrka; partnern bjuder 4 ${target}${L === 2 ? ' (med slamvärden följer 4 sang som essfråga)' : ' — utan slamintresse'}. Säger inget om ${name}.`, en: `${BE(cb)} — Texas transfer: 6+ ${targetEn} with game strength; partner bids 4 ${targetEn}${L === 2 ? ' (with slam values 4NT follows as an ace ask)' : ' — without slam interest'}. Says nothing about ${nameEn}.` })
    }
    if (same(cb, 4, 'S') || same(cb, 4, 'H')) return N({ sv: `${B(cb)} — till spel: lång ${name}, utgång utan slamintresse.`, en: `${BE(cb)} — to play: long ${nameEn}, game without slam interest.` }, 'avslut')
    if (cb.level === 5 && isMinor(cb.strain)) return N({ sv: `${B(cb)} — till spel i ${name}.`, en: `${BE(cb)} — to play in ${nameEn}.` }, 'avslut')
    return null
  }

  if (m === 2 && meOpener) {
    // Sangöppnarens svar på svararens konvention.
    const r = rel[1].cb
    if (same(r, L + 1, 'C')) {
      if (L === 1) {
        if (cb.level === 2 && cb.strain === 'D') return R('Stayman-svar', { sv: `2♦ — svar på Stayman: ingen 4-korts högfärg. Säger inget om ruter.`, en: `2♦ — answer to Stayman: no 4-card major. Says nothing about diamonds.` })
        if (cb.level === 2 && cb.strain === 'H') return R('Stayman-svar', { sv: `2♥ — svar på Stayman: 4 hjärter (kan ha 4 spader också).`, en: `2♥ — answer to Stayman: 4 hearts (may also have 4 spades).` })
        if (cb.level === 2 && cb.strain === 'S') return R('Stayman-svar', { sv: `2♠ — svar på Stayman: 4 spader, förnekar 4 hjärter.`, en: `2♠ — answer to Stayman: 4 spades, denies 4 hearts.` })
      } else {
        const a = puppetAnswerMeaning(cb)
        if (a) return a
      }
    }
    if (same(r, L + 1, 'D') || same(r, L + 1, 'H')) {
      const target = r.strain === 'D' ? 'H' : 'S'
      if (cb.strain === target && cb.level === L + 1) return R('fullföljd transfer', { sv: `${B(cb)} — fullföljer partnerns Jacoby-transfer (partnern visade 5+ ${name}). Säger inget om egen längd i ${name}.`, en: `${BE(cb)} — completes partner's Jacoby transfer (partner showed 5+ ${nameEn}). Says nothing about own length in ${nameEn}.` })
      if (cb.strain === target && cb.level === L + 2) return R('superaccept', { sv: `${B(cb)} — superaccept av transfern: 4-korts ${name} och maximum, inbjuder utgång.`, en: `${BE(cb)} — super-accept of the transfer: 4-card ${nameEn} support and a maximum, invites game.` })
    }
    if (same(r, 2, 'S') && L === 1) {
      const svar: Record<string, string> = {
        '2NT': 'ingen 4-korts lågfärg, båda högfärgerna stoppade',
        '3C': '4+ klöver',
        '3D': '4+ ruter, förnekar 4 klöver',
        '3H': 'stopp i hjärter (letar 3 sang)',
        '3S': 'stopp i spader (letar 3 sang)',
        '3NT': 'ingen 4-korts lågfärg, maximum, båda högfärgerna stoppade',
        '4C': '4+ klöver, maximum',
        '4D': '4+ ruter, maximum',
      }
      const svarEn: Record<string, string> = {
        '2NT': 'no 4-card minor, both majors stopped',
        '3C': '4+ clubs',
        '3D': '4+ diamonds, denies 4 clubs',
        '3H': 'stopper in hearts (looking for 3NT)',
        '3S': 'stopper in spades (looking for 3NT)',
        '3NT': 'no 4-card minor, maximum, both majors stopped',
        '4C': '4+ clubs, maximum',
        '4D': '4+ diamonds, maximum',
      }
      const key = `${cb.level}${cb.strain}`
      if (svar[key]) return R('MSS-svar', { sv: `${B(cb)} — svar på Minor Suit Stayman: ${svar[key]}.`, en: `${BE(cb)} — answer to Minor Suit Stayman: ${svarEn[key]}.` })
    }
    if (same(r, 3, 'S') && L === 2) {
      return R('minorsvar', { sv: `${B(cb)} — svar på minorfrågan: ${cb.strain === 'NT' ? 'ingen 4-korts lågfärg' : `4+ ${name}`}.`, en: `${BE(cb)} — answer to the minor ask: ${cb.strain === 'NT' ? 'no 4-card minor' : `4+ ${nameEn}`}.` })
    }
    if (r.level === 4 && (r.strain === 'D' || r.strain === 'H') && cb.level === 4 && cb.strain === (r.strain === 'D' ? 'H' : 'S')) {
      return R('fullföljd Texas', { sv: `${B(cb)} — fullföljer Texas-transfern; partnern visade 6+ ${name}, till spel.`, en: `${BE(cb)} — completes the Texas transfer; partner showed 6+ ${nameEn}, to play.` })
    }
    if (same(r, L + 1, 'NT') && L === 1) {
      if (same(cb, 3, 'NT')) return R('accepterar inbjudan', { sv: `3 sang — accepterar inbjudan (16–17 hp).`, en: `3NT — accepts the invitation (16–17 HCP).` })
    }
    if (r.level === 3 && isMinor(r.strain) && L === 1) {
      if (same(cb, 3, 'NT')) return R(LÅGFÄRGSKRAV_SVAR, { sv: `3 sang — stopp i båda högfärgerna.`, en: `3NT — stoppers in both majors.` }, 'ej-krav')
      if (cb.level === 3 && isMajor(cb.strain)) return R(LÅGFÄRGSKRAV_SVAR, { sv: `${B(cb)} — stopp i ${name} men inte i ${NAME[otherMajor(cb.strain)]}. Krav. Säger inget om längd.`, en: `${BE(cb)} — stopper in ${nameEn} but not in ${NAME_EN[otherMajor(cb.strain)]}. Forcing. Says nothing about length.` })
      if (same(cb, 4, r.strain)) return R(LÅGFÄRGSKRAV_SVAR, { sv: `${B(cb)} — inget högfärgsstopp; ${name} blir trumf. Krav till 5${sym}.`, en: `${BE(cb)} — no major stopper; ${nameEn} become trumps. Forcing to 5${sym}.` })
    }
    if (r.level === 3 && r.strain !== 'NT' && L === 1) {
      if (same(cb, 3, 'NT')) return N({ sv: `3 sang — inget stöd för partnerns ${NAME[r.strain]}; till spel i sang.`, en: `3NT — no support for partner's ${NAME_EN[r.strain]}; to play in notrump.` }, 'avslut')
      if (cb.strain === r.strain) return N({ sv: `${B(cb)} — höjer partnerns 6-korts ${name}${isGameLevel(cb) ? ', till spel' : ' — stöd, slamintresse'}.`, en: `${BE(cb)} — raises partner's 6-card ${nameEn}${isGameLevel(cb) ? ', to play' : ' — support, slam interest'}.` }, below(cb, 'utgangskrav'))
    }
    return null
  }

  if (m === 3 && !meOpener) {
    // Svararens andra bud.
    const mine = rel[1].cb
    const ans = rel[2].cb
    if (same(mine, L + 1, 'C')) {
      // Efter Stayman (1NT) / Puppet Stayman (2NT).
      if (L === 2) {
        const c = puppetContinuationMeaning(cb, ans, mot)
        if (c) return c
      }
      if (ans.strain === 'D') {
        if (cb.level === L + 1 && isMajor(cb.strain) && L === 1) return R('inbjudan', { sv: `${B(cb)} — 5-korts ${name} (5-4 i högfärgerna), inbjudan (8–9 hp).`, en: `${BE(cb)} — 5-card ${nameEn} suit (5-4 in the majors), invitational (8–9 HCP).` })
        if (cb.level === L + 2 && isMajor(cb.strain) && L === 1) return R('Smolen', { sv: `${B(cb)} — Smolen: 4 ${name} och 5 ${NAME[otherMajor(cb.strain)]}, utgångskrav. Partnern bjuder 4 ${NAME[otherMajor(cb.strain)]} med 3-korts stöd, annars 3 sang.`, en: `${BE(cb)} — Smolen: 4 ${nameEn} and 5 ${NAME_EN[otherMajor(cb.strain)]}, game forcing. Partner bids 4${SYMBOL[otherMajor(cb.strain)]} with 3-card support, otherwise 3NT.` })
      }
      if (isMajor(ans.strain) && cb.strain === ans.strain) {
        if (isGameLevel(cb)) return R('till spel', { sv: `${B(cb)} — utgång i den hittade ${name}fiten.`, en: `${BE(cb)} — game in the ${NAME1_EN[cb.strain]} fit that was found.` })
        return R('inbjudan', { sv: `${B(cb)} — höjer partnerns ${name} till 3: inbjudan (4 stöd, 8–9 hp).`, en: `${BE(cb)} — raises partner's ${nameEn} to three: invitational (4-card support, 8–9 HCP).` })
      }
      // 3 sang är alltid till spel — även över 2 sang, där L + 1 = 3 (annars lästes den som inbjudan).
      if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — till spel: ingen högfärgsfit hittad.`, en: `3NT — to play: no major fit found.` })
      if (same(cb, L + 1, 'NT')) return R('inbjudan', { sv: `${B(cb)} — inbjudan utan högfärgsfit (8–9 hp).`, en: `${BE(cb)} — invitational without a major fit (8–9 HCP).` })
      if (isMajor(cb.strain) && isGameLevel(cb)) return R('till spel', { sv: `${B(cb)} — utgång i ${name}.`, en: `${BE(cb)} — game in ${nameEn}.` })
    }
    if (same(mine, L + 1, 'D') || same(mine, L + 1, 'H')) {
      // Efter transfer + fullföljd (eller superaccept).
      const target = mine.strain === 'D' ? 'H' : 'S'
      if (cb.strain === target) {
        if (isGameLevel(cb)) return R('till spel', { sv: `${B(cb)} — 6+ ${name}, utgång till spel.`, en: `${BE(cb)} — 6+ ${nameEn}, game to play.` })
        return R('inbjudan', { sv: `${B(cb)} — 6+ ${name}, inbjudan till utgång.`, en: `${BE(cb)} — 6+ ${nameEn}, invitation to game.` })
      }
      // Över 2 sang (Puppet-strukturen, 2026-09-15): 5♥4♠ visar spadern med 3♠
      // under 3 sang; 5-5 visar hjärtern med 4♥ (öppnaren väljer högfärg).
      if (L === 2 && target === 'H' && same(cb, 3, 'S')) return R(PUPPET.transferFourSpades, { sv: `3♠ — 5 hjärter och 4 spader, utgångskrav: partnern bjuder 4♠ med 4 spader, 4♥ med 3 hjärter, annars 3 sang.`, en: `3♠ — 5 hearts and 4 spades, game forcing: partner bids 4♠ with 4 spades, 4♥ with 3 hearts, otherwise 3NT.` })
      if (L === 2 && target === 'S' && same(cb, 4, 'H')) return R(PUPPET.transferFiveHearts, { sv: `4♥ — 5 spader och 5 hjärter: partnern väljer 4♥ eller 4♠.`, en: `4♥ — 5 spades and 5 hearts: partner chooses 4♥ or 4♠.` })
      // 3 sang före inbjudan: över 2 sang är L + 1 = 3, och 3 sang är till spel.
      if (same(cb, 3, 'NT')) return R('till spel', { sv: `3 sang — 5 ${NAME[target]}, balanserad utgångshand; partnern väljer 3 sang eller 4 ${NAME[target]}.`, en: `3NT — 5 ${NAME_EN[target]}, balanced game hand; partner chooses 3NT or 4${SYMBOL[target]}.` })
      if (same(cb, L + 1, 'NT')) return R('inbjudan', { sv: `${B(cb)} — 5 ${NAME[target]}, balanserad, inbjudan (8–9 hp). Partnern väljer sang eller ${NAME[target]}.`, en: `${BE(cb)} — 5 ${NAME_EN[target]}, balanced, invitational (8–9 HCP). Partner chooses notrump or ${NAME_EN[target]}.` })
      if (same(cb, 2, 'S') && target === 'H' && L === 1) return R('inbjudan', { sv: `2♠ — 5 hjärter och 5 spader, inbjudan (8–9 hp).`, en: `2♠ — 5 hearts and 5 spades, invitational (8–9 HCP).` })
      if (same(cb, 3, 'H') && target === 'S' && L === 1) return R('ny färg (GF)', { sv: `3♥ — 5 spader och 5 hjärter, utgångskrav: partnern väljer högfärg.`, en: `3♥ — 5 spades and 5 hearts, game forcing: partner chooses the major.` })
      if (cb.level === L + 2 && cb.strain !== 'NT' && cb.strain !== target) return R('ny färg (GF)', { sv: `${B(cb)} — 5+ ${NAME[target]} och 4+ ${name}, utgångskrav.`, en: `${BE(cb)} — 5+ ${NAME_EN[target]} and 4+ ${nameEn}, game forcing.` })
    }
    if (same(mine, 2, 'S') && L === 1) {
      if (same(cb, 3, 'NT')) return R('till spel', { sv: `3 sang — till spel efter Minor Suit Stayman.`, en: `3NT — to play after Minor Suit Stayman.` })
      // Efter Minor Suit Stayman + öppnarens 3m: 4m sätter trumfen (krav) — steg 5 budväg 2a (2026-10-09).
      if (cb.level === 4 && isMinor(cb.strain) && rel.length === 4 && same(rel[1].cb, 2, 'S') && rel[2].cb.strain === cb.strain) {
        return R('sätter trumfen (krav)', { sv: `${B(cb)} — sätter ${name} som trumf efter Minor Suit Stayman: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${SYMBOL[cb.strain]}.`, en: `${BE(cb)} — sets ${nameEn} as trumps after Minor Suit Stayman: game forcing, slam interest. Partner shows the cheapest control, then an ace ask or 5${SYMBOL[cb.strain]}.` }, 'utgangskrav')
      }
      if (isMinor(cb.strain)) return N({ sv: `${B(cb)} — ${isGameLevel(cb) ? 'utgång i' : 'naturligt, sätter'} ${name} som trumf${isGameLevel(cb) ? '' : ' — utgångskrav'}.`, en: `${BE(cb)} — ${isGameLevel(cb) ? 'game in' : 'natural, sets'} ${nameEn}${isGameLevel(cb) ? '' : ' as trumps — game forcing'}.` }, below(cb, 'utgangskrav'))
    }
    if (same(mine, 3, 'S') && L === 2) {
      if (same(cb, 3, 'NT')) return R('till spel', { sv: `3 sang — till spel efter minorfrågan.`, en: `3NT — to play after the minor ask.` })
      if (isMinor(cb.strain)) return N({ sv: `${B(cb)} — sätter ${name} som trumf, slamintresse.`, en: `${BE(cb)} — sets ${nameEn} as trumps, slam interest.` }, below(cb, 'slamintresse'))
    }
    if (mine.level === 3 && isMinor(mine.strain) && L === 1 && same(cb, 4, mine.strain)) {
      return R('sätter trumfen (krav)', { sv: `${B(cb)} — sätter ${name} som trumf: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${sym}.`, en: `${BE(cb)} — sets ${nameEn} as trumps: game forcing, slam interest. Partner shows the cheapest control, then an ace ask or 5${sym}.` }, 'utgangskrav')
    }
    if (mine.level === 3 && mine.strain !== 'NT' && L === 1 && (cb.strain === mine.strain || cb.strain === 'NT') && isGameLevel(cb)) {
      return R('till spel', { sv: `${B(cb)} — utgång till spel.`, en: `${BE(cb)} — game, to play.` })
    }
    return null
  }

  if (m === 4 && meOpener) {
    const inv = rel[3].cb
    if (L === 2) {
      // Puppet-strukturen över 2 sang: öppnarens val efter svararens placering.
      const c = puppetChoiceMeaning(cb, rel[1].cb, rel[2].cb, inv)
      if (c) return c
      // Svararens kvantitativa 4NT efter transfern: 6 i högfärgen / 6 sang = accept, pass = avböjer.
      if (same(inv, 4, 'NT') && cb.level === 6) return R('accepterar slaminbjudan', { sv: `${B(cb)} — accepterar den kvantitativa slaminbjudan (maximum${cb.strain !== 'NT' ? ', med 3-korts stöd' : ''}).`, en: `${BE(cb)} — accepts the quantitative slam invitation (maximum${cb.strain !== 'NT' ? ', with 3-card support' : ''}).` })
    }
    // Ny färg på 3-läget efter överföringen = utgångskrav, ingen inbjudan (#138/#139).
    const mål = L === 1 && same(rel[1].cb, 2, 'D') ? 'H' : L === 1 && same(rel[1].cb, 2, 'H') ? 'S' : null
    if (mål && inv.level === 3 && inv.strain !== 'NT' && inv.strain !== mål) {
      if (same(cb, 3, mål)) return R('stöd efter transfer (krav)', { sv: `${B(cb)} — tre kort i partnerns ${name}: trumfen är satt, utgångskravet står.`, en: `${BE(cb)} — three cards in partner's ${nameEn}: trumps are set, the game force stands.` })
      if (same(cb, 3, 'NT')) return R('till spel', { sv: `3 sang — högst två kort i partnerns ${NAME[mål]}, till spel.`, en: `3NT — at most two cards in partner's ${NAME_EN[mål]}, to play.` })
      if (cb.level === 4 && isMajor(cb.strain)) return R('väljer högfärgsutgång', { sv: `${B(cb)} — väljer utgång i ${name}.`, en: `${BE(cb)} — chooses game in ${nameEn}.` })
    }
    if (isGameLevel(cb)) return R('accepterar inbjudan', { sv: `${B(cb)} — accepterar partnerns inbjudan (mer än minimum).`, en: `${BE(cb)} — accepts partner's invitation (more than a minimum).` })
    if (cb.strain === inv.strain || (isMajor(cb.strain) && cb.level === 3)) return R('avböjer inbjudan: rättelse', { sv: `${B(cb)} — minimum: avböjer inbjudan och rättar till ${name} som slutkontrakt (3-korts stöd). Partnern passar.`, en: `${BE(cb)} — minimum: declines the invitation and corrects to ${nameEn} as the final contract (3-card support). Partner passes.` })
    return null
  }

  if (m >= 5) {
    if (isGameLevel(cb)) return R('till spel', { sv: `${B(cb)} — placerar utgången.`, en: `${BE(cb)} — places the game.` })
  }
  return null
}

// ---- Puppet Stayman över 2 sang (ägardirektiv 2026-09-15) -------------------
// Delas av sangsystemet (2NT-öppning / 2♣–2♦–2NT) och systems on efter vårt
// 2NT-inkliv. Texterna beskriver budets LÖFTE, aldrig handen.

/** Öppnarens svar på 3♣ (Puppet Stayman). */
function puppetAnswerMeaning(cb: ParsedBid): CallInterpretation | null {
  if (same(cb, 3, 'D')) return R(PUPPET.answer, { sv: `3♦ — svar på Puppet Stayman: minst en 4-korts högfärg, ingen 5-korts. Partnern bjuder den högfärg hen INTE har (3♥ = 4 spader, 3♠ = 4 hjärter, 4♦ = båda). Säger inget om ruter.`, en: `3♦ — answer to Puppet Stayman: at least one 4-card major, no 5-card major. Partner bids the major NOT held (3♥ = 4 spades, 3♠ = 4 hearts, 4♦ = both). Says nothing about diamonds.` })
  if (same(cb, 3, 'H')) return R(PUPPET.answer, { sv: `3♥ — svar på Puppet Stayman: 5 hjärter.`, en: `3♥ — answer to Puppet Stayman: 5 hearts.` })
  if (same(cb, 3, 'S')) return R(PUPPET.answer, { sv: `3♠ — svar på Puppet Stayman: 5 spader.`, en: `3♠ — answer to Puppet Stayman: 5 spades.` })
  if (same(cb, 3, 'NT')) return R(PUPPET.answerNone, { sv: `3 sang — svar på Puppet Stayman: varken 4- eller 5-korts högfärg. Till spel (partnern kan gå vidare med slamvärden).`, en: `3NT — answer to Puppet Stayman: neither a 4- nor a 5-card major. To play (partner can go on with slam values).` })
  return null
}

/** Svararens fortsättning efter öppnarens Puppet-svar (`ans`). */
function puppetContinuationMeaning(cb: ParsedBid, ans: ParsedBid, mot: string): CallInterpretation | null {
  if (same(ans, 3, 'D')) {
    if (same(cb, 3, 'H')) return R(PUPPET.fourSpades, { sv: `3♥ — Puppet: 4 spader, inte 4 hjärter (bjuder högfärgen jag inte har, så partnern blir spelförare). Partnern bjuder 4♠ med 4 spader, annars 3 sang.`, en: `3♥ — Puppet: 4 spades, not 4 hearts (bids the major I don't have, so partner becomes declarer). Partner bids 4♠ with 4 spades, otherwise 3NT.` })
    if (same(cb, 3, 'S')) return R(PUPPET.fourHearts, { sv: `3♠ — Puppet: 4 hjärter, inte 4 spader (bjuder högfärgen jag inte har). Partnern bjuder 4♥ med 4 hjärter, annars 3 sang.`, en: `3♠ — Puppet: 4 hearts, not 4 spades (bids the major I don't have). Partner bids 4♥ with 4 hearts, otherwise 3NT.` })
    if (same(cb, 4, 'D')) return R(PUPPET.both, { sv: `4♦ — Puppet: båda högfärgerna, ingen slamambition. Partnern bjuder sin 4-korts högfärg (fiten är garanterad).`, en: `4♦ — Puppet: both majors, no slam ambitions. Partner bids the 4-card major (the fit is guaranteed).` })
    if (same(cb, 4, 'C')) return R(PUPPET.bothSlam, { sv: `4♣ — Puppet: båda högfärgerna med slamintresse. Partnern bjuder sin 4-korts högfärg på 4-läget; sedan essfråga eller inbjudan. Säger inget om klöver.`, en: `4♣ — Puppet: both majors with slam interest. Partner bids the 4-card major at the four level; then an ace ask or an invitation. Says nothing about clubs.` })
    if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — ingen 4-korts högfärg (letade en 5-3-fit): till spel mittemot ${mot}.`, en: `3NT — no 4-card major (was looking for a 5-3 fit): to play opposite ${mot}.` })
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan utan högfärgsfit: bjud 6 sang med maximum, passa med minimum.`, en: `4NT — quantitative slam invitation without a major fit: bid 6NT with a maximum, pass with a minimum.` })
    if (same(cb, 6, 'NT')) return R('6NT till spel', { sv: `6 sang — lillslam i sang, ingen högfärgsfit.`, en: `6NT — small slam in notrump, no major fit.` })
    return null
  }
  if (same(ans, 3, 'H') || same(ans, 3, 'S')) {
    if (cb.strain === ans.strain && cb.level === 4) return R('till spel', { sv: `${B(cb)} — utgång i partnerns 5-korts ${NAME[ans.strain]} (3+ stöd).`, en: `${BE(cb)} — game in partner's 5-card ${NAME_EN[ans.strain]} (3+ support).` })
    if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — ingen fit i partnerns 5-korts ${NAME[ans.strain]}: till spel.`, en: `3NT — no fit in partner's 5-card ${NAME_EN[ans.strain]}: to play.` })
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan utan fit i partnerns ${NAME[ans.strain]}: bjud 6 sang med maximum.`, en: `4NT — quantitative slam invitation without a fit in partner's ${NAME_EN[ans.strain]}: bid 6NT with a maximum.` })
    if (same(cb, 6, 'NT')) return R('6NT till spel', { sv: `6 sang — lillslam i sang.`, en: `6NT — small slam in notrump.` })
    return null
  }
  if (same(ans, 3, 'NT')) {
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan över partnerns 3 sang: bjud 6 sang med maximum.`, en: `4NT — quantitative slam invitation over partner's 3NT: bid 6NT with a maximum.` })
    if (same(cb, 6, 'NT')) return R('6NT till spel', { sv: `6 sang — lillslam i sang.`, en: `6NT — small slam in notrump.` })
  }
  return null
}

/** Öppnarens val efter svararens placering i Puppet-strukturen (`resp` = svararens första bud, `ans` = mitt svar, `place` = svararens placering). */
function puppetChoiceMeaning(cb: ParsedBid, resp: ParsedBid, ans: ParsedBid, place: ParsedBid): CallInterpretation | null {
  if (same(resp, 3, 'C') && same(ans, 3, 'D')) {
    if (same(place, 3, 'H')) {
      if (same(cb, 4, 'S')) return R(PUPPET.choose, { sv: `4♠ — partnern visade 4 spader och jag har 4: utgång i 4-4-fiten.`, en: `4♠ — partner showed 4 spades and I have 4: game in the 4-4 fit.` })
      if (same(cb, 3, 'NT')) return R(PUPPET.choose, { sv: `3 sang — partnern visade 4 spader, jag har inte 4: till spel i sang.`, en: `3NT — partner showed 4 spades, I don't have 4: to play in notrump.` })
    }
    if (same(place, 3, 'S')) {
      if (same(cb, 4, 'H')) return R(PUPPET.choose, { sv: `4♥ — partnern visade 4 hjärter och jag har 4: utgång i 4-4-fiten.`, en: `4♥ — partner showed 4 hearts and I have 4: game in the 4-4 fit.` })
      if (same(cb, 3, 'NT')) return R(PUPPET.choose, { sv: `3 sang — partnern visade 4 hjärter, jag har inte 4: till spel i sang.`, en: `3NT — partner showed 4 hearts, I don't have 4: to play in notrump.` })
    }
    if ((same(place, 4, 'D') || same(place, 4, 'C')) && cb.level === 4 && isMajor(cb.strain)) {
      return R(PUPPET.choose, { sv: `${B(cb)} — partnern visade båda högfärgerna${same(place, 4, 'C') ? ' med slamintresse' : ''}: min 4-korts ${NAME[cb.strain]} blir trumf${same(place, 4, 'C') ? ' (partnern går vidare)' : ', till spel'}.`, en: `${BE(cb)} — partner showed both majors${same(place, 4, 'C') ? ' with slam interest' : ''}: my 4-card ${NAME_EN[cb.strain]} become trumps${same(place, 4, 'C') ? ' (partner goes on)' : ', to play'}.` })
    }
    return null
  }
  if (same(resp, 3, 'D') && same(ans, 3, 'H') && same(place, 3, 'S')) {
    if (same(cb, 4, 'S')) return R('väljer högfärgsutgång', { sv: `4♠ — partnern visade 5 hjärter och 4 spader; 4-korts spader → 4-4-fiten.`, en: `4♠ — partner showed 5 hearts and 4 spades; 4-card spades → the 4-4 fit.` })
    if (same(cb, 4, 'H')) return R('väljer högfärgsutgång', { sv: `4♥ — partnern visade 5 hjärter och 4 spader; 3-korts hjärter → 5-3-fiten.`, en: `4♥ — partner showed 5 hearts and 4 spades; 3-card hearts → the 5-3 fit.` })
    if (same(cb, 3, 'NT')) return R('till spel', { sv: `3 sang — partnern visade 5 hjärter och 4 spader; varken 3 hjärter eller 4 spader.`, en: `3NT — partner showed 5 hearts and 4 spades; neither 3 hearts nor 4 spades.` })
    return null
  }
  if (same(resp, 3, 'H') && same(ans, 3, 'S') && same(place, 4, 'H')) {
    if (same(cb, 4, 'S')) return R('väljer högfärgsutgång', { sv: `4♠ — partnern visade 5 spader och 5 hjärter; fler spader än hjärter.`, en: `4♠ — partner showed 5 spades and 5 hearts; more spades than hearts.` })
    return null
  }
  return null
}
// ---- Stark 2♣ (§4.4) --------------------------------------------------------

function afterStrongTwoClubs(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]

  if (n === 1 && !isOpener) {
    if (same(cb, 2, 'D')) return R('2♦ väntebud', { sv: `2♦ — väntebud på stark 2♣: 0–7 hp, konstgjort. Säger inget om ruter.`, en: `2♦ — waiting bid over strong 2♣: 0–7 HCP, artificial. Says nothing about diamonds.` })
    if ((cb.level === 2 && isMajor(cb.strain)) || (cb.level === 3 && isMinor(cb.strain))) return R('2♣-positivt', { sv: `${B(cb)} — positivt svar på 2♣: 8+ hp med 5+ ${name}. Utgångskrav.`, en: `${BE(cb)} — positive response to 2♣: 8+ HCP with 5+ ${nameEn}. Game forcing.` })
    if (same(cb, 2, 'NT')) return R('2♣-positivt', { sv: `2 sang — positivt svar på 2♣: 8+ hp, balanserad. Utgångskrav.`, en: `2NT — positive response to 2♣: 8+ HCP, balanced. Game forcing.` })
    return null
  }
  const waiting = same(b[1].cb, 2, 'D')
  if (n === 2 && isOpener) {
    if (waiting) {
      if (same(cb, 2, 'NT')) return R('rebid: 2NT (22–24)', { sv: `Återbud 2 sang efter 2♣–2♦: 22–24 hp balanserad. Ej krav — partnern passar med 0–2 hp, annars sangsystemet (Stayman/transfer).`, en: `2NT rebid after 2♣–2♦: 22–24 HCP balanced. Non-forcing — partner passes with 0–2 HCP, otherwise the notrump system (Stayman/transfer).` })
      if (same(cb, 3, 'NT')) return R('rebid: 3NT (25–27)', { sv: `Återbud 3 sang efter 2♣–2♦: 25–27 hp balanserad. Ej krav — partnern passar under slamzonen, 6 sang med 8+.`, en: `3NT rebid after 2♣–2♦: 25–27 HCP balanced. Non-forcing — partner passes below the slam zone, bids 6NT with 8+.` })
      if (same(cb, 4, 'NT')) return R('rebid: 4NT (28–30)', { sv: `Återbud 4 sang efter 2♣–2♦: 28–30 hp balanserad. Ej krav — partnern passar med 0–4, 6 sang med 5+.`, en: `4NT rebid after 2♣–2♦: 28–30 HCP balanced. Non-forcing — partner passes with 0–4, bids 6NT with 5+.` })
      if (cb.strain !== 'NT') return R('rebid: krav-färg', { sv: `${B(cb)} — naturlig färg (5+) efter 2♣: krav 1 rond. Partnern letar utgång.`, en: `${BE(cb)} — natural suit (5+) after 2♣: forcing one round. Partner looks for game.` })
      return null
    }
    // Positivt svar → utgångskrav.
    const resp = b[1].cb
    if (resp.strain !== 'NT' && cb.strain === resp.strain) return R('rebid: stöd (GF)', { sv: `${B(cb)} — stöd i partnerns ${name}${isGameLevel(cb) ? ', minimum (snabb utgång)' : ' — trumfen satt, slamutredning kan följa'}.`, en: `${BE(cb)} — support for partner's ${nameEn}${isGameLevel(cb) ? ', minimum (fast arrival)' : ' — trumps set, slam investigation may follow'}.` }, below(cb, 'utgangskrav'))
    if (same(cb, 3, 'NT')) return R('rebid: 3NT (GF)', { sv: `3 sang — balanserad efter positivt svar, ingen egen 5-färg. Utgångskravet står; partnern går vidare med slamintresse.`, en: `3NT — balanced after a positive response, no five-card suit of my own. The game force stands; partner goes on with slam interest.` }, below(cb, 'utgangskrav'))
    if (cb.strain === 'NT') return R('rebid: 2NT (GF)', { sv: `${B(cb)} — balanserad efter positivt svar. Utgångskravet står.`, en: `${BE(cb)} — balanced after a positive response. The game force stands.` }, below(cb, 'utgangskrav'))
    return R('rebid: ny färg (GF)', { sv: `${B(cb)} — naturlig färg (5+) efter positivt svar. Utgångskravet står.`, en: `${BE(cb)} — natural suit (5+) after a positive response. The game force stands.` }, below(cb, 'utgangskrav'))
  }
  const secondNeg = secondNegativeIndex(u)
  if (n === 3 && !isOpener && waiting) {
    const reb = b[2].cb
    if (reb.strain !== 'NT' && isSecondNegative(reb, cb)) return R('andra negativa', { sv: `2 sang — andra negativa: 0–3 hp, riktig bottenhand utan fit och utan 5-kortsfärg. Säger inget om sang. Öppnaren får stanna lågt.`, en: `2NT — second negative: 0–3 HCP, a real bust without a fit and without a 5-card suit. Says nothing about notrump. Opener may stop low.` })
    if (cb.strain === reb.strain) return R('höjning (GF)', { sv: `${B(cb)} — stöd i partnerns ${name}${isGameLevel(cb) ? ', minimum (snabb utgång)' : ', utgångskravet står'}.`, en: `${BE(cb)} — support for partner's ${nameEn}${isGameLevel(cb) ? ', minimum (fast arrival)' : ', the game force stands'}.` }, below(cb, 'utgangskrav'))
    if (cb.strain === 'NT') return isGameLevel(cb) ? R('3NT till spel', { sv: `3 sang — till spel, ingen fit.`, en: `3NT — to play, no fit.` }) : R('ny färg (GF)', { sv: `${B(cb)} — naturlig sang efter kravfärgen, utgångskravet står.`, en: `${BE(cb)} — natural notrump after the forcing suit, the game force stands.` }, 'utgangskrav')
    if (isMajor(reb.strain) && cb.level === 3 && isMinor(cb.strain)) return R('ny färg (GF)', { sv: `${B(cb)} — naturligt: 5+ ${name}, 0–7 hp (bjuder sin riktiga färg så 2♣-öppnaren får beskriva igen). Utgångskravet står.`, en: `${BE(cb)} — natural: 5+ ${nameEn}, 0–7 HCP (bids the real suit so the 2♣ opener can describe again). The game force stands.` }, below(cb, 'utgangskrav'))
    return R('ny färg (GF)', { sv: `${B(cb)} — ny färg (5+, eller 4-korts högfärg under 3 sang) efter kravfärgen. Utgångskravet står.`, en: `${BE(cb)} — new suit (5+, or a 4-card major below 3NT) after the forcing suit. The game force stands.` }, below(cb, 'utgangskrav'))
  }
  if (n >= 3) {
    if (secondNeg >= 0) {
      // Efter andra negativa (2NT): öppnaren får stanna lågt.
      const own = b[2].cb
      if (isOpener && cb.strain === own.strain && !isGameLevel(cb)) return R('rebid: egen färg', { sv: `${B(cb)} — rebjuder färgen lågt efter andra negativa: ej krav, partnern får passa.`, en: `${BE(cb)} — rebids the suit low after the second negative: non-forcing, partner may pass.` })
      if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — utgång på egen hand.`, en: `${BE(cb)} — game on my own.` })
      if (isOpener && n === 4 && cb.strain !== 'NT') return R('rebid: ny färg', { sv: `${B(cb)} — andra färgen (4+) efter andra negativa: naturligt, ej krav — partnern väljer.`, en: `${BE(cb)} — second suit (4+) after the second negative: natural, non-forcing — partner chooses.` })
      if (!isOpener && cb.strain === own.strain) return isGameLevel(cb) ? R('höjning', { sv: `${B(cb)} — höjer med 3 trumf och något av värde.`, en: `${BE(cb)} — raises with 3 trumps and something of value.` }) : R('preferens', { sv: `${B(cb)} — preferens till öppnarens första färg. Ej krav.`, en: `${BE(cb)} — preference to opener's first suit. Non-forcing.` })
      return N({ sv: `${B(cb)} — naturligt efter andra negativa.`, en: `${BE(cb)} — natural after the second negative.` }, 'ej-krav')
    }
    // Utgångskravet står tills utgång.
    if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — utgång${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
    // 2♣ är ingen klöverfärg och 2♦ ingen ruterfärg (§4.4) — bara äkta färger räknas.
    const äkta = b.filter((_, k) => !(k === 0) && !(k === 1 && waiting))
    const partnerSuits = new Set(äkta.filter((x) => x.seat === PARTNER[seat]).map((x) => x.cb.strain))
    const ownSuits = new Set(äkta.filter((x) => x.seat === seat).map((x) => x.cb.strain))
    if (cb.strain !== 'NT' && partnerSuits.has(cb.strain)) return R('höjning (GF)', { sv: `${B(cb)} — stöd i partnerns ${name}, utgångskravet står.`, en: `${BE(cb)} — support for partner's ${nameEn}, the game force stands.` }, 'utgangskrav')
    if (cb.strain !== 'NT' && ownSuits.has(cb.strain)) {
      // Svararens rebud efter öppnarens egen färg (§5b beslut 7): 6+ eller bra 5, förnekar 3-stöd.
      if (!isOpener && b[1].cb.strain !== 'NT' && b[2].cb.strain !== 'NT') return R('2♣: rebud egen färg (GF)', { sv: `${B(cb)} — rebjuder egen ${name}: 6+ kort, eller 5 i en obalanserad hand (bra färg eller sidokorthet); förnekar 3-korts stöd i partnerns färg. Utgångskravet står.`, en: `${BE(cb)} — rebids own ${nameEn}: 6+ cards, or 5 in an unbalanced hand (good suit or side shortness); denies 3-card support for partner's suit. The game force stands.` }, 'utgangskrav')
      return R('rebid: egen färg (GF)', { sv: `${B(cb)} — rebjuder egen ${name} (6+), utgångskravet står.`, en: `${BE(cb)} — rebids own ${nameEn} (6+), the game force stands.` }, 'utgangskrav')
    }
    if (cb.strain === 'NT') return R('rebid: 2NT (GF)', { sv: `${B(cb)} — naturlig sang, utgångskravet står.`, en: `${BE(cb)} — natural notrump, the game force stands.` }, 'utgangskrav')
    return R('ny färg (GF)', { sv: `${B(cb)} — ny färg, naturligt. Utgångskravet står.`, en: `${BE(cb)} — new suit, natural. The game force stands.` }, 'utgangskrav')
  }
  return null
}

// ---- Efter 1♥ / 1♠ (§4.1, §5.1) ---------------------------------------------

function afterOneMajor(seat: Seat, cb: ParsedBid, u: Undisturbed, prior: ResolvedCall[]): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const M = b[0].cb.strain
  const msym = SYMBOL[M]
  const mname = NAME[M]
  const mnameEn = NAME_EN[M]
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]

  if (n === 1 && !isOpener) {
    if (same(cb, 1, 'S') && M === 'H') return R('ny färg (1-läget)', { sv: `1♠ — 4+ spader, 6+ hp. Krav 1 rond.`, en: `1♠ — 4+ spades, 6+ HCP. Forcing one round.` })
    if (same(cb, 1, 'NT')) {
      // Passad hand (§5b beslut 5): samma bud, samma kravnivå — men limithöjningen
      // gick via Drury, så 1NT döljer ingen 3-korts limithöjning.
      if (u.responderPassed) return R('semi-forcing 1NT', { sv: `1 sang — semi-forcing, passad hand: 6–11 hp utan Drury-höjning (limithöjningen hade gått via 2♣/2♦). Naturligt, ej krav — öppnaren får passa med minimum balanserad hand.`, en: `1NT — semi-forcing, passed hand: 6–11 HCP without a Drury raise (the limit raise would have gone through 2♣/2♦). Natural, non-forcing — opener may pass with a minimum balanced hand.` })
      return R('semi-forcing 1NT', { sv: `1 sang — semi-forcing: 6–11 hp, ingen 2-över-1 (kan dölja en 3-korts limithöjning). Öppnaren får passa bara med minimum balanserad hand.`, en: `1NT — semi-forcing: 6–11 HCP, no 2/1 (may hide a 3-card limit raise). Opener may pass only with a minimum balanced hand.` })
    }
    // Svagt hoppskift 1♥–2♠ (ägarens struktur 2026-09-28; §4.1): spärr, till spel.
    if (same(cb, 2, 'S') && M === 'H' && !u.responderPassed) {
      return R('svagt hoppskift', { sv: `2♠ — svagt hoppskift: 6+ spader, 5–8 hp och högst två hjärter. Spärr, ej krav — öppnaren går vidare bara med 18+ startpoäng (två spader) eller 16+ med tre.`, en: `2♠ — weak jump shift: 6+ spades, 5–8 HCP and at most two hearts. Preemptive, non-forcing — opener goes on only with 18+ starting points (two spades) or 16+ with three.` })
    }
    if (cb.level === 2 && cb.strain !== 'NT' && cb.strain !== M && !rankAbove(cb.strain, M)) {
      if (u.responderPassed) {
        if (isMinor(cb.strain)) return R('Drury', { sv: `${B(cb)} — Drury (passad hand): limithöjning av ${mname} (~10–12 hp) med ${cb.strain === 'C' ? 'exakt 3' : '4+'} trumf. Säger inget om ${name}.`, en: `${BE(cb)} — Drury (passed hand): limit raise of ${mnameEn} (~10–12 HCP) with ${cb.strain === 'C' ? 'exactly 3' : '4+'} trumps. Says nothing about ${nameEn}.` })
        return N({ sv: `${B(cb)} — naturligt, 5+ ${name}, passad hand: ej krav.`, en: `${BE(cb)} — natural, 5+ ${nameEn}, passed hand: non-forcing.` }, 'ej-krav')
      }
      return R('2-över-1 GF', { sv: `${B(cb)} — 2-över-1: naturligt, 4+ (oftast 5+) ${name} och 12+ hp. Utgångskrav — ingen av er får passa under utgång.`, en: `${BE(cb)} — 2/1: natural, 4+ (usually 5+) ${nameEn} and 12+ HCP. Game forcing — neither of you may pass below game.` })
    }
    if (same(cb, 2, M)) return R('enkel höjning', { sv: `${B(cb)} — enkel höjning av ${mname}: 3 stöd, 6–9 hp. Ej krav.`, en: `${BE(cb)} — simple raise of ${mnameEn}: 3-card support, 6–9 HCP. Non-forcing.` })
    if (same(cb, 2, 'NT')) {
      return u.responderPassed
        ? R('inbjudan', { sv: `2 sang — 11–12 hp balanserad, passad hand: inbjudan.`, en: `2NT — 11–12 HCP balanced, passed hand: invitational.` })
        : R('Jacoby 2NT', { sv: `2 sang — Jacoby 2NT: 3+ ${mname} (oftast 4+), 12+ hp. Med fyra trumf och en singel lovar budet 14+ hp (svagare händer splintrar). Utgångskrav med slamintresse. Säger inget om sang.`, en: `2NT — Jacoby 2NT: 3+ ${mnameEn} (usually 4+), 12+ HCP. With four trumps and a singleton the bid promises 14+ HCP (weaker hands splinter). Game forcing with slam interest. Says nothing about notrump.` })
    }
    // Passad hand (§6.7, §5b beslut 9): Bergen är AV — 3♣/3♦ naturliga, 3M spärr.
    if (u.responderPassed && (same(cb, 3, 'C') || same(cb, 3, 'D'))) return R('ny färg', { sv: `${B(cb)} — naturligt, passad hand: 6+ ${name}, svag (6–9). Ej krav.`, en: `${BE(cb)} — natural, passed hand: 6+ ${nameEn}, weak (6–9). Non-forcing.` })
    if (u.responderPassed && same(cb, 3, M)) return R('spärrhöjning', { sv: `${B(cb)} — spärrhöjning, passad hand: 4+ trumf, under 6 hp. Avslut.`, en: `${BE(cb)} — preemptive raise, passed hand: 4+ trumps, under 6 HCP. Sign-off.` })
    if (same(cb, 3, 'C')) return R('Bergen konstruktiv', { sv: `3♣ — Bergen: 4 ${mname}, 7–9 hp (konstruktiv höjning). Säger inget om klöver. Inbjudan.`, en: `3♣ — Bergen: 4 ${mnameEn}, 7–9 HCP (constructive raise). Says nothing about clubs. Invitational.` })
    if (same(cb, 3, 'D')) return R('Bergen limit', { sv: `3♦ — Bergen: 4 ${mname}, 10–12 hp (limithöjning). Säger inget om ruter. Inbjudan.`, en: `3♦ — Bergen: 4 ${mnameEn}, 10–12 HCP (limit raise). Says nothing about diamonds. Invitational.` })
    if (same(cb, 3, M)) return R('Bergen spärr', { sv: `${B(cb)} — spärrhöjning: 4 trumf, 0–6 hp. Avslut.`, en: `${BE(cb)} — preemptive raise: 4 trumps, 0–6 HCP. Sign-off.` })
    if (same(cb, 3, otherMajor(M))) return R('tvetydig splinter', { sv: `${B(cb)} — tvetydig splinter: 4+ ${mname}, utgångsvärden och en kort färg som partnern frågar efter med ett relä: singel (ej A/K) med högst 13 hp, eller renons oavsett styrka. Utgångskrav. Säger inget om ${name}.`, en: `${BE(cb)} — ambiguous splinter: 4+ ${mnameEn}, game values and a short suit that partner asks for with a relay: a singleton (not A/K) with at most 13 HCP, or a void at any strength. Game forcing. Says nothing about ${nameEn}.` })
    if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — 13–15 hp balanserad med exakt 2 ${mname}, till spel.`, en: `3NT — 13–15 HCP balanced with exactly 2 ${mnameEn}, to play.` })
    if (same(cb, 4, M)) return R('spärr till utgång', { sv: `${B(cb)} — spärr till utgång: 4+ stöd, högst ~10 hp. Avslut.`, en: `${BE(cb)} — preempt to game: 4+ support, at most ~10 HCP. Sign-off.` })
    return null
  }

  const resp = b[1].cb
  if (n === 2 && isOpener) {
    if (same(resp, 1, 'S') || same(resp, 1, 'NT') && u.responderPassed) return openerRebidAfterOneLevel(seat, cb, u)
    if (same(resp, 1, 'NT')) {
      // Efter semi-forcing 1NT (§5.1).
      if (same(cb, 2, M)) return R('rebid: egen färg', { sv: `${B(cb)} — 6+ ${mname}, minimum (12–15 hp). Ej krav.`, en: `${BE(cb)} — 6+ ${mnameEn}, minimum (12–15 HCP). Non-forcing.` })
      if (cb.level === 2 && cb.strain !== 'NT' && rankAbove(cb.strain, M)) return R('reverse', { sv: `${B(cb)} — reverse: 16+ hp, 5 ${mname} och 4 ${name}. Krav 1 rond.`, en: `${BE(cb)} — reverse: 16+ HCP, 5 ${mnameEn} and 4 ${nameEn}. Forcing one round.` })
      if (same(cb, 2, 'NT')) return R('rebid: 2NT (18–19)', { sv: `Återbud 2 sang — 18–19 hp balanserad, inbjuder 3 sang.`, en: `2NT rebid — 18–19 HCP balanced, invites 3NT.` })
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M) return R('rebid: hoppskift', { sv: `${B(cb)} — hoppskift: 16+ hp, 5 ${mname} och 4+ ${name}. Utgångskrav.`, en: `${BE(cb)} — jump shift: 16+ HCP, 5 ${mnameEn} and 4+ ${nameEn}. Game forcing.` })
      if (same(cb, 3, M)) return R('hopp i egen färg (inbjudan)', { sv: `${B(cb)} — 6+ ${mname}, 16–18 hp. Inbjudan.`, en: `${BE(cb)} — 6+ ${mnameEn}, 16–18 HCP. Invitational.` })
      if (same(cb, 4, M)) return R('rebid: utgång', { sv: `${B(cb)} — 6+ ${mname}, ~19+ hp. Till spel.`, en: `${BE(cb)} — 6+ ${mnameEn}, ~19+ HCP. To play.` })
      if (same(cb, 3, 'NT')) return N({ sv: `3 sang — till spel.`, en: `3NT — to play.` }, 'avslut')
      return null
    }
    if (resp.level === 2 && resp.strain !== 'NT' && resp.strain !== M && !rankAbove(resp.strain, M) && !u.responderPassed) return openerRebidAfter2over1(seat, cb, u)
    if (same(resp, 2, M)) {
      if (same(cb, 2, 'NT')) return R('Bergen game try', { sv: `2 sang — Bergen game try: konstgjort utgångsförsök (~15–17 hp), ber partnern beskriva handen. Krav. Säger inget om sang.`, en: `2NT — Bergen game try: artificial game try (~15–17 HCP), asks partner to describe the hand. Forcing. Says nothing about notrump.` })
      if (same(cb, 3, M)) return N({ sv: `${B(cb)} — inbjudan till utgång i ${mname}.`, en: `${BE(cb)} — invitation to game in ${mnameEn}.` }, 'inbjudan')
      if (same(cb, 4, M)) return R('rebid: utgång', { sv: `${B(cb)} — utgång i ${mname}.`, en: `${BE(cb)} — game in ${mnameEn}.` })
      if (cb.level === 3 && cb.strain !== 'NT') return N({ sv: `${B(cb)} — utgångsförsök: hjälpfärg/kortfärg i ${name}, inbjudan.`, en: `${BE(cb)} — game try: help suit/short suit in ${nameEn}, invitational.` }, 'inbjudan')
      if (same(cb, 3, 'NT')) return N({ sv: `3 sang — till spel.`, en: `3NT — to play.` }, 'avslut')
      return null
    }
    if (same(resp, 2, 'NT') && !u.responderPassed) {
      // Öppnarens svar på Jacoby 2NT.
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M) return R('Jacoby: kortfärg', { sv: `${B(cb)} — kort färg (singel/renons) i ${name} efter Jacoby 2NT. Utgångskravet står.`, en: `${BE(cb)} — short suit (singleton/void) in ${nameEn} after Jacoby 2NT. The game force stands.` })
      if (same(cb, 3, M)) return R('Jacoby: slamintresse', { sv: `${B(cb)} — 16+ hp, slamintresse: frågar partnern vidare.`, en: `${BE(cb)} — 16+ HCP, slam interest: asks partner further.` })
      if (same(cb, 3, 'NT')) return R('Jacoby: 3NT', { sv: `3 sang — 14–15 hp balanserad efter Jacoby 2NT. Partnern placerar utgången i ${mname}.`, en: `3NT — 14–15 HCP balanced after Jacoby 2NT. Partner places the game in ${mnameEn}.` })
      if (cb.level === 4 && cb.strain !== 'NT' && cb.strain !== M) return R('Jacoby: sidofärg', { sv: `${B(cb)} — 5+ kort i ${name} (sidofärg med topphonnör) efter Jacoby 2NT.`, en: `${BE(cb)} — 5+ cards in ${nameEn} (side suit with a top honor) after Jacoby 2NT.` })
      if (same(cb, 4, M)) return R('Jacoby: minimum', { sv: `${B(cb)} — minimum 12–14 balanserad, signoff i utgång.`, en: `${BE(cb)} — minimum 12–14 balanced, sign-off in game.` })
      return null
    }
    if (same(resp, 2, 'NT') && u.responderPassed) {
      if (isGameLevel(cb)) return R('accepterar inbjudan', { sv: `${B(cb)} — accepterar inbjudan (14+).`, en: `${BE(cb)} — accepts the invitation (14+).` })
      if (same(cb, 3, M)) return R('rebid: stanna', { sv: `${B(cb)} — avböjer inbjudan: minimum med 6+ ${mname}. Partnern passar.`, en: `${BE(cb)} — declines the invitation: minimum with 6+ ${mnameEn}. Partner passes.` })
      return null
    }
    if (u.responderPassed && resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D')) {
      // Efter passad hands naturliga 3♣/3♦ (6+ färg, svag).
      if (same(cb, 4, M)) return R('rebid: utgång', { sv: `${B(cb)} — 16+ med 6+ ${mname}, utgång.`, en: `${BE(cb)} — 16+ with 6+ ${mnameEn}, game.` })
      if (same(cb, 3, 'NT')) return R('rebid: 3NT', { sv: `3 sang — 16+ balanserad mittemot partnerns långa ${name}, till spel.`, en: `3NT — 16+ balanced opposite partner's long ${nameEn}, to play.` })
      if (same(cb, 3, M)) return R('rebid: egen färg', { sv: `${B(cb)} — egen färg igen (6+, eller 5+ med renons i ${name}): kort i partnerns färg. Ej krav.`, en: `${BE(cb)} — own suit again (6+, or 5+ with a void in ${nameEn}): short in partner's suit. Non-forcing.` })
      return null
    }
    if (resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D')) {
      // Efter Bergen 3♣/3♦.
      if (same(cb, 3, M)) return R('rebid: stanna', { sv: `${B(cb)} — minimum, stannar i ${mname}. Partnern passar.`, en: `${BE(cb)} — minimum, stops in ${mnameEn}. Partner passes.` })
      if (same(cb, 4, M)) return R('rebid: utgång', { sv: `${B(cb)} — utgång i ${mname}.`, en: `${BE(cb)} — game in ${mnameEn}.` })
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M) return N({ sv: `${B(cb)} — utgångsförsök via ${name} efter Bergen-höjningen. Inbjudan.`, en: `${BE(cb)} — game try via ${nameEn} after the Bergen raise. Invitational.` }, 'inbjudan')
      if (same(cb, 3, 'NT')) return N({ sv: `3 sang — till spel.`, en: `3NT — to play.` }, 'avslut')
      return null
    }
    if (same(resp, 3, M)) {
      if (same(cb, 4, M)) return R('rebid: utgång', { sv: `${B(cb)} — utgång trots spärrhöjningen (~18+ hp).`, en: `${BE(cb)} — game despite the preemptive raise (~18+ HCP).` })
      return null
    }
    if (same(resp, 3, otherMajor(M))) {
      // Öppnarens svar på tvetydig splinter: relä eller signoff.
      if ((M === 'H' && same(cb, 3, 'NT')) || (M === 'S' && same(cb, 3, 'S'))) return R('splinter-relä', { sv: `${B(cb)} — relä: frågar vilken färg partnern är kort i (splintern). Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`, en: `${BE(cb)} — relay: asks which suit partner is short in (the splinter). Says nothing about ${cb.strain === 'NT' ? 'notrump' : nameEn}.` })
      if (same(cb, 4, M)) return R('rebid: signoff', { sv: `${B(cb)} — signoff i utgång: handen passar inte för slam.`, en: `${BE(cb)} — sign-off in game: the hand isn't suited for slam.` })
      return null
    }
    if (same(resp, 3, 'NT')) {
      if (same(cb, 4, M)) return R('till spel', { sv: `${B(cb)} — väljer högfärgsutgången (5-korts ${mname} mot partnerns dubbelton).`, en: `${BE(cb)} — chooses the major-suit game (5-card ${mnameEn} opposite partner's doubleton).` })
      return null
    }
    if (u.responderPassed && resp.level === 2 && isMinor(resp.strain)) {
      // Öppnarens svar på Drury.
      if (same(cb, 2, M)) return R('Drury: lätt öppning', { sv: `${B(cb)} — lätt öppning, signoff. Partnern passar.`, en: `${BE(cb)} — light opening, sign-off. Partner passes.` })
      if (same(cb, 4, M)) return R('Drury: riktig öppning', { sv: `${B(cb)} — riktig öppning, accepterar utgång.`, en: `${BE(cb)} — full opening, accepts game.` })
      if (cb.level < 4) return R('Drury: utgångsförsök', { sv: `${B(cb)} — riktig öppning, visar värden/utgångsförsök.`, en: `${BE(cb)} — full opening, shows values/game try.` })
      return null
    }
    return null
  }

  if (n === 3 && !isOpener) {
    const reb = b[2].cb
    if (same(resp, 1, 'S') || (same(resp, 1, 'NT') && u.responderPassed)) return responderSecondAfterOneLevel(seat, cb, u, prior)
    if (resp.level === 2 && resp.strain !== 'NT' && resp.strain !== M && !rankAbove(resp.strain, M) && !u.responderPassed) return responderSecondAfter2over1(seat, cb, u, prior)
    if (same(resp, 1, 'NT')) {
      // Svararens andra bud efter semi-forcing 1NT (§5.1).
      if (reb.level === 3 && reb.strain !== 'NT' && reb.strain !== M) {
        // Hoppskiftet: svararen placerar (GF).
        if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången efter hoppskiftet.`, en: `${BE(cb)} — places the game after the jump shift.` })
        // Felrapport #108 (2026-11-01): 4m i hoppskiftets lågfärg sätter trumfen
        // (krav) — samma steg 5-mönster som efter ett färgsvar (16+ visat här).
        if (cb.level === 4 && cb.strain === reb.strain && isMinor(cb.strain)) {
          return R('sätter trumfen (krav)', { sv: `${B(cb)} — stöd i partnerns ${NAME[cb.strain]} efter hoppskiftet (16+) och slamintresse. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons) — även i egen hjärter — sedan essfråga eller 5${SYMBOL[cb.strain]}.`, en: `${BE(cb)} — support for partner's ${NAME_EN[cb.strain]} after the jump shift (16+) and slam interest. Sets trumps, game forcing: partner shows the cheapest control (ace, king-queen, singleton or void) — even in own hearts — then an ace ask or 5${SYMBOL[cb.strain]}.` }, 'utgangskrav')
        }
        return N({ sv: `${B(cb)} — naturligt efter hoppskiftet; utgångskravet står.`, en: `${BE(cb)} — natural after the jump shift; the game force stands.` }, 'utgangskrav')
      }
      if (same(reb, 2, 'NT')) {
        if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — till spel mittemot 18–19.`, en: `3NT — to play opposite 18–19.` })
        if (same(cb, 3, M)) return N({ sv: `${B(cb)} — 3-korts stöd, utgångskrav: partnern väljer 3 sang eller 4${msym}.`, en: `${BE(cb)} — 3-card support, game forcing: partner chooses 3NT or 4${msym}.` }, 'utgangskrav')
        if (same(cb, 4, M)) return R('utgång', { sv: `${B(cb)} — utgång i ${mname} (3-korts stöd).`, en: `${BE(cb)} — game in ${mnameEn} (3-card support).` })
        return null
      }
      if (reb.level === 2 && reb.strain !== 'NT' && reb.strain !== M && rankAbove(reb.strain, M)) {
        // Efter öppnarens reverse (krav) svarar svararen i krav.
        if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången efter reversen.`, en: `${BE(cb)} — places the game after the reverse.` })
        return R('krav-svar', { sv: `${B(cb)} — svar på partnerns reverse (16+): ${cb.strain === 'NT' ? 'balanserat, inget stöd' : cb.strain === M ? `preferens till ${mname}` : `${name}`}. Krav 1 rond.`, en: `${BE(cb)} — answer to partner's reverse (16+): ${cb.strain === 'NT' ? 'balanced, no support' : cb.strain === M ? `preference to ${mnameEn}` : `${nameEn}`}. Forcing one round.` })
      }
      // Läge 3 (ägarbeslut 2026-09-28): 2M efter öppnarens nya färg = exakt 10–11
      // med tre trumf (den svaga handen passar i stället); 4 i öppnarens andra
      // LÅGFÄRG = dubbelanpassning (3 trumf + 4+ där med äkta kontroll), utgångskrav.
      if (same(cb, 2, M)) {
        if (reb.strain !== M && reb.strain !== 'NT') return R('inbjudan (limithöjning)', { sv: `${B(cb)} — 3-korts stöd i ${mname}, exakt 10–11 hp (svagare passar, 12+ bjöd Jacoby). Ej krav — öppnaren går till utgång med 15+ med fördelning (hp plus längd och korthet), annars pass.`, en: `${BE(cb)} — 3-card support for ${mnameEn}, exactly 10–11 HCP (weaker hands pass, 12+ bid Jacoby). Non-forcing — opener bids game with 15+ with distribution (HCP plus length and shortness), otherwise passes.` })
        return R('preferens', { sv: `${B(cb)} — preferens till ${mname} (2–3 kort), svag hand. Ej krav.`, en: `${BE(cb)} — preference to ${mnameEn} (2–3 cards), weak hand. Non-forcing.` })
      }
      if (same(cb, 3, M)) return R('inbjudan (limithöjning)', { sv: `${B(cb)} — 3-korts stöd, 10–11 hp, inbjudan mot partnerns 6+ ${mname}.`, en: `${BE(cb)} — 3-card support, 10–11 HCP, invitational opposite partner's 6+ ${mnameEn}.` })
      if (same(cb, 4, M)) return R('utgång', { sv: `${B(cb)} — utgång i ${mname}.`, en: `${BE(cb)} — game in ${mnameEn}.` })
      if (cb.level === 4 && isMinor(cb.strain) && cb.strain === reb.strain) return R('dubbelanpassning', { sv: `${B(cb)} — dubbelanpassning: 3 ${mname} och 4+ ${name} med äkta kontroll (ess, singel, renons eller KQ). Utgångskrav med ${mname} som trumf — öppnaren bjuder 4${msym} eller ett kontrollbud.`, en: `${BE(cb)} — fit-showing: 3 ${mnameEn} and 4+ ${nameEn} with a real control (ace, singleton, void or KQ). Game forcing with ${mnameEn} as trumps — opener bids 4${msym} or a control bid.` })
      if (same(cb, 2, 'NT')) return R('inbjudan', { sv: `2 sang — 11–12 hp balanserad, inbjudan.`, en: `2NT — 11–12 HCP balanced, invitational.` })
      if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — till spel.`, en: `3NT — to play.` })
      if (cb.strain === reb.strain && !isGameLevel(cb)) return R('inbjudan', { sv: `${B(cb)} — höjer partnerns ${name}: 11–12 hp med stöd, inbjudan.`, en: `${BE(cb)} — raises partner's ${nameEn}: 11–12 HCP with support, invitational.` })
      if (cb.strain === reb.strain) return R('utgång', { sv: `${B(cb)} — utgång i ${name}.`, en: `${BE(cb)} — game in ${nameEn}.` })
      // Svararens egen färg på 2-LÄGET läses av `responderNewSuitAfter1NT`
      // (före den här läsaren). Ny färg på 3-LÄGET (§5b beslut 11, 2026-09-07):
      // 6+ kort, 10–11 hp, inbjudan, ej krav, förnekar 3-korts stöd.
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M && cb.strain !== reb.strain && reb.level === 2) {
        return R('inbjudan (ny färg)', { sv: `${B(cb)} — naturligt: 6+ ${name}, 10–11 hp, inbjudan. Förnekar 3-korts stöd i ${mname}. Ej krav — öppnaren passar med minimum och tolerans, rättar till 3${msym} med 6+ utan tolerans, går till utgång med maximum.`, en: `${BE(cb)} — natural: 6+ ${nameEn}, 10–11 HCP, invitational. Denies 3-card support for ${mnameEn}. Non-forcing — opener passes with a minimum and tolerance, corrects to 3${msym} with 6+ and no tolerance, bids game with a maximum.` })
      }
      return null
    }
    if (same(resp, 2, M)) {
      if (same(reb, 2, 'NT')) {
        // Svar på Bergen game try (§4.1): beskriver handen, öppnaren placerar.
        if (same(cb, 3, M)) return N({ sv: `${B(cb)} — jämn hand, minimum (6–7 hp). Partnern placerar.`, en: `${BE(cb)} — balanced hand, minimum (6–7 HCP). Partner places the contract.` }, 'ej-krav')
        if (same(cb, 3, 'NT')) return N({ sv: `3 sang — jämn hand, maximum (8–9 hp). Partnern placerar.`, en: `3NT — balanced hand, maximum (8–9 HCP). Partner places the contract.` }, 'avslut')
        if (same(cb, 4, M)) return N({ sv: `${B(cb)} — maximum (8–9 hp), ojämn hand.`, en: `${BE(cb)} — maximum (8–9 HCP), unbalanced hand.` }, 'avslut')
        if (cb.level === 3 && cb.strain !== 'NT') return N({ sv: `${B(cb)} — singel/renons i ${name}, minimum (6–7 hp). Partnern placerar.`, en: `${BE(cb)} — singleton/void in ${nameEn}, minimum (6–7 HCP). Partner places the contract.` }, 'ej-krav')
        return null
      }
      if (reb.level === 3 && reb.strain !== 'NT') {
        if (same(cb, 4, M)) return R('accepterar inbjudan', { sv: `${B(cb)} — accepterar utgångsförsöket.`, en: `${BE(cb)} — accepts the game try.` })
        if (same(cb, 3, M)) return N({ sv: `${B(cb)} — avböjer utgångsförsöket.`, en: `${BE(cb)} — declines the game try.` }, 'avslut')
        return null
      }
      return null
    }
    if (same(resp, 2, 'NT') && !u.responderPassed) {
      // Svararens fortsättning efter Jacoby 2NT + öppnarens beskrivning.
      if (same(cb, 4, M)) return R('utgång', { sv: `${B(cb)} — placerar utgången i ${mname}, inget slamintresse.`, en: `${BE(cb)} — places the game in ${mnameEn}, no slam interest.` })
      if (cb.strain !== 'NT' && cb.strain !== M) return R('cue-bid', { sv: `Kontrollbud ${B(cb)} — kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name}, slamintresse mot ${mname}trumfen.`, en: `Control bid ${BE(cb)} — control (ace, king-queen, singleton or void — the opponents can't take two quick tricks) in ${nameEn}, slam interest with ${mnameEn} as trumps.` })
      if (same(cb, 3, M)) return N({ sv: `${B(cb)} — minimum för Jacoby 2NT, inget slamintresse; partnern placerar.`, en: `${BE(cb)} — minimum for Jacoby 2NT, no slam interest; partner places the contract.` }, 'utgangskrav')
      if (same(cb, 3, 'NT')) return N({ sv: `3 sang — förslag till spel i sang trots fiten.`, en: `3NT — suggests playing in notrump despite the fit.` }, 'avslut')
      return null
    }
    if (resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D')) {
      if (same(cb, 4, M)) return R('accepterar inbjudan', { sv: `${B(cb)} — accepterar utgångsförsöket efter Bergen.`, en: `${BE(cb)} — accepts the game try after Bergen.` })
      if (same(cb, 3, M)) return N({ sv: `${B(cb)} — avböjer utgångsförsöket, stannar.`, en: `${BE(cb)} — declines the game try, stops.` }, 'avslut')
      return null
    }
    if (same(resp, 3, otherMajor(M))) {
      // Kortfärgssvaren på reläet i RENA STEG (§5b beslut 4, 2026-09-07): de tre
      // icke-trumffärgerna i rangordning på de tre lägsta buden över reläet —
      // efter 1♥–3♠–3NT 4♣/4♦/4♥, efter 1♠–3♥–3♠ 3NT/4♣/4♦ (responder-rebids.ts).
      const short: Record<string, string> = M === 'H' ? { '4C': 'klöver', '4D': 'ruter', '4H': 'spader' } : { '3NT': 'klöver', '4C': 'ruter', '4D': 'hjärter' }
      const shortEn: Record<string, string> = M === 'H' ? { '4C': 'clubs', '4D': 'diamonds', '4H': 'spades' } : { '3NT': 'clubs', '4C': 'diamonds', '4D': 'hearts' }
      const key = `${cb.level}${cb.strain}`
      if (short[key]) return R('splinter: kortfärg', { sv: `${B(cb)} — svar på reläet: den korta färgen är ${short[key]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`, en: `${BE(cb)} — answer to the relay: the short suit is ${shortEn[key]}. Says nothing about ${cb.strain === 'NT' ? 'notrump' : nameEn}.` })
      return null
    }
    if (u.responderPassed && resp.level === 2 && isMinor(resp.strain)) {
      if (same(cb, 4, M)) return R('Drury: accepterar utgångsförsök', { sv: `${B(cb)} — accepterar utgångsförsöket.`, en: `${BE(cb)} — accepts the game try.` }, 'avslut')
      if (same(cb, 3, M)) return N({ sv: `${B(cb)} — avböjer, stannar under utgång.`, en: `${BE(cb)} — declines, stops below game.` }, 'avslut')
      return null
    }
    return null
  }

  if (n === 4 && isOpener && same(resp, 1, 'NT') && b[2].cb.level === 2 && b[2].cb.strain !== 'NT') {
    const inv = b[3].cb
    // Öppnarens svar på dubbelanpassningen (läge 3, 2026-09-28): 4M = utgång
    // (minimum / inget kontrollbud under utgång), 4♥ under 4♠ = kontrollbud.
    if (inv.level === 4 && isMinor(inv.strain) && inv.strain === b[2].cb.strain) {
      if (same(cb, 4, M)) return R('utgång', { sv: `${B(cb)} — utgång i ${mname} på partnerns dubbelanpassning: minimum, eller inget kontrollbud att visa under utgång.`, en: `${BE(cb)} — game in ${mnameEn} over partner's fit-showing bid: minimum, or no control bid to show below game.` })
      if (M === 'S' && same(cb, 4, 'H')) return R('kontrollbud', { sv: `4♥ — kontrollbud (ess, singel, renons eller KQ i hjärter) med extra (15+) på partnerns dubbelanpassning; ${mname} är trumf.`, en: `4♥ — control bid (ace, singleton, void or KQ in hearts) with extras (15+) over partner's fit-showing bid; ${mnameEn} are trumps.` })
      return null
    }
    // Öppnarens svar på svararens inbjudan i ny färg på 3-läget (§5b beslut 11).
    if (inv.level === 3 && inv.strain !== 'NT' && inv.strain !== M && inv.strain !== b[2].cb.strain) {
      if (same(cb, 3, M)) return R('rebid: egen färg', { sv: `${B(cb)} — rättelse: 6+ ${mname} utan tolerans för partnerns ${NAME[inv.strain]}. Ej krav.`, en: `${BE(cb)} — correction: 6+ ${mnameEn} without tolerance for partner's ${NAME_EN[inv.strain]}. Non-forcing.` })
      if (cb.strain === inv.strain && isGameLevel(cb)) return R('accepterar inbjudan', { sv: `${B(cb)} — accepterar inbjudan: maximum (14–15) med stöd eller bra dubbelton i ${NAME[inv.strain]}.`, en: `${BE(cb)} — accepts the invitation: maximum (14–15) with support or a good doubleton in ${NAME_EN[inv.strain]}.` })
      if (same(cb, 3, 'NT')) return R('accepterar inbjudan', { sv: `3 sang — accepterar inbjudan: maximum (14–15) med håll runtom.`, en: `3NT — accepts the invitation: maximum (14–15) with all suits stopped.` })
      if (cb.strain === inv.strain && cb.level === 4) return N({ sv: `${B(cb)} — höjer partnerns ${NAME[inv.strain]}, maximum med stöd.`, en: `${BE(cb)} — raises partner's ${NAME_EN[inv.strain]}, maximum with support.` }, 'inbjudan')
      return null
    }
  }
  if (n === 4 && isOpener && (same(resp, 1, 'S') || (same(resp, 1, 'NT') && u.responderPassed))) return openerThirdAfterOneLevel(seat, cb, u, prior)
  if (n === 4 && isOpener && resp.level === 2 && resp.strain !== 'NT' && resp.strain !== M && !u.responderPassed) return openerThirdAfter2over1(seat, cb, u)
  if (n >= 5) {
    const nmf = afterNMFSuitShow(seat, cb, u)
    if (nmf) return nmf
    const ff = afterFourthSuitSupport(seat, cb, u)
    if (ff) return ff
  }
  if (n >= 4) return lateUndisturbed(seat, cb, u, prior)
  return null
}

// ---- Efter 1♣ / 1♦ (§4.2, §5.2) ---------------------------------------------

function afterOneMinor(seat: Seat, cb: ParsedBid, u: Undisturbed, prior: ResolvedCall[]): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const m = b[0].cb.strain
  const mname = NAME[m]
  const mnameEn = NAME_EN[m]
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]

  if (n === 1 && !isOpener) {
    if (cb.level === 1 && cb.strain !== 'NT') return R('ny färg (1-läget)', { sv: `${B(cb)} — 4+ ${name}, 6+ hp. Krav 1 rond.`, en: `${BE(cb)} — 4+ ${nameEn}, 6+ HCP. Forcing one round.` })
    if (same(cb, 1, 'NT')) return R('NT-svar', { sv: `1 sang — 6–10 hp balanserad, ingen 4-korts högfärg. Ej krav.`, en: `1NT — 6–10 HCP balanced, no 4-card major. Non-forcing.` })
    // Passad hand (§4.2 "Passad hand", §5b beslut 5): inverterat är AV — 2m är
    // en ENKEL höjning 6–11 (ej krav), 3m svag under 6. Opassad: inverterat.
    if (same(cb, 2, m)) {
      if (u.responderPassed) return R('enkel höjning', { sv: `${B(cb)} — enkel höjning (passad hand): 4+ ${mname}, 6–11 hp, ingen 4-korts högfärg. Ej krav — öppnaren avgör om budgivningen går vidare.`, en: `${BE(cb)} — simple raise (passed hand): 4+ ${mnameEn}, 6–11 HCP, no 4-card major. Non-forcing — opener decides whether the bidding goes on.` })
      return R('inverterad minor', { sv: `${B(cb)} — inverterad höjning: 4+ ${mname}, 10+ hp, ingen 4-korts högfärg. Krav 1 rond — paret letar 3 sang.`, en: `${BE(cb)} — inverted raise: 4+ ${mnameEn}, 10+ HCP, no 4-card major. Forcing one round — the partnership looks for 3NT.` })
    }
    if (same(cb, 3, m)) return R('inverterad minor, svag', { sv: `${B(cb)} — svag spärrhöjning: 5+ ${mname}, ${u.responderPassed ? 'under 6 hp (passad hand)' : '0–6 hp'}. Avslut.`, en: `${BE(cb)} — weak preemptive raise: 5+ ${mnameEn}, ${u.responderPassed ? 'under 6 HCP (passed hand)' : '0–6 HCP'}. Sign-off.` })
    if (cb.level === 2 && isMinor(cb.strain) && cb.strain !== m) {
      return u.responderPassed
        ? N({ sv: `${B(cb)} — naturligt, 5+ ${name}, passad hand: ej krav.`, en: `${BE(cb)} — natural, 5+ ${nameEn}, passed hand: non-forcing.` }, 'ej-krav')
        : R('2-över-1 GF', { sv: `${B(cb)} — 2-över-1: naturligt, 4+ (oftast 5+) ${name} och 12+ hp. Utgångskrav — ingen av er får passa under utgång.`, en: `${BE(cb)} — 2/1: natural, 4+ (usually 5+) ${nameEn} and 12+ HCP. Game forcing — neither of you may pass below game.` })
    }
    if (same(cb, 2, 'NT')) return R('2NT inbjudan', { sv: `2 sang — 11–12 hp balanserad med stopp, ingen 4-korts högfärg. Inbjudan.`, en: `2NT — 11–12 HCP balanced with stoppers, no 4-card major. Invitational.` })
    if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — 13–15 hp balanserad, till spel.`, en: `3NT — 13–15 HCP balanced, to play.` })
    // 1♦–3♣ (förslag #122, ägarbeslut 2026-11-15): sjukorts klöver under utgångskrav.
    if (m === 'D' && same(cb, 3, 'C')) return R('svagt hopp: 7+ klöver', { sv: `3♣ — sju eller fler klöver, under utgångskrav (högst 11 hp), ingen 4-korts högfärg. Till spel — öppnaren passar normalt.`, en: `3♣ — seven or more clubs, below game-forcing strength (at most 11 HCP), no 4-card major. To play — opener normally passes.` })
    return null
  }

  const resp = b[1].cb
  if (n === 2 && isOpener) {
    if (resp.level === 1) return openerRebidAfterOneLevel(seat, cb, u)
    if (same(resp, 2, m) && u.responderPassed) {
      // Öppnarens fortsättning efter passad hands ENKLA höjning (§4.2 "Passad hand").
      if (cb.strain !== 'NT' && cb.strain !== m && !isGameLevel(cb)) return R('passad höjning: stopp-visning', { sv: `${B(cb)} — visar äkta stopp i ${name} (15+), letar 3 sang mot höjningen 6–11. Krav 1 rond. Säger inget om längd.`, en: `${BE(cb)} — shows a real stopper in ${nameEn} (15+), looking for 3NT opposite the 6–11 raise. Forcing one round. Says nothing about length.` })
      if (same(cb, 2, 'NT')) return R('passad höjning: 2NT', { sv: `2 sang — balanserad 15–17 hp, inbjuder 3 sang (partnern går vidare med 9+). Ej krav.`, en: `2NT — balanced 15–17 HCP, invites 3NT (partner goes on with 9+). Non-forcing.` })
      if (same(cb, 3, 'NT')) return R('passad höjning: 3NT', { sv: `3 sang — 18+ hp med håll i sidofärgerna, till spel.`, en: `3NT — 18+ HCP with stoppers in the side suits, to play.` })
      if (same(cb, 3, m)) return N({ sv: `${B(cb)} — spärrande höjning av ${mname} (öppnaren bjuder annars pass med 12–14). Ej krav.`, en: `${BE(cb)} — preemptive raise of ${mnameEn} (opener would otherwise pass with 12–14). Non-forcing.` }, 'ej-krav')
      if (same(cb, 5, m)) return R('utgång', { sv: `${B(cb)} — lågfärgsutgång.`, en: `${BE(cb)} — minor-suit game.` })
      return null
    }
    if (same(resp, 2, m)) {
      // Öppnarens fortsättning efter inverterad höjning (§4.2).
      if (cb.strain !== 'NT' && cb.strain !== m && !isGameLevel(cb)) return R('inverterad: stopp-visning', { sv: `${B(cb)} — visar äkta stopp i ${name} (12+), letar 3 sang. Krav 1 rond. Säger inget om längd.`, en: `${BE(cb)} — shows a real stopper in ${nameEn} (12+), looking for 3NT. Forcing one round. Says nothing about length.` })
      if (same(cb, 2, 'NT')) return R('inverterad: 2NT', { sv: `2 sang — balanserad 12–14 hp, ingen utgångsiver. Ej krav.`, en: `2NT — balanced 12–14 HCP, no eagerness for game. Non-forcing.` })
      if (same(cb, 3, m)) return R('inverterad: minimum', { sv: `${B(cb)} — minimum 12–14 utan stopp att visa. Ej krav.`, en: `${BE(cb)} — minimum 12–14 without a stopper to show. Non-forcing.` })
      if (same(cb, 3, 'NT')) return R('inverterad: 3NT', { sv: `3 sang — balanserad 18–19 hp, till spel.`, en: `3NT — balanced 18–19 HCP, to play.` })
      return null
    }
    if (same(resp, 3, m)) {
      if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — utgång trots den svaga höjningen.`, en: `${BE(cb)} — game despite the weak raise.` })
      return null
    }
    if (resp.level === 2 && isMinor(resp.strain) && resp.strain !== m && !u.responderPassed) return openerRebidAfter2over1(seat, cb, u)
    if (same(resp, 2, 'NT')) {
      if (same(cb, 3, 'NT')) return R('accepterar inbjudan', { sv: `3 sang — accepterar inbjudan.`, en: `3NT — accepts the invitation.` })
      if (same(cb, 3, m)) return N({ sv: `${B(cb)} — avböjer inbjudan, 6+ ${mname}.`, en: `${BE(cb)} — declines the invitation, 6+ ${mnameEn}.` }, 'avslut')
      if (cb.strain !== 'NT' && !isGameLevel(cb)) return N({ sv: `${B(cb)} — naturligt, ${name}; letar bästa utgång.`, en: `${BE(cb)} — natural, ${nameEn}; looking for the best game.` }, 'krav-1-rond')
      return null
    }
    return null
  }

  if (n === 3 && !isOpener) {
    if (resp.level === 1) return responderSecondAfterOneLevel(seat, cb, u, prior)
    if (same(resp, 2, m) && u.responderPassed) {
      // Svararens (passad hand) andra bud efter öppnarens fortsättning på den enkla höjningen.
      if (same(cb, 3, m)) return R('passad höjning: broms', { sv: `${B(cb)} — broms efter partnerns stopp-visning: under 10 hp, eller utan håll i resten. Ej krav — partnern passar med 15–17, driver med 18+.`, en: `${BE(cb)} — brake after partner's stopper showing: under 10 HCP, or without stoppers in the rest. Non-forcing — partner passes with 15–17, drives on with 18+.` })
      if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — ${same(b[2].cb, 2, 'NT') ? 'accepterar inbjudan (9+)' : 'övriga sidofärger täckta (10+)'}, till spel.`, en: `3NT — ${same(b[2].cb, 2, 'NT') ? 'accepts the invitation (9+)' : 'other side suits covered (10+)'}, to play.` })
      if (same(cb, 5, m)) return R('utgång', { sv: `${B(cb)} — lågfärgsutgång: stoppen räcker inte till 3 sang.`, en: `${BE(cb)} — minor-suit game: the stoppers aren't enough for 3NT.` })
      return null
    }
    if (same(resp, 2, m)) {
      if (same(cb, 3, m)) return R('inverterad: broms', { sv: `${B(cb)} — "bara minimum" (10–12) efter partnerns stopp-visning. Ej krav — partnern passar med 12–14, driver med 15+.`, en: `${BE(cb)} — "just a minimum" (10–12) after partner's stopper showing. Non-forcing — partner passes with 12–14, drives on with 15+.` })
      if (same(cb, 3, 'NT')) return R('inverterad: 3NT', { sv: `3 sang — övriga sidofärger täckta, till spel.`, en: `3NT — other side suits covered, to play.` })
      if (cb.strain !== 'NT' && cb.strain !== m && !isGameLevel(cb) && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return R('inverterad: stopp-visning', { sv: `${B(cb)} — visar stopp i ${name}, letar 3 sang. Krav 1 rond.`, en: `${BE(cb)} — shows a stopper in ${nameEn}, looking for 3NT. Forcing one round.` })
      if (same(cb, 5, m)) return R('utgång', { sv: `${B(cb)} — lågfärgsutgång: stoppen räcker inte till 3 sang.`, en: `${BE(cb)} — minor-suit game: the stoppers aren't enough for 3NT.` })
      if (same(cb, 4, m)) return R('sätter trumfen (krav)', { sv: `${B(cb)} — sätter ${mname} som trumf efter den inverterade höjningen: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${SYMBOL[m]}.`, en: `${BE(cb)} — sets ${mnameEn} as trumps after the inverted raise: game forcing, slam interest. Partner shows the cheapest control, then an ace ask or 5${SYMBOL[m]}.` }, 'utgangskrav')
      return null
    }
    if (resp.level === 2 && isMinor(resp.strain) && resp.strain !== m && !u.responderPassed) return responderSecondAfter2over1(seat, cb, u, prior)
    return null
  }

  if (n === 4 && isOpener && resp.level === 1) return openerThirdAfterOneLevel(seat, cb, u, prior)
  if (n === 4 && isOpener && resp.level === 2 && isMinor(resp.strain) && resp.strain !== m && !u.responderPassed) return openerThirdAfter2over1(seat, cb, u)
  if (n >= 5) {
    const nmf = afterNMFSuitShow(seat, cb, u)
    if (nmf) return nmf
    const ff = afterFourthSuitSupport(seat, cb, u)
    if (ff) return ff
  }
  if (n === 4 && isOpener && same(resp, 2, m) && u.responderPassed) {
    // Öppnarens tredje bud efter passad hands enkla höjning + bromsen (§4.2 "Passad hand").
    if (same(cb, 3, 'NT')) return R('passad höjning: 3NT', { sv: `3 sang — driver (18+): sidofärgerna täckta, till spel.`, en: `3NT — drives on (18+): side suits covered, to play.` })
    if (same(cb, 5, m)) return R('utgång', { sv: `${B(cb)} — driver (18+) men 3 sang är otäckt: lågfärgsutgång.`, en: `${BE(cb)} — drives on (18+) but 3NT is not covered: minor-suit game.` })
    if (cb.strain !== 'NT' && cb.strain !== m && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return R('passad höjning: stopp-visning', { sv: `${B(cb)} — andra stopp-visningen (18+): visar stopp i ${name}, letar 3 sang. Krav 1 rond.`, en: `${BE(cb)} — second stopper showing (18+): shows a stopper in ${nameEn}, looking for 3NT. Forcing one round.` })
  }
  if (n === 4 && isOpener && same(resp, 2, m)) {
    // Öppnarens andra bud efter den inverterade höjningen + svararens broms/stopp (§4.2).
    if (same(cb, 3, 'NT')) return R('inverterad: 3NT', { sv: `3 sang — sidofärgerna täckta, till spel.`, en: `3NT — side suits covered, to play.` })
    if (same(cb, 5, m)) return R('utgång', { sv: `${B(cb)} — lågfärgsutgång: stoppen räcker inte till 3 sang.`, en: `${BE(cb)} — minor-suit game: the stoppers aren't enough for 3NT.` })
    if (cb.strain !== 'NT' && cb.strain !== m && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return R('inverterad: stopp-visning', { sv: `${B(cb)} — andra stopp-visningen (15+): visar stopp i ${name}, letar 3 sang. Krav 1 rond.`, en: `${BE(cb)} — second stopper showing (15+): shows a stopper in ${nameEn}, looking for 3NT. Forcing one round.` })
    if (same(cb, 4, m)) return R('sätter trumfen (krav)', { sv: `${B(cb)} — sätter ${mname} som trumf efter den inverterade höjningen: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${SYMBOL[m]}.`, en: `${BE(cb)} — sets ${mnameEn} as trumps after the inverted raise: game forcing, slam interest. Partner shows the cheapest control, then an ace ask or 5${SYMBOL[m]}.` }, 'utgangskrav')
  }
  if (n >= 4) return lateUndisturbed(seat, cb, u, prior)
  return null
}

// ---- Öppnarens återbud efter 1x–1y (§5.2) ----------------------------------

function openerRebidAfterOneLevel(_seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const open = u.bids[0].cb
  const resp = u.bids[1].cb
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  const oname = NAME[open.strain]
  const onameEn = NAME_EN[open.strain]
  const respSuit = resp.strain !== 'NT'

  if (respSuit && cb.strain === resp.strain) {
    if (isGameLevel(cb)) return R('rebid: utgång', { sv: `${B(cb)} — höjning till utgång: 4-korts stöd, ~19+ hp.`, en: `${BE(cb)} — raise to game: 4-card support, ~19+ HCP.` })
    if (cb.level === minLevelOver(resp, cb.strain)) return R('rebid: stöd', { sv: `${B(cb)} — höjning: 4-korts stöd i ${name}, minimum 12–15. Ej krav.`, en: `${BE(cb)} — raise: 4-card support for ${nameEn}, minimum 12–15. Non-forcing.` })
    return R('hopphöjning (inbjudan)', { sv: `${B(cb)} — hopphöjning: 4-korts stöd i ${name}, 16–18. Inbjudan.`, en: `${BE(cb)} — jump raise: 4-card support for ${nameEn}, 16–18. Invitational.` })
  }
  if (cb.strain === open.strain) {
    if (isGameLevel(cb)) return R('rebid: utgång', { sv: `${B(cb)} — 6+ ${oname}, 19+ startpoäng. Till spel.`, en: `${BE(cb)} — 6+ ${onameEn}, 19+ starting points. To play.` })
    if (cb.level === minLevelOver(resp, cb.strain)) return R('rebid: egen färg', { sv: `${B(cb)} — rebjuder ${oname}: 6+ kort, minimum 12–15. Ej krav.`, en: `${BE(cb)} — rebids ${onameEn}: 6+ cards, minimum 12–15. Non-forcing.` })
    return R('hopp i egen färg (inbjudan)', { sv: `${B(cb)} — hopp i egen ${oname}: 6+ kort, 16+ startpoäng. Inbjudan.`, en: `${BE(cb)} — jump in own ${onameEn}: 6+ cards, 16+ starting points. Invitational.` })
  }
  if (cb.strain === 'NT') {
    if (cb.level === 1) return R('1NT (12–14)', { sv: `Återbud 1 sang — balanserad minimihand (12–14 hp; 15–17 hade öppnat 1 sang).`, en: `1NT rebid — balanced minimum hand (12–14 HCP; with 15–17 I would have opened 1NT).` })
    if (cb.level === 2) return R('rebid: 2NT (18–19)', { sv: `Återbud 2 sang — 18–19 hp balanserad, inbjuder utgång.`, en: `2NT rebid — 18–19 HCP balanced, invites game.` })
    return R('rebid: 3NT', { sv: `3 sang — till spel (~18+ hp balanserad mot partnerns begränsade svar).`, en: `3NT — to play (~18+ HCP balanced opposite partner's limited response).` })
  }
  // Ny färg.
  const minL = minLevelOver(resp, cb.strain)
  if (cb.level > minL + 1) return N({ sv: `${B(cb)} — splinter: 4-korts stöd i partnerns ${respSuit ? NAME[resp.strain] : 'färg'}, kort ${name} och extra styrka. Utgångskrav.`, en: `${BE(cb)} — splinter: 4-card support for partner's ${respSuit ? NAME_EN[resp.strain] : 'suit'}, short ${nameEn} and extra strength. Game forcing.` }, 'utgangskrav')
  if (cb.level > minL) return R('hoppskift', { sv: `${B(cb)} — hoppskift i ny färg: 19+ hp, 4+ ${name}. Utgångskrav.`, en: `${BE(cb)} — jump shift in a new suit: 19+ HCP, 4+ ${nameEn}. Game forcing.` })
  if (cb.level === 1) return R('ny färg (1-läget)', { sv: `${B(cb)} — ny färg billigt: 4+ ${name} (4-korts upp), 12+ hp. Krav 1 rond.`, en: `${BE(cb)} — cheap new suit: 4+ ${nameEn} (bidding four-card suits up the line), 12+ HCP. Forcing one round.` })
  if (rankAbove(cb.strain, open.strain)) return R('reverse', { sv: `${B(cb)} — reverse: 16+ hp, 4+ ${name} och längre ${oname}. Krav 1 rond.`, en: `${BE(cb)} — reverse: 16+ HCP, 4+ ${nameEn} and longer ${onameEn}. Forcing one round.` })
  return R('ny färg (2-läget)', { sv: `${B(cb)} — ny lägre färg på 2-läget: 4+ ${name}, 12+ hp. Ej krav.`, en: `${BE(cb)} — lower new suit at the two level: 4+ ${nameEn}, 12+ HCP. Non-forcing.` })
}

/** Öppnarens återbud efter partnerns 2-över-1 (§5.3): allt är utgångskrav. */
function openerRebidAfter2over1(_seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const open = u.bids[0].cb
  const resp = u.bids[1].cb
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (cb.strain === resp.strain) return R('rebid: stöd (GF)', { sv: `${B(cb)} — stöd i partnerns ${name}: fit${isGameLevel(cb) ? ', minimum (snabb utgång)' : ''}. ${isGameLevel(cb) ? '' : 'Utgångskravet står.'}`.trim(), en: `${BE(cb)} — support for partner's ${nameEn}: fit${isGameLevel(cb) ? ', minimum (fast arrival)' : ''}. ${isGameLevel(cb) ? '' : 'The game force stands.'}`.trim() }, below(cb, 'utgangskrav'))
  if (cb.strain === open.strain) return R('rebid: egen färg (GF)', { sv: `${B(cb)} — rebjuder egen ${name}: 6+ kort. Utgångskravet står.`, en: `${BE(cb)} — rebids own ${nameEn}: 6+ cards. The game force stands.` }, below(cb, 'utgangskrav'))
  if (same(cb, 2, 'NT')) return R('rebid: 2NT (GF)', { sv: `Återbud 2 sang efter partnerns 2-över-1 — balanserad hand utan extra form (~12–15 hp). Utgångskravet gäller: partnern får inte passa.`, en: `2NT rebid after partner's 2/1 — balanced hand without extra shape (~12–15 HCP). The game force applies: partner may not pass.` })
  if (same(cb, 3, 'NT')) return R('rebid: 3NT (GF)', { sv: `3 sang — balanserad, sidofärgerna täckta; till spel om partnern inte har slamintresse.`, en: `3NT — balanced, side suits covered; to play unless partner has slam interest.` })
  if (cb.strain !== 'NT') {
    if (isJumpOver(resp, cb)) return R('splinter: kortfärg', { sv: `${B(cb)} — splinter: 4-korts stöd i partnerns ${NAME[resp.strain]}, kort ${name}, slamintresse.`, en: `${BE(cb)} — splinter: 4-card support for partner's ${NAME_EN[resp.strain]}, short ${nameEn}, slam interest.` })
    return R('rebid: ny färg (GF)', { sv: `${B(cb)} — naturlig ny färg (4+ ${name}), form först. Utgångskravet står.`, en: `${BE(cb)} — natural new suit (4+ ${nameEn}), shape first. The game force stands.` })
  }
  return null
}

/**
 * Öppnarens tredje bud efter 2/1 när svararen bjöd en NY färg i rond 2
 * (1♠–2♣–2♦–2♥ — naturlig, 4+; ingen fjärde färg efter 2/1, §5b beslut 13).
 * Öppnaren höjer med fyra, visar egen längd, bjuder sang eller ger preferens;
 * utgångskravet står. Andra lägen (svararen höjde/rebjöd/sang) → null (generella läsningar).
 */
function openerThirdAfter2over1(_seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const [open, resp, reb, third] = u.bids.map((x) => x.cb)
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (reb.strain === 'NT' || third.strain === 'NT') return null
  const shown = new Set([open.strain, resp.strain, reb.strain])
  if (reb.strain === resp.strain || shown.has(third.strain)) return null // öppnaren höjde (då är ny färg cue/håll), eller svararens bud var stöd/rebud
  const tname = NAME[third.strain]
  const tnameEn = NAME_EN[third.strain]
  if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — places the game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
  const rule = '2/1: svar på ny färg'
  if (cb.strain === third.strain) return R(rule, { sv: `${B(cb)} — höjning av partnerns naturliga ${tname}: 4+ stöd. Utgångskravet står.`, en: `${BE(cb)} — raise of partner's natural ${tnameEn}: 4+ support. The game force stands.` }, 'utgangskrav')
  if (cb.strain === 'NT') return R(rule, { sv: `${B(cb)} — naturlig sang efter partnerns nya färg: jämn hand utan fit. Utgångskravet står.`, en: `${BE(cb)} — natural notrump after partner's new suit: balanced hand without a fit. The game force stands.` }, 'utgangskrav')
  if (cb.strain === open.strain) return R(rule, { sv: `${B(cb)} — rebjuder egen ${name}: 6+ kort. Utgångskravet står.`, en: `${BE(cb)} — rebids own ${nameEn}: 6+ cards. The game force stands.` }, 'utgangskrav')
  if (cb.strain === reb.strain) return R(rule, { sv: `${B(cb)} — rebjuder andrafärgen ${name}: 5+ kort. Utgångskravet står.`, en: `${BE(cb)} — rebids the second suit, ${nameEn}: 5+ cards. The game force stands.` }, 'utgangskrav')
  if (cb.strain === resp.strain) return R(rule, { sv: `${B(cb)} — preferens till partnerns ${name}: 3+ kort. Utgångskravet står.`, en: `${BE(cb)} — preference to partner's ${nameEn}: 3+ cards. The game force stands.` }, 'utgangskrav')
  return null
}

/** Svararens andra bud efter eget 2-över-1 (§5.3): allt under utgång är krav. */
function responderSecondAfter2over1(_seat: Seat, cb: ParsedBid, u: Undisturbed, _prior: ResolvedCall[]): CallInterpretation | null {
  const open = u.bids[0].cb
  const reb = u.bids[2].cb
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — places the game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
  if (cb.strain === open.strain) {
    // Försenat stöd är det BILLIGA 3m (felrapport #58). Hoppet till 4m (§5b
    // beslut 12, 2026-09-08) = trumf satt + slamdriv förbi 3NT: 4+ stöd, 33+
    // mot visat minimum, ingen sanghand — öppnaren öppnar cue-ronden.
    if (same(reb, 2, 'NT') && isMinor(open.strain) && cb.level === 3) return R('2/1: försenat stöd', { sv: `${B(cb)} — försenat stöd i ${name} med slamintresse: sätter trumf i utgångskravet.`, en: `${BE(cb)} — delayed support for ${nameEn} with slam interest: sets trumps within the game force.` })
    if (same(reb, 2, 'NT') && isMinor(open.strain) && cb.level === 4) return R('2/1: hopphöjning (slamdriv)', { sv: `${B(cb)} — hopp förbi 3 sang: sätter ${name} som trumf med 4+ stöd och slamdriv (33+ mot partnerns visade 12), ingen sanghand. Partnern visar billigaste kontroll (4♥/4♠) eller bjuder 5${SYMBOL[cb.strain]} utan kontroll att visa; kaptenen frågar 4NT när hon vill.`, en: `${BE(cb)} — jump past 3NT: sets ${nameEn} as trumps with 4+ support and slam drive (33+ opposite partner's shown 12), not a notrump hand. Partner shows the cheapest control (4♥/4♠) or bids 5${SYMBOL[cb.strain]} with no control to show; the captain asks with 4NT when ready.` })
    return R('2/1: fortsättning', { sv: `${B(cb)} — stöd i partnerns ${name}. Utgångskravet står.`, en: `${BE(cb)} — support for partner's ${nameEn}. The game force stands.` }, 'utgangskrav')
  }
  if (cb.strain === u.bids[1].cb.strain) return R('2/1: fortsättning', { sv: `${B(cb)} — rebjuder egen ${name} (6+). Utgångskravet står.`, en: `${BE(cb)} — rebids own ${nameEn} (6+). The game force stands.` }, 'utgangskrav')
  if (cb.strain === reb.strain && reb.strain !== 'NT') return R('2/1: fortsättning', { sv: `${B(cb)} — stöd i partnerns ${name}. Utgångskravet står.`, en: `${BE(cb)} — support for partner's ${nameEn}. The game force stands.` }, 'utgangskrav')
  if (cb.strain === 'NT') return R('2/1: fortsättning', { sv: `${B(cb)} — naturlig sang, balanserad. Utgångskravet står.`, en: `${BE(cb)} — natural notrump, balanced. The game force stands.` }, 'utgangskrav')
  // Ingen fjärde färg efter 2/1 (§5b beslut 13): den nya färgen är naturlig.
  return R('2/1: fortsättning', { sv: `${B(cb)} — ny färg, naturligt (4+ ${name}). Utgångskravet står.`, en: `${BE(cb)} — new suit, natural (4+ ${nameEn}). The game force stands.` }, 'utgangskrav')
}

// ---- Svararens andra bud efter 1x–1y–z (§5.2, §5.7, §6.6) -------------------

/** Regelnamnet för passad hands naturliga nya färg i andra ronden (#190) — delas med tabellraden. */
export const NY_FARG_PASSAD = 'ny färg (passad hand)'

function responderSecondAfterOneLevel(_seat: Seat, cb: ParsedBid, u: Undisturbed, _prior: ResolvedCall[]): CallInterpretation | null {
  const [open, resp, reb] = u.bids.map((x) => x.cb)
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  const raised = resp.strain !== 'NT' && reb.strain === resp.strain
  const reverse = !raised && reb.level === 2 && reb.strain !== 'NT' && reb.strain !== open.strain && rankAbove(reb.strain, open.strain)
  const jumpShift = !raised && reb.strain !== 'NT' && reb.strain !== open.strain && isJumpOver(resp, reb)

  // Steg 5 (2026-10-09): 4m i en av öppnarens LÅGFÄRGER efter reversen sätter
  // trumfen (krav) — kontrollbuden kommer efter, sedan essfråga eller 5m.
  // Förr: slaminbjudan med accept rakt till 6m (förbjudet sedan 2026-10-07).
  if (reverse && cb.level === 4 && isMinor(cb.strain) && (cb.strain === reb.strain || cb.strain === open.strain)) {
    return R('sätter trumfen (krav)', { sv: `${B(cb)} — stöd i partnerns ${name} efter reversen (16+) och slamintresse. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons), sedan essfråga eller 5${SYMBOL[cb.strain]}.`, en: `${BE(cb)} — support for partner's ${nameEn} after the reverse (16+) and slam interest. Sets trumps, game forcing: partner shows the cheapest control (ace, king-queen, singleton or void), then an ace ask or 5${SYMBOL[cb.strain]}.` }, 'utgangskrav')
  }
  // §5b beslut 3 (2026-09-05): fast arrival efter reverse i HÖGFÄRG — billig
  // höjning = stark (utgångskrav, slamintresse), hopp till utgång = svag.
  if (reverse && isMajor(reb.strain) && cb.strain === reb.strain) {
    if (cb.level === 3) return R('reverse: höjning (stark)', { sv: `${B(cb)} — höjer partnerns ${name} billigt efter reversen: 4+ stöd och egna öppningsvärden (12+), slamintresse. Utgångskrav — partnern öppnar 4-läget med kontrollbud.`, en: `${BE(cb)} — cheap raise of partner's ${nameEn} after the reverse: 4+ support and own opening values (12+), slam interest. Game forcing — partner starts the four level with control bids.` }, 'utgangskrav')
    if (cb.level === 4) return R('reverse: utgång', { sv: `${B(cb)} — hopp till utgång efter reversen (fast arrival): 4+ stöd, den svagare handen, ingen slamambition.`, en: `${BE(cb)} — jump to game after the reverse (fast arrival): 4+ support, the weaker hand, no slam ambitions.` }, 'avslut')
  }
  // Slamport efter hoppskiftet (§5.2): HOPPhöjning till 4m i en av öppnarens
  // färger (3m fanns) = slaminbjudan — samma steg som kaptenens `inviteTurn`
  // (etapp 4 familj 3, 2026-09-08: frö 20270453, 1♦–1♠–3♣–4♦ låg förr dold
  // bakom manusets kik-rond; läsaren sa "naturligt, utgångskravet står").
  // Steg 5 (2026-10-09): 4m i en av öppnarens LÅGFÄRGER efter hoppskiftet sätter
  // trumfen (krav) — kontrollbuden kommer efter, sedan essfråga eller 5m.
  if (jumpShift && cb.level === 4 && isMinor(cb.strain) && (cb.strain === open.strain || cb.strain === reb.strain)) {
    return R('sätter trumfen (krav)', { sv: `${B(cb)} — stöd i partnerns ${name} efter hoppskiftet (19+) och slamintresse. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons), sedan essfråga eller 5${SYMBOL[cb.strain]}.`, en: `${BE(cb)} — support for partner's ${nameEn} after the jump shift (19+) and slam interest. Sets trumps, game forcing: partner shows the cheapest control (ace, king-queen, singleton or void), then an ace ask or 5${SYMBOL[cb.strain]}.` }, 'utgangskrav')
  }
  if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — places the game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
  if (jumpShift) return N({ sv: `${B(cb)} — naturligt efter hoppskiftet; utgångskravet står.`, en: `${BE(cb)} — natural after the jump shift; the game force stands.` }, 'utgangskrav')
  if (isNMF(u, cb)) return R('New Minor Forcing', { sv: `${B(cb)} — New Minor Forcing: konstgjort, utgångskrav (13+ hp). Frågar efter 3-korts stöd i min högfärg eller en dold 4-korts högfärg. Säger inget om ${name}.`, en: `${BE(cb)} — New Minor Forcing: artificial, game forcing (13+ HCP). Asks for 3-card support for my major or a hidden 4-card major. Says nothing about ${nameEn}.` })
  if (isPassedHandNewMinor(u, cb)) return R('ny lågfärg (passad hand)', { sv: `${B(cb)} — naturligt, passad hand: 5+ ${NAME[resp.strain]} och 4+ ${name}, 8+ hp. Ej krav — partnern väljer färg och stannar lågt.`, en: `${BE(cb)} — natural, passed hand: 5+ ${NAME_EN[resp.strain]} and 4+ ${nameEn}, 8+ HCP. Non-forcing — partner chooses a suit and stops low.` })
  if (isFourthSuit(u, cb)) return R('fjärde färg krav', { sv: `${B(cb)} — fjärde färg: konstgjort, ber partnern beskriva (stopp för 3 sang / gömd fit). Utgångskrav. Säger inget om ${name}.`, en: `${BE(cb)} — fourth suit forcing: artificial, asks partner to describe (a stopper for 3NT / a hidden fit). Game forcing. Says nothing about ${nameEn}.` })
  if (cb.strain === 'NT') {
    if (cb.level === 2) return R('inbjudan', { sv: same(reb, 1, 'NT') && isMajor(resp.strain) ? `2 sang — 11–12 hp, inbjudan (kan ha femkorts ${NAME[resp.strain]}). Partnern passar med minimum, bjuder 3 sang med maximum.` : `2 sang — 11–12 hp balanserad, inbjudan.`, en: same(reb, 1, 'NT') && isMajor(resp.strain) ? `2NT — 11–12 HCP, invitational (may have five ${NAME_EN[resp.strain]}). Partner passes with a minimum, bids 3NT with a maximum.` : `2NT — 11–12 HCP balanced, invitational.` })
    return null
  }
  if (raised) {
    // Öppnaren höjde min färg (1x–1y–2y).
    if (cb.strain === resp.strain) return R('inbjudan', { sv: `${B(cb)} — höjer vidare efter partnerns höjning: inbjudan till utgång (10–12 stödpoäng).`, en: `${BE(cb)} — raises again after partner's raise: invitation to game (10–12 support points).` })
    // Hjärter satt på 3-läget (1x–1♥–3♥): 3♠ är ett kontrollbud — det enda på
    // 3-läget (ägarbeslut 2026-09-24), inte ett utgångsförsök.
    if (same(reb, 3, 'H') && same(cb, 3, 'S')) {
      return R('cue-bid', { sv: `Kontrollbud 3♠ — hjärter är trumf, så budet visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i spader och slamintresse. Partnern visar en egen kontroll eller stannar i 4♥.`, en: `Control bid 3♠ — hearts are trumps, so the bid shows a control (ace, king-queen, singleton or void — the opponents can't take two quick tricks) in spades and slam interest. Partner shows an own control or stops in 4♥.` })
    }
    // Öppnarens EGEN färg är ingen ny färg (#196: 1♦–1♠–2♠–3♦) — samma utgångsförsök.
    if (cb.strain === open.strain) return N({ sv: `${B(cb)} — utgångsförsök efter partnerns höjning: visar värden i ${name}, ${NAME[resp.strain]} är trumf. Krav.`, en: `${BE(cb)} — game try after partner's raise: shows values in ${nameEn}, ${NAME_EN[resp.strain]} are trumps. Forcing.` }, 'krav-1-rond')
    return N({ sv: `${B(cb)} — ny färg efter partnerns höjning: utgångsförsök som visar värden i ${name}. Krav.`, en: `${BE(cb)} — new suit after partner's raise: a game try showing values in ${nameEn}. Forcing.` }, 'krav-1-rond')
  }
  if (reb.strain !== 'NT' && cb.strain === reb.strain && reb.strain !== open.strain) {
    // Höjning av öppnarens andra färg (§6.6-stegen). Motorn spelar den billigaste
    // höjningen som ej krav även efter en reverse (boken säger krav — noterat 2026-09-04).
    if (cb.level === minLevelOver(reb, cb.strain)) return R('höjning', { sv: `${B(cb)} — höjer partnerns ${name}: 4+ stöd, under 10 stödpoäng. Ej krav.`, en: `${BE(cb)} — raises partner's ${nameEn}: 4+ support, under 10 support points. Non-forcing.` })
    return R('hopphöjning (inbjudan)', { sv: `${B(cb)} — hopphöjning av partnerns ${name}: 4+ stöd, 10–12 stödpoäng. Inbjudan.`, en: `${BE(cb)} — jump raise of partner's ${nameEn}: 4+ support, 10–12 support points. Invitational.` })
  }
  // Öppnaren hoppade i egen LÅGFÄRG (1m–1M–3m: 16–18, 6+); svararens 4m
  // (ägarbeslut 2026-10-07): träff i trumf och föredrar färgen före sang —
  // utgångskrav, kontrollbuden kommer efter. Inte preferens, inte inbjudan.
  if (isMinor(open.strain) && reb.strain === open.strain && reb.level === 3 && resp.level === 1 && resp.strain !== 'NT' && cb.strain === open.strain && cb.level === 4) {
    return R('sätter trumfen (krav)', { sv: `${B(cb)} — 3+ stöd i partnerns ${name} och föredrar färgen före sang mot visade 16–18 med sex kort. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons), sedan essfråga eller 5${SYMBOL[cb.strain]}.`, en: `${BE(cb)} — 3+ support for partner's ${nameEn} and prefers the suit to notrump opposite the 16–18 shown with six cards. Sets trumps, game forcing: partner shows the cheapest control (ace, king-queen, singleton or void), then an ace ask or 5${SYMBOL[cb.strain]}.` }, 'utgangskrav')
  }
  if (cb.strain === open.strain) {
    if (cb.level === minLevelOver(reb, cb.strain)) return R('preferens', { sv: `${B(cb)} — preferens till partnerns ${name} (oftast 2–3 kort), svag hand. Ej krav.`, en: `${BE(cb)} — preference to partner's ${nameEn} (usually 2–3 cards), weak hand. Non-forcing.` })
    return R('inbjudan (limithöjning)', { sv: `${B(cb)} — hopp till ${name}: stöd och inbjudan (10–12).`, en: `${BE(cb)} — jump in ${nameEn}: support and invitational (10–12).` })
  }
  if (cb.strain === resp.strain) {
    if (cb.level === minLevelOver(reb, cb.strain)) {
      // 1♥–1♠–2♥–2♠ (ägarens struktur 2026-09-28, §5.2): 5+ spader, 10+ hp,
      // semi-forcing — öppnaren passar bara med 12–13 och högst två spader.
      if (isMajor(open.strain) && reb.strain === open.strain && reb.level === 2 && isMajor(cb.strain)) {
        return R('rebjuden färg (semi-forcing)', { sv: `${B(cb)} — rebjuder ${name}: 5+ kort, 10+ hp. Semi-forcing — öppnaren passar bara med minimum (12–13) och högst två ${name}; med tre stöd 3${SYMBOL[cb.strain]}/4${SYMBOL[cb.strain]}, med 14–15 och två kort 3${SYMBOL[open.strain]}.`, en: `${BE(cb)} — rebids ${nameEn}: 5+ cards, 10+ HCP. Semi-forcing — opener passes only with a minimum (12–13) and at most two ${nameEn}; with three-card support 3${SYMBOL[cb.strain]}/4${SYMBOL[cb.strain]}, with 14–15 and two cards 3${SYMBOL[open.strain]}.` })
      }
      return R('rebjuden färg', { sv: `${B(cb)} — rebjuder ${name}: 6+ kort, högst ~10 hp. Öppnaren får passa.`, en: `${BE(cb)} — rebids ${nameEn}: 6+ cards, at most ~10 HCP. Opener may pass.` })
    }
    return R('rebjuden färg (inbjudan)', { sv: `${B(cb)} — hoppinvit i egen ${name}: 6+ kort, 11–12 hp. Inbjudan.`, en: `${BE(cb)} — jump invitation in own ${nameEn}: 6+ cards, 11–12 HCP. Invitational.` })
  }
  // Ny färg (ej fjärde färg / NMF).
  if (isJumpOver(reb, cb)) return R('hoppskift', { sv: `${B(cb)} — hoppskift av svararen: 5+ ${name}, utgångskrav.`, en: `${BE(cb)} — jump shift by responder: 5+ ${nameEn}, game forcing.` })
  // Passad hand kan inte ha utgångskrav (felrapport #190, ägarbeslut 2026-12-23,
  // §5.2): dess nya färg i andra ronden är naturlig och ej krav — öppnaren passar.
  if (u.responderPassed) return R(NY_FARG_PASSAD, { sv: `${B(cb)} — ny färg från passad hand: naturligt, lång ${name} (5+ kort). Ej krav — öppnaren passar med två eller fler kort i färgen.`, en: `${BE(cb)} — new suit from a passed hand: natural, long ${nameEn} (5+ cards). Non-forcing — opener passes with two or more cards in the suit.` }, 'ej-krav')
  return R('ny färg (krav)', { sv: `${B(cb)} — ny färg av svararen: naturligt, 4+ ${name}. Krav 1 rond.`, en: `${BE(cb)} — new suit by responder: natural, 4+ ${nameEn}. Forcing one round.` })
}

/** Öppnarens tredje bud efter 1x–1y–z–w. */
function openerThirdAfterOneLevel(_seat: Seat, cb: ParsedBid, u: Undisturbed, _prior: ResolvedCall[]): CallInterpretation | null {
  const [open, resp, reb, w] = u.bids.map((x) => x.cb)
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — places the game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
  if (isPassedHandNewMinor(u, w) && cb.level === 2 && cb.strain === resp.strain) {
    return R('preferens (passad hands lågfärg)', { sv: `${B(cb)} — väljer partnerns ${name}: 3+ kort. Partnern (passad hand) visade 5+ ${name} och 4+ ${NAME[w.strain]}; till spel.`, en: `${BE(cb)} — chooses partner's ${nameEn}: 3+ cards. Partner (passed hand) showed 5+ ${nameEn} and 4+ ${NAME_EN[w.strain]}; to play.` })
  }
  if (isNMF(u, w)) {
    if (cb.strain === resp.strain) return R('svar på New Minor Forcing', { sv: `${B(cb)} — svar på NMF: 3-korts stöd i partnerns ${name}${cb.level === 2 ? ' (minimum)' : ' (maximum)'}. Utgångskravet står.`, en: `${BE(cb)} — answer to NMF: 3-card support for partner's ${nameEn}${cb.level === 2 ? ' (minimum)' : ' (maximum)'}. The game force stands.` })
    if (cb.strain === 'NT') return R('svar på New Minor Forcing', { sv: `${B(cb)} — svar på NMF: stopp i den objudna färgen, inget stöd${cb.level === 2 ? ' (minimum)' : ' (maximum)'}. Utgångskravet står.`, en: `${BE(cb)} — answer to NMF: stopper in the unbid suit, no support${cb.level === 2 ? ' (minimum)' : ' (maximum)'}. The game force stands.` })
    if (cb.strain === w.strain) return R('svar på New Minor Forcing', { sv: `${B(cb)} — svar på NMF: 4 kort i ${name}. Utgångskravet står.`, en: `${BE(cb)} — answer to NMF: 4 cards in ${nameEn}. The game force stands.` })
    if (cb.strain === open.strain) return R('svar på New Minor Forcing', { sv: `${B(cb)} — svar på NMF: inget av det efterfrågade, rebjuder egen ${name}. Utgångskravet står.`, en: `${BE(cb)} — answer to NMF: none of what was asked for, rebids own ${nameEn}. The game force stands.` })
    return R('svar på New Minor Forcing', { sv: `${B(cb)} — svar på NMF: 4-korts ${name} (jagar 4-4). Utgångskravet står.`, en: `${BE(cb)} — answer to NMF: 4-card ${nameEn} (looking for 4-4). The game force stands.` })
  }
  if (isFourthSuit(u, w)) {
    if (cb.strain === resp.strain) return R('svar på fjärde färg', { sv: `${B(cb)} — svar på fjärde färg: 3-korts stöd i partnerns ${name}. Utgångskravet står.`, en: `${BE(cb)} — answer to fourth suit forcing: 3-card support for partner's ${nameEn}. The game force stands.` }, 'utgangskrav')
    if (cb.strain === 'NT') return R('svar på fjärde färg', { sv: `${B(cb)} — svar på fjärde färg: stopp i ${NAME[w.strain]}.`, en: `${BE(cb)} — answer to fourth suit forcing: stopper in ${NAME_EN[w.strain]}.` }, below(cb, 'utgangskrav'))
    return R('svar på fjärde färg', { sv: `${B(cb)} — svar på fjärde färg: ${cb.strain === w.strain ? `4 kort i ${name}` : `extra längd i ${name}`}. Utgångskravet står.`, en: `${BE(cb)} — answer to fourth suit forcing: ${cb.strain === w.strain ? `4 cards in ${nameEn}` : `extra length in ${nameEn}`}. The game force stands.` }, 'utgangskrav')
  }
  // Efter partnerns semi-forcing 2♠ (1♥–1♠–2♥–2♠; ägarens struktur 2026-09-28):
  // 3♠ = tre spader med minimum, 3♥ = två spader men 14–15 (6+ hjärter), 4♠ = utgång (ovan).
  if (isMajor(open.strain) && reb.strain === open.strain && reb.level === 2 && w.strain === resp.strain && isMajor(resp.strain) && w.level === 2) {
    if (cb.strain === resp.strain && cb.level === 3) return R('rebid: stöd', { sv: `${B(cb)} — tre ${name} mot partnerns semi-forcing 2${SYMBOL[resp.strain]}, minimum (12–13). Ej krav — partnern bjuder 4${SYMBOL[resp.strain]} med 12.`, en: `${BE(cb)} — three ${nameEn} opposite partner's semi-forcing 2${SYMBOL[resp.strain]}, minimum (12–13). Non-forcing — partner bids 4${SYMBOL[resp.strain]} with 12.` })
    if (cb.strain === open.strain && cb.level === 3) return R('rebid: egen färg (inbjudan)', { sv: `${B(cb)} — 6+ ${name} och 14–15 mot partnerns semi-forcing 2${SYMBOL[resp.strain]} (högst två ${NAME[resp.strain]}). Inbjudan.`, en: `${BE(cb)} — 6+ ${nameEn} and 14–15 opposite partner's semi-forcing 2${SYMBOL[resp.strain]} (at most two ${NAME_EN[resp.strain]}). Invitational.` })
  }
  // Svar på partnerns utgångsförsök efter min höjning av hens HÖGFÄRG (1x–1M–2M–3y,
  // ägarbeslut 2026-12-26, #196): högfärgen är trumf. 3M avböjer, 4M antar (ovan),
  // och ett färgbud däremellan antar försöket OCH visar en kontroll.
  if (isMajor(resp.strain) && same(reb, 2, resp.strain) && w.level === 3 && w.strain !== 'NT' && w.strain !== resp.strain) {
    const M = resp.strain
    if (same(cb, 3, M)) return N({ sv: `${B(cb)} — avböjer utgångsförsöket: minimum. Avslut.`, en: `${BE(cb)} — declines the game try: minimum. Sign-off.` }, 'avslut')
    if (cb.strain !== 'NT' && cb.strain !== M && bidRank(cb) > bidRank({ level: 3, strain: M }) && bidRank(cb) < bidRank({ level: 4, strain: M })) {
      return R('cue-bid', { sv: `Kontrollbud ${B(cb)} — antar utgångsförsöket; ${NAME[M]} är trumf, så budet visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name}. Partnern visar en egen kontroll, frågar med 4 sang eller stannar i 4${SYMBOL[M]}.`, en: `Control bid ${BE(cb)} — accepts the game try; ${NAME_EN[M]} are trumps, so the bid shows a control (ace, king-queen, singleton or void — the opponents can't take two quick tricks) in ${nameEn}. Partner shows an own control, asks with 4NT or stops in 4${SYMBOL[M]}.` })
    }
  }
  const invite = same(w, 2, 'NT') || (w.strain !== 'NT' && isJumpOver(reb, w) && (w.strain === reb.strain || w.strain === open.strain || w.strain === resp.strain))
  if (invite) return R('rebid: stanna', { sv: `${B(cb)} — avböjer inbjudan, stannar under utgång.`, en: `${BE(cb)} — declines the invitation, stops below game.` })
  if (w.strain !== 'NT' && w.strain !== open.strain && w.strain !== resp.strain && w.strain !== reb.strain) {
    // Svararens nya färg (krav 1 rond) — öppnaren beskriver.
    return N({ sv: `${B(cb)} — beskriver handen efter partnerns nya färg${cb.strain === 'NT' ? ' (stopp i den objudna färgen)' : ` (${name})`}.`, en: `${BE(cb)} — describes the hand after partner's new suit${cb.strain === 'NT' ? ' (stopper in the unbid suit)' : ` (${nameEn})`}.` }, 'ej-krav')
  }
  if (w.strain === open.strain && w.level === minLevelOver(reb, w.strain)) {
    return N({ sv: `${B(cb)} — fortsätter efter partnerns preferens: extra styrka, inbjudan.`, en: `${BE(cb)} — continues after partner's preference: extra strength, invitational.` }, 'inbjudan')
  }
  return N({ sv: `${B(cb)} — naturlig fortsättning.`, en: `${BE(cb)} — natural continuation.` }, 'ej-krav')
}

/** Sena bud (n ≥ 4) i ostörda auktioner utanför de namngivna sekvenserna. */
function lateUndisturbed(seat: Seat, cb: ParsedBid, u: Undisturbed, prior: ResolvedCall[]): CallInterpretation | null {
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — places the game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
  if (gameForced(u, seat, prior)) return N({ sv: `${B(cb)} — naturligt; utgångskravet står.`, en: `${BE(cb)} — natural; the game force stands.` }, 'utgangskrav')
  const last = u.bids[u.bids.length - 1].cb
  const partnerInvited = same(last, 2, 'NT') || (u.bids.length >= 2 && last.strain !== 'NT' && isJumpOver(u.bids[u.bids.length - 2].cb, last))
  if (partnerInvited) return R('rebid: stanna', { sv: `${B(cb)} — avböjer inbjudan, stannar under utgång.`, en: `${BE(cb)} — declines the invitation, stops below game.` })
  return null
}

// ---- Svaga tvåor (§4.5) och spärrar (§4.6) ---------------------------------

function afterWeakTwo(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const W = b[0].cb.strain
  const wname = NAME[W]
  const wnameEn = NAME_EN[W]
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (n === 1 && !isOpener) {
    if (same(cb, 2, 'NT')) return R('Ogust', { sv: `2 sang — Ogust: konstgjord fråga om styrka och färgkvalitet (svar 3♣ = min/dålig, 3♦ = min/bra, 3♥ = max/dålig, 3♠ = max/bra, 3NT = max/utmärkt). Krav. Säger inget om sang.`, en: `2NT — Ogust: artificial ask about strength and suit quality (answers 3♣ = min/poor, 3♦ = min/good, 3♥ = max/poor, 3♠ = max/good, 3NT = max/excellent). Forcing. Says nothing about notrump.` })
    if (cb.strain === W) return isGameLevel(cb) ? R('spärr till utgång', { sv: `${B(cb)} — höjer spärren till utgång: stöd, till spel (tvetydig för motståndarna).`, en: `${BE(cb)} — raises the preempt to game: support, to play (ambiguous for the opponents).` }) : R('spärrhöjning', { sv: `${B(cb)} — spärrhöjning: stöd, höjer trycket. Ej inbjudan, avslut.`, en: `${BE(cb)} — preemptive raise: support, raises the pressure. Not an invitation, sign-off.` })
    if (same(cb, 4, 'NT')) return R('1430 RKC', { sv: `4 sang — essfråga (1430 RKC) med ${wname} som trumf. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`, en: `4NT — ace ask (1430 RKC) with ${wnameEn} as trumps. Partner answers in steps: 5♣ = 1/4 keycards, 5♦ = 0/3, 5♥ = 2 without the trump queen, 5♠ = 2 with.` })
    if (same(cb, 3, 'NT')) return R('3NT till spel', { sv: `3 sang — till spel, räknar med 9 stick.`, en: `3NT — to play, counting on 9 tricks.` })
    if (cb.strain !== 'NT' && !isGameLevel(cb)) return R('ny färg (krav)', { sv: `${B(cb)} — naturligt, 5+ ${name}. Krav 1 rond.`, en: `${BE(cb)} — natural, 5+ ${nameEn}. Forcing one round.` })
    if (isGameLevel(cb)) return N({ sv: `${B(cb)} — till spel i ${name}.`, en: `${BE(cb)} — to play in ${nameEn}.` }, 'avslut')
    return null
  }
  const resp = b[1].cb
  if (n === 2 && isOpener) {
    if (same(resp, 2, 'NT')) {
      const svar: Record<string, [string, string]> = {
        '3C': ['Ogust: min/dålig', 'minimum (6–8 hp), dålig färg (1 topphonnör)'],
        '3D': ['Ogust: min/bra', 'minimum (6–8 hp), bra färg (2 topphonnörer)'],
        '3H': ['Ogust: max/dålig', 'maximum (9–11 hp), dålig färg (1 topphonnör)'],
        '3S': ['Ogust: max/bra', 'maximum (9–11 hp), bra färg (2 topphonnörer)'],
        '3NT': ['Ogust: max/utmärkt', 'maximum (9–11 hp), utmärkt färg (alla tre topphonnörerna)'],
      }
      const s = svar[`${cb.level}${cb.strain}`]
      const svarEn: Record<string, string> = {
        '3C': 'minimum (6–8 HCP), poor suit (1 top honor)',
        '3D': 'minimum (6–8 HCP), good suit (2 top honors)',
        '3H': 'maximum (9–11 HCP), poor suit (1 top honor)',
        '3S': 'maximum (9–11 HCP), good suit (2 top honors)',
        '3NT': 'maximum (9–11 HCP), excellent suit (all three top honors)',
      }
      const sEn = svarEn[`${cb.level}${cb.strain}`]
      if (s) return R(s[0], { sv: `${B(cb)} — svar på Ogust: ${s[1]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`, en: `${BE(cb)} — answer to Ogust: ${sEn}. Says nothing about ${cb.strain === 'NT' ? 'notrump' : nameEn}.` })
      return null
    }
    if (resp.strain !== 'NT' && resp.strain !== W && !isGameLevel(resp)) {
      if (cb.strain === resp.strain) return R('rebid: stöd', { sv: `${B(cb)} — stöd i partnerns ${name}.`, en: `${BE(cb)} — support for partner's ${nameEn}.` }, below(cb, 'ej-krav'))
      if (cb.strain === W) return R('rebid: egen färg', { sv: `${B(cb)} — rebjuder ${wname}: minimum, ingen fit. Ej krav.`, en: `${BE(cb)} — rebids ${wnameEn}: minimum, no fit. Non-forcing.` })
      if (cb.strain === 'NT') return N({ sv: `${B(cb)} — sang: stopp och maximum.`, en: `${BE(cb)} — notrump: stopper and maximum.` }, below(cb, 'ej-krav'))
      return R('rebid: feature', { sv: `${B(cb)} — feature: sidohonnör i ${name}, maximum. Ej krav.`, en: `${BE(cb)} — feature: side honor in ${nameEn}, maximum. Non-forcing.` })
    }
    return null
  }
  if (n === 3 && !isOpener) {
    if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`, en: `${BE(cb)} — places the game${cb.strain === 'NT' ? ' in notrump' : ` in ${nameEn}`}.` })
    return R('svararens signoff', { sv: `${B(cb)} — signoff: ingen utgång, stannar i ${name}.`, en: `${BE(cb)} — sign-off: no game, stops in ${nameEn}.` })
  }
  if (n >= 4 && isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången.`, en: `${BE(cb)} — places the game.` })
  return null
}

function afterPreempt(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const P = b[0].cb.strain
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  const nameEn = NAME_EN[cb.strain]
  if (n === 1 && !isOpener) {
    if (cb.strain === P) return isGameLevel(cb) ? R('höjning till utgång', { sv: `${B(cb)} — höjer spärren till utgång: stöd, till spel.`, en: `${BE(cb)} — raises the preempt to game: support, to play.` }) : R('spärrhöjning', { sv: `${B(cb)} — spärrhöjning: höjer trycket. Avslut.`, en: `${BE(cb)} — preemptive raise: raises the pressure. Sign-off.` })
    if (same(cb, 4, 'NT')) return R('1430 RKC', { sv: `4 sang — essfråga (1430 RKC) med ${NAME[P]} som trumf: stor fit-hand mot spärren. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`, en: `4NT — ace ask (1430 RKC) with ${NAME_EN[P]} as trumps: big fit hand opposite the preempt. Partner answers in steps: 5♣ = 1/4 keycards, 5♦ = 0/3, 5♥ = 2 without the trump queen, 5♠ = 2 with.` })
    if (same(cb, 3, 'NT')) return N({ sv: `3 sang — till spel: stopp i sidofärgerna, räknar med 9 stick.`, en: `3NT — to play: stoppers in the side suits, counting on 9 tricks.` }, 'avslut')
    if (cb.strain !== 'NT' && !isGameLevel(cb)) return R('ny färg (krav)', { sv: `${B(cb)} — naturligt, 5+ ${name}. Krav 1 rond.`, en: `${BE(cb)} — natural, 5+ ${nameEn}. Forcing one round.` })
    if (isGameLevel(cb)) return N({ sv: `${B(cb)} — till spel i ${name}.`, en: `${BE(cb)} — to play in ${nameEn}.` }, 'avslut')
    return null
  }
  const resp = b[1].cb
  if (n === 2 && isOpener && resp.strain !== 'NT' && resp.strain !== P) {
    if (cb.strain === resp.strain) return R('rebid: stöd', { sv: `${B(cb)} — stöd i partnerns ${name}.`, en: `${BE(cb)} — support for partner's ${nameEn}.` }, below(cb, 'ej-krav'))
    if (cb.strain === P) return R('rebid: egen färg', { sv: `${B(cb)} — rebjuder spärrfärgen: minimum, ingen fit. Ej krav.`, en: `${BE(cb)} — rebids the preempt suit: minimum, no fit. Non-forcing.` })
    if (cb.strain === 'NT') return N({ sv: `${B(cb)} — sang: maximum med stopp.`, en: `${BE(cb)} — notrump: maximum with a stopper.` }, below(cb, 'ej-krav'))
    return R('rebid: feature', { sv: `${B(cb)} — feature: sidohonnör i ${name}, maximum. Ej krav.`, en: `${BE(cb)} — feature: side honor in ${nameEn}, maximum. Non-forcing.` })
  }
  if (n >= 3 && !isOpener) {
    if (isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången.`, en: `${BE(cb)} — places the game.` })
    return R('svararens signoff', { sv: `${B(cb)} — signoff under utgång.`, en: `${BE(cb)} — sign-off below game.` })
  }
  if (n >= 3 && isGameLevel(cb)) return R('utgång', { sv: `${B(cb)} — placerar utgången.`, en: `${BE(cb)} — places the game.` })
  return null
}

/**
 * Efter Gambling 3NT (§3.1, 2026-09-14): svararens pass-eller-rätta (4♣/5♣),
 * naturliga 4M, kvantitativa 4NT — och öppnarens rättelse till ruter.
 */
function afterGambling3NT(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const isOpener = seat === u.opener
  if (n === 1 && !isOpener) {
    if (same(cb, 4, 'C')) return R('Gambling: 4♣ pass eller rätta', { sv: `4♣ — pass eller rätta: saknar håll för 3 sang. Öppnaren passar med klöver, rättar till 4♦ med ruter. Säger inget om klöver.`, en: `4♣ — pass or correct: lacks stoppers for 3NT. Opener passes with clubs, corrects to 4♦ with diamonds. Says nothing about clubs.` })
    if (same(cb, 5, 'C')) return R('Gambling: 5♣ pass eller rätta', { sv: `5♣ — pass eller rätta på utgångsnivå: utgångsvärden och stöd i båda lågfärgerna men hål för 3 sang. Öppnaren passar med klöver, rättar till 5♦ med ruter.`, en: `5♣ — pass or correct at game level: game values and support for both minors but a hole for 3NT. Opener passes with clubs, corrects to 5♦ with diamonds.` })
    if (cb.level === 4 && isMajor(cb.strain)) return R('Gambling: 4M till spel', { sv: `${B(cb)} — naturligt: bra 6+ ${NAME[cb.strain]}, till spel.`, en: `${BE(cb)} — natural: good 6+ ${NAME_EN[cb.strain]}, to play.` })
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', { sv: `4 sang — kvantitativ slaminbjudan över Gambling 3 sang (öppnarens svarsschema byggs senare).`, en: `4NT — quantitative slam invitation over Gambling 3NT (opener's answer scheme will be built later).` })
    if (same(cb, 4, 'D')) return N({ sv: `4♦ — inte definierat över Gambling 3 sang i systemet ännu (slamfrågan byggs senare).`, en: `4♦ — not yet defined over Gambling 3NT in the system (the slam ask will be built later).` })
    return null
  }
  if (n === 2 && isOpener) {
    const resp = b[1].cb
    if (resp.strain === 'C' && cb.strain === 'D' && cb.level === resp.level) return R('Gambling: rättelse', { sv: `${B(cb)} — rättelse: lågfärgen är ruter, till spel.`, en: `${BE(cb)} — correction: the minor is diamonds, to play.` })
    return null
  }
  return null
}

/** Sista utväg: gör regelnamnet läsbart om budet saknar egen förklaringstext. */
function describeRule(rule: string): string {
  // Rubriken på det aktiva språket (svenska = regelnamnet självt).
  const rubrik = regelRubrik(rule)
  return `${rubrik.charAt(0).toUpperCase()}${rubrik.slice(1)}.`
}
