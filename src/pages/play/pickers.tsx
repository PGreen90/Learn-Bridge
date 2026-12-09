// Kontraktväljaren: menyn där ägaren väljer ett träningsmål + sök-overlayen.

import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import type { ContractTarget } from '../../lib/engine/contract-target'
import { useT } from '../../i18n/hooks'
import { formatTal } from '../../i18n/sprak'

// Scenariokorten (ordning = menyn). Undertexten (`hint`) står i katalogen
// (t.table.picker.hints) under samma nyckel som målet.
const SCENARIOS = [
  'random',
  'major-game',
  'minor-game',
  'nt-game',
  'small-slam',
  'grand-slam',
  'competitive',
] as const satisfies readonly ContractTarget[]

/** Modal där ägaren väljer träningsmål. Klick på ett kort → sök + ny giv. */
export function ScenarioPicker({
  current,
  onPick,
  onClose,
}: {
  current: ContractTarget
  onPick: (t: ContractTarget) => void
  onClose: () => void
}) {
  const t = useT()
  const p = t.table.picker
  return (
    <Dialog onClose={onClose} className="w-full max-w-md p-4">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-base font-semibold text-ink">{p.title}</h2>
          <button type="button" onClick={onClose} className="text-ink-faint hover:text-ink" aria-label={t.common.close}>
            ✕
          </button>
        </div>
        <p className="mb-3 text-xs text-ink-muted">
          {p.intro}
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SCENARIOS.map((target) => {
            const selected = target === current
            return (
              <button
                key={target}
                type="button"
                onClick={() => onPick(target)}
                className={`rounded-xl border p-2.5 text-left transition ${
                  selected
                    ? 'border-accent bg-accent-soft ring-1 ring-accent'
                    : 'border-line bg-panel hover:border-line-strong hover:bg-panel-2'
                }`}
              >
                <div className="text-sm font-semibold text-ink">{p.targets[target]}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-ink-muted">{p.hints[target]}</div>
              </button>
            )
          })}
        </div>
    </Dialog>
  )
}

/** Overlay medan sökaren letar (eller gav upp). */
export function SearchOverlay({
  tried,
  gaveUp,
  label,
  onCancel,
  onRetry,
  onRandom,
}: {
  tried: number
  gaveUp: boolean
  label: string
  onCancel: () => void
  onRetry: () => void
  onRandom: () => void
}) {
  const t = useT()
  const p = t.table.picker
  return (
    <Dialog className="w-full max-w-xs p-5 text-center">
        {gaveUp ? (
          <>
            <p className="mb-1 text-sm font-semibold text-ink">{p.notFound}</p>
            <p className="mb-4 text-xs text-ink-muted">
              {p.notFoundText({ label, n: formatTal(tried) })}
            </p>
            <div className="flex justify-center gap-2">
              <Button variant="secondary" onClick={onRandom}>
                {p.randomDeal}
              </Button>
              <Button onClick={onRetry}>{p.tryAgain}</Button>
            </div>
          </>
        ) : (
          <>
            <p className="mb-1 text-sm font-semibold text-ink">{p.searching}</p>
            <p className="mb-4 text-xs text-ink-muted">
              {p.searchingText({ label, n: formatTal(tried) })}
            </p>
            <Button variant="secondary" onClick={onCancel}>
              {t.common.cancel}
            </Button>
          </>
        )}
    </Dialog>
  )
}
