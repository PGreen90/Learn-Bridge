import type { CSSProperties, Ref } from 'react'
import type { Card, Suit } from '../types/bridge'
import { SUIT_TEXT } from '../lib/suitColors'
import { BrandMark } from './BrandMark'

const SYMBOL: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
}

const ingenting = () => {}

type Size ='sm' | 'smPlus' | 'md' | 'lg' | 'xl'

// Mått per storlek: [bredd, höjd, valör-text, mitt-symbol, ess-symbol].
// Esset får en större mittsymbol – som i en riktig kortlek.
// `md` (spelarens egen hand) är STÖRRE på mobil och krymper till sitt vanliga
// mått från `sm:`-brytpunkten (≥640 px) och uppåt – lättare att träffa på telefon
// (ägarbeslut 2026-07-07), oförändrad på desktop.
const SIZES: Record<Size, { box: string; rank: string; pip: string; acePip: string }> = {
  sm: { box: 'w-7 h-10 rounded', rank: 'text-[10px]', pip: 'text-sm', acePip: 'text-base' },
  // `smPlus` = träkarlen + sidostaplarna (Ö/V/N): större på mobil (som `md` på
  // desktop, 40×56) men krymper till vanligt `sm` (28×40) från `sm:` och uppåt.
  // Ägarbeslut 2026-07-07: dessa var för små att läsa på telefon.
  smPlus: {
    box: 'w-12 h-16 rounded-md sm:w-7 sm:h-10 sm:rounded',
    rank: 'text-sm sm:text-[10px]',
    pip: 'text-2xl sm:text-sm',
    acePip: 'text-3xl sm:text-base',
  },
  md: {
    box: 'w-14 h-20 rounded-md sm:w-10 sm:h-14',
    rank: 'text-base sm:text-xs',
    pip: 'text-3xl sm:text-xl',
    acePip: 'text-4xl sm:text-2xl',
  },
  // `xl` = HÄNDERNAS kort på spelbordet OCH i omspelningen (Syd, Nord och
  // V/Ö-högarna/staplarna) — FAST 64×96 i alla vyer och på alla skärmbredder
  // (ägarbeslut 2026-08-02: en fast storlek oavsett vy och väderstreck;
  // 2:3-proportionen ligger närmast ett riktigt bridgekort, ~0,64). Krymper
  // INTE på desktop. Omspelningen följer regeln sedan 2026-08-12.
  xl: {
    box: 'w-16 h-24 rounded-lg',
    rank: 'text-lg',
    pip: 'text-4xl',
    acePip: 'text-5xl',
  },
  // `lg` = sticket i mitten (stickhögen): FAST 48×64 på alla skärmbredder
  // (ägarbeslut 2026-08-02) så 25 %-överlappet i högen stämmer överallt.
  lg: { box: 'w-12 h-16 rounded-md', rank: 'text-sm', pip: 'text-2xl', acePip: 'text-3xl' },
}

interface Props {
  /** Kortet som visas. Utelämnas (eller faceDown) → baksida. */
  card?: Card
  faceDown?: boolean
  size?: Size
  /** Får spelas just nu: grön ram + hover, klickbart. */
  playable?: boolean
  /** Spelbart kort men inte lagligt just nu: nedtonat. */
  dimmed?: boolean
  /** Kortet du tryckte på när färgen valdes (tvåtrycksspelet): guldkant —
   *  nästa tryck på det spelar det (etapp B, 2026-11-15). */
  vald?: boolean
  /** Rita inte den stora mittsymbolen — för kort som är TÄCKTA i den täta
   *  kolumnen (träkarlens vy, 2026-12-26), där bara hörnindexet syns och
   *  mittsymbolens topp annars sticker fram som en flik. */
  utanMitt?: boolean
  onClick?: () => void
  className?: string
  /** Inline-stil, t.ex. animationDelay för utdelningskaskaden. */
  style?: CSSProperties
  /** Ref till kortets rot-element (React 19: vanlig prop). Kortflygningen
   *  mäter källkortets läge härifrån innan kortet spelas. */
  ref?: Ref<HTMLElement>
}

/**
 * Ett spelkort som ser ut som ett riktigt kort: valör + färgsymbol i hörnet
 * och en stor symbol i mitten. Återanvänds i handen, träkarlen och mitten.
 * Med `faceDown` visas en baksida. Byggsten för hela bordet (Synrey-känsla).
 */
