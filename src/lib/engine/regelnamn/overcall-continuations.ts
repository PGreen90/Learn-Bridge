// Regelnamnen ur overcall-continuations.ts (inklivarens och advancerns fortsättningar) → engelsk rubrik.
// Regler som funktionerna bara skickar vidare ur andra moduler (respondTo1NT,
// openerRebidAfter1NTResponse, responderRebidIn1NTAuction, placeAfterTransferSupport,
// openerThirdBidIn1NTAuction, penaltyDouble) står i de modulernas tabeller.

/** Svenska regelnamnet → engelsk rubrik (inklivarens och advancerns fortsättningar). */
export const overcallContinuationsRegler: Record<string, string> = {
  // 1NT-inklivet (systems on)
  'stört MSS efter 1NT-inkliv: 3NT': 'MSS interfered after 1NT overcall: 3NT',
  'till spel': 'to play',
  'pass': 'pass',
  // Inklivarens andra tur
  'rättelse till inklivsfärgen': 'correction to the overcall suit',
  'stöd åt advancern': 'support for the advancer',
  'inklivaren efter 1NT: utgång': 'overcaller after 1NT: game',
  'inklivaren efter 1NT: inbjudan': 'overcaller after 1NT: invitation',
  'inklivaren efter 1NT: slutbud': 'overcaller after 1NT: sign-off',
  'inklivaren efter 1NT: ny färg': 'overcaller after 1NT: new suit',
  'inklivaren efter 1NT: pass': 'overcaller after 1NT: pass',
  'inklivaren svarar cue-höjning (utgång)': 'overcaller answers cue raise (game)',
  'inklivaren svarar cue-höjning (minimum)': 'overcaller answers cue raise (minimum)',
  'andra cuen: inklivaren var svag': 'second cuebid: overcaller was weak',
  'inklivaren svarar andra cuen (utgång)': 'overcaller answers second cuebid (game)',
  'inklivaren svarar andra cuen (minimum)': 'overcaller answers second cuebid (minimum)',
  'inklivaren antar cue-inbjudan': 'overcaller accepts cuebid invitation',
  'inklivaren avböjer cue-inbjudan': 'overcaller declines cuebid invitation',
  'överklivaren tävlar (cue-höjning)': 'overcaller competes (cue raise)',
  'inklivaren svarar fit-jump (utgång)': 'overcaller answers fit jump (game)',
  'inklivaren svarar fit-jump (minimum)': 'overcaller answers fit jump (minimum)',
  // Det egna tvåfärgsinklivet
  'tvåfärgsinkliv: flykt': 'two-suited overcall: escape',
  'tvåfärgsinkliv: bjuder vidare (stark)': 'two-suited overcall: bids on (strong)',
  // Advancerns senare bud
  'preferens till inklivsfärgen': 'preference to the overcall suit',
  'advancern bjuder utgång med fit (konkurrens)': 'advancer bids game with fit (competition)',
  'advancern tävlar till fiten (lagen om totala stick)': 'advancer competes to the fit (Law of Total Tricks)',
  'cue-höjningens fortsättning (limit stannar)': 'cue raise continuation (limit stops)',
  'cue-höjningens fortsättning (inbjudan)': 'cue raise continuation (invitation)',
  'cue-höjningens fortsättning (andra cuen)': 'cue raise continuation (second cuebid)',
  'cue-höjningens fortsättning': 'cue raise continuation',
  // Partnerns dubbling, preferens, enkla höjningen
  'inklivaren sitter kvar på partnerns dubbling': "overcaller leaves in partner's double",
  'inklivaren drar ur partnerns dubbling': "overcaller pulls partner's double",
  'preferens till advancerns första färg': "preference to the advancer's first suit",
  'inklivaren till utgång': 'overcaller bids game',
  'inklivarens utgångsförsök (ny färg)': "overcaller's game try (new suit)",
  'inklivarens utgångsinvit': "overcaller's game invitation",
  'inklivaren passar höjningen': 'overcaller passes the raise',
  'inklivaren tävlar till fiten (lagen om totala stick)': 'overcaller competes to the fit (Law of Total Tricks)',
  'inklivaren tävlar i ozon (13+)': 'overcaller competes not vulnerable (13+)',
  'advancern tävlar med fjärde trumfen (lagen om totala stick)': 'advancer competes with the fourth trump (Law of Total Tricks)',
  'rebid: pass': 'rebid: pass',
  'advancern passar tävlingsbudet': 'advancer passes the competitive bid',
  'advancern accepterar utgångsförsöket': 'advancer accepts the game try',
  'advancern avböjer utgångsförsöket': 'advancer declines the game try',
}
