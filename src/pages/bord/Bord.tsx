// Beslut B etapp 4 (4A) — bordsskärmen: väntrummet.
//
// Här samlas spelarna före start: stolskartan (kompassdiamanten), inbjudnings-
// länken, stolbyten och lämna/avsluta. Själva spelet (bud + kort) byggs i 4B —
// startknappen står som förhandsvisning tills dess.
//
// Synkmodellen (docs/bord-plan.md): hjärtslaget var 5:e sekund är den
// auktoritativa vägen (närvaro + "har något hänt?"), realtidsprenumerationen
// på händelseloggen är latenssocker. Båda svarar med händelser/sekvensnummer;
// väntrummet svarar med att hämta om hela läget (billigt och enkelt — spelets
// finkorniga händelsekö kommer i 4B).
//
// Sidan är IMMERSIV (helskärm, dold header — Layout.tsx) och kör den vinröda
// duken (Felt tone="vanner", ägarbeslut 2026-08-17).

import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../components/AuthProvider'
import { useTillbakaHit } from '../../lib/efter-inloggning'
import { Felt } from '../../components/Felt'
import { Button } from '../../components/Button'
import { Dialog } from '../../components/Dialog'
import type { Seat } from '../../types/bridge'
import {
  bordHjartslag,
  gaMedBord,
  hamtaBordLage,
  prenumereraBordHandelser,
  startaBord,
  stolHandling,
  type BordLage,
  type BordStol,
} from '../../lib/backend/bord'
import { BordSpel } from './BordSpel'
import { Byt } from '../../components/Byt'
import { useT } from '../../i18n/hooks'

const HJARTSLAG_MS = 5_000

function Skarm({ children }: { children: React.ReactNode }) {
  return (
    <Felt
      tone="vanner"
      rounded="rounded-none"
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center border-transparent px-5 py-10 shadow-none"
    >
      {children}
    </Felt>
  )
}

function HemLank() {
  const t = useT()
  return (
    <Link
      to="/spela-med-vanner"
      className="text-xs font-semibold text-rose-100/70 underline underline-offset-2 hover:text-rose-50"
    >
      {t.friends.backToLobby}
    </Link>
  )
}

