// Budträningen — ett tema (nästa nivå etapp 3, 2026-11-11).
//
// En giv i taget: motorn har delat och bjudit fram till Syds tur i temats
// situation (engine/traning.ts). Du bjuder i den RIKTIGA budlådan — samma som
// vid spelbordet — och får sedan veta vad rebidz bjuder och varför. Givarna tar
// aldrig slut, och facit är per konstruktion motorns eget bud.
//
// "Fel" är ett för hårt ord i bridge: ett annat bud än motorns kan vara fullt
// rimligt. Därför säger sidan "rebidz bjuder …" och låter den som inte håller
// med rapportera given med ett tryck — det är så systemet blir bättre.
//
// Tre saker utöver grundflödet:
//  - "Fortsätt budgivningen": samma giv, nästa beslut (om motorns bud läggs).
//  - "Visa hela given": alla fyra händerna efter svaret.
//  - Temat "missar": givarna kommer ur dina sparade tävlingslägen i stället
//    för ur slumpen, och ett läge du klarar försvinner ur kön.

import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AuctionGrid } from '../components/AuctionGrid'
import { BidChip } from '../components/BidChip'
import { BiddingBox } from '../components/BiddingBox'
import { Button } from '../components/Button'
import { FelrapportDialog } from '../components/FelrapportDialog'
import { Felt } from '../components/Felt'
import { HandFan } from '../components/HandFan'
import { Panel } from '../components/Panel'
import { SuitText } from '../components/SuitText'
import { loadTraningslogg, loadTraningsmissar, saveTraningsmissar, sparaTraningssvar } from '../lib/backend'
import { BIDDING_REPORT_CATEGORIES } from '../lib/felrapport'
import { interpretCall } from '../lib/engine/auction-interpret'
import { legalCalls } from '../lib/engine/auction-live'
import { hcp } from '../lib/engine/hand'
import {
  fortsattGiv,
  missSomGiv,
  MISSTEMA,
  traningsgiv,
  traningstema,
  type Traningsgiv,
  type Traningsmiss,
  type Traningstema,
} from '../lib/engine/traning'
import { handText } from '../lib/handText'
import type { Bid, Seat } from '../types/bridge'
import { useT } from '../i18n/hooks'
import { Rik } from '../i18n/Rik'

export function BudtraningTema() {
  const { themeId = '' } = useParams()
  const t = useT()
  const tema = themeId === MISSTEMA.id ? MISSTEMA : traningstema(themeId)
  if (!tema) {
    return (
      <Panel>
        <p className="text-ink-soft">{t.training.shared.themeNotFound}</p>
        <Link to="/budtraning" className="text-accent underline">
          {t.training.bidding.backToList}
        </Link>
      </Panel>
    )
  }
  // key → ett temabyte startar passet om från noll.
  return <Pass key={tema.id} tema={tema} />
}

/** En giv att träna på + (i missar-läget) vilken sparad miss den kommer ur. */
interface Uppgift {
  giv: Traningsgiv
  miss?: Traningsmiss
  /** Beslut nummer två eller senare i samma giv ("Fortsätt budgivningen"). */
  fortsattning?: boolean
}

/** Nästa uppgift ur kön av sparade missar. Lägen som inte längre är missar
 *  (motorn bjuder numera som du gjorde) rensas bort på vägen. */
function nastaMiss(hoppaOver?: string): Uppgift | null {
  const ko = loadTraningsmissar()
  const kvar: Traningsmiss[] = []
  let vald: Uppgift | null = null
  for (const m of ko) {
    const giv = missSomGiv(m)
    if (!giv) continue // inte längre en miss → faller ur kön
    kvar.push(m)
    if (!vald && m.nyckel !== hoppaOver) vald = { giv, miss: m }
  }
  if (kvar.length !== ko.length) saveTraningsmissar(kvar)
  // Bara den nyss visade kvar → visa den igen hellre än ingenting.
  if (!vald && kvar.length > 0) vald = { giv: missSomGiv(kvar[0])!, miss: kvar[0] }
  return vald
}

