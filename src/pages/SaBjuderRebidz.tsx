// "Så bjuder rebidz" — systemet på EN sida (nästa nivå etapp 2, 2026-11-11).
//
// Varför sidan finns: de flesta klubbspelare som provar rebidz spelar inte 2/1
// till vardags. Utan en kort förklaring upplever de korrekta bud som fel — och
// hela systemboken (Budsystem-sidan) är för lång som första möte. Den här sidan
// är deklarationen: skillnaderna mot ett vanligt naturligt system först, sedan
// öppningarna och det viktigaste i svaren.
//
// KÄLLAN är docs/budsystem.md (+ snabbreferensen docs/oversikt.md). Ändras en
// regel där som nämns här ska den här sidan ändras i samma veva.
//
// Texten bor i katalogen (språkplanen): src/i18n/omraden/howRebidzBids.ts —
// svenska och engelska bredvid varandra.

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { Panel } from '../components/Panel'
import { useT } from '../i18n/hooks'
import { Rik } from '../i18n/Rik'

function Rubrik({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 text-lg font-semibold text-ink">{children}</h2>
}

export function SaBjuderRebidz() {
  const t = useT()
  const s = t.howRebidzBids
  return (
    <div className="space-y-6">
      <PageHeader title={s.title}>{s.intro}</PageHeader>

      <Panel>
        <Rubrik>{s.differencesHeading}</Rubrik>
        <ol className="space-y-3">
          {Object.values(s.differences).map((d, i) => (
            <li key={d.rubrik} className="flex gap-3">
              <span
                aria-hidden
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400/20 text-sm font-semibold text-gold-700 dark:text-gold-200"
              >
                {i + 1}
              </span>
              <div>
                <div className="font-semibold text-ink">{d.rubrik}</div>
                <p className="text-sm leading-relaxed text-ink-soft">{d.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel>
        <Rubrik>{s.openingsHeading}</Rubrik>
        <dl className="divide-y divide-line text-sm">
          {Object.values(s.openings).map(({ bud, betyder }) => (
            <div key={bud} className="flex gap-3 py-1.5">
              <dt className="w-32 shrink-0 font-semibold text-ink">{bud}</dt>
              <dd className="text-ink-soft">{betyder}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-ink-muted">{s.openingsNote}</p>
      </Panel>

      <Panel>
        <Rubrik>{s.continuationsHeading}</Rubrik>
        <div className="space-y-4">
          {Object.values(s.continuations).map((del) => (
            <section key={del.rubrik}>
              <h3 className="text-sm font-semibold text-ink">{del.rubrik}</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                {Object.values(del.rader).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Panel>

      <Panel>
        <Rubrik>{s.helpHeading}</Rubrik>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
          <li>
            <Rik text={s.tapText} delar={{ fet: <strong>{s.tapBold}</strong> }} />
          </li>
          <li>
            <Rik text={s.bidAidText} delar={{ fet: <strong>{s.bidAidBold}</strong> }} />
          </li>
          <li>
            <Rik
              text={s.systemText}
              delar={{
                lank: (
                  <Link to="/budsystem" className="text-accent underline">
                    {t.nav.biddingSystem}
                  </Link>
                ),
              }}
            />
          </li>
          <li>{s.reportText}</li>
        </ul>
      </Panel>
    </div>
  )
}
