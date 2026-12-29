// Budfasen (Synrey-stil): kompass + auktionsrutnät överst, budlådan i mitten,
// din hand som solfjäder längst ner. Motståndarnas kort visas inte alls.
// Bara presentation — spellogiken bor i useGame.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Bid, Seat } from '../../types/bridge'
import { decideCall, legalCalls, seatToAct, contractFromCalls } from '../../lib/engine/auction-live'
import { hcp } from '../../lib/engine/hand'
import { AuctionGrid } from '../../components/AuctionGrid'
import { BidChip } from '../../components/BidChip'
import { BiddingBox } from '../../components/BiddingBox'
import { Button } from '../../components/Button'
import { ClickAway, Dialog } from '../../components/Dialog'
import { CompassPanel } from '../../components/CompassPanel'
import { Felt } from '../../components/Felt'
import { FelrapportDialog } from '../../components/FelrapportDialog'
import { HandFan } from '../../components/HandFan'
import { MenuToggleRow, STRAIN_CODE } from './common'
import { TankerBricka } from './SpelbordRam'
import type { ResolvedCall } from '../../lib/bidding'
import type { Game } from './useGame'
import { rapportLage, utanHjalpmedel, type TavlingSpel } from './tavling-mode'
import { OvningsJamforelseRuta } from '../tavling/OvningsJamforelse'
import { VaxUr } from '../../components/VaxUr'
import { useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'

export function BiddingPhase({
  game,
  complete,
  tanker = null,
  recommendation: recommendationProp,
  onBid,
  onConfirm,
  onNewGame,
  onPlayAgain,
  targetLabel,
  onOpenPicker,
  bidHelp,
  onToggleBidHelp,
  dailyBadge,
  tavling,
}: {
  game: Game
  complete: boolean
  /** Stolen som just nu tänker i resonemangslagret (webworkern), eller null;
   *  'S' = budhjälpen tänker åt dig. */
  tanker?: Seat | null
  /** Budhjälpens bud ur useGame (tabellen eller resonemangslagret). Utelämnad →
   *  tabellens bud räknas här (äldre anropare). */
  recommendation?: ResolvedCall | null
  onBid: (bid: Bid) => void
  onConfirm: () => void
  onNewGame: () => void
  /** "Spela om given": samma giv från början — även när given passades ut, så
   *  man kan testa att öppna budgivningen själv den här gången. Frivillig. */
  onPlayAgain?: () => void
  targetLabel: string
  onOpenPicker: () => void
  /** Budstöd på/av (ägarbeslut 2026-07-28): av döljer motorns hjälp helt. */
  bidHelp: boolean
  onToggleBidHelp: () => void
  /** Dagens giv: guldbricka ("Dagens giv #N") i stället för Mål-knappen —
   *  målväljaren är avstängd, alla spelar samma giv. */
  dailyBadge?: string
  /** Tävlingsläget (Beslut B etapp 2): en utpassad giv går vidare i serien i
   *  stället för att ge en ny slumpgiv, och menyn lämnar till översikten. */
  tavling?: TavlingSpel
}) {
  const t = useT()
  const b = t.table.bidding
  const seats = t.bridge.seats
  const [showMenu, setShowMenu] = useState(false)
  const [reporting, setReporting] = useState(false)
  const toAct = complete ? null : seatToAct(game.deal.dealer, game.history.length)
  const yourTurn = toAct === 'S'
  const finalContract = complete ? contractFromCalls(game.history) : null
  const passedOut = complete && !finalContract

  // Tävlingsgiv som passas ut är ett giltigt (magert) resultat — bokför det i
  // samma stund den passas ut, oavsett om spelaren sedan klickar "Nästa giv"
  // eller går till översikten. Ref-vakten ger exakt en bokföring.
  const tavlingBokford = useRef(false)
  useEffect(() => {
    if (!tavling || !passedOut || tavlingBokford.current) return
    tavlingBokford.current = true
    tavling.onResultat(
      { board: tavling.board, myTricks: 0, win: false, headline: 'Given passades ut', scoreLabel: null, kontrakt: null },
      { board: tavling.board, history: game.history, plays: [], declarerTricks: 0 },
    )
  }, [tavling, passedOut, game.history])
  // Guld-tävlingen spelas utan budhjälp (tavling-mode.ts): ingen rekommendation
  // och inget reglage — men budens betydelse visas när man trycker på dem.
  const utanHjalp = utanHjalpmedel(tavling)
  const hjalp = bidHelp && !utanHjalp

  // Motorns rekommenderade bud för din hand i det här läget (markeras i budlådan
  // och ger den äkta förklaringen för det budet). useMemo (R2-fynd #3) så den bara
  // räknas om när given eller budhistoriken ändras – inte vid orelaterade
  // omritningar (t.ex. när menyn eller felrapport-dialogen öppnas).
  // Budstöd av → beräknas inte alls (display-only; onBid gör sin egen decideCall).
  const tabellensBud = useMemo(
    () => (yourTurn && hjalp && recommendationProp === undefined ? decideCall(game.deal, game.history, 'S') : null),
    [yourTurn, hjalp, recommendationProp, game.deal, game.history],
  )
  const recommendation = recommendationProp === undefined ? tabellensBud : yourTurn && hjalp ? recommendationProp : null

  // Tangentbord (fynd #21): Enter bekräftar kontraktdialogen — budlådans egna
  // tangenter bor i BiddingBox (dess lyssnare är avstängd när auktionen är klar).
  useEffect(() => {
    if (!finalContract) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        onConfirm()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finalContract, onConfirm])

  return (
    <Felt className="flex min-h-[100dvh] w-full flex-col rounded-none border-transparent shadow-none">
      {/* Överst: kompass (giv + bricka + zon), auktionen och menyknappen. Säker
          topp-marginal för urtaget (headern är dold i den immersiva spelvyn). */}
      {/* pb-1 (inte 2.5): kompenserar den ökade luften i budlådan (gap-1.5)
          så helheten fortfarande ryms på en 812 px-mobil. Innerkolumnen är
          max-w-md = budlådans bredd (ägarbeslut 2026-08-02, symmetri):
          kompassens vänsterkant och auktionens högerkant går i linje med
          budlådan. ⋮-menyn ligger i radflödet på mobil (godkända mobilvyn) men
          hängs UTANFÖR kolumnen till höger från sm: — kringflytande chrome som
          i spelfasen, så den inte stjäl bredd från auktionen. */}
      <div className="px-2.5 pb-1 pt-[calc(0.625rem+env(safe-area-inset-top))]">
        <div className="relative mx-auto flex w-full max-w-md items-stretch gap-2">
          <CompassPanel
            dealer={game.deal.dealer}
            board={game.deal.board}
            vulnerability={game.deal.vulnerability}
            footer={
              dailyBadge ? (
                /* Dagens giv: guldbrickan ersätter Mål-knappen — given är
                   låst till datumfröet, alla spelar samma. */
                <div className="w-full rounded-md bg-gold-400/15 px-1.5 py-1 text-left text-[10px] font-semibold leading-tight text-gold-200 ring-1 ring-inset ring-gold-400/30">
                  {dailyBadge}
                </div>
              ) : (
                /* Träningsmålet (Kontraktväljaren) bor i panelen (ägarbeslut
                   2026-08-02) — klick byter scenario. */
                <button
                  type="button"
                  onClick={onOpenPicker}
                  className="w-full rounded-md bg-emerald-900/60 px-1.5 py-1 text-left text-[10px] font-semibold leading-tight text-emerald-50 ring-1 ring-emerald-100/15 hover:bg-emerald-900/85"
                >
                  <span className="opacity-70">{b.goal}</span> {targetLabel}{' '}
                  <span className="opacity-60">▾</span>
                </button>
              )
            }
          />
          <AuctionGrid
            calls={game.history}
            dealer={game.deal.dealer}
            vulnerability={game.deal.vulnerability}
            activeSeat={toAct}
            explanations={hjalp || utanHjalp ? 'full' : 'minimal'}
            hiddenHands
          />
          <div className="shrink-0 sm:absolute sm:-right-11 sm:top-0">
            <TableMenu
              open={showMenu}
              onToggle={() => setShowMenu((v) => !v)}
              onNewGame={onNewGame}
              newGameLabel={tavling ? t.table.buttons.toOverviewPlain : undefined}
              onExit={tavling ? tavling.onOversikt : undefined}
              bidHelp={hjalp}
              onToggleBidHelp={onToggleBidHelp}
              utanBudstod={utanHjalp}
              onReport={() => setReporting(true)}
            >
              <Rik
                text={b.help}
                delar={{
                  syd: <strong>{seats.S}</strong>,
                  ok: <strong>OK</strong>,
                  ett: <strong>1</strong>,
                  s: <strong>S</strong>,
                  p: <strong>P</strong>,
                  x: <strong>X</strong>,
                  enter: <strong>Enter</strong>,
                }}
              />
            </TableMenu>
          </div>
        </div>
      </div>

      {/* Budlådan – alltid synlig; otillåtna/inte-din-tur tonas ner. */}
      <div className="relative px-2.5 pb-1.5">
        <BiddingBox
          legal={yourTurn ? legalCalls(game.history, 'S') : []}
          onBid={onBid}
          recommendation={recommendation}
          history={game.history}
          showHelp={hjalp || utanHjalp}
        />
        {/* "[Stol] tänker …" (resonemangslagret): en FLYTANDE bricka på budlådans
            underkant (ägarbeslut 2026-09-24) — delad med vänner-bordet. */}
        <TankerBricka text={tanker === 'S' ? b.helperThinking : tanker ? b.seatThinking({ seat: seats[tanker] }) : null} />
      </div>

      {/* Din hand som solfjäder + HCP-bricka (Synrey). mt-auto trycker handen till
          botten när duken fyller hela skärmen; säker botten-marginal (hemindikator). */}
      {/* pt-1.5 + pb 0.25rem (Etapp C, uppmätt i granskningen): med pt-2 +
          pb 0.5rem slutade kortraden på 819 px mot skärmens 812 (iPhone-målet)
          → 6 px skvalpig scroll i budfasen. Verifiera med granskningens mått:
          document.documentElement.scrollHeight ≤ 812 på 375×812. */}
      <div className="mt-auto border-t border-emerald-100/10 bg-emerald-950/25 px-2 pt-1.5 pb-[calc(0.25rem+env(safe-area-inset-bottom))]">
        {/* HCP-brickan är LÅST till budlådans kolumn (max-w-md, ägarbeslut
            2026-08-02) — den följer budlådans högerkant på stor skärm i stället
            för att driva ut till skärmhörnet, och svävar på avdelarlinjen strax
            ovanför kortraden (349 px) så den aldrig täcker ett kort. */}
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -top-4 right-0 z-10 rounded-md bg-emerald-950/80 px-2 py-0.5 text-xs font-semibold text-white ring-1 ring-gold-400/25">
            HCP {hcp(game.deal.hands.S)}
          </div>
        </div>
        <HandFan hand={game.deal.hands.S} flat />
      </div>

      {/* Kontrakt bjudet: bekräftelsedialog (Synreys "Declared by South"). */}
      {finalContract && (
        <Dialog className="min-w-60 p-4 text-center">
            <div className="flex items-center justify-center gap-2 pb-3">
              <BidChip bid={`${finalContract.level}${STRAIN_CODE[finalContract.strain]}`} />
              {finalContract.doubled && (
                <span className="text-sm font-bold text-danger">{finalContract.doubled}</span>
              )}
              <span className="text-sm font-medium text-ink-soft">
                {b.playedBy({ seat: seats[finalContract.declarer] })}
              </span>
            </div>
            <button
              type="button"
              onClick={onConfirm}
              className="w-full border-t border-line pt-2.5 text-sm font-semibold text-sky-600 hover:text-sky-500 dark:text-sky-400 dark:hover:text-sky-300"
            >
              {b.confirm}
            </button>
        </Dialog>
      )}

      {/* Passades given ut: dialog med ny giv. */}
      {passedOut && !reporting && (
        <Dialog className="p-4 text-center">
            <p className="mb-3 text-sm text-ink-soft">{b.passedOut}</p>
            {/* Övning av en tävlingsgiv: även en utpassad giv (0 poäng) ställs
                fiktivt mot fältet (2026-11-21). */}
            {tavling?.ovning && (
              <OvningsJamforelseRuta board={tavling.board} dag={tavling.dag} form={tavling.form} nsScore={0} />
            )}
            {/* Spela om given: samma giv en gång till (du kan öppna själv den här
                gången) — vid rundpass fanns förr bara "Ny giv" (ägarönskemål
                2026-08-03). Tävling: en utpassad giv är ett giltigt (om än magert)
                resultat — gå vidare i serien i stället för att slumpa en ny giv. */}
            <div className="flex flex-wrap justify-center gap-2">
              {tavling ? (
                <>
                  {onPlayAgain && (
                    <Button variant="secondary" onClick={onPlayAgain}>
                      {t.table.result.playAgain}
                    </Button>
                  )}
                  <Button onClick={tavling.onNasta}>
                    {tavling.sista ? t.table.buttons.seeStandings : t.table.buttons.toOverview}
                  </Button>
                </>
              ) : (
                <>
                  {onPlayAgain && (
                    <Button variant="secondary" onClick={onPlayAgain}>
                      {t.table.buttons.replayDeal}
                    </Button>
                  )}
                  <Button onClick={onNewGame}>{t.table.buttons.newDeal}</Button>
                </>
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={() => setReporting(true)}
                className="mt-3 text-xs font-medium text-ink-muted underline hover:text-ink"
              >
                {t.table.buttons.reportQuestion}
              </button>
            </div>
        </Dialog>
      )}

      {/* Felrapporten: hela given + auktionen skickas som förifylld GitHub-issue. */}
      {reporting && (
        <FelrapportDialog
          deal={game.deal}
          calls={game.history}
          contract={null}
          tricks={[]}
          onClose={() => setReporting(false)}
          lage={rapportLage(tavling)}
        />
      )}
    </Felt>
  )
}

/** Menyknappen (⋮) uppe till höger: expanderar i en overlay med ny giv + budstöd + hjälp. */
function TableMenu({
  open,
  onToggle,
  onNewGame,
  newGameLabel,
  onExit,
  bidHelp,
  onToggleBidHelp,
  utanBudstod = false,
  onReport,
  children,
}: {
  /** Guld-tävlingen: budstödet finns inte, så reglaget visas inte alls. */
  utanBudstod?: boolean
  open: boolean
  onToggle: () => void
  onNewGame: () => void
  /** Etikett på översta knappen — "Ny giv →" i vanligt spel, "Till översikten"
   *  i tävling (ingen ny giv finns där). */
  newGameLabel?: string
  /** Vart "Avsluta spel" går — startsidan som standard, översikten i tävling. */
  onExit?: () => void
  bidHelp: boolean
  onToggleBidHelp: () => void
  /** Felrapporten mitt i budgivningen (ägarbeslut 2026-08-17: rapporten ska
   *  nås i ALLA lägen — förr fanns den bara vid rundpass). */
  onReport: () => void
  children: ReactNode
}) {
  const t = useT()
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-950/60 text-lg font-bold text-emerald-50 ring-1 ring-emerald-100/10 hover:bg-emerald-950/80"
        aria-label={t.table.common.menu}
      >
        ⋮
      </button>
      {open && (
        <>
          <ClickAway onClose={onToggle} />
          <VaxUr className="absolute right-0 top-11 z-40 w-64 rounded-xl bg-panel p-3 shadow-xl ring-1 ring-line">
            <Button className="w-full" onClick={onNewGame}>
              {newGameLabel ?? t.table.buttons.newDeal}
            </Button>
            {/* Budstöd av/på (ägarbeslut 2026-07-28): samma radmönster som Auto Claim. */}
            {!utanBudstod && (
              <MenuToggleRow
                label={t.settings.bidAid}
                hint={t.table.bidding.bidAidHint}
                on={bidHelp}
                onToggle={onToggleBidHelp}
              />
            )}
            <button
              type="button"
              onClick={() => {
                onToggle()
                onReport()
              }}
              className="mt-2 w-full rounded-lg bg-panel-2 px-2.5 py-1.5 text-left text-xs font-medium text-ink-soft hover:bg-control-hover"
            >
              {t.table.buttons.reportDeal}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">{children}</p>
            {/* Enda vägen ut ur den immersiva vyn (headern är dold) → startsidan,
                eller översikten i tävlingsläget. */}
            <button
              type="button"
              onClick={() => {
                if (onExit) onExit()
                else window.location.hash = '#/'
              }}
              className="mt-3 w-full border-t border-line pt-2.5 text-sm font-semibold text-danger transition-opacity hover:opacity-80"
            >
              {onExit ? t.table.buttons.toOverviewBack : t.table.buttons.exitGame}
            </button>
          </VaxUr>
        </>
      )}
    </div>
  )
}
