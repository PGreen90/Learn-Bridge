// Regelregistret (FAS 1). EN sanningskälla för det som hör ihop med ett bud men
// inte är själva budvalet: dess KRAVNIVÅ (forcing, §2) och om det är ett
// KONSTGJORT bud som ska ALERTAS. Budmotorns funktioner sätter `rule` (budets
// stabila identitet); registret slår upp den.
//
// Tidigare låg kravnivån bara som prosa i `explanation` och alerten i en egen
// fil (`alerts.ts`). Här samlas båda så att samma regel styr budval, förklaring,
// kravstatus och alert.
//
// `forcing` är en KARTA över systembokens kravnivåer. Den kan förfinas under en
// facit-driven granskning (arbetsregel A) – testerna i `rules.test.ts` låser
// fast nyckelfallen så ändringar inte sker av misstag.

import type { Forcing } from '../../types/bridge'

// === Alert: vilka regler är konstgjorda (alertpliktiga)? ====================
// Flyttad hit från alerts.ts (oförändrad lista → oförändrat beteende). Matchas
// som PREFIX på regelnamnet, så hela en konventions undersekvens fångas av ett
// namn (t.ex. "Stayman" täcker "Stayman-svar").

const ALERT_RULE_PREFIXES: string[] = [
  'dubbelanpassning', // 4 i öppnarens andra lågfärg efter 1M–1NT–2m = trumfsättning i högfärgen (läge 3, 2026-09-28)
  'kontrollbud', // öppnarens 4♥ på dubbelanpassningen
  'tvetydig splinter',
  'splinter-relä',
  'splinter: kortfärg',
  'game try: kortfärg',
  'Jacoby 2NT',
  'Jacoby-transfer',
  'transfer', // "transfer (2NT)"
  'Texas',
  'Stayman', // ask + svar (hela Stayman-sekvensen)
  'Puppet', // Puppet Stayman över 2NT (2026-09-15): fråga, svar och fortsättning (3♥ = 4 spader …)
  'Minor Suit Stayman',
  'minorfråga (2NT)',
  'Bergen',
  'semi-forcing 1NT',
  'inverterad minor',
  'inverterad: stopp',
  'passad höjning: stopp', // ny färg = stopp, inte längd (§4.2 "Passad hand")
  'Drury',
  'Smolen',
  'fjärde färg krav',
  'New Minor Forcing', // konstgjord fråga (§5.7)
  '2NT-checkback', // konstgjord fråga (§5.2)
  '2♦ väntebud',
  'stark 2♣',
  // Gambling 3NT (§3.1): öppningen och pass-eller-rätta-svaren är konstlade;
  // 4M till spel och rättelsen är naturliga.
  'Gambling 3NT',
  'Gambling: 4♣',
  'Gambling: 5♣',
  // Slamverktyg (konstgjorda frågor/svar)
  '1430 RKC',
  'Sjöberg',
  'Gerber',
  'Exclusion',
  // Cue-buden är konstlade; deras NATURLIGA fortsättningar/avslut ('cue-höjningens
  // fortsättning', 'cue: avslut') är det inte — därför de exakta prefixen i stället
  // för det breda 'cue' (familj 9: registret alertade fortsättningarna av misstag).
  'cue-bid',
  'cue (',
  'svar på cue-höjning: kontrollbud', // Hål D steg 2: öppnarens kontrollbud på cue-höjningen (konstlat)
  // Övriga cue-BUD i konkurrens är också konstlade och alertpliktiga (familj 9:
  // registret alertade dem inte tidigare). Deras SVAR ('svar på … cue') och
  // FORTSÄTTNINGAR ('cue-höjningens fortsättning') är naturliga → alertas inte.
  'öppnarens cue',
  'negativ-dubblarens cue',
  'stöd-cue',
  'fritt bud: cue',
  'trumfdam',
  // Konkurrens / försvar
  'Michaels',
  'sen cue (båda högfärgerna)',
  'advance sen cue: cue (utgångsintresse)',
  'ovanlig 2NT',
  '2NT-inkliv: transfer', // systems on efter vårt 2NT-inkliv (konstgjord transfer)
  'upplysningsdubbling',
  'upprepad upplysningsdubbling', // X igen efter partnerns påtvingade svar + deras rebud (2026-10-08)
  'cue efter negativ dubbling', // öppnarens cue (16+) på den tvetydiga negativa dubblingen (2026-10-08)
  'negativ dubbling',
  'responsiv dubbling',
  'stöddubbling',
  'Jordan 2NT',
  'stört 2NT: X', // X = fyrkorts högfärg över deras inkliv på vår 2NT-öppning (§4.3c)
  'stulet bud', // X = budet motståndaren tog (Stayman/överföring) över vårt 1NT
  'Lebensohl', // 2NT-reläet, 3♣-svaret, "långsamt visar stopp" och upplysningsdubblingen över deras 2♥/2♠
  'DONT',
  'Mathe',
  'Ogust',
  'X (stark/takeout)',
]

/** Sant om budets regel motsvarar ett konstgjort (alertpliktigt) bud. */
export function isAlertRule(rule: string | undefined): boolean {
  if (!rule) return false
  return ALERT_RULE_PREFIXES.some((p) => rule.startsWith(p))
}

// === Kravnivå (forcing) per regel ===========================================
// Nyckeln är det EXAKTA regelnamnet motorn sätter. Värdet är budets kravnivå
// enligt systembokens §2 (+ "semi-krav" för semi-forcing 1NT, §4.1).

