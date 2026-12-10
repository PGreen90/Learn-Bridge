// Regelnamnen ur slam.ts (svaren på essfrågan, damfrågan, kungfrågan, Gerber och Exclusion) → engelsk rubrik.
// Delade namn ('1430 RKC', 'slamavslut' …) har samma rubrik som i de andra
// familjerna (vakten i engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (slam.ts). */
export const slamRegler: Record<string, string> = {
  '1430 RKC': '1430 RKC',
  'Gerber': 'Gerber',
  'Exclusion': 'Exclusion',
  'Gerber kungfråga': 'Gerber king ask',
  'Sjöberg 5NT': '5NT king ask',
  'cue-bid': 'control bid',
  'trumfdam: ja + kung': 'queen ask: yes + king',
  'trumfdam: ja, ingen sidokung': 'queen ask: yes, no side king',
  'trumfdam: nej': 'queen ask: no',
}
