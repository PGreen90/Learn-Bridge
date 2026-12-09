import { useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { Panel } from '../components/Panel'
import { Button } from '../components/Button'
import {
  clearAllLocalData,
  loadAutoClaim,
  loadBidHelp,
  loadPlaySpeed,
  saveAutoClaim,
  saveBidHelp,
  savePlaySpeed,
} from '../lib/backend'
import { setThemeChoice, themeChoice, type ThemeChoice } from '../lib/theme'
import { isSoundEnabled, setSoundEnabled } from '../lib/sound'
import { type PlaySpeed } from './play/tempo'
import { SPRAK, valjSprak, visaSprakval, type SprakKod } from '../i18n/sprak'
import { useSprak, useT } from '../i18n/hooks'

// Felrapporterna behöver ingen nyckel i webbläsaren längre (2026-11-11): de
// skickas via den öppna mottagaren /api/rapport, och nyckeln bor i Vercels miljö.

/** En rad med av/på-knapp — Inställningssidans motsvarighet till spelmenyns
 *  toggles (egen, lätt variant: sidan ska inte dra in spelbordets moduler). */
function ToggleRow({
  label,
  hint,
  on,
  onToggle,
}: {
  label: string
  hint: string
  on: boolean
  onToggle: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <div>
        <div className="text-sm font-semibold text-ink">{label}</div>
        <div className="text-xs text-ink-muted">{hint}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={onToggle}
        className={`focus-ring relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          on ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-line-strong hover:bg-ink-faint'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            on ? 'left-[calc(100%-1.375rem)]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  )
}

/** En rad med flervalsknappar (tema, tempo). */
function ChoiceRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2">
      <div className="text-sm font-semibold text-ink">{label}</div>
      <div className="flex gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`focus-ring rounded-lg px-3 py-1 text-sm font-medium transition-colors ${
              value === o.value
                ? 'bg-emerald-600 text-white'
                : 'bg-control text-ink-soft hover:bg-hover-veil'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function Settings() {
  const t = useT()
  const s = t.settings
  // Språkväljaren (språkplanen etapp 1): syns före etapp 7 bara för den som
  // kommit in via ?lang=en. Pseudospråket (dev) visas som svenska i väljaren.
  const sprak = useSprak()
  const [visaSprak] = useState(() => visaSprakval())
  // Spelinställningarna (Etapp D, granskningen 2026-08-02): samma lagrings-
  // nycklar som spelets ⋮-meny — förr fanns de BARA där, gömda mitt i spelet.
  // En ändring här slår igenom när nästa giv/bord monteras.
  const [theme, setTheme] = useState<ThemeChoice>(() => themeChoice())
  const [sound, setSound] = useState(() => isSoundEnabled())
  const [bidHelp, setBidHelp] = useState(() => loadBidHelp())
  const [autoClaim, setAutoClaim] = useState(() => loadAutoClaim())
  const [speed, setSpeed] = useState<PlaySpeed>(() => loadPlaySpeed())

  const [done, setDone] = useState(false)

  function handleReset() {
    clearAllLocalData()
    setDone(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader title={s.title}>
        {s.intro}
      </PageHeader>

      {visaSprak && (
        <Panel>
          <h2 className="text-lg font-semibold mb-1">{s.languageHeading}</h2>
          <ChoiceRow<SprakKod>
            label={s.languageLabel}
            value={sprak === 'pseudo' ? 'sv' : sprak}
            options={SPRAK.map((x) => ({ value: x.kod, label: x.namn }))}
            onChange={valjSprak}
          />
        </Panel>
      )}

      <Panel>
        <h2 className="text-lg font-semibold mb-1">{s.appearance}</h2>
        <ChoiceRow
          label={s.theme}
          value={theme}
          options={[
            { value: 'light', label: s.themeLight },
            { value: 'dark', label: s.themeDark },
            { value: 'system', label: s.themeSystem },
          ]}
          onChange={(v) => {
            setTheme(v)
            setThemeChoice(v)
          }}
        />
      </Panel>

      <Panel>
        <h2 className="text-lg font-semibold mb-1">{s.game}</h2>
        <p className="text-xs text-ink-muted mb-2">{s.gameHint}</p>
        <div className="divide-y divide-line">
          <ToggleRow
            label={s.bidAid}
            hint={s.bidAidHint}
            on={bidHelp}
            onToggle={() => {
              saveBidHelp(!bidHelp)
              setBidHelp(!bidHelp)
            }}
          />
          <ToggleRow
            label={s.sound}
            hint={s.soundHint}
            on={sound}
            onToggle={() => {
              setSoundEnabled(!sound)
              setSound(!sound)
            }}
          />
          <ToggleRow
            label={s.autoClaim}
            hint={s.autoClaimHint}
            on={autoClaim}
            onToggle={() => {
              saveAutoClaim(!autoClaim)
              setAutoClaim(!autoClaim)
            }}
          />
          <ChoiceRow
            label={s.speed}
            value={speed}
            options={(['lugn', 'normal', 'snabb'] as PlaySpeed[]).map((v) => ({
              value: v,
              label: s.speedOptions[v],
            }))}
            onChange={(v) => {
              savePlaySpeed(v)
              setSpeed(v)
            }}
          />
        </div>
      </Panel>

      <Panel>
        <h2 className="text-lg font-semibold mb-2">{s.resetHeading}</h2>
        <p className="text-ink-soft mb-4">{s.resetText}</p>
        <Button variant="secondary" onClick={handleReset}>
          {s.resetButton}
        </Button>
        {done && <p className="text-accent mt-3">{s.resetDone}</p>}
      </Panel>

    </div>
  )
}
