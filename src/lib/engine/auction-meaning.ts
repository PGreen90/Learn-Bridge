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
import type { ResolvedCall } from '../bidding'
import { forcingOf, isAlertRule, ruleInfo } from './rules'
import { PUPPET } from './responses-2nt'
import { LÅGFÄRGSKRAV, LÅGFÄRGSKRAV_SVAR } from './responses-nt'
import { senCueLage } from './sen-cue-continuations'
import { inklivEfter2cSvar, konstgjordaSangsvar, sangEfterNegativX, sangsvarXSomPass, stord2cSomOstord } from './stort-som-ostort'
import { cueRaiseSequenceIn, cueRaiseSteg } from './cue-raise-sequence'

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
    return { ...d, text: call.explanation?.trim() || d.text, alert: isAlertRule(d.rule), källa: 'härledd' }
  }

  // (1) Motorn satte en regel → använd dess förklaring + kravnivå (säker).
  if (call.rule) {
    const info = ruleInfo(call.rule)
    const text = call.explanation?.trim() || describeRule(call.rule)
    return { rule: call.rule, text, confidence: 'säker', forcing: info.forcing, alert: info.alert, källa: 'regel' }
  }

  // (2) Härledning ur auktionen.
  const d = deriveMeaning(call, prior)
  return { ...d, alert: isAlertRule(d.rule), källa: 'härledd' }
}

