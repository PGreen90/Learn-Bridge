// Inloggningslänkens landningssida (Beslut B etapp 1, steg 5b). Hit hamnar man
// efter att ha klickat en bekräftelse- eller återställningslänk i mejlet (via
// bootstrappen som flyttade in parametrarna i #-adressen). Här slutförs
// inloggningen och man skickas vidare till rätt ställe.

import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { EmailOtpType } from '@supabase/supabase-js'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { BrandMark } from '../../components/BrandMark'
import { exchangeCodeForSession, verifyEmailOtp } from '../../lib/backend/auth'
import { hamtaMal } from '../../lib/efter-inloggning'
import { FormError, errorText } from './parts'
import { t as katalog } from '../../i18n/sprak'
import { useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'

export function AuthCallback() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const ran = useRef(false)

  useEffect(() => {
    // Kör bara en gång (även under StrictMode:s dubbelkörning) — en kod/token får
    // bara lösas in en gång.
    if (ran.current) return
    ran.current = true

    const tokenHash = params.get('token_hash')
    const type = params.get('type') as EmailOtpType | null
    const code = params.get('code')
    const flow = params.get('flow')
    const linkError = params.get('error_description') ?? params.get('error')

    const isReset = type === 'recovery' || flow === 'reset'
    // Bekräftat konto → tillbaka dit man var på väg när man registrerade sig.
    const target = isReset ? '/nytt-losenord' : (hamtaMal() ?? '/konto')

    async function run() {
      if (linkError) {
        setError(katalog().auth.callback.linkFailed({ fel: linkError }))
        return
      }
      try {
        if (tokenHash && type) {
          await verifyEmailOtp(tokenHash, type)
        } else if (code) {
          await exchangeCodeForSession(code)
        } else {
          setError(katalog().auth.callback.invalid)
          return
        }
        navigate(target, { replace: true })
      } catch (err) {
        setError(errorText(err))
      }
    }

    void run()
  }, [params, navigate])

  const c = useT().auth.callback
  return (
    <div className="mx-auto max-w-md space-y-6">
      <PageHeader title={c.title} />
      <Panel>
        {error ? (
          <div className="space-y-3">
            <FormError>{error}</FormError>
            <p className="text-sm text-ink-soft">
              <Rik
                text={c.tryAgain}
                delar={{
                  lank: (
                    <a href="#/logga-in" className="underline underline-offset-2 hover:text-ink">
                      {c.loginLink}
                    </a>
                  ),
                }}
              />
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-ink-soft">
            <BrandMark bare className="gold-pulse h-6 w-6" />
            <span>{c.finishing}</span>
          </div>
        )}
      </Panel>
    </div>
  )
}
