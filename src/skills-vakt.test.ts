// SKILLS-VAKTEN (2026-12-22) — spärr mot ogranskade skills.
//
// BAKGRUNDEN: i december 2026 hittades tusentals falska skills på skills.sh
// som stal lösenord, cookies och plånböcker på Windows. En skill är text som
// agenten LYDER — en falsk skill behöver bara be agenten köra ett skript.
// rebidz har installerat skills utifrån (`impeccable`, `emilkowalski/skills`)
// med just det installationsverktyget. Genomgången 2026-12-22 hittade inget
// fel, och den här vakten finns för att det ska förbli så.
//
// VAD VAKTEN GÖR: varje skill-mapp i projektet måste stå i godkännandelistan
// `skills-godkanda.json`. En skill med skript har en LÅST hash — ändras en
// enda byte blir sviten röd. En skill utan låst hash får bara innehålla text,
// och utifrån hämtad text får inte be agenten ladda ner eller köra något.
//
// VAD VAKTEN INTE GÖR: den stoppar inte en skadlig skill i samma sekund som
// den installeras — den larmar nästa gång testerna körs. Därför är regeln i
// docs/arbetsrutiner.md ("nya skills granskas FÖRE installation") första
// försvarslinjen, och vakten den andra.

import { describe, it, expect } from 'vitest'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

type Godkänd = { kalla: string; granskad: string; hash: string | null }
const lista = JSON.parse(readFileSync('skills-godkanda.json', 'utf8')) as {
  skills: Record<string, Godkänd>
  hemmappen: string[]
}

// Alla ställen där en agent letar skills i ett projekt.
const RÖTTER = ['.agents/skills', '.claude/skills', '.cursor/skills', '.codex/skills']

const ärMapp = (p: string) => {
  try {
    return statSync(p).isDirectory() // följer länkar: en symlänkad skill räknas
  } catch {
    return false
  }
}

function filerI(dir: string, prefix = ''): string[] {
  const ut: string[] = []
  for (const namn of readdirSync(dir).sort()) {
    const full = join(dir, namn)
    const rel = prefix ? `${prefix}/${namn}` : namn
    if (ärMapp(full)) ut.push(...filerI(full, rel))
    else ut.push(rel)
  }
  return ut
}

// Radslut normaliseras (CRLF → LF) så att samma skill ger samma hash på
// Windows och Linux; allt annat räknas byte för byte.
function mapphash(dir: string): string {
  const h = createHash('sha256')
  for (const rel of filerI(dir).sort()) {
    const text = readFileSync(join(dir, rel)).toString('latin1').replace(/\r\n/g, '\n')
    h.update(rel).update('\0').update(text, 'latin1').update('\0')
  }
  return h.digest('hex')
}

// Rader som ber agenten hämta eller köra något. Länkar till dokumentation är
// tillåtna; kommandon är det inte.
const FARLIGT =
  /\b(curl|wget|certutil|bitsadmin|mshta|powershell|pwsh|base64)\b|Invoke-|\biwr\b|\.(exe|ps1|bat|cmd|msi|scr|vbs)\b|\b(npx|bunx|pnpm dlx)\s|\bnpm (i|install)\b|\bpip3? install\b/i

const installerade = RÖTTER.filter(ärMapp).flatMap((rot) =>
  readdirSync(rot)
    .filter((namn) => ärMapp(join(rot, namn)))
    .map((namn) => ({ namn, dir: join(rot, namn) })),
)

describe('skills-vakten: bara granskade skills i projektet', () => {
  it('varje skill-mapp står i skills-godkanda.json', () => {
    const okända = installerade.filter((s) => !lista.skills[s.namn]).map((s) => s.dir)
    expect(okända, 'OGRANSKAD SKILL — kör den inte. Se docs/arbetsrutiner.md.').toEqual([])
  })

  it('skills med låst hash är oförändrade sedan granskningen', () => {
    const ändrade = installerade
      .filter((s) => lista.skills[s.namn]?.hash)
      .map((s) => ({ dir: s.dir, godkänd: lista.skills[s.namn].hash, nu: mapphash(s.dir) }))
      .filter((s) => s.godkänd !== s.nu)
    expect(ändrade, 'SKILL ÄNDRAD efter granskningen — granska om innan hashen byts.').toEqual([])
  })

  it('skills utan låst hash innehåller bara text', () => {
    const annat = installerade
      .filter((s) => lista.skills[s.namn] && !lista.skills[s.namn].hash)
      .flatMap((s) => filerI(s.dir).filter((f) => !/\.md$/i.test(f)).map((f) => `${s.dir}/${f}`))
    expect(annat, 'Skript i en skill kräver granskning + låst hash.').toEqual([])
  })

  it('utifrån hämtad skilltext ber inte agenten hämta eller köra något', () => {
    const träffar = installerade
      .filter((s) => {
        const g = lista.skills[s.namn]
        return g && !g.hash && g.kalla !== 'egen'
      })
      .flatMap((s) =>
        filerI(s.dir)
          .filter((f) => /\.md$/i.test(f))
          .flatMap((f) =>
            readFileSync(join(s.dir, f), 'utf8')
              .split('\n')
              .filter((rad) => FARLIGT.test(rad))
              .map((rad) => `${s.dir}/${f}: ${rad.trim().slice(0, 120)}`),
          ),
      )
    expect(träffar).toEqual([])
  })

  it('skills-lock.json nämner bara godkända skills', () => {
    if (!existsSync('skills-lock.json')) return
    const lås = JSON.parse(readFileSync('skills-lock.json', 'utf8')) as { skills?: Record<string, unknown> }
    expect(Object.keys(lås.skills ?? {}).filter((n) => !lista.skills[n])).toEqual([])
  })
})

// Globalt installerade skills (`npx skills add -g`) hamnar i hemmappen och
// gäller ALLA projekt. Där ska ingenting ligga utöver det som verktygen själva
// lägger dit (punktmappar som `.system` och namnen i listans `hemmappen`).
it('skills-vakten: inga okända skills i hemmappen', () => {
  const okända = ['.claude/skills', '.agents/skills', '.cursor/skills', '.codex/skills']
    .map((rot) => join(homedir(), rot))
    .filter(ärMapp)
    .flatMap((rot) =>
      readdirSync(rot)
        .filter((namn) => !namn.startsWith('.') && !lista.hemmappen.includes(namn))
        .map((namn) => join(rot, namn)),
    )
  expect(okända, 'OKÄND GLOBAL SKILL — kör den inte. Se docs/arbetsrutiner.md.').toEqual([])
})
