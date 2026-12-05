// Motspelsträningen — ett tema (NU 2026-12-05). En giv i taget: motorn har
// delat, bjudit och spelat fram till Syds kort i temats läge
// (engine/speltraning.ts). Du väljer ditt kort och får veta vilket kort rebidz
// lägger och varför. Samma sida för alla teman: utspel (träkarlen dold),
// markeringar och läsningen av partnerns kort.
//
// Tre utfall (ägarbeslut 2026-12-04): rätt kort · rätt budskap, se kortvalet ·
// fel. Formen över tid (procenten i temalistan) räknar bara rätt kort.
// Nästa giv räknas fram medan du läser facit, så "Nästa giv" går direkt.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AuctionGrid } from '../components/AuctionGrid'
import { Button } from '../components/Button'
import { FelrapportDialog } from '../components/FelrapportDialog'
import { Felt } from '../components/Felt'
import { HandFan } from '../components/HandFan'
import { Panel } from '../components/Panel'
import { PlayingCard } from '../components/PlayingCard'
import { SuitText } from '../components/SuitText'
import { loadTraningslogg, sparaTraningssvar } from '../lib/backend'
import { SEAT_LABEL } from '../lib/bidding'
import { REPORT_CATEGORIES } from '../lib/felrapport'
import { hcp } from '../lib/engine/hand'
import { dummyOf, legalCards, type Contract } from '../lib/engine/play'
import { HAND_SUITS } from '../lib/cardLayout'
import {
  bedomKort,
  speltraningsgiv,
  speltraningstema,
  type Betyg,
  type Speltraningstema,
  type Speluppgift,
} from '../lib/engine/speltraning'
import { handText } from '../lib/handText'
import type { Card, Seat, Suit } from '../types/bridge'
import { motspelLogg } from './Motspel'

export function MotspelTema() {
  const { themeId = '' } = useParams()
  const tema = speltraningstema(themeId)
  if (!tema) {
    return (
      <Panel>
        <p className="text-ink-soft">Temat hittades inte.</p>
        <Link to="/motspel" className="text-accent underline">
          Tillbaka till motspelsträningen
        </Link>
      </Panel>
    )
  }
  return <Pass key={tema.id} tema={tema} />
}

const SYM: Record<Suit, string> = { spades: '♠', hearts: '♥', diamonds: '♦', clubs: '♣' }
const kortText = (k: Card) => `${SYM[k.suit]}${k.rank}`
const kontraktText = (k: Contract) =>
  `${k.level}${k.strain === 'NT' ? 'NT' : SYM[k.strain]}${k.doubled ?? ''} av ${SEAT_LABEL[k.declarer]}`

const rubrik = (b: Betyg, tema: Speltraningstema) =>
  b === 'ratt' ? '✓ Samma som rebidz' : b === 'budskap' ? `½ ${tema.halvvags}` : 'rebidz lägger'
/** Botens skäl utan regelprefixet ("Markering (§8.1): …" → "…"). */
const tanke = (reason: string) => reason.replace(/^(Markering|Sak) \(§[\d.]+\): /, '')

/**
 * Givkällan: räknar fram nästa läge i giv-workern (speltraning-worker.ts) så
 * att sidan aldrig fryser. Saknas Worker (jsdom, äldre webbläsare) eller går
 * något fel räknas given inline efter en kort paus.
 */
function useGivkalla(temaId: string) {
  const worker = useRef<Worker | null>(null)
  const nasta = useRef(0)
  const vantar = useRef(new Map<number, (u: Speluppgift | null) => void>())
  useEffect(
    () => () => {
      worker.current?.terminate()
      worker.current = null
    },
    [],
  )
  return useCallback((): Promise<Speluppgift | null> => {
    const inline = () =>
      new Promise<Speluppgift | null>((ok) => window.setTimeout(() => ok(speltraningsgiv(temaId)), 30))
    if (typeof Worker === 'undefined') return inline()
    try {
      if (!worker.current) {
        const w = new Worker(new URL('../lib/engine/speltraning-worker.ts', import.meta.url), { type: 'module' })
        w.onmessage = (e: MessageEvent<{ reqId: number; uppgift?: Speluppgift | null; error?: string }>) => {
          const klar = vantar.current.get(e.data.reqId)
          if (!klar) return
          vantar.current.delete(e.data.reqId)
          if (e.data.error) inline().then(klar)
          else klar(e.data.uppgift ?? null)
        }
        worker.current = w
      }
      const reqId = ++nasta.current
      return new Promise((ok) => {
        vantar.current.set(reqId, ok)
        worker.current!.postMessage({ reqId, temaId })
      })
    } catch {
      return inline()
    }
  }, [temaId])
}

