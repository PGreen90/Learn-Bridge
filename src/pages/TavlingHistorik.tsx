// Tävlingshistoriken + medaljtabellen (Påbyggnad 3, ägarönskemål 2026-09-13,
// etapp D3): "hur gick det igår och tidigare?"
//
// Två vyer i samma sida, styrda av `?dag=`:
//   · LISTVYN (ingen ?dag): medaljtabellen (topp 5 i guld/silver/brons över
//     alla dagar, bottarna räknas inte — sägs rakt ut) + alla avslutade dagar
//     med din placering. Klick på en dag → dagvyn.
//   · DAGVYN (?dag=YYYY-MM-DD, delbar länk): den dagens Din ställning +
//     ställning (slutlig) + alla brickor; klick på en bricka → travellern
//     (GivDetalj) → klick på en spelare → genomgången (GivGranskning). Samma
//     delade vyer som dagens tävling (tavling/TavlingDelar.tsx), bara med `dag`.
//     Övningsläget ("Spela given igen") finns även här — det skickar aldrig in.
//
// Kräver konto (som tävlingen). Under /spela-kort så vyn är immersiv.
//
// Dagens IMP (ägarbeslut 2026-09-26): `?form=imp` visar IMP-tävlingens dagar
// och medaljtabell (en medaljtabell per form); utan parameter MP% som förr.
// Listvyn har en växling MP% / IMP.

import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../components/AuthProvider'
import { useTillbakaHit } from '../lib/efter-inloggning'
import { Button } from '../components/Button'
import { useT } from '../i18n/hooks'
import { t as katalog } from '../i18n/sprak'
import {
  enhetText,
  fetchDagensTavling,
  fetchTavlingHistorik,
  fetchTopplista,
  formQuery,
  givTal,
  talText,
  tolkaForm,
  type TavlingsForm,
  type BrickaRad,
  type HistorikDag,
  type HistorikResultat,
  type Medaljrad,
  type TavlingsResultat,
  type TopplistaResultat,
} from '../lib/backend/tavling'
import { Play } from './Play'
import type { TavlingSpel } from './play/tavling-mode'
import { GivGranskning } from './tavling/GivGranskning'
import { DinStallning, GivDetalj, HemLank, Kontraktscell, ovningsResultatUr, resultatText, Skarm, TopplistaVy, type OvningsResultat } from './tavling/TavlingDelar'

/** "12 sep" (sv) / "Sep 12" (en) ur YYYY-MM-DD (deterministiskt: månadsnamnen
 *  ur katalogen, ingen tidszon som kan flytta dagen). */
export function kortDatum(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return katalog().tournament.history.shortDate({ dag: d ?? 1, manad: m ?? 1 })
}

/** Stjärntävlingens vecka ur måndagens datum: "9–15 nov" / "30 nov–6 dec"
 *  (samma räkning som veckoText i engine/daily, men med katalogens ordföljd). */
function veckoPeriod(mandagISO: string): string {
  const man = new Date(`${mandagISO}T12:00:00Z`)
  const son = new Date(man)
  son.setUTCDate(son.getUTCDate() + 6)
  return katalog().tournament.history.weekRange({
    franDag: man.getUTCDate(),
    franManad: man.getUTCMonth() + 1,
    tillDag: son.getUTCDate(),
    tillManad: son.getUTCMonth() + 1,
  })
}

/** Guld-tävlingen går per vecka: orden och datumraden följer formen. */
const arVecka = (form: TavlingsForm) => form === 'guld'
const periodText = (dagISO: string, form: TavlingsForm) => (arVecka(form) ? veckoPeriod(dagISO) : kortDatum(dagISO))

/** Placeringen som ordningstal: 1:a, 2:a, 3:e (sv) / 1st, 2nd, 3rd (en). */
export function placeringText(n: number): string {
  return katalog().tournament.history.ordinal({ n })
}

