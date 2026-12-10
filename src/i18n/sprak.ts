// SPRÅKKÄRNAN (språkplanen etapp 1, docs/sprak-plan.md §3).
//
// En liten egen motor i stället för en npm-modul (samma linje som DDS-lösaren):
//  · en KATALOG per språk — sv.ts är källan, en.ts måste ha exakt samma nycklar
//    (TypeScript-typen Katalog) → en saknad översättning är ett kompileringsfel,
//    och `npx tsc` ligger i deploygrinden;
//  · det aktiva språket bor i en modulvariabel (inte i React-kontext), så att
//    även kod utanför React (motorn, webworkers — etapp 4) kan fråga t();
//  · React-komponenter läser katalogen med useT() i hooks.ts, som ritar om dem
//    direkt när språket byts. Den här filen importerar INTE React — motorn och
//    serverfunktionerna ska kunna fråga t() utan att dra in React (etapp 4).
//
// ENGELSKAN ÄR PUBLIK sedan etapp 7 (ägarens "live direkt", 2026-12-10):
// SPRAKVAL_PUBLIKT = true. Nya besökare får språket ur webbläsaren, den som
// redan använt rebidz på enheten behåller svenskan, och språkväljaren syns för
// alla i Inställningar. ?lang=en/sv i adressen fungerar fortfarande.

import { sv, type Katalog } from './sv'
import { en } from './en'
import { pseudo } from './katalog'

/** Språken appen kan visa, med språkets namn på språket självt (inga flaggor —
 *  flaggor är länder, inte språk). Ett nytt språk = en rad här + en katalog. */
export const SPRAK = [
  { kod: 'sv', namn: 'Svenska' },
  { kod: 'en', namn: 'English' },
] as const

export type SprakKod = (typeof SPRAK)[number]['kod']
/** Det som kan vara aktivt: ett riktigt språk, eller pseudospråket (dev). */
export type AktivKod = SprakKod | 'pseudo'

/** Reservspråket: ett framtida ofullständigt språk fylls ut med engelska. */
export const RESERVSPRAK: SprakKod = 'en'

/** Etapp 7-brytaren (ägarens "live direkt" 2026-12-10): true = språket väljs
 *  efter webbläsaren och språkväljaren syns för alla. false = engelskan dold. */
export const SPRAKVAL_PUBLIKT = true

/** Språkvalet ligger UTANFÖR learnbridge:-prefixet med flit: "Nollställ
 *  framsteg" ska inte byta språk på någon. */
const NYCKEL = 'rebidz:sprak'
const BETA_NYCKEL = 'rebidz:sprak-beta'

/** Intl-språktaggen per språk (tal, datum, plural). Amerikansk engelska
 *  (ägarbeslut A 2026-12-09). */
const LOCALE: Record<AktivKod, string> = { sv: 'sv-SE', en: 'en-US', pseudo: 'sv-SE' }

let pseudoKatalog: Katalog | undefined
export function katalogFor(kod: AktivKod): Katalog {
  if (kod === 'en') return en
  if (kod === 'pseudo') return (pseudoKatalog ??= pseudo(sv))
  return sv
}

// --- Tillståndet --------------------------------------------------------------

let aktiv: AktivKod = 'sv'
const lyssnare = new Set<() => void>()

function sattAktiv(kod: AktivKod): void {
  aktiv = kod
  if (typeof document !== 'undefined') {
    document.documentElement.lang = kod === 'pseudo' ? 'sv' : kod
    // Fliktiteln och sidbeskrivningen följer språket (etapp 6). Länkförhands-
    // visningen (og-taggarna i index.html) läses av skrapor som inte kör JS och
    // förblir svensk tills etapp 7 (ägarfråga).
    const meta = katalogFor(kod).meta
    document.title = meta.documentTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }
  lyssnare.forEach((f) => f())
}

function lasLagrat(nyckel: string): string | null {
  try {
    return localStorage.getItem(nyckel)
  } catch {
    return null
  }
}

function skrivLagrat(nyckel: string, varde: string): void {
  try {
    localStorage.setItem(nyckel, varde)
  } catch {
    // Blockerad lagring — valet gäller ändå resten av besöket.
  }
}

function arSprak(x: string | null): x is SprakKod {
  return SPRAK.some((s) => s.kod === x)
}

// --- Rena hjälpare (testade utan webbläsare) ----------------------------------

/** Språket ur webbläsarens lista: svenska om någon post är svenska, annars
 *  engelska (ägarbeslut B 2026-12-09). Används först när SPRAKVAL_PUBLIKT. */
export function detekteraSprak(webblasarSprak: readonly string[]): SprakKod {
  return webblasarSprak.some((s) => s.toLowerCase().startsWith('sv')) ? 'sv' : 'en'
}

/** Läser `lang=` ur adressen — både före hash (`/?lang=en#/`) och i hashens
 *  frågedel (`#/motspel?lang=en`), eftersom appen kör HashRouter.
 *  `pseudo` släpps bara igenom när `tillatPseudo` (utvecklingsläget). */
