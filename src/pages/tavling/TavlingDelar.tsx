// Delade vyer för tävlingen (Påbyggnad 3, 2026-09-13): Din ställning, Dina givar,
// giv-detaljen (travellern), Ställningen, kontraktscellen m.m. Används av dagens
// tävling (DagensTavling) OCH historiksidan (TavlingHistorik) — lyfta hit ur
// DagensTavling.tsx (etapp D3) så ingen sida importerar en annan sida.

import { Fragment, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/Button'
import { Felt } from '../../components/Felt'
import { SuitSymbol } from '../../components/SuitSymbol'
import type { Vulnerability } from '../../types/bridge'
import { useT } from '../../i18n/hooks'
import { tavlingShareText } from '../../lib/engine/daily'
import { fiktivJamforelse, nsScoreUrKontrakt } from '../../lib/engine/ovningsjamforelse'
import {
  enhetText,
  fetchGivResultat,
  givTal,
  talText,
  type TavlingsForm,
  type BrickaRad,
  type GivKontrakt,
  type GivResultat,
  type GivResultatSvar,
  type GivResultatUtfall,
  type TopplistaResultat,
} from '../../lib/backend/tavling'


/** Resultatet relativt kontraktet: "=", "+1", "−2" (ur spelförarens sikt). */
export function resultatText(k?: GivKontrakt | null): string {
  if (!k) return '—'
  if (k.diff === 0) return '='
  return k.diff > 0 ? `+${k.diff}` : `−${-k.diff}`
}

/** Kontraktscellen: nivå + färgsymbol (spader svart) + ev. dubbling + säte.
 *  `null` = utpassad giv; `undefined` = äldre framsteg utan kontraktsfält. */
export function Kontraktscell({ k }: { k?: GivKontrakt | null }) {
  const t = useT()
  if (k === null) return <span className="text-emerald-100/60">{t.tournament.parts.passedOut}</span>
  if (!k) return <span className="text-emerald-100/60">—</span>
  return (
    <span className="inline-flex items-center gap-0.5 text-emerald-50">
      <span className="tabular-nums">{k.level}</span>
      {k.strain === 'NT' ? (
        <span className="font-semibold">NT</span>
      ) : (
        <SuitSymbol suit={k.strain} />
      )}
      {k.doubled && <span className="font-semibold text-danger">{k.doubled}</span>}
      <span className="ml-1 text-xs text-emerald-100/60">{t.bridge.seatLetters[k.declarer]}</span>
    </span>
  )
}

/** "40 %" (MP) eller "0 IMP" (IMP): formens tillsvidare-tal per ospelad giv. */
function provisorisktText(form: TavlingsForm | undefined, provisoriskProcent?: number, provisoriskt?: number): string {
  return form === 'imp' ? `${provisoriskt ?? 0} IMP` : `${provisoriskProcent ?? 40} %`
}

/** Ditt eget läge överst i ställningen (UI-polish steg 3): placering + snitt-MP%.
 *  Visas så fort servern har minst ett inskick från dig (Påbyggnad 3: alla med
 *  inskick står på listan — ospelade givar räknas som 40 % tills de spelats, så
 *  snittet är ett TILLSVIDARE-snitt tills alla givar är inne). Har du inte
 *  skickat in något alls är kortet tyst. */
export function DinStallning({ resultat, total }: { resultat: TopplistaResultat | null; total: number }) {
  const p = useT().tournament.parts
  if (!resultat || resultat.status !== 'ok') return null
  const { du, topplista, provisoriskProcent, provisoriskt, form } = resultat.data
  if (!du) return null

  const { placering, snitt } = du
  const spelade = du.spelade ?? du.antalGivar
  const antalRankade = topplista.length
  const medalj = placering === 1 ? '🥇' : placering === 2 ? '🥈' : placering === 3 ? '🥉' : null
  return (
    <div className="w-full rounded-xl bg-gradient-to-br from-emerald-800/70 to-emerald-950/60 p-4 ring-1 ring-gold-400/30">
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-emerald-100/60">
        {p.yourStanding}
      </p>
      <div className="flex items-stretch justify-around gap-4 text-center">
        <div className="flex flex-col items-center justify-center">
          <span className="flex items-baseline gap-1">
            {medalj && <span className="text-2xl leading-none">{medalj}</span>}
            <span className="font-brand text-4xl leading-none text-gold-200 tabular-nums">{placering}</span>
          </span>
          <span className="mt-1 text-xs text-emerald-100/60">{p.ofPlayers({ n: antalRankade })}</span>
        </div>
        <div className="w-px self-stretch bg-emerald-100/10" />
        <div className="flex flex-col items-center justify-center">
          <span className="font-brand text-4xl leading-none text-gold-200 tabular-nums">
            {talText(snitt, form, 1)}<span className="text-2xl"> {enhetText(form)}</span>
          </span>
          <span className="mt-1 text-xs text-emerald-100/60">{p.dealsPlayed({ spelade, total })}</span>
        </div>
      </div>
      {spelade < total && (
        <p className="mt-2 text-center text-[11px] text-emerald-100/60">
          {p.unplayedCountYou({ varde: provisorisktText(form, provisoriskProcent, provisoriskt) })}
        </p>
      )}
    </div>
  )
}

/** "Dela resultatet" (nästa nivå etapp 2): visas först när ALLA givar är
 *  spelade — då är resultatet värt att visa upp, och varje delning är en
 *  inbjudan till samma tävling. Telefoner får delningsarket, datorer kopierar
 *  till urklipp (kvittot visas bara när kopieringen lyckats). */
export function DelaStallning({ resultat, total, nummer }: { resultat: TopplistaResultat | null; total: number; nummer: number }) {
  const p = useT().tournament.parts
  const [kopierat, setKopierat] = useState(false)
  if (!resultat || resultat.status !== 'ok') return null
  const { du, topplista, form } = resultat.data
  if (!du || (du.spelade ?? du.antalGivar) < total) return null

  const dela = () => {
    const text = tavlingShareText({
      form,
      nummer,
      placering: du.placering,
      antalSpelare: topplista.length,
      resultat: `${talText(du.snitt, form, 1)} ${enhetText(form)}`,
    })
    if (navigator.share) {
      navigator.share({ text }).catch(() => {})
    } else {
      navigator.clipboard
        ?.writeText(text)
        .then(() => setKopierat(true))
        .catch(() => {})
    }
  }
  return (
    <div className="flex flex-col items-center gap-1">
      <Button variant="secondary" onClick={dela}>
        {p.shareResult}
      </Button>
      {kopierat && <span role="status" className="text-xs text-emerald-100/80">{p.copied}</span>}
    </div>
  )
}

/** Din resultattabell (UI-polish steg 4): en rad per spelad giv — kontrakt,
 *  resultat och din MP%. MP% kommer från serverns `dinaGivar` (matchat på
 *  bricka); en giv som ännu inte poängsatts (för få spelare) visar "väntar",
 *  och en avvisad giv en röd markör i stället för procent. */
export function Resultattabell({
  klara,
  topplista,
  onOppna,
  form,
}: {
  klara: GivResultat[]
  topplista: TopplistaResultat | null
  /** Klick på en giv → öppna dess detaljvy (travellern, steg 6). */
  onOppna: (board: number) => void
  /** Tävlingsformen (Dagens IMP): styr rubrik och talformat även innan
   *  ställningen laddats. Utelämnad = MP. */
  form?: TavlingsForm
}) {
  const p = useT().tournament.parts
  if (klara.length === 0) return null
  const mpPerBricka = new Map<number, number>()
  // Kontrakt/resultat från servern (auktoritativt) — fyller även givar spelade
  // före kontraktssparningen. `undefined` i mappen = servern sa inget (då
  // används det lokalt sparade kontraktet som reserv).
  const kontraktPerBricka = new Map<number, GivKontrakt | null>()
  const tavlingsForm: TavlingsForm = topplista?.status === 'ok' ? topplista.data.form : (form ?? 'mp')
  const imp = tavlingsForm === 'imp'
  if (topplista?.status === 'ok') {
    for (const g of topplista.data.dinaGivar) {
      const tal = givTal(g)
      if (tal !== undefined) mpPerBricka.set(g.board, tal)
      if (g.kontrakt !== undefined) kontraktPerBricka.set(g.board, g.kontrakt)
    }
  }
  const rader = [...klara].sort((a, b) => a.board - b.board)
  return (
    <div className="w-full space-y-2 rounded-xl bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10">
      <h2 className="text-center font-brand text-lg text-gold-200">{p.yourDeals}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-emerald-100/55">
              <th className="py-1 pr-2 text-left font-medium">{p.colBoard}</th>
              <th className="px-2 py-1 text-left font-medium">{p.colContract}</th>
              <th className="px-2 py-1 text-center font-medium">{p.colResult}</th>
              <th className="py-1 pl-2 text-right font-medium">{imp ? p.colYourImp : p.colYourMp}</th>
            </tr>
          </thead>
          <tbody>
            {rader.map((r) => {
              const mp = mpPerBricka.get(r.board)
              // Serverns MP% vinner över den lokala "avvisad"-lappen: en giv som
              // godkänts i efterhand (rättad i databasen, 2026-09-24) ska visa procent.
              const avvisad = r.inskickStatus === 'avvisad' && mp === undefined
              // Servern har tagit emot given men den är inte poängsatt än (för få
              // spelare). Då "väntar" — och i snittet räknas den som 40 % tills
              // fler spelat den (Påbyggnad 3; det gamla "preliminärt 100 %"
              // motsade ställningen).
              const inne = r.inskickStatus === 'godkand' || r.inskickStatus === 'redan'
              // Kontrakt/resultat: serverns värde vinner (fyller även äldre
              // givar); annars det lokalt sparade.
              const kontrakt = kontraktPerBricka.has(r.board)
                ? kontraktPerBricka.get(r.board)!
                : r.kontrakt
              // Varje spelad giv går att öppna → travellern (fältets resultat).
              const oppna = () => onOppna(r.board)
              return (
                <tr
                  key={r.board}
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
                    {r.board}
                    <span className="ml-1 text-gold-300/70">›</span>
                  </td>
                  <td className="px-2 py-1.5">
                    <Kontraktscell k={kontrakt} />
                  </td>
                  <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">
                    {resultatText(kontrakt)}
                  </td>
                  <td className="py-1.5 pl-2 text-right tabular-nums">
                    {avvisad ? (
                      <span className="text-danger" title={p.submissionRejected}>✗</span>
                    ) : mp !== undefined ? (
                      <span className="font-semibold text-gold-200">
                        {talText(mp, tavlingsForm, imp ? 1 : 0)}{imp ? '' : ' %'}
                      </span>
                    ) : r.inskickStatus === 'fel' ? (
                      // Inskicket kom aldrig fram (2026-09-13): sägs rakt ut, och
                      // skickas om vid sidöppning / uppdatera-knappen.
                      <span
                        className="text-gold-300/80"
                        title={p.notSentTitle}
                      >
                        {p.notSent}
                      </span>
                    ) : (
                      <span
                        className="text-emerald-100/60"
                        title={
                          inne
                            ? p.notScoredTitle({ varde: imp ? '0 IMP' : '40 %' })
                            : p.awaitingServer
                        }
                      >
                        {p.waiting}
                      </span>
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

/** Senaste övningsomspelet av en giv (2026-11-21): visas som en fiktiv rad
 *  "Du (övning)" i resultatlistan. Lever bara i sidans minne — sparas aldrig. */
export interface OvningsResultat {
  kontrakt: GivKontrakt | null
  nsScore: number
}

/** Bygg övningsresultatet ur spelskärmens resultat + givens zon. Ett resultat
 *  utan kontraktsfält (äldre form) ger inget att jämföra → null. */
export function ovningsResultatUr(r: GivResultat, vulnerability: Vulnerability): OvningsResultat | null {
  if (r.kontrakt === undefined) return null
  return { kontrakt: r.kontrakt, nsScore: nsScoreUrKontrakt(r.kontrakt, vulnerability) }
}

/** Detaljvy för EN spelad giv (steg 6): hela fältets traveller (kontrakt ·
 *  resultat · MP%, din rad markerad). Varje rad öppnar genomgången "Så spelade
 *  X given" (Påbyggnad 3) — din egen rad leder vidare till rondgenomgången med
 *  förklaringar. */
export function GivDetalj({
  board,
  dag,
  form,
  onBack,
  onGranska,
  onOvning,
  ovning,
}: {
  board: number
  /** Tävlingsdag (YYYY-MM-DD) för historiken; utelämnad = dagens tävling. */
  dag?: string
  /** Tävlingsformen (Dagens IMP); utelämnad = MP. */
  form?: TavlingsForm
  onBack: () => void
  /** Klick på en spelares rad → stega igenom hur hen bjöd och spelade given. */
  onGranska: (rad: BrickaRad) => void
  /** Spela om given i övningsläge (räknas inte). Utelämnad → ingen knapp. */
  onOvning?: () => void
  /** Senaste övningsomspelet av given → fiktiv rad i listan. */
  ovning?: OvningsResultat
}) {
  const p = useT().tournament.parts
  const [utfall, setUtfall] = useState<GivResultatUtfall | null>(null)
  useEffect(() => {
    let active = true
    setUtfall(null)
    fetchGivResultat(board, dag, form).then((u) => {
      if (active) setUtfall(u)
    })
    return () => {
      active = false
    }
  }, [board, dag, form])

  return (
    <Skarm>
      <div className="w-full max-w-xl space-y-5">
        <header className="text-center">
          <h1 className="font-brand text-2xl text-emerald-50">{p.boardHeading({ board })}</h1>
          <p className="text-sm text-emerald-100/70">{p.wholeField}</p>
        </header>

        {!utfall ? (
          <p className="text-center text-sm text-emerald-100/60">{p.fetchingResults}</p>
        ) : utfall.status !== 'ok' ? (
          <p className="text-center text-sm text-emerald-100/70">{utfall.fel}</p>
        ) : (
          <>
            <TravellerTabell data={utfall.data} onValj={onGranska} form={utfall.data.form ?? form} ovning={ovning} />
            {utfall.data.berattelse && <GivBerattelse text={utfall.data.berattelse} />}
          </>
        )}

        <div className="flex flex-col items-center gap-3">
          {/* Spela om given i övningsläge (2026-08-12). Tydligt märkt "räknas
              inte" så det aldrig förväxlas med tävlingsresultatet. */}
          {onOvning && (
            <>
              <Button variant="secondary" onClick={onOvning}>
                {p.replay}
              </Button>
              <p className="text-[11px] text-emerald-100/60">{p.replayNote}</p>
            </>
          )}
          <button
            onClick={onBack}
            className="text-sm font-semibold text-emerald-100/70 underline underline-offset-2 hover:text-emerald-50"
          >
            {p.backToOverview}
          </button>
        </div>
      </div>
    </Skarm>
  )
}

/** Givens berättelse (2026-11-13): en kort text om hur given en gång spelades,
 *  under fältets resultat. Visas bara när servern skickat en — och servern
 *  lämnar bara ut den till den som själv spelat given. */
export function GivBerattelse({ text }: { text: string }) {
  const p = useT().tournament.parts
  return (
    <section
      aria-label={p.story}
      className="w-full rounded-xl border-l-2 border-gold-400/60 bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10"
    >
      <h2 className="font-brand text-sm tracking-wide text-gold-200">{p.story}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-emerald-50/90">{text}</p>
    </section>
  )
}

/** Travellern: en rad per spelare på brickan (bäst MP% först), din rad markerad.
 *  Varje rad är klickbar (Påbyggnad 3) → "Så spelade X given". */
export function TravellerTabell({
  data,
  onValj,
  form,
  ovning,
}: {
  data: GivResultatSvar
  onValj: (rad: BrickaRad) => void
  /** Tävlingsformen (Dagens IMP); utelämnad = MP. */
  form?: TavlingsForm
  /** Senaste övningsomspelet (2026-11-21): ritas som en FIKTIV rad "Du
   *  (övning)" på den plats talet hade gett. Fältets riktiga tal rörs inte. */
  ovning?: OvningsResultat
}) {
  const p = useT().tournament.parts
  if (data.resultat.length === 0) {
    return <p className="text-center text-sm text-emerald-100/70">{p.noResults}</p>
  }
  const ensam = data.resultat.length < 2
  const imp = (data.form ?? form) === 'imp'
  // Övningsraden: talet övningen HADE gett mot fältet (din riktiga rad
  // ersatt), inskjuten före första raden med lägre tal.
  const fiktiv = ovning
    ? fiktivJamforelse(
        data.resultat.map((r) => ({ jag: r.jag, nsScore: r.nsScore, tal: givTal(r) })),
        ovning.nsScore,
        data.form ?? form,
      )
    : null
  const fiktivFore = fiktiv ? data.resultat.findIndex((r) => (givTal(r) ?? 0) < fiktiv.ovning) : -1
  const ovningsrad = ovning && fiktiv && (
    <tr key="ovning" className="border-t border-dashed border-gold-300/40 bg-gold-400/5">
      <td className="py-1.5 pr-2 italic text-gold-200/90">{p.youPractice}</td>
      <td className="px-2 py-1.5">
        <Kontraktscell k={ovning.kontrakt} />
      </td>
      <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">{resultatText(ovning.kontrakt)}</td>
      <td className="py-1.5 pl-2 text-right font-semibold italic tabular-nums text-gold-200/90">
        {talText(fiktiv.ovning, imp ? 'imp' : 'mp', imp ? 1 : 0)}{imp ? '' : ' %'}
      </td>
    </tr>
  )
  return (
    <div className="w-full space-y-2 rounded-xl bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-emerald-100/55">
              <th className="py-1 pr-2 text-left font-medium">{p.colPlayer}</th>
              <th className="px-2 py-1 text-left font-medium">{p.colContract}</th>
              <th className="px-2 py-1 text-center font-medium">{p.colResult}</th>
              <th className="py-1 pl-2 text-right font-medium">{imp ? 'IMP' : 'MP%'}</th>
            </tr>
          </thead>
          <tbody>
            {data.resultat.map((r, i) => {
              const valj = () => onValj(r)
              return (
              <Fragment key={i}>
              {i === fiktivFore && ovningsrad}
              <tr
                className={`cursor-pointer border-t border-emerald-100/5 hover:bg-emerald-900/30 ${r.jag ? 'bg-gold-400/10' : ''}`}
                role="button"
                tabIndex={0}
                title={r.jag ? p.seeYou : p.seeOther({ namn: r.namn })}
                onClick={valj}
                onKeyDown={(e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    valj()
                  }
                }}
              >
                <td className={`py-1.5 pr-2 ${r.jag ? 'font-semibold text-gold-200' : 'text-emerald-50'}`}>
                  {r.namn}
                  {r.jag && ` ${p.you}`}
                  <span className="ml-1 text-gold-300/70">›</span>
                </td>
                <td className="px-2 py-1.5">
                  <Kontraktscell k={r.kontrakt} />
                </td>
                <td className="px-2 py-1.5 text-center tabular-nums text-emerald-50">
                  {resultatText(r.kontrakt)}
                </td>
                <td className="py-1.5 pl-2 text-right font-semibold tabular-nums text-gold-200">
                  {talText(givTal(r) ?? 0, imp ? 'imp' : 'mp', imp ? 1 : 0)}{imp ? '' : ' %'}
                </td>
              </tr>
              </Fragment>
              )
            })}
            {fiktivFore === -1 && ovningsrad}
          </tbody>
        </table>
      </div>
      {ensam && (
        <p className="text-center text-[11px] text-emerald-100/60">
          {p.waitingForMore}
        </p>
      )}
      {ovningsrad && (
        <p className="text-center text-[11px] text-emerald-100/60">
          {p.practiceRowNote}
        </p>
      )}
      <p className="text-center text-[11px] text-emerald-100/60">
        {p.tapPlayer}
      </p>
    </div>
  )
}

/** Dagens topplista (provisorisk). Tyst medan den hämtas eller om servern inte
 *  har någon tävling/svarar — översikten fungerar ändå. */
/** Kort lista (tävlingsöversikten på telefon, ägarens kvar-punkt 2026-08-11):
 *  längre listor än så här visas som topp 3 + din egen rad, med en knapp för
 *  hela listan. Korta listor visas alltid i sin helhet. */
export const KORT_LISTA_FRAN = 7

/** Vilka placeringar (0-baserade index) den korta listan visar: topp 3 + du. */
export function kortListaIndex(topplista: { jag?: boolean }[]): number[] {
  const jag = topplista.findIndex((r) => r.jag)
  const ut = [0, 1, 2].filter((i) => i < topplista.length)
  if (jag > 2) ut.push(jag)
  return ut
}

export function TopplistaVy({ resultat, kort = false }: { resultat: TopplistaResultat | null; kort?: boolean }) {
  const p = useT().tournament.parts
  const [visaAlla, setVisaAlla] = useState(false)
  if (!resultat) {
    return <p className="text-center text-xs text-emerald-100/60">{p.fetchingStandings}</p>
  }
  if (resultat.status !== 'ok') return null
  const { topplista, poängsattaGivar, storlek, provisoriskProcent, provisoriskt, slutlig, form } = resultat.data
  const forkortad = kort && !visaAlla && topplista.length >= KORT_LISTA_FRAN
  const synliga = forkortad ? kortListaIndex(topplista) : topplista.map((_, i) => i)
  return (
    <div className="w-full space-y-2 rounded-xl bg-emerald-950/40 p-4 ring-1 ring-emerald-100/10">
      <h2 className="text-center font-brand text-lg text-gold-200">{p.standings}</h2>
      {topplista.length === 0 ? (
        <p className="text-center text-sm text-emerald-100/70">{p.noStandingsYet}</p>
      ) : (
        <>
          <ol className="space-y-1">
            {synliga.map((i, n) => {
              const rad = topplista[i]
              const medalj = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null
              // Hopp i placeringarna (din rad längre ner) markeras med luft.
              const hopp = n > 0 && i !== synliga[n - 1] + 1
              return (
                <li
                  key={`${rad.namn}-${i}`}
                  className={`${hopp ? 'mt-3 ' : ''}flex items-center justify-between rounded-lg px-3 py-1.5 text-sm ${
                    rad.jag
                      ? 'bg-gold-400/15 ring-1 ring-gold-400/40'
                      : 'bg-emerald-950/40'
                  }`}
                >
                  <span className={`flex items-center gap-2 ${rad.jag ? 'font-semibold text-gold-100' : 'text-emerald-50'}`}>
                    <span className="w-5 text-right tabular-nums text-emerald-100/60">
                      {medalj ?? `${i + 1}.`}
                    </span>
                    {rad.namn}
                    {rad.jag && <span className="text-xs text-gold-300/80">{p.you}</span>}
                    {/* Spelade givar (Påbyggnad 3): "7/12" — äldre svar saknar fältet. */}
                    <span className="text-xs tabular-nums text-emerald-100/60" title={p.dealsPlayedTitle}>
                      {rad.spelade ?? rad.antalGivar}/{storlek}
                    </span>
                  </span>
                  <span className="font-semibold text-gold-200">{talText(rad.snitt, form, 1)} {enhetText(form)}</span>
                </li>
              )
            })}
          </ol>
          {kort && topplista.length >= KORT_LISTA_FRAN && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisaAlla((v) => !v)}
                aria-expanded={visaAlla}
                className="py-1 text-xs font-semibold text-gold-200 underline underline-offset-2 hover:text-gold-100"
              >
                {visaAlla ? p.showShortList : p.showWholeList({ n: topplista.length })}
              </button>
            </div>
          )}
          <p className="text-center text-[11px] text-emerald-100/60">
            {p.standingsFooter({
              varde: provisorisktText(form, provisoriskProcent, provisoriskt),
              n: poängsattaGivar,
              slutlig: !!slutlig,
            })}
          </p>
        </>
      )}
      {/* Öppen redovisning (trebottarna, ägar-ja 2026-09-01): datorspelarna har
          människonamn och pekas aldrig ut — men att de finns sägs rakt ut. */}
      <p className="text-center text-[11px] text-emerald-100/60">
        {p.botsToo}
      </p>
    </div>
  )
}

/** Full-skärms grön yta (spelvyn är immersiv — ingen header). */
export function Skarm({ children }: { children: React.ReactNode }) {
  return (
    <Felt className="flex min-h-[100dvh] w-full flex-col items-center justify-center rounded-none border-transparent px-5 py-10 shadow-none">
      {children}
    </Felt>
  )
}

export function HemLank() {
  const t = useT()
  return (
    <Link
      to="/"
      className="text-xs font-semibold text-emerald-100/70 underline underline-offset-2 transition-opacity hover:text-emerald-50"
    >
      {t.tournament.parts.homeLink}
    </Link>
  )
}

