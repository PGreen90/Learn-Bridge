// Motspelsträningen — temalistan (NU 2026-12-05, "Träna utspel och markeringar").
//
// Ägarbeslut 2026-12-05: ALLT vi bygger inom markeringar, utspel osv. hamnar
// här, på ett och samma ställe, och man väljer vad man vill träna på. Varje
// tema är ett SPELLÄGE som motorn delar obegränsat med givar för
// (engine/speltraning.ts); facit är botens eget kort.

import { Link } from 'react-router-dom'
import { BrandMark } from '../components/BrandMark'
import { PageHeader } from '../components/PageHeader'
import { Panel } from '../components/Panel'
import { SuitText } from '../components/SuitText'
import { loadTraningslogg } from '../lib/backend'
import { SPELTRANINGSTEMAN } from '../lib/engine/speltraning'
import { useT } from '../i18n/hooks'
import { Rik } from '../i18n/Rik'

/** Loggnyckeln skiljer motspelstemana från budträningens (samma lagring). */
export const motspelLogg = (temaId: string) => `motspel-${temaId}`

const GULD_MIN_SVAR = 10
const GULD_ANDEL = 0.9

export function Motspel() {
  const t = useT()
  const s = t.training.shared
  const d = t.training.defense
  return (
    <div className="space-y-6">
      <PageHeader title={d.title}>{d.intro}</PageHeader>

      <Panel>
        <div className="space-y-2">
          {SPELTRANINGSTEMAN.map((tema) => {
            const logg = loadTraningslogg(motspelLogg(tema.id))
            const ratt = logg.filter(Boolean).length
            const guld = logg.length >= GULD_MIN_SVAR && ratt / logg.length >= GULD_ANDEL
            return (
              <Link
                key={tema.id}
                to={`/motspel/${tema.id}`}
                className="focus-ring flex items-center justify-between gap-3 rounded-xl border border-line p-4 transition-colors hover:bg-control-hover"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-semibold text-ink">
                    <SuitText>{tema.titel}</SuitText>
                    {guld && (
                      <span title={s.goldTitle}>
                        <BrandMark bare className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-ink-muted">{tema.beskrivning}</div>
                </div>
                <div className="shrink-0 text-right">
                  {logg.length > 0 ? (
                    <>
                      <div className="font-brand text-lg leading-tight text-gold-600 dark:text-gold-300">
                        {s.percent({ n: Math.round((ratt / logg.length) * 100) })}
                      </div>
                      <div className="text-xs text-ink-faint">{s.lastN({ n: logg.length })}</div>
                    </>
                  ) : (
                    <div className="text-xs text-ink-faint">{s.notTried}</div>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </Panel>

      <p className="px-1 text-sm text-ink-muted">
        <Rik
          text={d.footer}
          delar={{
            bok: (
              <Link to="/budsystem" className="text-accent underline">
                {d.systemBookLink}
              </Link>
            ),
          }}
        />
      </p>
    </div>
  )
}
