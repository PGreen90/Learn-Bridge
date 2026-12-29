// Spela kort-sidan: komponerar fas-styrningen (budgivning → kortspel) av
// bitarna under `play/`. All spellogik bor i hookarna useGame/usePlayTable —
// den här filen och komponenterna den använder är bara presentation.

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Deal, Seat, Suit } from '../types/bridge'
import { parseHand, type ResolvedCall } from '../lib/bidding'
import { dummyOf, side, type Contract } from '../lib/engine/play'
import { declarerTricksWon, remainingTricks } from '../lib/engine/claim'
import { dailyNumber, dailyStreak, shareText } from '../lib/engine/daily'
import { contractFromCalls } from '../lib/engine/auction-live'
import { resultHeadline } from '../lib/engine/scoring'
import { nsScore } from '../lib/engine/matchpoints'
import type { FaltRad } from '../lib/engine/ovningsjamforelse'
import { playsFrom, validSavedGame, validSparadTavlingsgiv, type SavedGame, type SparadTavlingsgiv } from '../lib/engine/resume'
import { addResult, validHistorik } from '../lib/engine/spel-historik'
import { bokforDagensLogg } from '../lib/backend/dagens-logg'
import {
  loadDailyLog,
  loadSavedGame,
  loadSpelHistorik,
  loadTavlingPagaende,
  saveDailyLog,
  saveDailyPlayed,
  saveSavedGame,
  saveSpelHistorik,
  saveTavlingPagaende,
} from '../lib/backend'
import { PlayingCard } from '../components/PlayingCard'
import { SuitSymbol } from '../components/SuitSymbol'
import { SuitText } from '../components/SuitText'
import { Mittruta, PlayReplay } from '../components/PlayReplay'
import { AuctionGrid } from '../components/AuctionGrid'
import { BidChip } from '../components/BidChip'
import { Button } from '../components/Button'
import { ClickAway } from '../components/Dialog'
import { FelrapportDialog } from '../components/FelrapportDialog'
import { gameFromDeal, gameFromSeed, seatDealSouth, useGame, type Game } from './play/useGame'
import { usePlayTable } from './play/usePlayTable'
import { rapportLage, utanHjalpmedel, type TavlingSpel } from './play/tavling-mode'
import { formTitel, type GivResultat, type TavlingInskick } from '../lib/backend/tavling'
import { CardLabel, MenuTempoRow, MenuToggleRow, STRAIN_CODE } from './play/common'
import { SPEED_FACTOR } from './play/tempo'
import { Avslojas, SouthFan, SuitColumns, SideDummyPiles } from './play/hands'
import { useSvavandeMeny } from './play/useSvavandeMeny'
import { LastTrickPanel, TrickCenterLive } from './play/trick-views'
import { ScenarioPicker, SearchOverlay } from './play/pickers'
import { BiddingPhase } from './play/BiddingPhase'
import { OvningsJamforelseRuta } from './tavling/OvningsJamforelse'
import { ClaimDialog } from './play/ClaimDialog'
import { RondRapportView } from './play/RondRapport'
import { FlightLayer } from './play/FlightLayer'
import { hornKnappKlass, ListChip, overlayTopp, SpelbordRam } from './play/SpelbordRam'
import { armSound } from '../lib/sound'
import { VaxUr } from '../components/VaxUr'
import { useT } from '../i18n/hooks'
import { Rik } from '../i18n/Rik'

// ===========================================================================
// Fas-styrning: budgivning → spel. Tillståndet bor i useGame.
// ===========================================================================

/** Fröet ur adressen (#/spela-kort?giv=123): en delad/bokmärkt giv. */
function parseUrlSeed(): number | null {
  const m = window.location.hash.match(/[?&]giv=(\d+)/)
  if (!m) return null
  const n = Number(m[1])
  return Number.isInteger(n) && n >= 0 && n < 4294967296 ? n : null
}

/** Stolen ur adressen (#/spela-kort?giv=123&sitt=E): rotera given så den stolen
 *  sitter i Syd (dev-verktyg — bjud en utpekad hand ur revisorn i sin helhet). */
function parseUrlSeat(): Seat | null {
  const m = window.location.hash.match(/[?&]sitt=([NESW])/)
  return m ? (m[1] as Seat) : null
}

/** DEV-bara: en EXAKT giv ur adressen (felrapport-granskning), fria händer i
 *  stället för ett frö. Format `?n=KQT7.AQ8.AKJ3.J6&e=…&s=…&w=…&d=E&v=ns` (varje
 *  hand spader.hjärter.ruter.klöver, PBN-likt). Kombinera med `?sitt=N` för att
 *  bjuda den handen själv. Ignoreras helt i den byggda appen (import.meta.env.DEV). */
function parseUrlHands(): Deal | null {
  if (!import.meta.env.DEV) return null
  const grab = (k: string) => {
    const m = window.location.hash.match(new RegExp(`[?&]${k}=([^&]+)`))
    return m ? decodeURIComponent(m[1]) : null
  }
  const toHand = (v: string | null) => {
    if (!v) return null
    const [S = '', H = '', D = '', C = ''] = v.split('.')
    try {
      return parseHand(`S:${S || '-'} H:${H || '-'} D:${D || '-'} C:${C || '-'}`)
    } catch {
      return null
    }
  }
  const N = toHand(grab('n')), E = toHand(grab('e')), S = toHand(grab('s')), W = toHand(grab('w'))
  if (!N || !E || !S || !W) return null
  return {
    id: 'dev-felrapport', board: 1,
    dealer: (grab('d') as Seat) || 'N',
    vulnerability: (grab('v') as Deal['vulnerability']) || 'none',
    hands: { N, E, S, W },
  }
}

/** Dagen ur adressen (#/spela-kort/dagens?dag=3): en arkivgiv ur kalendern
 *  (kalenderarkivet 2026-08-03). Bara dagar som funnits (1 … i dag) godtas —
 *  allt annat faller tillbaka på dagens giv. */
function parseUrlDay(): number | null {
  const m = window.location.hash.match(/[?&]dag=(\d+)/)
  if (!m) return null
  const n = Number(m[1])
  return Number.isInteger(n) && n >= 1 && n <= dailyNumber() ? n : null
}

/** Startläget vid montering (Etapp B), i prioritetsordning: en sparad
 *  pågående giv (om den hör till DETTA läge — och till det aktiva givnumret
 *  resp. adressens frö), annars adressens frö, annars null (= ny slumpgiv).
 *  `nr` = det aktiva givnumret i dagens giv-läget (arkivdag eller i dag). */
interface Startlage {
  game: Game | null
  plays: SavedGame['plays']
  /** Ångra-golvet ur sparningen (ägarbeslut 2026-10-27) — 0 för en färsk giv. */
  undoFloor: number
}

function initialGame(daily: boolean, nr: number | null, sitt: Seat | null): Startlage {
  const urlSeed = daily ? null : parseUrlSeed()
  // Dev: en EXAKT giv ur adressen (fria händer, felrapport-granskning) startar
  // färskt och roteras så vald stol (?sitt=) sitter i Syd — då bjuds den handen
  // själv. Går före fröet och den sparade given.
  if (!daily) {
    const devDeal = parseUrlHands()
    if (devDeal) return { game: gameFromDeal(seatDealSouth(devDeal, sitt ?? 'S')), plays: [], undoFloor: 0 }
  }
  // Dev: en roterad giv (?sitt=) startar ALLTID färskt ur fröet — den sparade
  // pågående given är oroterad och hör inte hit.
  if (!daily && sitt && urlSeed !== null) return { game: gameFromSeed(urlSeed, 0, sitt), plays: [], undoFloor: 0 }
  const saved = loadSavedGame()
  if (
    validSavedGame(saved) &&
    saved.daily === daily &&
    (!daily || saved.number === nr) &&
    (urlSeed === null || saved.seed === urlSeed)
  ) {
    const contract = saved.phase === 'play' ? contractFromCalls(saved.history) : null
    if (saved.phase === 'bidding' || contract) {
      return {
        game: {
          deal: saved.deal,
          history: saved.history,
          phase: saved.phase,
          contract,
          seed: saved.seed,
          round: 0,
        },
        plays: saved.plays,
        undoFloor: saved.undoFloor ?? 0,
      }
    }
  }
  if (urlSeed !== null) return { game: gameFromSeed(urlSeed), plays: [], undoFloor: 0 }
  return { game: null, plays: [], undoFloor: 0 }
}