/**
 * SYSTEMS ON EFTER VÅRT 1NT I KONKURRENS (ägarens spec 2026-09-18, §7.5,
 * docs/1nt-systems-on-plan.md). Vårt 1NT har störts av ETT bud i direkt sits (X
 * eller ett 2-lägesbud) och motståndarna är därefter tysta. Specialfallen tolkas
 * uttryckligen (stulet bud, värde-X över 2♥/2♠, överföring på 3-läget, sang med
 * stopp, straff-X i andra ronden, återöppningen). Allt annat VIRTUALISERAS:
 * deras bud → pass, stulet X → budet det stal, och den vanliga tolkaren läser
 * auktionen som ostörd — det är precis vad "systems on" betyder.
 */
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
  const overMajor = inter.bid === '2H' || inter.bid === '2S'
  const annan = inter.bid === '2H' ? 'S' : 'H'

  // Straff-X i andra ronden: svararen passade inklivet först.
  if (call.bid === 'X' && call.seat === responder && rest[0]?.seat === responder && rest[0].bid === 'P') {
    return R('straff-X (andra ronden)', `Dubbling (straff) — jag passade deras inkliv över vårt 1 sang med värden (8+ hp) och dubblar nu när budgivningen kommit tillbaka.`)
  }
  if (rest.some((c) => SIDE[c.seat] !== SIDE[open.seat] && c.bid !== 'P')) return null // de bjöd vidare → övriga lager

  // --- Svararens FÖRSTA bud -------------------------------------------------
  if (call.seat === responder && rest.length === 0) {
    if (call.bid === 'X') {
      if (inter.bid === '2C') return R('stulet bud: Stayman', `Dubbling = Stayman (stulet bud) — motståndaren bjöd 2♣ som jag ville bjuda; frågar efter partnerns 4-korts högfärg. Inte straff.`)
      if (inter.bid === '2D') return R('stulet bud: överföring', `Dubbling = överföring till hjärter (stulet bud) — motståndaren bjöd 2♦ som jag ville bjuda; visar 5+ hjärter, partnern bjuder 2♥. Inte straff.`)
      if (overMajor) return R('värde-X med högfärg (stört 1NT)', `Dubbling — värden (8+ hp) och en fyrkorts ${NAME[annan]}; partnern svarar ${NAME[annan]} med fit, annars sang. Inte straff.`)
      return null
    }
    if (call.bid === 'XX') return R('straff/värden', `Redubbling — värden (8+ hp), jämn hand: vi äger given mitt emot 15–17.`)
    const cb = parseBid(call.bid)
    if (!cb) return null
    if (overMajor && cb.level === 3 && (cb.strain === 'D' || cb.strain === 'H')) {
      const target = cb.strain === 'D' ? 'hjärter' : 'spader'
      return R('överföring på 3-läget (stört 1NT)', `3${SYMBOL[cb.strain]} — överföring till ${target}: 5+ ${target} och 8+ hp (2-lägesöverföringen gick förlorad under deras ${their}); partnern bjuder 3 ${target}. Säger inget om ${NAME[cb.strain]}.`)
    }
    if (inter.bid !== 'X' && cb.strain === 'NT' && cb.level === 2) return R('2NT inbjudan', `2 sang — inbjudan: 8–9 hp, jämn hand med trolig stopp i deras färg.`)
    if (inter.bid !== 'X' && cb.strain === 'NT' && cb.level === 3) return R('3NT till spel', `3 sang — till spel: 10+ hp, jämn hand med trolig stopp i deras färg.`)
  }

  // --- Öppnarens återöppning: svararen passade, inkliv passat runt ------------
  if (call.seat === open.seat && rest.length === 2 && rest.every((c) => c.bid === 'P')) {
    const cb = parseBid(call.bid)
    if (cb && cb.level === 2 && isMajor(cb.strain)) {
      return R('återöppning med högfärg (1NT)', `2${SYMBOL[cb.strain]} — återöppning: 5+ ${NAME[cb.strain]} i 1 sang-handen, till spel (partnern passade deras inkliv).`)
    }
    return null
  }

  // --- Öppnarens svar på de två nya svarsbuden --------------------------------
  const resp = rest[0]
  if (resp && resp.seat === responder && call.seat === open.seat && rest.length === 2) {
    const cb = parseBid(call.bid)
    if (cb && resp.bid === 'X' && overMajor) {
      if (cb.strain === annan) return R('svar på värde-X (stört 1NT)', `${cb.level}${SYMBOL[cb.strain]} — fit: fyrkorts ${NAME[annan]} mitt emot partnerns visade fyra (lägsta nivå; säger inget om styrkan — partnern placerar).`)
      if (cb.strain === 'NT') return R('svar på värde-X (stört 1NT)', `${cb.level} sang — ingen fit i ${NAME[annan]}: ${cb.level === 2 ? 'minimum' : 'maximum'}; partnern placerar.`)
    }
    if (cb && overMajor && (resp.bid === '3D' || resp.bid === '3H') && cb.level === 3) {
      return R('fullföljd överföring (3-läget)', `3${SYMBOL[cb.strain]} — fullföljer partnerns överföring (säger inget om egen längd eller styrka; partnern avgör nivån).`)
    }
  }

  // --- Allt annat: läs auktionen som OSTÖRD (systems on) ----------------------
  const stolen = inter.bid === '2C' || inter.bid === '2D' ? inter.bid : null
  if (resp && resp.seat === responder && resp.bid === 'X' && !stolen) return null // värde-X-vägens senare bud: övriga lager
  if (overMajor && resp && (resp.bid === '3D' || resp.bid === '3H')) return null // 3-lägesöverföringens senare bud
  const virtuell = prior.map((c, k) => {
    if (k === i + 1) return { ...c, bid: 'P' as Bid, rule: undefined }
    if (k === i + 2 && c.bid === 'X' && stolen) return { ...c, bid: stolen as Bid, rule: undefined }
    return c
  })
  if (call.bid === 'X' || call.bid === 'XX') return null
  const d = deriveUndisturbed(call, virtuell)
  return { ...d, text: `${d.text} (Systems on: deras ${their} över vårt 1 sang ändrar inte systemet.)` }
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
    if (call.bid === 'P') return R('pass', `Pass — ingen plikt att tävla över deras ${their}: högst två kort i partnerns ${NAME[M]} (eller minimum när deras bud tagit 3-läget).`)
    if (!cb || cb.strain !== M) return null
    if (cb.level === 4) return R('störd överföring: utgång', `4${SYMBOL[M]} — utgång: 3–4 korts stöd i partnerns ${NAME[M]} och 16+ med fördelning (oskyddade honnörer i deras färg räknas bort).`)
    return R('störd överföring: tävlar', `${cb.level}${SYMBOL[M]} — tävlar över deras ${their}: 3–4 korts stöd i partnerns ${NAME[M]}, under 16 med fördelning. Ingen inbjudan — partnern går till utgång med 8+ hp (eller 10+ med fördelning), annars pass.`)
  }
  // Svararens tur när budet kommit tillbaka: [öppnarens bud, pass].
  if (call.seat === PARTNER[open.seat] && rest.length === 2 && rest[0].seat === open.seat && rest[1].bid === 'P') {
    const ocb = parseBid(rest[0].bid)
    const tavlade = !!ocb && ocb.strain === M && ocb.level < 4
    if (call.bid === 'P' && tavlade) return R('svararens pass', `Pass — överföringen var till spel: under 8 hp och under 10 med fördelning.`)
    if (cb && cb.strain === M && cb.level === 4) {
      return tavlade
        ? R('störd överföring: till utgång', `4${SYMBOL[M]} — till utgång: partnern visade 3–4 korts stöd, och jag har 8+ hp eller 10+ med fördelning.`)
        : rest[0].bid === 'P' ? R('störd överföring: till utgång', `4${SYMBOL[M]} — till utgång på egen färg: 6+ ${NAME[M]} och 8+ hp eller 10+ med fördelning (partnern passade = högst två kort).`) : null
    }
    if (call.bid === '3NT' && rest[0].bid === 'P') {
      return R('störd överföring: till utgång', `3 sang — till utgång: exakt fem ${NAME[M]} och 8+ hp eller 10+ med fördelning (partnern passade = högst två kort i ${NAME[M]}).`)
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
    if (cb.strain === T && cb.level === 3) return R('advance Michaels: cue (utgångsintresse)', b(3, T) + ' — cue: utgångsintresse med 8+ hp och 3+ stöd i ' + (overMinor ? 'en av partnerns högfärger' : 'partnerns ' + NAME[M!]) + '. Krav — partnern visar sin styrka (svag: billigaste färgen på lägsta nivå).')
    const fjarde = ['C', 'D', 'H', 'S'].find((st) => st !== T && !(overMinor ? st === 'H' || st === 'S' : st === M || st === 'D'))
    if (cb.strain === fjarde && cb.level <= 3) return R('advance Michaels: egen färg', b(cb.level, cb.strain) + ' — egen färg: sex kort eller fler i ' + NAME[cb.strain] + ' och högst ETT kort i båda partnerns färger. Naturligt, ej krav.')
    if (call.bid === '3NT') return R('advance Michaels: 3NT', '3 sang — avslut: stark jämn hand utan stöd i partnerns högfärg' + (overMinor ? 'er' : '') + ', med stopp i deras ' + NAME[T] + '.')
    if (lag && cb.strain === 'D' && cb.level === 3) return R('advance tvåfärg (preferens)', '3♦ — preferens till partnerns ruter: avslut. Budet är tvingat (partnern får inte passa Michaels) och kan ha 0 poäng.')
    if (visad(cb.strain)) {
      if (cb.level === billigast) return R('advance tvåfärg (preferens)', b(cb.level, cb.strain) + ' — preferens till partnerns ' + NAME[cb.strain] + ' på lägsta nivå: avslut. Budet är tvingat (partnern får inte passa Michaels) och kan ha 0 poäng; med utgångsintresse hade jag cue-bjudit.')
      if (cb.level === billigast + 1 && cb.level < 4) return R('advance Michaels: spärrhöjning', b(cb.level, cb.strain) + ' — spärrhopp: fyrkorts stöd i partnerns ' + NAME[cb.strain] + ' och en svag hand (under 8 hp). Ingen inbjudan.')
      if (cb.level === 4) return R('advance Michaels: utgång', b(4, cb.strain) + ' — utgång: stöd i partnerns ' + NAME[cb.strain] + ' och 12+ hp.')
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
      if (svagt) return R('Michaels: svag efter cue', b(cb.level, cb.strain) + ' — svag Michaels (under 11 hp): billigaste färgen på lägsta nivå som svar på partnerns cue.' + (overMinor ? ' Säger inget om vilken högfärg som är bäst.' : ''))
      return R('Michaels: stark efter cue', b(cb.level, cb.strain) + ' — stark Michaels (11+ hp) som svar på partnerns cue: utgångskrav' + (cb.level === 4 ? ', med egen bärande ' + NAME[cb.strain] : ' — partnern väljer utgång i sin fit') + '.')
    }
    if (lag && ours[0].bid === '3D' && call.bid === 'P') return R('Michaels: passar avslutet', 'Pass — partnerns preferens till ruter var tvingad och kan vara 0 poäng.')
    if (!visad(acb.strain)) return null
    const sparr = acb.level > billigast
    if (call.bid === 'P') return R('Michaels: passar avslutet', sparr ? 'Pass — partnerns hopp var spärr; under 16 hp.' : 'Pass — partnerns preferens var tvingad och kan vara 0 poäng; under 15 hp.')
    if (!cb || cb.strain !== acb.strain) return null
    if (cb.level === 4) return R('Michaels: utgång', sparr ? b(4, cb.strain) + ' — utgång: 16+ hp mot partnerns fyrkorts stöd.' : b(4, cb.strain) + ' — utgång på egen hand: 18+ hp och 5-5 (partnerns preferens kan vara 0 poäng).')
    if (cb.level === acb.level + 1) return R('Michaels: inbjudan', b(cb.level, cb.strain) + ' — inbjudan: 15–17 hp. Partnerns preferens var tvingad (kan vara 0 poäng); hon bjuder utgång med 8+ hp, passar annars.')
    return null
  }
  // Advancerns andra tur.
  if (call.seat === adv && ours.length === 2) {
    const bcb = parseBid(ours[1].bid)
    if (!bcb) return null
    if (advCue && cb && visad(cb.strain)) {
      return cb.level === 4
        ? R('Michaels: utgång efter cue', b(4, cb.strain) + ' — utgång i min fit efter cuen.')
        : R('Michaels: stannar efter cue', b(cb.level, cb.strain) + ' — till spel: partnern visade en svag Michaels, och min fit är ' + NAME[cb.strain] + '.')
    }
    if (advCue && call.bid === 'P') return R('Michaels: stannar efter cue', 'Pass — partnern visade en svag Michaels och budet ligger i min fit.')
    if (!advCue && visad(acb.strain) && bcb.strain === acb.strain && bcb.level === acb.level + 1 && bcb.level < 4) {
      if (call.bid === 'P') return R('Michaels: avböjer inbjudan', 'Pass — avböjer partnerns inbjudan: under 8 hp.')
      if (cb && cb.strain === acb.strain && cb.level === 4) return R('Michaels: accepterar inbjudan', b(4, cb.strain) + ' — accepterar partnerns inbjudan (15–17 hp) med 8+ hp.')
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
        ? R('advance ovanlig 2NT: cue (utgångsintresse)', b(3, T) + ' — cue: utgångsintresse med 8+ hp och 3+ stöd i partnerns hjärter. Krav — partnern visar sin styrka (svag: billigaste färgen på lägsta nivå; 11+ hp: 4♥).')
        : R('advance ovanlig 2NT: cue (utgångsintresse)', b(3, T) + ' — cue: utgångsintresse med 11+ hp och 3+ stöd i en av partnerns lågfärger. Krav — partnern visar sin styrka (svag: 4♣; 11+ hp: 4♦ eller 5 i en sexkortsfärg).')
    }
    if (cb.strain === fjarde && cb.level === 3) return R('advance ovanlig 2NT: egen färg', b(3, cb.strain) + ' — egen färg: sex kort eller fler i ' + NAME[cb.strain] + ' och högst ETT kort i båda partnerns färger. Naturligt, ej krav.')
    if (call.bid === '3NT') return R('advance ovanlig 2NT: 3NT', '3 sang — avslut: 15+ hp utan trekorts stöd i partnerns färger, med stopp i deras ' + NAME[T] + '.')
    if (!visade.includes(cb.strain)) return null
    if (cb.level === 3) return R('advance tvåfärg (preferens)', b(3, cb.strain) + ' — preferens till partnerns ' + NAME[cb.strain] + ' på lägsta nivå: avslut. Budet är tvingat (partnern får inte passa 2 sang) och kan ha 0 poäng; med utgångsintresse hade jag cue-bjudit.')
    if (lag(cb.strain) && cb.level === 4) return R('advance ovanlig 2NT: spärrhöjning', b(4, cb.strain) + ' — spärrhopp: fyrkorts stöd i partnerns ' + NAME[cb.strain] + ' och en svag hand (under 8 hp). Ingen inbjudan.')
    if (lag(cb.strain) && cb.level === 5) return R('advance ovanlig 2NT: utgång', b(5, cb.strain) + ' — utgång: stöd i partnerns ' + NAME[cb.strain] + ' och 12+ hp.')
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
      if (svagt) return R('efter ovanlig 2NT: svag efter cue', b(cb.level, cb.strain) + ' — svag tvåfärgshand (under 11 hp): billigaste färgen på lägsta nivå som svar på partnerns cue. Säger inget om vilken färg som är bäst.')
      return R('efter ovanlig 2NT: stark efter cue', b(cb.level, cb.strain) + ' — stark tvåfärgshand (11+ hp) som svar på partnerns cue: utgångskrav' + (call.bid === '4D' ? ' — partnern väljer utgång i sin fit' : cb.level === 5 ? ', med egen sexkorts ' + NAME[cb.strain] : '') + '.')
    }
    if (!visade.includes(acb.strain)) return null
    const hj = acb.strain === 'H'
    const sparr = !hj && acb.level === 4
    if (call.bid === 'P') return R('efter ovanlig 2NT: passar avslutet', sparr ? 'Pass — partnerns hopp var spärr; under 16 hp.' : 'Pass — partnerns preferens var tvingad och kan vara 0 poäng; under ' + (hj ? '18' : '17') + ' hp.')
    if (!cb || cb.strain !== acb.strain) return null
    if (cb.level === (hj ? 4 : 5)) return R('efter ovanlig 2NT: utgång', sparr ? b(5, cb.strain) + ' — utgång: 16+ hp mot partnerns fyrkorts stöd.' : b(cb.level, cb.strain) + ' — utgång på egen hand: ' + (hj ? '18' : '20') + '+ hp och 5-5 (partnerns preferens kan vara 0 poäng).')
    if (!hj && acb.level === 3 && cb.level === 4) return R('efter ovanlig 2NT: inbjudan', b(4, cb.strain) + ' — inbjudan: 17–19 hp. Partnerns preferens var tvingad (kan vara 0 poäng); hon bjuder utgång med 8+ hp, passar annars.')
    return null
  }
  // Advancerns andra tur.
  if (call.seat === adv && ours.length === 2) {
    const bcb = parseBid(ours[1].bid)
    if (!bcb) return null
    if (advCue && cb && visade.includes(cb.strain)) {
      return cb.level === (cb.strain === 'H' ? 4 : 5)
        ? R('efter ovanlig 2NT: utgång efter cue', b(cb.level, cb.strain) + ' — utgång i min fit efter cuen.')
        : R('efter ovanlig 2NT: stannar efter cue', b(cb.level, cb.strain) + ' — till spel: partnern visade en svag tvåfärgshand, och min fit är ' + NAME[cb.strain] + '.')
    }
    if (advCue && call.bid === 'P') return R('efter ovanlig 2NT: stannar efter cue', 'Pass — budet ligger i min fit.')
    if (!advCue && lag(acb.strain) && visade.includes(acb.strain) && acb.level === 3 && bcb.strain === acb.strain && bcb.level === 4) {
      if (call.bid === 'P') return R('efter ovanlig 2NT: avböjer inbjudan', 'Pass — avböjer partnerns inbjudan: under 8 hp.')
      if (cb && cb.strain === acb.strain && cb.level === 5) return R('efter ovanlig 2NT: accepterar inbjudan', b(5, cb.strain) + ' — accepterar partnerns inbjudan (17–19 hp) med 8+ hp.')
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
  if (call.bid === '3NT') return R('advance hoppinkliv: 3NT', '3 sang — avslut: 15+ hp och stopp i deras ' + NAME[open.cb.strain] + ' mot partnerns svaga hoppinkliv (6+ kort, 6–10 hp).')
  if (cb.strain !== ocb.strain && cb.strain !== open.cb.strain && cb.strain !== 'NT' && cb.level <= 3) {
    return R('advance hoppinkliv: ny färg', cb.level + SYMBOL[cb.strain] + ' — ny färg mot partnerns svaga hoppinkliv: 5+ kort och 15+ hp, utan stopp i deras färg. Naturligt, ej krav — partnern höjer med 3+ stöd.')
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
    return R('sen cue (båda högfärgerna)', cb.level + SYMBOL[cb.strain] + ' — sen cue i öppnarens lågfärg efter deras 1 sang: båda högfärgerna, minst 4-4, och 13+ hp. Krav — partnern får inte passa (preferens på 2-läget; cue med 8+ hp och stöd).')
  }
  const l = senCueLage(prior, call.seat)
  if (!l || l.stort) return null
  const T = l.theirL
  const n = l.ours.length
  if (call.seat === l.adv && n === 0) {
    if (!cb) return null
    if (cb.strain === T && cb.level === 3) return R('advance sen cue: cue (utgångsintresse)', '3' + SYMBOL[T] + ' — cue: utgångsintresse med 8+ hp och 3+ stöd i en av partnerns högfärger. Krav — partnern visar minimum (3♥) eller maximum (3♠).')
    if ((cb.strain === 'H' || cb.strain === 'S') && cb.level === 2) return R('advance sen cue: preferens', '2' + SYMBOL[cb.strain] + ' — preferens till partnerns ' + NAME[cb.strain] + ' på lägsta nivå: avslut. Budet är tvingat (den sena cuen får inte passas) och kan ha 0 poäng; med utgångsintresse hade jag cue-bjudit.')
    return null
  }
  const advCue = l.ours[0]?.bid === '3' + T
  if (call.seat === l.ink && n === 1) {
    if (advCue && call.bid === '3H') return R('sen cue: minimum efter cue', '3♥ — minimum (13–14 hp) som svar på partnerns cue. Säger inget om vilken högfärg som är bäst.')
    if (advCue && call.bid === '3S') return R('sen cue: maximum efter cue', '3♠ — maximum (15+ hp) som svar på partnerns cue: utgångskrav, partnern väljer utgång i sin fit.')
    if (!advCue && call.bid === 'P') return R('sen cue: passar avslutet', 'Pass — partnerns preferens var tvingad och kan vara 0 poäng.')
    return null
  }
  if (call.seat === l.adv && n === 2 && advCue) {
    if (call.bid === 'P') return R('sen cue: stannar efter cue', 'Pass — partnern visade minimum och budet ligger i min fit.')
    if (!cb || (cb.strain !== 'H' && cb.strain !== 'S')) return null
    return cb.level === 4
      ? R('sen cue: utgång efter cue', '4' + SYMBOL[cb.strain] + ' — utgång i min fit efter cuen.')
      : R('sen cue: stannar efter cue', cb.level + SYMBOL[cb.strain] + ' — till spel: partnern visade minimum, och min fit är ' + NAME[cb.strain] + '.')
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
      if (call.bid === '4C') return R('Gerber', `4♣ — Gerber: essfråga över partnerns sang. Partnern svarar 4♦ = 0/4 ess, 4♥ = 1, 4♠ = 2, 4NT = 3. Säger inget om klöver.`)
      if (call.bid === '4NT') return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan över partnerns sang: bjud 6 sang med mer än minimum, passa annars.`)
    }
    if (cb && bud[0]?.bid === '4C' && bud[0].seat === s.dubblaren) {
      const svar = (vad: string, en: string): string | undefined => ({ D: `0 eller 4 ${vad}`, H: `1 ${en}`, S: `2 ${vad}`, NT: `3 ${vad}` } as Record<string, string>)[cb.strain]
      const ess = svar('ess', 'ess')
      if (bud.length === 1 && cb.level === 4 && ess) return R('Gerber', `${B(cb)} — svar på Gerber: ${ess}. Säger inget om ${NAME[cb.strain]}.`)
      if (bud.length === 2 && call.bid === '4NT') return R('Gerber: stannar', `4 sang — stannar efter Gerber-svaret: två ess saknas. Till spel, ingen essfråga.`)
      if (bud.length === 2 && call.bid === '5C') return R('Gerber kungfråga', `5♣ — kungfråga (Gerber) efter ess-svaret. Partnern svarar 5♦ = 0/4 kungar, 5♥ = 1, 5♠ = 2, 5 sang = 3. Säger inget om klöver.`)
      const kungar = svar('kungar', 'kung')
      if (bud.length === 3 && bud[2].bid === '5C' && cb.level === 5 && kungar) return R('Gerber kungfråga', `${B(cb)} — svar på Gerbers kungfråga: ${kungar}. Säger inget om ${NAME[cb.strain]}.`)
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
    return { ...d, text: d.text.replace('8–9 hp', '11–12 hp').replace('16–17 hp', '13–14 hp').replace('15–17', '11–14') }
  }
  return null
}

function deriveMeaning(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation {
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
  const dNamn = NAME[tb.strain]
  const cb = parseBid(call.bid)
  // Öppnarens tur direkt över inklivet.
  if (efter.length === 0 && call.seat === open.seat) {
    if (call.bid === 'P') return R('störd inverterad: pass', `Pass över deras ${their} — KRAV: minimum (12–13) utan stopp i ${dNamn}, utan ny fyrkortsfärg och utan femte ${mNamn}. Frågar partnern: har du stopp bjuder vi sang, annars 3${SYMBOL[m]}.`)
    if (call.bid === 'X') return R('störd inverterad: dubbling', `Dubbling av deras ${their} — inte straff: 14–15 hp utan stopp i ${dNamn}, utan ny fyrkortsfärg och utan femte ${mNamn}. Frågar partnern efter stopp.`)
    if (!cb) return null
    if (cb.strain === 'NT') return R('störd inverterad: sang', cb.level === 2 ? `2 sang — stopp i deras ${dNamn}, 12–15 hp.` : `3 sang — stopp i deras ${dNamn}, 16+ hp.`, cb.level >= 3 ? 'avslut' : undefined)
    if (cb.strain === tb.strain) return cb.level === 3 ? R('störd inverterad: utgångskrav', `3${SYMBOL[tb.strain]} i deras färg — utgångskrav: 16+ hp och 5+ ${mNamn}.`) : null
    if (cb.strain === m) return cb.level === 3 ? R('störd inverterad: minimum', `3${SYMBOL[m]} — fem ${mNamn}, 12–15 hp, ingen stopp i ${dNamn}. Ej krav.`) : null
    const order = ['C', 'D', 'H', 'S']
    const billigast = order.indexOf(cb.strain) > order.indexOf(tb.strain) ? 2 : 3
    if (cb.level > billigast) return R('störd inverterad: kontrollhopp', `Hopp till ${cb.level}${SYMBOL[cb.strain]} — kontrollbud (kort ${NAME[cb.strain]}): 16+ hp och lång ${mNamn}, slamintresse. Sang ser inte ut som slutbudet.`)
    return R('störd inverterad: ny färg', `${cb.level}${SYMBOL[cb.strain]} — naturlig fyrkortsfärg bredvid fem ${mNamn}, ingen stopp i ${dNamn}. Krav en rond.`)
  }
  // Efter öppnarens kontrollhopp: svararens kontrollbud / 5m, öppnarens 5m.
  const hoppCb = efter.length >= 2 ? parseBid(efter[0].bid) : null
  const varHopp = !!hoppCb && hoppCb.strain !== 'NT' && hoppCb.strain !== m && hoppCb.strain !== tb.strain &&
    hoppCb.level > (['C', 'D', 'H', 'S'].indexOf(hoppCb.strain) > ['C', 'D', 'H', 'S'].indexOf(tb.strain) ? 2 : 3)
  if (varHopp && efter[1].bid === 'P' && cb) {
    if (efter.length === 2 && call.seat === PARTNER[open.seat]) {
      if (cb.strain === m && cb.level === 5) return R('svar på kontrollhopp: ingen kontroll', `5${SYMBOL[m]} — ingen kontroll att visa efter partnerns kontrollhopp. Slutbud.`)
      if (cb.strain !== 'NT' && cb.strain !== m && cb.strain !== hoppCb!.strain && (cb.level === 4 || (cb.level === 5 && ['C', 'D', 'H', 'S'].indexOf(cb.strain) < ['C', 'D', 'H', 'S'].indexOf(m)))) {
        return R('svar på kontrollhopp: kontrollbud', `${cb.level}${SYMBOL[cb.strain]} — kontrollbud: ess, kung eller kortfärg i ${NAME[cb.strain]}. Svar på partnerns kontrollhopp, ${mNamn} är trumf.`)
      }
      return null
    }
    if (efter.length === 4 && call.seat === open.seat && efter[3].bid === 'P' && cb.strain === m && cb.level === 5) {
      return R('efter kontrollsvaret: stannar i utgång', `5${SYMBOL[m]} — en färg saknar kontroll, ingen slam. Slutbud.`)
    }
    return null
  }
  // Svararen efter öppnarens nya färg (krav en rond): höjning med fyra kort.
  const e0 = efter.length >= 1 ? parseBid(efter[0].bid) : null
  const nyFärg = !!e0 && e0.strain !== 'NT' && e0.strain !== tb.strain && e0.strain !== m
    && e0.level === (['C', 'D', 'H', 'S'].indexOf(e0.strain) > ['C', 'D', 'H', 'S'].indexOf(tb.strain) ? 2 : 3)
  if (nyFärg && e0 && cb && efter.length === 2 && call.seat === PARTNER[open.seat] && efter[1].bid === 'P' && cb.strain === e0.strain) {
    return R('störd inverterad: svararen stöder nya färgen', cb.level >= 4 && (cb.strain === 'H' || cb.strain === 'S')
      ? `${cb.level}${SYMBOL[cb.strain]} — fyra kort i partnerns nya färg och 13+ hp: utgång.`
      : `${cb.level}${SYMBOL[cb.strain]} — fyra kort i partnerns nya färg, 10–12 hp. Ej krav.`, cb.level >= 4 ? 'avslut' : undefined)
  }
  // Svararen efter öppnarens pass/X eller nya färg (motståndaren passade).
  if (efter.length === 2 && call.seat === PARTNER[open.seat] && (efter[0].bid === 'P' || efter[0].bid === 'X' || nyFärg) && efter[1].bid === 'P') {
    if (!cb) return null
    const fråga = efter[0].bid === 'P' ? 'pass' : efter[0].bid === 'X' ? 'dubbling' : 'nya färg'
    if (cb.strain === 'NT' && cb.level <= 3) return R('störd inverterad: svararen med stopp', cb.level === 2 ? `2 sang — svar på partnerns ${fråga}: stopp i ${dNamn}, 10–12 hp.` : `3 sang — svar på partnerns ${fråga}: stopp i ${dNamn}, 13+ hp.`, cb.level >= 3 ? 'avslut' : undefined)
    if (cb.strain === tb.strain && cb.level === 3) return R('störd inverterad: svararen utan stopp (13+)', `3${SYMBOL[tb.strain]} i deras färg — svar på partnerns ${fråga}: ingen stopp i ${dNamn}, men 13+ hp. Utgångskrav.`)
    if (cb.strain === m && cb.level === 3) return R('störd inverterad: svararen utan stopp (minimum)', `3${SYMBOL[m]} — svar på partnerns ${fråga}: ingen stopp i ${dNamn} och minimum (10–12). Ej krav.`)
    return null
  }
  // Utgångskravet står: jag bjöd 3 i deras färg, partnern svarade 4m → 5m.
  if (call.bid === `5${m}` && efter.length >= 4) {
    const e = efter.length
    if (efter[e - 1].bid === 'P' && efter[e - 2].bid === `4${m}` && efter[e - 3].bid === 'P' && efter[e - 4].bid === `3${tb.strain}` && efter[e - 4].seat === call.seat) {
      return R('störd inverterad: utgång efter utgångskravet', `5${SYMBOL[m]} — utgång: budet i deras färg var utgångskrav och partnerns 4${SYMBOL[m]} nekade stopp i ${dNamn}.`)
    }
  }
  // Öppnarens tredje tur efter svararens 2NT / 3m.
  if (efter.length === 4 && call.seat === open.seat && (efter[0].bid === 'P' || efter[0].bid === 'X') && efter[1].bid === 'P' && efter[3].bid === 'P' && (efter[2].bid === '2NT' || efter[2].bid === `3${m}`)) {
    if (call.bid === '3NT' && efter[2].bid === '2NT') return R('störd inverterad: öppnaren höjer sangen', '3 sang — öppnaren höjer partnerns 2 sang till utgång.')
    if (call.bid === 'P') return R('störd inverterad: öppnaren passar', efter[2].bid === '2NT' ? 'Pass — minimum mot partnerns 2 sang (10–12 med stopp).' : `Pass — 3${SYMBOL[m]} står: ingen stopp och inga extra värden.`)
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
  // Öppnarens andra tur: bara 2♣ från vår sida hittills, pass på deras bud.
  if (call.seat === open.seat && ours.length === 1 && prior.filter((c) => c.seat === open.seat).length === 1) {
    if (prior.slice(prior.indexOf(last) + 1).some((c) => c.bid !== 'P')) return null
    if (call.bid === 'P') return null
    if (call.bid === 'X') return R('stört 2♣: dubbling', `Dubbling — 2♣-öppnaren passar aldrig ut deras ${their}: stark hand utan lång färg och utan sang att bjuda. Tvingar partnern att bjuda sin längsta färg.`)
    const cb = parseBid(call.bid)
    if (!cb) return null
    if (cb.strain === 'NT') return R('stört 2♣: sang', `${cb.level} sang — 2♣-öppnaren passar aldrig ut deras ${their}: stark jämn hand (22+) med stopp i ${NAME[tb.strain]}. Naturligt.`)
    if (cb.strain === tb.strain) return null
    return R('stört 2♣: egen färg', `${cb.level}${SYMBOL[cb.strain]} — 2♣-öppnaren passar aldrig ut deras ${their}: naturligt, 5+ ${NAME[cb.strain]} i den starka handen.`)
  }
  // Svararens tvingade bud på öppnarens dubbling.
  if (call.seat === PARTNER[open.seat] && ours.length === 2 && ours[1].seat === open.seat && ours[1].bid === 'X' && !prior.some((c) => c.seat === call.seat && c.bid !== 'P')) {
    const cb = parseBid(call.bid)
    if (!cb || cb.strain === 'NT' || cb.strain === tb.strain) return null
    return R('svar på 2♣-öppnarens dubbling', `${cb.level}${SYMBOL[cb.strain]} — tvingat svar på 2♣-öppnarens dubbling: längsta färgen, lovar ingenting (kan vara noll poäng).`)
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
  if (ours.length === 1 && ours[0].seat === PARTNER[call.seat]) {
    if (cb.strain === 'NT' || cb.strain === ov.strain || cb.strain === open.cb.strain) return null
    return R('advance 3-lägesinkliv: ny färg', `${cb.level}${SYMBOL[cb.strain]} — naturligt mot partnerns 3-lägesinkliv: ${cb.level >= 4 ? '6+' : '5+'} ${NAME[cb.strain]}, 12+ hp, avslag från partnerns ${NAME[ov.strain]} (högst 2 kort). Partnern bjuder 3NT med stopp i ${tname} eller utgång med 3-korts stöd.`)
  }
  if (ours.length === 2 && ours[0].seat === call.seat && ours[1].seat === PARTNER[call.seat]) {
    const adv = parseBid(ours[1].bid)
    if (!adv || adv.strain === 'NT' || adv.strain === ov.strain) return null
    if (cb.strain === 'NT' && cb.level === 3) return R('advance 3-lägesinkliv: svar', `3 sang — stopp i deras ${tname} mot partnerns naturliga ${NAME[adv.strain]}; till spel.`)
    if (cb.strain === adv.strain) return R('advance 3-lägesinkliv: svar', `${cb.level}${SYMBOL[cb.strain]} — 3+ stöd i partnerns ${NAME[adv.strain]}: utgång.`)
    if (cb.strain === ov.strain) return R('advance 3-lägesinkliv: svar', `${cb.level}${SYMBOL[cb.strain]} — rebjuder egen färg (6+): inget stopp i ${tname}, inget stöd.`)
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
  const tname = NAME[ov.strain]
  const unbid = ['S', 'H', 'D', 'C'].filter((s) => s !== open.cb.strain && s !== ov.strain)
  if (call.bid === 'X') {
    if (call.seat === responder && ov.level >= 3 && prior[prior.length - 1].seat !== call.seat) {
      return { text: `Dubbling av deras ${ov.level}${SYMBOL[ov.strain]} — STRAFF: trumfstack i ${tname} och styrka efter partnerns svaga tvåa (dubbling på 3-läget är straff). Partnern får passa.`, confidence: 'trolig', rule: 'straffdubbling', forcing: 'ej-krav' }
    }
    // Deras 2-lägesinkliv (ägarbeslut 2026-09-25): upplysning — de två objudna
    // färgerna lika långa (minst 4-4), förnekar partnerns färg helt.
    if (call.seat === responder && ov.level === 2 && ours.length === 1 && !prior.some((c) => c.seat === call.seat && c.bid === 'P' && prior.indexOf(c) > prior.indexOf(theirs[0]))) {
      return R('negativ dubbling', `Upplysningsdubbling — ${NAME[unbid[0]]} och ${NAME[unbid[1]]} lika långa (minst 4-4), högst 1 kort i partnerns ${wname}, 10+ hp; partnern bjuder sin längsta av dem. Krav.`)
    }
    return null
  }
  const cb = parseBid(call.bid)
  if (!cb) return null
  // Öppnarens svar på partnerns upplysningsdubbling: längsta objudna färgen.
  const lastOurs = [...prior].reverse().find((c) => SIDE[c.seat] === SIDE[call.seat] && c.bid !== 'P')
  if (call.seat === open.seat && ours.length === 1 && lastOurs?.bid === 'X' && unbid.includes(cb.strain)) {
    return R('svar på negativ dubbling', `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns upplysningsdubbling: min längsta av ${NAME[unbid[0]]}/${NAME[unbid[1]]}. Ej krav.`)
  }
  if (call.seat === responder && ours.length === 1) {
    if (cb.strain === ov.strain) return null // cue = stark höjning (cue-grenen)
    if (cb.strain === open.cb.strain && cb.level === 3) {
      return { text: `3${SYMBOL[cb.strain]} — tävlande höjning över deras inkliv: 2 kort i partnerns ${wname} med värden (10+), eller 3+ som spärr. Ej krav.`, confidence: 'trolig', rule: 'konkurrenshöjning', forcing: 'ej-krav' }
    }
    if (cb.level === 2 && cb.strain === 'NT') return R('Ogust', `2 sang — Ogust, systems on över deras inkliv: konstgjord fråga om styrka och färgkvalitet (svar 3♣ = min/dålig, 3♦ = min/bra, 3♥ = max/dålig, 3♠ = max/bra, 3NT = max/utmärkt). Krav. Säger inget om sang.`)
    if (cb.level === 3 && cb.strain === 'NT') return R('3NT till spel', `3 sang — till spel: 18+ hp med stopp i deras ${tname}.`)
    if (cb.strain !== 'NT' && cb.strain !== open.cb.strain && cb.level <= 3) {
      return R('ny färg (krav)', `${cb.level}${SYMBOL[cb.strain]} — naturligt: 5+ ${NAME[cb.strain]}, 12+ hp, förnekar 2-korts stöd i partnerns ${wname} (högst 1 kort). Krav 1 rond.`)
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
  return m ? { ...m, text: `${m.text} (systems on över deras inkliv.)` } : null
}

function deriveUndisturbed(call: ResolvedCall, prior: ResolvedCall[]): CallInterpretation {
  if (call.bid === 'P') return interpretPass(call.seat, prior)
  if (call.bid === 'X') return interpretDouble(call.seat, prior)
  if (call.bid === 'XX') return interpretRedouble(call.seat, prior)

  const cb = parseBid(call.bid)
  if (!cb) return { text: 'Bud utan känd betydelse.', confidence: 'gissning' }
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
  const agreed = [...own].filter((s) => partner.has(s))
  if (agreed.length === 0) return null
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
  const named = RKC_TRUMP_I_TEXT.exec(fyraSang.text)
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
    const note = /utgångskrav/i.test(raw.text)
      ? ''
      : ' Utgångskravet från 2-över-1 gäller — ingen av er får passa under utgång.'
    return { ...raw, text: raw.text + note, forcing: 'utgangskrav' }
  }
  return raw
}

function interpretContractBidRaw(seat: Seat, cb: ParsedBid, prior: ResolvedCall[]): CallInterpretation {
  const sym = SYMBOL[cb.strain]
  const name = NAME[cb.strain]
  const competitive = opponentsHaveBid(seat, prior)
  const partnerSuits = suitsShown(PARTNER[seat], prior)
  const ownSuits = suitsShown(seat, prior)

  // Öppningsbud (inget kontraktsbud före)? Nivån avgör (§3): 1-läget =
  // öppningshand, 2♣ = stark konstgjord, 2♦/2♥/2♠ = svag tvåa, 3-läget = spärr
  // (7-korts), 4-läget = spärr (8+). Felrapport #54: 3♣ kallades "öppningshand".
  if (!opening(prior)) {
    if (cb.strain === 'NT') {
      // 3NT = Gambling (§3.1, 2026-09-14): solid lågfärg, inte en balanserad hand.
      if (cb.level === 3) return R('Gambling 3NT', `Öppningsbud 3 sang — Gambling: solid 7+ lågfärg (AKQ i topp), inget ess eller kung vid sidan om, ingen renons. Partnern passar med håll i sidofärgerna, annars 4♣ = pass eller rätta.`)
      const range = cb.level === 1 ? '15–17 hp' : '20–21 hp'
      return R(cb.level === 1 ? '1NT' : '2NT', `Öppningsbud ${cb.level} sang — balanserad hand, ${range}.`)
    }
    if (cb.level === 1) {
      const major = cb.strain === 'H' || cb.strain === 'S'
      return R(major ? '5-korts högfärg' : 'minor-regeln', `Öppningsbud 1${sym} — visar en öppningshand (${major ? "11+" : "12+"} hp) med ${major ? '5+' : '3+'} ${name}.`)
    }
    if (cb.level === 2 && cb.strain === 'C') {
      return R('stark 2♣', `Öppningsbud 2♣ — stark, konstgjord öppning (22+ hp eller ~8½+ spelstick), krav. Säger inget om klöver.`)
    }
    if (cb.level === 2) {
      return R('svag tvåa', `Öppningsbud 2${sym} — svag tvåöppning: 6–11 hp med en 6-korts ${name}.`)
    }
    if (cb.level === 3) {
      return R('spärr', `Öppningsbud 3${sym} — spärröppning: svag hand (under öppningsstyrka) med 7-korts ${name}.`)
    }
    if (cb.level === 4 && (cb.strain === 'H' || cb.strain === 'S')) {
      return R('spärr', `Öppningsbud 4${sym} — spärr till utgång: svag hand med lång ${name} (8+ kort, ~7+ spelstick).`)
    }
    return R('spärr', `Öppningsbud ${cb.level}${sym} — spärröppning: svag hand med mycket lång ${name} (8+ kort).`)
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
      if (step[cb.strain]) {
        return R('1430 RKC', `5${sym} — svar på essfrågan: ${step[cb.strain]} (1430 RKC, ${NAME[rkc.trump]} som trumf). Säger inget om ${name}.`)
      }
    }
    // Trumfdam-frågan och dess svar (§6.1) — felrapport #95: frågan 5♦ och
    // svaret 6♣ (dam + klöverkung) lästes som "placerar utgången i ruter/klöver".
    const ask = rkc.answer ? queenAskOver(rkc.trump, rkc.answer) : null
    if (ask && rkc.bidsAfter === 1 && seat === rkc.asker && same(cb, ask.level, ask.strain)) {
      return R(
        'trumfdam-fråga',
        `5${sym} — trumfdam-fråga: har du damen i ${NAME[rkc.trump]}? Svar: 5${tsym} = nej · 5 sang = ja, utan sidokung · annan färg = ja, plus kungen i den färgen. Säger inget om ${name}.`,
      )
    }
    if (rkc.queenAsk && rkc.bidsAfter === 2 && seat === PARTNER[rkc.asker] && cb.level <= 6) {
      if (same(cb, 5, rkc.trump)) return R('trumfdam: nej', `5${tsym} — svar på trumfdam-frågan: ingen trumfdam (tillbaka till trumf).`)
      if (same(cb, 5, 'NT')) return R('trumfdam: ja, ingen sidokung', `5 sang — svar på trumfdam-frågan: trumfdam, men ingen sidokung att visa. Säger inget om sang.`)
      if (cb.strain !== 'NT' && (cb.level === 5 || rankAbove(rkc.trump, cb.strain))) {
        return R('trumfdam: ja + kung', `${cb.level}${sym} — svar på trumfdam-frågan: trumfdam och kungen i ${name}.`)
      }
    }
    if (rkc.queenAnswer && rkc.bidsAfter === 3 && seat === rkc.asker && same(cb, 6, rkc.trump) && rkc.queenAnswer.strain !== rkc.trump) {
      return R('slamavslut', `6${tsym} — lillslam: trumfdamen visad.`)
    }
    if (rkc.answer && !rkc.signoff && seat === rkc.asker && cb.strain === rkc.trump) {
      if (cb.level === 5) {
        return R(
          'RKC: stopp',
          `5${tsym} — stopp efter essfrågan: räknat lågt saknas två nyckelkort. ` +
            `Partnern passar med det låga antalet i sitt svar och bjuder 6${tsym} med det höga.`,
          'avslut',
        )
      }
      if (cb.level === 6) {
        return R('slamavslut', `6${tsym} — lillslam: nyckelkortssvaret räckte (högst ett nyckelkort saknas).`)
      }
    }
    if (rkc.answer && rkc.signoff && seat === PARTNER[rkc.asker] && cb.level === 6 && cb.strain === rkc.trump) {
      const high = rkc.answer.strain === 'C' ? '4' : rkc.answer.strain === 'D' ? '3' : '5'
      return R('RKC: rättelse', `6${tsym} — rättelse över stoppbudet: svaret 5${SYMBOL[rkc.answer.strain]} var tvetydigt och jag har det höga antalet (${high} nyckelkort).`)
    }
  }

  // Exclusion (§6.5) efter tvetydig splinter + relä — #95-granskningen: hoppet
  // 5x lästes som "hoppbud, lång färg" / slaminbjudan och stegsvaren som utgång.
  const exc = cb.level >= 5 ? exclusionSequence(prior) : null
  if (exc) {
    const tname = NAME[exc.trump]
    const [ask, answer] = exc.rest
    if (!ask && seat === exc.responder && cb.level === 5 && cb.strain !== 'NT' && cb.strain !== exc.trump) {
      return R(
        'Exclusion',
        `5${sym} — Exclusion: renons i ${name}, frågar efter nyckelkort med ${tname} som trumf — esset i ${name} räknas inte. ` +
          `Partnern svarar i steg: 1:a = 1/4 nyckelkort, 2:a = 0/3, 3:e = 2 utan trumfdam, 4:e = 2 med. Säger inget om längd i ${name}.`,
      )
    }
    const frågad = !!ask && ask.level === 5 && ask.strain !== 'NT' && ask.strain !== exc.trump
    if (frågad && !answer && seat === exc.opener) {
      const step = bidRank(cb) - bidRank(ask)
      const steg = ['1 eller 4 nyckelkort', '0 eller 3 nyckelkort', '2 nyckelkort utan trumfdam', '2 nyckelkort med trumfdam'][step - 1]
      if (steg) {
        return R('Exclusion', `${B(cb)} — svar på Exclusion (steg ${step}): ${steg}, esset i ${NAME[ask.strain]} borträknat (${tname} som trumf). Säger inget om ${name}.`)
      }
    }
    if (frågad && answer && exc.rest.length === 2 && seat === exc.responder && same(cb, 5, exc.trump)) {
      return R('Exclusion: stopp', `5${SYMBOL[exc.trump]} — stopp efter Exclusion-svaret: två nyckelkort saknas.`)
    }
  }

  // Öppnarens återbud i ny färg efter partnerns 1NT-svar (1M–1NT–2x, §5.1;
  // felrapport #59: lästes som Stayman / "minst 4 kort, krav 1 rond").
  if (!competitive && openerNewSuitAfter1NTResponse(seat, cb, prior)) {
    const minLen = cb.strain === 'H' ? '4+' : '3+ (oftast 4+)'
    return {
      rule: 'rebid: ny färg',
      text: `2${sym} — återbud i ny färg efter partnerns 1 sang: naturligt, ${minLen} ${name}, minimum (~12–15 hp). Partnern får passa.`,
      confidence: 'trolig',
      forcing: 'ej-krav',
    }
  }

  // Svararens ny färg efter eget 1NT-svar (1M–1NT–2x–2y, §5.1; felrapport #59).
  // Regelnamnet är motorns (`responderSecondBid`) — öppnarens tredje bud dispatchar på det.
  if (!competitive && responderNewSuitAfter1NT(seat, cb, prior)) {
    return {
      rule: 'ny färg efter 1NT',
      text: `2${sym} — egen färg efter 1 sang-svaret: naturligt, 5+ ${name} (oftast 6), svag hand utan stöd för partnern. Partnern får passa.`,
      confidence: 'trolig',
      forcing: 'ej-krav',
    }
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
      return R('Michaels', `Michaels cue-bud (${cb.level}${sym}) — tvåfärgshand: ${michaelsPhrase(open.cb.strain)}, oftast 5–5.`)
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
    return {
      text: `Cue-bud i motståndarnas ${name} (${cb.level}${sym}) — konstgjort (de har visat ${oppS.size} färger, så ingen tvåfärgscue över öppningen): ${vis}. Krav — partnern beskriver sin hand.`,
      confidence: 'trolig',
      forcing: 'krav-1-rond',
    }
  }

  // Systems on över partnerns naturliga 1NT (öppning ELLER inkliv): på 2-läget
  // är klöver/ruter/hjärter/spader KONVENTION, inte naturliga färger (felrapport
  // #53 + systems-on-bygget). 2♣ = Stayman, 2♦/2♥ = Jacoby-transfer, 2♠ = Minor
  // Suit Stayman. Betydelsen läses ur budet, aldrig ur handen.
  if (cb.level === 2 && partnerNaturalNT(seat, prior)) {
    if (cb.strain === 'C') {
      return R(
        'Stayman',
        `2♣ — Stayman: frågar efter partnerns 4-korts högfärg (svar 2♦ = ingen, ` +
          `2♥/2♠ = den högfärgen). Säger inget om klöver.`,
      )
    }
    if (cb.strain === 'D' || cb.strain === 'H') {
      const target = cb.strain === 'D' ? 'hjärter' : 'spader'
      return R('Jacoby-transfer', `2${sym} — Jacoby-transfer: visar 5+ ${target}, partnern bjuder ${target} (säger inget om ${name}).`)
    }
    if (cb.strain === 'S') {
      return R('Minor Suit Stayman', `2♠ — Minor Suit Stayman: 5-4+ i lågfärgerna utan högfärg, utgångs-/slamintresse (säger inget om spader).`)
    }
  }

  // Sangöppnarens/-inklivarens SVAR på partnerns konvention (felrapport #57:
  // 2♦ på Stayman lästes som "naturligt, minst 4 ruter"). Svaret på Stayman är
  // konvention (§4.3); fullföljd transfer lovar inget om egen längd.
  const conv = partnerNTConventionToAnswer(seat, prior)
  if (conv === 'C' && cb.level === 2) {
    if (cb.strain === 'D') {
      return R('Stayman-svar', `2♦ — svar på Stayman: ingen 4-korts högfärg. Säger inget om ruter.`)
    }
    if (cb.strain === 'H') {
      return R('Stayman-svar', `2♥ — svar på Stayman: 4 hjärter (kan ha 4 spader också).`)
    }
    if (cb.strain === 'S') {
      return R('Stayman-svar', `2♠ — svar på Stayman: 4 spader, förnekar 4 hjärter.`)
    }
  }
  if ((conv === 'D' && cb.strain === 'H') || (conv === 'H' && cb.strain === 'S')) {
    if (cb.level === 2) {
      return R('fullföljd transfer', `2${sym} — fullföljer partnerns Jacoby-transfer (partnern visade 5+ ${name}). Säger inget om egen längd i ${name}.`)
    }
    if (cb.level === 3) {
      return R('superaccept', `3${sym} — superaccept av transfern: 4-korts ${name} och maximum, inbjuder utgång.`, 'inbjudan')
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
        return R('2NT-checkback', `3♣ — checkback efter partnerns 2NT-återbud (18–19 balanserad): frågar efter en dold 4-korts ${NAME[otherMajor]} eller 3-korts stöd i din ${NAME[twoNT.responderMajor]} (5+). Konstgjort — säger inget om klöver.`)
      }
      if (cb.level === 3 && cb.strain === twoNT.responderMajor) {
        return R('2NT-återbud (5-3-jakt)', `3${sym} — visar en 5-korts ${name} och söker partnerns dolda 3-korts stöd (5-3-fit). Partnern höjer 4${sym} med stöd, annars 3NT.`)
      }
      if (cb.level === 3 && cb.strain === 'NT') {
        return R('3NT till spel', `3NT — till spel mittemot 18–19 balanserad; ingen högfärgsfit att jaga.`)
      }
    }

    // Steg 2 – öppnarens svar på 3♣-checkbacken (sista budet före = 3♣).
    if (n === 4 && seat === twoNT.opener && last.level === 3 && last.strain === 'C') {
      if (cb.level === 3 && cb.strain === otherMajor) {
        return R('svar på 2NT-checkback', `3${sym} — svar på checkbacken: visar din dolda 4-korts ${name} (4-4-fit).`)
      }
      if (cb.level === 3 && cb.strain === twoNT.responderMajor) {
        return R('svar på 2NT-checkback', `3${sym} — svar på checkbacken: 3-korts stöd i partnerns ${name} (5-3-fit).`)
      }
      if (cb.level === 3 && cb.strain === 'NT') {
        return R('svar på 2NT-checkback', `3NT — svar på checkbacken: varken dold 4-korts ${NAME[otherMajor]} eller 3-stöd i ${NAME[twoNT.responderMajor]}.`, 'avslut')
      }
    }

    // Steg 2b – öppnarens svar på svararens direkta 3M (5-3-jakt).
    if (n === 4 && seat === twoNT.opener && last.level === 3 && last.strain === twoNT.responderMajor) {
      if (cb.level === 4 && cb.strain === twoNT.responderMajor) {
        return R('svar på 2NT-återbud (5-3-jakt)', `4${sym} — höjer partnerns 5-korts ${name} med 3-korts stöd (5-3-fit, till spel).`)
      }
      if (cb.level === 3 && cb.strain === 'NT') {
        return R('svar på 2NT-återbud (5-3-jakt)', `3NT — bara 2-korts ${NAME[twoNT.responderMajor]}, ingen 5-3-fit → till spel i sang.`)
      }
    }

    // Steg 3 – svararen placerar den hittade högfärgsfiten (4♥/4♠).
    if (n === 5 && seat === twoNT.responder && cb.level === 4 && cb.strain !== 'NT') {
      return R('placering efter 2NT-checkback', `Utgång 4${sym} — placerar den högfärgsfit checkbacken hittade.`)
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
      return {
        text: `Svar på partnerns negativa dubbling — utgång i ${name} (${cb.level}${sym}): partnern visade 4+ ${name}, du har fit och utgångsvärden.`,
        confidence: 'trolig',
        forcing: 'avslut',
      }
    }
    if (cb.level > minLevel) {
      return {
        text: `Svar på partnerns negativa dubbling — hoppet till ${cb.level}${sym} är INBJUDANDE: partnern visade 4+ ${name}, du har fit och extra styrka (~16+).`,
        confidence: 'trolig',
        forcing: 'inbjudan',
      }
    }
    return {
      text: `Svar på partnerns negativa dubbling — ${cb.level}${sym} väljer ${name} (partnern visade 4+ kort) med minimihand.`,
      confidence: 'trolig',
      forcing: 'ej-krav',
    }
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
    return R('cue-bid', `Kontrollbud (${cb.level}${sym}) — ${NAME[majorFit]} är redan trumf (8-korts fit), så ${cb.level}${sym} visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name} och slamintresse. Partnern cue:ar tillbaka en egen kontroll eller stannar i 4${SYMBOL[majorFit]}.`)
  }

  // Inklivarens utgångsförsök efter advancerns ENKLA höjning, och advancerns
  // svar (felrapport #85/#86, ägarbeslut 2026-09-26). Läses FÖRE de generiska
  // höjnings-/nyfärgsläsarna (förr: "ny färg 4+" resp. "lagen om totala stick").
  const tryCtx = overcallerAfterRaiseContext(seat, prior)
  if (tryCtx) {
    const M = tryCtx.major
    if (cb.strain === M && cb.level === 3) return R('inklivarens utgångsinvit', `${cb.level}${sym} — utgångsinvit: 16–17 hp utan 4-korts sidofärg mittemot din höjning (6–9). Partnern bjuder 4${SYMBOL[M]} med 8–9, passar med 6–7.`)
    if (cb.strain === M && cb.level === 4) return R('inklivaren till utgång', `${cb.level}${sym} — 18+ totalpoäng mittemot din höjning (6–9). Till spel.`)
    if (cb.strain !== 'NT' && cb.strain !== M && !tryCtx.theirs.has(cb.strain) && bidRank(cb) < bidRank({ level: 3, strain: M })) {
      return R('inklivarens utgångsförsök (ny färg)', `${cb.level}${sym} — utgångsförsök: 16+ hp, 5+ ${NAME[M]} och 4 ${name}. Ej krav: partnern bjuder 3${SYMBOL[M]} med minimum (6–7) och 4${SYMBOL[M]} med maximum (8–9).`)
    }
  }
  const ansCtx = advancerAnswersTryContext(seat, prior)
  if (ansCtx && cb.strain === ansCtx.major) {
    if (cb.level === 3) return R('advancern avböjer utgångsförsöket', `${cb.level}${sym} — avböjer partnerns utgångsförsök: minimum (6–7) för höjningen. Avslut.`)
    if (cb.level === 4) return R('advancern accepterar utgångsförsöket', `${cb.level}${sym} — accepterar partnerns ${ansCtx.invite ? 'utgångsinvit' : 'utgångsförsök'}: maximum (8–9) för höjningen. Till spel.`)
  }

  // Stöd/höjning i partnerns visade färg.
  if (cb.strain !== 'NT' && partnerSuits.has(cb.strain)) {
    const comp = competitive ? ' Samtidigt tar du budet vidare i konkurrensen.' : ''
    if (isGameLevel(cb)) {
      return {
        text: `Utgångsbud i ${name} (${cb.level}${sym}) — du stöder partnerns ${name} och höjer till utgång.${comp}`,
        confidence: 'trolig',
        forcing: 'avslut',
      }
    }
    if (isJumpRaise(cb, PARTNER[seat], prior)) {
      // En hopphöjning i konkurrens är preemptiv (lagen om totala stick, ej krav)
      // om jag INTE är öppnaren; öppnarens hopphöjning är ett utgångsförsök. (Familj 9.)
      if (opponentsInterfered(seat, prior) && !iAmOpener(seat, prior)) {
        return {
          text: `Höjning i ${name} (${cb.level}${sym}) — konkurrenshöjning med hopp: fördelningsstöd som tar upp budgivningen (lagen om totala stick), inte en styrkeinbjudan.${comp}`,
          confidence: 'trolig',
          forcing: 'ej-krav',
        }
      }
      return {
        text: `Inbjudande höjning i ${name} (${cb.level}${sym}) — bra stöd men begränsad styrka. Partnern kan stanna eller gå vidare mot utgång (och slam med kontrollbud).${comp}`,
        confidence: 'trolig',
        forcing: 'inbjudan',
      }
    }
    // Har JAG dubblat (upplysning) och höjer nu partnerns svarsfärg = jag har
    // mer än ett minimum → inbjudande (dubblaren höjer). (Familj 9.)
    if (iDoubledFirst(seat, prior) && opponentsInterfered(seat, prior)) {
      const open = opening(prior)
      if (open && SIDE[open.seat] !== SIDE[seat]) {
        return {
          text: `Dubblaren höjer partnerns ${name} (${cb.level}${sym}) — inbjudande: du dubblade och höjer nu, alltså extra styrka utöver ett minimum.`,
          confidence: 'trolig',
          forcing: 'inbjudan',
        }
      }
    }
    // En enkel höjning i konkurrens (även efter en dubbling) är ej krav; en
    // höjning av partnerns SPÄRR är ett avslut (lagen om totala stick). (Familj 9.)
    return {
      text: `Höjning i ${name} (${cb.level}${sym}) — du har stöd för partnerns färg.${comp}`,
      confidence: 'trolig',
      forcing: raisesPartnerPreempt(seat, cb, prior) ? 'avslut' : opponentsInterfered(seat, prior) ? 'ej-krav' : undefined,
    }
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
    const text = `Cue-bud i motståndarnas ${name} (${cb.level}${sym}) — stark höjning${where} (minst limithöjning, krav). Partnern kan stanna eller gå vidare mot slam med kontrollbud.`
    const iDoubled = prior.some((c) => c.seat === seat && c.bid === 'X')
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
    return {
      text: `Rebjuder ${name} (${cb.level}${sym}) — visar extra längd i färgen (oftast 6+ kort).`,
      confidence: 'trolig',
      forcing: opponentsInterfered(seat, prior) ? (freeResponder(seat, prior) && !iAmOpener(seat, prior) ? 'inbjudan' : 'ej-krav') : undefined,
    }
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
          `4 sang — essfråga (1430 RKC) med ${NAME[trump]} som trumf. ` +
            `Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`,
        )
      }
    }
    const stopp = competitive
      ? opponentSuits(seat, prior).size >= 2
        ? ' (lovar stopp i motståndarnas färger)'
        : ' (lovar stopp i motståndarnas färg)'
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
      const balancing = inBalancingSeat(prior)
      const range = balancing ? '11–14 hp' : '15–18 hp'
      const kind = balancing ? '1NT-inkliv i balansering (återöppning)' : '1NT-inkliv'
      return {
        text: `1 sang — ${kind}: ${range}, balanserad med stopp i ${theirSuit} (kör 1NT-systemet).`,
        confidence: 'trolig',
        forcing: 'ej-krav',
      }
    }
    if (cb.level >= 3) {
      return { text: `${cb.level} sang — till spel, balanserad hand${stopp}.`, confidence: 'trolig', forcing: 'avslut' }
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
      return {
        text: `Återbud 2 sang efter partnerns 2-över-1 — balanserad hand utan extra form (~12–15 hp). Utgångskravet gäller: partnern får inte passa.`,
        confidence: 'trolig',
        forcing: 'utgangskrav',
      }
    }
    if (open && open.seat === seat && open.cb.strain !== 'NT') {
      if (cb.level === 1) {
        return {
          text: `Återbud 1 sang — balanserad minimihand (~12–14 hp; 15–17 hade öppnat 1 sang)${stopp}.`,
          confidence: 'trolig',
          forcing: competitive ? 'ej-krav' : undefined,
        }
      }
      // 2NT-återbud: uncontested hopp = 18–19 hp (inbjuder utgång); i konkurrens
      // är öppnarens 2NT ett naturligt återbud (ej krav). (Familj 9.)
      return {
        text: `Återbud 2 sang — stark balanserad hand (~18–19 hp), inbjuder utgång${stopp}.`,
        confidence: 'trolig',
        forcing: competitive ? 'ej-krav' : 'inbjudan',
      }
    }
    // Övriga sangbud (svararens/advancerns): begränsat svar, inte en spärr. I
    // konkurrens är svaret/advancen naturligt och ej krav (familj 9).
    const range = cb.level === 1 ? '6–11 hp, balanserad, saknar stöd och bättre bud' : 'inbjudande balanserad hand (~11–12 hp)'
    const otherForcing = competitive ? 'ej-krav' : cb.level === 2 ? 'inbjudan' : undefined
    return { text: `${cb.level} sang — ${range}${stopp}.`, confidence: 'trolig', forcing: otherForcing }
  }

  // 2-ÖVER-1 (§4.2, felrapport #58): svararens FÖRSTA bud, en ny LÄGRE färg
  // på 2-läget över partnerns 1-färgsöppning, ostört och opassad = utgångskrav.
  if (isTwoOverOneResponse(seat, cb, prior)) {
    return {
      text: `${cb.level}${sym} — 2-över-1: naturligt, 4+ (oftast 5+) ${name} och 12+ hp. Utgångskrav — ingen av er får passa under utgång.`,
      confidence: 'trolig',
      forcing: 'utgangskrav',
    }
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
        return {
          text: `Spärrinkliv på utgångsnivå i ${name} (${cb.level}${sym}) — lång färg (7+ kort), till spel eller som offring; styrkan ligger i formen, inte i honnörspoängen. Ej krav.`,
          confidence: 'trolig',
          forcing: 'ej-krav',
        }
      }
      return {
        text: `Hoppinkliv i ${name} (${cb.level}${sym}) — spärrartat inkliv: lång färg (6+ kort, gärna 7) med begränsad styrka (~7–10 hp). Ej krav.`,
        confidence: 'trolig',
        forcing: 'ej-krav',
      }
    }
    const partnerSuit = [...partnerSuits][0]
    const short = partnerSuit ? `, ofta kort i partnerns ${NAME[partnerSuit]}` : ''
    return {
      text: `Hoppbud i ${name} (${cb.level}${sym}) — lång färg (6+ kort, gärna 7) med begränsad styrka (~7–10 hp)${short}; inbjuder till utgång i ${name}.`,
      confidence: 'trolig',
      forcing: 'inbjudan',
    }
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
        return {
          text: `Inkliv i ${name} (${cb.level}${sym}) sent i motståndarnas budgivning — lång färg (6+ kort), spelstyrka snarare än poäng; kan vara en offring. Ej krav.`,
          confidence: 'trolig',
          forcing: 'ej-krav',
        }
      }
      const bal = inBalancingSeat(prior)
      const range =
        cb.level === 1
          ? bal ? '5–16 hp (i balansering, "lånad kung")' : '8–16 hp'
          : cb.level === 2
            ? bal ? '7–16 hp (i balansering, "lånad kung")' : '10–16 hp'
            : '~11–16 hp'
      const langd = cb.level === 1 ? '5+' : '5+ (oftast 6)'
      return {
        text: `Inkliv i ${name} (${cb.level}${sym}) — naturligt: bra ${langd} ${name}, ${range}. Färgkvalitet går före poäng. Ej krav.`,
        confidence: 'trolig',
        forcing: 'ej-krav',
      }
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
      return {
        text: `Svag rymning ${cb.level}${sym} — 5+ ${name}, för svag för sang; till spel över partnerns 2 sang-återbud i konkurrens. Ej krav.`,
        confidence: 'trolig',
        forcing: 'avslut',
      }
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
      return { text: `Svar på partnerns responsiva dubbling (${cb.level}${sym}) — väljer ${name} som partnern bad om; tvingat, lovar inget utöver upplysningsdubblingen (12–15). Ej krav.`, confidence: 'trolig', forcing: 'ej-krav' }
    }
    if (open && SIDE[open.seat] !== SIDE[seat]) {
      return { text: `Starkt återbud i ny färg (${cb.level}${sym}) — du dubblade och bjuder nu egen ${name}: en stark hand (~17+), krav.`, confidence: 'trolig', forcing: 'krav-1-rond' }
    }
    return { text: `Ny färg ${name} (${cb.level}${sym}) efter din negativa dubbling — inbjudande med värden och egen längd.`, confidence: 'trolig', forcing: 'inbjudan' }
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
      return R('svar på negativ dubbling', `${B(cb)} — svar på partnerns negativa dubbling trots deras ${theirBids[1].bid.replace('C', '♣').replace('D', '♦').replace('H', '♥').replace('S', '♠')}: 4+ ${name}, kan vara minimum. Ej krav.`, 'ej-krav')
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
  return {
    text: twoLevelFreeBid
      ? `Fritt bud i ny färg ${name} (${cb.level}${sym}) — naturligt, 5+ ${name} och värden (10+), rondkrav (med bara 4 kort dubblar man i stället).`
      : openerReverse && opponentsInterfered(seat, prior)
      ? `Reverse i konkurrens (${cb.level}${sym}) — 5-4 (5 i öppningsfärgen + 4 ${name}) utan stopp i deras färg, rondkrav.`
      : `Ny färg ${name} (${cb.level}${sym}) — naturligt, visar minst 4 kort i ${name}.`,
    confidence: 'trolig',
    // Ny färg i konkurrens (även efter en ren dubbling): svararens fria bud och
    // öppnarens reverse är krav 1 rond, övriga inkliv/advance/återbud är
    // naturliga och ej krav; helt ostört är en ny färg krav 1 rond. (Familj 9.)
    forcing: opponentsInterfered(seat, prior) ? (freeResponder(seat, prior) || openerReverse ? 'krav-1-rond' : 'ej-krav') : 'krav-1-rond',
  }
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
  if (cb.strain === open.cb.strain) {
    const game = (isMajor(cb.strain) && cb.level === 4) || (!isMajor(cb.strain) && cb.level === 5)
    return game
      ? { text: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns cue i deras ${deras} (stark höjning): utgång i ${NAME[cb.strain]}.`, confidence: 'trolig', forcing: 'avslut' }
      : { text: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns cue i deras ${deras} (stark höjning): minimum (6–8 hp), lägsta bud i egen färg. Partnern får passa.`, confidence: 'trolig', forcing: 'ej-krav' }
  }
  if (cb.strain === 'NT' && cb.level === 3) {
    return { text: `3 sang — svar på partnerns cue i deras ${deras} (stark höjning): maximum (9–11 hp) med stopp i deras ${deras}; till spel.`, confidence: 'trolig', forcing: 'avslut' }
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
    return {
      text: `Cue-bud i motståndarnas ${NAME[theirStrain]} (${cb.level}${tsym}) — stoppfråga efter den negativa dubblingen: utgångsvärden men inget stopp i ${tsym}. Krav — partnern bjuder 3NT med stopp i ${tsym}, annars sin färg.`,
      confidence: 'trolig',
      forcing: 'utgangskrav',
      rule: 'negativ-dubblarens cue (utgångskrav)',
    }
  }
  // (b) Öppnaren svarar på frågan.
  if (open.seat === seat && ours.length === 3 && ours[2].seat === PARTNER[seat] && parseBid(ours[2].bid as Bid)!.strain === theirStrain) {
    const dbl = prior.filter((c) => c.seat === PARTNER[seat] && c.bid !== 'P')
    if (dbl.length !== 2 || dbl[0].bid !== 'X') return null
    // Felrapport #107: bara pass — eller EN motståndardubbling — sedan cuet.
    const sedanCuet = prior.slice(prior.indexOf(ours[2]) + 1).filter((c) => c.bid !== 'P')
    if (sedanCuet.length > 1 || sedanCuet.some((c) => c.bid !== 'X' || SIDE[c.seat] === SIDE[seat])) return null
    if (cb.strain === 'NT') {
      return { text: `${cb.level} sang — svar på partnerns stoppfråga: stopp i motståndarnas ${NAME[theirStrain]}; till spel.`, confidence: 'trolig', forcing: 'avslut', rule: 'svar på partnerns cue' }
    }
    return { text: `${cb.level}${SYMBOL[cb.strain]} — svar på partnerns stoppfråga: inget stopp i ${tsym}, visar ${NAME[cb.strain]} i stället. Partnern placerar kontraktet (krav).`, confidence: 'trolig', forcing: 'krav-1-rond', rule: 'svar på partnerns cue' }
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
  const msym = SYMBOL[seq.trumpStrain]
  const deras = NAME[seq.theirStrain]
  const kontroll = cb.strain === 'NT' ? '' : `(ess, singel, renons eller KQ i ${NAME[cb.strain]})`
  if (seat === seq.opener) {
    if (seq.after.length === 1) {
      if (steg === 'minimum') return R('svar på cue-höjning', `${B(cb)} — svar på partnerns cue i deras ${deras} (limithöjning eller bättre): minimum (högst 12 hp), billigaste bud i ${M}. Partnern får passa med limitvärden.`)
      if (steg === '3NT') return R('svar på cue-höjning: 3NT (14–15)', `3 sang — svar på partnerns cue-höjning: 14–15 balanserad med stopp i deras ${deras}. Partnern väljer pass, 4${msym} eller ett kontrollbud.`)
      if (steg === 'kontrollbud') return R('svar på cue-höjning: kontrollbud', `${B(cb)} — kontrollbud ${kontroll} på partnerns cue-höjning: 13+ hp, ${M} är trumf. Utgångskrav — partnern cue:ar sin egen kontroll eller stannar i 4${msym}.`)
      if (steg === 'utgång') return R('svar på cue-höjning: utgång (ingen kontroll)', `${B(cb)} — utgång på partnerns cue-höjning: 13+ hp men ingen äkta kontroll (ess, singel, renons eller KQ) att visa.`)
      return null
    }
    if (steg === 'kontrollbud') return R('kontrollbud efter cue-höjning', `${B(cb)} — kontrollbud ${kontroll}; ${M} är trumf. Partnern väljer 4${msym} eller 4 sang.`)
    if (steg === 'utgång') return R('cue-höjning: inget mer att visa', `${B(cb)} — inget mer att visa efter kontrollbuden. Partnern frågar 4 sang med 16+ hp och alla sidofärger kontrollerade mellan oss, annars pass.`)
    return null
  }
  // Höjaren (cue-bjudaren).
  const prev = seq.after[seq.after.length - 2]
  const prevSteg = prev ? cueRaiseSteg(prev.bid, seq) : null
  if (steg === 'kontrollbud') {
    return R('kontrollbud efter cue-höjning', prevSteg === '3NT'
      ? `${B(cb)} — kontrollbud ${kontroll} över öppnarens 3 sang: slamintresse (16+ hp), ${M} är trumf.`
      : `${B(cb)} — kontrollbud ${kontroll}: visar min kontroll oavsett styrka; ${M} är trumf.`)
  }
  if (steg === '4NT') return R('1430 RKC', `4 sang — essfråga (1430 RKC) med ${M} som trumf: 16+ hp och alla sidofärger kontrollerade mellan oss. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`)
  if (steg === 'utgång') {
    if (prevSteg === '3NT') return R('cue-höjning: rättar till trumf', `${B(cb)} — rättar till ${M} över öppnarens 3 sang (4+ trumf eller ojämn hand); till spel.`)
    if (prevSteg === 'kontrollbud' || prevSteg === 'utgång') return R('cue-höjning: stannar i utgång', `${B(cb)} — stannar i utgång efter kontrollbuden: ingen ny kontroll att visa, inget slamintresse.`)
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
    return R('Jordan 2NT', `2 sang (Jordan) — konstlad höjning av partnerns ${NAME[open.cb.strain]}: limithöjning eller bättre (10+ med stöd), krav till minst 3 i färgen. Säger inget om sang.`)
  }

  // Motståndarna öppnade och vår sida är ännu OBJUDEN (inte ens en dubbling).
  if (SIDE[open.seat] !== SIDE[seat] && !ownSideActed(seat, prior) && open.cb.strain !== 'NT') {
    const preempt = open.cb.level >= 3 || (open.cb.level === 2 && open.cb.strain !== 'C')
    if (preempt) {
      return R('2NT-inkliv (15–18)', `2 sang — naturligt 2NT-inkliv över deras ${NAME[open.cb.strain]}: 15–18 hp, balanserad med stopp. Ej krav.`)
    }
    if (open.cb.level === 1) {
      return R('ovanlig 2NT', `2 sang (ovanlig sang) — tvåfärgshand: de två lägsta objudna färgerna (minst 5–5), 8+ hp, svag eller stark. Krav — partnern får inte passa ostört, hon väljer en av färgerna.`)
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
  if (prior.some((c) => c.bid === 'X' || c.bid === 'XX')) return null
  const ourBids = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  if (ourBids.length === 0 || ourBids[0].bid !== '2NT') return null
  const openingIdx = prior.findIndex((c) => parseBid(c.bid))
  if (prior.indexOf(ourBids[0]) !== openingIdx + 1) return null // bara det direkta 15–18-inklivet, ej balansering
  const overcaller = ourBids[0].seat
  const advancer = PARTNER[overcaller]

  // Advancerns svar på 2NT-inklivet.
  if (ourBids.length === 1 && seat === advancer) {
    if (same(cb, 3, 'C')) return R(PUPPET.ask, `3♣ — Puppet Stayman över partnerns 2NT-inkliv: frågar efter en 5-korts högfärg (svar 3♥/3♠), i andra hand en 4-korts (3♦ = minst en, 3NT = ingen). Utgångsvärden mot 15–18 och minst en 3-korts högfärg. Säger inget om klöver.`)
    if (same(cb, 3, 'D')) return R('2NT-inkliv: transfer', `3♦ — transfer till hjärter (5+ ♥): systems on över partnerns 2NT-inkliv. Partnern bjuder 3♥.`)
    if (same(cb, 3, 'H')) return R('2NT-inkliv: transfer', `3♥ — transfer till spader (5+ ♠): systems on över partnerns 2NT-inkliv. Partnern bjuder 3♠.`)
    if (same(cb, 3, 'NT')) return R('2NT-inkliv: till spel', `3 sang — till spel: balanserad utan 3-korts högfärg mittemot partnerns 15–18.`)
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
    if (same(cb, 3, target)) return R('2NT-inkliv: fullföljd transfer', `3${SYMBOL[target]} — fullföljer transfern till ${tname}.`)
    if (same(cb, 4, target)) return R('2NT-inkliv: super-accept', `4${SYMBOL[target]} — super-accept: maximum (17–18) med 3-korts stöd → hopp till utgång.`)
    return null
  }
  // Advancerns rebud efter Puppet-svaret / efter enkel fullföljning (3♥/3♠).
  if (ourBids.length === 3 && seat === advancer) {
    const c = parseBid(ourBids[2].bid)
    if (!c) return null
    if (puppet) return puppetContinuationMeaning(cb, c, '15–18')
    if (c.level !== 3 || (c.strain !== 'H' && c.strain !== 'S')) return null
    if (same(cb, 3, 'NT')) return R('2NT-inkliv: inbjudan', `3 sang — inbjudan med stopp i deras färg: partnern väljer 3 sang eller utgång i högfärgen.`)
    if (same(cb, 4, c.strain)) return R('2NT-inkliv: utgång', `4${SYMBOL[c.strain]} — utgång: 6-korts ${c.strain === 'H' ? 'hjärter' : 'spader'}.`)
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
        return R('DONT tvåfärg', `${cb.level}${SYMBOL[cb.strain]} (DONT) — tvåfärgshand: ${NAME[cb.strain]} och en högre färg (minst 5–4). Konstlat.`)
      }
      return null // 2♠ / annan nivå: naturligt inkliv
    }
    // Vi är i en DONT-auktion → färgfortsättningarna är konstlade (ej krav).
    if (weStartedDONT && cb.level <= 3) {
      if (cb.strain === 'C' && first.bid === 'X') {
        return R('DONT relä', `2♣ (DONT-relä) — svar på partnerns DONT-dubbling: bjud din enfärg. Konstlat, säger inget om klöver.`)
      }
      return R('DONT tvåfärg', `${cb.level}${SYMBOL[cb.strain]} — DONT-fortsättning (pass-eller-rätta/rättelse): väljer färg i den konstlade sekvensen. Ej krav.`)
    }
    return null
  }

  return null
}

function interpretPass(seat: Seat, prior: ResolvedCall[]): CallInterpretation {
  if (!opening(prior)) {
    return { text: 'Pass — avstår från att öppna (handen når inte öppningskraven).', confidence: 'trolig', forcing: 'avslut' }
  }
  const trailing = countTrailingPasses(prior)
  if (trailing >= 2) {
    const last = lastContract(prior)
    const where = last ? ` Ni stannar i ${last.cb.level}${SYMBOL[last.cb.strain]}.` : ''
    return { text: `Pass — budgivningen är slut.${where}`, confidence: 'säker', forcing: 'avslut' }
  }
  if (opponentsHaveBid(seat, prior)) {
    return { text: 'Pass — ingen ytterligare handling i den här ronden.', confidence: 'trolig' }
  }
  return { text: 'Pass.', confidence: 'trolig' }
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
function interpretDouble(seat: Seat, prior: ResolvedCall[]): CallInterpretation {
  const open = opening(prior)
  const last = lastContract(prior)
  if (!last) return { text: 'Dubbelt.', confidence: 'trolig' }

  const partner = PARTNER[seat]
  const ours = prior.filter((c) => SIDE[c.seat] === SIDE[seat] && parseBid(c.bid))
  const ownHasBid = ours.length > 0
  const seatHasBid = prior.some((c) => c.seat === seat && parseBid(c.bid))
  const doubledIsOpp = SIDE[last.seat] !== SIDE[seat]
  const doubledName = last.cb.strain === 'NT' ? 'sang' : NAME[last.cb.strain]

  // (0) REDUBBLARENS DUBBLING (§7.8 b, felrapport #124) — jag redubblade deras
  //     upplysningsdubbling ("vi äger given"); min X på deras flykt är STRAFF,
  //     aldrig en negativ dubbling (XX är inget kontraktsbud, så (1) tog den förr).
  if (prior.some((c) => c.seat === seat && c.bid === 'XX') && doubledIsOpp && last.cb.strain !== 'NT') {
    return R('redubblaren: straffdubbling', `Straffdubbling — du redubblade (styrka, "vi äger given") och dubblar nu deras flykt till ${last.cb.level}${SYMBOL[last.cb.strain]}: längd med honnörer i ${doubledName}. Partnern passar.`)
  }

  // (0b) DERAS KONSTGJORDA SVAR PÅ SANG (1NT–P–2♥–X, 2026-12-08): budet visar inte
  //      färgen, så det finns inget att begära upplysning om — X:et visar färgen
  //      själv (samma efter deras 1NT-inkliv, fast vår sida öppnat). Ej krav.
  const konstgjorda = doubledIsOpp ? konstgjordaSangsvar(prior, last.seat) : []
  const senast = prior.filter((c) => parseBid(c.bid)).pop()
  if (senast && konstgjorda.includes(senast)) {
    return {
      text: `Dubbling av deras konstgjorda ${last.cb.level}${SYMBOL[last.cb.strain]} — visar längd och honnörer i ${doubledName}, ett bra utspel för partnern. Ingen upplysningsdubbling; partnern får passa.`,
      confidence: 'trolig',
      forcing: 'ej-krav',
    }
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
    return R('negativ dubbling', `Negativ dubbling — visar ${shown} och ungefär svarsstyrka; takeout-artad, ber partnern välja färg (INTE straff).`)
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
      return R('stöddubbling', `Stöddubbling — visar exakt 3-korts stöd i partnerns ${NAME[pcb.strain]} (med 4-korts stöd höjer man färgen i stället).`)
    }
  }

  // (2b) ÖPPNARENS DUBBLING EFTER PARTNERNS NEGATIVA DUBBLING när fjärde hand
  //      bjudit vidare (felrapport #88): "visa din hand" — varken 4-korts
  //      högfärg eller 5+ i öppningsfärgen. Krav 1 rond.
  if (open && open.seat === seat && open.cb.level === 1 && open.cb.strain !== 'NT' && ours.length === 1 && doubledIsOpp && last.cb.strain !== 'NT') {
    const partnerX = prior.filter((c) => c.seat === partner && c.bid !== 'P')
    const theirBids = prior.filter((c) => SIDE[c.seat] !== SIDE[seat] && !!parseBid(c.bid))
    if (partnerX.length === 1 && partnerX[0].bid === 'X' && theirBids.length === 2 && prior.indexOf(theirBids[1]) > prior.indexOf(partnerX[0]) && theirBids[0].bid !== '1NT') {
      return R('öppnarens dubbling (visa din hand)', `Dubbling — svar på partnerns negativa dubbling trots deras ${last.cb.level}${SYMBOL[last.cb.strain]}: ingen färg att visa på den här nivån (ingen objuden fyrkorts högfärg, och öppningsfärgen är inte lång nog att bjudas om: fem kort på 3-läget, sex på 4-läget); partnern beskriver sin hand. Krav 1 rond.`)
    }
  }

  // (3) ÅTERÖPPNINGSDUBBLING — jag öppnade, motståndarna klev in och partnern
  //     passade; det kom tillbaka till mig. Takeout, extra värden, säljer inte billigt.
  if (
    open && open.seat === seat && ours.length === 1 &&
    doubledIsOpp && last.cb.strain !== 'NT' &&
    prior.some((c) => c.seat === partner && c.bid === 'P')
  ) {
    return R(
      'öppnarens återöppningsdubbling (partnern passade)',
      `Återöppningsdubbling — takeout: du öppnade, motståndarna klev in och partnern passade. Du återöppnar med kort i ${doubledName} och extra värden och ber partnern välja (partnern kan sitta kvar för straff).`,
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
      return {
        text: `Dubbling av deras ${last.cb.level}${SYMBOL[last.cb.strain]} — straff/utspelsdirigerande: styrka i ${doubledName} (motståndarna har visat två färger och utgångsvärden, så ingen upplysningsdubbling). Partnern får passa.`,
        confidence: 'trolig',
        forcing: 'ej-krav',
      }
    }
    const balancing = inBalancingSeat(prior)
    const bal = balancing ? ' i balansering' : ''
    const extra = balancing ? ' (lättare styrka, återöppnar budgivningen)' : ''
    // Deras konstgjorda sangsvar är ingen visad färg: 1NT–2♥–2♠–X = kort i spader.
    const äkta = oppS.filter((x) => prior.some((c) => SIDE[c.seat] !== SIDE[seat] && parseBid(c.bid)?.strain === x && !konstgjorda.includes(c)))
    const kort = äkta.length >= 2 ? `kort i deras ${äkta.map((s) => NAME[s]).join(' och ')}` : `kort i ${doubledName} (högst tre)`
    // Både den direkta/balanserande upplysningsdubblingen och den responsiva (mot
    // motståndarnas höjning efter partnerns dubbling) är krav 1 rond + alert —
    // registrets 'upplysningsdubbling' bär den kravnivån och alerten.
    return R('upplysningsdubbling', `Upplysningsdubbling${bal} — ber partnern välja färg: ${kort}, stöd i de övriga${extra}.`)
  }

  // (5) DUBBLING AV 1 SANG. Deras 1NT-ÖPPNING dubblas som DONT (enfärgshand,
  //     konstgjord, ej krav). Ett 1NT-INKLIV (någon har redan öppnat i färg)
  //     dubblas för straff — visar styrka, ej krav.
  if (last.cb.strain === 'NT' && last.cb.level === 1 && doubledIsOpp) {
    const doubledIsOpening = open?.seat === last.seat && open.cb.strain === 'NT'
    if (doubledIsOpening && !ownHasBid) {
      return R('DONT X (enfärg)', 'Dubbling av deras 1 sang-öppning (DONT) — en enfärgshand: partnern bjuder 2♣ som relä, du visar din färg (INTE straff).')
    }
    return R('straffdubbling', 'Straffdubbling av 1 sang — visar styrka (~15+, ofta en bättre hand än 1NT-budgivaren); ni tar poäng på att straffa.')
  }

  // (6) STRAFF mot utgång/slam — motståndarna når spel eller offrar.
  if (isGameLevel(last.cb)) {
    return R('straffdubbling', `Straffdubbling — du tror motståndarnas ${last.cb.level}${SYMBOL[last.cb.strain]} går bet.`)
  }

  // (7) UTGÅNGSFÖRSÖK (maximal) — ni har en högfärgsfit och motståndarna trängde
  //     upp budet UNDER er färg (partnern kan fortfarande bjuda 3 i färgen över
  //     dubblingen). Ligger deras bud ÖVER 3 i vår färg är dubblingen straff, inte
  //     maximal (familj 9). Dubblingen ber partnern bjuda utgången med det övre.
  const agreed = agreedSuit(seat, prior)
  if (agreed && (agreed === 'H' || agreed === 'S') && doubledIsOpp && bidRank(last.cb) < bidRank({ level: 3, strain: agreed })) {
    return R(
      'maximal dubbling (game try)',
      `Utgångsförsök via dubbling (maximal) — ni har en ${NAME[agreed]}fit och motståndarna trängde upp budgivningen. Dubblingen ber partnern bjuda utgången i ${NAME[agreed]} med det övre av sin styrka, annars passa.`,
    )
  }

  // (8) KOOPERATIV/STRAFF DUBBLING — låg dubbling där vår sida redan bjudit men
  //     ingen maximal-sits: värden + kort i färgen, ej krav (partnern väljer
  //     straff, bud eller pass). Registrets 'straffdubbling' bär ej krav.
  return R('straffdubbling', `Kooperativ dubbling — visar värden och längd eller honnörer i ${doubledName}. Ingen ren straffdubbling: partnern väljer att straffa, bjuda vidare eller passa.`)
}

function interpretRedouble(seat: Seat, prior: ResolvedCall[]): CallInterpretation {
  // Ägarstruktur 2026-11-16 (förslag #128): XX av VÅRT kontrakt på 3-läget
  // eller högre = styrka, "vi spelar här" — partnern passar.
  const last = lastContract(prior)
  if (last && SIDE[last.seat] === SIDE[seat] && last.cb.level >= 3) {
    return {
      text: `Redubbling — styrka: vi spelar ${last.cb.level}${SYMBOL[last.cb.strain]} redubblat. Partnern passar.`,
      confidence: 'trolig',
      forcing: 'avslut',
    }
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
        return R('redubbling (tre stöd)', `Redubbling — exakt tre kort i ${NAME[underCb.strain]} och 8+ hp. Öppnaren visar sin styrka: 2${SYMBOL[underCb.strain]} svag, 3${SYMBOL[underCb.strain]} med 14–15, 4${SYMBOL[underCb.strain]} med 16+.`)
      }
      return R('redubbling', `Redubbling — 8+ hp utan fyrkorts högfärg. Vi passar inte ut deras flykt; en dubbling av flykten är straff.`)
    }
    if (märken === 1 && våra.length === 2 && våra[0].seat === seat && våra[1] === under && isMajor(underCb.strain) && parseBid(våra[0].bid)!.level === 1 && parseBid(våra[0].bid)!.strain !== 'NT') {
      return R('stödredubbling', `Stödredubbling — exakt tre kort i partnerns ${NAME[underCb.strain]} (samma löfte som stöddubblingen). Säger inget om styrkan.`)
    }
  }
  return {
    text: 'Redubbelt — visar styrka (oftast 10+ hp), ofta efter motståndarnas upplysningsdubbling.',
    confidence: 'trolig',
    forcing: 'krav-1-rond',
  }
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
/** Lägsta nivån `strain` kan bjudas på över `over`. */
const minLevelOver = (over: ParsedBid, strain: string) => over.level + (rankAbove(strain, over.strain) ? 0 : 1)
const isJumpOver = (over: ParsedBid, cb: ParsedBid) => cb.level > minLevelOver(over, cb.strain)
const gameIn = (strain: string): ParsedBid => ({ level: strain === 'NT' ? 3 : isMajor(strain) ? 4 : 5, strain })

/** Ett bud med regelnamn ur registret — kravnivå + alert kommer därifrån. */
function R(rule: string, text: string, forcing: Forcing | undefined = forcingOf(rule)): CallInterpretation {
  return { text, confidence: 'trolig', rule, forcing }
}
/** Ett naturligt bud utan namngiven regel. */
function N(text: string, forcing?: Forcing): CallInterpretation {
  return { text, confidence: 'trolig', forcing }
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
    if (same(cb, 2, 'NT')) return R('fjärde färg: 2NT (krav)', `2 sang — partnerns stöd lovar tre ${NAME[resp.strain]}, jag har bara fyra: ingen fit. 18+ hp, krav med slamintresse — partnern bjuder 3 sang med minimum (12–14), 4 sang med maximum (15–17).`, 'utgangskrav')
    if (same(cb, 3, 'NT')) return R('fjärde färg: placerar utgång', `3 sang — partnerns stöd lovar tre ${NAME[resp.strain]}, jag har bara fyra: ingen 8-kortsfit. Till spel.`, 'avslut')
    if (same(cb, 4, resp.strain)) return R('fjärde färg: utgång i fit', `4${sym} — 5+ ${NAME[resp.strain]} mot partnerns tre: utgång i fiten.`, 'avslut')
    return null
  }
  if (n === 6 && seat === u.opener && same(b[5].cb, 2, 'NT')) {
    if (same(cb, 3, 'NT')) return R('fjärde färg: 3NT (minimum)', `3 sang — minimum (12–14) på partnerns 2 sang-krav. Till spel.`, 'avslut')
    if (same(cb, 4, 'NT')) return R('fjärde färg: 4NT (maximum)', `4 sang — maximum (15–17) på partnerns 2 sang-krav (18+): partnern placerar 6 sang.`, 'slamintresse')
    return null
  }
  if (n === 7 && seat === u.responder && same(b[5].cb, 2, 'NT') && same(b[6].cb, 4, 'NT') && same(cb, 6, 'NT')) {
    return R('slamavslut', `6 sang — partnern visade maximum (15–17) mot mina 18+: 33+ ihop.`, 'avslut')
  }
  if (n === 7 && seat === u.responder && same(b[5].cb, 2, 'NT') && same(b[6].cb, 3, 'NT') && same(cb, 6, 'NT')) {
    return R('slamhöjning av 3NT', `6 sang — partnern visade minimum (3 sang, 12–14), men 21+ mot visade 12 är 33: kaptensregeln driver.`, 'avslut')
  }
  return null
}

/** Läsningarna kring färgvisningen efter NMF: svararens 3M/3m (femte budet) och öppnarens svar (sjätte). */
function afterNMFSuitShow(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const name = NAME[cb.strain]
  if (n === 5 && seat === u.responder && isNMF(u, b[3].cb) && cb.level === 3) {
    const open = b[0].cb
    const resp = b[1].cb
    if (cb.strain === resp.strain && b[4].cb.strain !== resp.strain) return R('NMF: rebjuder egen högfärg', `${B(cb)} — rebjuder ${name} efter NMF: 6+ kort, slamintresse. Utgångskrav — partnern sätter trumfen (4 i färgen).`, 'utgangskrav')
    if (cb.strain === open.strain && isMinor(open.strain)) return R('NMF: höjer öppnarens lågfärg', `${B(cb)} — höjer partnerns ${name} efter NMF: 5+ stöd, slamintresse. Utgångskrav — partnern föreslår 3 sang med håll runtom, annars 4 i färgen.`, 'utgangskrav')
    return null
  }
  if (n === 6 && seat === u.opener) {
    const shown = nmfSuitShown(u)
    if (!shown) return null
    if (isMajor(shown) && same(cb, 4, shown)) return R('NMF: trumfen satt', `${B(cb)} — sätter ${name} som trumf (2+ kort mot partnerns 6+); partnern frågar vidare.`)
    if (isMinor(shown) && same(cb, 3, 'NT')) return R('NMF: sangförslag', `3 sang — alla sidofärger täckta; ${NAME[shown]} är trumf om partnern går vidare (kontrollbud över 3 sang).`)
    if (isMinor(shown) && same(cb, 4, shown)) return R('NMF: höjning (GF)', `${B(cb)} — 3 sang otäckt: trumfen bekräftad, utgångskravet står.`, 'utgangskrav')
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
        if (same(cb, 4, 'NT')) return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan efter transfern: exakt 5-korts ${NAME[c.strain]}, jämn hand. Partnern bjuder 6 ${NAME[c.strain]} med maximum och 3-korts stöd, 6 sang med maximum, passar annars.`)
        if (same(cb, 6, 'NT')) return R('6NT till spel', `6 sang — lillslam i sang efter transfern (exakt 5-korts, jämn hand i slamzonen).`)
      }
      if ((same(r, 4, 'D') && same(c, 4, 'H')) || (same(r, 4, 'H') && same(c, 4, 'S'))) {
        if (same(cb, 4, 'NT')) return R('1430 RKC', `4 sang — essfråga (1430 RKC) med ${NAME[c.strain]} som trumf (Texas visade 6+). Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`)
      }
    }
    // Öppnarens accept av den kvantitativa 4NT efter transfern: 6 i högfärgen (max + 3-korts stöd) eller 6 sang.
    if (k >= 0 && u.bids[k].cb.level === 2 && n === k + 4 && seat === u.opener && same(last, 4, 'NT') && cb.level === 6) {
      const r = u.bids[k + 1].cb
      const c = u.bids[k + 2].cb
      if ((same(r, 3, 'D') && same(c, 3, 'H')) || (same(r, 3, 'H') && same(c, 3, 'S'))) {
        return R('accepterar slaminbjudan', `${B(cb)} — accepterar den kvantitativa slaminbjudan (maximum${cb.strain !== 'NT' ? ', med 3-korts stöd i partnerns 5-korts' : ''}).`)
      }
    }
    // Öppnarens 3 sang på svararens högfärgsvisning (Puppet 3♥/3♠/4♦/4♣, transfer + 3♠/4♥) → 4NT är kvantitativt.
    if (k >= 0 && u.bids[k].cb.level === 2 && seat === u.responder && same(last, 3, 'NT') && partnerLast && n === k + 5 && same(cb, 4, 'NT')) {
      return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan: partnern valde 3 sang på min högfärgsvisning (ingen fit). Bjud 6 sang med maximum, passa med minimum.`)
    }
  }
  if (puppetAsked(u) && n === naturalNTBase(u) + 3 && seat === u.responder) {
    const a = u.bids[n - 1].cb
    if (same(a, 3, 'H') && same(cb, 3, 'S')) return R(PUPPET.agree, `3♠ — hjärter är trumf (partnerns 5-korts), slamintresse. Säger inget om spader. Partnern visar en kontroll under 4♥ eller stannar i 4♥.`)
    if (same(a, 3, 'S') && same(cb, 4, 'H')) return R(PUPPET.agree, `4♥ — spader är trumf (partnerns 5-korts), slamintresse. Säger inget om hjärter. Partnern visar en kontroll under 4♠ eller stannar i 4♠.`)
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan utan högfärgsfit efter Puppet Stayman: bjud 6 sang med maximum, passa med minimum.`)
    if (same(cb, 6, 'NT')) return R('6NT till spel', `6 sang — lillslam i sang, ingen högfärgsfit.`)
  }

  // Sjöbergs 5NT (§6.3): frågaren bjuder 5NT efter nyckelkortssvaret.
  const rkc = rkcSequence(seat, prior)
  if (rkc && rkc.answer && seat === rkc.asker && same(cb, 5, 'NT')) {
    return R('Sjöberg 5NT', `5 sang — kungfråga (Sjöberg): alla fem nyckelkort är på plats (storslam med tre av fyra kungar i paret); partnern visar VILKEN kung (6 i färgen, 6 i trumf = ingen).`)
  }
  if (rkc && rkc.answer && cb.level >= 6 && same(last, 5, 'NT') && seat === PARTNER[rkc.asker]) {
    const tsym = SYMBOL[rkc.trump]
    if (cb.strain === rkc.trump && cb.level === 6) return R('Sjöberg 5NT', `6${tsym} — svar på kungfrågan: ingen sidokung.`)
    if (cb.strain === rkc.trump && cb.level === 7) return R('Sjöberg 5NT', `7${tsym} — svar på kungfrågan: två eller alla tre användbara kungar.`)
    return R('Sjöberg 5NT', `${B(cb)} — svar på kungfrågan: kungen i ${name}.`)
  }
  // Slam i överenskommen trumf = avslut.
  if (cb.level >= 6 && cb.strain !== 'NT' && (trump === cb.strain || (rkc && rkc.trump === cb.strain))) {
    return R('slamavslut', `${B(cb)} — ${cb.level === 7 ? 'storslam' : 'lillslam'} i ${name}, till spel.`)
  }
  if (same(cb, 6, 'NT')) return R('6NT till spel', `6 sang — lillslam i sang, till spel.`)
  if (same(cb, 7, 'NT')) return R('slamavslut', `7 sang — storslam i sang, till spel.`)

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
    return R('Gerber', `4♣ — Gerber: essfråga över partnerns sang. Partnern svarar 4♦ = 0/4 ess, 4♥ = 1, 4♠ = 2, 4NT = 3. Säger inget om klöver.`)
  }
  if (n >= 2 && same(last, 4, 'C') && partnerLast && !trump && !jumpRaise2over1(n - 1) && !ownClubsTwice(n - 1) && u.bids[n - 2].seat === seat && u.bids[n - 2].cb.strain === 'NT' && u.bids[n - 2].cb.level <= 3 && isNaturalNT(u, n - 2) && cb.level === 4) {
    const ess: Record<string, string> = { D: '0 eller 4 ess', H: '1 ess', S: '2 ess', NT: '3 ess' }
    if (ess[cb.strain]) return R('Gerber', `${B(cb)} — svar på Gerber: ${ess[cb.strain]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`)
  }
  // Gerbers kungfråga 5♣ efter ess-svaret, och svaren på den (§6.4) —
  // #95-granskningen: 5♣ lästes som "stannar i utgång efter kontrollbuden".
  const gerberAt = (k: number) =>
    k >= 1 && same(u.bids[k].cb, 4, 'C') && !trump && !jumpRaise2over1(k) && !ownClubsTwice(k) && u.bids[k - 1].seat !== u.bids[k].seat && u.bids[k - 1].cb.strain === 'NT' && u.bids[k - 1].cb.level <= 3 && isNaturalNT(u, k - 1)
  if (gerberAt(n - 2) && u.bids[n - 2].seat === seat && partnerLast && last.level === 4 && last.strain !== 'NT' && same(cb, 4, 'NT')) {
    return R('Gerber: stannar', `4 sang — stannar efter Gerber-svaret: två ess saknas. Till spel, ingen essfråga.`)
  }
  if (gerberAt(n - 2) && u.bids[n - 2].seat === seat && partnerLast && last.level === 4 && same(cb, 5, 'C')) {
    return R('Gerber kungfråga', `5♣ — kungfråga (Gerber) efter ess-svaret. Partnern svarar 5♦ = 0/4 kungar, 5♥ = 1, 5♠ = 2, 5 sang = 3. Säger inget om klöver.`)
  }
  if (gerberAt(n - 3) && partnerLast && same(last, 5, 'C') && cb.level === 5) {
    const kungar: Record<string, string> = { D: '0 eller 4 kungar', H: '1 kung', S: '2 kungar', NT: '3 kungar' }
    if (kungar[cb.strain]) return R('Gerber kungfråga', `${B(cb)} — svar på Gerbers kungfråga: ${kungar[cb.strain]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`)
  }

  // 4NT: kvantitativt över partnerns sangöppning/3NT utan trumf — annars essfråga
  // (över ett 1NT/2NT-ÅTERBUD med egen visad färg som trumf, §5.7).
  if (same(cb, 4, 'NT')) {
    const ntBase = naturalNTBase(u)
    if (partnerNT && !trump && (ntBase === n - 1 || last.level === 3)) {
      return last.level === 3 && ntBase < 0
        ? R('slamtrevare efter 3NT', `4 sang — slamtrevare över partnerns 3 sang: kvantitativ inbjudan, bjud 6 sang med maximum, passa annars.`)
        : R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan över partnerns sang: bjud 6 sang med maximum, passa med minimum.`)
    }
    // 4NT direkt över partnerns sang-ÅTERBUD (1x–1M–1NT/2NT–4NT) är kvantitativt
    // (§5.7; motorbytet familj 6, 2026-09-05): essfrågan för en egen färg går
    // via Gerber 4♣ där, så partnern aldrig behöver gissa vad 4NT menar.
    if (partnerLast && !trump && last.strain === 'NT' && last.level <= 2 && u.bids.slice(0, n - 1).some((b) => b.seat === PARTNER[seat] && b.cb.strain !== 'NT')) {
      return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan över partnerns sang-återbud: bjud 6 sang med maximum, passa med minimum.`)
    }
    // Naket 4NT utan satt trumf = essfrågan i sidans SENAST naturligt bjudna
    // färg (§5b beslut 14, 2026-09-06: 1♦–1♠–2♥–4NT = hjärter) — inte frågarens
    // egen färg.
    const t = trump ?? askTrumpFallback(seat, prior)
    if (t) {
      return R('1430 RKC', `4 sang — essfråga (1430 RKC) med ${NAME[t]} som trumf. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`)
    }
    return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan: bjud 6 sang med maximum, passa annars.`)
  }
  if (n >= 2 && same(last, 4, 'NT') && partnerLast && !trump && u.bids[n - 2].cb.strain === 'NT' && u.bids[n - 2].seat === seat) {
    if (same(cb, 6, 'NT')) return R('accepterar slaminbjudan', `6 sang — accepterar den kvantitativa slaminbjudan (maximum).`)
  }

  // 5M direkt över partnerns 1NT-återbud (1x–1M–1NT–5M) är ingen slaminbjudan
  // sedan §5b beslut 1 (2026-09-05): inbjudan/essfrågan går via New Minor
  // Forcing (§5.7). Budet läses som utgång-plus i egen färg, till spel.
  if (!rkc && cb.level === 5 && isMajor(cb.strain) && n === 3 && partnerLast && same(last, 1, 'NT') && u.bids[1].cb.level === 1 && seat === u.responder) {
    return N(`5${sym} — 6+ ${name}, till spel. Slaminbjudan över 1 sang-återbudet går via New Minor Forcing (§5.7), inte 5${sym}.`, 'avslut')
  }
  // Slaminbjudan 5M (kaptensregeln 31–32) och accepten 6M.
  if (!rkc && cb.level === 5 && isMajor(cb.strain)) {
    return R('slaminbjudan', `5${sym} — slaminbjudan i ${name}: bjud 6${sym} med mer än blott minimum, passa annars.`)
  }
  if (trump && isMajor(trump) && same(cb, 6, trump) && partnerLast && same(last, 5, trump)) {
    return R('slaminbjudan: accept', `6${sym} — accepterar slaminbjudan.`)
  }

  // Avslut i trumf efter partnerns kontrollbud.
  if (trump && lastWasCue && cb.strain === trump && isGameLevel(cb)) {
    return R('cue: avslut', `${B(cb)} — stannar i utgång efter kontrollbuden: inget mer att visa.`)
  }

  // Kontrollbud som SÄTTER trumfen (utgångskrav utan satt trumf): svararens
  // 4-lägesbud över 3NT under utgång i partnerns färg (regeln i impliedCueTrump).
  if (!trump && gf && seat === u.responder) {
    const ps = [...u.bids].reverse().find((b) => b.seat === PARTNER[seat] && partnerS.has(b.cb.strain))?.cb.strain ?? null
    const balanced = (u.bids.length > 1 && same(u.bids[0].cb, 2, 'C') && same(u.bids[1].cb, 2, 'NT')) || puppetFiveCardShown(u)
    const t = impliedCueTrump(cb, ps, partnerS, own, balanced)
    if (t) {
      return R('cue-bid', `Kontrollbud ${B(cb)} — sätter partnerns ${NAME[t]} som trumf och visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name}, slamintresse. Partnern cue:ar en egen kontroll eller stannar i ${gameIn(t).level}${SYMBOL[t]}.`)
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
      return R('cue-bid', `Kontrollbud ${B(cb)} — ${NAME[trump]} är trumf, så budet visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name} och slamintresse. Partnern cue:ar en egen kontroll eller stannar i ${game.level}${tsym}.`)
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
    if (theirs.has(cb.strain)) {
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
  const mot = L === 1 ? '15–17' : L === 2 && k === 0 ? '20–21' : L === 2 ? '22–24' : '25–27'

  if (m === 1 && !meOpener) {
    // Svararens första bud över sangen.
    if (cb.level === L + 1) {
      if (cb.strain === 'C') {
        if (L === 1) return R('Stayman', `2♣ — Stayman: frågar efter partnerns 4-korts högfärg (svar 2♦ = ingen, 2♥/2♠ = den högfärgen). Säger inget om klöver.`)
        return R(PUPPET.ask, `3♣ — Puppet Stayman: frågar efter partnerns 5-korts högfärg (svar 3♥/3♠), i andra hand en 4-korts (3♦ = minst en, 3NT = ingen). Lovar utgångsvärden och minst en 3-korts högfärg. Säger inget om klöver.`)
      }
      if (cb.strain === 'D' || cb.strain === 'H') {
        const target = cb.strain === 'D' ? 'hjärter' : 'spader'
        return R(L === 1 ? 'Jacoby-transfer' : 'transfer (2NT)', `${B(cb)} — Jacoby-transfer: visar 5+ ${target}, partnern bjuder ${target} (säger inget om ${name}).`)
      }
      if (cb.strain === 'S') {
        return L === 1
          ? R('Minor Suit Stayman', `2♠ — Minor Suit Stayman: 5-4+ i lågfärgerna utan högfärg, utgångs-/slamintresse (säger inget om spader).`)
          : R('minorfråga (2NT)', `3♠ — minorfråga: 5-4+ i lågfärgerna, slamintresse. Säger inget om spader.`)
      }
      if (cb.strain === 'NT' && L === 1) return R('inbjudan', `2 sang — inbjudan till 3 sang: 8–9 hp balanserad, ingen 4-korts högfärg.`)
      if (cb.strain === 'NT' && L === 2) return R('3NT till spel', `3 sang — till spel mittemot ${mot} balanserad.`)
    }
    if (cb.level === 3 && isMinor(cb.strain) && L === 1) {
      return R(LÅGFÄRGSKRAV, `3${sym} — naturligt: 6+ ${name}, utgångskrav med slamintresse. Partnern visar högfärgsstopp: 3 sang = båda, 3♥/3♠ = bara den, 4${sym} = ingen.`)
    }
    if (cb.level === L + 2 && cb.strain !== 'NT' && L === 1) {
      return N(`3${sym} — naturligt: 6+ ${name} med utgångsstyrka och slamintresse. Utgångskrav.`, 'utgangskrav')
    }
    if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — till spel: balanserad utgångshand mittemot ${mot}, ingen 4-korts högfärg att leta.`)
    if (cb.level === 4 && (cb.strain === 'D' || cb.strain === 'H')) {
      const target = cb.strain === 'D' ? 'hjärter' : 'spader'
      return R(L === 1 ? 'Texas' : 'Texas (2NT)', `${B(cb)} — Texas-transfer: 6+ ${target} med utgångsstyrka; partnern bjuder 4 ${target}${L === 2 ? ' (med slamvärden följer 4 sang som essfråga)' : ' — utan slamintresse'}. Säger inget om ${name}.`)
    }
    if (same(cb, 4, 'S') || same(cb, 4, 'H')) return N(`${B(cb)} — till spel: lång ${name}, utgång utan slamintresse.`, 'avslut')
    if (cb.level === 5 && isMinor(cb.strain)) return N(`${B(cb)} — till spel i ${name}.`, 'avslut')
    return null
  }

  if (m === 2 && meOpener) {
    // Sangöppnarens svar på svararens konvention.
    const r = rel[1].cb
    if (same(r, L + 1, 'C')) {
      if (L === 1) {
        if (cb.level === 2 && cb.strain === 'D') return R('Stayman-svar', `2♦ — svar på Stayman: ingen 4-korts högfärg. Säger inget om ruter.`)
        if (cb.level === 2 && cb.strain === 'H') return R('Stayman-svar', `2♥ — svar på Stayman: 4 hjärter (kan ha 4 spader också).`)
        if (cb.level === 2 && cb.strain === 'S') return R('Stayman-svar', `2♠ — svar på Stayman: 4 spader, förnekar 4 hjärter.`)
      } else {
        const a = puppetAnswerMeaning(cb)
        if (a) return a
      }
    }
    if (same(r, L + 1, 'D') || same(r, L + 1, 'H')) {
      const target = r.strain === 'D' ? 'H' : 'S'
      if (cb.strain === target && cb.level === L + 1) return R('fullföljd transfer', `${B(cb)} — fullföljer partnerns Jacoby-transfer (partnern visade 5+ ${name}). Säger inget om egen längd i ${name}.`)
      if (cb.strain === target && cb.level === L + 2) return R('superaccept', `${B(cb)} — superaccept av transfern: 4-korts ${name} och maximum, inbjuder utgång.`)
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
      const key = `${cb.level}${cb.strain}`
      if (svar[key]) return R('MSS-svar', `${B(cb)} — svar på Minor Suit Stayman: ${svar[key]}.`)
    }
    if (same(r, 3, 'S') && L === 2) {
      return R('minorsvar', `${B(cb)} — svar på minorfrågan: ${cb.strain === 'NT' ? 'ingen 4-korts lågfärg' : `4+ ${name}`}.`)
    }
    if (r.level === 4 && (r.strain === 'D' || r.strain === 'H') && cb.level === 4 && cb.strain === (r.strain === 'D' ? 'H' : 'S')) {
      return R('fullföljd Texas', `${B(cb)} — fullföljer Texas-transfern; partnern visade 6+ ${name}, till spel.`)
    }
    if (same(r, L + 1, 'NT') && L === 1) {
      if (same(cb, 3, 'NT')) return R('accepterar inbjudan', `3 sang — accepterar inbjudan (16–17 hp).`)
    }
    if (r.level === 3 && isMinor(r.strain) && L === 1) {
      if (same(cb, 3, 'NT')) return R(LÅGFÄRGSKRAV_SVAR, `3 sang — stopp i båda högfärgerna.`, 'ej-krav')
      if (cb.level === 3 && isMajor(cb.strain)) return R(LÅGFÄRGSKRAV_SVAR, `${B(cb)} — stopp i ${name} men inte i ${NAME[otherMajor(cb.strain)]}. Krav. Säger inget om längd.`)
      if (same(cb, 4, r.strain)) return R(LÅGFÄRGSKRAV_SVAR, `${B(cb)} — inget högfärgsstopp; ${name} blir trumf. Krav till 5${sym}.`)
    }
    if (r.level === 3 && r.strain !== 'NT' && L === 1) {
      if (same(cb, 3, 'NT')) return N(`3 sang — inget stöd för partnerns ${NAME[r.strain]}; till spel i sang.`, 'avslut')
      if (cb.strain === r.strain) return N(`${B(cb)} — höjer partnerns 6-korts ${name}${isGameLevel(cb) ? ', till spel' : ' — stöd, slamintresse'}.`, below(cb, 'utgangskrav'))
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
        if (cb.level === L + 1 && isMajor(cb.strain) && L === 1) return R('inbjudan', `${B(cb)} — 5-korts ${name} (5-4 i högfärgerna), inbjudan (8–9 hp).`)
        if (cb.level === L + 2 && isMajor(cb.strain) && L === 1) return R('Smolen', `${B(cb)} — Smolen: 4 ${name} och 5 ${NAME[otherMajor(cb.strain)]}, utgångskrav. Partnern bjuder 4 ${NAME[otherMajor(cb.strain)]} med 3-korts stöd, annars 3 sang.`)
      }
      if (isMajor(ans.strain) && cb.strain === ans.strain) {
        if (isGameLevel(cb)) return R('till spel', `${B(cb)} — utgång i den hittade ${name}fiten.`)
        return R('inbjudan', `${B(cb)} — höjer partnerns ${name} till 3: inbjudan (4 stöd, 8–9 hp).`)
      }
      // 3 sang är alltid till spel — även över 2 sang, där L + 1 = 3 (annars lästes den som inbjudan).
      if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — till spel: ingen högfärgsfit hittad.`)
      if (same(cb, L + 1, 'NT')) return R('inbjudan', `${B(cb)} — inbjudan utan högfärgsfit (8–9 hp).`)
      if (isMajor(cb.strain) && isGameLevel(cb)) return R('till spel', `${B(cb)} — utgång i ${name}.`)
    }
    if (same(mine, L + 1, 'D') || same(mine, L + 1, 'H')) {
      // Efter transfer + fullföljd (eller superaccept).
      const target = mine.strain === 'D' ? 'H' : 'S'
      if (cb.strain === target) {
        if (isGameLevel(cb)) return R('till spel', `${B(cb)} — 6+ ${name}, utgång till spel.`)
        return R('inbjudan', `${B(cb)} — 6+ ${name}, inbjudan till utgång.`)
      }
      // Över 2 sang (Puppet-strukturen, 2026-09-15): 5♥4♠ visar spadern med 3♠
      // under 3 sang; 5-5 visar hjärtern med 4♥ (öppnaren väljer högfärg).
      if (L === 2 && target === 'H' && same(cb, 3, 'S')) return R(PUPPET.transferFourSpades, `3♠ — 5 hjärter och 4 spader, utgångskrav: partnern bjuder 4♠ med 4 spader, 4♥ med 3 hjärter, annars 3 sang.`)
      if (L === 2 && target === 'S' && same(cb, 4, 'H')) return R(PUPPET.transferFiveHearts, `4♥ — 5 spader och 5 hjärter: partnern väljer 4♥ eller 4♠.`)
      // 3 sang före inbjudan: över 2 sang är L + 1 = 3, och 3 sang är till spel.
      if (same(cb, 3, 'NT')) return R('till spel', `3 sang — 5 ${NAME[target]}, balanserad utgångshand; partnern väljer 3 sang eller 4 ${NAME[target]}.`)
      if (same(cb, L + 1, 'NT')) return R('inbjudan', `${B(cb)} — 5 ${NAME[target]}, balanserad, inbjudan (8–9 hp). Partnern väljer sang eller ${NAME[target]}.`)
      if (same(cb, 2, 'S') && target === 'H' && L === 1) return R('inbjudan', `2♠ — 5 hjärter och 5 spader, inbjudan (8–9 hp).`)
      if (same(cb, 3, 'H') && target === 'S' && L === 1) return R('ny färg (GF)', `3♥ — 5 spader och 5 hjärter, utgångskrav: partnern väljer högfärg.`)
      if (cb.level === L + 2 && cb.strain !== 'NT' && cb.strain !== target) return R('ny färg (GF)', `${B(cb)} — 5+ ${NAME[target]} och 4+ ${name}, utgångskrav.`)
    }
    if (same(mine, 2, 'S') && L === 1) {
      if (same(cb, 3, 'NT')) return R('till spel', `3 sang — till spel efter Minor Suit Stayman.`)
      // Efter Minor Suit Stayman + öppnarens 3m: 4m sätter trumfen (krav) — steg 5 budväg 2a (2026-10-09).
      if (cb.level === 4 && isMinor(cb.strain) && rel.length === 4 && same(rel[1].cb, 2, 'S') && rel[2].cb.strain === cb.strain) {
        return R('sätter trumfen (krav)', `${B(cb)} — sätter ${name} som trumf efter Minor Suit Stayman: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${SYMBOL[cb.strain]}.`, 'utgangskrav')
      }
      if (isMinor(cb.strain)) return N(`${B(cb)} — ${isGameLevel(cb) ? 'utgång i' : 'naturligt, sätter'} ${name} som trumf${isGameLevel(cb) ? '' : ' — utgångskrav'}.`, below(cb, 'utgangskrav'))
    }
    if (same(mine, 3, 'S') && L === 2) {
      if (same(cb, 3, 'NT')) return R('till spel', `3 sang — till spel efter minorfrågan.`)
      if (isMinor(cb.strain)) return N(`${B(cb)} — sätter ${name} som trumf, slamintresse.`, below(cb, 'slamintresse'))
    }
    if (mine.level === 3 && isMinor(mine.strain) && L === 1 && same(cb, 4, mine.strain)) {
      return R('sätter trumfen (krav)', `${B(cb)} — sätter ${name} som trumf: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${sym}.`, 'utgangskrav')
    }
    if (mine.level === 3 && mine.strain !== 'NT' && L === 1 && (cb.strain === mine.strain || cb.strain === 'NT') && isGameLevel(cb)) {
      return R('till spel', `${B(cb)} — utgång till spel.`)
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
      if (same(inv, 4, 'NT') && cb.level === 6) return R('accepterar slaminbjudan', `${B(cb)} — accepterar den kvantitativa slaminbjudan (maximum${cb.strain !== 'NT' ? ', med 3-korts stöd' : ''}).`)
    }
    // Ny färg på 3-läget efter överföringen = utgångskrav, ingen inbjudan (#138/#139).
    const mål = L === 1 && same(rel[1].cb, 2, 'D') ? 'H' : L === 1 && same(rel[1].cb, 2, 'H') ? 'S' : null
    if (mål && inv.level === 3 && inv.strain !== 'NT' && inv.strain !== mål) {
      if (same(cb, 3, mål)) return R('stöd efter transfer (krav)', `${B(cb)} — tre kort i partnerns ${name}: trumfen är satt, utgångskravet står.`)
      if (same(cb, 3, 'NT')) return R('till spel', `3 sang — högst två kort i partnerns ${NAME[mål]}, till spel.`)
      if (cb.level === 4 && isMajor(cb.strain)) return R('väljer högfärgsutgång', `${B(cb)} — väljer utgång i ${name}.`)
    }
    if (isGameLevel(cb)) return R('accepterar inbjudan', `${B(cb)} — accepterar partnerns inbjudan (mer än minimum).`)
    if (cb.strain === inv.strain || (isMajor(cb.strain) && cb.level === 3)) return R('avböjer inbjudan: rättelse', `${B(cb)} — minimum: avböjer inbjudan och rättar till ${name} som slutkontrakt (3-korts stöd). Partnern passar.`)
    return null
  }

  if (m >= 5) {
    if (isGameLevel(cb)) return R('till spel', `${B(cb)} — placerar utgången.`)
  }
  return null
}

// ---- Puppet Stayman över 2 sang (ägardirektiv 2026-09-15) -------------------
// Delas av sangsystemet (2NT-öppning / 2♣–2♦–2NT) och systems on efter vårt
// 2NT-inkliv. Texterna beskriver budets LÖFTE, aldrig handen.

/** Öppnarens svar på 3♣ (Puppet Stayman). */
function puppetAnswerMeaning(cb: ParsedBid): CallInterpretation | null {
  if (same(cb, 3, 'D')) return R(PUPPET.answer, `3♦ — svar på Puppet Stayman: minst en 4-korts högfärg, ingen 5-korts. Partnern bjuder den högfärg hen INTE har (3♥ = 4 spader, 3♠ = 4 hjärter, 4♦ = båda). Säger inget om ruter.`)
  if (same(cb, 3, 'H')) return R(PUPPET.answer, `3♥ — svar på Puppet Stayman: 5 hjärter.`)
  if (same(cb, 3, 'S')) return R(PUPPET.answer, `3♠ — svar på Puppet Stayman: 5 spader.`)
  if (same(cb, 3, 'NT')) return R(PUPPET.answerNone, `3 sang — svar på Puppet Stayman: varken 4- eller 5-korts högfärg. Till spel (partnern kan gå vidare med slamvärden).`)
  return null
}

/** Svararens fortsättning efter öppnarens Puppet-svar (`ans`). */
function puppetContinuationMeaning(cb: ParsedBid, ans: ParsedBid, mot: string): CallInterpretation | null {
  if (same(ans, 3, 'D')) {
    if (same(cb, 3, 'H')) return R(PUPPET.fourSpades, `3♥ — Puppet: 4 spader, inte 4 hjärter (bjuder högfärgen jag inte har, så partnern blir spelförare). Partnern bjuder 4♠ med 4 spader, annars 3 sang.`)
    if (same(cb, 3, 'S')) return R(PUPPET.fourHearts, `3♠ — Puppet: 4 hjärter, inte 4 spader (bjuder högfärgen jag inte har). Partnern bjuder 4♥ med 4 hjärter, annars 3 sang.`)
    if (same(cb, 4, 'D')) return R(PUPPET.both, `4♦ — Puppet: båda högfärgerna, ingen slamambition. Partnern bjuder sin 4-korts högfärg (fiten är garanterad).`)
    if (same(cb, 4, 'C')) return R(PUPPET.bothSlam, `4♣ — Puppet: båda högfärgerna med slamintresse. Partnern bjuder sin 4-korts högfärg på 4-läget; sedan essfråga eller inbjudan. Säger inget om klöver.`)
    if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — ingen 4-korts högfärg (letade en 5-3-fit): till spel mittemot ${mot}.`)
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan utan högfärgsfit: bjud 6 sang med maximum, passa med minimum.`)
    if (same(cb, 6, 'NT')) return R('6NT till spel', `6 sang — lillslam i sang, ingen högfärgsfit.`)
    return null
  }
  if (same(ans, 3, 'H') || same(ans, 3, 'S')) {
    if (cb.strain === ans.strain && cb.level === 4) return R('till spel', `${B(cb)} — utgång i partnerns 5-korts ${NAME[ans.strain]} (3+ stöd).`)
    if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — ingen fit i partnerns 5-korts ${NAME[ans.strain]}: till spel.`)
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan utan fit i partnerns ${NAME[ans.strain]}: bjud 6 sang med maximum.`)
    if (same(cb, 6, 'NT')) return R('6NT till spel', `6 sang — lillslam i sang.`)
    return null
  }
  if (same(ans, 3, 'NT')) {
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan över partnerns 3 sang: bjud 6 sang med maximum.`)
    if (same(cb, 6, 'NT')) return R('6NT till spel', `6 sang — lillslam i sang.`)
  }
  return null
}

