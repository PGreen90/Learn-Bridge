// Skills-spärren (scripts/skills-sparr.mjs) körs som lokal hook före varje
// Bash-kommando. Testet kör SKRIPTET så som hooken gör — JSON på stdin, svaret
// är utgångskoden (2 = nekat) — så att det som provas är det som skyddar.

import { describe, it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'

function kör(kommando: string): number | null {
  const indata = JSON.stringify({ tool_name: 'Bash', tool_input: { command: kommando } })
  return spawnSync(process.execPath, ['scripts/skills-sparr.mjs'], { input: indata }).status
}

describe('skills-spärren', () => {
  it.each([
    'npx skills add emilkowalski/skills',
    'npx -y skills@latest add foo/bar',
    'npx --yes skills add foo/bar -g',
    'cd Bridge && npx skills add foo/bar',
    'bunx skills add foo/bar',
    'pnpm dlx skills add foo/bar',
    'npx add-skill foo/bar',
    'skills add foo/bar',
    'claude plugin install nagot@marknad',
    'claude plugin marketplace add foo/bar',
    'claude mcp add server -- npx nagot',
  ])('nekar: %s', (kommando) => {
    expect(kör(kommando)).toBe(2)
  })

  it.each([
    'npm test',
    'npx vitest run src/skills-vakt.test.ts',
    'npx tsc',
    'git status',
    'git add skills-godkanda.json && git commit -m "skills add i texten"',
    'ls .agents/skills',
    'cat docs/arbetsrutiner.md',
  ])('släpper igenom: %s', (kommando) => {
    expect(kör(kommando)).toBe(0)
  })

  it('ägarens markör efter granskning släpper igenom', () => {
    expect(kör('SKILL_GRANSKAD=ja npx skills add foo/bar')).toBe(0)
  })

  it('oläsbar indata låser inte arbetet', () => {
    expect(spawnSync(process.execPath, ['scripts/skills-sparr.mjs'], { input: 'inte json' }).status).toBe(0)
  })
})
