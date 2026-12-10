// REGELNAMNEN PÅ ENGELSKA (språkplanen etapp 4). Motorns regelnamn (`rule`)
// är svenska NYCKLAR som logiken, testerna och felrapporterna läser — de byts
// aldrig. Rubriken spelaren ser (budförklaringens rubrik) slås upp här när
// språket inte är svenska. En fil per familj, så parallella arbeten inte
// krockar; nya familjer läggs till i FAMILJER.
//
// Saknas ett namn visas den svenska nyckeln — svepet (engelska-svep.test.ts)
// och vakten nedan ser till att det inte blir kvar.

import { aktivtSprak } from '../../../i18n/sprak'
import { pseudoText } from '../../../i18n/katalog'
import { openingsRegler } from './openings'
import { responsesRegler } from './responses'
import { responsesNtRegler } from './responses-nt'
import { responsesPreemptRegler } from './responses-preempt'
import { responses2cRegler } from './responses-2c'
import { responses2ntRegler } from './responses-2nt'
import { responsesWeak2Regler } from './responses-weak2'
import { responsesDruryRegler } from './responses-drury'
import { gambling3ntRegler } from './gambling-3nt'
import { rebidsRegler } from './rebids'
import { responderRebidsRegler } from './responder-rebids'
import { ntSystemsOnRegler } from './nt-systems-on'
import { strong2ntSystemsonRegler } from './strong-2nt-systemson'

/** Svenska regelnamnet → engelsk rubrik, per familj. */
const FAMILJER: Record<string, string>[] = [
  openingsRegler,
  responsesRegler,
  responsesNtRegler,
  responsesPreemptRegler,
  responses2cRegler,
  responses2ntRegler,
  responsesWeak2Regler,
  responsesDruryRegler,
  gambling3ntRegler,
  rebidsRegler,
  responderRebidsRegler,
  ntSystemsOnRegler,
  strong2ntSystemsonRegler,
]

// Samma regelnamn kan stå i flera familjer (t.ex. 'pass'); då måste rubriken vara
// densamma — vakten i engelska-svep.test.ts läser KONFLIKTER.
const EN: Record<string, string> = {}
const KONFLIKTER: string[] = []
for (const familj of FAMILJER) {
  for (const [sv, en] of Object.entries(familj)) {
    if (sv in EN && EN[sv] !== en) KONFLIKTER.push(`${sv}: "${EN[sv]}" ≠ "${en}"`)
    EN[sv] = en
  }
}

/** Regelnamn som fått olika engelska rubriker i olika familjer (ska vara tom). */
export function regelnamnKonflikter(): readonly string[] {
  return KONFLIKTER
}

/** Engelska rubriker per regelnamn (för vakten i testerna). */
export function engelskaRegelnamn(): Readonly<Record<string, string>> {
  return EN
}

/** Rubriken för en regel på det aktiva språket. */
export function regelRubrik(rule: string): string {
  const kod = aktivtSprak()
  if (kod === 'sv') return rule
  if (kod === 'pseudo') return pseudoText(rule)
  return EN[rule] ?? rule
}