function Pass({ tema }: { tema: Traningstema }) {
  const t = useT()
  const s = t.training.shared
  const b = t.training.bidding
  const arMissar = tema.id === MISSTEMA.id
  const hamta = useCallback(
    (hoppaOver?: string): Uppgift | null => {
      if (arMissar) return nastaMiss(hoppaOver)
      const giv = traningsgiv(tema.id)
      return giv ? { giv } : null
    },
    [arMissar, tema.id],
  )

  const [uppgift, setUppgift] = useState<Uppgift | null>(() => hamta())
  const [valt, setValt] = useState<Bid | null>(null)
  // Det här passet (sedan sidan öppnades) + formen över tid (sparad logg).
  const [pass, setPass] = useState({ ratt: 0, antal: 0 })
  const [logg, setLogg] = useState<boolean[]>(() => loadTraningslogg(tema.id))
  const [visaIntro, setVisaIntro] = useState(() => loadTraningslogg(tema.id).length === 0)
  const [visaAlla, setVisaAlla] = useState(false)
  const [rapporterar, setRapporterar] = useState(false)

  const giv = uppgift?.giv ?? null
  const svarat = valt !== null
  const lagliga = useMemo(() => (giv && !svarat ? legalCalls(giv.history, 'S') : []), [giv, svarat])
  // Finns ett beslut till i samma giv? (Inte i missar-läget: där är läget
  // det som hände vid bordet, inte en linje att följa vidare.)
  const fortsattning = useMemo(() => (giv && svarat && !arMissar ? fortsattGiv(giv) : null), [giv, svarat, arMissar])

  function byt(ny: Uppgift | null) {
    setUppgift(ny)
    setValt(null)
    setVisaAlla(false)
  }

  function bjud(bid: Bid) {
    if (!uppgift || svarat) return
    const ratt = bid === uppgift.giv.facit.bid
    setValt(bid)
    setPass((p) => ({ ratt: p.ratt + (ratt ? 1 : 0), antal: p.antal + 1 }))
    setLogg(sparaTraningssvar(tema.id, ratt))
    // En miss du nu klarar är avklarad → ur kön.
    if (ratt && uppgift.miss) {
      const nyckel = uppgift.miss.nyckel
      saveTraningsmissar(loadTraningsmissar().filter((m) => m.nyckel !== nyckel))
    }
  }

  const huvud = (
    <div className="flex items-start justify-between gap-3 px-1">
      <div className="min-w-0">
        <h1 className="text-base font-semibold leading-tight sm:text-lg">
          <SuitText>{tema.titel}</SuitText>
        </h1>
        <p className="text-xs text-ink-muted">
          {pass.antal > 0
            ? b.sessionScore({ ratt: pass.ratt, antal: pass.antal })
            : arMissar
              ? b.fromYourDeals
              : s.newDealEachTime}
          {logg.length > 0 &&
            ` · ${s.recentForm({ n: logg.length, pct: Math.round((logg.filter(Boolean).length / logg.length) * 100) })}`}
        </p>
      </div>
      <Link to="/budtraning" className="shrink-0 text-sm text-accent underline">
        {s.allThemes}
      </Link>
    </div>
  )

  if (!uppgift || !giv) {
    return (
      <div className="space-y-4">
        {huvud}
        <Panel className="space-y-3 text-center">
          {arMissar ? (
            <>
              <p className="text-ink-soft">
                {pass.antal > 0 ? b.queueEmpty : b.noSavedYet}
              </p>
              <p className="text-sm text-ink-muted">{b.missesExplain}</p>
              <Link to="/budtraning">
                <Button variant="secondary">{b.toThemeList}</Button>
              </Link>
            </>
          ) : (
            <>
              <p className="text-ink-soft">{s.noDealFound}</p>
              <Button onClick={() => byt(hamta())}>{s.tryAgain}</Button>
            </>
          )}
        </Panel>
      </div>
    )
  }

  const ratt = svarat && valt === giv.facit.bid
  const visadeBud = svarat ? [...giv.history, { seat: 'S' as const, bid: valt }] : giv.history
  // Vad DITT bud hade betytt (tolkas ur auktionen, samma lager som vid bordet).
  const dinTolkning = svarat && !ratt ? interpretCall(visadeBud, giv.history.length).text : null
  const facitText = giv.facit.explanation ?? interpretCall([...giv.history, giv.facit], giv.history.length).text

  return (
    <div className="space-y-2.5 sm:space-y-4">
      {huvud}

      {/* Temats korta introduktion: öppen första gången, sedan hopfälld. */}
      <div className="rounded-xl border border-line bg-panel px-3 py-1.5 text-sm">
        <button
          type="button"
          onClick={() => setVisaIntro((v) => !v)}
          aria-expanded={visaIntro}
          className="focus-ring flex w-full items-center justify-between gap-2 text-left font-semibold text-ink"
        >
          {b.aboutSituation}
          <span aria-hidden className="text-ink-faint">{visaIntro ? '–' : '+'}</span>
        </button>
        {visaIntro && (
          <div className="mt-1.5 space-y-1.5 text-ink-soft">
            <p className="leading-relaxed">
              <SuitText>{tema.intro}</SuitText>
            </p>
            {!arMissar && (
              <p className="text-xs text-ink-muted">
                <Rik
                  text={s.rulesIn}
                  delar={{
                    lank: (
                      <Link to="/budsystem" className="text-accent underline">
                        {t.nav.biddingSystem}
                      </Link>
                    ),
                    paragraf: <SuitText>{tema.paragraf}</SuitText>,
                  }}
                />
              </p>
            )}
          </div>
        )}
      </div>

      <Felt>
        <div className="p-2.5">
          {uppgift.miss && (
            <p className="mb-1.5 text-center text-xs text-emerald-50/80">{b.fromSource({ kalla: uppgift.miss.kalla })}</p>
          )}
          {uppgift.fortsattning && (
            <p className="mb-1.5 text-center text-xs text-emerald-50/80">{b.sameDealContinues}</p>
          )}
          <AuctionGrid
            calls={visadeBud}
            dealer={giv.deal.dealer}
            vulnerability={giv.deal.vulnerability}
            activeSeat={svarat ? null : 'S'}
            hiddenHands
          />
        </div>

        {/* Din hand ligger MELLAN auktionen och budlådan: på telefon ska korten
            synas utan att rulla medan man väljer bud. */}
        <div className="relative border-y border-emerald-100/10 bg-emerald-950/25 px-2 pb-2 pt-2.5">
          {/* Spelbordets platta rad: kompakt (288 px) på telefon så alla tretton
              kort syns, fullstor från 640 px. */}
          <div className="sm:hidden">
            <HandFan hand={giv.deal.hands.S} flat kompakt />
          </div>
          <div className="hidden sm:block">
            <HandFan hand={giv.deal.hands.S} flat />
          </div>
          <div className="absolute bottom-1.5 right-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">
            {s.hcp({ n: hcp(giv.deal.hands.S) })}
          </div>
        </div>

        <div className="px-3 pb-4 pt-3">
          {!svarat ? (
            <>
              <p className="mb-2 text-center text-sm font-medium text-emerald-50">
                {giv.history.some((c) => c.bid !== 'P') ? b.yourTurn : b.whatOpen}
              </p>
              <BiddingBox legal={lagliga} onBid={bjud} history={giv.history} />
            </>
          ) : (
            <div
              role="status"
              className="mx-auto max-w-md rounded-xl bg-panel p-3 text-left shadow-xl ring-1 ring-line"
            >
              <p className={`mb-1.5 font-semibold ${ratt ? 'text-accent' : 'text-ink'}`}>
                {ratt ? s.sameAsRebidz : b.rebidzBids}{' '}
                <BidChip bid={giv.facit.bid} />
              </p>
              <p className="text-sm leading-relaxed text-ink-soft">
                <SuitText>{facitText}</SuitText>
              </p>
              {dinTolkning && (
                <p className="mt-2 border-t border-line pt-2 text-sm leading-relaxed text-ink-muted">
                  <Rik
                    text={b.yourBid}
                    delar={{
                      bud: <BidChip bid={valt} className="scale-90" />,
                      tolkning: <SuitText>{dinTolkning}</SuitText>,
                    }}
                  />
                </p>
              )}
              {uppgift.miss && !ratt && valt !== uppgift.miss.mittBud && (
                <p className="mt-1 text-xs text-ink-muted">
                  <Rik
                    text={b.inCompetitionYouBid}
                    delar={{ bud: <BidChip bid={uppgift.miss.mittBud} className="scale-90" /> }}
                  />
                </p>
              )}

              {/* Hela given: alla fyra händerna, först efter svaret. */}
              <button
                type="button"
                onClick={() => setVisaAlla((v) => !v)}
                aria-expanded={visaAlla}
                className="mt-2 text-xs font-semibold text-accent underline underline-offset-2"
              >
                {visaAlla ? s.hideHands : s.showFullDeal}
              </button>
              {visaAlla && (
                <dl className="mt-1.5 space-y-0.5 text-sm">
                  {(['N', 'E', 'S', 'W'] as Seat[]).map((plats) => (
                    <div key={plats} className="flex gap-2">
                      <dt className="w-10 shrink-0 text-ink-muted">{t.bridge.seats[plats]}</dt>
                      <dd className="min-w-0 break-words text-ink">
                        <SuitText>{handText(giv.deal.hands[plats])}</SuitText>{' '}
                        <span className="text-xs text-ink-faint">{s.hcp({ n: hcp(giv.deal.hands[plats]) })}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setRapporterar(true)}
                  className="text-xs text-ink-muted underline underline-offset-2 hover:text-ink"
                >
                  {s.disagreeReport}
                </button>
                <div className="flex flex-wrap justify-end gap-2">
                  {fortsattning && (
                    <Button variant="secondary" onClick={() => byt({ giv: fortsattning, fortsattning: true })}>
                      {b.continueBidding}
                    </Button>
                  )}
                  <Button onClick={() => byt(hamta(uppgift.miss?.nyckel))}>
                    {arMissar ? b.nextSituation : s.nextDeal}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Felt>

      {rapporterar && (
        <FelrapportDialog
          deal={giv.deal}
          calls={[...giv.history, giv.facit]}
          contract={null}
          tricks={[]}
          onClose={() => setRapporterar(false)}
          // Lägesraden följer med i rapporten till ägaren (/felrapporter) och
          // skrivs därför alltid på svenska, som rapportLage i play/tavling-mode.ts.
          lage={`Budträning: ${tema.titel}${valt ? ` (jag bjöd ${valt})` : ''}`}
          title={b.reportTitle}
          intro={b.reportIntro}
          categories={BIDDING_REPORT_CATEGORIES}
        />
      )}
    </div>
  )
}
