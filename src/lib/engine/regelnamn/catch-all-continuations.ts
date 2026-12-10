// Regelnamnen ur catch-all-continuations.ts → engelsk rubrik. Delade namn
// ('pass', 'till spel', '2/1 utgångskrav', 'fjärde färg: …') har samma rubrik
// som i de andra familjerna. (Straffdubblingens regelnamn kommer ur doubles.ts.)

/** Svenska regelnamnet → engelsk rubrik (sista utvägs-svaren + kravets minimibud). */
export const catchAllContinuationsRegler: Record<string, string> = {
  'till spel': 'to play',
  'pass': 'pass',
  'fjärde färg: utgång i fit': 'fourth suit: game in the fit',
  'fjärde färg: placerar utgång': 'fourth suit: places game',
  '2/1 utgångskrav': '2/1 game force',
  'krav – rebjuder egen färg': 'forcing – rebids own suit',
  'krav – stödjer partnern': 'forcing – supports partner',
  'krav – ny färg': 'forcing – new suit',
  'krav – sang': 'forcing – notrump',
  'krav – billigaste bud': 'forcing – cheapest bid',
}
