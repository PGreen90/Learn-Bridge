// RIK TEXT (språkplanen etapp 2): en hel mening ur katalogen med platshållare
// för det som inte är ren text — fetstil, länkar, knappar.
//
//   katalog:  'Läs {lank} — hela systemet på en sida.'
//   kod:      <Rik text={t.about.x} delar={{ lank: <Link to="…">{t.about.xLank}</Link> }} />
//
// Så stannar meningen HEL i katalogen (ordföljden får skilja mellan språken) i
// stället för att klippas i bitar runt länken. Platshållare utan del visas som
// de står, så ett stavfel syns i stället för att tyst försvinna.

import { Fragment, type ReactNode } from 'react'

export function Rik({ text, delar }: { text: string; delar: Record<string, ReactNode> }) {
  return (
    <>
      {text.split(/(\{\w+\})/).map((bit, i) => {
        const namn = /^\{(\w+)\}$/.exec(bit)?.[1]
        return namn !== undefined && namn in delar ? <Fragment key={i}>{delar[namn]}</Fragment> : bit
      })}
    </>
  )
}
