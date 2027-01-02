// Beslut B etapp 4 (4B) — spelvyn vid vänner-bordet: bud → spel → giv-klar →
// slutresultat, allt på den vinröda duken.
//
// Ren presentation ovanpå useBordSpel (synk/kö) och bord-projektion (läget).
// Allt ritas i den VISUELLA världen — du sitter alltid nertill (visuellt Syd) —
// men TEXTEN säger den verkliga stolen (etikettlagret StolEtikett.tsx,
// ägarönskemål 2027-01-02: "väljer jag öst är jag öst på alla sätt"). Komponenterna
// är spelbordets egna (AuctionGrid, BiddingBox, HandFan, SouthFan, SuitColumns,
// SideDummyPiles, FaceDownFan, TrickCenterLive). Träkarlen du styr hamnar
// alltid visuellt i Nord (spelförarens partner), så den klickbara vägen genom
// SuitColumns räcker; en träkarl hos motståndarna ligger på sidorna
// (SideDummyPiles, oklickbar — helt rätt, den är inte din).
//
// Inte i 4B (medvetet): claim/ångra (kräver motpartsgodkännande — SENARE),
// kortflygningen och ljuden (polish när bordet bevisat sig).

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Card, Deal, Seat } from '../../types/bridge'
import { decideCall, legalCalls } from '../../lib/engine/auction-live'
import { hcp } from '../../lib/engine/hand'
import { dummyOf, isComplete, legalCards, side, type Contract, type PlayState } from '../../lib/engine/play'
import { AuctionGrid } from '../../components/AuctionGrid'
import { BidChip } from '../../components/BidChip'
import { BiddingBox } from '../../components/BiddingBox'
import { Button } from '../../components/Button'
import { CompassPanel } from '../../components/CompassPanel'
import { ClickAway, Dialog } from '../../components/Dialog'
import { Felt } from '../../components/Felt'
import { FelrapportDialog } from '../../components/FelrapportDialog'
import { HandFan } from '../../components/HandFan'
import { PlayingCard } from '../../components/PlayingCard'
import { StolEtiketter, VerkligaStolar } from '../../components/StolEtikett'
import { SideDummyPiles, SouthFan, SuitColumns } from '../play/hands'
import { ClaimDialog } from '../play/ClaimDialog'
import { LastTrickPanel, TrickCenterLive } from '../play/trick-views'
import { MenuTempoRow, MenuToggleRow, sameCard, STRAIN_CODE } from '../play/common'
import { ms, type PlaySpeed } from '../play/tempo'
import { useCardFlight } from '../play/useCardFlight'
import { FlightLayer } from '../play/FlightLayer'
import { hornKnappKlass, listKnappKlass, ListChip, overlayTopp, RAM_TON, SpelbordRam, TankerBricka } from '../play/SpelbordRam'
import { loadBidHelp, saveBidHelp } from '../../lib/backend'
import { armSound, isSoundEnabled, playSound, setSoundEnabled, vibrera } from '../../lib/sound'
import { stolHandling, type BordStol } from '../../lib/backend/bord'
import { annoteraSystemiskt, verkligaStick, vridStol, vridTillbaka } from './bord-projektion'
import { byggBordGenomgang } from './bord-genomgang'
import { BordGenomgang, DdFacitRad } from './BordGenomgang'
import { useBordSpel } from './useBordSpel'
import { VaxUr } from '../../components/VaxUr'
import { Byt } from '../../components/Byt'
import { useT } from '../../i18n/hooks'
import { Rik } from '../../i18n/Rik'
import type { Katalog } from '../../i18n/sv'

/** Namnradens ordning: de VERKLIGA stolarna som auktionsrutnätet (V N Ö S). */
const NAMN_ORDNING: Seat[] = ['W', 'N', 'E', 'S']

/** Namn + status per stol, i min synvinkel. 4C: paus/borta = boten spelar
 *  stolen tills människan är tillbaka. */
function namnPerStol(stolar: BordStol[], minStol: Seat, t: Katalog): Array<{ stol: Seat; text: string }> {
  const perStol = new Map(stolar.map((s) => [s.stol, s]))
  return NAMN_ORDNING.map((stol) => {
    const s = perStol.get(stol)
    const namn = s?.namn ?? t.friends.bot
    const suffix =
      s?.status === 'paus' ? ` · ${t.friends.play.statusPaused}` : s?.status === 'borta' ? ` · ${t.friends.play.statusBot}` : ''
    const text = t.friends.seatName({ seat: t.bridge.seats[stol], name: stol === minStol ? t.friends.nameYou({ name: namn }) : namn })
    return { stol, text: `${text}${suffix}` }
  })
}

/** Namnlistan i en panel (⋮-menyn i budfasen, ⓘ-overlayen i spelfasen) —
 *  2026-09-24: bud- och spelfasen har exakt spelbordets placeringar, så vem
 *  som sitter var bor i panelerna i stället för i en egen rad på duken. */
function NamnLista({ stolar, minStol }: { stolar: BordStol[]; minStol: Seat }) {
  const t = useT()
  return (
    <ul className="flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-xs text-ink-soft" aria-label={t.friends.play.atTheTable}>
      {namnPerStol(stolar, minStol, t).map(({ stol, text }) => (
        <li key={stol} className={stol === minStol ? 'font-semibold text-ink' : ''}>
          {text}
        </li>
      ))}
    </ul>
  )
}

interface BordMenyInnehall {
  kod: string
  agare: boolean
  stolar: BordStol[]
  minStol: Seat
  tempoVal: PlaySpeed
  onTempo: (t: PlaySpeed) => void
  ljud: boolean
  onLjud: (on: boolean) => void
  /** Budstöd av/på (samma val som spelbordet, ägarbeslut 2026-07-28): motorns
   *  rekommendation i budlådan + full förklaring i auktionsvyerna. */
  bidHelp: boolean
  onToggleBidHelp: () => void
  /** Felrapporten kräver hela given — den låses upp när given är klar
   *  (händerna är dolda dessförinnan, av fusksäkerhetsskäl). */
  kanRapportera: boolean
  onRapportera: () => void
  /** 4C: paus (boten tar över tills du återtar) och lämna för gott. */
  kanPausa: boolean
  onPaus: () => void
  onLamnaBord: () => void
  onAvsluta: () => void
  /** Spelförarens egen claim (tyck till #200 del 2) — samma menyval som i
   *  Spela kort/tävlingen ("Claim tricks"). `kanClaima` = valet visas (jag
   *  spelför), `claimNu` = det går att trycka på just nu (min tur). */
  kanClaima: boolean
  claimNu: boolean
  onClaim: () => void
  children: ReactNode
}

/** ⋮-menyns panel vid vänner-bordet (ägarönskemål 2026-08-17): samma mönster
 *  som spelbordets meny — inbjudningslänken, vilka som sitter vid bordet,
 *  tempot (LOKALT: styr bara hur snabbt serverns drag visas på DIN skärm),
 *  ljud, budstöd, hjälptexten och vägen ut. Ägaren får dessutom "Avsluta
 *  bordet". `className`/`style` placerar panelen (radflödet i budfasen,
 *  hörnet i spelfasen — samma platser som spelbordet). */
