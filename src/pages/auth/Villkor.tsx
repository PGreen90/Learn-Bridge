// Användarvillkor (Beslut B etapp 1, steg 6). Enkel svenska. Speglar besluten i
// docs/beslut-b-plan.md — ändra INTE här utan att uppdatera planen.
// Texten bor i katalogen (src/i18n/omraden/legal.ts, språkplanen etapp 6) på båda
// språken; ägaren godkänner den.

import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'

const KONTAKT = 'rebidz.bridge@gmail.com'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {children}
    </section>
  )
}

export function Villkor() {
  const v = useT().legal.terms
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={v.title}>{v.intro}</PageHeader>
      <Panel>
        <div className="space-y-6 text-ink-soft">
          <p className="text-sm text-ink-muted">{v.updated}</p>

          <Section title={v.serviceTitle}>
            <p>{v.service}</p>
          </Section>

          <Section title={v.accountTitle}>
            <p>{v.account}</p>
          </Section>

          <Section title={v.nameTitle}>
            <p>{v.name}</p>
          </Section>

          <Section title={v.fairTitle}>
            <p>{v.fair}</p>
          </Section>

          <Section title={v.liabilityTitle}>
            <p>{v.liability}</p>
          </Section>

          <Section title={v.endTitle}>
            <p>{v.end}</p>
          </Section>

          <Section title={v.dataTitle}>
            <p>
              <Rik
                text={v.data}
                delar={{
                  lank: (
                    <Link to="/integritet" className="text-emerald-700 underline underline-offset-2 dark:text-emerald-300">
                      {v.dataLink}
                    </Link>
                  ),
                }}
              />
            </p>
          </Section>

          <Section title={v.changesTitle}>
            <p>
              <Rik
                text={v.changes}
                delar={{
                  kontakt: (
                    <a href={`mailto:${KONTAKT}`} className="text-emerald-700 underline underline-offset-2 dark:text-emerald-300">
                      {KONTAKT}
                    </a>
                  ),
                }}
              />
            </p>
          </Section>
        </div>
      </Panel>
    </div>
  )
}