/** Startläget för en TÄVLINGSGIV (ägarbeslut 2026-10-27): finns en sparad
 *  pågående giv för samma tävlingsnummer + bricka återupptas den EXAKT —
 *  auktionen hittills, de spelade korten och ångra-golvet. Annars färskt ur
 *  serverns giv. Övningsläget (omspel ur giv-detaljvyn) rör aldrig sparningen. */
export function initialTavlingGame(t: TavlingSpel): Startlage {
  if (!t.ovning) {
    const saved = loadTavlingPagaende(t.form ?? 'mp')
    if (validSparadTavlingsgiv(saved) && saved.nummer === t.nummer && saved.board === t.board) {
      const contract = saved.phase === 'play' ? contractFromCalls(saved.history) : null
      if (saved.phase === 'bidding' || contract) {
        return {
          game: { deal: t.giv.deal, history: saved.history, phase: saved.phase, contract, seed: null, round: 0 },
          plays: saved.plays,
          undoFloor: saved.undoFloor,
        }
      }
    }
  }
  return { game: gameFromDeal(t.giv.deal), plays: [], undoFloor: 0 }
}

export function Play({ daily = false, tavling }: { daily?: boolean; tavling?: TavlingSpel }) {
  const t = useT()
  // Det aktiva givnumret i dagens giv-läget: en arkivdag ur adressen (?dag=N,
  // kalenderarkivet) eller dagens. Läses EN gång — rutten i App.tsx bär dagen
  // i React-nyckeln, så ett dagbyte monterar om hela sidan.
  const [dailyNr] = useState(() => (daily ? (parseUrlDay() ?? dailyNumber()) : null))
  // Dev-stolen (?sitt=): läses en gång, styr rotationen + adress-synken nedan.
  const [sitt] = useState(() => (daily ? null : parseUrlSeat()))
  // Läses EN gång vid montering — därefter äger useGame tillståndet. Tävlingsgiv
  // (Beslut B etapp 2): given kommer FÄRDIGDELAD från servern; en sparad
  // pågående tävlingsgiv (ägarbeslut 2026-10-27) återupptas exakt där man var.
  const [restored] = useState<Startlage>(() =>
    tavling ? initialTavlingGame(tavling) : initialGame(daily, dailyNr, sitt),
  )
  const {
    game,
    complete,
    target,
    picking,
    setPicking,
    search,
    tanker,
    bidHelp,
    toggleBidHelp,
    rekommendation,
    onBid,
    confirmContract,
    startNewGame,
    startSameGame,
    pickTarget,
    cancelSearch,
  } = useGame(daily, restored.game, dailyNr ?? undefined) // tänkande bottar även i tävlingen (standardläget, 2026-09-24)

  // Fröet i adressen håller jämna steg med given (Etapp B): då överlever en
  // omladdning även utan sparning, och adressen går att dela/bokmärka.
  // replaceState — inget hashchange-event, så routern störs inte.
  useEffect(() => {
    if (daily || game.seed === null) return
    const base = window.location.href.split('#')[0]
    const rot = sitt && sitt !== 'S' ? `&sitt=${sitt}` : ''
    window.history.replaceState(null, '', `${base}#/spela-kort?giv=${game.seed}${rot}`)
  }, [daily, game.seed, sitt])

  // Budfasen sparas löpande (spelfasen sparas i PlayTable som har spelläget).
  // Tävlingsgiv sparas ALDRIG i den fria giv-luckan (den skulle skriva över ett
  // pågående frispel) — de har en egen lucka per tävlingsform (ägarbeslut
  // 2026-10-27: en avbruten tävlingsgiv återupptas exakt, aldrig omspel).
  // Övningsläget sparas inte alls.
  useEffect(() => {
    if (game.phase !== 'bidding') return
    if (tavling) {
      if (tavling.ovning) return
      saveTavlingPagaende(
        {
          v: 1,
          nummer: tavling.nummer,
          form: tavling.form ?? 'mp',
          board: tavling.board,
          history: game.history,
          phase: 'bidding',
          plays: [],
          undoFloor: 0,
        } satisfies SparadTavlingsgiv,
        tavling.form ?? 'mp',
      )
      return
    }
    saveSavedGame({
      v: 1,
      daily,
      number: dailyNr,
      seed: game.seed,
      deal: game.deal,
      history: game.history,
      phase: 'bidding',
      plays: [],
      undoFloor: 0,
    } satisfies SavedGame)
  }, [game, daily, dailyNr, tavling])

  // Dagens giv: "Ny giv" lämnar dagens giv och går till frispelet (routen byts
  // → Play monteras om med ny slumpgiv; key:arna i App.tsx garanterar det).
  // Tävlingsgiv: det finns ingen "ny giv" i en tävling — knappen lämnar i
  // stället till översikten (att slutföra given görs med "Nästa giv →").
  const onNewGame = tavling
    ? tavling.onOversikt
    : daily
      ? () => {
          window.location.hash = '#/spela-kort'
        }
      : () => startNewGame(target)

  // Ljudmotorn får bara starta i en riktig användargest (autoplay-policyn).
  // Registreras på SIDNIVÅ så redan budfasens klick armerar den — då hörs
  // giv-klar-ticken direkt när första spelbordet dukas. armSound är idempotent.
  useEffect(() => {
    window.addEventListener('pointerdown', armSound)
    return () => window.removeEventListener('pointerdown', armSound)
  }, [])

  // Återupptagna kort hör BARA till den ursprungligen sparade given — en ny
  // giv eller "Spela om given" (round > 0) börjar alltid tomt.
  const restoredPlays =
    restored.game && game.deal.id === restored.game.deal.id && game.round === 0
      ? restored.plays
      : undefined

  const content =
    game.phase === 'play' && game.contract ? (
      <PlayTable
        key={`${game.deal.id}:${game.round}`}
        deal={game.deal}
        contract={game.contract}
        calls={game.history}
        onNewGame={onNewGame}
        onPlayAgain={tavling && !tavling.ovning ? tavling.onSpelaIgen : startSameGame}
        bidHelp={bidHelp}
        onToggleBidHelp={toggleBidHelp}
        daily={daily}
        dailyNr={dailyNr ?? undefined}
        seed={game.seed}
        restoredPlays={restoredPlays}
        restoredUndoFloor={restoredPlays ? restored.undoFloor : undefined}
        tavling={tavling}
        playSeed={tavling ? tavling.giv.playSeed : undefined}
      />
    ) : (
      <BiddingPhase
        game={game}
        complete={complete}
        tanker={tanker}
        recommendation={rekommendation}
        onBid={onBid}
        onConfirm={confirmContract}
        onNewGame={onNewGame}
        onPlayAgain={tavling && !tavling.ovning ? tavling.onSpelaIgen : startSameGame}
        targetLabel={t.table.picker.targetsShort[target]}
        onOpenPicker={() => setPicking(true)}
        bidHelp={bidHelp}
        onToggleBidHelp={toggleBidHelp}
        dailyBadge={
          tavling
            ? tavling.ovning
              ? t.table.play.practiceBadge({ board: tavling.board })
              : t.table.play.tournamentBadge({ name: formTitel(tavling.form), board: tavling.board, total: tavling.total })
            : daily
              ? t.table.play.dailyBadge({ n: dailyNr ?? dailyNumber() })
              : undefined
        }
        tavling={tavling}
      />
    )

  return (
    <>
      {content}
      {picking && (
        <ScenarioPicker current={target} onPick={pickTarget} onClose={() => setPicking(false)} />
      )}
      {search && (
        <SearchOverlay
          tried={search.tried}
          gaveUp={search.gaveUp}
          label={t.table.picker.targets[target]}
          onCancel={cancelSearch}
          onRetry={() => startNewGame(target)}
          onRandom={() => pickTarget('random')}
        />
      )}
    </>
  )
}

