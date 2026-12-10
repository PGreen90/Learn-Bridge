// Regelnamnen ur contested-openings.ts (svararen när de stört vår svaga tvåa
// eller spärr) → engelsk rubrik. Delade namn ('pass', 'Ogust',
// 'konkurrenshöjning' …) har samma rubrik som i de andra familjerna (vakten i
// engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (störd svag tvåa/spärr). */
export const contestedOpeningsRegler: Record<string, string> = {
  'redubbling (värden)': 'redouble (values)',
  'cue (limithöjning+)': 'cuebid (limit raise+)',
  'Ogust': 'Ogust',
  'spärrhöjning': 'preemptive raise',
  '3NT till spel': '3NT to play',
  'straffdubbling': 'penalty double',
  'negativ dubbling': 'negative double',
  'ny färg (krav)': 'new suit (forcing)',
  'konkurrenshöjning': 'competitive raise',
  'pass': 'pass',
}
