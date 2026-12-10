// Integritetspolicy (Beslut B etapp 1, steg 6). Enkel svenska. Speglar de beslut
// som tagits i docs/beslut-b-plan.md — ändra INTE här utan att uppdatera planen.
// Texten bor i katalogen (src/i18n/omraden/legal.ts, språkplanen etapp 6) på båda
// språken; ägaren godkänner den.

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

const kontakt = (
  <a href={`mailto:${KONTAKT}`} className="text-emerald-700 underline underline-offset-2 dark:text-emerald-300">
    {KONTAKT}
  </a>
)

export function Integritet() {
  const p = useT().legal.privacy
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={p.title}>{p.intro}</PageHeader>
      <Panel>
        <div className="space-y-6 text-ink-soft">
          <p className="text-sm text-ink-muted">{p.updated}</p>

          <Section title={p.whoTitle}>
            <p>
              <Rik text={p.who} delar={{ kontakt }} />
            </p>
          </Section>

          <Section title={p.dataTitle}>
            <p>{p.dataLead}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{p.dataEmail}</li>
              <li>{p.dataName}</li>
              <li>{p.dataAge}</li>
              <li>{p.dataLanguage}</li>
              <li>{p.dataResults}</li>
            </ul>
            <p>{p.dataNothingElse}</p>
          </Section>

          <Section title={p.reportsTitle}>
            <p>{p.reports1}</p>
            <p>{p.reports2}</p>
          </Section>

          <Section title={p.whyTitle}>
            <p>{p.why}</p>
          </Section>

          <Section title={p.whereTitle}>
            <p>{p.where}</p>
          </Section>

          <Section title={p.howLongTitle}>
            <p>
              <Rik text={p.howLong} delar={{ allt: <strong>{p.howLongAll}</strong> }} />
            </p>
          </Section>

          <Section title={p.rightsTitle}>
            <p>{p.rightsLead}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{p.rightsAccess}</li>
              <li>{p.rightsRectify}</li>
              <li>{p.rightsErase}</li>
              <li>{p.rightsPortability}</li>
            </ul>
            <p>
              <Rik
                text={p.rightsHow}
                delar={{
                  radera: <strong>{p.rightsDelete}</strong>,
                  exportera: <strong>{p.rightsExport}</strong>,
                  kontakt,
                }}
              />
            </p>
          </Section>

          <Section title={p.cookiesTitle}>
            <p>{p.cookies}</p>
          </Section>

          <Section title={p.ageTitle}>
            <p>{p.age}</p>
          </Section>

          <Section title={p.incidentTitle}>
            <p>{p.incident}</p>
          </Section>

          <Section title={p.changesTitle}>
            <p>{p.changes}</p>
          </Section>
        </div>
      </Panel>
    </div>
  )
}