export function TavlingHistorik() {
  const t = useT()
  const h = t.tournament.history
  const { loading: authLoading, signedIn } = useAuth()
  const tillbaka = useTillbakaHit()
  const [params, setParams] = useSearchParams()
  const dag = params.get('dag')
  const form: TavlingsForm = tolkaForm(params.get('form'))
  const formParam: Record<string, string> = form === 'mp' ? {} : { form }

  if (authLoading) return null
  if (!signedIn) {
    return (
      <Skarm>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="font-brand text-2xl text-emerald-50">{h.title}</h1>
          <p className="text-emerald-100/80">{h.needAccount}</p>
          <Link to={tillbaka.loggaIn} className="inline-block">
            <Button>{t.nav.logIn}</Button>
          </Link>
          <div>
            <HemLank />
          </div>
        </div>
      </Skarm>
    )
  }
  if (dag) return <Dagvy key={`${form}-${dag}`} dag={dag} form={form} onTillbaka={() => setParams(formParam)} />
  return (
    <Listvy
      key={form}
      form={form}
      onValjDag={(d) => setParams({ ...formParam, dag: d })}
      onValjForm={(f) => setParams(f === 'mp' ? {} : { form: f })}
    />
  )
}

// ---------------------------------------------------------------------------
// Listvyn: medaljtabellen + dagarna
// ---------------------------------------------------------------------------

