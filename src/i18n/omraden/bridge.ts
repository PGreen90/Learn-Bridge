// Gemensamma bridgeord för hela gränssnittet (språkplanen etapp 3). Varje
// område (spelbordet, tävlingarna, borden, träningen) läser väderstreck och
// andra grundord HÄRIFRÅN, så samma sak alltid heter samma sak
// (docs/ordlista-en.md §3).
//
// OBS: motorns egna texter (budförklaringar m.m.) använder fortfarande
// SEAT_LABEL i lib/bidding.ts — de flyttas i etapp 4.

export const bridgeSv = {
  /** Väderstrecken utskrivna. */
  seats: { N: 'Nord', E: 'Öst', S: 'Syd', W: 'Väst' },
  /** Väderstrecken som en bokstav (budtabellen, kompassen). */
  seatLetters: { N: 'N', E: 'Ö', S: 'S', W: 'V' },
  /** Paren. */
  pairs: { NS: 'NS', EW: 'ÖV' },
}

export const bridgeEn: typeof bridgeSv = {
  seats: { N: 'North', E: 'East', S: 'South', W: 'West' },
  seatLetters: { N: 'N', E: 'E', S: 'S', W: 'W' },
  pairs: { NS: 'NS', EW: 'EW' },
}