// ===========================================================================
// DEV-fältet till förhandsvisningen av övningens fiktiva jämförelse (se
// devJamforelse nedan) — påhittade resultat, används aldrig i den byggda appen.
const DEV_FALT: Record<'mp' | 'imp', FaltRad[]> = {
  mp: [
    { jag: false, nsScore: 450 },
    { jag: false, nsScore: 420 },
    { jag: false, nsScore: 140 },
    { jag: false, nsScore: -50 },
    { jag: false, nsScore: -100 },
    { jag: true, nsScore: -50, tal: 30 },
  ],
  imp: [
    { jag: false, nsScore: 450 },
    { jag: false, nsScore: 420 },
    { jag: false, nsScore: 140 },
    { jag: false, nsScore: -50 },
    { jag: false, nsScore: -100 },
    { jag: true, nsScore: -50, tal: -4.2 },
  ],
}

// Spelfasen: det gröna bordet, korten, facit och omspelningen. Egen komponent så
// att spelfasens hooks bara körs när kontrakt + spelläge finns på riktigt.
// Exporterad för testerna (syd-trakarl.test.tsx) — appen når den bara via Play.
// ===========================================================================

export function PlayTable({
  deal,
  contract,
  calls,
  onNewGame,
  onPlayAgain,
  bidHelp,
  onToggleBidHelp,
  daily = false,
  dailyNr,
  seed = null,
  restoredPlays,
  restoredUndoFloor,
  playSeed,
  tavling,
}: {
  deal: Deal
  contract: Contract
  calls: ResolvedCall[]
  onNewGame: () => void
  /** "Spela om given" (Etapp B): samma giv från början. Frivillig — testerna
   *  som monterar PlayTable direkt behöver inte skicka den. */
  onPlayAgain?: () => void
  /** Budstöd på/av (ägarbeslut 2026-07-28): av → minimal förklaring i auktionsvyerna. */
  bidHelp: boolean
  onToggleBidHelp: () => void
  /** Dagens giv-läget: resultatdialogen får en delningsknapp (Wordle-mekaniken). */
  daily?: boolean
  /** Det aktiva givnumret i dagens giv-läget — en arkivdag (kalenderarkivet)
   *  eller dagens. Frivillig: tester som monterar PlayTable direkt slipper den. */
  dailyNr?: number
  /** Givens frö (Etapp B) — följer med i sparningen av pågående giv. */
  seed?: number | null
  /** Spelade kort ur en sparad pågående giv — bordet börjar mitt i given. */
  restoredPlays?: SavedGame['plays']
  /** Ångra-golvet ur samma sparning (ägarbeslut 2026-10-27). */
  restoredUndoFloor?: number
  /** Tävlingsspel (Beslut B etapp 2): play-fröet som gör bottarna
   *  deterministiska så servern kan spela om och validera. Odefinierat i allt
   *  vanligt spel = Math.random precis som förut. */
  playSeed?: number | null
  /** Tävlingsläget (Beslut B etapp 2): resultatvyn byter ut "ny giv/dela" mot
   *  "Nästa giv →"/"Se ställningen" och lämnar aldrig spår i den fria historiken. */
  tavling?: TavlingSpel
}) {
  const t = useT()
  const seats = t.bridge.seats
  const tb = t.table.buttons
  const tr = t.table.result
  const tp = t.table.play
  // Guld-tävlingen: inga hjälpmedel vid bordet (se tavling-mode.ts).
  const utanHjalp = utanHjalpmedel(tavling)
  // DEV-förhandsvisning av historiebubblan: `/?bubbla=1#/spela-kort` lägger en
  // exempeltext på resultatskärmen (riktiga texter kommer bara efter en spelad
  // tävlingsgiv). Ignoreras helt i den byggda appen.
  const [devBubblaStangd, setDevBubblaStangd] = useState(false)
  const devHistoria =
    import.meta.env.DEV && !devBubblaStangd && /[?&]bubbla=1/.test(window.location.search)
      ? {
          // Bara längden spelar roll (~280 tecken, som veckans längsta historia).
          text: 'EXAMPLE TEXT (about 280 characters, as long as the longest story of the week). European Championship 1974. Tony Priday held your hand and jumped to 5♣. The story tells who held the cards, what they bid, how the play went and why the deal is remembered. End of the example.',
          onStang: () => setDevBubblaStangd(true),
        }
      : undefined
  // DEV-förhandsvisning av övningens fiktiva jämförelse:
  // `/?jamforelse=mp#/spela-kort` (eller =imp) ställer resultatet mot ett
  // påhittat fält (den riktiga rutan kräver en spelad tävlingsgiv + servern).
  // Ignoreras helt i den byggda appen.
  const devJamforelse = import.meta.env.DEV ? /[?&]jamforelse=(mp|imp)/.exec(window.location.search)?.[1] : undefined
  const {
    play,
    showMenu,
    setShowMenu,
    showInfo,
    setShowInfo,
    resultSeen,
    setResultSeen,
    reporting,
    setReporting,
    reviewing,
    setReviewing,
    selectedSuit,
    claimed,
    claiming,
    setClaiming,
    claimMsg,
    setClaimMsg,
    autoClaim,
    toggleAutoClaim,
    pendingClaim,
    finishClaimReveal,
    claimOffer,
    acceptClaimOffer,
    declineClaimOffer,
    showResult,
    speed,
    setSpeed,
    sound,
    toggleSound,
    sweep,
    advanceSweep,
    flight,
    endFlight,
    registerCardEl,
    wasFlown,
    explain,
    botReasons,
    reasonFor,
    thinking,
    onClaim,
    onConcede,
    undoable,
    undoFloor,
    onUndo,
    onCardClick,
    onPlayedCardClick,
    done,
    result,
    score,
    declSide,
    isFaceUp,
    deselectSuit,
  } = usePlayTable(deal, contract, calls, restoredPlays, playSeed, restoredUndoFloor)

  // Spelfasen sparas löpande (Etapp B) — och rensas när given är klar, så en
  // färdigspelad giv inte "återupptas" vid nästa besök. null känns igen som
  // "ingen sparning" av validSavedGame. Tävlingsgiv rör ALDRIG den fria
  // giv-luckan (ett pågående frispel i luckan ska överleva ett tävlingspass) —
  // de sparas i sin egen lucka per tävlingsform (ägarbeslut 2026-10-27), med
  // ångra-golvet så en omladdning inte låser upp ett nytt ångra. Övning: inget.
  useEffect(() => {
    if (tavling) {
      if (tavling.ovning) return
      const form = tavling.form ?? 'mp'
      if (done) {
        saveTavlingPagaende(null, form)
        return
      }
      saveTavlingPagaende(
        {
          v: 1,
          nummer: tavling.nummer,
          form,
          board: tavling.board,
          history: calls,
          phase: 'play',
          plays: playsFrom(play),
          undoFloor,
        } satisfies SparadTavlingsgiv,
        form,
      )
      return
    }
    if (done) {
      saveSavedGame(null)
      return
    }
    saveSavedGame({
      v: 1,
      daily,
      number: daily ? (dailyNr ?? dailyNumber()) : null,
      seed,
      deal,
      history: calls,
      phase: 'play',
      plays: playsFrom(play),
      undoFloor,
    } satisfies SavedGame)
  }, [play, done, daily, dailyNr, seed, deal, calls, tavling, undoFloor])
  // HashRouter → navigera hem via hash (funkar utan Router-kontext i tester).
  const goHome = () => {
    window.location.hash = '#/'
  }

  // Tangentbordsstyrning på bordet (granskningsputsen 2026-08-03, fynd #21):
  // ←/→ (och ↑/↓) flyttar fokus mellan de SPELBARA korten (button[data-spelbart]
  // i PlayingCard — de enda kortknapparna på bordet), Enter/mellanslag spelar
  // det fokuserade kortet via knappens vanliga klick. Två-klicksflödet gäller
  // även här: första Enter väljer färgen, nästa spelar kortet.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
      const mal = e.target as HTMLElement | null
      if (mal && /^(INPUT|TEXTAREA|SELECT)$/.test(mal.tagName)) return
      const cards = [...document.querySelectorAll<HTMLButtonElement>('button[data-spelbart]')]
      if (cards.length === 0) return
      e.preventDefault() // pilarna ska flytta kortfokus, inte rulla sidan
      const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown'
      const i = cards.indexOf(document.activeElement as HTMLButtonElement)
      const next =
        i === -1 ? (fwd ? 0 : cards.length - 1) : (i + (fwd ? 1 : -1) + cards.length) % cards.length
      cards[next].focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Stickväntan (2026-09-14): mellanslag/Enter går vidare från ett vilande
  // stick — utom när fokus ligger på en knapp eller ett fält (Enter på ett
  // fokuserat kort spelar kortet som förut).
  useEffect(() => {
    if (!sweep || sweep.phase === 'slide') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return
      const mal = e.target as HTMLElement | null
      if (mal && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(mal.tagName)) return
      e.preventDefault()
      advanceSweep()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sweep, advanceSweep])

  // Dina stick = din sidas (N/S) stick, oavsett vem som var spelförare.
  const myTricks = declSide === 'NS' ? result.declarerTricks : 13 - result.declarerTricks
  // Resultatrubriken ur ditt perspektiv (Etapp C, facit i scoring.test.ts).
  // Texten ur katalogen; resultHeadline (motorn, facit i scoring.test.ts) avgör vinst/förlust.
  const over = result.diff > 0 ? ` (+${result.diff})` : ''
  const rubrikText =
    declSide === 'NS'
      ? result.made
        ? tr.headline.made({ tricks: result.declarerTricks, over })
        : tr.headline.down({ down: -result.diff, tricks: result.declarerTricks })
      : result.made
        ? tr.headline.theyMade({ tricks: result.declarerTricks, over })
        : tr.headline.weSet({ down: -result.diff })
  const headline = { win: resultHeadline(declSide, result).win, text: rubrikText }
  const scoreText = score ? tr.scoreLine({ side: tr.sides[score.side], points: score.points }) : null

  // Tävlingsgiv: paketera resultatet ur DITT (N/S) perspektiv för "Nästa giv →".
  // "Dagens tävling"-sidan tar emot det, bokför framsteget och går vidare.
  const byggTavlingResultat = (): GivResultat => ({
    board: tavling ? tavling.board : deal.board,
    myTricks,
    win: headline.win,
    headline: headline.text,
    scoreLabel: scoreText,
    // Kompakt kontrakt + resultat till resultattabellen (steg 4).
    kontrakt: {
      level: contract.level,
      strain: contract.strain,
      doubled: contract.doubled,
      declarer: contract.declarer,
      diff: result.diff,
    },
  })

  // Råmaterialet servern validerar: brickan + auktionen + de spelade korten +
  // spelförarens stick. Servern regenererar given själv ur fröet.
  const byggInskick = (): TavlingInskick => ({
    board: tavling ? tavling.board : deal.board,
    history: calls,
    plays: playsFrom(play),
    declarerTricks: result.declarerTricks,
  })

  // Tävlingsgiv: BOKFÖR resultatet i samma stund given är klar (inte på
  // "Nästa giv"-klicket) — annars tappas framsteget om spelaren i stället går
  // till översikten. Ref-vakten ger exakt en bokföring per bord.
  const tavlingBokford = useRef(false)
  useEffect(() => {
    if (!tavling || !done || tavlingBokford.current) return
    tavlingBokford.current = true
    tavling.onResultat(byggTavlingResultat(), byggInskick())
    // byggTavling*/onResultat är stabila nog; vi vill BARA fyra på done-flanken.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tavling, done])

  // Dagens giv: det delbara resultatet (Wordle-mekaniken). Telefoner får
  // delningsarket (navigator.share), datorer kopierar till urklipp.
  // Texten är SPOILERFRI sedan Etapp B — bara dina stick, aldrig kontraktet.
  const [copied, setCopied] = useState(false)
  const onShare = () => {
    const text = shareText({ number: dailyNr ?? dailyNumber(), myTricks })
    if (navigator.share) {
      navigator.share({ text }).catch(() => {})
    } else {
      // Kvittot "✓ Kopierat" får bara visas när kopieringen faktiskt lyckades
      // (granskningen 2026-08-02: förr sattes det ovillkorligt — även när
      // urklippet var blockerat och förblev tomt).
      navigator.clipboard
        ?.writeText(text)
        .then(() => setCopied(true))
        .catch(() => {})
    }
  }
  // Resultatloggen (Etapp B): dagens resultat bokförs under givnumret →
  // streaken kan räknas och startsidan vet vad som är spelat. Den gamla
  // nyckeln `daily-played` skrivs också, så en äldre flik inte blir förvirrad.
  // Frispelets resultathistorik (granskningsputsen 2026-08-03, fynd #4):
  // varje färdigspelad FRI giv bokförs med sitt frö — raden i historiken kan
  // därmed spelas om exakt (#/spela-kort?giv=frö). Ref-vakten ger EN bokföring
  // per bord; "Spela om given" monterar ett nytt bord och bokförs för sig.
  const historikSaved = useRef(false)
  useEffect(() => {
    // Tävlingsgiv loggas aldrig i den fria historiken (seed är ändå null, men
    // vi är uttryckliga). Dess resultat bokförs av "Dagens tävling"-sidan.
    if (daily || tavling || !done || seed === null || historikSaved.current) return
    historikSaved.current = true
    const stored = loadSpelHistorik()
    saveSpelHistorik(
      addResult(validHistorik(stored) ? stored : [], {
        seed,
        when: Date.now(),
        bid: `${contract.level}${STRAIN_CODE[contract.strain]}`,
        doubled: contract.doubled ?? '',
        declarer: contract.declarer,
        myTricks,
        win: headline.win,
        headline: headline.text,
        scoreLabel: scoreText,
      }),
    )
  }, [daily, done, seed, contract, myTricks, headline, scoreText])

  const [streak, setStreak] = useState(0)
  useEffect(() => {
    if (!daily || !done) return
    const n = dailyNr ?? dailyNumber()
    // Ett efterhandsspel ur kalenderarkivet bokförs med `late` — det syns i
    // kalendern men räknas aldrig in i streaken (ärlighetsregeln, daily.ts).
    const late = n !== dailyNumber()
    const log = loadDailyLog()
    // Första resultatet för dagen står sig — ett omspel skriver inte över det.
    if (log[n] === undefined) {
      saveDailyLog({ ...log, [n]: late ? { myTricks, late: true } : { myTricks } })
      // Kontospegeln (Beslut B etapp 3): bokför på kontot också — fire-and-
      // forget, utloggade/felande nät märker ingenting.
      void bokforDagensLogg([late ? { nummer: n, myTricks, late: true } : { nummer: n, myTricks }])
    }
    if (!late) saveDailyPlayed(n)
    setStreak(late ? 0 : dailyStreak(loadDailyLog(), n))
  }, [daily, dailyNr, done, myTricks])

  // Vem ligger öppen var? Nord-sidans öppna hand ritas UPPTILL som färgkolumner:
  // träkarlen Nord när du spelar, ELLER spelföraren Nord när SYD är träkarl —
  // i båda fallen är det din sidas öppna hand och DU spelar dess kort (controls
  // i common.tsx: NS-kontrakt → du styr både N och S; buggfix 2026-08-02, fallet
  // tappades i faceliften pass 2). När du FÖRSVARAR sitter motståndarnas träkarl
  // på sin RIKTIGA sida som Synrey-högar (ägarbeslut 2026-07-31) — spelförare
  // Öst → träkarl Väst till vänster och vice versa. Claim-revealen öppnar ALLA
  // händer via isFaceUp → Nord upptill + BÅDA sidohögarna. Dolda händer ritas
  // inte alls.
  const northUp = isFaceUp('N')
  const westUp = isFaceUp('W')
  const eastUp = isFaceUp('E')
  // Övergångar B: en hand som läggs upp när kort redan spelats (träkarlen efter
  // utspelet, claim-revealen) avslöjas med mask; öppen från start = ingen effekt.
  const spelHarBorjat = play.completedTricks.length > 0 || play.currentTrick.length > 0

  // Svävande menyknappar (ägarbeslut 2026-09-15): när Nord spelför ligger Nords
  // kortrad upptill och kan nå in under ⋮/i — då sänks knapparna mjukt till
  // under raden och svävar tillbaka när handen krympt (useSvavandeMeny).
  const nordRadRef = useRef<HTMLDivElement>(null)
  const menyAnkareRef = useRef<HTMLDivElement>(null)
  const nordSomKortrad = northUp && contract.declarer === 'N'
  const menyOffset = useSvavandeMeny(
    nordRadRef,
    menyAnkareRef,
    nordSomKortrad,
    selectedSuit !== null,
    play.hands.N.length,
  )
  const menyOverlayTop = overlayTopp(menyOffset)

  // Färdigspelad giv: bordet hinner tona ut (felt-fade-out under resultOutro,
  // showResult väntar ut den) → resultatdialog ovanpå omspelningen (Synrey-stil).
  if (done && showResult) {
    // Rondgenomgången (etapp 2): hela given förklarad i kapitel. "Tillbaka"
    // går till omspelningen (resultSeen sattes när genomgången öppnades).
    if (reviewing) {
      return (
        <RondRapportView
          deal={deal}
          contract={contract}
          calls={calls}
          tricks={play.completedTricks}
          result={result}
          score={score}
          claimed={claimed}
          botReasons={botReasons}
          onBack={() => setReviewing(false)}
          onNewGame={onNewGame}
        />
      )
    }
    return (
      <div className="relative">
        <PlayReplay
          key={deal.id}
          deal={deal}
          contract={contract}
          tricks={play.completedTricks}
          calls={calls}
          explanations={bidHelp || utanHjalp ? 'full' : 'minimal'}
          historia={tavling?.historia ?? devHistoria}
          mittruta={
            !resultSeen && !reporting ? (
              <Mittruta glow={headline.win}>
              {/* Rubriken ur DITT perspektiv (Etapp C): att sätta deras
                  kontrakt är en vinst — inte "1 bet" i rött. */}
              <p className={`mb-1 text-base font-semibold leading-snug ${headline.win ? 'text-accent' : 'text-danger'}`}>
                {headline.text}
              </p>
              {score && (
                /* Guld = belöning (faceliften 2026-08-02): poängraden i guldserif
                   när DIN sida (N/S) fick poängen; motståndarnas poäng sobert. */
                <p
                  className={`${claimed ? 'mb-1' : 'mb-3'} text-sm font-bold ${
                    score.side === 'NS'
                      ? 'font-brand text-base text-gold-600 dark:text-gold-300'
                      : 'text-ink'
                  }`}
                >
                  {scoreText}
                </p>
              )}
              {claimed && (
                <p className="mb-3 text-xs text-ink-muted">
                  {claimed.conceded ? tr.conceded : claimed.auto ? tr.autoClaimed : tr.claimed}
                </p>
              )}
              {/* Övning av en tävlingsgiv (2026-11-21): resultatet ställs
                  FIKTIVT mot fältet och mot ditt riktiga tävlingsresultat. */}
              {tavling?.ovning && (
                <OvningsJamforelseRuta
                  board={tavling.board}
                  dag={tavling.dag}
                  form={tavling.form}
                  nsScore={nsScore(contract, result.declarerTricks, deal.vulnerability)}
                />
              )}
              {devJamforelse && !tavling && (
                <OvningsJamforelseRuta
                  board={deal.board}
                  form={devJamforelse === 'imp' ? 'imp' : 'mp'}
                  nsScore={nsScore(contract, result.declarerTricks, deal.vulnerability)}
                  demoFalt={DEV_FALT[devJamforelse === 'imp' ? 'imp' : 'mp']}
                />
              )}
              <div className="flex flex-col items-stretch gap-2">
                {/* Dagens giv: delningen är huvudhandlingen — varje inklistrat
                    resultat i en chatt är en inbjudan att spela samma giv. */}
                {daily && (
                  <div className="flex flex-col items-stretch gap-1">
                    {/* Streaken (Etapp B): anledningen att komma tillbaka i
                        morgon — visas från två dagar i rad. */}
                    {streak >= 2 && (
                      <p className="font-brand text-sm text-gold-600 dark:text-gold-300">
                        {tr.streak({ n: streak })}
                      </p>
                    )}
                    <Button onClick={onShare}>{tr.share}</Button>
                    {copied && (
                      <p className="text-xs text-accent">
                        {tr.copied}
                      </p>
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  <Button variant="secondary" onClick={() => setResultSeen(true)}>
                    {tr.seeReplay}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setResultSeen(true)
                      setReviewing(true)
                    }}
                  >
                    {t.table.review.title}
                  </Button>
                </div>
                <div className="flex flex-col gap-2">
                  {tavling?.ovning ? (
                    /* Övning: fritt att spela om igen; "Tillbaka" landar på giv-
                       detaljvyn. Resultatet räknas ALDRIG (ingen inskickning). */
                    <>
                      {onPlayAgain && (
                        <Button variant="secondary" onClick={onPlayAgain}>
                          {tr.playAgain}
                        </Button>
                      )}
                      <Button variant="primary" onClick={tavling.onNasta}>
                        {tb.back}
                      </Button>
                    </>
                  ) : tavling ? (
                    /* Tävling: vägen framåt är nästa giv i serien (eller ställningen
                       om det var den sista). "Spela igen" (#201) öppnar given som
                       ÖVNING — tävlingsresultatet är redan bokfört och står kvar. */
                    <>
                      {onPlayAgain && (
                        <Button variant="secondary" onClick={onPlayAgain}>
                          {tr.playAgain}
                        </Button>
                      )}
                      <Button variant="primary" onClick={tavling.onNasta}>
                        {tavling.sista ? tb.seeStandings : tb.toOverview}
                      </Button>
                    </>
                  ) : (
                    <>
                      {/* Spela om given (Etapp B): samma frö, nytt försök —
                          dagens giv-loggen skrivs aldrig över av ett omspel. */}
                      {onPlayAgain && (
                        <Button variant="secondary" onClick={onPlayAgain}>
                          {tb.replayDeal}
                        </Button>
                      )}
                      <Button variant={daily ? 'secondary' : 'primary'} onClick={onNewGame}>
                        {daily ? tr.newRandomDeal : tb.newDeal}
                      </Button>
                    </>
                  )}
                </div>
                {/* Frispelets resultathistorik (2026-08-03): given är just
                    bokförd — vägen till listan ligger ett klick bort. */}
                {!daily && !tavling && (
                  <a
                    href="#/spela-kort/historik"
                    className="text-xs font-medium text-ink-muted underline hover:text-ink"
                  >
                    {tr.recentDeals}
                  </a>
                )}
                {/* Tävling: den gröna "Till översikten →" är redan vägen ut —
                    ingen extra länk. Vanligt spel: "Avsluta spel" → startsidan. */}
                {!tavling && (
                  <button
                    type="button"
                    onClick={goHome}
                    className="text-xs font-semibold text-danger transition-opacity hover:opacity-80"
                  >
                    {tb.exitGame}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReporting(true)}
                className="mt-3 text-xs font-medium text-ink-muted underline hover:text-ink"
              >
                {tb.reportQuestion}
              </button>
              </Mittruta>
            ) : undefined
          }
        />
        {resultSeen ? (
          <div className="mt-3 flex flex-col items-center gap-2">
            <div className="flex flex-wrap justify-center gap-2">
              {daily && <Button onClick={onShare}>{tr.share}</Button>}
              <Button variant="secondary" onClick={() => setReporting(true)}>
                {tr.reportError}
              </Button>
              <Button variant="secondary" onClick={() => setReviewing(true)}>
                {t.table.review.title}
              </Button>
              {tavling?.ovning ? (
                <>
                  {onPlayAgain && (
                    <Button variant="secondary" onClick={onPlayAgain}>
                      {tr.playAgain}
                    </Button>
                  )}
                  <Button variant="primary" onClick={tavling.onNasta}>
                    {tb.back}
                  </Button>
                </>
              ) : tavling ? (
                <>
                  {onPlayAgain && (
                    <Button variant="secondary" onClick={onPlayAgain}>
                      {tr.playAgain}
                    </Button>
                  )}
                  <Button variant="primary" onClick={tavling.onNasta}>
                    {tavling.sista ? tb.seeStandings : tb.toOverview}
                  </Button>
                </>
              ) : (
                <Button variant={daily ? 'secondary' : 'primary'} onClick={onNewGame}>
                  {daily ? tr.newRandomDeal : tb.newDeal}
                </Button>
              )}
            </div>
            {copied && (
              <p className="text-xs text-accent">{tr.copied}</p>
            )}
            {!tavling && (
              <button
                type="button"
                onClick={goHome}
                className="text-xs font-semibold text-danger transition-opacity hover:opacity-80"
              >
                {tb.exitGame}
              </button>
            )}
          </div>
        ) : null}
        {/* Felrapporten: hela given + auktionen + sticken → förifylld GitHub-issue. */}
        {reporting && (
          <FelrapportDialog
            deal={deal}
            calls={calls}
            contract={contract}
            tricks={play.completedTricks}
            onClose={() => setReporting(false)}
            lage={rapportLage(tavling)}
          />
        )}
      </div>
    )
  }

  // Träkarlen: partnern Nord upptill när du spelar, annars motståndarnas träkarl
  // på sin riktiga sida (se toppzonen + mittraden nedan); dolda händer visas inte.
  // --motion-scale: tempovalet skalar spelfasens CSS-animationer (index.css
  // räknar calc(bastid * var(--motion-scale))). JS-pauserna skalas i tempo.ts.
  // felt-fade-out: när given är klar tonar hela bordet ut under resultOutro
  // innan trädet byts till resultatvyn (showResult).
  // Spelfasen ritas genom den delade ramen (SpelbordRam, 2026-09-24) — samma
  // zoner och marginaler som vänner-bordet. Slottarna nedan är innehållet.
  // Hörnstapeln (⋮ över i) svävar mjukt ner under Nords kortrad när raden är
  // för bred och upp igen när platsen finns (useSvavandeMeny, ägarbeslut
  // 2026-09-15); ankaret (ramens hörn-div) står stilla.
  const horn = (
      <div
        data-bordsmeny
        data-sankt={menyOffset > 0 ? '1' : undefined}
        className="flex flex-col gap-1.5 transition-transform duration-500 ease-in-out motion-reduce:transition-none"
        style={{ transform: `translateY(${menyOffset}px)` }}
      >
        <button
          type="button"
          onClick={() => {
            setShowMenu((v) => !v)
            setShowInfo(false)
          }}
          className={hornKnappKlass('club', 'text-lg')}
          aria-label={t.table.common.menu}
        >
          ⋮
        </button>
        <button
          type="button"
          onClick={() => {
            setShowInfo((v) => !v)
            setShowMenu(false)
          }}
          className={hornKnappKlass('club', 'text-sm')}
          aria-label={tp.biddingAria}
        >
          i
        </button>
      </div>
  )

  const overlays = (
    <>
      {/* Övningsläge (2026-08-12): tydlig pille uppe till vänster — spelaren ska
          aldrig tro att ett omspel räknas i tävlingen. */}
      {tavling?.ovning && (
        <div className="absolute left-2.5 top-[calc(0.5rem+env(safe-area-inset-top))] z-20 rounded-full bg-emerald-950/70 px-2.5 py-1 text-[11px] font-semibold text-gold-200 ring-1 ring-gold-400/30">
          {tp.practicePill}
        </div>
      )}

      {/* Klick utanför stänger ⋮/ⓘ (R3-fynd #6). */}
      {(showMenu || showInfo) && (
        <ClickAway
          onClose={() => {
            setShowMenu(false)
            setShowInfo(false)
          }}
        />
      )}

      {/* Meny-overlay: ny giv, facit och hjälp – inget av det stör bordet annars. */}
      {showMenu && (
        <VaxUr
          className="absolute right-2.5 z-40 w-72 rounded-xl bg-panel p-3 shadow-xl ring-1 ring-line"
          style={{ top: menyOverlayTop }}
        >
          {/* Facit finns nu som direktknapp på bordet (R3-fynd #4); menyn har
              bara ny giv, claim och hjälp. */}
          <Button className="w-full" onClick={onNewGame}>
            {tb.newDeal}
          </Button>
          {/* Claim: bara när DIN sida är spelförare (motspelare claimar inte).
              Som motspelare finns i stället Ge upp (Etapp C) — en hopplös giv
              ska inte behöva klickas klart i 13 stick. */}
          {declSide === 'NS' ? (
            <Button
              variant="secondary"
              className="mt-2 w-full"
              onClick={() => {
                setShowMenu(false)
                setClaimMsg(null)
                setClaiming(true)
              }}
            >
              {tp.claimTricks}
            </Button>
          ) : (
            <Button variant="secondary" className="mt-2 w-full" onClick={onConcede}>
              {tp.concede}
            </Button>
          )}
          {/* Ångra (Etapp C): backa till före ditt senaste kort — feltryck ska
              aldrig kosta given. Bottarnas svar efteråt ospelas också. */}
          {undoable && (
            <Button
              variant="secondary"
              className="mt-2 w-full"
              onClick={() => {
                onUndo()
                setShowMenu(false)
              }}
            >
              {tp.undo}
            </Button>
          )}
          {/* Auto Claim av/på: gäller bara när DATORN spelför — för en mänsklig
              spelförare är den alltid av (ägarbeslut 2026-09-19). */}
          <MenuToggleRow
            label={t.settings.autoClaim}
            hint={tp.autoClaimHint}
            on={autoClaim}
            onToggle={toggleAutoClaim}
          />
          {/* Budstöd av/på (ägarbeslut 2026-07-28): styr hintarna i budfasen och
              hur mycket förklaring auktionsvyerna (ⓘ + omspelningen) visar. */}
          {!utanHjalp && (
            <MenuToggleRow
              label={t.settings.bidAid}
              hint={t.table.bidding.bidAidHint}
              on={bidHelp}
              onToggle={onToggleBidHelp}
            />
          )}
          {/* Ljuden (etapp 4): diskreta syntetiserade kortljud, standard PÅ. */}
          <MenuToggleRow
            label={t.settings.sound}
            hint={t.settings.soundHint}
            on={sound}
            onToggle={toggleSound}
          />
          {/* Tempot (ägarbeslut 2026-07-28): skalar botpauser + animationer. */}
          <MenuTempoRow speed={speed} onChange={setSpeed} />
          {/* Felrapporten mitt i spelet (ägarbeslut 2026-08-17: rapporten ska
              nås i ALLA lägen, inte bara efter given). */}
          <button
            type="button"
            onClick={() => {
              setReporting(true)
              setShowMenu(false)
            }}
            className="mt-2 w-full rounded-lg bg-panel-2 px-2.5 py-1.5 text-left text-xs font-medium text-ink-soft hover:bg-control-hover"
          >
            {tb.reportDeal}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-ink-soft">
            <Rik
              text={tp.help({ declarer: seats[contract.declarer], needed: result.needed })}
              delar={{
                kontrakt: (
                  <>
                    <strong>{contract.level}{STRAIN_CODE[contract.strain] === 'NT' ? 'NT' : ''}</strong>
                    {STRAIN_CODE[contract.strain] !== 'NT' && <SuitSymbol suit={contract.strain as Suit} />}
                  </>
                ),
              }}
            />
          </p>
          {/* Enda vägen ut ur den immersiva spelvyn (headern är dold) → startsidan. */}
          <button
            type="button"
            onClick={goHome}
            className="mt-3 w-full border-t border-line pt-2.5 text-sm font-semibold text-danger transition-opacity hover:opacity-80"
          >
            {tb.exitGame}
          </button>
        </VaxUr>
      )}

      {/* Felrapporten mitt i spelet (2026-08-17) — resultatvyns dialog nås
          inte härifrån, så den renderas även på det levande bordet. */}
      {reporting && (
        <FelrapportDialog
          deal={deal}
          calls={calls}
          contract={contract}
          tricks={play.completedTricks}
          onClose={() => setReporting(false)}
          lage={rapportLage(tavling)}
        />
      )}

      {/* Claim-dialogen: ange sidans TOTALA stick i given; DDS dömer claimen. */}
      {claiming && (
        <ClaimDialog
          won={declarerTricksWon(play)}
          remaining={remainingTricks(play)}
          needed={result.needed}
          message={claimMsg}
          onClaim={onClaim}
          onClose={() => {
            setClaiming(false)
            setClaimMsg(null)
          }}
        />
      )}

      {/* ⓘ-overlay: budgivningen som ledde till kontraktet + förra sticket i
          miniatyr (som Synrey — bor här i stället för flytande på bordet). */}
      {showInfo && (
        <VaxUr
          className="absolute left-1/2 z-40 w-full max-w-sm -translate-x-1/2 space-y-2 px-3"
          style={{ top: menyOverlayTop }}
        >
          <div className="rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
            {/* hiddenHands (Etapp C): under spelet är händerna dolda — andras
                bud förklaras systemiskt, aldrig ur deras faktiska kort. */}
            <AuctionGrid
              calls={calls}
              dealer={deal.dealer}
              vulnerability={deal.vulnerability}
              explanations={bidHelp || utanHjalp ? 'full' : 'minimal'}
              hiddenHands
            />
          </div>
          {play.completedTricks.length > 0 && (
            <div className="flex justify-center rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
              <LastTrickPanel
                trick={play.completedTricks[play.completedTricks.length - 1]}
                onCardClick={onPlayedCardClick}
                hasReason={(pc) => !!reasonFor(pc)}
              />
            </div>
          )}
          {/* Utspel (Synrey): det allra första kortet i given + vem som spelade det. */}
          {(() => {
            const openingLead = (play.completedTricks[0] ?? { cards: play.currentTrick }).cards[0]
            if (!openingLead) return null
            return (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
                <span className="text-xs font-medium text-ink-muted">{tp.openingLead}</span>
                <PlayingCard card={openingLead.card} size="sm" />
                <span className="text-xs text-ink-soft">{tp.leadBy({ seat: seats[openingLead.seat] })}</span>
              </div>
            )
          })()}
        </VaxUr>
      )}
    </>
  )

  const nord = (
    <>
      {/* Toppzonen: Nord-sidans öppna hand — träkarlen Nord när DU spelar, eller
          spelföraren Nord när Syd är träkarl (du spelar Nords kort i båda fallen).
          Kortregeln (ägarbeslut 2026-09-15): ENDAST träkarlen ligger i kolumner,
          spelföraren alltid i kortrad — så spelföraren Nord ritas som kortrad
          och Syd-träkarlen som kolumner nertill (aldrig två kolumnhänder).
          När du försvarar sitter motståndarnas träkarl i stället på sin riktiga
          sida (se mittraden nedan) så man aldrig förväxlar den med partnern.
          Dolda motståndarhänder visas inte alls. */}
        {northUp && (
          <Avslojas fran="n" aktiv={spelHarBorjat}>
          {contract.declarer === 'N' ? (
            // Omslaget mäts av useSvavandeMeny (radens högerkant/underkant).
            <div ref={nordRadRef} data-kortrad="N" className="flex">
              <SouthFan
                hand={play.hands.N}
                contract={contract}
                play={play}
                seat="N"
                onCardClick={onCardClick}
                selectedSuit={selectedSuit}
                onDeselect={deselectSuit}
                registerCardEl={registerCardEl}
              />
            </div>
          ) : (
            <SuitColumns
              hand={play.hands.N}
              contract={contract}
              play={play}
              seat="N"
              onCardClick={onCardClick}
              selectedSuit={selectedSuit}
              onDeselect={deselectSuit}
              registerCardEl={registerCardEl}
            />
          )}
          </Avslojas>
        )}
    </>
  )

  // Förra sticket bor inne i ⓘ-overlayen (som Synrey), inte flytande på bordet.
  // Mittraden (Synrey, ägarbeslut 2026-08-02): när du försvarar flyttar STICKET
  // mot spelförarens sida och träkarlen brer ut sig som färghögar på sin egen
  // sida — den öppnade ytan ger större kort. Spelar du själv (träkarlen Nord
  // upptill) står sticket kvar i mitten. Ramen sköter placeringen (felrapport
  // #44: mittzonen krymper, sidohögarna kläms aldrig).
  const mitt = (
    <TrickCenterLive
      play={play}
      thinking={thinking}
      sweep={sweep}
      flight={flight}
      wasFlown={wasFlown}
      onSkipSweep={advanceSweep}
      onCardClick={onPlayedCardClick}
      hasReason={(pc) => !!reasonFor(pc)}
    />
  )

  // Svarta listen: kontraktet + ställningen.
  const list = (
    <>
        <ListChip>
          <BidChip bid={`${contract.level}${STRAIN_CODE[contract.strain]}`} />
          {contract.doubled && <span className="text-sm font-bold text-red-400">{contract.doubled}</span>}
          {/* key = antal stick → pulsen spelas om för varje bokfört stick
              (etapp C): guld när N/S tog det, svalt ljus när Ö/V gjorde det. */}
          <span
            key={play.tricksNS + play.tricksEW}
            className={`text-sm font-semibold text-emerald-50 ${
              play.completedTricks.length === 0
                ? ''
                : side(play.completedTricks[play.completedTricks.length - 1].winner) === 'NS'
                  ? 'stick-puls-vi'
                  : 'stick-puls-de'
            }`}
          >
            {t.table.common.score({ ns: play.tricksNS, ew: play.tricksEW })}
          </span>
          <span className="text-xs text-emerald-100/55">{tp.target({ n: result.needed })}</span>
        </ListChip>
        {/* Facit-knappen (double-dummy mitt i given) är BORTTAGEN i alla lägen
            (ägarbeslut 2026-11-11): den gick att trycka på även i en skarp
            tävlingsgiv. Facit finns kvar där det hör hemma — i genomgången
            EFTER given. */}
    </>
  )

  // Raden har FAST minsta höjd (två textrader) så bordet inte hoppar när
  // förklaringen visas, byts eller stängs (etapp A, 2026-11-15). En ovanligt
  // lång förklaring på smal skärm får ändå växa — texten klipps aldrig.
  const underList = (
    <div className="min-h-[2.375rem]">
      {/* Kortförklaringen: tryck på ett spelat kort på bordet → botens motivering. */}
      {explain ? (
        <p className="px-4 pb-1.5 text-center text-xs text-emerald-50/90">
          <Rik
            text={tp.cardPlayed({ seat: seats[explain.seat] })}
            delar={{ kort: <CardLabel card={explain.card} />, skal: <SuitText>{explain.reason}</SuitText> }}
          />
        </p>
      ) : (
        Object.keys(botReasons).length > 0 && (
          <p className="px-4 pb-1.5 text-center text-xs text-emerald-50/50">
            {tp.tapForExplanation}
          </p>
        )
      )}
    </div>
  )

  // Din hand längst ner (trumf längst till vänster). Är SYD träkarl (Nord
  // spelför) ritas handen som färgkolumner — kortregeln: träkarlen i kolumner,
  // spelföraren i kortrad (ägarbeslut 2026-09-15); du spelar korten ändå
  // (controls i common.tsx). Spelar du själv: kortraden.
  const syd = (
    <>
        {/* "◀ Alla färger" ritas av handen själv, intill vald färg (etapp A). */}
        {dummyOf(contract) === 'S' ? (
          <SuitColumns
            hand={play.hands.S}
            contract={contract}
            play={play}
            seat="S"
            onCardClick={onCardClick}
            selectedSuit={selectedSuit}
            onDeselect={deselectSuit}
            registerCardEl={registerCardEl}
          />
        ) : (
          <SouthFan
            hand={play.hands.S}
            contract={contract}
            play={play}
            onCardClick={onCardClick}
            selectedSuit={selectedSuit}
            onDeselect={deselectSuit}
            registerCardEl={registerCardEl}
          />
        )}
    </>
  )

  const efter = (
    <>
      {/* Slutbrickan (etapp E 2026-11-15): utfallet mitt på bordet medan det
          ligger kvar — sedan tonar bordet ut och resultatdialogen tar över. */}
      {done && (
        <div
          aria-hidden
          className={`slut-bricka pointer-events-none absolute left-1/2 top-[42%] z-30 flex items-center gap-2.5 whitespace-nowrap rounded-2xl bg-emerald-950/90 px-5 py-3 shadow-2xl ring-2 ${
            result.made ? 'ring-gold-400' : 'ring-red-400/70'
          }`}
        >
          <BidChip bid={`${contract.level}${STRAIN_CODE[contract.strain]}`} />
          <span className={`font-display text-xl font-bold ${result.made ? 'text-gold-200' : 'text-red-300'}`}>
            {result.made
              ? result.diff > 0
                ? tp.madeOver({ n: result.diff })
                : tp.made
              : tp.down({ n: Math.abs(result.diff) })}
          </span>
        </div>
      )}
      {/* Flyglagret (etapp 3): klonen som flyger hand → stickmitten. Ovanpå
          korten (z-30) men under menyerna (z-40); släpper igenom alla klick. */}
      <FlightLayer
        flight={flight}
        speed={speed}
        targetsKey={sweep ? 'svep' : String(play.currentTrick.length)}
        onDone={endFlight}
      />

      {/* Claim-revealen (etapp 5, ägarbeslut 2026-07-28): alla händer ligger
          öppna och STANNAR KVAR — precis som vid ett riktigt bord — tills
          spelaren själv går vidare med knappen. Ingen timer, inget klipp. */}
      {/* Claim-frågan (ägarbeslut 2026-09-19): INTE en modal — korten ligger
          synliga runt rutan. Samma plats som reveal-rutan, så OK → "Visa
          resultatet" är två tryck på samma ställe. OK har fokus (Enter/mellanslag);
          ingen timer svarar åt spelaren. */}
      {claimOffer && !pendingClaim && (
        <div
          role="group"
          aria-label="Claim"
          className="overlay-in absolute left-1/2 bottom-[16%] z-30 flex -translate-x-1/2 flex-col items-center gap-2 rounded-xl bg-emerald-950/85 px-4 py-3 shadow-xl ring-1 ring-gold-400/25"
        >
          <span className="whitespace-nowrap text-xs font-semibold text-gold-200">
            {/* Alltid en DATOR-spelförare: auto-claimen är av när din sida spelför. */}
            {tp.claimOffer({ seat: seats[claimOffer.seat], n: remainingTricks(play) })}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={declineClaimOffer}>
              {tp.playItOut}
            </Button>
            <Button autoFocus onClick={acceptClaimOffer}>
              OK
            </Button>
          </div>
        </div>
      )}
      {pendingClaim && (
        <div className="overlay-in absolute left-1/2 bottom-[16%] z-30 flex -translate-x-1/2 flex-col items-center gap-2 rounded-xl bg-emerald-950/85 px-4 py-3 shadow-xl ring-1 ring-gold-400/25">
          <span className="whitespace-nowrap text-xs font-semibold text-white">
            {pendingClaim.conceded ? tp.revealConceded : pendingClaim.auto ? tp.revealAuto : tp.revealClaim}
          </span>
          {/* Vem sveper in resten? Auto-claim och att ge upp ger BÅDA hela
              resten till spelföraren — namnge väderstrecket (ägarönskemål
              2026-08-03). Manuell claim kan skänka bort stick → visas inte. */}
          {(pendingClaim.auto || pendingClaim.conceded) && (
            <span className="whitespace-nowrap text-xs font-semibold text-gold-200">
              {tp.takesRest({ seat: seats[contract.declarer], n: remainingTricks(play) })}
            </span>
          )}
          <Button onClick={finishClaimReveal}>{tp.showResult}</Button>
        </div>
      )}
    </>
  )

  return (
    <SpelbordRam
      onFriDuk={deselectSuit}
      tone="club"
      className={done ? 'felt-fade-out' : ''}
      style={{ '--motion-scale': SPEED_FACTOR[speed] } as CSSProperties}
      hornRef={menyAnkareRef}
      horn={horn}
      overlays={overlays}
      nord={nord}
      vast={westUp && <Avslojas fran="w" aktiv={spelHarBorjat}><SideDummyPiles hand={play.hands.W} contract={contract} side="W" registerCardEl={registerCardEl} /></Avslojas>}
      mitt={mitt}
      ost={eastUp && <Avslojas fran="e" aktiv={spelHarBorjat}><SideDummyPiles hand={play.hands.E} contract={contract} side="E" registerCardEl={registerCardEl} /></Avslojas>}
      board={deal.board}
      vulnerability={deal.vulnerability}
      list={list}
      underList={underList}
      syd={syd}
      efter={efter}
    />
  )
}