export function lasSprakFlagga(search: string, hash: string, tillatPseudo: boolean): AktivKod | null {
  const fraga = [search, hash.includes('?') ? hash.slice(hash.indexOf('?')) : '']
  for (const del of fraga) {
    const varde = new URLSearchParams(del).get('lang')
    if (arSprak(varde)) return varde
    if (varde === 'pseudo' && tillatPseudo) return 'pseudo'
  }
  return null
}

// --- Start och byte -----------------------------------------------------------

/** Har enheten använt rebidz förut (från tiden då appen bara fanns på svenska)?
 *  Spår: appens egna nycklar eller en Supabase-inloggning. Språknycklarna
 *  räknas inte — de skrivs av språkvalet självt. */
export function befintligEnhet(nycklar: readonly string[]): boolean {
  return nycklar.some(
    (k) => k !== NYCKEL && k !== BETA_NYCKEL && (k.startsWith('learnbridge:') || k.startsWith('rebidz:') || k.startsWith('sb-')),
  )
}

function lagradeNycklar(): string[] {
  try {
    return Object.keys(localStorage)
  } catch {
    return []
  }
}

/** Körs en gång i main.tsx innan appen ritas. Ordningen:
 *  1. `?lang=` i adressen — sparas, och språkväljaren visas;
 *  2. ett sparat val på enheten;
 *  3. en enhet som använt rebidz förut (före etapp 7) → svenska, sparat — så
 *     att ingen befintlig användare med engelsk webbläsare plötsligt byter språk;
 *  4. webbläsarens språk (när SPRAKVAL_PUBLIKT), sparat — annars vore enheten
 *     "befintlig" nästa gång och fick fel språk. */
export function startaSprak(): void {
  const flagga = lasSprakFlagga(location.search, location.hash, import.meta.env.DEV)
  if (flagga === 'pseudo') return sattAktiv('pseudo') // bara för stunden, sparas aldrig
  if (flagga) {
    skrivLagrat(NYCKEL, flagga)
    skrivLagrat(BETA_NYCKEL, '1')
    return sattAktiv(flagga)
  }
  const sparat = lasLagrat(NYCKEL)
  if (arSprak(sparat)) return sattAktiv(sparat)
  if (!SPRAKVAL_PUBLIKT) return sattAktiv('sv')
  const kod: SprakKod = befintligEnhet(lagradeNycklar())
    ? 'sv'
    : detekteraSprak(navigator.languages ?? [navigator.language])
  skrivLagrat(NYCKEL, kod)
  sattAktiv(kod)
}

/** Språkväljaren i Inställningar: byt direkt (allt som läser useT() ritas om)
 *  och spara valet på enheten. */
export function valjSprak(kod: SprakKod): void {
  skrivLagrat(NYCKEL, kod)
  sattAktiv(kod)
}

/** Syns språkväljaren? För alla efter etapp 7; före det bara för den som kommit
 *  in via beta-flaggan (eller redan har ett annat språk än svenska). */
export function visaSprakval(): boolean {
  return SPRAKVAL_PUBLIKT || lasLagrat(BETA_NYCKEL) === '1' || aktiv !== 'sv'
}

// --- Läsning ------------------------------------------------------------------

/** Det aktiva språket (för kod utanför React). */
export function aktivtSprak(): AktivKod {
  return aktiv
}

/** Katalogen för det aktiva språket (för kod utanför React). */
export function t(): Katalog {
  return katalogFor(aktiv)
}

/** Lyssna på språkbyten (React-krokarna i hooks.ts). Returnerar avregistreringen. */
export function prenumerera(f: () => void): () => void {
  lyssnare.add(f)
  return () => {
    lyssnare.delete(f)
  }
}

// --- Tal, datum, plural (webbläsarens Intl med det aktiva språket) -------------

export function locale(): string {
  return LOCALE[aktiv]
}

export function formatTal(n: number): string {
  return n.toLocaleString(locale())
}

export function formatDatum(d: Date, format: Intl.DateTimeFormatOptions): string {
  return d.toLocaleDateString(locale(), format)
}

/** Rätt pluralform för n på det aktiva språket ("1 trick" / "2 tricks").
 *  Formerna följer Intl.PluralRules; `other` är alltid reserven, så språk med
 *  fler former (t.ex. polska) bara lägger till sina. */
export function plural(n: number, former: { one: string; other: string } & Partial<Record<Intl.LDMLPluralRule, string>>): string {
  const regel = new Intl.PluralRules(locale()).select(n)
  return former[regel] ?? former.other
}

// --- Bara för tester ------------------------------------------------------------

/** Sätt språket i en webworker (språkplanen etapp 4): workern har sin egen
 *  kopia av modulen och vet inget om webbläsarens val, så sidan skickar med
 *  `sprak: aktivtSprak()` i varje meddelande. Sparar ingenting. */
export function sattSprakIWorker(kod: AktivKod | undefined): void {
  if (kod && kod !== aktiv) sattAktiv(kod)
}

/** Nollställ språket (testerna delar modulvariabeln). */
export function _sattSprakForTest(kod: AktivKod): void {
  sattAktiv(kod)
}
