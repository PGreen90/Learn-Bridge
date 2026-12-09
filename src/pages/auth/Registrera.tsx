// Skapa konto (Beslut B etapp 1, steg 5b).

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { Button } from '../../components/Button'
import { useAuth } from '../../components/AuthProvider'
import { signUp } from '../../lib/backend/auth'
import { validateDisplayName } from '../../lib/backend/display-name'
import { inloggLank, kommIhagMal, malEfterInloggning } from '../../lib/efter-inloggning'
import { Field, FormError, FormNote, SprakLank, errorText } from './parts'
import { useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'

export function Registrera() {
  const navigate = useNavigate()
  const { signedIn } = useAuth()
  const t = useT()
  const r = t.auth.register
  const [params] = useSearchParams()
  const till = params.get('till')
  const mal = useRef<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [is13Plus, setIs13Plus] = useState(false)
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!signedIn) return
    // Räknas ut EN gång: det sparade målet glöms när det lästs, och effekten
    // kan köras två gånger (utvecklingsläget).
    mal.current ??= malEfterInloggning(till)
    navigate(mal.current, { replace: true })
  }, [signedIn, navigate, till])

  // Levande namnkontroll: visa felet först när fältet har innehåll.
  const nameCheck = useMemo(() => validateDisplayName(displayName), [displayName])
  const nameError = displayName.length > 0 && !nameCheck.ok ? nameCheck.message : null

  const canSubmit =
    nameCheck.ok && is13Plus && acceptTerms && email.length > 0 && password.length > 0 && !busy

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await signUp({ email, password, displayName, is13Plus })
      // Målet ska överleva turen via bekräftelsemejlet.
      kommIhagMal(till)
      setDone(true)
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <PageHeader title={r.almostDone} />
        <Panel>
          <div className="space-y-4">
            <FormNote>
              <Rik text={r.sent} delar={{ epost: <strong>{email}</strong> }} />
            </FormNote>
            <p className="text-sm text-ink-soft">
              <Rik
                text={r.whenConfirmed}
                delar={{
                  lank: (
                    <Link to={inloggLank('/logga-in', till)} className="font-semibold text-emerald-700 underline underline-offset-2 dark:text-emerald-300">
                      {r.loginHere}
                    </Link>
                  ),
                }}
              />
            </p>
          </div>
        </Panel>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <SprakLank />
      <PageHeader title={r.title} />
      <Panel>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <FormError>{error}</FormError>}
          <Field
            id="displayName"
            label={r.displayName}
            hint={
              nameError ?? r.displayNameHint
            }
            autoComplete="off"
            maxLength={10}
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <Field
            id="email"
            label={t.auth.email}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            id="password"
            label={t.auth.password}
            hint={t.auth.passwordHint}
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label className="flex items-start gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-emerald-600"
              checked={is13Plus}
              onChange={(e) => setIs13Plus(e.target.checked)}
            />
            <span>{r.age}</span>
          </label>

          <label className="flex items-start gap-2 text-sm text-ink-soft">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-emerald-600"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
            />
            <span>
              <Rik
                text={r.terms}
                delar={{
                  villkor: (
                    <Link to="/villkor" className="underline underline-offset-2 hover:text-ink">
                      {r.termsLink}
                    </Link>
                  ),
                  integritet: (
                    <Link to="/integritet" className="underline underline-offset-2 hover:text-ink">
                      {r.privacyLink}
                    </Link>
                  ),
                }}
              />
            </span>
          </label>

          <div className="flex justify-end">
            <Button type="submit" disabled={!canSubmit}>
              {busy ? r.busy : r.submit}
            </Button>
          </div>
        </form>
      </Panel>
      <p className="text-center text-sm text-ink-soft">
        {r.haveAccount}{' '}
        <Link to={inloggLank('/logga-in', till)} className="font-semibold text-emerald-700 underline underline-offset-2 dark:text-emerald-300">
          {r.logIn}
        </Link>
      </p>
    </div>
  )
}