function Pass({ tema }: { tema: Speltraningstema }) {
  const hamta = useGivkalla(tema.id)
  const logg0 = motspelLogg(tema.id)
  // undefined = delar fortfarande, null = hittade ingen giv.
  const [uppgift, setUppgift] = useState<Speluppgift | null | undefined>(undefined)
  const [nasta, setNasta] = useState<Speluppgift | null>(null)
  const [valt, setValt] = useState<Card | null>(null)
  const [pass, setPass] = useState({ ratt: 0, budskap: 0, antal: 0 })
  const [logg, setLogg] = useState<boolean[]>(() => loadTraningslogg(logg0))
  const [visaIntro, setVisaIntro] = useState(() => loadTraningslogg(logg0).length === 0)
  const [visaAlla, setVisaAlla] = useState(false)
  const [rapporterar, setRapporterar] = useState(false)

  const svarat = valt !== null
  const bedomning = useMemo(() => (uppgift && valt ? bedomKort(uppgift, valt) : null), [uppgift, valt])
  const lagliga = useMemo(() => (uppgift ? legalCards(uppgift.state, 'S') : []), [uppgift])

  // Givar räknas i bakgrunden (giv-workern); "Delar en giv…" syns under tiden.
  useEffect(() => {
    if (uppgift !== undefined) return
    let aktiv = true
    hamta().then((u) => {
      if (aktiv) setUppgift(u)
    })
    return () => {
      aktiv = false
    }
  }, [uppgift, hamta])

  // Räkna fram nästa giv medan facit läses.
  const raknarNasta = useRef(false)
  useEffect(() => {
    if (!svarat || nasta || raknarNasta.current) return
    raknarNasta.current = true
    let aktiv = true
    hamta().then((u) => {
      raknarNasta.current = false
      if (aktiv) setNasta(u)
    })
    return () => {
      aktiv = false
    }
  }, [svarat, nasta, hamta])

  function lagg(k: Card) {
    if (!uppgift || svarat) return
    const b = bedomKort(uppgift, k)
    setValt(k)
    setPass((p) => ({
      ratt: p.ratt + (b.betyg === 'ratt' ? 1 : 0),
      budskap: p.budskap + (b.betyg === 'budskap' ? 1 : 0),
      antal: p.antal + 1,
    }))
    setLogg(sparaTraningssvar(logg0, b.betyg === 'ratt'))
  }

  function nastaGiv() {
    setUppgift(nasta ?? undefined)
    setNasta(null)
    setValt(null)
    setVisaAlla(false)
  }

  const huvud = (
    <div className="flex items-start justify-between gap-3 px-1">
      <div className="min-w-0">
        <h1 className="text-base font-semibold leading-tight sm:text-lg">
          <SuitText>{tema.titel}</SuitText>
        </h1>
        <p className="text-xs text-ink-muted">
          {pass.antal > 0
            ? `Det här passet: ${pass.ratt} rätt${pass.budskap > 0 ? `, ${pass.budskap} rätt budskap` : ''} av ${pass.antal}`
            : 'Ny giv varje gång'}
          {logg.length > 0 && ` · senaste ${logg.length}: ${Math.round((logg.filter(Boolean).length / logg.length) * 100)} %`}
        </p>
      </div>
      <Link to="/motspel" className="shrink-0 text-sm text-accent underline">
        Alla teman
      </Link>
    </div>
  )

  if (!uppgift) {
    return (
      <div className="space-y-4">
        {huvud}
        <Panel className="space-y-3 text-center">
          {uppgift === undefined ? (
            <p className="text-ink-soft" role="status">
              Delar en giv…
            </p>
          ) : (
            <>
              <p className="text-ink-soft">Hittade ingen passande giv den här gången.</p>
              <Button onClick={nastaGiv}>Försök igen</Button>
            </>
          )}
        </Panel>
      </div>
    )
  }

  const { state, deal } = uppgift
  const trakarlen = dummyOf(uppgift.kontrakt)
  // Träkarlen läggs upp först efter utspelet.
  const bordetSyns = state.completedTricks.length > 0 || state.currentTrick.length > 0
  // Handen som överblick: kortet du lagt ligger i sticket, inte kvar i handen.
  const handen = valt ? state.hands.S.filter((k) => !(k.suit === valt.suit && k.rank === valt.rank)) : state.hands.S
  const sticket: [string, Card | null][] = [
    ...state.currentTrick.map((p): [string, Card | null] => [SEAT_LABEL[p.seat], p.card]),
    ['Du', valt],
  ]
  // Valraden: dina lagliga kort, en rad per färg; stora kort när de är få.
  const valrader = HAND_SUITS.map((f) => lagliga.filter((k) => k.suit === f)).filter((r) => r.length > 0)
  const kortstorlek = lagliga.length <= 6 ? 'xl' : 'lg'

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
          Om läget
          <span aria-hidden className="text-ink-faint">{visaIntro ? '–' : '+'}</span>
        </button>
        {visaIntro && (
          <div className="mt-1.5 space-y-1.5 text-ink-soft">
            <p className="leading-relaxed">
              <SuitText>{tema.intro}</SuitText>
            </p>
            <p className="text-xs text-ink-muted">
              Reglerna står i{' '}
              <Link to="/budsystem" className="text-accent underline">
                Budsystem
              </Link>
              : <SuitText>{tema.paragraf}</SuitText>.
            </p>
          </div>
        )}
      </div>

      <Felt>
        <div className="p-2.5">
          {/* Vit text på filten: färgtecknen i SuitText (grön klöver, svart
              spader) försvinner mot den gröna duken. */}
          <p className="mb-1.5 text-center text-sm font-semibold text-emerald-50">
            Kontrakt {kontraktText(uppgift.kontrakt)}
          </p>
          <AuctionGrid
            calls={uppgift.calls}
            dealer={deal.dealer}
            vulnerability={deal.vulnerability}
            activeSeat={null}
            hiddenHands
          />
        </div>

        {/* Träkarlen ligger uppe efter utspelet — det partnern och du ser. */}
        {bordetSyns && (
          <div className="border-t border-emerald-100/10 px-2 pb-2 pt-2">
            <p className="mb-1 text-center text-xs text-emerald-50/80">Träkarl · {SEAT_LABEL[trakarlen]}</p>
            <div className="sm:hidden">
              <HandFan hand={state.hands[trakarlen]} flat kompakt />
            </div>
            <div className="hidden sm:block">
              <HandFan hand={state.hands[trakarlen]} flat />
            </div>
          </div>
        )}

        {/* De stick som redan spelats, kort i rad. */}
        {state.completedTricks.length > 0 && (
          <ol className="space-y-0.5 border-t border-emerald-100/10 px-3 py-2 text-xs text-emerald-50/90">
            {state.completedTricks.map((t, i) => (
              <li key={i}>
                Stick {i + 1}: {t.cards.map((p) => `${p.seat === 'S' ? 'du' : SEAT_LABEL[p.seat]} ${kortText(p.card)}`).join(' · ')}
                {' — '}
                {t.winner === 'S' ? 'du vann' : `${SEAT_LABEL[t.winner]} vann`}
              </li>
            ))}
          </ol>
        )}

        {/* Sticket så här långt, med din plats sist. */}
        <div className="flex items-end justify-center gap-3 px-2 py-2.5">
          {sticket.map(([namn, k]) => (
            <div key={namn} className="flex flex-col items-center gap-1">
              {k ? (
                <PlayingCard card={k} size="lg" />
              ) : (
                <div className="h-16 w-12 rounded-md border-2 border-dashed border-emerald-50/40" aria-hidden />
              )}
              <span className="text-xs text-emerald-50/80">{namn}</span>
            </div>
          ))}
        </div>

        {/* Ditt val: de lagliga korten, en rad per färg, med stora tryckytor
            (i den täta handraden syns bara en remsa av varje kort). */}
        {!svarat && (
          <div className="px-2 pb-3 pt-1">
            <p className="mb-2 text-center text-sm font-medium text-emerald-50">{uppgift.fraga}</p>
            <div className="space-y-1.5">
              {valrader.map((rad) => (
                <div key={rad[0].suit} className="flex flex-wrap justify-center gap-1">
                  {rad.map((k) => (
                    <PlayingCard key={kortText(k)} card={k} size={kortstorlek} playable onClick={() => lagg(k)} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hela din hand, som överblick. */}
        <div className="relative border-y border-emerald-100/10 bg-emerald-950/25 px-2 pb-2 pt-2.5">
          <div className="sm:hidden">
            <HandFan hand={handen} flat kompakt />
          </div>
          <div className="hidden sm:block">
            <HandFan hand={handen} flat />
          </div>
          <div className="absolute bottom-1.5 right-2 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">
            {hcp(deal.hands.S)} hp
          </div>
        </div>

        {svarat && bedomning && (
          <div className="px-3 pb-4 pt-3">
            <div role="status" className="mx-auto max-w-md rounded-xl bg-panel p-3 text-left shadow-xl ring-1 ring-line">
              <div className="mb-1.5 flex items-center gap-2">
                <PlayingCard card={uppgift.facit.card} size="sm" />
                <p
                  className={`font-semibold ${
                    bedomning.betyg === 'ratt'
                      ? 'text-accent'
                      : bedomning.betyg === 'budskap'
                        ? 'text-gold-600 dark:text-gold-300'
                        : 'text-ink'
                  }`}
                >
                  <SuitText>
                    {bedomning.betyg === 'fel'
                      ? `${rubrik('fel', tema)} ${kortText(uppgift.facit.card)}`
                      : rubrik(bedomning.betyg, tema)}
                  </SuitText>
                </p>
              </div>
              {!bedomning.text.startsWith('Samma') && (
                <p className="text-sm leading-relaxed text-ink-soft">
                  <SuitText>{bedomning.text}</SuitText>
                </p>
              )}
              <p className="mt-2 border-t border-line pt-2 text-sm leading-relaxed text-ink-muted">
                <SuitText>{`rebidz tänker: ${tanke(uppgift.facit.reason)}`}</SuitText>
              </p>

              <button
                type="button"
                onClick={() => setVisaAlla((v) => !v)}
                aria-expanded={visaAlla}
                className="mt-2 text-xs font-semibold text-accent underline underline-offset-2"
              >
                {visaAlla ? 'Dölj händerna' : 'Visa hela given'}
              </button>
              {visaAlla && (
                <dl className="mt-1.5 space-y-0.5 text-sm">
                  {(['N', 'E', 'S', 'W'] as Seat[]).map((s) => (
                    <div key={s} className="flex gap-2">
                      <dt className="w-10 shrink-0 text-ink-muted">{SEAT_LABEL[s]}</dt>
                      <dd className="min-w-0 break-words text-ink">
                        <SuitText>{handText(deal.hands[s])}</SuitText>{' '}
                        <span className="text-xs text-ink-faint">{hcp(deal.hands[s])} hp</span>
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
                  Håller du inte med? Rapportera
                </button>
                <Button onClick={nastaGiv}>Nästa giv →</Button>
              </div>
            </div>
          </div>
        )}
      </Felt>

      {rapporterar && (
        <FelrapportDialog
          deal={deal}
          calls={uppgift.calls}
          contract={uppgift.kontrakt}
          tricks={state.completedTricks}
          onClose={() => setRapporterar(false)}
          lage={`Motspelsträning: ${tema.titel} — stick ${state.completedTricks.length + 1}${
            state.currentTrick.length > 0 ? ` (${state.currentTrick.map((p) => `${SEAT_LABEL[p.seat]} ${kortText(p.card)}`).join(', ')})` : ''
          }, rebidz ${kortText(uppgift.facit.card)}${valt ? `, jag lade ${kortText(valt)}` : ''}`}
          title="Rapportera kortet"
          intro="Hela given, budgivningen och spelet så här långt följer med automatiskt."
          categories={REPORT_CATEGORIES}
        />
      )}
    </div>
  )
}