function BordMenyPanel({
  onToggle,
  className = '',
  style,
  kod,
  agare,
  stolar,
  minStol,
  tempoVal,
  onTempo,
  ljud,
  onLjud,
  bidHelp,
  onToggleBidHelp,
  kanRapportera,
  onRapportera,
  kanPausa,
  onPaus,
  onLamnaBord,
  onAvsluta,
  kanClaima,
  claimNu,
  onClaim,
  children,
}: BordMenyInnehall & { onToggle: () => void; className?: string; style?: CSSProperties }) {
  const t = useT()
  const navigate = useNavigate()
  const [kopierad, setKopierad] = useState(false)
  function kopieraLank() {
    const lank = `${window.location.origin}/#/bord/${kod}`
    void navigator.clipboard?.writeText(lank).then(() => {
      setKopierad(true)
      setTimeout(() => setKopierad(false), 1800)
    })
  }
  return (
    <VaxUr className={`absolute z-40 w-72 rounded-xl bg-panel p-3 shadow-xl ring-1 ring-line ${className}`} style={style}>
      <Button className="w-full" variant="secondary" onClick={kopieraLank}>
        <Byt nyckel={kopierad ? 'kopierad' : 'kopiera'} slag="text">{kopierad ? t.friends.inviteCopied : t.friends.copyInvite}</Byt>
      </Button>
      <div className="mt-2 rounded-lg bg-panel-2 px-2.5 py-1.5">
        <NamnLista stolar={stolar} minStol={minStol} />
      </div>
      {/* Claim: bara när JAG spelför — samma knapp och plats som i Spela kort. */}
      {kanClaima && (
        <Button
          variant="secondary"
          className="mt-2 w-full"
          disabled={!claimNu}
          onClick={() => {
            onToggle()
            onClaim()
          }}
        >
          {t.table.play.claimTricks}
        </Button>
      )}
      <MenuTempoRow speed={tempoVal} onChange={onTempo} />
      <MenuToggleRow label={t.friends.play.sound} hint={t.friends.play.soundHint} on={ljud} onToggle={() => onLjud(!ljud)} />
      <MenuToggleRow label={t.friends.play.bidAid} hint={t.friends.play.bidAidHint} on={bidHelp} onToggle={onToggleBidHelp} />
      {kanRapportera && (
        <button
          type="button"
          onClick={() => {
            onToggle()
            onRapportera()
          }}
          className="mt-2 w-full rounded-lg bg-panel-2 px-2.5 py-1.5 text-left text-xs font-medium text-ink-soft hover:bg-control-hover"
        >
          {t.friends.play.reportDeal}
        </button>
      )}
      {kanPausa && (
        <button
          type="button"
          onClick={() => {
            onToggle()
            onPaus()
          }}
          className="mt-2 w-full rounded-lg bg-panel-2 px-2.5 py-1.5 text-left text-xs font-medium text-ink-soft hover:bg-control-hover"
        >
          {t.friends.play.takeBreak}
        </button>
      )}
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">{children}</p>
      <button
        type="button"
        onClick={() => {
          onToggle()
          onLamnaBord()
        }}
        className="mt-3 w-full border-t border-line pt-2.5 text-sm font-semibold text-danger transition-opacity hover:opacity-80"
      >
        {t.friends.play.leaveForGood}
      </button>
      {agare && (
        <button
          type="button"
          onClick={() => {
            onToggle()
            onAvsluta()
          }}
          className="mt-3 w-full border-t border-line pt-2.5 text-sm font-semibold text-danger transition-opacity hover:opacity-80"
        >
          {t.friends.closeTable}
        </button>
      )}
      <button
        type="button"
        onClick={() => navigate('/spela-med-vanner')}
        className="mt-3 w-full border-t border-line pt-2.5 text-sm font-semibold text-ink-soft transition-opacity hover:opacity-80"
      >
        {t.friends.backToLobby}
      </button>
    </VaxUr>
  )
}

/** ⋮-menyn i budfasen: knappen i radflödet (som spelbordets TableMenu) + panelen. */
function BordMeny({ open, onToggle, ...rest }: BordMenyInnehall & { open: boolean; onToggle: () => void }) {
  const t = useT()
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-950/60 text-lg font-bold text-rose-50 ring-1 ring-rose-100/10 hover:bg-red-950/80"
        aria-label={t.friends.play.menu}
      >
        ⋮
      </button>
      {open && (
        <>
          <ClickAway onClose={onToggle} />
          <BordMenyPanel onToggle={onToggle} className="right-0 top-11" {...rest} />
        </>
      )}
    </div>
  )
}

/** Spelvyn med äkta väderstreck: allt inuti skriver den verkliga stolen. */
export function BordSpel(props: { kod: string; minStol: Seat; tempo: PlaySpeed; givar: number }) {
  return (
    <StolEtiketter minStol={props.minStol}>
      <BordSpelVy {...props} />
    </StolEtiketter>
  )
}