function StolKort({
  stol,
  arDin,
  iLobby,
  kanTa,
  duArAgare,
  arbetar,
  onValj,
  onBot,
}: {
  stol: BordStol
  arDin: boolean
  iLobby: boolean
  /** "Sätt dig här" visas: i lobbyn, eller (4C) för en obänkad besökare vid
   *  ett pågående bord med frigjord stol. */
  kanTa: boolean
  duArAgare: boolean
  arbetar: boolean
  onValj: (stol: Seat) => void
  /** Ägarens bot-reservation (4B): true = reservera stolen som bot, false = öppna. */
  onBot: (stol: Seat, reservera: boolean) => void
}) {
  const t = useT()
  const grund = 'flex min-h-24 w-36 flex-col items-center justify-center gap-1 rounded-2xl p-3 text-center ring-1 transition-colors'
  const utseende = arDin
    ? 'bg-gold-400/15 ring-gold-400/40'
    : 'bg-red-950/30 ring-rose-50/10'
  const knapp =
    'rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-50 ring-1 ring-rose-50/25 transition-colors hover:bg-red-950/45 disabled:opacity-50'
  return (
    <div className={`${grund} ${utseende}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-100/60">
        {t.bridge.seats[stol.stol]}
      </p>
      {stol.namn ? (
        <p className="font-semibold text-rose-50">
          {stol.namn}
          {arDin && <span className="text-gold-200"> {t.friends.you}</span>}
        </p>
      ) : stol.typ === 'bot' ? (
        <>
          <p className="text-sm text-rose-100/70">{t.friends.botWithIcon}</p>
          {iLobby && duArAgare && (
            <button type="button" disabled={arbetar} onClick={() => onBot(stol.stol, false)} className={knapp}>
              {t.friends.waiting.openSeat}
            </button>
          )}
        </>
      ) : (
        <>
          <p className="text-sm text-rose-100/70">{t.friends.waiting.empty}</p>
          {kanTa && (
            <button type="button" disabled={arbetar} onClick={() => onValj(stol.stol)} className={knapp}>
              {t.friends.waiting.sitHere}
            </button>
          )}
          {iLobby && duArAgare && (
            <button type="button" disabled={arbetar} onClick={() => onBot(stol.stol, true)} className={knapp}>
              {t.friends.waiting.putBotHere}
            </button>
          )}
        </>
      )}
    </div>
  )
}

export function Bord() {
  const t = useT()
  const { kod = '' } = useParams()
  const { loading: authLaddar, signedIn } = useAuth()
  const tillbaka = useTillbakaHit()
  const navigate = useNavigate()
  const [lage, setLage] = useState<BordLage | null>(null)
  const [fel, setFel] = useState<string | null>(null)
  const [handlingsFel, setHandlingsFel] = useState<string | null>(null)
  const [arbetar, setArbetar] = useState(false)
  const [kopierad, setKopierad] = useState(false)
  const [visaAvsluta, setVisaAvsluta] = useState(false)
  const senasteSeqRef = useRef(0)

  const hamta = useCallback(async () => {
    const svar = await hamtaBordLage(kod.toUpperCase())
    if (!svar.ok) {
      setFel(svar.fel)
      return
    }
    setFel(null)
    senasteSeqRef.current = svar.senasteSeq
    setLage({
      meta: svar.meta,
      stolar: svar.stolar,
      events: svar.events,
      senasteSeq: svar.senasteSeq,
      dinHand: svar.dinHand,
      stallning: svar.stallning,
      givStartSeq: svar.givStartSeq,
    })
  }, [kod])

  useEffect(() => {
    if (signedIn) void hamta()
  }, [signedIn, hamta])

  // Realtidsprenumerationen (deltagare, BARA i lobbyn — under spel sköter
  // BordSpel/useBordSpel sin egen synk, annars dubbla hjärtslag).
  const bordId = lage?.meta.id ?? null
  const dinStol = lage?.meta.dinStol ?? null
  const status = lage?.meta.status ?? null
  useEffect(() => {
    if (!bordId || !dinStol || status !== 'lobby') return
    return prenumereraBordHandelser(bordId, () => {
      void hamta()
    })
  }, [bordId, dinStol, status, hamta])

  // Obänkad besökare vid ett pågående bord (4C): lätt omhämtning var 5:e
  // sekund så stolskartan är färsk (hjärtslag kräver en stol — 403 annars).
  useEffect(() => {
    if (dinStol || status !== 'spelar') return
    const id = setInterval(() => void hamta(), HJARTSLAG_MS)
    return () => clearInterval(id)
  }, [dinStol, status, hamta])

  // Hjärtslaget (deltagare): närvaro + auktoritativ ikapphämtning.
  useEffect(() => {
    if (!dinStol || status !== 'lobby') return
    const id = setInterval(() => {
      void (async () => {
        const svar = await bordHjartslag(kod.toUpperCase(), senasteSeqRef.current)
        if (!svar.ok) {
          // T.ex. bortplockad från bordet eller bordet stängt — läs om läget.
          void hamta()
          return
        }
        if (svar.events.length || svar.senasteSeq > senasteSeqRef.current) void hamta()
      })()
    }, HJARTSLAG_MS)
    return () => clearInterval(id)
  }, [kod, dinStol, status, hamta])

  async function korHandling(f: () => Promise<{ ok: boolean; fel?: string }>) {
    setArbetar(true)
    setHandlingsFel(null)
    const svar = await f()
    if (!svar.ok) setHandlingsFel(svar.fel ?? t.common.somethingWrong)
    await hamta()
    setArbetar(false)
  }

  function valjStol(stol: Seat) {
    void korHandling(() =>
      dinStol ? stolHandling(kod.toUpperCase(), 'byt-stol', stol) : gaMedBord(kod.toUpperCase(), stol),
    )
  }

  async function lamna() {
    setArbetar(true)
    await stolHandling(kod.toUpperCase(), 'lamna')
    navigate('/spela-med-vanner')
  }

  async function avsluta() {
    setArbetar(true)
    await stolHandling(kod.toUpperCase(), 'avsluta')
    setVisaAvsluta(false)
    navigate('/spela-med-vanner')
  }

  function kopieraLank() {
    const lank = `${window.location.origin}/#/bord/${kod.toUpperCase()}`
    void navigator.clipboard?.writeText(lank).then(() => {
      setKopierad(true)
      setTimeout(() => setKopierad(false), 1800)
    })
  }

  if (authLaddar) return <Skarm>{null}</Skarm>

  if (!signedIn) {
    return (
      <Skarm>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-rose-50">{t.friends.tableCode({ kod: kod.toUpperCase() })}</h1>
          <p className="text-rose-100/70">{t.friends.waiting.logInToSit}</p>
          <Link to={tillbaka.loggaIn}>
            <Button>{t.nav.logIn}</Button>
          </Link>
          <div>
            <HemLank />
          </div>
        </div>
      </Skarm>
    )
  }

  if (fel && !lage) {
    return (
      <Skarm>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-rose-50">{t.friends.waiting.oops}</h1>
          <p role="alert" className="text-rose-100/70">{fel}</p>
          <HemLank />
        </div>
      </Skarm>
    )
  }

  if (!lage) {
    return (
      <Skarm>
        <p className="text-rose-100/70">{t.friends.loadingTable}</p>
      </Skarm>
    )
  }

  const { meta, stolar } = lage

  if (meta.status === 'avslutat') {
    return (
      <Skarm>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-rose-50">{t.friends.tableClosed}</h1>
          <p className="text-rose-100/70">{t.friends.waiting.thanksForVisit}</p>
          <HemLank />
        </div>
      </Skarm>
    )
  }

  // Spelet igång (eller färdigspelat): spelvyn tar över hela skärmen. Den har
  // sin egen synk (useBordSpel) — väntrummets hjärtslag/prenumeration är
  // avstängda utanför lobbyn.
  if ((meta.status === 'spelar' || meta.status === 'klar') && meta.dinStol) {
    return <BordSpel kod={meta.kod} minStol={meta.dinStol} tempo={meta.tempo} givar={meta.givar} />
  }
  if (meta.status === 'klar' && !meta.dinStol) {
    return (
      <Skarm>
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-rose-50">{t.friends.tableFinished}</h1>
          <HemLank />
        </div>
      </Skarm>
    )
  }
  // spelar && !dinStol: faller vidare till stolskartan — en FRIGJORD stol
  // (någon lämnade för gott) går att ta mitt i partiet (4C). Finns ingen
  // ledig stol visar kartan bara läget.

  const perStol = new Map(stolar.map((s) => [s.stol, s]))
  const stolKort = (stol: Seat) => {
    const s = perStol.get(stol)
    if (!s) return null
    return (
      <StolKort
        stol={s}
        arDin={meta.dinStol === stol}
        iLobby={meta.status === 'lobby'}
        kanTa={meta.status === 'lobby' || !meta.dinStol}
        duArAgare={meta.duArAgare}
        arbetar={arbetar}
        onValj={valjStol}
        onBot={(st, reservera) =>
          void korHandling(() =>
            stolHandling(kod.toUpperCase(), reservera ? 'satt-bot' : 'oppna-stol', st),
          )
        }
      />
    )
  }

  return (
    <Skarm>
      <div className="flex w-full max-w-xl flex-col items-center gap-6">
        <header className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-300">
            {t.nav.playWithFriends}
          </p>
          <h1 className="mt-1 text-3xl font-semibold text-rose-50">{t.friends.tableCode({ kod: meta.kod })}</h1>
          <p className="mt-1 text-sm text-rose-100/70">
            {t.friends.formats[meta.spelform]} · {t.friends.deals({ n: meta.givar })} ·{' '}
            {t.friends.speedPhrase[meta.tempo === 'lugn' ? 'lugn' : meta.tempo === 'snabb' ? 'snabb' : 'normal']}
            {meta.privat ? ` · ${t.friends.privateTable}` : ''}
          </p>
        </header>

        {/* Kompassdiamanten: N överst, V/Ö på sidorna, S nederst. */}
        <div className="grid grid-cols-3 place-items-center gap-3">
          <div />
          {stolKort('N')}
          <div />
          {stolKort('W')}
          <div className="px-2 text-center text-xs text-rose-100/60">
            {meta.status === 'lobby'
              ? t.friends.waiting.emptySeatsFilled
              : t.friends.waiting.tablePlayingJoin}
          </div>
          {stolKort('E')}
          <div />
          {stolKort('S')}
          <div />
        </div>

        {handlingsFel && (
          <p role="alert" className="text-sm font-medium text-rose-200">
            {handlingsFel}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {meta.dinStol && (
            <button
              type="button"
              onClick={kopieraLank}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-50 ring-1 ring-rose-50/25 transition-colors hover:bg-red-950/45"
            >
              <Byt nyckel={kopierad ? 'kopierad' : 'kopiera'} slag="text">{kopierad ? t.friends.inviteCopied : t.friends.copyInvite}</Byt>
            </button>
          )}
          {meta.duArAgare && (
            <>
              <Button
                disabled={arbetar}
                onClick={() => void korHandling(() => startaBord(kod.toUpperCase()))}
              >
                {t.friends.waiting.startGame}
              </Button>
              <Button variant="secondary" disabled={arbetar} onClick={() => setVisaAvsluta(true)}>
                {t.friends.closeTable}
              </Button>
            </>
          )}
          {meta.dinStol && !meta.duArAgare && (
            <Button variant="secondary" disabled={arbetar} onClick={() => void lamna()}>
              {t.friends.leaveTable}
            </Button>
          )}
        </div>
        {meta.duArAgare && meta.status === 'lobby' && (
          <p className="text-xs text-rose-100/60">{t.friends.waiting.ownerHint}</p>
        )}

        <HemLank />
      </div>

      {visaAvsluta && (
        <Dialog onClose={() => setVisaAvsluta(false)} className="w-full max-w-sm p-6">
          <h2 className="text-lg font-semibold text-ink">{t.friends.closeTableQuestion}</h2>
          <p className="mt-2 text-sm text-ink-soft">{t.friends.closeTableText}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setVisaAvsluta(false)}>
              {t.common.cancel}
            </Button>
            <Button disabled={arbetar} onClick={() => void avsluta()}>
              {t.friends.closeTable}
            </Button>
          </div>
        </Dialog>
      )}
    </Skarm>
  )
}
