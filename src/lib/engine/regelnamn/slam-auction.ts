// Regelnamnen ur slam-auction.ts (slamsekvensen: kontrollbud, essfrågan, Exclusion, MSS-slammen) → engelsk rubrik.
// Delade namn ('1430 RKC', 'slamavslut' …) har samma rubrik som i de andra
// familjerna (vakten i engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (slam-auction.ts). */
export const slamAuctionRegler: Record<string, string> = {
  '1430 RKC': '1430 RKC',
  'pass': 'pass',
  'slamavslut': 'slam sign-off',
  'svararens pass': "responder's pass",
  'sätter trumfen (krav)': 'sets trumps (forcing)',
  'till spel': 'to play',
  'utgång': 'game',
  'Exclusion': 'Exclusion',
  'Exclusion: stopp': 'Exclusion: sign-off',
  'MSS: minorutgång': 'MSS: minor-suit game',
  'RKC: dam nekad': 'RKC: queen denied',
  'RKC: rättelse': 'RKC: correction',
  'RKC: stopp': 'RKC: sign-off',
  'Sjöberg 5NT': '5NT king ask',
  'cue-bid': 'control bid',
  'cue: avslut': 'control bids: sign-off',
  'slaminbjudan: accept': 'slam invitation: accept',
  'slaminbjudan: avböjer': 'slam invitation: decline',
  'trumfdam-fråga': 'queen ask',
}