const FORCING_BY_RULE: Record<string, Forcing> = {
  // ---- Öppningar ----
  '1NT': 'ej-krav',
  '2NT': 'ej-krav',
  'Gambling 3NT': 'ej-krav', // partnern passar med håll, annars 4♣/5♣ pass-eller-rätta / 4M (§3.1)
  'Gambling: 4♣ pass eller rätta': 'ej-krav',
  'Gambling: 5♣ pass eller rätta': 'ej-krav',
  'Gambling: 4M till spel': 'avslut',
  'Gambling: rättelse': 'avslut',
  'inkliv över Gambling 3NT': 'avslut',
  'stark 2♣': 'utgangskrav',
  '5-korts högfärg': 'ej-krav',
  'minor-regeln': 'ej-krav',
  lättöppning: 'ej-krav',
  'regeln om 15': 'ej-krav',
  spärr: 'avslut',
  'svag tvåa': 'ej-krav',

  // ---- Generiska avslut / pass ----
  pass: 'avslut',
  'rebid: pass': 'avslut',
  'svararens pass': 'avslut',
  'spärr-pass': 'avslut',
  'till spel': 'avslut',
  utgång: 'avslut',
  'rebid: utgång': 'avslut',
  'rebid: signoff': 'avslut',
  'rebid: stanna': 'avslut',
  'svararens signoff': 'avslut',
  accepterar: 'avslut',
  'accepterar inbjudan': 'avslut',
  'redubblaren: utgång': 'avslut',
  'pass på partnerns redubbling': 'avslut',
  // Redubblingen på 1-läget (ägarstruktur 2026-11-16, redubbling.ts).
  'redubbling (tre stöd)': 'krav-1-rond',
  stödredubbling: 'krav-1-rond',
  'ny färg över X': 'krav-1-rond',
  '1NT över X': 'ej-krav',
  'efter XX: minimum': 'ej-krav',
  'efter XX: inbjudan': 'inbjudan',
  'efter XX: utgång': 'avslut',
  'efter XX: egen färg': 'ej-krav',
  'efter XX: ny färg': 'ej-krav',
  'efter XX: sang': 'ej-krav',
  'efter XX: straffdubbling': 'ej-krav',
  'redubblaren: stöd': 'ej-krav',
  'redubblaren: sang': 'ej-krav',
  'redubblaren: sang (inbjudan)': 'inbjudan',
  'redubblaren: egen färg': 'krav-1-rond',
  'svar på stödredubbling': 'avslut',
  'svar på stödredubbling (inbjudan)': 'inbjudan',
  'svar på stödredubbling (minimum)': 'ej-krav',
  'stödredubblaren: inbjudan': 'inbjudan',
  'stödredubblaren: utgång': 'avslut',
  'accepterar slaminbjudan': 'avslut',
  'höjning till utgång': 'avslut',
  'spärr till utgång': 'avslut',
  spärrhöjning: 'avslut',
  'svagt hoppskift': 'avslut',
  '3NT till spel': 'avslut',
  '6NT till spel': 'avslut',
  slamavslut: 'avslut',
  'RKC: rättelse': 'avslut',
  // Öppnaren avböjer svararens 2NT-inbjudan och rättar till en känd fit / egen
  // 6-korts högfärg under utgång (1NT–2M(transfer)–2M–2NT–3M, 1M–1NT–2M–2NT–3M).
  // Ett AVSLUT: partnern får passa — annars återöppnas en avgjord auktion
  // (motorbytet slutkärnan 2026-09-11). Skild från `preferens` (levande) som
  // gäller andra svar.
  'avböjer inbjudan: rättelse': 'avslut',
  'fullföljd Texas': 'avslut',
  oklart: 'ej-krav',
  resonemang: 'ej-krav', // resonemangslagret (simulering) — bud utan systemregel, ej krav

  // ---- Inbjudningar ----
  inbjudan: 'inbjudan',
  'inbjudan (limithöjning)': 'inbjudan',
  'redubblaren: inbjudan': 'inbjudan', // 3M efter 1M–(X)–XX–(färg)–P: 10–12 stödpoäng (felrapport #98)
  'inbjudan (ny färg)': 'inbjudan', // ny färg på 3-läget efter 1M–1NT–2x: 6+ kort, 10–11 (§5.1, §5b beslut 11)
  '2NT inbjudan': 'inbjudan',
  '2NT (18–19)': 'inbjudan',
  'rebid: 2NT (18–19)': 'inbjudan',
  'rebid: hopp (inbjudan)': 'inbjudan',
  'hopp i egen färg (inbjudan)': 'inbjudan',
  'hoppbud (inbjudan)': 'inbjudan',

  // ---- Naturliga, ej krav ----
  '1NT (12–14)': 'ej-krav',
  '1NT (6–10)': 'ej-krav', // svararen efter 1♣–1♥–1♠ utan fit och med två klöver (ägarbeslut 2026-10-11)
  'gap-hand 1NT': 'ej-krav',
  'rebid: 2NT (22–24)': 'ej-krav',
  'rebid: 3NT (25–27)': 'ej-krav',
  'rebid: 4NT (28–30)': 'ej-krav',
  'enkel höjning': 'ej-krav',
  'höjning av minor': 'ej-krav',
  höjning: 'ej-krav',
  konkurrenshöjning: 'ej-krav',
  preferens: 'ej-krav',
  'ny färg': 'ej-krav',
  'ny färg (2-läget)': 'ej-krav',
  'ny färg efter 1NT': 'ej-krav',
  'rebid: ny färg': 'ej-krav',
  'rebjuden färg': 'ej-krav',
  'rebjuden färg (semi-forcing)': 'semi-krav', // 1♥–1♠–2♥–2♠: 5+ spader, 10+ hp (ägarens struktur 2026-09-28)
  'öppnarens dubbling (visa din hand)': 'krav-1-rond', // 1x–(y)–X–(z)–X: ingen 4-korts högfärg, ingen 5+ öppningsfärg — partnern beskriver (felrapport #88)
  'öppnaren efter högfärgssvaret': 'ej-krav', // felrapport #185
  'visar handen efter öppnarens dubbling': 'ej-krav', // negativ-dubblarens beskrivning på den (felrapport #88)
  'inklivaren drar ur partnerns dubbling': 'ej-krav', // (2♦)–2♥–(3♦)–X–P–3♥/4♥: kort i deras färg / 6+ egen (felrapport #90)
  dubbelanpassning: 'utgangskrav', // 1♠–1NT–2♦–4♦: 3 trumf + 4+ i öppnarens andra färg med äkta kontroll (läge 3, ägarbeslut 2026-09-28)
  kontrollbud: 'slamintresse', // öppnarens 4♥ på dubbelanpassningen (15+ med hjärterkontroll)
  'inklivaren sitter kvar på partnerns dubbling': 'avslut',
  'rebid: egen färg (inbjudan)': 'inbjudan', // öppnarens 3♥ efter partnerns semi-forcing 2♠: 6+ kort, 14–15
  'rebid: egen färg': 'ej-krav',
  'rebid: stöd': 'ej-krav',
  'rebid: feature': 'ej-krav',
  'NT med stopp': 'ej-krav',
  'NT utan stopp': 'ej-krav', // 1m–(1x)–1NT med 8–11 och tre kort i lågfärgen (ägarbeslut 2026-10-11)
  'NT-svar': 'ej-krav',
  'andra negativa': 'ej-krav',
  'fullföljd transfer': 'ej-krav',
  färgbud: 'ej-krav',
  superaccept: 'inbjudan', // hoppet till 3M inbjuder utgång (§4.3); var felaktigt 'ej-krav' (rättat 2026-09-04)
  minorsvar: 'ej-krav',

  // ---- Krav 1 rond ----
  'ny färg (1-läget)': 'krav-1-rond',
  'ny färg (krav)': 'krav-1-rond',
  reverse: 'krav-1-rond',
  'rebid: reverse': 'krav-1-rond',
  'rebid: krav-färg': 'krav-1-rond',
  'krav-svar': 'krav-1-rond',
  redubbling: 'krav-1-rond',
  'redubblaren: straffdubbling': 'ej-krav',

  // ---- Utgångskrav (GF) ----
  '2-över-1 GF': 'utgangskrav',
  'ny färg (GF)': 'utgangskrav',
  // Öppnarens §5.3-återbud efter 2/1 (felrapport #58: saknade kravnivå).
  'rebid: ny färg (GF)': 'utgangskrav',
  'rebid: 2NT (GF)': 'utgangskrav',
  '2/1: hopphöjning (slamdriv)': 'slamintresse', // 1m–2m′–2NT–4m: trumf satt + slamdriv (§5.3, §5b beslut 12)
  // 2/1 med försenat lågfärgsstöd (ägarbeslut 2026-09-03): 3m sätter trumf i
  // krav; öppnarens 3NT är ett förslag kaptenen får passa, 4m håller kravet.
  '2/1: försenat stöd': 'utgangskrav',
  '2/1: sangförslag': 'ej-krav',
  '2/1: höjning (GF)': 'utgangskrav',
  'rebid: hoppskift': 'utgangskrav',
  hoppskift: 'utgangskrav',
  'rebid: egen färg (GF)': 'utgangskrav',
  // Svararens andra bud efter 2♣–positivt–öppnarens egen färg (§5b beslut 7),
  // och öppnarens rättelse av partnerns 3NT med 6+ i egen högfärg.
  '2♣: rebud egen färg (GF)': 'utgangskrav',
  'rättelse till högfärg': 'avslut',
  // Öppnarens svar på svararens naturliga nya färg efter 2/1 (§5b beslut 13).
  '2/1: svar på ny färg': 'utgangskrav',
  '2/1: placerar utgång': 'avslut',
  'rebid: stöd (GF)': 'utgangskrav',
  'rebid: 3NT (GF)': 'avslut',
  'rebid: 3NT': 'avslut',
  'höjning (GF)': 'utgangskrav',
  'preferens (GF)': 'utgangskrav',
  '2♣-positivt': 'utgangskrav',
  '2♦ väntebud': 'utgangskrav',
  'fjärde färg krav': 'utgangskrav',

  // ---- Konventionella höjningar / svar (§4.1) ----
  'tvetydig splinter': 'utgangskrav',
  'splinter-relä': 'slamintresse',
  'splinter: kortfärg': 'slamintresse',
  'Jacoby 2NT': 'utgangskrav',
  'Jacoby: sidofärg': 'utgangskrav',
  'Jacoby: kortfärg': 'utgangskrav',
  'Jacoby: 3NT': 'utgangskrav',
  'Jacoby: slamintresse': 'slamintresse',
  'Jacoby: minimum': 'avslut',
  'Bergen konstruktiv': 'inbjudan',
  'Bergen limit': 'inbjudan',
  'Bergen spärr': 'avslut',
  'Bergen game try': 'krav-1-rond',
  'game try: kortfärg': 'inbjudan',
  'game try: accepterar': 'avslut',
  'game try: signoff': 'avslut',
  'semi-forcing 1NT': 'semi-krav',
  'inverterad minor': 'krav-1-rond',
  'inverterad minor, svag': 'avslut',
  'svagt hopp: 7+ klöver': 'avslut', // 1♦–3♣ (förslag #122)
  'inverterad: stopp-visning': 'krav-1-rond',
  'inverterad: 2NT': 'ej-krav',
  'inverterad: 3NT': 'avslut',
  'inverterad: minimum': 'ej-krav',
  'inverterad: broms': 'ej-krav', // B13: svararens 3m = "bara minimum 10–12"
  // Passad hands enkla minorhöjning (§4.2 "Passad hand", §5b beslut 5): svaret
  // heter 'enkel höjning' (ej krav, nedan); öppnarens fortsättning:
  'passad höjning: 2NT': 'inbjudan',
  'passad höjning: stopp-visning': 'krav-1-rond',
  'passad höjning: 3NT': 'avslut',
  'passad höjning: broms': 'ej-krav',

  // ---- NT-konventioner (§4.3) ----
  Stayman: 'krav-1-rond',
  'Stayman-svar': 'ej-krav',
  'Puppet Stayman': 'krav-1-rond',
  'Puppet-svar': 'krav-1-rond',
  'Puppet-svar: ingen högfärg': 'ej-krav',
  'Puppet: 4 spader': 'krav-1-rond',
  'Puppet: 4 hjärter': 'krav-1-rond',
  'Puppet: båda högfärgerna': 'krav-1-rond',
  'Puppet: båda, slamintresse': 'slamintresse',
  'Puppet: trumf satt, slamintresse': 'slamintresse',
  'väljer utgång efter Puppet': 'avslut',
  'Jacoby-transfer': 'krav-1-rond',
  'transfer (2NT)': 'krav-1-rond',
  'transfer: 4 spader': 'krav-1-rond', // 5♥4♠ efter 2NT–3♦–3♥ (Puppet-strukturen)
  'transfer: 5 hjärter': 'ej-krav', // 5-5 efter 2NT–3♥–3♠: öppnaren passar eller rättar till 4♠
  Texas: 'krav-1-rond',
  'Texas (2NT)': 'krav-1-rond',
  Smolen: 'utgangskrav',
  'Minor Suit Stayman': 'utgangskrav',
  'Minor Suit Stayman: höjning': 'slamintresse',
  'MSS-svar': 'utgangskrav',
  'minorfråga (2NT)': 'slamintresse',
  '4NT kvantitativ': 'slamintresse',

  // ---- Drury (§6.7) ----
  Drury: 'inbjudan',
  'Drury: lätt öppning': 'avslut',
  'Drury: riktig öppning': 'avslut',
  'Drury: utgångsförsök': 'inbjudan',

  // ---- Slamverktyg (§6) ----
  '1430 RKC': 'slamintresse',
  'cue-bid': 'slamintresse',
  'Sjöberg 5NT': 'slamintresse',
  Gerber: 'slamintresse',
  'Gerber kungfråga': 'slamintresse',
  'Gerber: stannar': 'avslut',
  Exclusion: 'slamintresse',
  'Exclusion: stopp': 'avslut',
  'trumfdam-fråga': 'slamintresse',
  'trumfdam: nej': 'slamintresse',
  'trumfdam: ja, ingen sidokung': 'slamintresse',
  'trumfdam: ja + kung': 'slamintresse',

  // ---- Försvar / konkurrens (§7) ----
  'enkelt inkliv': 'ej-krav',
  hoppinkliv: 'ej-krav',
  '1NT-inkliv': 'ej-krav',
  Michaels: 'ej-krav',
  'ovanlig 2NT': 'krav-1-rond',
  'naturligt inkliv': 'ej-krav',
  'cue (limithöjning+)': 'krav-1-rond',
  // 12+ utan naturligt bud efter vår lågfärgsöppning — lovar inte stöd (ägarbeslut 2026-10-11).
  'cue (utgångskrav)': 'utgangskrav',
  // Öppnarens svar på partnerns cue över den egna svaga tvåan (felrapport #82).
  'svar på cue (svag tvåa): minimum': 'ej-krav',
  'svar på cue (svag tvåa): utgång': 'avslut',
  'svar på cue (svag tvåa): 3NT': 'avslut',
  'fritt bud': 'krav-1-rond',
  'höjning av fritt bud': 'ej-krav',
  'höjning av fritt bud (inbjudan)': 'inbjudan',
  'höjning av fritt bud (utgång)': 'avslut',
  'inbjudan efter höjt fritt bud': 'inbjudan',
  'utgång efter höjt fritt bud': 'avslut',
  'preferens till inklivsfärgen': 'ej-krav',
  // Inkliv och advance (etapp 4 familj 1, 2026-09-08)
  'fit-jump': 'inbjudan',
  'advance tvåfärg (preferens)': 'ej-krav',
  'tvåfärgsinkliv: flykt': 'ej-krav',
  // Michaels-fortsättningen, ostörd (bridgebum + ägarbesked 2026-09-22, §7.2)
  'advance Michaels: cue (utgångsintresse)': 'krav-1-rond',
  'advance Michaels: spärrhöjning': 'ej-krav',
  'advance Michaels: 3NT': 'avslut',
  'advance Michaels: egen färg': 'ej-krav',
  'advance Michaels: utgång': 'avslut',
  'Michaels: passar avslutet': 'avslut',
  'Michaels: inbjudan': 'inbjudan',
  'Michaels: utgång': 'avslut',
  'Michaels: svag efter cue': 'ej-krav',
  'Michaels: stark efter cue': 'utgangskrav',
  'Michaels: accepterar inbjudan': 'avslut',
  'Michaels: avböjer inbjudan': 'avslut',
  'Michaels: utgång efter cue': 'avslut',
  'Michaels: stannar efter cue': 'avslut',
  // Sen cue efter deras 1NT-svar (felrapport #110, ägarens struktur 2026-11-10, §7.2)
  'sen cue (båda högfärgerna)': 'krav-1-rond',
  'advance sen cue: preferens': 'avslut',
  'advance sen cue: cue (utgångsintresse)': 'krav-1-rond',
  'sen cue: passar avslutet': 'avslut',
  'sen cue: minimum efter cue': 'ej-krav',
  'sen cue: maximum efter cue': 'utgangskrav',
  'sen cue: utgång efter cue': 'avslut',
  'sen cue: stannar efter cue': 'avslut',
  // Ovanlig 2NT-fortsättningen, ostörd (ägarbeslut 2026-09-21/22, §7.2)
  'advance ovanlig 2NT: cue (utgångsintresse)': 'krav-1-rond',
  'advance ovanlig 2NT: spärrhöjning': 'ej-krav',
  'advance ovanlig 2NT: 3NT': 'avslut',
  'advance ovanlig 2NT: egen färg': 'ej-krav',
  'advance ovanlig 2NT: utgång': 'avslut',
  'efter ovanlig 2NT: passar avslutet': 'avslut',
  'efter ovanlig 2NT: inbjudan': 'inbjudan',
  'efter ovanlig 2NT: utgång': 'avslut',
  'efter ovanlig 2NT: svag efter cue': 'ej-krav',
  'efter ovanlig 2NT: stark efter cue': 'utgangskrav',
  'efter ovanlig 2NT: accepterar inbjudan': 'avslut',
  'efter ovanlig 2NT: avböjer inbjudan': 'avslut',
  'efter ovanlig 2NT: utgång efter cue': 'avslut',
  'efter ovanlig 2NT: stannar efter cue': 'avslut',
  'utgång på självbärande färg': 'avslut',
  // Advancern över partnerns svaga hoppinkliv (sunt förnuft hål 1, 2026-09-22, §7.1)
  'advance hoppinkliv: 3NT': 'avslut',
  'advance hoppinkliv: ny färg': 'ej-krav', // svararen över deras ovanliga 2NT (2026-09-22)
  // Advancern över partnerns 3-lägesinkliv över deras svaga tvåa (ägarbeslut 2026-09-25).
  'advance 3-lägesinkliv: ny färg': 'krav-1-rond',
  'advance 3-lägesinkliv: svar': 'avslut',
  // Störd överföring efter vårt 1NT (ägarens regler 2026-09-20/21, §7.5)
  'störd överföring: tävlar': 'ej-krav',
  'störd överföring: utgång': 'avslut',
  'störd överföring: till utgång': 'avslut',
  'tvåfärgsinkliv: bjuder vidare (stark)': 'ej-krav',
  'stöd åt advancern': 'ej-krav',
  // Inklivarens återbud efter partnerns 1NT (felrapport #161, 2026-12-17)
  'inklivaren efter 1NT: utgång': 'avslut',
  'inklivaren efter 1NT: inbjudan': 'inbjudan',
  'inklivaren efter 1NT: slutbud': 'avslut',
  'inklivaren efter 1NT: ny färg': 'ej-krav',
  // Inklivaren efter advancerns enkla höjning (felrapport #85/#86, 2026-09-26)
  'inklivarens utgångsförsök (ny färg)': 'ej-krav',
  'inklivarens utgångsinvit': 'inbjudan',
  'inklivaren till utgång': 'avslut',
  'inklivaren passar höjningen': 'avslut',
  'advancern accepterar utgångsförsöket': 'avslut',
  'advancern avböjer utgångsförsöket': 'avslut',
  'inklivaren svarar cue-höjning (utgång)': 'avslut',
  'inklivaren svarar cue-höjning (minimum)': 'ej-krav',
  'inklivaren svarar fit-jump (utgång)': 'avslut',
  'inklivaren svarar fit-jump (minimum)': 'ej-krav',
  'överklivaren tävlar (cue-höjning)': 'ej-krav',
  'advancern tävlar till fiten (lagen om totala stick)': 'ej-krav',
  'inklivaren tävlar till fiten (lagen om totala stick)': 'ej-krav', // felrapport #93: 6+ kort över deras fortsättning efter höjningen
  'inklivaren tävlar i ozon (13+)': 'ej-krav', // förslag #123: fem kort, 13+ hp, ozon
  'advancern passar tävlingsbudet': 'avslut', // förslag #123: 3M över deras bud är ingen inbjudan
  'advancern tävlar med fjärde trumfen (lagen om totala stick)': 'ej-krav', // förslag #123: nio trumf
  'advancern bjuder utgång med fit (konkurrens)': 'avslut',
  'stört MSS efter 1NT-inkliv: 3NT': 'avslut', // felrapport #131: stopp i deras färg → slutbud
  'cue-höjningens fortsättning': 'avslut',
  'cue-höjningens fortsättning (limit stannar)': 'avslut',
  'cue-höjningens fortsättning (inbjudan)': 'inbjudan', // 13–14 stödpoäng mot inklivarens minimisvar (felrapport #119)
  'inklivaren antar cue-inbjudan': 'avslut',
  'cue-höjningens fortsättning (andra cuen)': 'krav-1-rond', // 15–18: cue en gång till (ägarens struktur 2026-11-13)
  'inklivaren svarar andra cuen (utgång)': 'avslut',
  'inklivaren svarar andra cuen (minimum)': 'ej-krav',
  'andra cuen: inklivaren var svag': 'avslut',
  'inklivaren avböjer cue-inbjudan': 'avslut',
  'konkurrens-slaminvit (RKC)': 'slamintresse',
  'konkurrens-slam: placering': 'avslut',
  'konkurrens-slam: stopp': 'avslut',
  // Dubblingsfamiljen (etapp 4 familj 2, 2026-09-08)
  'dubblaren höjer till 3NT': 'avslut',
  'svar på dubblarens cue': 'utgangskrav',
  'cue (krav)': 'utgangskrav',
  'Jordan 2NT': 'inbjudan',
  'cue (stark tvåfärg)': 'ej-krav',
  upplysningsdubbling: 'krav-1-rond',
  'negativ dubbling': 'krav-1-rond',
  'responsiv dubbling': 'krav-1-rond',
  stöddubbling: 'ej-krav',
  'X (stark/takeout)': 'krav-1-rond',
  // Öppnarens och svararens fortsättning när de stört (etapp 4 familj 4, 2026-09-08)
  'svar på cue-höjning': 'ej-krav',
  // Hål D steg 2 (2026-09-30, §7.8 c): cue-höjningen av vår högfärg — öppnarens
  // svar, kontrollbudsronden och avsluten (`cue-raise-continuations.ts`).
  'svar på cue-höjning: 3NT (14–15)': 'ej-krav',
  'svar på cue-höjning: kontrollbud': 'utgangskrav',
  'svar på cue-höjning: utgång (ingen kontroll)': 'avslut',
  'kontrollbud efter cue-höjning': 'utgangskrav',
  'cue-höjning: inget mer att visa': 'avslut',
  'cue-höjning: stannar i utgång': 'avslut',
  'cue-höjning: rättar till trumf': 'avslut',
  'cue-höjning: passar 3NT': 'avslut',
  'cue-höjning: avslutat': 'avslut',
  'öppnaren bjuder utgång i konkurrens': 'avslut',
  'öppnaren bjuder 3NT i konkurrens': 'avslut',
  'maximal dubbling (game try)': 'inbjudan',
  'öppnaren konkurrerar (6:e trumfen)': 'ej-krav',
  'öppnaren passar i konkurrens': 'ej-krav',
  'accepterar game-try': 'avslut',
  'avböjer game-try': 'avslut',
  'avböjer sanginbjudan': 'avslut',
  'öppnarens 3NT i konkurrens': 'avslut',
  'öppnarens 2NT-inbjudan i konkurrens': 'inbjudan',
  'öppnarens cue (utgångskrav i konkurrens)': 'utgangskrav',
  'öppnarens cue (extra i konkurrens)': 'krav-1-rond',
  'öppnarens inbjudande höjning (konkurrens)': 'inbjudan',
  'öppnarens tävlande höjning (tre kort)': 'ej-krav',
  'öppnarens höjning (konkurrens)': 'ej-krav',
  'öppnaren tävlar (egen 6+ färg)': 'ej-krav',
  'öppnaren tävlar (stödjer partnern)': 'ej-krav',
  'öppnaren tävlar efter partnerns pass (egen 6+ färg)': 'ej-krav',
  'öppnarens återöppningsdubbling (partnern passade)': 'krav-1-rond',
  'öppnarens återöppningsdubbling (utpassningssits)': 'krav-1-rond',
  'öppnaren tävlar i utpassningssits (egen 6+ färg)': 'ej-krav',
  'öppnaren tävlar i utpassningssits (egen 5+ färg)': 'ej-krav',
  'öppnarens återöppningsdubbling (extra, utpassningssits)': 'krav-1-rond',
  'återbud i konkurrens: egen 6+ färg': 'ej-krav',
  'återbud i konkurrens: sang': 'ej-krav',
  'återbud i konkurrens: sang (18–19)': 'inbjudan',
  'återbud i konkurrens: ny färg': 'ej-krav',
  'återbud i konkurrens: reverse': 'krav-1-rond',
  'återbud i konkurrens: 5-4 utan stopp': 'krav-1-rond',
  'återbud i konkurrens: egen färg (minimum)': 'ej-krav',
  'svar på partnerns cue': 'krav-1-rond',
  'fritt bud: utgång i egen färg': 'avslut',
  'fritt bud: rebjuder egen färg': 'inbjudan',
  'fritt bud: rebjuder egen 6+ (konkurrens)': 'ej-krav',
  'fritt bud: 3NT med stopp': 'avslut',
  'fritt bud: 2NT med stopp': 'inbjudan',
  'fritt bud: utgång med fit': 'avslut',
  'fritt bud: utgång i sang': 'avslut',
  'fritt bud: stannar': 'ej-krav',
  'fritt bud: cue (utgångskrav)': 'utgangskrav',
  'svar på återöppningsdubbling': 'ej-krav',
  'svar på återöppningsdubbling (utgång)': 'avslut',
  'straffpass (återöppningsdubbling)': 'avslut',
  'fritt bud: inbjudande höjning': 'inbjudan',
  'negativ-dubblarens cue (utgångskrav)': 'utgangskrav',
  // När de stör vår öppning (etapp 4 familj 3, 2026-09-08)
  'negativ-dubblarens utgång': 'avslut',
  'negativ-dubblarens invit-fortsättning': 'inbjudan',
  'negativ-dubblarens preferens': 'ej-krav',
  'höjning efter negativ dubbling (utgång)': 'avslut',
  'höjning efter negativ dubbling (inbjudan)': 'inbjudan',
  'höjning efter negativ dubbling (enkel)': 'ej-krav',
  'höjning efter negativ dubbling (pass)': 'ej-krav', // ägarbeslut 2026-10-31: minimum-läget, tävla lågt
  straffdubbling: 'ej-krav',
  '3NT direkt (förnekar stopp)': 'avslut',
  // DONT
  'DONT tvåfärg': 'ej-krav',
  'DONT 2♠ (spader)': 'ej-krav',
  'DONT X (enfärg)': 'ej-krav',
  'DONT relä': 'ej-krav',
  // Mathe / Multi / svaga
  'Mathe X (högfärger)': 'ej-krav',
  'Mathe 1NT (minorer)': 'ej-krav',
  '2NT-inkliv (15–18)': 'ej-krav',
  '2NT (15–18)': 'ej-krav',
  // Systems on efter vårt 2NT-inkliv (live-prov 2026-09-11): advancerns
  // transfer (krav 1 rond), inklivarens fullföljning, super-accept och
  // advancerns rebud.
  '2NT-inkliv: transfer': 'krav-1-rond',
  '2NT-inkliv: fullföljd transfer': 'ej-krav',
  '2NT-inkliv: super-accept': 'avslut',
  '2NT-inkliv: till spel': 'avslut',
  '2NT-inkliv: inbjudan': 'ej-krav',
  '2NT-inkliv: utgång': 'avslut',
  '2NT-inkliv: stannar': 'avslut',
  // Ogust (ask = krav, stegsvar = beskriver)
  Ogust: 'krav-1-rond',
  'Ogust: min/dålig': 'ej-krav',
  'Ogust: min/bra': 'ej-krav',
  'Ogust: max/dålig': 'ej-krav',
  'Ogust: max/bra': 'ej-krav',
  'Ogust: max/utmärkt': 'ej-krav',

  // ---- Regler som saknade kravnivå (betydelsesvepet, motorbytet etapp 1) ----
  // Ostörda sekvenser: NMF (§5.7), checkback (§5.2), fjärde färg (§6.6),
  // 2/1-fortsättningar (§5.3), inbjudningar, slaminbjudan (§5.2), kravsteget.
  // NMF = utgångskrav (ägarbeslut 2026-09-29, felrapport #91; förr krav 1 rond).
  'New Minor Forcing': 'utgangskrav',
  'svar på New Minor Forcing': 'utgangskrav',
  'placering efter NMF': 'avslut',
  // Passad hand efter 1x–1M–1NT: nya lågfärgen är naturlig (5-4, 8+), partnern väljer.
  'ny lågfärg (passad hand)': 'ej-krav',
  'preferens (passad hands lågfärg)': 'avslut',
  // §5b beslut 1 (2026-09-05): färgvisningen efter NMF utan stöd — svararens
  // 3M/3m (slamintresse, utgångskrav) och öppnarens svar (4M / 3NT-förslag / 4m).
  'NMF: rebjuder egen högfärg': 'utgangskrav',
  'NMF: höjer öppnarens lågfärg': 'utgangskrav',
  'NMF: trumfen satt': 'ej-krav',
  'NMF: sangförslag': 'ej-krav',
  'NMF: höjning (GF)': 'utgangskrav',
  // §5b beslut 3 (2026-09-05): fast arrival efter reverse i högfärg.
  'reverse: höjning (stark)': 'utgangskrav',
  'reverse: utgång': 'avslut',
  '2NT-checkback': 'krav-1-rond',
  'svar på 2NT-checkback': 'ej-krav',
  'placering efter 2NT-checkback': 'avslut',
  '2NT-återbud (5-3-jakt)': 'krav-1-rond',
  'svar på 2NT-återbud (5-3-jakt)': 'avslut',
  'svar på fjärde färg': 'utgangskrav',
  'fjärde färg: placerar utgång': 'avslut',
  'fjärde färg: utgång i fit': 'avslut',
  'fjärde färg: 2NT (krav)': 'utgangskrav', // felrapport #103: fyra kort mot partnerns tre, 18+, slamintresse
  'fjärde färg: 3NT (minimum)': 'avslut',
  'fjärde färg: 4NT (maximum)': 'slamintresse',
  '2/1: fortsättning': 'utgangskrav',
  '2/1 utgångskrav': 'avslut', // svararen sätter utgång efter öppnarens höjning av 2/1-högfärgen (felrapport #27; beslutstabellen familj 4a)
  'rebjuden färg (inbjudan)': 'inbjudan',
  'hopphöjning (inbjudan)': 'inbjudan',
  'inbjudan antagen': 'avslut',
  'accepterar sanginbjudan': 'avslut',
  'väljer högfärgsutgång': 'avslut',
  'väljer utgång efter Smolen': 'avslut',
  'Drury: accepterar utgångsförsök': 'avslut',
  slaminbjudan: 'slamintresse',
  'slaminbjudan: accept': 'avslut',
  'slamtrevare efter 3NT': 'slamintresse',
  'cue: avslut': 'avslut',
  // Kravstegets tvångsbud ("auktionen är krav – jag får inte passa"): kravet
  // som tvingar är i ostörda auktioner utgångskravet (2♣, 2/1, fjärde färg).
  'krav – rebjuder egen färg': 'utgangskrav',
  'krav – stödjer partnern': 'utgangskrav',
  'krav – ny färg': 'utgangskrav',
  'krav – sang': 'utgangskrav',
  'stöd-cue (slamintresse)': 'slamintresse',
  'RKC: stopp': 'avslut',
  'sätter trumfen före essfrågan': 'krav-1-rond',
  'sätter trumfen (slamintresse)': 'utgangskrav',
  'sätter trumfen (krav)': 'utgangskrav', // 4m efter 1m–1M–3m (steg 4, 2026-10-07)
  'RKC: dam nekad': 'avslut',
  'kvantitativ 4NT': 'slamintresse', // över partnerns naturliga sang: 31–32 mot visat minimum (Gerber överallt, 2026-10-09)
  'kvantitativ 4NT: accept': 'avslut',
  // Regler som saknade kravnivå (betydelsesvepet 2026-10-02, felrapport #95):
  // placeringar på utgångs-/slamnivå.
  'reverse: 3NT': 'avslut',
  'reverse: utgång i fiten': 'avslut',
  'till spel (3NT)': 'avslut',
  '2♣: lillslam på solid egen färg': 'avslut',
  'accepterar slamtrevare': 'avslut',
  'slamhöjning av 3NT': 'avslut',
  'slaminbjudan: avböjer': 'avslut',

  // ---- Störda regler som saknade kravnivå (betydelsesvepet, etapp 4 familj 9) ----
  // Konkurrens/försvar-fortsättningar som motorn producerade men registret inte
  // bar kravnivå för. Värdena speglar systemets mening; betydelselagret läser
  // samma nivå ur den nakna auktionen (auction-meaning.probe.test.ts vaktar).
  // Dubblingsfamiljen:
  'svar på negativ dubbling': 'ej-krav',
  'svar på negativ dubbling: 2NT': 'ej-krav',
  'svar på negativ dubbling: egen färg': 'ej-krav',
  'negativ-dubblaren tar ut 2NT': 'ej-krav',
  'upplysningsdubbling (stark)': 'krav-1-rond',
  'fritt svar på upplysningsdubbling': 'ej-krav',
  'upprepad upplysningsdubbling': 'krav-1-rond', // partnern får aldrig passa (2026-10-08)
  'svar på upprepad dubbling': 'ej-krav',
  // Negativ dubbling enligt experterna (2026-10-08): öppnarens cue på den tvetydiga
  // dubblingen (16+), dubblarens svar, preferensen som visar andra högfärgen.
  'cue efter negativ dubbling (krav)': 'krav-1-rond',
  'svar på cue efter negativ dubbling': 'ej-krav',
  'negativ-dubblarens preferens (visar andra högfärgen)': 'ej-krav',
  'svar på negativ dubbling (andra högfärgen)': 'ej-krav',
  'straff/värden': 'ej-krav',
  'redubbling (värden)': 'krav-1-rond',
  'svar på stöddubbling': 'ej-krav',
  // Störd stark 2♣ (felrapport #127, §7.9): öppnaren passar aldrig ut inklivet.
  'lågfärg, slamintresse (1NT)': 'utgangskrav', // 1NT–3♣/3♦ (#135, 2026-12-08)
  'stoppsvar på lågfärgen (1NT)': 'utgangskrav',
  'stöd efter transfer (krav)': 'utgangskrav', // 1NT–2♥–2♠–3♣–3♠ (#138/#139, 2026-12-08)
  'stört 2♣: egen färg': 'ej-krav',
  'stört 2♣: sang': 'ej-krav',
  'stört 2♣: dubbling': 'krav-1-rond',
  'svar på 2♣-öppnarens dubbling': 'ej-krav',
  // Störd inverterad lågfärgshöjning (felrapport #129, §4.2): öppnarens pass är krav.
  'störd inverterad: pass': 'krav-1-rond',
  'störd inverterad: dubbling': 'krav-1-rond',
  'störd inverterad: sang': 'ej-krav',
  'störd inverterad: ny färg': 'krav-1-rond',
  'störd inverterad: minimum': 'ej-krav',
  'störd inverterad: utgångskrav': 'utgangskrav',
  'störd inverterad: kontrollhopp': 'utgangskrav',
  'störd inverterad: svararen med stopp': 'ej-krav',
  'störd inverterad: svararen utan stopp (13+)': 'utgangskrav',
  'störd inverterad: svararen utan stopp (minimum)': 'ej-krav',
  'störd inverterad: öppnaren höjer sangen': 'avslut',
  'störd inverterad: öppnaren passar': 'avslut',
  'störd inverterad: utgång efter utgångskravet': 'avslut',
  'störd inverterad: svararen stöder nya färgen': 'ej-krav',
  'svar på kontrollhopp: kontrollbud': 'utgangskrav',
  'svar på kontrollhopp: ingen kontroll': 'avslut',
  'efter kontrollsvaret: stannar i utgång': 'avslut',
  'dubblaren höjer (inbjudan)': 'inbjudan',
  'dubblaren accepterar inbjudan': 'avslut',
  'dubblaren bjuder utgång': 'avslut',
  'dubblarens svar på cue': 'utgangskrav',
  'starkt återbud': 'ej-krav', // ägarbeslut 2026-12-18 (#170): stark men inte krav
  'starkt återbud (hopp)': 'ej-krav', // 20+ hp: hopp en nivå (ägarbeslut 2026-12-18, #170)
  'starkt återbud (lägsta)': 'krav-1-rond',
  'tvångssvar (utan stöd)': 'krav-1-rond',
  'svar på tvåfärgs-cue': 'utgangskrav',
  // Naturliga inkliv / höjningar / avslut:
  // Systems on efter vårt 1NT i konkurrens (ägarens spec 2026-09-18, §7.5):
  // Inkliv över vår 2NT-öppning (ägarbeslut 2026-12-18, felrapport #169, §4.3c):
  'stört 2NT: X visar högfärg': 'krav-1-rond',
  'stört 2NT: femkorts högfärg': 'krav-1-rond',
  'stört 2NT: rättar till spader': 'krav-1-rond',
  'stört 2NT: svar på X': 'ej-krav',
  'stört 2NT: väckning': 'ej-krav',
  'stört 2NT: uttag': 'avslut',
  'stört 2NT: utgång': 'avslut',
  'stört 2NT: 3NT': 'avslut',
  'transfer: andra färg i konkurrens': 'ej-krav',
  'transfer: preferens': 'avslut',
  'dubblad överföring: värden': 'krav-1-rond',
  'dubblad överföring: öppnarens återbud': 'ej-krav',
  'stulet bud: Stayman': 'krav-1-rond',
  'stulet bud: överföring': 'krav-1-rond',
  'straff-X (andra ronden)': 'ej-krav',
  'återöppning med högfärg (1NT)': 'ej-krav',
  'utgångsval: rättar till högfärgen': 'avslut',
  'naturligt inkliv (1NT)': 'ej-krav',
  // Lebensohl över deras 2♥/2♠ på vårt 1NT (ägarbeslut 2026-12-16, felrapport #152):
  'Lebensohl 2NT': 'krav-1-rond',
  'Lebensohl: relä 3♣': 'krav-1-rond',
  'Lebensohl: upplysningsdubbling': 'krav-1-rond',
  'Lebensohl: Stayman utan stopp': 'utgangskrav',
  'Lebensohl: Stayman med stopp': 'utgangskrav',
  'Lebensohl: 3NT utan stopp': 'ej-krav',
  'Lebensohl: 3NT med stopp': 'avslut',
  'stört 1NT: slutbud': 'avslut',
  'stört 1NT: inbjudan via 2NT': 'inbjudan',
  'stört 1NT: utgångskrav i färg': 'utgangskrav',
  'stört 1NT: straffpass': 'avslut',
  'stört 1NT: svar på upplysningsdubblingen': 'ej-krav',
  'stört 1NT: svar på Stayman-överbudet': 'ej-krav',
  'stört 1NT: flyr 3NT utan stopp': 'ej-krav',
  'stört 1NT: höjer kravfärgen': 'avslut',
  'stört 1NT: 3NT på kravfärgen': 'avslut',
  'placerar efter upplysningsdubblingen': 'avslut',
  // Störd stark 2♣ + kravpass (ägarbeslut 2026-12-16, #151/#155):
  'stört 2♣: svararens pass': 'krav-1-rond',
  'stört 2♣: straffdubbling': 'ej-krav',
  'stört 2♣: svararens sang': 'utgangskrav',
  'kravpass': 'krav-1-rond',
  'kravpass: straffdubbling': 'ej-krav',
  'kravpass: bjuder vidare': 'ej-krav',
  // Efter vårt straffpass (felrapport #187, ägarbeslut 2026-12-22):
  'efter straffpass: kravpass': 'krav-1-rond',
  'efter straffpass: straffdubbling': 'ej-krav',
  'efter straffpass: bjuder egen färg': 'ej-krav',
  'efter straffpass: sitter kvar': 'avslut',
  'efter straffpass: bjuder i stället för att dubbla': 'ej-krav',
  '2NT-inkliv (12–15)': 'ej-krav',
  'stödhöjning – utgång': 'avslut',
  'stödhöjning – enkel höjning (minimum)': 'ej-krav',
  'stödhöjning – hopphöjning (inbjudan)': 'inbjudan',
  'accepterar (minimum)': 'avslut',
  'accepterar utgång': 'avslut',
  'cue-advancerns dom (3NT)': 'avslut',
  // Jordan-fortsättningar:
  'Jordan: utgång': 'avslut',
  'Jordan: minimum': 'ej-krav',
  'Jordan: höjning till utgång': 'avslut',
  // DONT-fortsättningar:
  'DONT pass-eller-rätta': 'ej-krav',
  'DONT: rättelse (tvåfärg)': 'ej-krav',
  'DONT: rättelse': 'ej-krav',
}