function BordSpelVy({
  kod,
  minStol,
  tempo,
  givar,
}: {
  kod: string
  minStol: Seat
  tempo: PlaySpeed
  givar: number
}) {
  const t = useT()
  const navigate = useNavigate()
  // Tempot lokalt (startar på bordets inställning): presentationskön är per
  // skärm, så var och en får bläddra i sin egen takt via ⋮-menyn.
  const [tempoVal, setTempoVal] = useState<PlaySpeed>(tempo)
  const [visaMeny, setVisaMeny] = useState(false)
  // Spelförarens egen claim (tyck till #200 del 2): tävlingens ClaimDialog öppen.
  const [visaClaimVal, setVisaClaimVal] = useState(false)
  const [visaInfo, setVisaInfo] = useState(false)
  const [visaAvsluta, setVisaAvsluta] = useState(false)
  const [visaRapport, setVisaRapport] = useState(false)
  // Rondgenomgången per giv (bordens SENARE-lista etapp 1, 2026-09-14): öppnas
  // från giv-klar-vyn; stängs av sig själv när given byts (ägaren startade
  // nästa giv) så ingen blir kvar i en gammal giv.
  const [visaGenomgang, setVisaGenomgang] = useState(false)
  const [visaLamna, setVisaLamna] = useState(false)
  const [avslutar, setAvslutar] = useState(false)
  const [stolArbete, setStolArbete] = useState(false)
  const [ljud, setLjud] = useState(isSoundEnabled)
  // Budstöd av/på — samma sparade val som spelbordet (ägarbeslut 2026-07-28).
  const [bidHelp, setBidHelp] = useState<boolean>(() => loadBidHelp())
  function toggleBidHelp() {
    setBidHelp((v) => {
      saveBidHelp(!v)
      return !v
    })
  }
  // Kortflygningen (2026-09-24, som spelbordet): källkortet mäts i den VISUELLA
  // världen — kroken från useBordSpel ger den verkliga stolen, vrid den.
  const { flight, beginFlight, endFlight, registerCardEl, wasFlown } = useCardFlight()
  const onKort = useCallback(
    (seat: Seat, card: Card) => beginFlight(vridStol(minStol)(seat), card),
    [beginFlight, minStol],
  )
  const {
    laddar,
    meta,
    stolar,
    begaranden,
    dinHand,
    lage,
    auktion,
    spel,
    sweep,
    fel,
    aktuell,
    redo,
    skickar,
    gorDrag,
    hoppaOverSvep,
    gaVidareSvep,
    hoppaTillResultat,
    harOspeladLogg,
  } = useBordSpel(kod, minStol, tempoVal, onKort)
  // Stickväntan (2026-09-14): mellanslag/Enter går vidare från ett vilande
  // stick — utom när fokus ligger på en knapp eller ett fält.
  useEffect(() => {
    if (!sweep || sweep.phase === 'slide') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return
      const mal = e.target as HTMLElement | null
      if (mal && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(mal.tagName)) return
      e.preventDefault()
      gaVidareSvep()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sweep, gaVidareSvep])
  // Genomgången stängs av sig själv när given byts (ägaren startade nästa giv).
  const givNuRef = useRef<number | null>(null)
  useEffect(() => {
    const giv = lage?.giv ?? null
    if (givNuRef.current !== null && giv !== givNuRef.current) setVisaGenomgang(false)
    givNuRef.current = giv
  }, [lage?.giv])
  const [selectedSuit, setSelectedSuit] = useState<Card['suit'] | null>(null)

  /** Spelas den (visuella) stolen av en bot just nu? Bot-stol, eller en människa
   *  i paus/borta (boten spelar för hen). Okänd stol räknas som bot. */
  const arBotStol = (seatV: Seat): boolean => {
    const s = stolar.find((x) => x.stol === vridTillbaka(minStol)(seatV))
    return !s || s.typ !== 'manniska' || s.status === 'paus' || s.status === 'borta'
  }

  // Motorns rekommenderade bud för MIN hand (budstödet, som spelbordets
  // BiddingPhase): decideCall läser bara den egna handen (kikvakten) — de
  // andra händerna är tomma, inget läcker. Räknas bara när det är min tur.
  const minTurBud = !!auktion && aktuell && auktion.toAct === 'S'
  const recommendation = useMemo(() => {
    if (!minTurBud || !bidHelp || !dinHand || !auktion || !lage) return null
    const deal: Deal = {
      id: `bord-${kod}-giv-${lage.giv}`,
      hands: { N: [], E: [], S: dinHand, W: [] },
      dealer: auktion.dealer,
      vulnerability: auktion.vulnerability,
      board: lage.board,
    }
    return decideCall(deal, auktion.calls, 'S')
  }, [minTurBud, bidHelp, dinHand, auktion, lage, kod])

  async function avslutaBordet() {
    setAvslutar(true)
    await stolHandling(kod, 'avsluta')
    navigate('/spela-med-vanner')
  }

  /** 4C: stolhandlingarna (paus/lämna/återta/godkänn/neka) — synken hämtar om
   *  läget via händelsen som servern skriver. */
  async function korStol(handling: 'paus-begaran' | 'aterta' | 'godkann' | 'neka', stol?: Seat) {
    setStolArbete(true)
    await stolHandling(kod, handling, stol)
    setStolArbete(false)
  }

  async function lamnaBordet() {
    setStolArbete(true)
    const svar = await stolHandling(kod, 'lamna')
    setVisaLamna(false)
    setStolArbete(false)
    // Direkt verkställt (ägaren) → ut till lobbyn; annars väntar begäran på
    // ägarens godkännande och spelaren sitter kvar tills det kommer.
    if (svar.ok && !svar.vantar) navigate('/spela-med-vanner')
  }

  // Nollställ färgvalet när turen går vidare (samma princip som budlådan).
  const toActV = spel?.state.toAct ?? null
  // Nollställs UNDER renderingen (inte i en effekt): en effekt körs en stund
  // efter att den nya turen ritats, och ett tryck som hann före fick sitt
  // färgval raderat i efterhand (flakigt test i Actions 2026-10-04).
  const [forraToActV, setForraToActV] = useState(toActV)
  if (forraToActV !== toActV) {
    setForraToActV(toActV)
    setSelectedSuit(null)
  }

  // Ljudmotorn väcks i en riktig användargest (autoplay-policyn) — billig och
  // idempotent, precis som på spelbordet.
  useEffect(() => {
    window.addEventListener('pointerdown', armSound)
    return () => window.removeEventListener('pointerdown', armSound)
  }, [])

  // Tangentbordet i kortspelet (samma som Play.tsx): ←/→/↑/↓ flyttar fokus
  // mellan spelbara kort (data-spelbart i PlayingCard), Enter spelar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
      const mal = e.target as HTMLElement | null
      if (mal && /^(INPUT|TEXTAREA|SELECT)$/.test(mal.tagName)) return
      const cards = [...document.querySelectorAll<HTMLButtonElement>('button[data-spelbart]')]
      if (cards.length === 0) return
      e.preventDefault()
      const fwd = e.key === 'ArrowRight' || e.key === 'ArrowDown'
      const i = cards.indexOf(document.activeElement as HTMLButtonElement)
      const next =
        i === -1 ? (fwd ? 0 : cards.length - 1) : (i + (fwd ? 1 : -1) + cards.length) % cards.length
      cards[next].focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Kortljuden (samma tre som spelbordet): knäpp per lagt kort, svisch när
  // sticket sveps, serverings-tick när en ny giv delas. Ref-vakterna skiljer
  // "nytt" från "monterad mitt i" — inget ljud vid omladdning.
  const ljudRef = useRef(ljud)
  ljudRef.current = ljud
  const kortLjudRef = useRef(-1)
  const antalKort = lage?.kort.length ?? 0
  useEffect(() => {
    if (kortLjudRef.current === -1) {
      kortLjudRef.current = antalKort
      return
    }
    if (antalKort > kortLjudRef.current && ljudRef.current) playSound('card')
    kortLjudRef.current = antalKort
  }, [antalKort])
  const svepFas = sweep?.phase ?? null
  useEffect(() => {
    if (svepFas === 'slide' && ljudRef.current) playSound('sweep')
  }, [svepFas])
  // Sticktonen (etapp D, samma som spelbordet): när ett nytt stick läggs till
  // vila — ljus om din sida tog det (vyn är vriden så du sitter Syd), dov annars.
  const svepStick = sweep?.trick ?? null
  const stickLjudRef = useRef<unknown>(null)
  useEffect(() => {
    if (!svepStick || stickLjudRef.current === svepStick) return
    stickLjudRef.current = svepStick
    if (ljudRef.current && svepStick.winner) playSound(side(svepStick.winner) === 'NS' ? 'trickWon' : 'trickLost')
  }, [svepStick])
  const givNr = lage?.giv ?? 0
  const givLjudRef = useRef(-1)
  useEffect(() => {
    if (givLjudRef.current === -1) {
      givLjudRef.current = givNr
      return
    }
    if (givNr > givLjudRef.current) {
      givLjudRef.current = givNr
      const id = setTimeout(() => {
        if (ljudRef.current) playSound('deal')
      }, ms('dealSoundDelay', tempoVal))
      return () => clearTimeout(id)
    }
    givLjudRef.current = givNr
  }, [givNr, tempoVal])

  const rot =
    'flex min-h-[100dvh] w-full flex-col rounded-none border-transparent shadow-none'

  if (laddar || !lage || !auktion) {
    return (
      <Felt tone="vanner" className={`${rot} items-center justify-center`}>
        <p className="text-rose-100/70">{t.friends.loadingTable}</p>
      </Felt>
    )
  }

  // 4C: bordet avslutades (ägaren, eller sista människan lämnade) medan vyn
  // var öppen — säg det i stället för att spela vidare mot en död logg.
  if (meta?.status === 'avslutat') {
    return (
      <Felt tone="vanner" className={`${rot} items-center justify-center`}>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-rose-50">{t.friends.tableClosed}</h1>
          <Button onClick={() => navigate('/spela-med-vanner')}>{t.friends.toLobby}</Button>
        </div>
      </Felt>
    )
  }

  // 4C: min lämna-begäran godkändes (av ägaren eller automatiskt) — stolen är
  // frigjord och jag är inte längre med vid bordet.
  if (meta && !meta.dinStol) {
    return (
      <Felt tone="vanner" className={`${rot} items-center justify-center`}>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-rose-50">{t.friends.play.youLeft}</h1>
          <p className="text-rose-100/70">{t.friends.play.thanksForPlaying}</p>
          <Button onClick={() => navigate('/spela-med-vanner')}>{t.friends.toLobby}</Button>
        </div>
      </Felt>
    )
  }

  // -------------------------------------------------------------------------
  // Gemensamma småbitar.

  const givBadge = (
    <div className="w-full rounded-md bg-gold-400/15 px-1.5 py-1 text-left text-[10px] font-semibold leading-tight text-gold-200 ring-1 ring-inset ring-gold-400/30">
      {t.friends.play.dealBadge({ giv: lage.giv, givar, kod })}
    </div>
  )

  const minSida = side(minStol) // 'NS' | 'EW' i den VERKLIGA världen (poängen)
  /** Namnet — eller "Bot" — per VISUELL stol: raden ovanför väderstrecken i
   *  budrutnätet och ovanför platsbrickorna runt sticket (ägarönskemål 2027-01-02). */
  const spelare = Object.fromEntries(
    (['N', 'E', 'S', 'W'] as Seat[]).map((v) => [v, stolar.find((x) => x.stol === vridTillbaka(minStol)(v))?.namn ?? t.friends.bot]),
  ) as Record<Seat, string>
  const stallningRad = (st: { ns: number; ew: number }) => {
    const ni = minSida === 'NS' ? st.ns : st.ew
    const de = minSida === 'NS' ? st.ew : st.ns
    return t.friends.play.standing({ ni, de })
  }

  const felRad = fel && (
    <p role="alert" className="px-3 py-1 text-center text-sm font-medium text-rose-200">
      {fel}
    </p>
  )

  // Spelförarens egen claim (tyck till #200 del 2, ägarbeslut 2026-12-26):
  // bara spelföraren, ett valfritt antal av de återstående sticken, i sin tur
  // (egen hand eller träkarlen). Servern är domaren — spärrarna här speglar den
  // så menyvalet aldrig lovar mer än servern håller: en claim i taget, aldrig
  // med ett enda stick kvar, och efter ett nej först i ett senare stick.
  const claimSt = lage?.fas === 'spel' && spel ? spel.state : null
  const stickKvar = claimSt ? 13 - claimSt.completedTricks.length : 0
  const kanClaima =
    !!claimSt &&
    claimSt.contract.declarer === 'S' &&
    !isComplete(claimSt) &&
    stickKvar >= 2 &&
    !(lage!.claim && !lage!.claim.avbojd)
  const claimNu =
    kanClaima &&
    redo &&
    !(lage!.claim && claimSt!.completedTricks.length <= lage!.claim.vidStick) &&
    (claimSt!.toAct === 'S' || (lage!.trakarl !== null && claimSt!.toAct === spel!.dummy))

  /** Menyns innehåll — samma i budfasen (knapp i radflödet) och spelfasen (hörnet). */
  const menyInnehall = {
    kod,
    agare: meta?.duArAgare ?? false,
    stolar,
    minStol,
    tempoVal,
    onTempo: setTempoVal,
    ljud,
    onLjud: (on: boolean) => {
      setLjud(on)
      setSoundEnabled(on)
    },
    bidHelp,
    onToggleBidHelp: toggleBidHelp,
    kanRapportera: !!lage,
    onRapportera: () => setVisaRapport(true),
    kanPausa: meta?.status === 'spelar' && stolar.find((s) => s.stol === minStol)?.status === 'aktiv',
    onPaus: () => void korStol('paus-begaran'),
    onLamnaBord: () => setVisaLamna(true),
    onAvsluta: () => setVisaAvsluta(true),
    kanClaima,
    claimNu,
    onClaim: () => setVisaClaimVal(true),
    children: (
      <Rik text={t.friends.play.help} delar={{ nertill: <strong>{t.friends.play.helpBottom}</strong> }} />
    ),
  }
  const meny = (
    <BordMeny
      open={visaMeny}
      onToggle={() => {
        setVisaMeny((v) => !v)
        setVisaInfo(false)
      }}
      {...menyInnehall}
    />
  )

  // 4C: min stols status + de gemensamma närvaro-överläggen.
  const minStolStatus = stolar.find((s) => s.stol === minStol)?.status ?? 'aktiv'
  const minBegaran = begaranden.find((b) => b.stol === minStol) ?? null

  /** Ägarens banner: väntande paus-/lämna-begäranden med Godkänn/Neka. */
  const begaranBanner = (meta?.duArAgare ?? false) && begaranden.length > 0 && (
    <div className="absolute left-1/2 top-[calc(3.25rem+env(safe-area-inset-top))] z-30 w-full max-w-sm -translate-x-1/2 space-y-1.5 px-3">
      {begaranden.map((b) => (
        <div
          key={b.stol}
          className="flex items-center justify-between gap-2 rounded-xl bg-panel p-2.5 shadow-xl ring-1 ring-line"
        >
          <span className="text-sm text-ink">
            <Rik
              text={b.slag === 'paus' ? t.friends.play.requestBreak : t.friends.play.requestLeave}
              delar={{ namn: <strong>{b.namn ?? t.bridge.seats[b.stol]}</strong> }}
            />
          </span>
          <span className="flex shrink-0 gap-1.5">
            <Button
              className="!px-2.5 !py-1 text-xs"
              disabled={stolArbete}
              onClick={() => void korStol('godkann', b.stol)}
            >
              {t.friends.play.approve}
            </Button>
            <Button
              variant="secondary"
              className="!px-2.5 !py-1 text-xs"
              disabled={stolArbete}
              onClick={() => void korStol('neka', b.stol)}
            >
              {t.friends.play.decline}
            </Button>
          </span>
        </div>
      ))}
    </div>
  )

  /** Min egen väntande begäran: liten kvitto-rad. */
  const vantarRad = !meta?.duArAgare && minBegaran && (
    <p className="px-3 py-1 text-center text-xs font-medium text-rose-100/70">
      {minBegaran.slag === 'paus' ? t.friends.play.pendingBreak : t.friends.play.pendingLeave}
    </p>
  )

  /** Paus-overlayen: boten spelar min stol tills jag tar tillbaka den. */
  const pausOverlay = minStolStatus === 'paus' && (
    <Dialog className="w-full max-w-sm p-6 text-center">
      <h2 className="text-lg font-semibold text-ink">{t.friends.play.onBreak}</h2>
      <p className="mt-2 text-sm text-ink-soft">{t.friends.play.onBreakText}</p>
      <div className="mt-4">
        <Button disabled={stolArbete} onClick={() => void korStol('aterta')}>
          {t.friends.play.takeBackSeat}
        </Button>
      </div>
    </Dialog>
  )

  /** Claimen (etapp 3, ägarbeslut 2026-09-14): servern föreslog att spelföraren
   *  tar resten. Är jag en av dem som ska svara (aktiv människa, inte träkarl,
   *  inte svarat än) får jag dialogen: OK bokför given, "Spela klart" fortsätter
   *  spelet för alla. De andra ser en rad om att svar väntar. */
  const claimAktiv = !!lage && lage.fas === 'spel' && !!lage.claim && !lage.claim.avbojd && !!lage.contract
  const minClaim = !!lage?.claim && lage.claim.stol === minStol
  const jagSkaSvara =
    claimAktiv &&
    !minClaim &&
    lage!.claim!.svar[minStol] === undefined &&
    dummyOf(lage!.contract!) !== minStol &&
    redo
  // Claim-frågan (ägarbeslut 2026-09-19): INTE en modal — korten ligger synliga
  // runt rutan, samma ruta och ordval som i Spela kort. Frågan kommer först när
  // sista sticket svepts undan (presentationskön + claimBeat i useBordSpel).
  const claimKvar = claimAktiv ? 13 - Math.floor(lage!.kort.length / 4) : 0
  // Spelföraren är alltid en BOT här: servern föreslår aldrig en claim åt en
  // mänsklig spelförare (ägarbeslut 2026-09-19, bord-motor.ts).
  // Spelförarens EGEN claim (#200 del 2) bär antalet: "3 av 4 återstående
  // stick", "ger upp resten" vid 0, och samma text som datorns vid alla.
  const claimText = (() => {
    if (!claimAktiv) return ''
    const c = lage!.claim!
    const seat = t.bridge.seats[c.stol] // verklig stol (etikettlagret)
    if (!c.manuell || c.antal === undefined || c.kvar === undefined) return t.friends.play.claimOffer({ seat, n: claimKvar })
    if (c.antal === 0) return t.friends.play.claimGiveUp({ seat, n: c.kvar })
    if (c.antal === c.kvar) return t.friends.play.claimOffer({ seat, n: c.kvar })
    return t.friends.play.claimOfferPart({ seat, antal: c.antal, kvar: c.kvar })
  })()
  const claimDialog = jagSkaSvara && (
    <div
      role="group"
      aria-label={t.friends.play.claimAria}
      className="overlay-in absolute left-1/2 bottom-[16%] z-30 flex -translate-x-1/2 flex-col items-center gap-2 rounded-xl bg-red-950/85 px-4 py-3 shadow-xl ring-1 ring-gold-400/25"
    >
      <span className="whitespace-nowrap text-xs font-semibold text-gold-200">{claimText}</span>
      <div className="flex gap-2">
        <Button variant="secondary" disabled={skickar} onClick={() => void gorDrag({ typ: 'claim-svar', ok: false })}>
          {t.friends.play.playOn}
        </Button>
        <Button autoFocus disabled={skickar} onClick={() => void gorDrag({ typ: 'claim-svar', ok: true })}>
          {t.friends.play.ok}
        </Button>
      </div>
    </div>
  )
  const claimRadKlass =
    'mx-auto mt-1 max-w-md rounded-lg bg-red-950/50 px-3 py-1 text-center text-xs text-rose-100/80 ring-1 ring-rose-50/15'
  const claimRad =
    claimAktiv && !jagSkaSvara ? (
      <p className={claimRadKlass}>
        {minClaim && lage!.claim!.antal !== undefined && lage!.claim!.kvar !== undefined
          ? t.friends.play.claimMineWaiting({ antal: lage!.claim!.antal, kvar: lage!.claim!.kvar })
          : t.friends.play.claimWaiting({ text: claimText })}
      </p>
    ) : (
      // Min egen claim fick nej: spelet fortsätter, och korten ligger uppvända
      // resten av given (ägarbeslut 2026-12-26) — det ska jag veta om.
      minClaim && lage!.claim!.avbojd && lage!.fas === 'spel' && (
        <p className={claimRadKlass}>{t.friends.play.claimDeclinedMine}</p>
      )
    )

  const lamnaDialog = visaLamna && (
    <Dialog onClose={() => setVisaLamna(false)} className="w-full max-w-sm p-6">
      <h2 className="text-lg font-semibold text-ink">{t.friends.play.leaveForGoodQuestion}</h2>
      <p className="mt-2 text-sm text-ink-soft">
        {t.friends.play.leaveText}
        {!meta?.duArAgare && ` ${t.friends.play.leaveOwnerApproves}`}
      </p>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => setVisaLamna(false)}>
          {t.common.cancel}
        </Button>
        <Button disabled={stolArbete} onClick={() => void lamnaBordet()}>
          {t.friends.leaveTable}
        </Button>
      </div>
    </Dialog>
  )

  /** Felrapporten (ägarbeslut 2026-08-17: tillgänglig i ALLA faser — bud,
   *  spel och efter given, som i resten av rebidz). Rapporten bär det
   *  klienten vet: hela given vid reveal; under pågående giv egen hand +
   *  träkarlen (dolda händer utelämnas — fusksäkerheten) plus bordskoden i
   *  giv-id:t så given kan återskapas exakt ur bordets frö. */
  const rapportDialog =
    visaRapport &&
    lage &&
    (() => {
      const hands: Record<Seat, Card[]> = { N: [], E: [], S: [], W: [] }
      const reveal = lage.klar?.hands ?? lage.facit?.hands ?? null
      if (reveal) {
        Object.assign(hands, reveal)
      } else {
        if (dinHand) hands[minStol] = dinHand
        if (lage.trakarl) hands[lage.trakarl.stol] = lage.trakarl.hand
      }
      const rapportDeal: Deal = {
        id: `bord-${kod}-giv-${lage.giv}`,
        hands,
        dealer: lage.dealer,
        vulnerability: lage.vulnerability,
        board: lage.board,
      }
      return (
        <FelrapportDialog
          deal={rapportDeal}
          calls={lage.history}
          contract={lage.contract}
          tricks={verkligaStick(lage)}
          onClose={() => setVisaRapport(false)}
          lage="Spela med vänner"
          intro={
            reveal
              ? undefined
              : t.friends.play.reportIntro
          }
        />
      )
    })()

  const narvaroOverlagg = (
    <>
      {begaranBanner}
      {pausOverlay}
      {lamnaDialog}
      {claimDialog}
      {rapportDialog}
    </>
  )

  const avslutaDialog = visaAvsluta && (
    <Dialog onClose={() => setVisaAvsluta(false)} className="w-full max-w-sm p-6">
      <h2 className="text-lg font-semibold text-ink">{t.friends.closeTableQuestion}</h2>
      <p className="mt-2 text-sm text-ink-soft">{t.friends.closeTableText}</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="secondary" onClick={() => setVisaAvsluta(false)}>
          {t.common.cancel}
        </Button>
        <Button disabled={avslutar} onClick={() => void avslutaBordet()}>
          {t.friends.closeTable}
        </Button>
      </div>
    </Dialog>
  )

  // -------------------------------------------------------------------------
  // Slutresultatet (bordet färdigspelat).

  // Hörnknapparna (⋮ över i) och overlayerna — SAMMA i spelfasen, facit-vyn och
  // giv-klar-vyn (ramen SpelbordRam placerar dem som på spelbordet, 2026-09-24).
  const horn = (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => {
          setVisaMeny((v) => !v)
          setVisaInfo(false)
        }}
        className={hornKnappKlass('vanner', 'text-lg')}
        aria-label={t.friends.play.menu}
      >
        ⋮
      </button>
      {/* ⓘ: vilka som sitter vid bordet, auktionen (+ förra sticket och utspelet
          i spelfasen) — samma overlay som spelbordet. */}
      <button
        type="button"
        onClick={() => {
          setVisaInfo((v) => !v)
          setVisaMeny(false)
        }}
        className={hornKnappKlass('vanner', 'text-sm')}
        aria-label={t.friends.play.infoAria}
      >
        i
      </button>
    </div>
  )

  /** Overlayerna ovanpå bordet: klick-utanför, ⋮-panelen och ⓘ-overlayen.
   *  `st` = spelläget (spelfasen) — ger förra sticket + utspelet; null i
   *  facit-/giv-klar-vyn där bara namnen och auktionen visas. */
  const overlaysFor = (st: PlayState | null) => (
    <>
      {(visaMeny || visaInfo) && (
        <ClickAway
          onClose={() => {
            setVisaMeny(false)
            setVisaInfo(false)
          }}
        />
      )}
      {visaMeny && <BordMenyPanel onToggle={() => setVisaMeny(false)} className="right-2.5" style={{ top: overlayTopp() }} {...menyInnehall} />}
      {visaInfo && (
        <VaxUr className="absolute left-1/2 z-40 w-full max-w-sm -translate-x-1/2 space-y-2 px-3" style={{ top: overlayTopp() }}>
          <div className="rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
            <NamnLista stolar={stolar} minStol={minStol} />
          </div>
          <div className="rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
            <AuctionGrid
              calls={auktion.calls}
              dealer={auktion.dealer}
              vulnerability={auktion.vulnerability}
              explanations={bidHelp ? 'full' : 'minimal'}
              hiddenHands
              spelare={spelare}
            />
          </div>
          {st && st.completedTricks.length > 0 && (
            <div className="flex justify-center rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
              <LastTrickPanel
                trick={st.completedTricks[st.completedTricks.length - 1]}
                onCardClick={() => {}}
                hasReason={() => false}
              />
            </div>
          )}
          {(() => {
            const utspel = st ? (st.completedTricks[0] ?? { cards: st.currentTrick }).cards[0] : undefined
            if (!utspel) return null
            return (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-panel p-2 shadow-xl ring-1 ring-line">
                <span className="text-xs font-medium text-ink-muted">{t.friends.play.lead}</span>
                <PlayingCard card={utspel.card} size="sm" />
                <span className="text-xs text-ink-soft">{t.friends.play.bySeat({ seat: t.bridge.seats[vridTillbaka(minStol)(utspel.seat)] })}</span>
              </div>
            )
          })()}
        </VaxUr>
      )}
    </>
  )

  /** Kontraktet i klartext: chip + ev. dubbling + spelföraren. */
  const kontraktInline = (contract: Contract | null) =>
    contract ? (
      <>
        <BidChip bid={`${contract.level}${STRAIN_CODE[contract.strain]}`} />
        {contract.doubled && <span className="text-sm font-bold text-rose-300">{contract.doubled}</span>}
        <span>{t.friends.play.bySeat({ seat: t.bridge.seats[contract.declarer] })}</span>
      </>
    ) : (
      <span>{t.friends.play.passedOut}</span>
    )

  /**
   * Uppvändningen (facit-/giv-klar-vyn): alla 52 kort på sina platser i
   * väderstrecken (ägarönskemål 2026-08-17, bekräftat 2026-09-24: "korten kvar
   * som de spelades"), genom SAMMA ram som spelfasen. Nord som färgkolumner,
   * Väst/Öst som högar på sina sidor, Syd som kortrad. Anpassar sig efter
   * skärmen med rena CSS-brytpunkter (sm: = 640 px, ingen mätning):
   *  • bred skärm: xl-korten (64×96) och kontraktsrutan i mitten där sticket låg;
   *  • telefon: samma geometri men KOMPAKT — lg-kort (48×64) med tätare
   *    överlapp (kolumner 24 px remsa, högar 16 px, kortraden 20 px), så att två
   *    högar med långa färger ryms bredvid varandra och en 7-kortsfärg i Nord
   *    inte spränger höjden; kontraktet + resultatet som en chip i toppbandet
   *    till vänster om hörnknapparna (mitten är för smal för en ruta).
   * `kort` = kompakt resultatrad för telefonchipen, `rad2` = raden under
   * kontraktet i den breda rutan.
   */
  const uppvandning = (
    hands: Record<Seat, Card[]>,
    ordning: Contract,
    contract: Contract | null,
    kort: ReactNode,
    rad2: ReactNode,
    /** Andra raden i telefonchipen (giv/ställning) — på bred skärm en textrad under listen. */
    chipRad2?: ReactNode,
  ) => {
    const vTill = vridTillbaka(minStol)
    // Ett stilla syntetiskt spelläge gör Nords kolumner oklickbara (turen är
    // aldrig Nords) — bara visning.
    const stillaLage: PlayState = {
      contract: ordning,
      trump: ordning.strain === 'NT' ? null : ordning.strain,
      hands: { N: [], E: [], S: [], W: [] },
      leader: 'S',
      toAct: 'S',
      currentTrick: [],
      completedTricks: [],
      tricksNS: 0,
      tricksEW: 0,
    }
    const nordKolumner = (kompakt: boolean) => (
      <SuitColumns
        hand={hands[vTill('N')]}
        contract={ordning}
        play={stillaLage}
        seat="N"
        onCardClick={() => {}}
        selectedSuit={null}
        kompakt={kompakt}
      />
    )
    const hog = (side: 'W' | 'E') => (
      <>
        <div className="sm:hidden">
          <SideDummyPiles hand={hands[vTill(side)]} contract={ordning} side={side} kompakt />
        </div>
        <div className="hidden sm:block">
          <SideDummyPiles hand={hands[vTill(side)]} contract={ordning} side={side} />
        </div>
      </>
    )
    return {
      nord: (
        <>
          {/* Telefon: toppbandet (chipen till vänster, hörnknapparna till höger;
              min-h så kolumnerna börjar under knapparna) + Nord kompakt. */}
          <div className="flex w-full flex-col items-center sm:hidden">
            <div className="flex min-h-[4.25rem] w-full items-start pr-12">
              <ListChip tone="vanner">
                <span className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-rose-50">
                  {kontraktInline(contract)}
                  {kort && <span className="font-normal text-rose-100/80">· {kort}</span>}
                  {chipRad2 && <span className="w-full text-xs font-normal text-rose-100/70">{chipRad2}</span>}
                </span>
              </ListChip>
            </div>
            {nordKolumner(true)}
          </div>
          <div className="hidden sm:flex">{nordKolumner(false)}</div>
        </>
      ),
      vast: hog('W'),
      mitt: (
        <div className="hidden min-w-0 max-w-full flex-col items-center gap-1 rounded-2xl bg-red-950/50 px-3 py-2 text-center ring-1 ring-rose-50/15 sm:flex">
          <p className="flex flex-wrap items-center justify-center gap-1.5 font-semibold text-rose-50">{kontraktInline(contract)}</p>
          {rad2}
        </div>
      ),
      ost: hog('E'),
      syd: (
        <>
          <div className="sm:hidden">
            <HandFan hand={hands[vTill('S')]} flat kompakt />
          </div>
          <div className="hidden sm:block">
            <HandFan hand={hands[vTill('S')]} flat />
          </div>
        </>
      ),
    }
  }

  /** Listens knappar vid uppvändningen: ägaren går vidare, de andra väntar. */
  const nastaGivKnapp = (text: string) =>
    (meta?.duArAgare ?? false) ? (
      <Button disabled={skickar} onClick={() => void gorDrag({ typ: 'nasta-giv' })}>
        {text}
      </Button>
    ) : (
      <ListChip tone="vanner">
        <span className="text-xs text-rose-100/80">{t.friends.play.ownerStartsNext}</span>
      </ListChip>
    )

  const rapporteraLank = (
    <p className="px-4 pb-1.5 text-center">
      <button
        type="button"
        onClick={() => setVisaRapport(true)}
        className="text-[11px] font-medium text-rose-100/60 underline underline-offset-2 hover:text-rose-100/80"
      >
        {t.friends.play.reportLink}
      </button>
    </p>
  )

  if (lage.bordKlar) {
    const st = lage.bordKlar.stallning
    const ni = minSida === 'NS' ? st.ns : st.ew
    const de = minSida === 'NS' ? st.ew : st.ns
    // Läge 1 (endast budgivning) har ingen poäng — genomgången är målet.
    const baraBudgivning = meta?.spelform === 'budgivning'
    const rubrik = baraBudgivning
      ? t.friends.play.allDealsReviewed
      : ni > de
        ? t.friends.play.youWon
        : ni < de
          ? t.friends.play.theyWon
          : t.friends.play.tie
    return (
      <Felt tone="vanner" className={`${rot} items-center justify-center`}>
        <div className="max-w-sm space-y-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            {baraBudgivning ? t.friends.play.biddingReviewed : t.friends.tableFinished}
          </p>
          <h1 className="text-3xl font-semibold text-rose-50">{rubrik}</h1>
          {!baraBudgivning && <p className="text-lg text-rose-100/80">{stallningRad(st)}</p>}
          <Button onClick={() => navigate('/spela-med-vanner')}>{t.friends.toLobby}</Button>
        </div>
      </Felt>
    )
  }

  // -------------------------------------------------------------------------
  // Budfasen.

  if (lage.fas === 'bud') {
    const minTur = aktuell && auktion.toAct === 'S'
    return (
      <Felt tone="vanner" className={rot}>
        <div className="px-2.5 pb-1 pt-[calc(0.625rem+env(safe-area-inset-top))]">
          <div className="relative mx-auto flex w-full max-w-md items-stretch gap-2">
            <CompassPanel
              dealer={auktion.dealer}
              board={lage.board}
              vulnerability={auktion.vulnerability}
              footer={givBadge}
            />
            <AuctionGrid
              calls={auktion.calls}
              dealer={auktion.dealer}
              vulnerability={auktion.vulnerability}
              activeSeat={aktuell ? auktion.toAct : null}
              explanations={bidHelp ? 'full' : 'minimal'}
              hiddenHands
              spelare={spelare}
            />
            {/* ⋮-menyn: i radflödet på mobil, hängd utanför kolumnen från sm:
                (samma kringflytande chrome som spelbordets budfas). */}
            <div className="shrink-0 sm:absolute sm:-right-11 sm:top-0">{meny}</div>
          </div>
        </div>
        {felRad}
        {vantarRad}
        {/* Budlådan – alltid synlig; otillåtna/inte-din-tur tonas ner. Vem som
            sitter var bor i ⋮-menyn (2026-09-24) så budfasen har exakt
            spelbordets placeringar. */}
        <div className="relative px-2.5 pb-1.5">
          <BiddingBox
            legal={minTur ? legalCalls(auktion.calls, 'S') : []}
            onBid={(bid) => void gorDrag({ typ: 'bud', bid })}
            recommendation={recommendation}
            history={auktion.calls}
            showHelp={bidHelp}
          />
          {/* "[Stol] tänker …": en bot är i tur och loggen står still — servern
              räknar (resonemangslagret, 2026-09-24) eller nästa hjärtslag driver. */}
          <TankerBricka
            tone="vanner"
            text={
              auktion.toAct && arBotStol(auktion.toAct) && (redo || skickar)
                ? t.friends.play.thinking({ seat: t.bridge.seats[vridTillbaka(minStol)(auktion.toAct)] })
                : null
            }
          />
        </div>
        <div className="mt-auto border-t border-rose-100/10 bg-red-950/25 px-2 pt-1.5 pb-[calc(0.25rem+env(safe-area-inset-bottom))]">
          {dinHand ? (
            <>
              {/* HCP-brickan — samma som spelbordets budfas (ägarönskemål
                  2026-08-17: se sina hp även vid vänner-bordet). */}
              <div className="relative mx-auto w-full max-w-md">
                <div className="absolute -top-4 right-0 z-10 rounded-md bg-red-950/80 px-2 py-0.5 text-xs font-semibold text-white ring-1 ring-gold-400/25">
                  HCP {hcp(dinHand)}
                </div>
              </div>
              <HandFan hand={dinHand} flat />
            </>
          ) : (
            <p className="py-6 text-center text-sm text-rose-100/60">{t.friends.play.loadingHand}</p>
          )}
        </div>
        {narvaroOverlagg}
        {avslutaDialog}
      </Felt>
    )
  }

  // -------------------------------------------------------------------------
  // Läge 1 (endast budgivning, 4D): facit-genomgången — alla händer vänds upp
  // på bordet och mitten visar er budgivning sida vid sida med motorns
  // kanoniska linje ("så här bjuder 2/1-boken"). Ägaren går vidare.

  if (lage.fas === 'klar' && lage.facit) {
    const facit = lage.facit
    const v = vridStol(minStol)
    const sista = lage.giv >= givar
    const spelad = annoteraSystemiskt(auktion.calls)
    const linje = annoteraSystemiskt(facit.systemlinje.map((c) => ({ seat: v(c.seat), bid: c.bid })))
    const sammaLinje =
      spelad.length === linje.length &&
      spelad.every((c, i) => c.bid === linje[i].bid && c.seat === linje[i].seat)
    // Suitordningen i sidohögarna: trumfen först när det finns ett kontrakt.
    const ordning: Contract = facit.contract
      ? { ...facit.contract, declarer: vridStolLabel(facit.contract.declarer, minStol) }
      : { declarer: 'S', strain: 'NT', level: 1 }
    const hander = uppvandning(
      facit.hands,
      ordning,
      facit.contract,
      sammaLinje ? t.friends.play.likeBookShort : t.friends.play.compareBelowShort,
      <p className="text-xs text-rose-100/80">{sammaLinje ? t.friends.play.likeBook : t.friends.play.compareBelow}</p>,
      t.friends.play.dealBiddingDone({ giv: lage.giv, givar }),
    )
    return (
      <SpelbordRam
        tone="vanner"
        horn={horn}
        overlays={overlaysFor(null)}
        nord={hander.nord}
        vast={hander.vast}
        mitt={hander.mitt}
        ost={hander.ost}
        board={lage.board}
        vulnerability={auktion.vulnerability}
        list={nastaGivKnapp(sista ? t.friends.play.finishReview : t.friends.play.nextDeal)}
        underList={
          <>
            {felRad}
            {vantarRad}
            {/* Jämförelsen: er budgivning sida vid sida med motorns linje — som
                en rad UNDER listen (full bredd), aldrig inklämd mellan högarna. */}
            <div className="mx-auto mb-1.5 flex w-full max-w-sm flex-col gap-2 rounded-2xl bg-red-950/50 p-3 ring-1 ring-rose-50/15">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-100/60">{t.friends.play.yourBidding}</p>
              <AuctionGrid calls={spelad} dealer={auktion.dealer} vulnerability={auktion.vulnerability} explanations="full" dense />
              {sammaLinje ? (
                <p className="text-center text-xs font-medium text-gold-200">{t.friends.play.exactlyLikeBook}</p>
              ) : (
                <>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-100/60">{t.friends.play.engineLine}</p>
                  <AuctionGrid calls={linje} dealer={auktion.dealer} vulnerability={auktion.vulnerability} explanations="full" dense />
                </>
              )}
            </div>
            <p className="hidden px-4 pb-1 text-center text-xs text-rose-50/90 sm:block">
              {t.friends.play.dealBiddingDone({ giv: lage.giv, givar })}
            </p>
            {rapporteraLank}
          </>
        }
        syd={hander.syd}
        efter={
          <>
            {narvaroOverlagg}
            {avslutaDialog}
          </>
        }
      />
    )
  }

  // -------------------------------------------------------------------------
  // Giv klar: alla 52 kort vänds upp PÅ BORDET (ägarönskemål 2026-08-17 —
  // ingen egen vy, ingen stickredovisning: 13 kort per väderstreck på sina
  // platser). Resultatet ligger i mitten där sticket annars låg, och BARA
  // ägaren startar nästa giv. Även utpassade givar landar här (giv-klar med
  // passadUt från servern).

  if (lage.fas === 'klar' && lage.klar) {
    const klar = lage.klar
    const genomgang = byggBordGenomgang(lage, kod)
    if (visaGenomgang && genomgang) {
      // Genomgången ritar given i VERKLIGA stolar (Nord uppe) — lagret nollställs.
      return (
        <VerkligaStolar>
          <BordGenomgang
            genomgang={genomgang}
            stolar={stolar}
            givNr={lage.giv}
            givar={givar}
            minStol={minStol}
            onBack={() => setVisaGenomgang(false)}
          />
        </VerkligaStolar>
      )
    }
    const sista = lage.giv >= givar
    const poang = minSida === 'NS' ? klar.nsScore : -klar.nsScore
    // Suitordningen i sidohögarna: trumfen först när det finns ett kontrakt.
    const ordning: Contract = klar.contract
      ? { ...klar.contract, declarer: vridStolLabel(klar.contract.declarer, minStol) }
      : { declarer: 'S', strain: 'NT', level: 1 }
    const kontrakt = klar.passadUt ? null : klar.contract
    const resultat = kontrakt ? t.friends.play.result({ tricks: klar.declarerTricks, poang }) : null
    const hander = uppvandning(
      klar.hands,
      ordning,
      kontrakt,
      resultat,
      resultat ? <p className="text-sm text-rose-100/80">{resultat}</p> : null,
      t.friends.play.dealStanding({ giv: lage.giv, givar, standing: stallningRad(klar.stallning) }),
    )
    return (
      <SpelbordRam
        tone="vanner"
        horn={horn}
        overlays={overlaysFor(null)}
        nord={hander.nord}
        vast={hander.vast}
        mitt={hander.mitt}
        ost={hander.ost}
        board={lage.board}
        vulnerability={auktion.vulnerability}
        list={
          <>
            {nastaGivKnapp(sista ? t.friends.play.seeFinalResult : t.friends.play.nextDeal)}
            {genomgang && (
              <button type="button" onClick={() => setVisaGenomgang(true)} className={listKnappKlass('vanner')}>
                {t.friends.play.reviewDeal}
              </button>
            )}
          </>
        }
        underList={
          <>
            {felRad}
            {vantarRad}
            {klar.claim && (
              <p className="px-4 pb-1.5 text-center text-xs text-rose-100/75">
                {t.friends.play.claimDone({ total: klar.claim.total })}
              </p>
            )}
            {klar.dd && kontrakt && (
              <DdFacitRad dd={klar.dd} contract={kontrakt} declarerTricks={klar.declarerTricks} className="px-4 pb-1.5 text-center text-xs" />
            )}
            <p className="hidden px-4 pb-1 text-center text-xs text-rose-50/90 sm:block">
              {t.friends.play.dealStanding({ giv: lage.giv, givar, standing: stallningRad(klar.stallning) })}
            </p>
            {rapporteraLank}
          </>
        }
        syd={hander.syd}
        efter={
          <>
            {narvaroOverlagg}
            {avslutaDialog}
          </>
        }
      />
    )
  }

  // -------------------------------------------------------------------------
  // Spelfasen.

  const st = spel!.state
  const dummyV = spel!.dummy
  const trakarlUppe = lage.trakarl !== null
  const jagArDummy = trakarlUppe && dummyV === 'S'
  // "Hoppa till resultat" (ägaridé 2026-08-18): är jag ENDA människan och sitter
  // som träkarl så spelar bara bottar — hela given ligger redan färdig i loggen,
  // och den som inte vill se den ritas upp kan hoppa direkt till resultatet.
  // Bara ett vy-hopp (harOspeladLogg = det finns kvar att avtäcka).
  const enbartJagKvar = stolar.filter((s) => s.typ === 'manniska').length === 1
  const kanHoppaTillResultat = jagArDummy && enbartJagKvar && harOspeladLogg

  function klick(seatV: Seat) {
    return (c: Card) => {
      // `redo` i stället för `aktuell`: ett klick mitt i sticksvepet hoppar
      // över svepet och agerar direkt ("korten fastnar"-fyndet 2026-08-17).
      // Medan claim-frågan väntar på svar ligger korten stilla (servern avvisar
      // ändå kortdrag då — spärren här sparar spelaren felraden).
      if (!redo || !spel || claimAktiv) return
      if (sweep) hoppaOverSvep()
      const s = spel.state
      if (s.toAct !== seatV) return
      const agerandeV = trakarlUppe && s.toAct === dummyV ? s.contract.declarer : s.toAct
      if (agerandeV !== 'S') return
      const legal = legalCards(s, seatV)
      if (!legal.some((x) => sameCard(x, c))) return
      // Två tryck gäller alltid, även för ett ensamt lagligt kort (ägarbeslut
      // 2026-09-13: ett-trycks-genvägen gav feltryck) — samma regel som i
      // usePlayTable.onCardClick.
      if (selectedSuit === c.suit) {
        setSelectedSuit(null)
        if (ljud) vibrera() // kvitto i fingret (etapp D) — följer ljudvalet
        void gorDrag({ typ: 'kort', card: c })
      } else {
        setSelectedSuit(c.suit)
      }
    }
  }

  const kontraktText = `${st.contract.level}${STRAIN_CODE[st.contract.strain]}`
  const agerandeV = trakarlUppe && st.toAct === dummyV ? st.contract.declarer : st.toAct
  // Bot-hjärnan räknar: en bot (eller en pausad/borta människa som boten
  // spelar för) är i tur och vyn har hunnit ikapp loggen → servern arbetar
  // eller nästa hjärtslag driver. Ljuskäglan pulserar, som på spelbordet.
  const botRaknar = !isComplete(st) && arBotStol(agerandeV) && (redo || skickar)
  const behover = st.contract.level + 6

  const overlays = overlaysFor(st)

  // Nord-zonen: träkarlen som färgkolumner NÄR den sitter där — dolda händer
  // visas inte alls (spelbordets regel). Partnerns hand är dold vid vänner-
  // bordet även när partnern spelför: hen spelar sina kort själv.
  // Undantaget (förslag #199): är JAG träkarl ser jag spelförarens kort i Nord
  // — stilla, inget är klickbart (spelföraren spelar själv).
  const nord = trakarlUppe && dummyV === 'N' ? (
    <SuitColumns
      hand={st.hands.N}
      contract={st.contract}
      play={st}
      seat="N"
      onCardClick={klick('N')}
      selectedSuit={selectedSuit}
      onDeselect={() => setSelectedSuit(null)}
      tone="vanner"
      registerCardEl={registerCardEl}
    />
  ) : jagArDummy && st.hands.N.length > 0 ? (
    <SuitColumns
      hand={st.hands.N}
      contract={st.contract}
      play={{ ...st, toAct: 'S' }}
      seat="N"
      onCardClick={() => {}}
      selectedSuit={null}
      tat
      tone="vanner"
      registerCardEl={registerCardEl}
    />
  ) : (
    false
  )

  // Tyck till #200: den som gör anspråk på stick visar sina återstående kort —
  // uppvända på hens egen plats, som när man lägger upp korten vid bordet, och
  // de ligger kvar resten av given, också efter ett nej (ägarbeslut 2026-12-26).
  // (Är jag träkarl ligger de redan i Nord, #199.)
  const spelforarenV = st.contract.declarer
  const visaSpelforaren = (sida: 'W' | 'E') =>
    !!lage.claim && spelforarenV === sida && st.hands[sida].length > 0 && (
      <div className="contents" data-spelforarens-kort={sida}>
        <SideDummyPiles hand={st.hands[sida]} contract={st.contract} side={sida} registerCardEl={registerCardEl} />
      </div>
    )

  const mitt = (
    <TrickCenterLive
      play={st}
      thinking={botRaknar}
      sweep={sweep}
      flight={flight}
      wasFlown={wasFlown}
      onSkipSweep={gaVidareSvep}
      onCardClick={() => {}}
      hasReason={() => false}
      spelare={spelare}
    />
  )

  // Svarta listen: kontraktet + sticken (Ni/De i min synvinkel) + giv och
  // ställning; "Hoppa till resultat" står där spelbordet har Facit-knappen.
  const list = (
    <>
      <ListChip tone="vanner">
        <BidChip bid={kontraktText} />
        {st.contract.doubled && <span className="text-sm font-bold text-red-400">{st.contract.doubled}</span>}
        <span className="text-xs text-rose-100/70">{t.friends.play.bySeat({ seat: t.bridge.seats[vridTillbaka(minStol)(st.contract.declarer)] })}</span>
        {/* key = antal stick → pulsen spelas om per bokfört stick (etapp C). */}
        <span
          key={st.tricksNS + st.tricksEW}
          className={`text-sm font-semibold text-rose-50 ${
            st.completedTricks.length === 0
              ? ''
              : side(st.completedTricks[st.completedTricks.length - 1].winner) === 'NS'
                ? 'stick-puls-vi'
                : 'stick-puls-de'
          }`}
        >
          {t.friends.play.tricks({ ni: st.tricksNS, de: st.tricksEW })}
        </span>
        <span className="text-xs text-rose-100/55">{t.friends.play.target({ n: behover })}</span>
      </ListChip>
      <span className={`rounded-lg ${RAM_TON.vanner.chip} px-2.5 py-1 text-xs font-semibold text-rose-50 ring-1 ring-gold-400/25`}>
        {t.friends.play.dealShort({ giv: lage.giv, givar, standing: stallningRad(lage.stallning) })}
      </span>
      {kanHoppaTillResultat && (
        <button type="button" onClick={hoppaTillResultat} className={listKnappKlass('vanner')}>
          {t.friends.play.skipToResult}
        </button>
      )}
    </>
  )

  // Textraderna under listen: fel, claimen som väntar på svar, min väntande
  // begäran och träkarlsbeskedet — samma zon som spelbordets facit/förklaring.
  const underList = (
    <>
      {felRad}
      {claimRad}
      {vantarRad}
      {jagArDummy && (
        <p className="px-4 pb-1.5 text-center text-xs text-rose-50/90">
          {t.friends.play.youAreDummy}
        </p>
      )}
    </>
  )

  // Syd: din hand — klickbar när du styr den, stilla om du är träkarl.
  // Träkarlen ritas som färgkolumner precis som Nord-träkarlen (kortregeln,
  // ägarbeslut 2026-09-15). Spelläget vrids så turen aldrig är Syds: partnern
  // (spelföraren) spelar korten, inget får bli klickbart.
  const syd = (
    <>
      {jagArDummy ? (
        <SuitColumns
          hand={st.hands.S}
          contract={st.contract}
          play={{ ...st, toAct: st.contract.declarer }}
          seat="S"
          onCardClick={() => {}}
          selectedSuit={null}
          tat
          registerCardEl={registerCardEl}
        />
      ) : (
        <SouthFan
          hand={st.hands.S}
          contract={st.contract}
          play={st}
          onCardClick={klick('S')}
          selectedSuit={selectedSuit}
          onDeselect={() => setSelectedSuit(null)}
          tone="vanner"
          registerCardEl={registerCardEl}
        />
      )}
    </>
  )

  const efter = (
    <>
      {/* Kortflygningen (2026-09-24, samma som spelbordet): klonen som flyger
          hand → stickmitten. */}
      <FlightLayer flight={flight} speed={tempoVal} targetsKey={sweep ? 'svep' : String(st.currentTrick.length)} onDone={endFlight} />
      {/* Claim-dialogen — tävlingens egen (ClaimDialog), oförändrad: sidans
          TOTALA stick i given. Servern räknar i återstående stick, så de redan
          vunna dras ifrån. */}
      {visaClaimVal && kanClaima && (
        <ClaimDialog
          won={st.tricksNS}
          remaining={stickKvar}
          needed={behover}
          message={null}
          onClaim={(total) => {
            setVisaClaimVal(false)
            setSelectedSuit(null)
            void gorDrag({ typ: 'claim', antal: total - st.tricksNS })
          }}
          onClose={() => setVisaClaimVal(false)}
        />
      )}
      {narvaroOverlagg}
      {avslutaDialog}
    </>
  )

  return (
    <SpelbordRam
      onFriDuk={() => setSelectedSuit(null)}
      tone="vanner"
      horn={horn}
      overlays={overlays}
      nord={nord}
      vast={
        trakarlUppe && dummyV === 'W' ? (
          <SideDummyPiles hand={st.hands.W} contract={st.contract} side="W" registerCardEl={registerCardEl} />
        ) : (
          visaSpelforaren('W')
        )
      }
      mitt={mitt}
      ost={
        trakarlUppe && dummyV === 'E' ? (
          <SideDummyPiles hand={st.hands.E} contract={st.contract} side="E" registerCardEl={registerCardEl} />
        ) : (
          visaSpelforaren('E')
        )
      }
      board={lage.board}
      vulnerability={auktion.vulnerability}
      list={list}
      underList={underList}
      syd={syd}
      efter={efter}
    />
  )
}

/** Spelförarens VISUELLA stol i uppvändningen (högarnas färgordning):
 *  klar.contract är i verkliga stolar. Används inte för text. */
function vridStolLabel(declarerVerklig: Seat, minStol: Seat): Seat {
  const ORDER: Seat[] = ['N', 'E', 'S', 'W']
  const shift = (2 - ORDER.indexOf(minStol) + 4) % 4
  return ORDER[(ORDER.indexOf(declarerVerklig) + shift) % 4]
}
