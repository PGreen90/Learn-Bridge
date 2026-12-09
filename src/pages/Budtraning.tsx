// Budträningen — temalistan (nästa nivå etapp 3, 2026-11-11).
//
// Ersätter den gamla tvåstegsväljaren (läge → tema) med handskrivna frågor.
// Nu är varje tema en BUDSITUATION som motorn delar obegränsat med givar för
// (engine/traning.ts). Listan visar formen just nu per tema: träffprocenten på
// de senaste svaren.

import { Link } from 'react-router-dom'
import { BrandMark } from '../components/BrandMark'
import { PageHeader } from '../components/PageHeader'
import { Panel } from '../components/Panel'
import { SuitText } from '../components/SuitText'
import { loadTraningslogg, loadTraningsmissar } from '../lib/backend'
import { MISSTEMA, TRANINGSTEMAN } from '../lib/engine/traning'
import { useT } from '../i18n/hooks'
import { Rik } from '../i18n/Rik'

/** Guldspadern delas ut när formen är riktigt bra över ett rimligt antal svar. */
const GULD_MIN_SVAR = 10
const GULD_ANDEL = 0.9

export function Budtraning() {
  const t = useT()
  const s = t.training.shared
  const b = t.training.bidding
  const antalMissar = loadTraningsmissar().length
  return (
    <div className="space-y-6">
      <PageHeader title={t.nav.biddingPractice}>{b.intro}</PageHeader>

      {/* Dina egna lägen ur tävlingen — bara när det finns några att öva på. */}
      {antalMissar > 0 && (
        <Link
          to={`/budtraning/${MISSTEMA.id}`}
          className="focus-ring flex items-center justify-between gap-3 rounded-xl border border-gold-400/50 bg-gold-400/10 p-4 transition-colors hover:bg-gold-400/15"
        >
          <div className="min-w-0">
            <div className="font-semibold text-ink">{MISSTEMA.titel}</div>
            <div className="text-sm text-ink-muted">{MISSTEMA.beskrivning}</div>
          </div>
          <div className="shrink-0 text-right">
            <div className="font-brand text-lg leading-tight text-gold-600 dark:text-gold-300">{antalMissar}</div>
            <div className="text-xs text-ink-faint">{b.missCount({ n: antalMissar })}</div>
          </div>
        </Link>
      )}

      <Panel>
        <div className="space-y-2">
          {TRANINGSTEMAN.map((tema) => {
            const logg = loadTraningslogg(tema.id)
            const ratt = logg.filter(Boolean).length
            const guld = logg.length >= GULD_MIN_SVAR && ratt / logg.length >= GULD_ANDEL
            return (
              <Link
                key={tema.id}
                to={`/budtraning/${tema.id}`}
                className="focus-ring flex items-center justify-between gap-3 rounded-xl border border-line p-4 transition-colors hover:bg-control-hover"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-semibold text-ink">
                    <SuitText>{tema.titel}</SuitText>
                    {/* Guld = belöning (faceliften 2026-08-02). */}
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
          text={b.footer}
          delar={{
            bok: (
              <Link to="/budsystem" className="text-accent underline">
                {b.systemBookLink}
              </Link>
            ),
            saBjuder: (
              <Link to="/sa-bjuder-rebidz" className="text-accent underline">
                {b.howRebidzBidsLink}
              </Link>
            ),
          }}
        />
      </p>
    </div>
  )
}