export function PlayingCard({
  card,
  faceDown = false,
  size = 'md',
  playable = false,
  dimmed = false,
  vald = false,
  utanMitt = false,
  onClick,
  className = '',
  style,
  ref,
}: Props) {
  const s = SIZES[size]
  // Tunn 1px-ram runt varje kort → luftig separation mellan korten. Svart med
  // låg opacitet (läser som mjuk grå, inte hård linje).
  // Ägarbeslut 2026-07-06, ersätter det ramfria beslutet 2026-07-03.
  const base = `${s.box} shrink-0 select-none transition-all border border-black/20`

  if (faceDown || !card) {
    // RebidZ-baksidan: vit kortram, mörk smaragdpanel med guldram + rutmönster,
    // och brandens guldspader som MONOGRAM i mitten (faceliften 2026-08-02,
    // "klubbtrycket") — samma spader som logotypen, så baksidan bär varumärket.
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        aria-hidden
        data-kort
        className={`${base} relative bg-white shadow-sm ${className}`}
        style={style}
      >
        <div
          className="absolute inset-[3px] flex items-center justify-center rounded-[3px] ring-1 ring-inset ring-gold-400/50"
          style={{
            background:
              'repeating-linear-gradient(45deg, rgba(255,255,255,.07) 0 2px, transparent 2px 6px), ' +
              'repeating-linear-gradient(-45deg, rgba(255,255,255,.07) 0 2px, transparent 2px 6px), ' +
              'linear-gradient(135deg, #047857 0%, #065f46 55%, #022c22 100%)',
          }}
        >
          <BrandMark bare className="h-1/2 w-1/2 opacity-90" />
        </div>
      </div>
    )
  }

  // Fyrfärgslek: ♠ svart, ♥ röd, ♦ orange, ♣ grön.
  const ink = SUIT_TEXT[card.suit]
  const pip = card.rank === 'A' ? s.acePip : s.pip
  const corner = (
    <div
      className={`flex flex-col items-center leading-none ${ink} ${s.rank} font-display font-bold`}
    >
      <span>{card.rank}</span>
      <span>{SYMBOL[card.suit]}</span>
    </div>
  )

  // Hörnindex i BÅDA hörnen på diagonalen — uppe till vänster rättvänt och
  // nere till höger UPP-OCH-NER, som på ett riktigt spelkort (ägarbeslut
  // 2026-08-02; ersätter gamla "ETT hörnindex"-beslutet). Mittsymbolen är nu
  // symmetriskt centrerad — den gamla diagonalknuffen bort från ensamhörnet
  // behövs inte när hörnen är spegellika. Vridna kort (V/Ö-högarna) får
  // automatiskt ett läsbart index i den synliga remsan åt BÅDA håll, så det
  // gamla mirrorCorners-läget är borttaget.
  const inner = (
    <>
      <div className="absolute top-0.5 left-0.5">{corner}</div>
      <div className="absolute bottom-0.5 right-0.5 rotate-180">{corner}</div>
      {!utanMitt && <div className={`${pip} ${ink} leading-none`}>{SYMBOL[card.suit]}</div>}
    </>
  )

  // Framsidan: svag lodrät gradient (vit → ljusgrå) ger korten "papperskänsla".
  // Ramen sätts på `base` (tunn svart 1px); spelbarhet syns genom att ospelbara
  // kort tonas ner, inte genom en grön ring.
  const face = 'bg-gradient-to-b from-white to-slate-100'
  // Ospelbara kort tonas MILT (70 %, etapp B 2026-11-15; var 50 %) — de ska gå
  // att läsa när man planerar spelet. Spelbara kort trycks ner en aning vid
  // tryck (active) så även ett finger utan hover får kvitto på att trycket tog.
  const look = playable
    ? `${face} shadow-md z-0 hover:-translate-y-2 hover:shadow-lg hover:z-20 active:scale-95 active:brightness-95 cursor-pointer`
    : dimmed
      ? `${face} opacity-70`
      : `${face} shadow-sm`
  // Guldkanten ensam — ev. lyft lägger handen till via className (kortraden
  // lyfter; träkarlens kolumner gör det inte, där skulle kortet täcka nästa).
  const valdLook = vald ? 'ring-2 ring-gold-400' : ''

  const cls = `${base} ${look} ${valdLook} relative flex items-center justify-center ${className}`

  if (onClick && playable) {
    return (
      // data-spelbart: tangentbordsstyrningen på bordet (granskningsputsen
      // 2026-08-03, fynd #21) hittar de spelbara korten via attributet —
      // ←/→ flyttar fokus mellan dem (Play.tsx), Enter är knappens vanliga
      // klick. Guldringen visas bara vid tangentbordsfokus (focus-visible).
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        data-spelbart
        data-kort
        data-vald={vald || undefined}
        onClick={onClick}
        // Tom lyssnare: iOS Safari visar :active på tryck bara om elementet
        // har en touch-lyssnare.
        onTouchStart={ingenting}
        className={`${cls} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:-translate-y-2 focus-visible:z-20`}
        style={style}
      >
        {inner}
      </button>
    )
  }
  return <div ref={ref as Ref<HTMLDivElement>} data-kort className={cls} style={style}>{inner}</div>
}
