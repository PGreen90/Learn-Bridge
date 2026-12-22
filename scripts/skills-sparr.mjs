#!/usr/bin/env node
// SKILLS-SPÄRREN (2026-12-22) — stoppar installation av skills/plugins i samma
// sekund som kommandot körs. Kopplas in som PreToolUse-hook för Bash i den
// LOKALA `.claude/settings.json` (ospårad):
//
//   { "matcher": "Bash",
//     "hooks": [{ "type": "command", "command": "node scripts/skills-sparr.mjs" }] }
//
// Hooken får verktygsanropet som JSON på stdin. Exit 2 = neka, och texten på
// stderr går tillbaka till Claude. Allt annat släpps igenom (exit 0).
//
// Regeln: docs/arbetsrutiner.md, "nya skills granskas FÖRE installation".
// Markören SKILL_GRANSKAD=ja i kommandot är ägarens ja EFTER granskning och
// sätts aldrig utan det. Vakten src/skills-vakt.test.ts är andra försvarslinjen.

const KÖRARE = String.raw`(?:npx|bunx|pnpx|pnpm\s+dlx|yarn\s+dlx|npm\s+exec)`
const FLAGGOR = String.raw`(?:\s+-{1,2}[\w-]+(?:=\S+)?)*`
const SPÄRRAT = [
  // skills.sh-verktyget, med eller utan version: `npx skills add …`, `npx -y skills@latest …`
  new RegExp(String.raw`\b${KÖRARE}${FLAGGOR}\s+(?:skills|add-skill|openskills)(?:@\S+)?\b`, 'i'),
  // redan installerat verktyg: `skills add …`
  /(?:^|[;&|]\s*|\s)skills\s+(?:add|install|i)\b/i,
  // plugins, marknadsplatser och MCP-servrar
  /\bclaude\s+plugin\s+(?:install|add|marketplace)\b/i,
  /\bclaude\s+mcp\s+add(?:-json)?\b/i,
  /\bcodex\s+(?:plugin|mcp)\s+(?:install|add)\b/i,
]

export function spärrad(kommando) {
  if (/\bSKILL_GRANSKAD=ja\b/.test(kommando)) return false
  return SPÄRRAT.some((re) => re.test(kommando))
}

const körsDirekt = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())
if (körsDirekt) {
  let indata = ''
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', (d) => (indata += d))
  process.stdin.on('end', () => {
    let kommando = ''
    try {
      kommando = JSON.parse(indata)?.tool_input?.command ?? ''
    } catch {
      process.exit(0) // oläsbar indata: släpp igenom hellre än att låsa allt arbete
    }
    if (typeof kommando === 'string' && spärrad(kommando)) {
      process.stderr.write(
        'SKILLS-SPÄRREN: det här kommandot installerar en skill, plugin eller MCP-server ' +
          'och är stoppat. Följ regeln "nya skills granskas FÖRE installation" i ' +
          'docs/arbetsrutiner.md: hämta som text till karantän, läs allt, rapportera till ' +
          'ägaren. Först efter ägarens ja får kommandot köras med markören SKILL_GRANSKAD=ja.\n',
      )
      process.exit(2)
    }
    process.exit(0)
  })
}
