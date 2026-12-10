// Regelnamnen ur auction-decide.ts (beslutstabellens egna bud: svararens andra
// och tredje bud, öppnarens tredje och fjärde, slamgrenarna, Gerber-raderna,
// redubblingen och trumfvakten) → engelsk rubrik.

/** Svenska regelnamnet → engelsk rubrik (beslutstabellen). */
export const auctionDecideRegler: Record<string, string> = {
  // Sangtrappan och de stora balanserade händerna
  '6NT till spel': '6NT to play',
  '4NT kvantitativ': '4NT quantitative',
  '3NT till spel': '3NT to play',
  'slamavslut': 'slam sign-off',
  'pass': 'pass',
  // Stark 2♣ + positivt svar
  'sätter trumfen (slamintresse)': 'sets trumps (slam interest)',
  'till spel': 'to play',
  'höjning (GF)': 'raise (GF)',
  '2♣: rebud egen färg (GF)': '2♣: rebid own suit (GF)',
  'ny färg (GF)': 'new suit (GF)',
  'utgång': 'game',
  'rättelse till högfärg': 'correction to the major',
  '2♣: lillslam på solid egen färg': '2♣: small slam on a solid own suit',
  // Trumfsättning och placeringar
  'sätter trumfen (krav)': 'sets trumps (forcing)',
  'svararens pass': "responder's pass",
  '2/1 utgångskrav': '2/1 game force',
  '2/1: placerar utgång': '2/1: places game',
  'höjning till utgång': 'raise to game',
  'accepterar sanginbjudan': 'accepts notrump invitation',
  'rebid: pass': 'rebid: pass',
  'preferens (passad hands lågfärg)': "preference (passed hand's minor)",
  // NMF och fjärde färg
  'NMF: rebjuder egen högfärg': 'NMF: rebids own major',
  'NMF: höjer öppnarens lågfärg': "NMF: raises opener's minor",
  'NMF: trumfen satt': 'NMF: trumps agreed',
  'fjärde färg: 2NT (krav)': 'fourth suit: 2NT (forcing)',
  'fjärde färg: placerar utgång': 'fourth suit: places game',
  'fjärde färg: utgång i fit': 'fourth suit: game in the fit',
  'fjärde färg: 4NT (maximum)': 'fourth suit: 4NT (maximum)',
  'fjärde färg: 3NT (minimum)': 'fourth suit: 3NT (minimum)',
  // Redubblingen, Gerber och trumfvakten
  'pass på partnerns redubbling': "pass over partner's redouble",
  'Gerber': 'Gerber',
  'kvantitativ 4NT': 'quantitative 4NT',
  'sätter trumfen före essfrågan': 'sets trumps before the keycard ask',
}
