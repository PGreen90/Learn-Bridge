// Mitt konto (Beslut B etapp 1, steg 5b + 6). Visar visningsnamn + e-post, låter
// användaren logga ut, exportera sin data (GDPR-portabilitet) och radera kontot
// ("radera allt", oåterkalleligt).

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { Button } from '../../components/Button'
import { useAuth } from '../../components/AuthProvider'
import {
  deleteOwnAccount,
  exportMyData,
  fetchSpeladeGivar,
  type SpeladeGivar,
} from '../../lib/backend/account'
import { errorText, FormError } from './parts'
import { useSprak, useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'

/** En etikett-/värde-rad, med valfri dämpad underrad under värdet. */
function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="text-right">
        <span className="block text-sm font-semibold text-ink">{value}</span>
        {sub && <span className="block text-xs text-ink-faint">{sub}</span>}
      </span>
    </div>
  )
}

export function Konto() {
  const navigate = useNavigate()
  const { loading, signedIn, user, profile, signOut } = useAuth()
  const t = useT()
  const k = t.auth.account
  // Filmen har svenskt tal — länken visas bara på svenska (se Om.tsx).
  const sprak = useSprak()
  const visaFilm = sprak === 'sv' || sprak === 'pseudo'
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  // Spelade givar (Påbyggnad 3): undefined = hämtas, null = kunde inte räknas.
  const [spelade, setSpelade] = useState<SpeladeGivar | null | undefined>(undefined)

  // Inte inloggad (och klar med laddningen) → till inloggningen.
  useEffect(() => {
    if (!loading && !signedIn) navigate('/logga-in', { replace: true })
  }, [loading, signedIn, navigate])

  // Räkna spelade givar när kontot visas. Ett fel gör bara raden till "—" —
  // sidan (utloggning, export, radering) ska aldrig blockeras av räkningen.
  useEffect(() => {
    if (loading || !signedIn) return
    let active = true
    fetchSpeladeGivar()
      .then((s) => {
        if (active) setSpelade(s)
      })
      .catch(() => {
        if (active) setSpelade(null)
      })
    return () => {
      active = false
    }
  }, [loading, signedIn])

  if (loading || !signedIn) return null

  async function onSignOut() {
    setError(null)
    setBusy(true)
    try {
      await signOut()
      navigate('/', { replace: true })
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  async function onExport() {
    setError(null)
    try {
      const data = await exportMyData()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'rebidz-min-data.json'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setError(errorText(err))
    }
  }

  async function onDelete() {
    setError(null)
    setBusy(true)
    try {
      await deleteOwnAccount()
      // Sessionen är nu ogiltig — logga ut lokalt och gå hem.
      await signOut().catch(() => {})
      navigate('/', { replace: true })
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeader title={k.title} />

      {error && <FormError>{error}</FormError>}

      <Panel>
        <div className="space-y-1">
          <Row label={k.displayName} value={profile?.display_name ?? '—'} />
          <Row label={t.auth.email} value={user?.email ?? '—'} />
          {/* Spelade givar (Påbyggnad 3): tävlingsgivar + Dagens giv, räknade ur
              dina egna rader på servern. Fritt spel mot datorn räknas inte. */}
          <Row
            label={k.played}
            value={spelade === undefined ? '…' : spelade === null ? '—' : String(spelade.totalt)}
            sub={spelade ? k.playedSub({ tavling: spelade.tavling, dagensGiv: spelade.dagensGiv }) : undefined}
          />
        </div>
      </Panel>

      {/* Nya medlemmar landar här efter bekräftelsemejlet (AuthCallback) —
          filmen "Så funkar rebidz" visar appen på en minut (2026-12-09). */}
      {visaFilm && (
      <Link
        to="/om"
        className="focus-ring flex items-center gap-3 rounded-2xl bg-emerald-50/60 px-4 py-3 text-sm ring-1 ring-emerald-600/20 transition-colors hover:bg-emerald-50 dark:bg-emerald-950/40 dark:ring-emerald-50/10 dark:hover:bg-emerald-950/60"
      >
        <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white">▶</span>
        <span>
          <span className="block font-semibold text-ink">{k.filmTitle}</span>
          <span className="block text-ink-soft">{k.filmSub}</span>
        </span>
      </Link>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={onExport} disabled={busy}>
          {k.export}
        </Button>
        <Button variant="secondary" onClick={onSignOut} disabled={busy}>
          {busy ? k.signingOut : k.signOut}
        </Button>
      </div>

      {/* Farozon: radera konto. Kräver att man skriver RADERA för att undvika
          olyckor — åtgärden är oåterkallelig och tar bort ALLT. */}
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5">
        <h2 className="text-base font-semibold text-red-700 dark:text-red-300">{k.deleteHeading}</h2>
        <p className="mt-1 text-sm text-ink-soft">
          <Rik text={k.deleteText} delar={{ all: <strong>{k.all}</strong>, ord: <strong>{k.deleteWord}</strong> }} />
        </p>
        <input
          aria-label={k.deleteAria({ ord: k.deleteWord })}
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={k.deleteWord}
          className="mt-3 w-full rounded-lg border border-control-line bg-control px-3 py-2 text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-500"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onDelete}
            disabled={busy || confirmText !== k.deleteWord}
            className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? k.deleting : k.deleteButton}
          </button>
        </div>
      </div>
    </div>
  )
}
