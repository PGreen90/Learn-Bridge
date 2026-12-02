// Vercel-cronen väcker nattbottarna (lagning 2026-12-02).
//
// Bakgrund: botspelet kör i GitHub Actions på schema (23:45 + reserver), men
// GitHubs schemaläggare garanterar ingen tid — i november kom körningarna 4–6 h
// sent, den 1 december 12–17 h sent, och natten till 2026-12-02 kom ingen alls
// före eftermiddagen: bottarna spelade inte nattens tävling.
//
// Vercel-cronen (som skapar givarna 23:05 UTC) är punktlig. Därför startar den
// botspelet DIREKT efter att givarna finns, via GitHubs workflow_dispatch — en
// sådan start köas inte bakom schemaläggaren. Schemat i arbetsflödet står kvar
// som reserv, och botspelet är idempotent, så dubbla starter är ofarliga.
//
// Nyckeln: GITHUB_BOTSPEL_TOKEN i Vercels miljö — en finkornig GitHub-nyckel
// med ENBART "Actions: läs och skriv" på Learn-Bridge. Egen nyckel med avsikt:
// felrapportens GITHUB_RAPPORT_TOKEN ska förbli "enbart Issues".
//
// Får ALDRIG kasta: givarna är kärnjobbet, väckningen är ett extra lager.

export const BOTSPEL_ARBETSFLODE = 'tavling-botspelare.yml'

export type BotspelStart = { startad: true } | { startad: false; fel: string }

export async function startaBotspel(token: string | undefined, repo: string): Promise<BotspelStart> {
  if (!token) return { startad: false, fel: 'GITHUB_BOTSPEL_TOKEN ej konfigurerad' }
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || repo.includes('..')) {
    return { startad: false, fel: `ogiltigt repo: ${repo}` }
  }
  try {
    const r = await fetch(
      `https://api.github.com/repos/${repo}/actions/workflows/${BOTSPEL_ARBETSFLODE}/dispatches`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
          'Content-Type': 'application/json',
          'User-Agent': 'rebidz-cron',
        },
        body: JSON.stringify({ ref: 'main' }),
        signal: AbortSignal.timeout(10_000),
      },
    )
    if (r.status === 204 || r.ok) return { startad: true }
    const text = (await r.text().catch(() => '')).slice(0, 200)
    return { startad: false, fel: `GitHub svarade ${r.status}: ${text}` }
  } catch (err) {
    return { startad: false, fel: String(err instanceof Error ? err.message : err) }
  }
}
