// Delade småbitar för Spela kort-sidan (budfas + spelfas). Ren hjälpkod utan
// eget tillstånd — allt tillstånd bor i useGame/usePlayTable.

import type { Card, Seat } from '../../types/bridge'
import { SuitSymbol } from '../../components/SuitSymbol'
import {
  isComplete,
  legalCards,
  side,
  type Contract,
  type PlayState,
  type Trick,
} from '../../lib/engine/play'
import { SPEED_FACTOR, type PlaySpeed } from './tempo'
import { Byt } from '../../components/Byt'
import { useT } from '../../i18n/hooks'

/** Sticksvepet (etapp 2 + stickväntan 2026-09-14): 'hold' = korten ligger kvar
 *  med vinnarglow i sweepHold (boten leder nästa stick), 'vanta' = korten ligger
 *  kvar tills DU trycker (du leder nästa; `hint` tänds efter sweepHint och visar
 *  den pekande handen), 'slide' = alla fyra sveps mot vinnarens sida.
 *  null = inget svep. */
export type Sweep = {
  trick: Trick
  phase: 'hold' | 'vanta' | 'slide'
  /** 'vanta': handen är tänd (efter sweepHint). */
  hint?: boolean
  /** 'hold': bot-pausens längd (SWEEP_HOLD vid valt tempo) — ringen runt
   *  högen fylls exakt så länge, sedan sveps sticket. */
  holdMs?: number
}

/** Spelar ägaren (Syd) den här platsen? Vi spelar = både N och S; vi försvarar = bara S. */
export function controls(contract: Contract, seat: Seat): boolean {
  return side(contract.declarer) === 'NS' ? side(seat) === 'NS' : seat === 'S'
}

/** Svepets startfas när ett stick just blivit klart (stickväntan, ägarbeslut
 *  2026-09-14: "sticket försvann för snabbt — det ska ligga kvar tills
 *  spelföraren är redo"). Leder DU nästa stick (vinnaren är en plats du styr)
 *  väntar sticket på ditt tryck ('vanta'); annars ligger det kvar sin tid och
 *  sveps ('hold'). Sista sticket har ingen nästa ledare → 'hold', så resultatet
 *  kommer av sig självt. */
export function svepStartFas(contract: Contract, winner: Seat, sistaSticket: boolean): 'hold' | 'vanta' {
  if (sistaSticket) return 'hold'
  return controls(contract, winner) ? 'vanta' : 'hold'
}

export function sameCard(a: Card, b: Card) {
  return a.suit === b.suit && a.rank === b.rank
}

/** Ett kort som text: valör + färgsymbol (t.ex. "K♥"), för "Varför?"-raden. */
export function CardLabel({ card }: { card: Card }) {
  return (
    <span className="whitespace-nowrap font-semibold">
      {card.rank}
      <SuitSymbol suit={card.suit} />
    </span>
  )
}

export const STRAIN_CODE: Record<string, string> = {
  clubs: 'C',
  diamonds: 'D',
  hearts: 'H',
  spades: 'S',
  NT: 'NT',
}

/** Spelat kort glider in från spelarens håll (animationsklasserna i index.css). */
export const CARD_IN: Record<Seat, string> = {
  N: 'card-in-n',
  S: 'card-in-s',
  W: 'card-in-w',
  E: 'card-in-e',
}

/** Sticket sveps MOT VINNARENS sida (animationsklasserna i index.css). */
export const SWEEP_OUT: Record<Seat, string> = {
  N: 'trick-sweep-n',
  S: 'trick-sweep-s',
  W: 'trick-sweep-w',
  E: 'trick-sweep-e',
}

/** Får platsen spela just nu, styrd av dig? (för klickbarhet + markering) */
export function turnInfo(play: PlayState, contract: Contract, seat: Seat) {
  const myTurn = play.toAct === seat && controls(contract, seat) && !isComplete(play)
  const legal = myTurn ? legalCards(play, seat) : []
  return { myTurn, legalSet: new Set(legal.map((c) => `${c.suit}${c.rank}`)) }
}

/** En På/Av-rad i ⋮-menyn (Auto Claim, Budstöd, Ljud …) — samma radmönster
 *  överallt så menyerna ser likadana ut i bud- och spelfasen. */
export function MenuToggleRow({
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
  const t = useT()
  return (
    <div className="mt-2 flex items-center justify-between rounded-lg bg-panel-2 px-2.5 py-1.5">
      <span className="text-xs font-medium text-ink-soft">
        {label} <span className="text-ink-faint">({hint})</span>
      </span>
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        className={`focus-ring rounded-full px-3 py-0.5 text-xs font-bold ${
          on ? 'bg-emerald-600 text-white' : 'bg-panel-2 text-ink-muted ring-1 ring-line'
        }`}
      >
        <Byt nyckel={on ? 'pa' : 'av'} slag="text">{on ? t.table.common.on : t.table.common.off}</Byt>
      </button>
    </div>
  )
}

/** Temporaden i ⋮-menyn: Lugn/Normal/Snabb (ägarbeslut 2026-07-28). Skalar
 *  botpauser och animationslängder via tempo.ts + --motion-scale. */
export function MenuTempoRow({
  speed,
  onChange,
}: {
  speed: PlaySpeed
  onChange: (next: PlaySpeed) => void
}) {
  const t = useT()
  const labels = t.settings.speedOptions
  return (
    <div className="mt-2 flex items-center justify-between rounded-lg bg-panel-2 px-2.5 py-1.5">
      <span className="text-xs font-medium text-ink-soft">{t.settings.speed}</span>
      <div className="flex gap-1">
        {(Object.keys(SPEED_FACTOR) as PlaySpeed[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            aria-label={t.table.common.speedAria({ speed: labels[s] })}
            className={`focus-ring rounded-full px-2 py-0.5 text-xs font-bold ${
              speed === s ? 'bg-emerald-600 text-white' : 'bg-panel-2 text-ink-muted ring-1 ring-line'
            }`}
          >
            {labels[s]}
          </button>
        ))}
      </div>
    </div>
  )
}