function Listvy({
  form,
  onValjDag,
  onValjForm,
}: {
  form: TavlingsForm
  onValjDag: (dag: string) => void
  onValjForm: (form: TavlingsForm) => void
}) {
  const t = useT()
  const h = t.tournament.history
  const [historik, setHistorik] = useState<HistorikResultat | null>(null)
  useEffect(() => {
    let active = true
    fetchTavlingHistorik(form).then((h) => {
      if (active) setHistorik(h)
    })
    return () => {
      active = false
    }
  }, [form])

  return (
    <Skarm>
      <div className="w-full max-w-xl space-y-6">
        <header className="text-center">
          <h1 className="font-brand text-2xl text-emerald-50">{h.title}</h1>
          <p className="text-sm text-emerald-100/70">{arVecka(form) ? h.allSavedWeeks : h.allSavedDays}</p>
        </header>

        {/* Växlingen MP% / IMP (Dagens IMP, 2026-09-26): dagarna OCH
            medaljtabellen hör till en form i taget. */}
        <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label={h.tabsLabel}>
          {(['mp', 'imp', 'guld'] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={f === form}
              onClick={() => onValjForm(f)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition-colors ${
                f === form
                  ? 'bg-gold-400/20 text-gold-100 ring-gold-400/50'
                  : 'bg-emerald-950/40 text-emerald-100/70 ring-emerald-100/10 hover:bg-emerald-900/40'
              }`}
            >
              {h.tabs[f]}
            </button>
          ))}
        </div>

        {!historik ? (
          <p className="text-center text-sm text-emerald-100/60">{h.fetchingHistory}</p>
        ) : historik.status !== 'ok' ? (
          <p className="text-center text-sm text-emerald-100/70">{historik.fel}</p>
        ) : (
          <>
            <Medaljtabell medaljer={historik.data.medaljer} form={form} />
            <Daglista key={form} dagar={historik.data.dagar} form={form} onValj={onValjDag} />
          </>
        )}

        <div className="flex flex-col items-center gap-2">
          <Link
            to={`/spela-kort/tavling${formQuery(form)}`}
            className="text-sm font-semibold text-gold-200 underline underline-offset-2 hover:text-gold-100"
          >
            ← {t.competition.names[form]}
          </Link>
          <HemLank />
        </div>
      </div>
    </Skarm>
  )
}

/** Topp 5 i guld/silver/brons. Datorspelarna räknas inte — sägs rakt ut. */
function Medaljtabell({ medaljer, form }: { medaljer: Medaljrad[]; form: TavlingsForm }) {
  const t = useT()
  const h = t.tournament.history
  const vecka = arVecka(form)
  return (
    <div className="w-full space-y-2 rounded-xl bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10">
      <h2 className="text-center font-brand text-lg text-gold-200">{h.medalTable}</h2>
      {medaljer.length === 0 ? (
        <p className="text-center text-sm text-emerald-100/70">{vecka ? h.noMedalsWeeks : h.noMedalsDays}</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-emerald-100/55">
              <th className="py-1 pr-2 text-left font-medium">{t.tournament.parts.colPlayer}</th>
              <th className="px-2 py-1 text-center font-medium">🥇</th>
              <th className="px-2 py-1 text-center font-medium">🥈</th>
              <th className="px-2 py-1 text-center font-medium">🥉</th>
            </tr>
          </thead>
          <tbody>
            {medaljer.map((m, i) => (
              <tr key={`${m.namn}-${i}`} className={`border-t border-emerald-100/5 ${m.jag ? 'bg-gold-400/10' : ''}`}>
                <td className={`py-1.5 pr-2 ${m.jag ? 'font-semibold text-gold-200' : 'text-emerald-50'}`}>
                  <span className="mr-2 inline-block w-4 text-right tabular-nums text-emerald-100/60">{i + 1}.</span>
                  {m.namn}
                  {m.jag && <span className="ml-1 text-xs text-gold-300/80">{t.tournament.parts.you}</span>}
                </td>
                <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">{m.guld}</td>
                <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">{m.silver}</td>
                <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">{m.brons}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="text-center text-[11px] text-emerald-100/60">{vecka ? h.medalNoteWeeks : h.medalNoteDays}</p>
    </div>
  )
}

/** Så många dagar visas först, och så många till per tryck (ägarönskemål 2026-11-12). */
const DAGAR_PER_STEG = 10

/** De avslutade dagarna, nyast först, med din placering. Bara de tio senaste
 *  visas; raden under listan fyller på med tio till åt gången. */
function Daglista({ dagar, form, onValj }: { dagar: HistorikDag[]; form: TavlingsForm; onValj: (dag: string) => void }) {
  const h = useT().tournament.history
  const [antal, setAntal] = useState(DAGAR_PER_STEG)
  const dolda = Math.max(0, dagar.length - antal)
  const nasta = Math.min(DAGAR_PER_STEG, dolda)
  const vecka = arVecka(form)
  if (dagar.length === 0) {
    return (
      <p className="text-center text-sm text-emerald-100/70">{vecka ? h.noWeeksYet : h.noDaysYet}</p>
    )
  }
  return (
    <div className="w-full space-y-2 rounded-xl bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10">
      <h2 className="text-center font-brand text-lg text-gold-200">{vecka ? h.headingWeeks : h.headingDays}</h2>
      <ol className="space-y-1">
        {dagar.slice(0, antal).map((d) => {
          const valj = () => onValj(d.dag)
          const medalj =
            d.du?.placering === 1 ? '🥇' : d.du?.placering === 2 ? '🥈' : d.du?.placering === 3 ? '🥉' : null
          return (
            <li
              key={d.dag}
              role="button"
              tabIndex={0}
              title={h.showTournament({ nummer: d.nummer })}
              onClick={valj}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  valj()
                }
              }}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg bg-emerald-950/40 px-3 py-2 text-sm hover:bg-emerald-900/30"
            >
              <span className="text-emerald-50">
                <span className="text-emerald-100/60">#{d.nummer}</span> · {periodText(d.dag, form)}
                {!d.slutlig && <span className="ml-1 text-[11px] text-emerald-100/60">{h.provisional}</span>}
              </span>
              <span className="flex items-center gap-2 tabular-nums">
                {d.du ? (
                  <>
                    {medalj && <span>{medalj}</span>}
                    <span className="text-emerald-50">
                      {placeringText(d.du.placering)}
                      {d.antalSpelare !== null && <span className="text-emerald-100/60"> {h.ofCount({ n: d.antalSpelare })}</span>}
                    </span>
                    <span className="font-semibold text-gold-200">{talText(d.du.snitt, form, 1)} {enhetText(form)}</span>
                  </>
                ) : !d.slutlig && d.antalSpelare === null ? (
                  // En ofrusen dag utanför fönstret som räknas i farten: ställningen
                  // är inte sammanräknad än — säg det, inte "spelade inte" (2026-10-05:
                  // nattjobbet stod still i nio dygn och spelarna trodde resultaten var borta).
                  <span className="text-emerald-100/60">{h.notTallied}</span>
                ) : (
                  <span className="text-emerald-100/60">{h.didNotPlay}</span>
                )}
                <span className="text-gold-300/70">›</span>
              </span>
            </li>
          )
        })}
      </ol>
      {dolda > 0 && (
        <button
          type="button"
          onClick={() => setAntal((n) => n + DAGAR_PER_STEG)}
          className="mx-auto block rounded px-3 py-1.5 text-xs text-emerald-100/70 hover:text-gold-200"
        >
          {vecka ? h.showMoreWeeks({ n: nasta }) : h.showMoreDays({ n: nasta })} <span aria-hidden="true">↓</span>
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Dagvyn: en avslutad dag — ställning, brickor, traveller, genomgång, övning
// ---------------------------------------------------------------------------

function Dagvy({ dag, form, onTillbaka }: { dag: string; form: TavlingsForm; onTillbaka: () => void }) {
  const kat = useT().tournament
  const h = kat.history
  const [tavling, setTavling] = useState<TavlingsResultat | null>(null)
  const [topplista, setTopplista] = useState<TopplistaResultat | null>(null)
  const [detaljBoard, setDetaljBoard] = useState<number | null>(null)
  const [granska, setGranska] = useState<{ board: number; rad: BrickaRad } | null>(null)
  const [ovningBoard, setOvningBoard] = useState<number | null>(null)
  // Senaste övningsresultatet per bricka (2026-11-21) → fiktiv rad i givens
  // resultatlista. Bara i minnet.
  const [ovningsResultat, setOvningsResultat] = useState<Record<number, OvningsResultat>>({})

  useEffect(() => {
    let active = true
    setTavling(null)
    setTopplista(null)
    setDetaljBoard(null)
    setGranska(null)
    fetchDagensTavling(dag, form).then((svar) => {
      if (active) setTavling(svar)
    })
    fetchTopplista(dag, form).then((svar) => {
      if (active) setTopplista(svar)
    })
    return () => {
      active = false
    }
  }, [dag, form])

  if (!tavling) {
    return (
      <Skarm>
        <p className="text-sm text-emerald-100/60">{h.fetchingTournament({ period: periodText(dag, form) })}</p>
      </Skarm>
    )
  }
  if (tavling.status !== 'ok') {
    return (
      <Skarm>
        <div className="max-w-sm space-y-3 text-center">
          <p className="text-emerald-100/80">
            {tavling.status === 'ingen' ? (arVecka(form) ? h.noTournamentWeek : h.noTournamentDay) : tavling.fel}
          </p>
          <button onClick={onTillbaka} className="text-sm font-semibold text-gold-200 underline underline-offset-2">
            {arVecka(form) ? h.allWeeks : h.allDays}
          </button>
        </div>
      </Skarm>
    )
  }
  const t = tavling.tavling

  // Övningsläge (räknas inte): samma spelskärm, onResultat är en no-op.
  if (ovningBoard !== null) {
    const giv = t.givar.find((g) => g.deal.board === ovningBoard)
    if (giv) {
      const spel: TavlingSpel = {
        giv,
        nummer: t.nummer,
        form,
        board: giv.deal.board,
        total: t.storlek,
        sista: false,
        ovning: true,
        dag,
        onResultat: (r) => {
          /* ÖVNING — räknas inte: bokför inget, skicka inget in. Resultatet
             hålls bara i minnet för den fiktiva raden i resultatlistan. */
          const ov = ovningsResultatUr(r, giv.deal.vulnerability)
          if (ov) setOvningsResultat((nu) => ({ ...nu, [giv.deal.board]: ov }))
        },
        onNasta: () => setOvningBoard(null),
        onOversikt: () => setOvningBoard(null),
      }
      return <Play key={`historik-ovning-${form}-${t.nummer}-${giv.deal.board}`} tavling={spel} />
    }
  }

  if (granska !== null) {
    const giv = t.givar.find((g) => g.deal.board === granska.board)
    if (giv) {
      return <GivGranskning deal={giv.deal} rad={granska.rad} onBack={() => setGranska(null)} />
    }
  }

  if (detaljBoard !== null) {
    return (
      <GivDetalj
        board={detaljBoard}
        dag={dag}
        form={form}
        onBack={() => setDetaljBoard(null)}
        onGranska={(rad) => setGranska({ board: detaljBoard, rad })}
        onOvning={() => setOvningBoard(detaljBoard)}
        ovning={ovningsResultat[detaljBoard]}
      />
    )
  }

  return (
    <Skarm>
      <div className="w-full max-w-xl space-y-6">
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-emerald-50">
            {h.dayTitle[form]} <span className="text-gold-300">#{t.nummer}</span>
          </h1>
          <span className="text-sm text-emerald-100/70">{periodText(t.dag, form)}</span>
        </header>

        <DinStallning resultat={topplista} total={t.storlek} />
        <Bricklista tavling={t} topplista={topplista} form={form} onOppna={setDetaljBoard} />
        <TopplistaVy resultat={topplista} />

        <div className="flex flex-col items-center gap-2">
          <button onClick={onTillbaka} className="text-sm font-semibold text-gold-200 underline underline-offset-2 hover:text-gold-100">
            {arVecka(form) ? h.allWeeks : h.allDays}
          </button>
          <HemLank />
        </div>
      </div>
    </Skarm>
  )
}

/** Alla brickor den dagen: ditt kontrakt/resultat/MP% där du spelade, annars
 *  "spelade inte". Alla är klickbara → travellern (en avslutad dag har inget
 *  att tjuvkika på). */
function Bricklista({
  tavling,
  topplista,
  form,
  onOppna,
}: {
  tavling: { givar: Array<{ deal: { board: number } }> }
  topplista: TopplistaResultat | null
  form: TavlingsForm
  onOppna: (board: number) => void
}) {
  const kat = useT().tournament
  const p = kat.parts
  const data = topplista?.status === 'ok' ? topplista.data : null
  const imp = form === 'imp'
  const mp = new Map(data?.dinaGivar.map((g) => [g.board, givTal(g)]) ?? [])
  const kontrakt = new Map(data?.dinaInskick.map((i) => [i.board, i.kontrakt]) ?? [])
  return (
    <div className="w-full space-y-2 rounded-xl bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10">
      <h2 className="text-center font-brand text-lg text-gold-200">{kat.history.boards}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-emerald-100/55">
              <th className="py-1 pr-2 text-left font-medium">{p.colBoard}</th>
              <th className="px-2 py-1 text-left font-medium">{kat.history.colYourContract}</th>
              <th className="px-2 py-1 text-center font-medium">{p.colResult}</th>
              <th className="py-1 pl-2 text-right font-medium">{imp ? p.colYourImp : p.colYourMp}</th>
            </tr>
          </thead>
          <tbody>
            {tavling.givar.map((g) => {
              const board = g.deal.board
              const spelad = kontrakt.has(board)
              const k = kontrakt.get(board)
              const procent = mp.get(board)
              const oppna = () => onOppna(board)
              return (
                <tr
                  key={board}
                  className="cursor-pointer border-t border-emerald-100/5 hover:bg-emerald-900/30"
                  role="button"
                  tabIndex={0}
                  title={p.showFieldResults}
                  onClick={oppna}
                  onKeyDown={(e: React.KeyboardEvent) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      oppna()
                    }
                  }}
                >
                  <td className="py-1.5 pr-2 tabular-nums text-emerald-100/70">
                    {board}
                    <span className="ml-1 text-gold-300/70">›</span>
                  </td>
                  <td className="px-2 py-1.5">
                    {spelad ? <Kontraktscell k={k} /> : <span className="text-emerald-100/60">{kat.history.didNotPlay}</span>}
                  </td>
                  <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">{spelad ? resultatText(k) : ''}</td>
                  <td className="py-1.5 pl-2 text-right tabular-nums">
                    {procent !== undefined ? (
                      <span className="font-semibold text-gold-200">
                        {talText(procent, form, imp ? 1 : 0)}{imp ? '' : ' %'}
                      </span>
                    ) : (
                      <span className="text-emerald-100/60">{spelad ? '—' : ''}</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="text-center text-[11px] text-emerald-100/60">{p.tapBoard}</p>
    </div>
  )
}
