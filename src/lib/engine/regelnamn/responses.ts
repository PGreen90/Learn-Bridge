// Regelnamnen ur responses.ts (svaret på 1♥/1♠ och 1♣/1♦) → engelsk rubrik.

/** Svenska regelnamnet → engelsk rubrik (svaret på 1 i färg). */
export const responsesRegler: Record<string, string> = {
  'svagt hoppskift': 'weak jump shift',
  'pass': 'pass',
  'tvetydig splinter': 'ambiguous splinter',
  'Jacoby 2NT': 'Jacoby 2NT',
  'Bergen limit': 'Bergen limit raise',
  'Bergen konstruktiv': 'Bergen constructive raise',
  'Bergen spärr': 'Bergen preemptive raise',
  'spärr till utgång': 'preemptive raise to game',
  'enkel höjning': 'simple raise',
  'semi-forcing 1NT': 'semi-forcing 1NT',
  'ny färg (1-läget)': 'new suit (one level)',
  'ny färg (2-läget)': 'new suit (two level)',
  '2-över-1 GF': '2-over-1 GF',
  '3NT till spel': '3NT to play',
  '2NT inbjudan': '2NT invitation',
  'oklart': 'unclear',
  'inverterad minor': 'inverted minor raise',
  'inverterad minor, svag': 'inverted minor raise, weak',
  'svagt hopp: 7+ klöver': 'weak jump: 7+ clubs',
  'gap-hand 1NT': 'gap hand 1NT',
  '1NT': '1NT',
}