/** Kravnivå (§2) för ett bud givet dess regel, eller undefined om okänd. */
export function forcingOf(rule: string | undefined): Forcing | undefined {
  return rule ? FORCING_BY_RULE[rule] : undefined
}

/**
 * Visningstext för kravnivån (FAS 12 punkt 56): det UI:t skriver ut när det
 * visar ett buds kravstatus. Ligger här (inte i komponenten) så att etiketten
 * hör till samma regelregister som kravnivån själv – Record<Forcing, string>
 * tvingar en etikett för varje nivå när typen växer.
 */
export const FORCING_LABEL: Record<Forcing, string> = {
  avslut: 'Avslut',
  'ej-krav': 'Ej krav',
  'semi-krav': 'Semi-krav',
  inbjudan: 'Inbjudan',
  'krav-1-rond': 'Krav 1 rond',
  utgangskrav: 'Utgångskrav',
  slamintresse: 'Slamintresse',
}

/** Strukturerad bild av den VALDA regeln bakom ett bud (grund för regelspårning). */
export interface RuleInfo {
  rule: string | undefined
  forcing: Forcing | undefined
  alert: boolean
}

/**
 * Den valda regelns kravnivå + alert i ETT objekt – så att budval, kravstatus
 * och alert alltid läses ur samma regel. Lättviktsgrunden för FAS 1 punkt 2
 * (regelspårning); den tunga "matchande/avvisade regler"-loggningen byggs senare.
 */
export function ruleInfo(rule: string | undefined): RuleInfo {
  return { rule, forcing: forcingOf(rule), alert: isAlertRule(rule) }
}

/** Alla regelnamn som registret känner till en kravnivå för (för tester). */
export function knownForcingRules(): string[] {
  return Object.keys(FORCING_BY_RULE)
}
