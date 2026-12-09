// SPÄRRHAKEN (språkplanen §3.5, etapp 1): ingen NY svensk gränssnittstext får
// skrivas direkt i en komponent — den hör hemma i språkkatalogen (sv.ts + en.ts).
//
// Hur: varje .tsx-fil under src/ (utom tester och src/i18n/) räknas — antal
// kodrader som innehåller å/ä/ö när kommentarerna är bortskalade. Filer som
// ännu inte flyttats till katalogen står i `sparrhake-undantag.json` med sitt
// antal som TAK. Taket får bara sjunka:
//  · fler rader än taket, eller en ny fil med svensk text → rött: lägg texten i
//    katalogen i stället;
//  · färre rader än taket → rött tills taket sänks (så ingen kan fylla på igen);
//  · en fil helt utan svensk text → stryk den ur listan.
// Hela listan tom = gränssnittet är flyttat (mål: slutet av etapp 3).
//
// Medvetet trubbig: svensk text UTAN å/ä/ö ("Spela kort") syns inte här — den
// hittar pseudospråket (?lang=pseudo i utvecklingsläget). Motorns .ts-filer
// kommer in i etapp 4.
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import undantag from './sparrhake-undantag.json'

function tsxFiler(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const vag = join(dir, e.name).replace(/\\/g, '/')
    if (e.isDirectory()) return vag === 'src/i18n' ? [] : tsxFiler(vag)
    return vag.endsWith('.tsx') && !/\.test\.tsx$/.test(vag) ? [vag] : []
  })
}

/** Kodrader med svenska tecken, kommentarer bortskalade. */
function svenskaRader(kallkod: string): number {
  const utanBlock = kallkod.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ''))
  return utanBlock
    .split(/\r?\n/) // CRLF i repot: annars stannar '\r' kvar och `.*$` missar kommentaren
    .map((rad) => rad.replace(/(^|\s)\/\/.*$/, ''))
    .filter((rad) => /[åäöÅÄÖ]/.test(rad)).length
}

const tak = undantag as Record<string, number>

describe('spärrhaken: svensk gränssnittstext bor i språkkatalogen', () => {
  const filer = tsxFiler('src')
  const fakta = Object.fromEntries(filer.map((f) => [f, svenskaRader(readFileSync(f, 'utf8'))]))

  it('ingen fil har fler svenska rader än sitt tak (nya filer har taket 0)', () => {
    const over = filer
      .filter((f) => fakta[f] > (tak[f] ?? 0))
      .map((f) => `${f}: ${fakta[f]} rader, taket är ${tak[f] ?? 0} — lägg texten i src/i18n/sv.ts + en.ts`)
    expect(over).toEqual([])
  })

  it('taket följer med nedåt: en fil som tappat svenska rader får ett lägre tak', () => {
    const sank = Object.keys(tak)
      .filter((f) => f in fakta && fakta[f] < tak[f])
      .map((f) => `${f}: sänk taket från ${tak[f]} till ${fakta[f]}${fakta[f] === 0 ? ' (stryk raden)' : ''}`)
    expect(sank).toEqual([])
  })

  it('listan pekar bara på filer som finns', () => {
    expect(Object.keys(tak).filter((f) => !(f in fakta))).toEqual([])
  })

  it('kommentarer räknas inte', () => {
    expect(svenskaRader('// en kommentar på svenska: åäö\nconst x = 1 // och här: ö\n/* block\n med ö */')).toBe(0)
    expect(svenskaRader('<p>Spela vidare – nästa giv väntar på dig, två gånger</p>')).toBe(1)
  })
})