/** Öppnarens val efter svararens placering i Puppet-strukturen (`resp` = svararens första bud, `ans` = mitt svar, `place` = svararens placering). */
function puppetChoiceMeaning(cb: ParsedBid, resp: ParsedBid, ans: ParsedBid, place: ParsedBid): CallInterpretation | null {
  if (same(resp, 3, 'C') && same(ans, 3, 'D')) {
    if (same(place, 3, 'H')) {
      if (same(cb, 4, 'S')) return R(PUPPET.choose, `4♠ — partnern visade 4 spader och jag har 4: utgång i 4-4-fiten.`)
      if (same(cb, 3, 'NT')) return R(PUPPET.choose, `3 sang — partnern visade 4 spader, jag har inte 4: till spel i sang.`)
    }
    if (same(place, 3, 'S')) {
      if (same(cb, 4, 'H')) return R(PUPPET.choose, `4♥ — partnern visade 4 hjärter och jag har 4: utgång i 4-4-fiten.`)
      if (same(cb, 3, 'NT')) return R(PUPPET.choose, `3 sang — partnern visade 4 hjärter, jag har inte 4: till spel i sang.`)
    }
    if ((same(place, 4, 'D') || same(place, 4, 'C')) && cb.level === 4 && isMajor(cb.strain)) {
      return R(PUPPET.choose, `${B(cb)} — partnern visade båda högfärgerna${same(place, 4, 'C') ? ' med slamintresse' : ''}: min 4-korts ${NAME[cb.strain]} blir trumf${same(place, 4, 'C') ? ' (partnern går vidare)' : ', till spel'}.`)
    }
    return null
  }
  if (same(resp, 3, 'D') && same(ans, 3, 'H') && same(place, 3, 'S')) {
    if (same(cb, 4, 'S')) return R('väljer högfärgsutgång', `4♠ — partnern visade 5 hjärter och 4 spader; 4-korts spader → 4-4-fiten.`)
    if (same(cb, 4, 'H')) return R('väljer högfärgsutgång', `4♥ — partnern visade 5 hjärter och 4 spader; 3-korts hjärter → 5-3-fiten.`)
    if (same(cb, 3, 'NT')) return R('till spel', `3 sang — partnern visade 5 hjärter och 4 spader; varken 3 hjärter eller 4 spader.`)
    return null
  }
  if (same(resp, 3, 'H') && same(ans, 3, 'S') && same(place, 4, 'H')) {
    if (same(cb, 4, 'S')) return R('väljer högfärgsutgång', `4♠ — partnern visade 5 spader och 5 hjärter; fler spader än hjärter.`)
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

  if (n === 1 && !isOpener) {
    if (same(cb, 2, 'D')) return R('2♦ väntebud', `2♦ — väntebud på stark 2♣: 0–7 hp, konstgjort. Säger inget om ruter.`)
    if ((cb.level === 2 && isMajor(cb.strain)) || (cb.level === 3 && isMinor(cb.strain))) return R('2♣-positivt', `${B(cb)} — positivt svar på 2♣: 8+ hp med 5+ ${name}. Utgångskrav.`)
    if (same(cb, 2, 'NT')) return R('2♣-positivt', `2 sang — positivt svar på 2♣: 8+ hp, balanserad. Utgångskrav.`)
    return null
  }
  const waiting = same(b[1].cb, 2, 'D')
  if (n === 2 && isOpener) {
    if (waiting) {
      if (same(cb, 2, 'NT')) return R('rebid: 2NT (22–24)', `Återbud 2 sang efter 2♣–2♦: 22–24 hp balanserad. Ej krav — partnern passar med 0–2 hp, annars sangsystemet (Stayman/transfer).`)
      if (same(cb, 3, 'NT')) return R('rebid: 3NT (25–27)', `Återbud 3 sang efter 2♣–2♦: 25–27 hp balanserad. Ej krav — partnern passar under slamzonen, 6 sang med 8+.`)
      if (same(cb, 4, 'NT')) return R('rebid: 4NT (28–30)', `Återbud 4 sang efter 2♣–2♦: 28–30 hp balanserad. Ej krav — partnern passar med 0–4, 6 sang med 5+.`)
      if (cb.strain !== 'NT') return R('rebid: krav-färg', `${B(cb)} — naturlig färg (5+) efter 2♣: krav 1 rond. Partnern letar utgång.`)
      return null
    }
    // Positivt svar → utgångskrav.
    const resp = b[1].cb
    if (resp.strain !== 'NT' && cb.strain === resp.strain) return R('rebid: stöd (GF)', `${B(cb)} — stöd i partnerns ${name}${isGameLevel(cb) ? ', minimum (snabb utgång)' : ' — trumfen satt, slamutredning kan följa'}.`, below(cb, 'utgangskrav'))
    if (same(cb, 3, 'NT')) return R('rebid: 3NT (GF)', `3 sang — balanserad efter positivt svar, ingen egen 5-färg. Utgångskravet står; partnern går vidare med slamintresse.`, below(cb, 'utgangskrav'))
    if (cb.strain === 'NT') return R('rebid: 2NT (GF)', `${B(cb)} — balanserad efter positivt svar. Utgångskravet står.`, below(cb, 'utgangskrav'))
    return R('rebid: ny färg (GF)', `${B(cb)} — naturlig färg (5+) efter positivt svar. Utgångskravet står.`, below(cb, 'utgangskrav'))
  }
  const secondNeg = secondNegativeIndex(u)
  if (n === 3 && !isOpener && waiting) {
    const reb = b[2].cb
    if (reb.strain !== 'NT' && isSecondNegative(reb, cb)) return R('andra negativa', `2 sang — andra negativa: 0–3 hp, riktig bottenhand utan fit och utan 5-kortsfärg. Säger inget om sang. Öppnaren får stanna lågt.`)
    if (cb.strain === reb.strain) return R('höjning (GF)', `${B(cb)} — stöd i partnerns ${name}${isGameLevel(cb) ? ', minimum (snabb utgång)' : ', utgångskravet står'}.`, below(cb, 'utgangskrav'))
    if (cb.strain === 'NT') return isGameLevel(cb) ? R('3NT till spel', `3 sang — till spel, ingen fit.`) : R('ny färg (GF)', `${B(cb)} — naturlig sang efter kravfärgen, utgångskravet står.`, 'utgangskrav')
    if (isMajor(reb.strain) && cb.level === 3 && isMinor(cb.strain)) return R('ny färg (GF)', `${B(cb)} — naturligt: 5+ ${name}, 0–7 hp (bjuder sin riktiga färg så 2♣-öppnaren får beskriva igen). Utgångskravet står.`, below(cb, 'utgangskrav'))
    return R('ny färg (GF)', `${B(cb)} — ny färg (5+, eller 4-korts högfärg under 3 sang) efter kravfärgen. Utgångskravet står.`, below(cb, 'utgangskrav'))
  }
  if (n >= 3) {
    if (secondNeg >= 0) {
      // Efter andra negativa (2NT): öppnaren får stanna lågt.
      const own = b[2].cb
      if (isOpener && cb.strain === own.strain && !isGameLevel(cb)) return R('rebid: egen färg', `${B(cb)} — rebjuder färgen lågt efter andra negativa: ej krav, partnern får passa.`)
      if (isGameLevel(cb)) return R('utgång', `${B(cb)} — utgång på egen hand.`)
      if (isOpener && n === 4 && cb.strain !== 'NT') return R('rebid: ny färg', `${B(cb)} — andra färgen (4+) efter andra negativa: naturligt, ej krav — partnern väljer.`)
      if (!isOpener && cb.strain === own.strain) return isGameLevel(cb) ? R('höjning', `${B(cb)} — höjer med 3 trumf och något av värde.`) : R('preferens', `${B(cb)} — preferens till öppnarens första färg. Ej krav.`)
      return N(`${B(cb)} — naturligt efter andra negativa.`, 'ej-krav')
    }
    // Utgångskravet står tills utgång.
    if (isGameLevel(cb)) return R('utgång', `${B(cb)} — utgång${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
    // 2♣ är ingen klöverfärg och 2♦ ingen ruterfärg (§4.4) — bara äkta färger räknas.
    const äkta = b.filter((_, k) => !(k === 0) && !(k === 1 && waiting))
    const partnerSuits = new Set(äkta.filter((x) => x.seat === PARTNER[seat]).map((x) => x.cb.strain))
    const ownSuits = new Set(äkta.filter((x) => x.seat === seat).map((x) => x.cb.strain))
    if (cb.strain !== 'NT' && partnerSuits.has(cb.strain)) return R('höjning (GF)', `${B(cb)} — stöd i partnerns ${name}, utgångskravet står.`, 'utgangskrav')
    if (cb.strain !== 'NT' && ownSuits.has(cb.strain)) {
      // Svararens rebud efter öppnarens egen färg (§5b beslut 7): 6+ eller bra 5, förnekar 3-stöd.
      if (!isOpener && b[1].cb.strain !== 'NT' && b[2].cb.strain !== 'NT') return R('2♣: rebud egen färg (GF)', `${B(cb)} — rebjuder egen ${name}: 6+ kort, eller 5 i en obalanserad hand (bra färg eller sidokorthet); förnekar 3-korts stöd i partnerns färg. Utgångskravet står.`, 'utgangskrav')
      return R('rebid: egen färg (GF)', `${B(cb)} — rebjuder egen ${name} (6+), utgångskravet står.`, 'utgangskrav')
    }
    if (cb.strain === 'NT') return R('rebid: 2NT (GF)', `${B(cb)} — naturlig sang, utgångskravet står.`, 'utgangskrav')
    return R('ny färg (GF)', `${B(cb)} — ny färg, naturligt. Utgångskravet står.`, 'utgangskrav')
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
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]

  if (n === 1 && !isOpener) {
    if (same(cb, 1, 'S') && M === 'H') return R('ny färg (1-läget)', `1♠ — 4+ spader, 6+ hp. Krav 1 rond.`)
    if (same(cb, 1, 'NT')) {
      // Passad hand (§5b beslut 5): samma bud, samma kravnivå — men limithöjningen
      // gick via Drury, så 1NT döljer ingen 3-korts limithöjning.
      if (u.responderPassed) return R('semi-forcing 1NT', `1 sang — semi-forcing, passad hand: 6–11 hp utan Drury-höjning (limithöjningen hade gått via 2♣/2♦). Naturligt, ej krav — öppnaren får passa med minimum balanserad hand.`)
      return R('semi-forcing 1NT', `1 sang — semi-forcing: 6–11 hp, ingen 2-över-1 (kan dölja en 3-korts limithöjning). Öppnaren får passa bara med minimum balanserad hand.`)
    }
    // Svagt hoppskift 1♥–2♠ (ägarens struktur 2026-09-28; §4.1): spärr, till spel.
    if (same(cb, 2, 'S') && M === 'H' && !u.responderPassed) {
      return R('svagt hoppskift', `2♠ — svagt hoppskift: 6+ spader, 5–8 hp och högst två hjärter. Spärr, ej krav — öppnaren går vidare bara med 18+ startpoäng (två spader) eller 16+ med tre.`)
    }
    if (cb.level === 2 && cb.strain !== 'NT' && cb.strain !== M && !rankAbove(cb.strain, M)) {
      if (u.responderPassed) {
        if (isMinor(cb.strain)) return R('Drury', `${B(cb)} — Drury (passad hand): limithöjning av ${mname} (~10–12 hp) med ${cb.strain === 'C' ? 'exakt 3' : '4+'} trumf. Säger inget om ${name}.`)
        return N(`${B(cb)} — naturligt, 5+ ${name}, passad hand: ej krav.`, 'ej-krav')
      }
      return R('2-över-1 GF', `${B(cb)} — 2-över-1: naturligt, 4+ (oftast 5+) ${name} och 12+ hp. Utgångskrav — ingen av er får passa under utgång.`)
    }
    if (same(cb, 2, M)) return R('enkel höjning', `${B(cb)} — enkel höjning av ${mname}: 3 stöd, 6–9 hp. Ej krav.`)
    if (same(cb, 2, 'NT')) {
      return u.responderPassed
        ? R('inbjudan', `2 sang — 11–12 hp balanserad, passad hand: inbjudan.`)
        : R('Jacoby 2NT', `2 sang — Jacoby 2NT: 3+ ${mname} (oftast 4+), 12+ hp, ingen splintervärdig kortfärg. Utgångskrav med slamintresse. Säger inget om sang.`)
    }
    // Passad hand (§6.7, §5b beslut 9): Bergen är AV — 3♣/3♦ naturliga, 3M spärr.
    if (u.responderPassed && (same(cb, 3, 'C') || same(cb, 3, 'D'))) return R('ny färg', `${B(cb)} — naturligt, passad hand: 6+ ${name}, svag (6–9). Ej krav.`)
    if (u.responderPassed && same(cb, 3, M)) return R('spärrhöjning', `${B(cb)} — spärrhöjning, passad hand: 4+ trumf, under 6 hp. Avslut.`)
    if (same(cb, 3, 'C')) return R('Bergen konstruktiv', `3♣ — Bergen: 4 ${mname}, 7–9 hp (konstruktiv höjning). Säger inget om klöver. Inbjudan.`)
    if (same(cb, 3, 'D')) return R('Bergen limit', `3♦ — Bergen: 4 ${mname}, 10–12 hp (limithöjning). Säger inget om ruter. Inbjudan.`)
    if (same(cb, 3, M)) return R('Bergen spärr', `${B(cb)} — spärrhöjning: 4 trumf, 0–6 hp. Avslut.`)
    if (same(cb, 3, otherMajor(M))) return R('tvetydig splinter', `${B(cb)} — tvetydig splinter: 4+ ${mname}, 12+ hp och en kort färg (singel, ej A/K, eller renons) som partnern frågar efter med ett relä. Utgångskrav, slamintresse. Säger inget om ${name}.`)
    if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — 13–15 hp balanserad med exakt 2 ${mname}, till spel.`)
    if (same(cb, 4, M)) return R('spärr till utgång', `${B(cb)} — spärr till utgång: 4+ stöd, högst ~10 hp. Avslut.`)
    return null
  }

  const resp = b[1].cb
  if (n === 2 && isOpener) {
    if (same(resp, 1, 'S') || same(resp, 1, 'NT') && u.responderPassed) return openerRebidAfterOneLevel(seat, cb, u)
    if (same(resp, 1, 'NT')) {
      // Efter semi-forcing 1NT (§5.1).
      if (same(cb, 2, M)) return R('rebid: egen färg', `${B(cb)} — 6+ ${mname}, minimum (12–15 hp). Ej krav.`)
      if (cb.level === 2 && cb.strain !== 'NT' && rankAbove(cb.strain, M)) return R('reverse', `${B(cb)} — reverse: 16+ hp, 5 ${mname} och 4 ${name}. Krav 1 rond.`)
      if (same(cb, 2, 'NT')) return R('rebid: 2NT (18–19)', `Återbud 2 sang — 18–19 hp balanserad, inbjuder 3 sang.`)
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M) return R('rebid: hoppskift', `${B(cb)} — hoppskift: 16+ hp, 5 ${mname} och 4+ ${name}. Utgångskrav.`)
      if (same(cb, 3, M)) return R('hopp i egen färg (inbjudan)', `${B(cb)} — 6+ ${mname}, 16–18 hp. Inbjudan.`)
      if (same(cb, 4, M)) return R('rebid: utgång', `${B(cb)} — 6+ ${mname}, ~19+ hp. Till spel.`)
      if (same(cb, 3, 'NT')) return N(`3 sang — till spel.`, 'avslut')
      return null
    }
    if (resp.level === 2 && resp.strain !== 'NT' && resp.strain !== M && !rankAbove(resp.strain, M) && !u.responderPassed) return openerRebidAfter2over1(seat, cb, u)
    if (same(resp, 2, M)) {
      if (same(cb, 2, 'NT')) return R('Bergen game try', `2 sang — Bergen game try: konstgjort utgångsförsök (~15–17 hp), ber partnern beskriva handen. Krav. Säger inget om sang.`)
      if (same(cb, 3, M)) return N(`${B(cb)} — inbjudan till utgång i ${mname}.`, 'inbjudan')
      if (same(cb, 4, M)) return R('rebid: utgång', `${B(cb)} — utgång i ${mname}.`)
      if (cb.level === 3 && cb.strain !== 'NT') return N(`${B(cb)} — utgångsförsök: hjälpfärg/kortfärg i ${name}, inbjudan.`, 'inbjudan')
      if (same(cb, 3, 'NT')) return N(`3 sang — till spel.`, 'avslut')
      return null
    }
    if (same(resp, 2, 'NT') && !u.responderPassed) {
      // Öppnarens svar på Jacoby 2NT.
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M) return R('Jacoby: kortfärg', `${B(cb)} — kort färg (singel/renons) i ${name} efter Jacoby 2NT. Utgångskravet står.`)
      if (same(cb, 3, M)) return R('Jacoby: slamintresse', `${B(cb)} — 16+ hp, slamintresse: frågar partnern vidare.`)
      if (same(cb, 3, 'NT')) return R('Jacoby: 3NT', `3 sang — 14–15 hp balanserad efter Jacoby 2NT. Partnern placerar utgången i ${mname}.`)
      if (cb.level === 4 && cb.strain !== 'NT' && cb.strain !== M) return R('Jacoby: sidofärg', `${B(cb)} — 5+ kort i ${name} (sidofärg med topphonnör) efter Jacoby 2NT.`)
      if (same(cb, 4, M)) return R('Jacoby: minimum', `${B(cb)} — minimum 12–14 balanserad, signoff i utgång.`)
      return null
    }
    if (same(resp, 2, 'NT') && u.responderPassed) {
      if (isGameLevel(cb)) return R('accepterar inbjudan', `${B(cb)} — accepterar inbjudan (14+).`)
      if (same(cb, 3, M)) return R('rebid: stanna', `${B(cb)} — avböjer inbjudan: minimum med 6+ ${mname}. Partnern passar.`)
      return null
    }
    if (u.responderPassed && resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D')) {
      // Efter passad hands naturliga 3♣/3♦ (6+ färg, svag).
      if (same(cb, 4, M)) return R('rebid: utgång', `${B(cb)} — 16+ med 6+ ${mname}, utgång.`)
      if (same(cb, 3, 'NT')) return R('rebid: 3NT', `3 sang — 16+ balanserad mittemot partnerns långa ${name}, till spel.`)
      if (same(cb, 3, M)) return R('rebid: egen färg', `${B(cb)} — egen färg igen (6+, eller 5+ med renons i ${name}): kort i partnerns färg. Ej krav.`)
      return null
    }
    if (resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D')) {
      // Efter Bergen 3♣/3♦.
      if (same(cb, 3, M)) return R('rebid: stanna', `${B(cb)} — minimum, stannar i ${mname}. Partnern passar.`)
      if (same(cb, 4, M)) return R('rebid: utgång', `${B(cb)} — utgång i ${mname}.`)
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M) return N(`${B(cb)} — utgångsförsök via ${name} efter Bergen-höjningen. Inbjudan.`, 'inbjudan')
      if (same(cb, 3, 'NT')) return N(`3 sang — till spel.`, 'avslut')
      return null
    }
    if (same(resp, 3, M)) {
      if (same(cb, 4, M)) return R('rebid: utgång', `${B(cb)} — utgång trots spärrhöjningen (~18+ hp).`)
      return null
    }
    if (same(resp, 3, otherMajor(M))) {
      // Öppnarens svar på tvetydig splinter: relä eller signoff.
      if ((M === 'H' && same(cb, 3, 'NT')) || (M === 'S' && same(cb, 3, 'S'))) return R('splinter-relä', `${B(cb)} — relä: frågar vilken färg partnern är kort i (splintern). Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`)
      if (same(cb, 4, M)) return R('rebid: signoff', `${B(cb)} — signoff i utgång: handen passar inte för slam.`)
      return null
    }
    if (same(resp, 3, 'NT')) {
      if (same(cb, 4, M)) return R('till spel', `${B(cb)} — väljer högfärgsutgången (5-korts ${mname} mot partnerns dubbelton).`)
      return null
    }
    if (u.responderPassed && resp.level === 2 && isMinor(resp.strain)) {
      // Öppnarens svar på Drury.
      if (same(cb, 2, M)) return R('Drury: lätt öppning', `${B(cb)} — lätt öppning, signoff. Partnern passar.`)
      if (same(cb, 4, M)) return R('Drury: riktig öppning', `${B(cb)} — riktig öppning, accepterar utgång.`)
      if (cb.level < 4) return R('Drury: utgångsförsök', `${B(cb)} — riktig öppning, visar värden/utgångsförsök.`)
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
        if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången efter hoppskiftet.`)
        // Felrapport #108 (2026-11-01): 4m i hoppskiftets lågfärg sätter trumfen
        // (krav) — samma steg 5-mönster som efter ett färgsvar (16+ visat här).
        if (cb.level === 4 && cb.strain === reb.strain && isMinor(cb.strain)) {
          return R('sätter trumfen (krav)', `${B(cb)} — stöd i partnerns ${NAME[cb.strain]} efter hoppskiftet (16+) och slamintresse. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons) — även i egen hjärter — sedan essfråga eller 5${SYMBOL[cb.strain]}.`, 'utgangskrav')
        }
        return N(`${B(cb)} — naturligt efter hoppskiftet; utgångskravet står.`, 'utgangskrav')
      }
      if (same(reb, 2, 'NT')) {
        if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — till spel mittemot 18–19.`)
        if (same(cb, 3, M)) return N(`${B(cb)} — 3-korts stöd, utgångskrav: partnern väljer 3 sang eller 4${msym}.`, 'utgangskrav')
        if (same(cb, 4, M)) return R('utgång', `${B(cb)} — utgång i ${mname} (3-korts stöd).`)
        return null
      }
      if (reb.level === 2 && reb.strain !== 'NT' && reb.strain !== M && rankAbove(reb.strain, M)) {
        // Efter öppnarens reverse (krav) svarar svararen i krav.
        if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången efter reversen.`)
        return R('krav-svar', `${B(cb)} — svar på partnerns reverse (16+): ${cb.strain === 'NT' ? 'balanserat, inget stöd' : cb.strain === M ? `preferens till ${mname}` : `${name}`}. Krav 1 rond.`)
      }
      // Läge 3 (ägarbeslut 2026-09-28): 2M efter öppnarens nya färg = exakt 10–11
      // med tre trumf (den svaga handen passar i stället); 4 i öppnarens andra
      // LÅGFÄRG = dubbelanpassning (3 trumf + 4+ där med äkta kontroll), utgångskrav.
      if (same(cb, 2, M)) {
        if (reb.strain !== M && reb.strain !== 'NT') return R('inbjudan (limithöjning)', `${B(cb)} — 3-korts stöd i ${mname}, exakt 10–11 hp (svagare passar, 12+ bjöd Jacoby). Ej krav — öppnaren går till utgång med 15+ med fördelning (hp plus längd och korthet), annars pass.`)
        return R('preferens', `${B(cb)} — preferens till ${mname} (2–3 kort), svag hand. Ej krav.`)
      }
      if (same(cb, 3, M)) return R('inbjudan (limithöjning)', `${B(cb)} — 3-korts stöd, 10–11 hp, inbjudan mot partnerns 6+ ${mname}.`)
      if (same(cb, 4, M)) return R('utgång', `${B(cb)} — utgång i ${mname}.`)
      if (cb.level === 4 && isMinor(cb.strain) && cb.strain === reb.strain) return R('dubbelanpassning', `${B(cb)} — dubbelanpassning: 3 ${mname} och 4+ ${name} med äkta kontroll (ess, singel, renons eller KQ). Utgångskrav med ${mname} som trumf — öppnaren bjuder 4${msym} eller ett kontrollbud.`)
      if (same(cb, 2, 'NT')) return R('inbjudan', `2 sang — 11–12 hp balanserad, inbjudan.`)
      if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — till spel.`)
      if (cb.strain === reb.strain && !isGameLevel(cb)) return R('inbjudan', `${B(cb)} — höjer partnerns ${name}: 11–12 hp med stöd, inbjudan.`)
      if (cb.strain === reb.strain) return R('utgång', `${B(cb)} — utgång i ${name}.`)
      // Svararens egen färg på 2-LÄGET läses av `responderNewSuitAfter1NT`
      // (före den här läsaren). Ny färg på 3-LÄGET (§5b beslut 11, 2026-09-07):
      // 6+ kort, 10–11 hp, inbjudan, ej krav, förnekar 3-korts stöd.
      if (cb.level === 3 && cb.strain !== 'NT' && cb.strain !== M && cb.strain !== reb.strain && reb.level === 2) {
        return R('inbjudan (ny färg)', `${B(cb)} — naturligt: 6+ ${name}, 10–11 hp, inbjudan. Förnekar 3-korts stöd i ${mname}. Ej krav — öppnaren passar med minimum och tolerans, rättar till 3${msym} med 6+ utan tolerans, går till utgång med maximum.`)
      }
      return null
    }
    if (same(resp, 2, M)) {
      if (same(reb, 2, 'NT')) {
        // Svar på Bergen game try (§4.1): beskriver handen, öppnaren placerar.
        if (same(cb, 3, M)) return N(`${B(cb)} — jämn hand, minimum (6–7 hp). Partnern placerar.`, 'ej-krav')
        if (same(cb, 3, 'NT')) return N(`3 sang — jämn hand, maximum (8–9 hp). Partnern placerar.`, 'avslut')
        if (same(cb, 4, M)) return N(`${B(cb)} — maximum (8–9 hp), ojämn hand.`, 'avslut')
        if (cb.level === 3 && cb.strain !== 'NT') return N(`${B(cb)} — singel/renons i ${name}, minimum (6–7 hp). Partnern placerar.`, 'ej-krav')
        return null
      }
      if (reb.level === 3 && reb.strain !== 'NT') {
        if (same(cb, 4, M)) return R('accepterar inbjudan', `${B(cb)} — accepterar utgångsförsöket.`)
        if (same(cb, 3, M)) return N(`${B(cb)} — avböjer utgångsförsöket.`, 'avslut')
        return null
      }
      return null
    }
    if (same(resp, 2, 'NT') && !u.responderPassed) {
      // Svararens fortsättning efter Jacoby 2NT + öppnarens beskrivning.
      if (same(cb, 4, M)) return R('utgång', `${B(cb)} — placerar utgången i ${mname}, inget slamintresse.`)
      if (cb.strain !== 'NT' && cb.strain !== M) return R('cue-bid', `Kontrollbud ${B(cb)} — kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i ${name}, slamintresse mot ${mname}trumfen.`)
      if (same(cb, 3, M)) return N(`${B(cb)} — minimum för Jacoby 2NT, inget slamintresse; partnern placerar.`, 'utgangskrav')
      if (same(cb, 3, 'NT')) return N(`3 sang — förslag till spel i sang trots fiten.`, 'avslut')
      return null
    }
    if (resp.level === 3 && (resp.strain === 'C' || resp.strain === 'D')) {
      if (same(cb, 4, M)) return R('accepterar inbjudan', `${B(cb)} — accepterar utgångsförsöket efter Bergen.`)
      if (same(cb, 3, M)) return N(`${B(cb)} — avböjer utgångsförsöket, stannar.`, 'avslut')
      return null
    }
    if (same(resp, 3, otherMajor(M))) {
      // Kortfärgssvaren på reläet i RENA STEG (§5b beslut 4, 2026-09-07): de tre
      // icke-trumffärgerna i rangordning på de tre lägsta buden över reläet —
      // efter 1♥–3♠–3NT 4♣/4♦/4♥, efter 1♠–3♥–3♠ 3NT/4♣/4♦ (responder-rebids.ts).
      const short: Record<string, string> = M === 'H' ? { '4C': 'klöver', '4D': 'ruter', '4H': 'spader' } : { '3NT': 'klöver', '4C': 'ruter', '4D': 'hjärter' }
      const key = `${cb.level}${cb.strain}`
      if (short[key]) return R('splinter: kortfärg', `${B(cb)} — svar på reläet: den korta färgen är ${short[key]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`)
      return null
    }
    if (u.responderPassed && resp.level === 2 && isMinor(resp.strain)) {
      if (same(cb, 4, M)) return R('Drury: accepterar utgångsförsök', `${B(cb)} — accepterar utgångsförsöket.`, 'avslut')
      if (same(cb, 3, M)) return N(`${B(cb)} — avböjer, stannar under utgång.`, 'avslut')
      return null
    }
    return null
  }

  if (n === 4 && isOpener && same(resp, 1, 'NT') && b[2].cb.level === 2 && b[2].cb.strain !== 'NT') {
    const inv = b[3].cb
    // Öppnarens svar på dubbelanpassningen (läge 3, 2026-09-28): 4M = utgång
    // (minimum / inget kontrollbud under utgång), 4♥ under 4♠ = kontrollbud.
    if (inv.level === 4 && isMinor(inv.strain) && inv.strain === b[2].cb.strain) {
      if (same(cb, 4, M)) return R('utgång', `${B(cb)} — utgång i ${mname} på partnerns dubbelanpassning: minimum, eller inget kontrollbud att visa under utgång.`)
      if (M === 'S' && same(cb, 4, 'H')) return R('kontrollbud', `4♥ — kontrollbud (ess, singel, renons eller KQ i hjärter) med extra (15+) på partnerns dubbelanpassning; ${mname} är trumf.`)
      return null
    }
    // Öppnarens svar på svararens inbjudan i ny färg på 3-läget (§5b beslut 11).
    if (inv.level === 3 && inv.strain !== 'NT' && inv.strain !== M && inv.strain !== b[2].cb.strain) {
      if (same(cb, 3, M)) return R('rebid: egen färg', `${B(cb)} — rättelse: 6+ ${mname} utan tolerans för partnerns ${NAME[inv.strain]}. Ej krav.`)
      if (cb.strain === inv.strain && isGameLevel(cb)) return R('accepterar inbjudan', `${B(cb)} — accepterar inbjudan: maximum (14–15) med stöd eller bra dubbelton i ${NAME[inv.strain]}.`)
      if (same(cb, 3, 'NT')) return R('accepterar inbjudan', `3 sang — accepterar inbjudan: maximum (14–15) med håll runtom.`)
      if (cb.strain === inv.strain && cb.level === 4) return N(`${B(cb)} — höjer partnerns ${NAME[inv.strain]}, maximum med stöd.`, 'inbjudan')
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
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]

  if (n === 1 && !isOpener) {
    if (cb.level === 1 && cb.strain !== 'NT') return R('ny färg (1-läget)', `${B(cb)} — 4+ ${name}, 6+ hp. Krav 1 rond.`)
    if (same(cb, 1, 'NT')) return R('NT-svar', `1 sang — 6–10 hp balanserad, ingen 4-korts högfärg. Ej krav.`)
    // Passad hand (§4.2 "Passad hand", §5b beslut 5): inverterat är AV — 2m är
    // en ENKEL höjning 6–11 (ej krav), 3m svag under 6. Opassad: inverterat.
    if (same(cb, 2, m)) {
      if (u.responderPassed) return R('enkel höjning', `${B(cb)} — enkel höjning (passad hand): 4+ ${mname}, 6–11 hp, ingen 4-korts högfärg. Ej krav — öppnaren avgör om budgivningen går vidare.`)
      return R('inverterad minor', `${B(cb)} — inverterad höjning: 4+ ${mname}, 10+ hp, ingen 4-korts högfärg. Krav 1 rond — paret letar 3 sang.`)
    }
    if (same(cb, 3, m)) return R('inverterad minor, svag', `${B(cb)} — svag spärrhöjning: 5+ ${mname}, ${u.responderPassed ? 'under 6 hp (passad hand)' : '0–6 hp'}. Avslut.`)
    if (cb.level === 2 && isMinor(cb.strain) && cb.strain !== m) {
      return u.responderPassed
        ? N(`${B(cb)} — naturligt, 5+ ${name}, passad hand: ej krav.`, 'ej-krav')
        : R('2-över-1 GF', `${B(cb)} — 2-över-1: naturligt, 4+ (oftast 5+) ${name} och 12+ hp. Utgångskrav — ingen av er får passa under utgång.`)
    }
    if (same(cb, 2, 'NT')) return R('2NT inbjudan', `2 sang — 11–12 hp balanserad med stopp, ingen 4-korts högfärg. Inbjudan.`)
    if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — 13–15 hp balanserad, till spel.`)
    // 1♦–3♣ (förslag #122, ägarbeslut 2026-11-15): sjukorts klöver under utgångskrav.
    if (m === 'D' && same(cb, 3, 'C')) return R('svagt hopp: 7+ klöver', `3♣ — sju eller fler klöver, under utgångskrav (högst 11 hp), ingen 4-korts högfärg. Till spel — öppnaren passar normalt.`)
    return null
  }

  const resp = b[1].cb
  if (n === 2 && isOpener) {
    if (resp.level === 1) return openerRebidAfterOneLevel(seat, cb, u)
    if (same(resp, 2, m) && u.responderPassed) {
      // Öppnarens fortsättning efter passad hands ENKLA höjning (§4.2 "Passad hand").
      if (cb.strain !== 'NT' && cb.strain !== m && !isGameLevel(cb)) return R('passad höjning: stopp-visning', `${B(cb)} — visar äkta stopp i ${name} (15+), letar 3 sang mot höjningen 6–11. Krav 1 rond. Säger inget om längd.`)
      if (same(cb, 2, 'NT')) return R('passad höjning: 2NT', `2 sang — balanserad 15–17 hp, inbjuder 3 sang (partnern går vidare med 9+). Ej krav.`)
      if (same(cb, 3, 'NT')) return R('passad höjning: 3NT', `3 sang — 18+ hp med håll i sidofärgerna, till spel.`)
      if (same(cb, 3, m)) return N(`${B(cb)} — spärrande höjning av ${mname} (öppnaren bjuder annars pass med 12–14). Ej krav.`, 'ej-krav')
      if (same(cb, 5, m)) return R('utgång', `${B(cb)} — lågfärgsutgång.`)
      return null
    }
    if (same(resp, 2, m)) {
      // Öppnarens fortsättning efter inverterad höjning (§4.2).
      if (cb.strain !== 'NT' && cb.strain !== m && !isGameLevel(cb)) return R('inverterad: stopp-visning', `${B(cb)} — visar äkta stopp i ${name} (12+), letar 3 sang. Krav 1 rond. Säger inget om längd.`)
      if (same(cb, 2, 'NT')) return R('inverterad: 2NT', `2 sang — balanserad 12–14 hp, ingen utgångsiver. Ej krav.`)
      if (same(cb, 3, m)) return R('inverterad: minimum', `${B(cb)} — minimum 12–14 utan stopp att visa. Ej krav.`)
      if (same(cb, 3, 'NT')) return R('inverterad: 3NT', `3 sang — balanserad 18–19 hp, till spel.`)
      return null
    }
    if (same(resp, 3, m)) {
      if (isGameLevel(cb)) return R('utgång', `${B(cb)} — utgång trots den svaga höjningen.`)
      return null
    }
    if (resp.level === 2 && isMinor(resp.strain) && resp.strain !== m && !u.responderPassed) return openerRebidAfter2over1(seat, cb, u)
    if (same(resp, 2, 'NT')) {
      if (same(cb, 3, 'NT')) return R('accepterar inbjudan', `3 sang — accepterar inbjudan.`)
      if (same(cb, 3, m)) return N(`${B(cb)} — avböjer inbjudan, 6+ ${mname}.`, 'avslut')
      if (cb.strain !== 'NT' && !isGameLevel(cb)) return N(`${B(cb)} — naturligt, ${name}; letar bästa utgång.`, 'krav-1-rond')
      return null
    }
    return null
  }

  if (n === 3 && !isOpener) {
    if (resp.level === 1) return responderSecondAfterOneLevel(seat, cb, u, prior)
    if (same(resp, 2, m) && u.responderPassed) {
      // Svararens (passad hand) andra bud efter öppnarens fortsättning på den enkla höjningen.
      if (same(cb, 3, m)) return R('passad höjning: broms', `${B(cb)} — broms efter partnerns stopp-visning: under 10 hp, eller utan håll i resten. Ej krav — partnern passar med 15–17, driver med 18+.`)
      if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — ${same(b[2].cb, 2, 'NT') ? 'accepterar inbjudan (9+)' : 'övriga sidofärger täckta (10+)'}, till spel.`)
      if (same(cb, 5, m)) return R('utgång', `${B(cb)} — lågfärgsutgång: stoppen räcker inte till 3 sang.`)
      return null
    }
    if (same(resp, 2, m)) {
      if (same(cb, 3, m)) return R('inverterad: broms', `${B(cb)} — "bara minimum" (10–12) efter partnerns stopp-visning. Ej krav — partnern passar med 12–14, driver med 15+.`)
      if (same(cb, 3, 'NT')) return R('inverterad: 3NT', `3 sang — övriga sidofärger täckta, till spel.`)
      if (cb.strain !== 'NT' && cb.strain !== m && !isGameLevel(cb) && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return R('inverterad: stopp-visning', `${B(cb)} — visar stopp i ${name}, letar 3 sang. Krav 1 rond.`)
      if (same(cb, 5, m)) return R('utgång', `${B(cb)} — lågfärgsutgång: stoppen räcker inte till 3 sang.`)
      if (same(cb, 4, m)) return R('sätter trumfen (krav)', `${B(cb)} — sätter ${mname} som trumf efter den inverterade höjningen: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${SYMBOL[m]}.`, 'utgangskrav')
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
    if (same(cb, 3, 'NT')) return R('passad höjning: 3NT', `3 sang — driver (18+): sidofärgerna täckta, till spel.`)
    if (same(cb, 5, m)) return R('utgång', `${B(cb)} — driver (18+) men 3 sang är otäckt: lågfärgsutgång.`)
    if (cb.strain !== 'NT' && cb.strain !== m && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return R('passad höjning: stopp-visning', `${B(cb)} — andra stopp-visningen (18+): visar stopp i ${name}, letar 3 sang. Krav 1 rond.`)
  }
  if (n === 4 && isOpener && same(resp, 2, m)) {
    // Öppnarens andra bud efter den inverterade höjningen + svararens broms/stopp (§4.2).
    if (same(cb, 3, 'NT')) return R('inverterad: 3NT', `3 sang — sidofärgerna täckta, till spel.`)
    if (same(cb, 5, m)) return R('utgång', `${B(cb)} — lågfärgsutgång: stoppen räcker inte till 3 sang.`)
    if (cb.strain !== 'NT' && cb.strain !== m && bidRank(cb) < bidRank({ level: 3, strain: 'NT' })) return R('inverterad: stopp-visning', `${B(cb)} — andra stopp-visningen (15+): visar stopp i ${name}, letar 3 sang. Krav 1 rond.`)
    if (same(cb, 4, m)) return R('sätter trumfen (krav)', `${B(cb)} — sätter ${mname} som trumf efter den inverterade höjningen: utgångskrav, slamintresse. Partnern visar sin billigaste kontroll, sedan essfråga eller 5${SYMBOL[m]}.`, 'utgangskrav')
  }
  if (n >= 4) return lateUndisturbed(seat, cb, u, prior)
  return null
}

// ---- Öppnarens återbud efter 1x–1y (§5.2) ----------------------------------

function openerRebidAfterOneLevel(_seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const open = u.bids[0].cb
  const resp = u.bids[1].cb
  const name = NAME[cb.strain]
  const oname = NAME[open.strain]
  const respSuit = resp.strain !== 'NT'

  if (respSuit && cb.strain === resp.strain) {
    if (isGameLevel(cb)) return R('rebid: utgång', `${B(cb)} — höjning till utgång: 4-korts stöd, ~19+ hp.`)
    if (cb.level === minLevelOver(resp, cb.strain)) return R('rebid: stöd', `${B(cb)} — höjning: 4-korts stöd i ${name}, minimum 12–15. Ej krav.`)
    return R('hopphöjning (inbjudan)', `${B(cb)} — hopphöjning: 4-korts stöd i ${name}, 16–18. Inbjudan.`)
  }
  if (cb.strain === open.strain) {
    if (isGameLevel(cb)) return R('rebid: utgång', `${B(cb)} — 6+ ${oname}, 19+ startpoäng. Till spel.`)
    if (cb.level === minLevelOver(resp, cb.strain)) return R('rebid: egen färg', `${B(cb)} — rebjuder ${oname}: 6+ kort, minimum 12–15. Ej krav.`)
    return R('hopp i egen färg (inbjudan)', `${B(cb)} — hopp i egen ${oname}: 6+ kort, 16+ startpoäng. Inbjudan.`)
  }
  if (cb.strain === 'NT') {
    if (cb.level === 1) return R('1NT (12–14)', `Återbud 1 sang — balanserad minimihand (12–14 hp; 15–17 hade öppnat 1 sang).`)
    if (cb.level === 2) return R('rebid: 2NT (18–19)', `Återbud 2 sang — 18–19 hp balanserad, inbjuder utgång.`)
    return R('rebid: 3NT', `3 sang — till spel (~18+ hp balanserad mot partnerns begränsade svar).`)
  }
  // Ny färg.
  const minL = minLevelOver(resp, cb.strain)
  if (cb.level > minL + 1) return N(`${B(cb)} — splinter: 4-korts stöd i partnerns ${respSuit ? NAME[resp.strain] : 'färg'}, kort ${name} och extra styrka. Utgångskrav.`, 'utgangskrav')
  if (cb.level > minL) return R('hoppskift', `${B(cb)} — hoppskift i ny färg: 19+ hp, 4+ ${name}. Utgångskrav.`)
  if (cb.level === 1) return R('ny färg (1-läget)', `${B(cb)} — ny färg billigt: 4+ ${name} (4-korts upp), 12+ hp. Krav 1 rond.`)
  if (rankAbove(cb.strain, open.strain)) return R('reverse', `${B(cb)} — reverse: 16+ hp, 4+ ${name} och längre ${oname}. Krav 1 rond.`)
  return R('ny färg (2-läget)', `${B(cb)} — ny lägre färg på 2-läget: 4+ ${name}, 12+ hp. Ej krav.`)
}

/** Öppnarens återbud efter partnerns 2-över-1 (§5.3): allt är utgångskrav. */
function openerRebidAfter2over1(_seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const open = u.bids[0].cb
  const resp = u.bids[1].cb
  const name = NAME[cb.strain]
  if (cb.strain === resp.strain) return R('rebid: stöd (GF)', `${B(cb)} — stöd i partnerns ${name}: fit${isGameLevel(cb) ? ', minimum (snabb utgång)' : ''}. ${isGameLevel(cb) ? '' : 'Utgångskravet står.'}`.trim(), below(cb, 'utgangskrav'))
  if (cb.strain === open.strain) return R('rebid: egen färg (GF)', `${B(cb)} — rebjuder egen ${name}: 6+ kort. Utgångskravet står.`, below(cb, 'utgangskrav'))
  if (same(cb, 2, 'NT')) return R('rebid: 2NT (GF)', `Återbud 2 sang efter partnerns 2-över-1 — balanserad hand utan extra form (~12–15 hp). Utgångskravet gäller: partnern får inte passa.`)
  if (same(cb, 3, 'NT')) return R('rebid: 3NT (GF)', `3 sang — balanserad, sidofärgerna täckta; till spel om partnern inte har slamintresse.`)
  if (cb.strain !== 'NT') {
    if (isJumpOver(resp, cb)) return R('splinter: kortfärg', `${B(cb)} — splinter: 4-korts stöd i partnerns ${NAME[resp.strain]}, kort ${name}, slamintresse.`)
    return R('rebid: ny färg (GF)', `${B(cb)} — naturlig ny färg (4+ ${name}), form först. Utgångskravet står.`)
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
  if (reb.strain === 'NT' || third.strain === 'NT') return null
  const shown = new Set([open.strain, resp.strain, reb.strain])
  if (reb.strain === resp.strain || shown.has(third.strain)) return null // öppnaren höjde (då är ny färg cue/håll), eller svararens bud var stöd/rebud
  const tname = NAME[third.strain]
  if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
  const rule = '2/1: svar på ny färg'
  if (cb.strain === third.strain) return R(rule, `${B(cb)} — höjning av partnerns naturliga ${tname}: 4+ stöd. Utgångskravet står.`, 'utgangskrav')
  if (cb.strain === 'NT') return R(rule, `${B(cb)} — naturlig sang efter partnerns nya färg: jämn hand utan fit. Utgångskravet står.`, 'utgangskrav')
  if (cb.strain === open.strain) return R(rule, `${B(cb)} — rebjuder egen ${name}: 6+ kort. Utgångskravet står.`, 'utgangskrav')
  if (cb.strain === reb.strain) return R(rule, `${B(cb)} — rebjuder andrafärgen ${name}: 5+ kort. Utgångskravet står.`, 'utgangskrav')
  if (cb.strain === resp.strain) return R(rule, `${B(cb)} — preferens till partnerns ${name}: 3+ kort. Utgångskravet står.`, 'utgangskrav')
  return null
}

/** Svararens andra bud efter eget 2-över-1 (§5.3): allt under utgång är krav. */
function responderSecondAfter2over1(_seat: Seat, cb: ParsedBid, u: Undisturbed, _prior: ResolvedCall[]): CallInterpretation | null {
  const open = u.bids[0].cb
  const reb = u.bids[2].cb
  const name = NAME[cb.strain]
  if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
  if (cb.strain === open.strain) {
    // Försenat stöd är det BILLIGA 3m (felrapport #58). Hoppet till 4m (§5b
    // beslut 12, 2026-09-08) = trumf satt + slamdriv förbi 3NT: 4+ stöd, 33+
    // mot visat minimum, ingen sanghand — öppnaren öppnar cue-ronden.
    if (same(reb, 2, 'NT') && isMinor(open.strain) && cb.level === 3) return R('2/1: försenat stöd', `${B(cb)} — försenat stöd i ${name} med slamintresse: sätter trumf i utgångskravet.`)
    if (same(reb, 2, 'NT') && isMinor(open.strain) && cb.level === 4) return R('2/1: hopphöjning (slamdriv)', `${B(cb)} — hopp förbi 3 sang: sätter ${name} som trumf med 4+ stöd och slamdriv (33+ mot partnerns visade 12), ingen sanghand. Partnern visar billigaste kontroll (4♥/4♠) eller bjuder 5${SYMBOL[cb.strain]} utan kontroll att visa; kaptenen frågar 4NT när hon vill.`)
    return R('2/1: fortsättning', `${B(cb)} — stöd i partnerns ${name}. Utgångskravet står.`, 'utgangskrav')
  }
  if (cb.strain === u.bids[1].cb.strain) return R('2/1: fortsättning', `${B(cb)} — rebjuder egen ${name} (6+). Utgångskravet står.`, 'utgangskrav')
  if (cb.strain === reb.strain && reb.strain !== 'NT') return R('2/1: fortsättning', `${B(cb)} — stöd i partnerns ${name}. Utgångskravet står.`, 'utgangskrav')
  if (cb.strain === 'NT') return R('2/1: fortsättning', `${B(cb)} — naturlig sang, balanserad. Utgångskravet står.`, 'utgangskrav')
  // Ingen fjärde färg efter 2/1 (§5b beslut 13): den nya färgen är naturlig.
  return R('2/1: fortsättning', `${B(cb)} — ny färg, naturligt (4+ ${name}). Utgångskravet står.`, 'utgangskrav')
}

// ---- Svararens andra bud efter 1x–1y–z (§5.2, §5.7, §6.6) -------------------

function responderSecondAfterOneLevel(_seat: Seat, cb: ParsedBid, u: Undisturbed, _prior: ResolvedCall[]): CallInterpretation | null {
  const [open, resp, reb] = u.bids.map((x) => x.cb)
  const name = NAME[cb.strain]
  const raised = resp.strain !== 'NT' && reb.strain === resp.strain
  const reverse = !raised && reb.level === 2 && reb.strain !== 'NT' && reb.strain !== open.strain && rankAbove(reb.strain, open.strain)
  const jumpShift = !raised && reb.strain !== 'NT' && reb.strain !== open.strain && isJumpOver(resp, reb)

  // Steg 5 (2026-10-09): 4m i en av öppnarens LÅGFÄRGER efter reversen sätter
  // trumfen (krav) — kontrollbuden kommer efter, sedan essfråga eller 5m.
  // Förr: slaminbjudan med accept rakt till 6m (förbjudet sedan 2026-10-07).
  if (reverse && cb.level === 4 && isMinor(cb.strain) && (cb.strain === reb.strain || cb.strain === open.strain)) {
    return R('sätter trumfen (krav)', `${B(cb)} — stöd i partnerns ${name} efter reversen (16+) och slamintresse. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons), sedan essfråga eller 5${SYMBOL[cb.strain]}.`, 'utgangskrav')
  }
  // §5b beslut 3 (2026-09-05): fast arrival efter reverse i HÖGFÄRG — billig
  // höjning = stark (utgångskrav, slamintresse), hopp till utgång = svag.
  if (reverse && isMajor(reb.strain) && cb.strain === reb.strain) {
    if (cb.level === 3) return R('reverse: höjning (stark)', `${B(cb)} — höjer partnerns ${name} billigt efter reversen: 4+ stöd och egna öppningsvärden (12+), slamintresse. Utgångskrav — partnern öppnar 4-läget med kontrollbud.`, 'utgangskrav')
    if (cb.level === 4) return R('reverse: utgång', `${B(cb)} — hopp till utgång efter reversen (fast arrival): 4+ stöd, den svagare handen, ingen slamambition.`, 'avslut')
  }
  // Slamport efter hoppskiftet (§5.2): HOPPhöjning till 4m i en av öppnarens
  // färger (3m fanns) = slaminbjudan — samma steg som kaptenens `inviteTurn`
  // (etapp 4 familj 3, 2026-09-08: frö 20270453, 1♦–1♠–3♣–4♦ låg förr dold
  // bakom manusets kik-rond; läsaren sa "naturligt, utgångskravet står").
  // Steg 5 (2026-10-09): 4m i en av öppnarens LÅGFÄRGER efter hoppskiftet sätter
  // trumfen (krav) — kontrollbuden kommer efter, sedan essfråga eller 5m.
  if (jumpShift && cb.level === 4 && isMinor(cb.strain) && (cb.strain === open.strain || cb.strain === reb.strain)) {
    return R('sätter trumfen (krav)', `${B(cb)} — stöd i partnerns ${name} efter hoppskiftet (19+) och slamintresse. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons), sedan essfråga eller 5${SYMBOL[cb.strain]}.`, 'utgangskrav')
  }
  if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
  if (jumpShift) return N(`${B(cb)} — naturligt efter hoppskiftet; utgångskravet står.`, 'utgangskrav')
  if (isNMF(u, cb)) return R('New Minor Forcing', `${B(cb)} — New Minor Forcing: konstgjort, utgångskrav (13+ hp). Frågar efter 3-korts stöd i min högfärg eller en dold 4-korts högfärg. Säger inget om ${name}.`)
  if (isPassedHandNewMinor(u, cb)) return R('ny lågfärg (passad hand)', `${B(cb)} — naturligt, passad hand: 5+ ${NAME[resp.strain]} och 4+ ${name}, 8+ hp. Ej krav — partnern väljer färg och stannar lågt.`)
  if (isFourthSuit(u, cb)) return R('fjärde färg krav', `${B(cb)} — fjärde färg: konstgjort, ber partnern beskriva (stopp för 3 sang / gömd fit). Utgångskrav. Säger inget om ${name}.`)
  if (cb.strain === 'NT') {
    if (cb.level === 2) return R('inbjudan', same(reb, 1, 'NT') && isMajor(resp.strain) ? `2 sang — 11–12 hp, inbjudan (kan ha femkorts ${NAME[resp.strain]}). Partnern passar med minimum, bjuder 3 sang med maximum.` : `2 sang — 11–12 hp balanserad, inbjudan.`)
    return null
  }
  if (raised) {
    // Öppnaren höjde min färg (1x–1y–2y).
    if (cb.strain === resp.strain) return R('inbjudan', `${B(cb)} — höjer vidare efter partnerns höjning: inbjudan till utgång (10–12 stödpoäng).`)
    // Hjärter satt på 3-läget (1x–1♥–3♥): 3♠ är ett kontrollbud — det enda på
    // 3-läget (ägarbeslut 2026-09-24), inte ett utgångsförsök.
    if (same(reb, 3, 'H') && same(cb, 3, 'S')) {
      return R('cue-bid', `Kontrollbud 3♠ — hjärter är trumf, så budet visar kontroll (ess, kung-dam, singel eller renons — motståndarna kan inte ta två raka stick) i spader och slamintresse. Partnern visar en egen kontroll eller stannar i 4♥.`)
    }
    return N(`${B(cb)} — ny färg efter partnerns höjning: utgångsförsök som visar värden i ${name}. Krav.`, 'krav-1-rond')
  }
  if (reb.strain !== 'NT' && cb.strain === reb.strain && reb.strain !== open.strain) {
    // Höjning av öppnarens andra färg (§6.6-stegen). Motorn spelar den billigaste
    // höjningen som ej krav även efter en reverse (boken säger krav — noterat 2026-09-04).
    if (cb.level === minLevelOver(reb, cb.strain)) return R('höjning', `${B(cb)} — höjer partnerns ${name}: 4+ stöd, under 10 stödpoäng. Ej krav.`)
    return R('hopphöjning (inbjudan)', `${B(cb)} — hopphöjning av partnerns ${name}: 4+ stöd, 10–12 stödpoäng. Inbjudan.`)
  }
  // Öppnaren hoppade i egen LÅGFÄRG (1m–1M–3m: 16–18, 6+); svararens 4m
  // (ägarbeslut 2026-10-07): träff i trumf och föredrar färgen före sang —
  // utgångskrav, kontrollbuden kommer efter. Inte preferens, inte inbjudan.
  if (isMinor(open.strain) && reb.strain === open.strain && reb.level === 3 && resp.level === 1 && resp.strain !== 'NT' && cb.strain === open.strain && cb.level === 4) {
    return R('sätter trumfen (krav)', `${B(cb)} — 3+ stöd i partnerns ${name} och föredrar färgen före sang mot visade 16–18 med sex kort. Sätter trumfen, utgångskrav: partnern visar sin billigaste kontroll (ess, kung-dam, singel eller renons), sedan essfråga eller 5${SYMBOL[cb.strain]}.`, 'utgangskrav')
  }
  if (cb.strain === open.strain) {
    if (cb.level === minLevelOver(reb, cb.strain)) return R('preferens', `${B(cb)} — preferens till partnerns ${name} (oftast 2–3 kort), svag hand. Ej krav.`)
    return R('inbjudan (limithöjning)', `${B(cb)} — hopp till ${name}: stöd och inbjudan (10–12).`)
  }
  if (cb.strain === resp.strain) {
    if (cb.level === minLevelOver(reb, cb.strain)) {
      // 1♥–1♠–2♥–2♠ (ägarens struktur 2026-09-28, §5.2): 5+ spader, 10+ hp,
      // semi-forcing — öppnaren passar bara med 12–13 och högst två spader.
      if (isMajor(open.strain) && reb.strain === open.strain && reb.level === 2 && isMajor(cb.strain)) {
        return R('rebjuden färg (semi-forcing)', `${B(cb)} — rebjuder ${name}: 5+ kort, 10+ hp. Semi-forcing — öppnaren passar bara med minimum (12–13) och högst två ${name}; med tre stöd 3${SYMBOL[cb.strain]}/4${SYMBOL[cb.strain]}, med 14–15 och två kort 3${SYMBOL[open.strain]}.`)
      }
      return R('rebjuden färg', `${B(cb)} — rebjuder ${name}: 6+ kort, högst ~10 hp. Öppnaren får passa.`)
    }
    return R('rebjuden färg (inbjudan)', `${B(cb)} — hoppinvit i egen ${name}: 6+ kort, 11–12 hp. Inbjudan.`)
  }
  // Ny färg (ej fjärde färg / NMF).
  if (isJumpOver(reb, cb)) return R('hoppskift', `${B(cb)} — hoppskift av svararen: 5+ ${name}, utgångskrav.`)
  return R('ny färg (krav)', `${B(cb)} — ny färg av svararen: naturligt, 4+ ${name}. Krav 1 rond.`)
}

/** Öppnarens tredje bud efter 1x–1y–z–w. */
function openerThirdAfterOneLevel(_seat: Seat, cb: ParsedBid, u: Undisturbed, _prior: ResolvedCall[]): CallInterpretation | null {
  const [open, resp, reb, w] = u.bids.map((x) => x.cb)
  const name = NAME[cb.strain]
  if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
  if (isPassedHandNewMinor(u, w) && cb.level === 2 && cb.strain === resp.strain) {
    return R('preferens (passad hands lågfärg)', `${B(cb)} — väljer partnerns ${name}: 3+ kort. Partnern (passad hand) visade 5+ ${name} och 4+ ${NAME[w.strain]}; till spel.`)
  }
  if (isNMF(u, w)) {
    if (cb.strain === resp.strain) return R('svar på New Minor Forcing', `${B(cb)} — svar på NMF: 3-korts stöd i partnerns ${name}${cb.level === 2 ? ' (minimum)' : ' (maximum)'}. Utgångskravet står.`)
    if (cb.strain === 'NT') return R('svar på New Minor Forcing', `${B(cb)} — svar på NMF: stopp i den objudna färgen, inget stöd${cb.level === 2 ? ' (minimum)' : ' (maximum)'}. Utgångskravet står.`)
    if (cb.strain === w.strain) return R('svar på New Minor Forcing', `${B(cb)} — svar på NMF: 4 kort i ${name}. Utgångskravet står.`)
    if (cb.strain === open.strain) return R('svar på New Minor Forcing', `${B(cb)} — svar på NMF: inget av det efterfrågade, rebjuder egen ${name}. Utgångskravet står.`)
    return R('svar på New Minor Forcing', `${B(cb)} — svar på NMF: 4-korts ${name} (jagar 4-4). Utgångskravet står.`)
  }
  if (isFourthSuit(u, w)) {
    if (cb.strain === resp.strain) return R('svar på fjärde färg', `${B(cb)} — svar på fjärde färg: 3-korts stöd i partnerns ${name}. Utgångskravet står.`, 'utgangskrav')
    if (cb.strain === 'NT') return R('svar på fjärde färg', `${B(cb)} — svar på fjärde färg: stopp i ${NAME[w.strain]}.`, below(cb, 'utgangskrav'))
    return R('svar på fjärde färg', `${B(cb)} — svar på fjärde färg: ${cb.strain === w.strain ? `4 kort i ${name}` : `extra längd i ${name}`}. Utgångskravet står.`, 'utgangskrav')
  }
  // Efter partnerns semi-forcing 2♠ (1♥–1♠–2♥–2♠; ägarens struktur 2026-09-28):
  // 3♠ = tre spader med minimum, 3♥ = två spader men 14–15 (6+ hjärter), 4♠ = utgång (ovan).
  if (isMajor(open.strain) && reb.strain === open.strain && reb.level === 2 && w.strain === resp.strain && isMajor(resp.strain) && w.level === 2) {
    if (cb.strain === resp.strain && cb.level === 3) return R('rebid: stöd', `${B(cb)} — tre ${name} mot partnerns semi-forcing 2${SYMBOL[resp.strain]}, minimum (12–13). Ej krav — partnern bjuder 4${SYMBOL[resp.strain]} med 12.`)
    if (cb.strain === open.strain && cb.level === 3) return R('rebid: egen färg (inbjudan)', `${B(cb)} — 6+ ${name} och 14–15 mot partnerns semi-forcing 2${SYMBOL[resp.strain]} (högst två ${NAME[resp.strain]}). Inbjudan.`)
  }
  const invite = same(w, 2, 'NT') || (w.strain !== 'NT' && isJumpOver(reb, w) && (w.strain === reb.strain || w.strain === open.strain || w.strain === resp.strain))
  if (invite) return R('rebid: stanna', `${B(cb)} — avböjer inbjudan, stannar under utgång.`)
  if (w.strain !== 'NT' && w.strain !== open.strain && w.strain !== resp.strain && w.strain !== reb.strain) {
    // Svararens nya färg (krav 1 rond) — öppnaren beskriver.
    return N(`${B(cb)} — beskriver handen efter partnerns nya färg${cb.strain === 'NT' ? ' (stopp i den objudna färgen)' : ` (${name})`}.`, 'ej-krav')
  }
  if (w.strain === open.strain && w.level === minLevelOver(reb, w.strain)) {
    return N(`${B(cb)} — fortsätter efter partnerns preferens: extra styrka, inbjudan.`, 'inbjudan')
  }
  return N(`${B(cb)} — naturlig fortsättning.`, 'ej-krav')
}

/** Sena bud (n ≥ 4) i ostörda auktioner utanför de namngivna sekvenserna. */
function lateUndisturbed(seat: Seat, cb: ParsedBid, u: Undisturbed, prior: ResolvedCall[]): CallInterpretation | null {
  const name = NAME[cb.strain]
  if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
  if (gameForced(u, seat, prior)) return N(`${B(cb)} — naturligt; utgångskravet står.`, 'utgangskrav')
  const last = u.bids[u.bids.length - 1].cb
  const partnerInvited = same(last, 2, 'NT') || (u.bids.length >= 2 && last.strain !== 'NT' && isJumpOver(u.bids[u.bids.length - 2].cb, last))
  if (partnerInvited) return R('rebid: stanna', `${B(cb)} — avböjer inbjudan, stannar under utgång.`)
  return null
}

// ---- Svaga tvåor (§4.5) och spärrar (§4.6) ---------------------------------

function afterWeakTwo(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const W = b[0].cb.strain
  const wname = NAME[W]
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  if (n === 1 && !isOpener) {
    if (same(cb, 2, 'NT')) return R('Ogust', `2 sang — Ogust: konstgjord fråga om styrka och färgkvalitet (svar 3♣ = min/dålig, 3♦ = min/bra, 3♥ = max/dålig, 3♠ = max/bra, 3NT = max/utmärkt). Krav. Säger inget om sang.`)
    if (cb.strain === W) return isGameLevel(cb) ? R('spärr till utgång', `${B(cb)} — höjer spärren till utgång: stöd, till spel (tvetydig för motståndarna).`) : R('spärrhöjning', `${B(cb)} — spärrhöjning: stöd, höjer trycket. Ej inbjudan, avslut.`)
    if (same(cb, 4, 'NT')) return R('1430 RKC', `4 sang — essfråga (1430 RKC) med ${wname} som trumf. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`)
    if (same(cb, 3, 'NT')) return R('3NT till spel', `3 sang — till spel, räknar med 9 stick.`)
    if (cb.strain !== 'NT' && !isGameLevel(cb)) return R('ny färg (krav)', `${B(cb)} — naturligt, 5+ ${name}. Krav 1 rond.`)
    if (isGameLevel(cb)) return N(`${B(cb)} — till spel i ${name}.`, 'avslut')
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
      if (s) return R(s[0], `${B(cb)} — svar på Ogust: ${s[1]}. Säger inget om ${cb.strain === 'NT' ? 'sang' : name}.`)
      return null
    }
    if (resp.strain !== 'NT' && resp.strain !== W && !isGameLevel(resp)) {
      if (cb.strain === resp.strain) return R('rebid: stöd', `${B(cb)} — stöd i partnerns ${name}.`, below(cb, 'ej-krav'))
      if (cb.strain === W) return R('rebid: egen färg', `${B(cb)} — rebjuder ${wname}: minimum, ingen fit. Ej krav.`)
      if (cb.strain === 'NT') return N(`${B(cb)} — sang: stopp och maximum.`, below(cb, 'ej-krav'))
      return R('rebid: feature', `${B(cb)} — feature: sidohonnör i ${name}, maximum. Ej krav.`)
    }
    return null
  }
  if (n === 3 && !isOpener) {
    if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången${cb.strain === 'NT' ? ' i sang' : ` i ${name}`}.`)
    return R('svararens signoff', `${B(cb)} — signoff: ingen utgång, stannar i ${name}.`)
  }
  if (n >= 4 && isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången.`)
  return null
}

function afterPreempt(seat: Seat, cb: ParsedBid, u: Undisturbed): CallInterpretation | null {
  const b = u.bids
  const n = b.length
  const P = b[0].cb.strain
  const isOpener = seat === u.opener
  const name = NAME[cb.strain]
  if (n === 1 && !isOpener) {
    if (cb.strain === P) return isGameLevel(cb) ? R('höjning till utgång', `${B(cb)} — höjer spärren till utgång: stöd, till spel.`) : R('spärrhöjning', `${B(cb)} — spärrhöjning: höjer trycket. Avslut.`)
    if (same(cb, 4, 'NT')) return R('1430 RKC', `4 sang — essfråga (1430 RKC) med ${NAME[P]} som trumf: stor fit-hand mot spärren. Partnern svarar i steg: 5♣ = 1/4 nyckelkort, 5♦ = 0/3, 5♥ = 2 utan trumfdam, 5♠ = 2 med.`)
    if (same(cb, 3, 'NT')) return N(`3 sang — till spel: stopp i sidofärgerna, räknar med 9 stick.`, 'avslut')
    if (cb.strain !== 'NT' && !isGameLevel(cb)) return R('ny färg (krav)', `${B(cb)} — naturligt, 5+ ${name}. Krav 1 rond.`)
    if (isGameLevel(cb)) return N(`${B(cb)} — till spel i ${name}.`, 'avslut')
    return null
  }
  const resp = b[1].cb
  if (n === 2 && isOpener && resp.strain !== 'NT' && resp.strain !== P) {
    if (cb.strain === resp.strain) return R('rebid: stöd', `${B(cb)} — stöd i partnerns ${name}.`, below(cb, 'ej-krav'))
    if (cb.strain === P) return R('rebid: egen färg', `${B(cb)} — rebjuder spärrfärgen: minimum, ingen fit. Ej krav.`)
    if (cb.strain === 'NT') return N(`${B(cb)} — sang: maximum med stopp.`, below(cb, 'ej-krav'))
    return R('rebid: feature', `${B(cb)} — feature: sidohonnör i ${name}, maximum. Ej krav.`)
  }
  if (n >= 3 && !isOpener) {
    if (isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången.`)
    return R('svararens signoff', `${B(cb)} — signoff under utgång.`)
  }
  if (n >= 3 && isGameLevel(cb)) return R('utgång', `${B(cb)} — placerar utgången.`)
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
    if (same(cb, 4, 'C')) return R('Gambling: 4♣ pass eller rätta', `4♣ — pass eller rätta: saknar håll för 3 sang. Öppnaren passar med klöver, rättar till 4♦ med ruter. Säger inget om klöver.`)
    if (same(cb, 5, 'C')) return R('Gambling: 5♣ pass eller rätta', `5♣ — pass eller rätta på utgångsnivå: utgångsvärden och stöd i båda lågfärgerna men hål för 3 sang. Öppnaren passar med klöver, rättar till 5♦ med ruter.`)
    if (cb.level === 4 && isMajor(cb.strain)) return R('Gambling: 4M till spel', `${B(cb)} — naturligt: bra 6+ ${NAME[cb.strain]}, till spel.`)
    if (same(cb, 4, 'NT')) return R('4NT kvantitativ', `4 sang — kvantitativ slaminbjudan över Gambling 3 sang (öppnarens svarsschema byggs senare).`)
    if (same(cb, 4, 'D')) return N(`4♦ — inte definierat över Gambling 3 sang i systemet ännu (slamfrågan byggs senare).`)
    return null
  }
  if (n === 2 && isOpener) {
    const resp = b[1].cb
    if (resp.strain === 'C' && cb.strain === 'D' && cb.level === resp.level) return R('Gambling: rättelse', `${B(cb)} — rättelse: lågfärgen är ruter, till spel.`)
    return null
  }
  return null
}

/** Sista utväg: gör regelnamnet läsbart om budet saknar egen förklaringstext. */
function describeRule(rule: string): string {
  return `${rule.charAt(0).toUpperCase()}${rule.slice(1)}.`
}
