import { describe, expect, it } from 'vitest'
import { isAlertRule as oldIsAlertRule } from './alerts'
import { FORCING_LABEL, forcingOf, isAlertRule, knownForcingRules, ruleInfo } from './rules'

// Den KOMPLETTA uppsättningen regelnamn som budmotorn faktiskt producerar
// (utvunnen ur `rule: '...'` i src/lib/engine, exkl. testfiler). Hålls i synk
// med koden – ett nytt regelnamn ska läggas till här OCH i registret.
const ALL_ENGINE_RULES: string[] = [
  '1430 RKC', '1NT (12–14)', '1NT', '1NT-inkliv', '2-över-1 GF',
  '2NT (15–18)', '2NT (18–19)', '2NT inbjudan', '2NT', '2NT-inkliv (15–18)',
  '2NT-inkliv: transfer', '2NT-inkliv: fullföljd transfer', '2NT-inkliv: super-accept',
  '2NT-inkliv: till spel', '2NT-inkliv: inbjudan', '2NT-inkliv: utgång', '2NT-inkliv: stannar',
  '2♣-positivt', '2♦ väntebud', '3NT direkt (förnekar stopp)', '3NT till spel',
  'Gambling 3NT', 'Gambling: 4♣ pass eller rätta', 'Gambling: 5♣ pass eller rätta', 'Gambling: 4M till spel', 'Gambling: rättelse', 'inkliv över Gambling 3NT', '4NT kvantitativ', '5-korts högfärg', '6NT till spel', 'Bergen game try',
  'game try: kortfärg', 'game try: accepterar', 'game try: signoff',
  'Bergen konstruktiv', 'Bergen limit', 'Bergen spärr', 'DONT 2♠ (spader)',
  'DONT X (enfärg)', 'DONT relä', 'DONT tvåfärg', 'Drury', 'Drury: lätt öppning',
  'Drury: riktig öppning', 'Drury: utgångsförsök', 'Exclusion', 'Gerber kungfråga',
  'Gerber', 'kvantitativ 4NT', 'Gerber: stannar', 'Jacoby 2NT', 'Jacoby-transfer', 'Jacoby: 3NT',
  'Jacoby: kortfärg', 'Jacoby: minimum', 'Jacoby: sidofärg', 'Jacoby: slamintresse',
  'Jordan 2NT',
  
  'MSS-svar',
  'Mathe 1NT (minorer)', 'Mathe X (högfärger)', 'Michaels', 'Minor Suit Stayman',
  'Minor Suit Stayman: höjning',
  'NT med stopp', 'NT utan stopp', 'cue (utgångskrav)', '1NT (6–10)', 'NT-svar', 'Ogust', 'Ogust: max/bra', 'Ogust: max/dålig',
  'Ogust: max/utmärkt', 'Ogust: min/bra', 'Ogust: min/dålig', 'Sjöberg 5NT',
  'Smolen', 'Puppet Stayman', 'Puppet-svar', 'Puppet-svar: ingen högfärg', 'Puppet: 4 spader', 'Puppet: 4 hjärter', 'Puppet: båda högfärgerna', 'Puppet: båda, slamintresse', 'Puppet: trumf satt, slamintresse', 'väljer utgång efter Puppet', 'transfer: 4 spader', 'transfer: 5 hjärter', 'Stayman', 'Stayman-svar', 'Texas (2NT)', 'Texas',
  'X (stark/takeout)', 'accepterar inbjudan', 'accepterar slaminbjudan', 'accepterar',
  'andra negativa', 'cue (krav)', 'cue (limithöjning+)', 'cue (stark tvåfärg)',
  'cue-bid', 'enkel höjning', 'enkelt inkliv', 'fjärde färg krav', 'fullföljd Texas',
  'fullföljd transfer', 'färgbud', 'fritt bud', 'gap-hand 1NT', 'hopp i egen färg (inbjudan)',
  'höjning av fritt bud', 'höjning av fritt bud (inbjudan)', 'höjning av fritt bud (utgång)',
  'inbjudan efter höjt fritt bud', 'utgång efter höjt fritt bud', 'preferens till inklivsfärgen',
  'hoppbud (inbjudan)', 'hoppinkliv', 'hoppskift', 'höjning (GF)', 'höjning av minor',
  'höjning till utgång', 'höjning', 'inbjudan (limithöjning)', 'inbjudan (ny färg)', 'inbjudan',
  'inverterad minor', 'inverterad minor, svag', 'inverterad: 2NT', 'inverterad: 3NT',
  'inverterad: broms', 'inverterad: minimum', 'inverterad: stopp-visning',
  'passad höjning: 2NT', 'passad höjning: stopp-visning', 'passad höjning: 3NT', 'passad höjning: broms',
  'konkurrenshöjning', 'krav-svar',
  'lättöppning', 'minor-regeln', 'minorfråga (2NT)', 'minorsvar', 'naturligt inkliv', 'negativ dubbling',
  'ny färg (1-läget)', 'ny färg (2-läget)', 'ny färg (GF)', 'ny färg (krav)', 'ny färg', 'ny färg efter 1NT',
  'oklart', 'ovanlig 2NT', 'pass', 'resonemang', 'preferens (GF)', 'preferens', 'rebid: 2NT (18–19)',
  'rebid: 2NT (22–24)', 'rebid: 3NT (25–27)', 'rebid: 4NT (28–30)', 'rebid: 3NT (GF)', 'rebid: 3NT',
  'rebid: egen färg (GF)', 'rebid: egen färg', 'rebid: feature', 'rebid: hopp (inbjudan)', 'rebid: hoppskift',
  'rebid: krav-färg', 'rebid: ny färg', 'rebid: pass', 'rebid: reverse', 'rebid: signoff',
  'rebid: stanna', 'rebid: stöd (GF)', 'rebid: 2NT (GF)', 'rebid: ny färg (GF)', '2/1: försenat stöd', '2/1: hopphöjning (slamdriv)', '2/1: sangförslag', '2/1: höjning (GF)', 'rebid: stöd', 'rebid: utgång', 'rebjuden färg',
  'redubbling', 'regeln om 15', 'responsiv dubbling', 'reverse', 'RKC: rättelse', 'avböjer inbjudan: rättelse', 'semi-forcing 1NT', 'slamavslut',
  'splinter-relä', 'splinter: kortfärg', 'spärr till utgång', 'spärr', 'spärr-pass', 'spärrhöjning',
  'stark 2♣', 'stöddubbling', 'superaccept', 'svag tvåa', 'svagt hoppskift',
  'svararens pass', 'svararens signoff', 'till spel', 'transfer (2NT)',
  'trumfdam: ja + kung', 'trumfdam: ja, ingen sidokung', 'trumfdam: nej',
  'tvetydig splinter', 'upplysningsdubbling', 'utgång',
  // Regler som fanns i motorn men saknades här OCH i registret (hittade av
  // betydelsesvepet, motorbytet etapp 1, 2026-09-04).
  'New Minor Forcing', 'svar på New Minor Forcing', 'placering efter NMF',
  'ny lågfärg (passad hand)', 'preferens (passad hands lågfärg)',
  'inklivaren tävlar till fiten (lagen om totala stick)',
  '2NT-checkback', 'svar på 2NT-checkback', 'placering efter 2NT-checkback',
  '2NT-återbud (5-3-jakt)', 'svar på 2NT-återbud (5-3-jakt)',
  'svar på fjärde färg', 'fjärde färg: placerar utgång', 'fjärde färg: utgång i fit', 'fjärde färg: 2NT (krav)', 'fjärde färg: 3NT (minimum)', 'fjärde färg: 4NT (maximum)',
  '2/1: fortsättning', 'rebjuden färg (inbjudan)', 'hopphöjning (inbjudan)',
  'inbjudan antagen', 'accepterar sanginbjudan', 'väljer högfärgsutgång', 'väljer utgång efter Smolen',
  'Drury: accepterar utgångsförsök', 'slaminbjudan', 'slaminbjudan: accept',
  'slamtrevare efter 3NT', 'cue: avslut', 'krav – rebjuder egen färg',
  'krav – stödjer partnern', 'krav – ny färg', 'krav – sang', 'stöd-cue (slamintresse)',
  'RKC: stopp',
  // Beslutstabellen familj 4a (2026-09-05): svararen sätter utgång efter öppnarens höjning av 2/1-högfärgen.
  '2/1 utgångskrav',
  // §5b beslut 1 (2026-09-05): färgvisningen efter NMF utan stöd och öppnarens svar.
  'NMF: rebjuder egen högfärg', 'NMF: höjer öppnarens lågfärg', 'NMF: trumfen satt', 'NMF: sangförslag', 'NMF: höjning (GF)',
  // §5b beslut 3 (2026-09-05): fast arrival efter reverse i högfärg.
  'reverse: höjning (stark)', 'reverse: utgång',
  // §5b beslut 7 (2026-09-06): svararens andra bud utan 3-stöd efter 2♣–positivt–öppnarens egen färg.
  '2♣: rebud egen färg (GF)', 'rättelse till högfärg',
  // §5b beslut 13 (2026-09-07): öppnarens svar på svararens naturliga nya färg efter 2/1.
  '2/1: svar på ny färg', '2/1: placerar utgång',
  // Etapp 4 familj 1 (2026-09-08): inkliv och advance i tabellen (overcalls.ts, overcall-continuations.ts, competitive-slam.ts).
  'fit-jump', 'advance tvåfärg (preferens)', 
  'tvåfärgsinkliv: flykt', 'tvåfärgsinkliv: bjuder vidare (stark)', 'stöd åt advancern',
  // Inklivarens återbud efter partnerns 1NT (felrapport #161)
  'inklivaren efter 1NT: utgång', 'inklivaren efter 1NT: inbjudan', 'inklivaren efter 1NT: slutbud', 'inklivaren efter 1NT: ny färg',
  // Inklivaren efter advancerns enkla höjning (felrapport #85/#86)
  'inklivarens utgångsförsök (ny färg)', 'inklivarens utgångsinvit', 'inklivaren till utgång',
  'inklivaren passar höjningen', 'advancern accepterar utgångsförsöket', 'advancern avböjer utgångsförsöket',
  // Svararens semi-forcing 2♠ efter 1♥–1♠–2♥ + öppnarens 3♥ på den (ägarens struktur 2026-09-28).
  'rebjuden färg (semi-forcing)', 'rebid: egen färg (inbjudan)',
  // Öppnarens svar på negativ dubbling när fjärde hand bjudit vidare (felrapport #88).
  'öppnarens dubbling (visa din hand)', 'visar handen efter öppnarens dubbling', 'öppnaren efter högfärgssvaret',
  // Inklivaren efter partnerns dubbling av deras bud över inklivet (felrapport #90).
  'inklivaren drar ur partnerns dubbling', 'inklivaren sitter kvar på partnerns dubbling',
  // Läge 3-paketet (ägarbeslut 2026-09-28): dubbelanpassningen 4♦ och öppnarens kontrollbud på den.
  'dubbelanpassning', 'kontrollbud',
  // Ovanlig 2NT-fortsättningen, ostörd (unusual-2nt-continuations.ts, 2026-09-21/22).
  'advance ovanlig 2NT: cue (utgångsintresse)', 'advance ovanlig 2NT: spärrhöjning', 'advance ovanlig 2NT: 3NT', 'advance ovanlig 2NT: egen färg',
  'advance ovanlig 2NT: utgång',
  'efter ovanlig 2NT: passar avslutet', 'efter ovanlig 2NT: inbjudan', 'efter ovanlig 2NT: utgång', 'efter ovanlig 2NT: svag efter cue',
  'efter ovanlig 2NT: stark efter cue', 'efter ovanlig 2NT: accepterar inbjudan',
  'efter ovanlig 2NT: avböjer inbjudan', 'efter ovanlig 2NT: utgång efter cue', 'efter ovanlig 2NT: stannar efter cue', 'utgång på självbärande färg', 'advance hoppinkliv: 3NT', 'advance hoppinkliv: ny färg', 'advance 3-lägesinkliv: ny färg', 'advance 3-lägesinkliv: svar',
  // Michaels-fortsättningen, ostörd (michaels-continuations.ts, 2026-09-22).
  'advance Michaels: cue (utgångsintresse)', 'advance Michaels: spärrhöjning', 'advance Michaels: 3NT', 'advance Michaels: egen färg',
  'advance Michaels: utgång', 
  'Michaels: passar avslutet', 'Michaels: inbjudan', 'Michaels: utgång', 'Michaels: svag efter cue',
  'Michaels: stark efter cue', 'Michaels: accepterar inbjudan',
  'Michaels: avböjer inbjudan', 'Michaels: utgång efter cue', 'Michaels: stannar efter cue',
  // Sen cue efter deras 1NT-svar (sen-cue-continuations.ts, felrapport #110).
  'sen cue (båda högfärgerna)',
  'advance sen cue: preferens', 'advance sen cue: cue (utgångsintresse)', 'sen cue: passar avslutet',
  'sen cue: minimum efter cue', 'sen cue: maximum efter cue', 'sen cue: utgång efter cue', 'sen cue: stannar efter cue',
  // Störd överföring efter vårt 1NT (nt-transfer-stord.ts, 2026-09-20/21).
  'störd överföring: tävlar', 'störd överföring: utgång', 'störd överföring: till utgång',
  'inklivaren svarar cue-höjning (utgång)', 'inklivaren svarar cue-höjning (minimum)', 'överklivaren tävlar (cue-höjning)',
  'inklivaren svarar fit-jump (utgång)', 'inklivaren svarar fit-jump (minimum)',
  
  'advancern tävlar till fiten (lagen om totala stick)', 'advancern bjuder utgång med fit (konkurrens)',
  'cue-höjningens fortsättning', 'cue-höjningens fortsättning (limit stannar)',
  'cue-höjningens fortsättning (inbjudan)', 'inklivaren antar cue-inbjudan', 'inklivaren avböjer cue-inbjudan', // felrapport #119
  'cue-höjningens fortsättning (andra cuen)', 'inklivaren svarar andra cuen (utgång)', 'inklivaren svarar andra cuen (minimum)', 'andra cuen: inklivaren var svag',
  'konkurrens-slaminvit (RKC)', 'konkurrens-slam: placering', 'konkurrens-slam: stopp',
  // Etapp 4 familj 2 (2026-09-08): dubblingsfamiljen (double-continuations.ts).
  'dubblaren höjer till 3NT', 'svar på dubblarens cue',
  // När de stör vår öppning (etapp 4 familj 3, 2026-09-08)
  'negativ-dubblarens utgång', 'negativ-dubblarens invit-fortsättning', 'negativ-dubblarens preferens',
  'höjning efter negativ dubbling (utgång)', 'höjning efter negativ dubbling (inbjudan)', 'höjning efter negativ dubbling (enkel)', 'höjning efter negativ dubbling (pass)',
  'straffdubbling',
  // Öppnarens och svararens fortsättning när de stört (etapp 4 familj 4, 2026-09-08; contested-continuations.ts, overcalls.ts)
  'svar på cue-höjning', 'öppnaren bjuder utgång i konkurrens', 'öppnaren bjuder 3NT i konkurrens', 'maximal dubbling (game try)',
  // Hål D steg 2 (2026-09-30; cue-raise-continuations.ts): cue-höjningens fortsättning i högfärg
  'svar på cue-höjning: 3NT (14–15)', 'svar på cue-höjning: kontrollbud', 'svar på cue-höjning: utgång (ingen kontroll)',
  'kontrollbud efter cue-höjning', 'cue-höjning: inget mer att visa', 'cue-höjning: stannar i utgång',
  'cue-höjning: rättar till trumf', 'cue-höjning: passar 3NT', 'cue-höjning: avslutat',
  'öppnaren konkurrerar (6:e trumfen)', 'öppnaren passar i konkurrens', 'accepterar game-try', 'avböjer game-try',
  'avböjer sanginbjudan', 'öppnarens 3NT i konkurrens', 'öppnarens 2NT-inbjudan i konkurrens',
  'öppnarens cue (utgångskrav i konkurrens)', 'öppnarens cue (extra i konkurrens)', 'öppnarens inbjudande höjning (konkurrens)', 'öppnarens tävlande höjning (tre kort)',
  'öppnarens höjning (konkurrens)', 'öppnaren tävlar (egen 6+ färg)', 'öppnaren tävlar (stödjer partnern)',
  'öppnaren tävlar efter partnerns pass (egen 6+ färg)', 'öppnarens återöppningsdubbling (partnern passade)',
  'öppnarens återöppningsdubbling (utpassningssits)', 'öppnaren tävlar i utpassningssits (egen 6+ färg)',
  'öppnaren tävlar i utpassningssits (egen 5+ färg)',
  'öppnarens återöppningsdubbling (extra, utpassningssits)',
  'återbud i konkurrens: egen 6+ färg', 'återbud i konkurrens: sang', 'återbud i konkurrens: sang (18–19)',
  'återbud i konkurrens: ny färg', 'återbud i konkurrens: reverse', 'återbud i konkurrens: egen färg (minimum)',
  'återbud i konkurrens: 5-4 utan stopp', 'fritt bud: rebjuder egen 6+ (konkurrens)', 'fritt bud: 3NT med stopp', 'fritt bud: 2NT med stopp',
  'svar på partnerns cue', 'fritt bud: utgång i egen färg', 'fritt bud: rebjuder egen färg', 'fritt bud: utgång med fit',
  'fritt bud: utgång i sang', 'fritt bud: stannar', 'fritt bud: cue (utgångskrav)', 'fritt bud: inbjudande höjning',
  'negativ-dubblarens cue (utgångskrav)', 'svar på återöppningsdubbling', 'svar på återöppningsdubbling (utgång)',
  'straffpass (återöppningsdubbling)',
  // Etapp 4 familj 9 (2026-09-10): störda regler som fick kravnivå i registret
  // (betydelsesvepet stört; auction-meaning.probe.test.ts).
  'svar på negativ dubbling', 'svar på negativ dubbling: 2NT', 'svar på negativ dubbling: egen färg', 'negativ-dubblaren tar ut 2NT', 'upplysningsdubbling (stark)', 'fritt svar på upplysningsdubbling',
  'straff/värden', 
  'redubbling (värden)', 'svar på stöddubbling', 'dubblaren höjer (inbjudan)',
  'dubblaren accepterar inbjudan', 'dubblaren bjuder utgång', 'dubblarens svar på cue',
  'starkt återbud', 'starkt återbud (lägsta)', 'tvångssvar (utan stöd)', 'svar på tvåfärgs-cue',
  'svar på cue (svag tvåa): minimum', 'svar på cue (svag tvåa): utgång', 'svar på cue (svag tvåa): 3NT',
  'starkt återbud (hopp)',
  'stört 2NT: X visar högfärg', 'stört 2NT: femkorts högfärg', 'stört 2NT: rättar till spader', 'stört 2NT: svar på X', 'stört 2NT: väckning', 'stört 2NT: uttag', 'stört 2NT: utgång', 'stört 2NT: 3NT',
  'transfer: andra färg i konkurrens', 'transfer: preferens',
  'dubblad överföring: värden', 'dubblad överföring: öppnarens återbud',
  'stulet bud: Stayman', 'stulet bud: överföring', 'Lebensohl 2NT', 'Lebensohl: relä 3♣', 'Lebensohl: upplysningsdubbling', 'Lebensohl: Stayman utan stopp', 'Lebensohl: Stayman med stopp', 'Lebensohl: 3NT utan stopp', 'Lebensohl: 3NT med stopp', 'stört 1NT: slutbud', 'stört 1NT: inbjudan via 2NT', 'stört 1NT: utgångskrav i färg', 'stört 1NT: straffpass', 'stört 1NT: svar på upplysningsdubblingen', 'stört 1NT: svar på Stayman-överbudet', 'stört 1NT: flyr 3NT utan stopp', 'stört 1NT: höjer kravfärgen', 'stört 1NT: 3NT på kravfärgen', 'placerar efter upplysningsdubblingen', 'stört 2♣: svararens pass', 'stört 2♣: straffdubbling', 'stört 2♣: svararens sang', 'kravpass', 'kravpass: straffdubbling', 'kravpass: bjuder vidare', 'efter straffpass: kravpass', 'efter straffpass: straffdubbling', 'efter straffpass: bjuder egen färg', 'efter straffpass: sitter kvar', 'efter straffpass: bjuder i stället för att dubbla', 'straff-X (andra ronden)', 'återöppning med högfärg (1NT)', 'utgångsval: rättar till högfärgen', 'naturligt inkliv (1NT)', '2NT-inkliv (12–15)',
  'stödhöjning – utgång', 'stödhöjning – enkel höjning (minimum)', 'stödhöjning – hopphöjning (inbjudan)',
  'accepterar (minimum)', 'accepterar utgång', 'cue-advancerns dom (3NT)',
  'Jordan: utgång', 'Jordan: minimum', 'Jordan: höjning till utgång',
  'DONT pass-eller-rätta', 'DONT: rättelse (tvåfärg)', 'DONT: rättelse',
  // Betydelsesvepet 2026-10-02 (felrapport #95): regler motorn producerade utan
  // kravnivå i registret — damfrågan, Exclusion-stoppet och placeringar.
  'trumfdam-fråga', 'RKC: dam nekad', 'Exclusion: stopp', 'kvantitativ 4NT: accept',
  'reverse: 3NT', 'reverse: utgång i fiten', 'till spel (3NT)', '2♣: lillslam på solid egen färg',
  'accepterar slamtrevare', 'slamhöjning av 3NT', 'slaminbjudan: avböjer',
  'sätter trumfen (slamintresse)', // 2♣–pos–3m–4m: trumfen först, kontrollbuden efter (ägarbeslut 2026-10-04)
  'sätter trumfen (krav)', // 1m–1M–3m–4m: träff + föredrar färgen, kontrollbuden efter (ägarbeslut 2026-10-07)
  'sätter trumfen före essfrågan', // trumfvakten (ägarbeslut 2026-10-02: 4NT = senast äkta bjudna färg)
  // Felrapport #98 (2026-10-06): redubblarens andra bud efter 1M–(X)–XX–(färg)–P–(P).
  'redubblaren: utgång', 'redubblaren: inbjudan', 'redubblaren: straffdubbling',
  // Upprepad upplysningsdubbling (ägarbeslut 2026-10-08, provspel frö 20275065).
  'upprepad upplysningsdubbling', 'svar på upprepad dubbling',
  // Negativ dubbling enligt experterna (2026-10-08).
  'cue efter negativ dubbling (krav)', 'svar på cue efter negativ dubbling',
  'negativ-dubblarens preferens (visar andra högfärgen)', 'svar på negativ dubbling (andra högfärgen)',
  // 2026-11-15: felrapport #127 (stört 2♣) + förslagen #122 (1♦–3♣) och #123 (tävla 3M).
  'stört 2♣: egen färg', 'stört 2♣: sang', 'stört 2♣: dubbling', 'svar på 2♣-öppnarens dubbling',
  'svagt hopp: 7+ klöver',
  // 2026-11-22: felrapport #129 (störd inverterad lågfärgshöjning) + #131 (stört MSS efter 1NT-inkliv).
  'störd inverterad: pass', 'störd inverterad: dubbling', 'störd inverterad: sang', 'störd inverterad: ny färg',
  'störd inverterad: minimum', 'störd inverterad: utgångskrav', 'störd inverterad: kontrollhopp',
  'störd inverterad: svararen med stopp', 'störd inverterad: svararen utan stopp (13+)', 'störd inverterad: svararen utan stopp (minimum)',
  'störd inverterad: öppnaren höjer sangen', 'störd inverterad: öppnaren passar',
  'störd inverterad: utgång efter utgångskravet', 'störd inverterad: svararen stöder nya färgen',
  'svar på kontrollhopp: kontrollbud', 'svar på kontrollhopp: ingen kontroll', 'efter kontrollsvaret: stannar i utgång',
  'stört MSS efter 1NT-inkliv: 3NT',
  // 2026-12-08: felrapport #135 (1NT–3m) och #138/#139 (ny färg efter överföringen).
  'lågfärg, slamintresse (1NT)', 'stoppsvar på lågfärgen (1NT)', 'stöd efter transfer (krav)',
  // 2026-11-16: redubblingens betydelse (ägarstruktur, förslag #128).
  'pass på partnerns redubbling',
  'redubbling (tre stöd)', 'stödredubbling', 'ny färg över X', '1NT över X',
  'efter XX: minimum', 'efter XX: inbjudan', 'efter XX: utgång', 'efter XX: egen färg', 'efter XX: ny färg', 'efter XX: sang', 'efter XX: straffdubbling',
  'redubblaren: stöd', 'redubblaren: sang', 'redubblaren: sang (inbjudan)', 'redubblaren: egen färg',
  'svar på stödredubbling', 'svar på stödredubbling (inbjudan)', 'svar på stödredubbling (minimum)', 'stödredubblaren: inbjudan', 'stödredubblaren: utgång',
  'inklivaren tävlar i ozon (13+)', 'advancern tävlar med fjärde trumfen (lagen om totala stick)', 'advancern passar tävlingsbudet',
]

