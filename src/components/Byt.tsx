import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { kanAnimera } from '../lib/vaxUr'

/**
 * Mjukt byte på plats (övergångar tips 3, NU UI/UX 2026-12-04, "crossfade
 * icons with blur"): när `nyckel` ändras tonar det gamla innehållet ut med
 * blur medan det nya tonar in — ☰/✕, ☀️/🌙, På/Av, "Länk kopierad ✓".
 * Båda ligger i SAMMA rutnätscell (inline-grid) så inget hoppar under bytet.
 *
 *  - Första visningen animeras aldrig (bara riktiga byten).
 *  - Utan WAAPI (jsdom/äldre webbläsare) eller med minskad rörelse: vanligt
 *    byte, ingen gammal nod ligger kvar (samma grind som A/D, `kanAnimera`).
 *  - `slag="text"` för etiketter: mindre skalning än för ikoner.
 */
const UT_MAX_MS = 500

export function Byt({
  nyckel,
  children,
  slag = 'ikon',
  className = '',
}: {
  nyckel: string
  children: ReactNode
  slag?: 'ikon' | 'text'
  className?: string
}) {
  const senast = useRef<{ nyckel: string; innehall: ReactNode }>({ nyckel, innehall: children })
  const [ut, setUt] = useState<{ id: number; innehall: ReactNode } | null>(null)
  const [harBytt, setHarBytt] = useState(false)
  const idRef = useRef(0)

  useLayoutEffect(() => {
    const forra = senast.current
    senast.current = { nyckel, innehall: children }
    if (forra.nyckel === nyckel) return
    if (!kanAnimera()) {
      setUt(null)
      return
    }
    const id = ++idRef.current
    setHarBytt(true)
    setUt({ id, innehall: forra.innehall })
    // Reservutgång om animationend aldrig kommer (fliken i bakgrunden e.d.).
    const t = window.setTimeout(() => setUt((u) => (u?.id === id ? null : u)), UT_MAX_MS)
    return () => window.clearTimeout(t)
    // children läses bara som "senaste innehåll" när nyckeln byts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nyckel])

  // Håll "senaste innehåll" färskt även när innehållet ändras utan nyckelbyte.
  senast.current.innehall = senast.current.nyckel === nyckel ? children : senast.current.innehall

  return (
    <span className={`inline-grid ${className}`}>
      {ut && (
        <span
          key={`ut-${ut.id}`}
          aria-hidden="true"
          className={`[grid-area:1/1] ${slag === 'text' ? 'byt-ut-text' : 'byt-ut'}`}
          onAnimationEnd={() => setUt((u) => (u?.id === ut.id ? null : u))}
        >
          {ut.innehall}
        </span>
      )}
      <span
        key={nyckel}
        className={`[grid-area:1/1] ${harBytt ? (slag === 'text' ? 'byt-in-text' : 'byt-in') : ''}`}
      >
        {children}
      </span>
    </span>
  )
}
