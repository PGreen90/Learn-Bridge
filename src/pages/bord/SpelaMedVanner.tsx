// Beslut B etapp 4 (4A) — lobbyn för "Spela med vänner".
//
// Öppna bord listas för alla inloggade; ett bord skapas med inställningarna
// (spelform, antal givar, tempo, privat) och man ansluter genom att gå till
// bordets väntrum (Bord.tsx) och sätta sig på en ledig stol. Privata bord syns
// inte i listan utan nås via inbjudningskoden/länken.
//
// Sidan ligger i NORMAL layout (centrerad spalte) — det är själva bordsskärmen
// som är immersiv. Vänner-ytans vinröda prägel syns här som accent på korten.

import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../components/AuthProvider'
import { useTillbakaHit } from '../../lib/efter-inloggning'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import {
  hamtaBordslista,
  skapaBord,
  type BordIListan,
  type BordSpelform,
  type BordTempo,
} from '../../lib/backend/bord'
import { useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'
import type { Katalog } from '../../i18n/sv'

/** Spelformerna i den ordning valknapparna visas. */
const SPELFORMER: BordSpelform[] = ['full', 'budgivning', 'spelforing']

/** Tempona i den ordning valknapparna visas. */
const TEMPON: BordTempo[] = ['lugn', 'normal', 'snabb']

/** Stolssammanfattning för listraden: namnen + antal lediga platser. */
function stolText(bord: BordIListan, t: Katalog): string {
  const namn = bord.stolar.filter((s) => s.namn).map((s) => s.namn)
  const lediga = bord.stolar.filter((s) => s.typ === 'ledig').length
  const delar = []
  if (namn.length) delar.push(namn.join(', '))
  if (lediga > 0) delar.push(t.friends.lobby.freeSeats({ n: lediga }))
  return delar.join(' · ') || t.friends.lobby.emptyTable
}

function SkapaBordDialog({
  onClose,
  onSkapat,
}: {
  onClose: () => void
  onSkapat: (kod: string) => void
}) {
  const t = useT()
  const [spelform, setSpelform] = useState<BordSpelform>('full')
  const [givar, setGivar] = useState(8)
  const [tempo, setTempo] = useState<BordTempo>('normal')
  const [privat, setPrivat] = useState(false)
  const [skapar, setSkapar] = useState(false)
  const [fel, setFel] = useState<string | null>(null)

  async function skapa() {
    setSkapar(true)
    setFel(null)
    const svar = await skapaBord({ spelform, givar, tempo, privat })
    if (!svar.ok) {
      setFel(svar.fel)
      setSkapar(false)
      return
    }
    onSkapat(svar.bord.kod)
  }

  const valKnapp = (aktiv: boolean) =>
    `focus-ring rounded-lg px-3 py-1.5 text-sm font-medium ring-1 transition-colors ${
      aktiv
        ? 'bg-emerald-600 text-white ring-emerald-600'
        : 'bg-control text-ink ring-control-line hover:bg-control-hover'
    }`

  return (
    <Dialog onClose={skapar ? undefined : onClose} className="w-full max-w-md p-6">
      <h2 className="text-xl font-semibold text-ink">{t.friends.create.title}</h2>
      <div className="mt-4 space-y-4">
        <div>
          <p className="text-sm font-medium text-ink">{t.friends.create.format}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {SPELFORMER.map((f) => (
              <button key={f} type="button" className={valKnapp(spelform === f)} onClick={() => setSpelform(f)}>
                {t.friends.formats[f]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-ink">{t.friends.create.numberOfDeals}</p>
          <div className="mt-1.5 flex items-center gap-2">
            {[4, 8, 12].map((n) => (
              <button key={n} type="button" className={valKnapp(givar === n)} onClick={() => setGivar(n)}>
                {n}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={24}
              value={givar}
              onChange={(e) => {
                const n = Number(e.target.value)
                if (Number.isInteger(n)) setGivar(Math.max(1, Math.min(24, n)))
              }}
              aria-label={t.friends.create.numberOfDealsAria}
              className="w-16 rounded-lg border border-control-line bg-control px-2 py-1.5 text-sm text-ink"
            />
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-ink">{t.friends.create.botSpeed}</p>
          <div className="mt-1.5 flex gap-2">
            {TEMPON.map((tp) => (
              <button key={tp} type="button" className={valKnapp(tempo === tp)} onClick={() => setTempo(tp)}>
                {t.friends.speeds[tp]}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={privat}
            onChange={(e) => setPrivat(e.target.checked)}
            className="h-4 w-4 accent-emerald-600"
          />
          {t.friends.create.privateLabel}
        </label>
        {fel && (
          <p role="alert" className="text-sm font-medium text-danger">
            {fel}
          </p>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={skapar}>
            {t.common.cancel}
          </Button>
          <Button onClick={() => void skapa()} disabled={skapar}>
            {skapar ? t.friends.create.creating : t.friends.create.create}
          </Button>
        </div>
      </div>
    </Dialog>
  )
}

export function SpelaMedVanner() {
  const t = useT()
  const { loading: authLaddar, signedIn } = useAuth()
  const tillbaka = useTillbakaHit()
  const navigate = useNavigate()
  const [bord, setBord] = useState<BordIListan[] | null>(null)
  const [mitt, setMitt] = useState<{ kod: string } | null>(null)
  const [fel, setFel] = useState<string | null>(null)
  const [visaSkapa, setVisaSkapa] = useState(false)
  const [kodInmatning, setKodInmatning] = useState('')

  const uppdatera = useCallback(async () => {
    setFel(null)
    const svar = await hamtaBordslista()
    if (!svar.ok) {
      setFel(svar.fel)
      return
    }
    setBord(svar.bord)
    setMitt(svar.mitt)
  }, [])

  useEffect(() => {
    if (signedIn) void uppdatera()
  }, [signedIn, uppdatera])

  if (authLaddar) return null

  if (!signedIn) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <PageHeader title={t.nav.playWithFriends}>{t.friends.lobby.intro}</PageHeader>
        <Panel className="space-y-4 text-center">
          <p className="text-ink-soft">{t.friends.lobby.needLogin}</p>
          <Link to={tillbaka.loggaIn}>
            <Button>{t.nav.logIn}</Button>
          </Link>
          <p className="text-sm text-ink-muted">
            <Rik
              text={t.friends.lobby.noAccount}
              delar={{
                lank: (
                  <Link to={tillbaka.registrera} className="font-semibold text-accent underline underline-offset-2">
                    {t.friends.lobby.signUp}
                  </Link>
                ),
              }}
            />
          </p>
        </Panel>
      </div>
    )
  }

  const oppnaBord = bord?.filter((b) => !b.dittBord) ?? []

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={t.nav.playWithFriends}>{t.friends.lobby.intro}</PageHeader>

      {fel && (
        <Panel className="border-l-4 border-danger">
          <p role="alert" className="text-danger">{fel}</p>
        </Panel>
      )}

      {mitt && (
        <Panel className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-ink">{t.friends.lobby.yourTable}</p>
            <p className="text-sm text-ink-muted">{t.friends.lobby.code({ kod: mitt.kod })}</p>
          </div>
          <Button onClick={() => navigate(`/bord/${mitt.kod}`)}>{t.friends.lobby.toTable}</Button>
        </Panel>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setVisaSkapa(true)} disabled={!!mitt}>
          {t.friends.lobby.createTable}
        </Button>
        <Button variant="secondary" onClick={() => void uppdatera()}>
          {t.friends.lobby.refreshList}
        </Button>
        <form
          className="ml-auto flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const kod = kodInmatning.trim().toUpperCase()
            if (kod) navigate(`/bord/${kod}`)
          }}
        >
          <input
            value={kodInmatning}
            onChange={(e) => setKodInmatning(e.target.value)}
            placeholder={t.friends.lobby.codePlaceholder}
            aria-label={t.friends.lobby.joinByCode}
            className="w-28 rounded-lg border border-control-line bg-control px-3 py-2 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-faint"
          />
          <Button type="submit" variant="secondary" disabled={!kodInmatning.trim()}>
            {t.friends.lobby.join}
          </Button>
        </form>
      </div>
      {mitt && <p className="text-sm text-ink-muted">{t.friends.lobby.oneTableOnly}</p>}

      <section>
        <h2 className="text-lg font-semibold text-ink">{t.friends.lobby.openTables}</h2>
        {bord === null ? (
          <p className="mt-2 text-ink-soft">{t.friends.lobby.loadingList}</p>
        ) : oppnaBord.length === 0 ? (
          <p className="mt-2 text-ink-soft">{t.friends.lobby.noOpenTables}</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {oppnaBord.map((b) => (
              <li
                key={b.kod}
                className="flex items-center gap-3 rounded-xl bg-panel p-3 ring-1 ring-line"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">
                    {t.friends.formats[b.spelform]} · {t.friends.deals({ n: b.givar })}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {stolText(b, t)} · {t.friends.speedPhrase[b.tempo]}
                    {b.status === 'spelar' ? ` · ${t.friends.inProgress}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/bord/${b.kod}`)}
                  className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-ink ring-1 ring-line transition-colors hover:bg-surface"
                >
                  {b.status === 'lobby' ? t.friends.lobby.joinArrow : t.friends.lobby.watchArrow}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {visaSkapa && (
        <SkapaBordDialog
          onClose={() => setVisaSkapa(false)}
          onSkapat={(kod) => navigate(`/bord/${kod}`)}
        />
      )}
    </div>
  )
}