describe('regelregistret – kravnivå (forcing)', () => {
  it('känner en kravnivå för VARJE regel motorn producerar (fullständigt)', () => {
    const missing = ALL_ENGINE_RULES.filter((r) => forcingOf(r) === undefined)
    expect(missing).toEqual([])
  })

  it('har inga föräldralösa registerposter (varje post produceras av motorn)', () => {
    const known = new Set(ALL_ENGINE_RULES)
    const orphans = knownForcingRules().filter((r) => !known.has(r))
    expect(orphans).toEqual([])
  })

  it('facit: nyckelkonventionernas kravnivå', () => {
    // Utgångskrav (GF) får ALDRIG tappas (FAS 1 punkt 4).
    expect(forcingOf('2-över-1 GF')).toBe('utgangskrav')
    expect(forcingOf('Jacoby 2NT')).toBe('utgangskrav')
    expect(forcingOf('fjärde färg krav')).toBe('utgangskrav')
    expect(forcingOf('2♣-positivt')).toBe('utgangskrav')
    expect(forcingOf('Smolen')).toBe('utgangskrav')
    expect(forcingOf('Minor Suit Stayman')).toBe('utgangskrav')
    expect(forcingOf('tvetydig splinter')).toBe('utgangskrav')
    // Krav 1 rond.
    expect(forcingOf('ny färg (1-läget)')).toBe('krav-1-rond')
    expect(forcingOf('reverse')).toBe('krav-1-rond')
    expect(forcingOf('Stayman')).toBe('krav-1-rond')
    expect(forcingOf('Jacoby-transfer')).toBe('krav-1-rond')
    expect(forcingOf('negativ dubbling')).toBe('krav-1-rond')
    // Semi-krav (semi-forcing 1NT – öppnaren får passa).
    expect(forcingOf('semi-forcing 1NT')).toBe('semi-krav')
    // Inbjudan.
    expect(forcingOf('Bergen limit')).toBe('inbjudan')
    expect(forcingOf('2NT inbjudan')).toBe('inbjudan')
    expect(forcingOf('Drury')).toBe('inbjudan')
    // Slamintresse.
    expect(forcingOf('1430 RKC')).toBe('slamintresse')
    expect(forcingOf('cue-bid')).toBe('slamintresse')
    expect(forcingOf('4NT kvantitativ')).toBe('slamintresse')
    // Avslut.
    expect(forcingOf('pass')).toBe('avslut')
    expect(forcingOf('3NT till spel')).toBe('avslut')
    expect(forcingOf('höjning till utgång')).toBe('avslut')
    expect(forcingOf('Bergen spärr')).toBe('avslut')
    // Ej krav.
    expect(forcingOf('enkel höjning')).toBe('ej-krav')
    expect(forcingOf('enkelt inkliv')).toBe('ej-krav')
  })

  it('forcingOf(undefined) → undefined', () => {
    expect(forcingOf(undefined)).toBeUndefined()
  })
})

