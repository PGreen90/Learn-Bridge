// Etikettlagret — äkta väderstreck vid vänner-bordet (ägarönskemål 2027-01-02:
// "om jag väljer öst så skall jag vara öst på alla sätt, MEN mina kort är ändå
// nedåt i bild").
//
// Bordet ritas i den VISUELLA världen: varje spelare ser sig själv nertill, och
// alla presentationskomponenter får visuella stolar (där 'S' = jag). Det här
// lagret ändrar ingenting i den geometrin — det översätter bara TEXTEN i sista
// steget, så att en kolumnrubrik, en platsbricka eller en zonrad säger den
// verkliga stolen. Utan <StolEtiketter> runt sig (spelbordet, tävlingen,
// träningen) är översättningen identiteten och allt ser ut som förut.
//
// Regeln för den som lägger till en komponent vid bordet: skriv aldrig
// `t.bridge.seats[stol]` på en visuell stol — gå via `useStolEtikett().verklig`.

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Seat, Vulnerability } from '../types/bridge'

const MEDURS: Seat[] = ['N', 'E', 'S', 'W']

export interface StolEtikett {
  /** Visuell stol → verklig stol (det som ska STÅ på skärmen). */
  verklig: (visuell: Seat) => Seat
  /** Verklig stol → visuell stol (var på skärmen den verkliga stolen ritas). */
  visuell: (verklig: Seat) => Seat
  /** Zonen som TEXT: den visuella zonen tillbaka till den verkliga. */
  zon: (visuell: Vulnerability) => Vulnerability
}

const SAMMA: StolEtikett = { verklig: (s) => s, visuell: (s) => s, zon: (v) => v }

/** Etiketterna för den som sitter på `minStol` (samma vridning som
 *  `vridStol`/`vridTillbaka` i bord-projektion.ts — likheten är testad). */
export function stolEtikettFor(minStol: Seat): StolEtikett {
  const shift = (2 - MEDURS.indexOf(minStol) + 4) % 4
  if (shift === 0) return SAMMA
  const flytta = (steg: number) => (s: Seat) => MEDURS[(MEDURS.indexOf(s) + steg + 4) % 4]
  return {
    verklig: flytta(-shift),
    visuell: flytta(shift),
    // Udda vridning byter partnerskapens platser: "ns" på skärmen är ÖV i verkligheten.
    zon: (v) => (shift % 2 === 0 || v === 'none' || v === 'all' ? v : v === 'ns' ? 'ew' : 'ns'),
  }
}

const Sammanhang = createContext<StolEtikett>(SAMMA)

/** Allt inuti skriver verkliga väderstreck för spelaren på `minStol`. */
export function StolEtiketter({ minStol, children }: { minStol: Seat; children: ReactNode }) {
  const varde = useMemo(() => stolEtikettFor(minStol), [minStol])
  return <Sammanhang.Provider value={varde}>{children}</Sammanhang.Provider>
}

/** Nollställer lagret: innehållet får redan VERKLIGA stolar (rondgenomgången,
 *  som ritar given med Nord uppe). */
export function VerkligaStolar({ children }: { children: ReactNode }) {
  return <Sammanhang.Provider value={SAMMA}>{children}</Sammanhang.Provider>
}

export function useStolEtikett(): StolEtikett {
  return useContext(Sammanhang)
}