describe('regelregistret – alert (omlokaliserad från alerts.ts)', () => {
  it('ger EXAKT samma svar som gamla alerts.ts för varje regel (parity)', () => {
    for (const rule of ALL_ENGINE_RULES) {
      expect(isAlertRule(rule), rule).toBe(oldIsAlertRule(rule))
    }
  })

  it('facit: konstgjorda bud alertas, naturliga inte', () => {
    expect(isAlertRule('Jacoby 2NT')).toBe(true)
    expect(isAlertRule('Stayman-svar')).toBe(true) // prefix "Stayman"
    expect(isAlertRule('1430 RKC')).toBe(true)
    expect(isAlertRule('Ogust: max/bra')).toBe(true)
    expect(isAlertRule('enkelt inkliv')).toBe(false)
    expect(isAlertRule('pass')).toBe(false)
    expect(isAlertRule('1NT')).toBe(false)
    expect(isAlertRule(undefined)).toBe(false)
  })
})

describe('ruleInfo – strukturerad bild av vald regel (FAS 1 punkt 2)', () => {
  it('samlar regel + kravnivå + alert i ett objekt', () => {
    expect(ruleInfo('Jacoby 2NT')).toEqual({ rule: 'Jacoby 2NT', forcing: 'utgangskrav', alert: true })
    expect(ruleInfo('2-över-1 GF')).toEqual({ rule: '2-över-1 GF', forcing: 'utgangskrav', alert: false })
    expect(ruleInfo('pass')).toEqual({ rule: 'pass', forcing: 'avslut', alert: false })
    expect(ruleInfo(undefined)).toEqual({ rule: undefined, forcing: undefined, alert: false })
  })
})

describe('FORCING_LABEL – visningstext för kravnivån (FAS 12 punkt 56)', () => {
  it('har en läsbar svensk etikett för varje kravnivå', () => {
    expect(FORCING_LABEL['avslut']).toBe('Avslut')
    expect(FORCING_LABEL['ej-krav']).toBe('Ej krav')
    expect(FORCING_LABEL['semi-krav']).toBe('Semi-krav')
    expect(FORCING_LABEL['inbjudan']).toBe('Inbjudan')
    expect(FORCING_LABEL['krav-1-rond']).toBe('Krav 1 rond')
    expect(FORCING_LABEL['utgangskrav']).toBe('Utgångskrav')
    expect(FORCING_LABEL['slamintresse']).toBe('Slamintresse')
  })

  it('täcker exakt Forcing-typens alla nivåer (ingen glöms när typen växer)', () => {
    // Nyckelmängden låses – läggs en ny kravnivå till i Forcing-typen utan
    // etikett bryter TypeScript-bygget, och detta test låser antalet.
    expect(Object.keys(FORCING_LABEL).sort()).toEqual(
      ['avslut', 'ej-krav', 'inbjudan', 'krav-1-rond', 'semi-krav', 'slamintresse', 'utgangskrav'],
    )
  })
})
