// Katalogdelen "Träningen" (språkplanen etapp 3): Budvisning, Budträning och
// Motspel (sidorna, inte motorns facit-texter — de är etapp 4).
// Regler som i sv.ts: hela meningar, varierande delar som funktioner med
// parametrar, nycklar på engelska. Engelskan följer docs/ordlista-en.md.
// Väderstreck och andra grundord: t.bridge (omraden/bridge.ts).

export const trainingSv = {
  /** Delat mellan temalistorna och temasidorna. */
  shared: {
    hcp: (p: { n: number }) => `${p.n} hp`,
    percent: (p: { n: number }) => `${p.n} %`,
    lastN: (p: { n: number }) => `senaste ${p.n}`,
    notTried: 'inte provat',
    goldTitle: 'Minst nio av tio rätt på de senaste svaren',
    themeNotFound: 'Temat hittades inte.',
    allThemes: 'Alla teman',
    newDealEachTime: 'Ny giv varje gång',
    /** Formen över tid i temahuvudet (efter " · "). */
    recentForm: (p: { n: number; pct: number }) => `senaste ${p.n}: ${p.pct} %`,
    noDealFound: 'Hittade ingen passande giv den här gången.',
    tryAgain: 'Försök igen',
    /** {lank} = länken till Budsystem, {paragraf} = temats paragraf. */
    rulesIn: 'Reglerna står i {lank}: {paragraf}.',
    sameAsRebidz: '✓ Samma som rebidz',
    showFullDeal: 'Visa hela given',
    hideHands: 'Dölj händerna',
    disagreeReport: 'Håller du inte med? Rapportera',
    nextDeal: 'Nästa giv →',
  },
  /** Budvisning (src/pages/Spela.tsx). */
  watch: {
    intro:
      'Titta-läge: motorn delar ut en giv och budar alla fyra händerna enligt systemboken. Klicka på ett lagt bud för att se vad det betyder.',
    newDeal: 'Ny giv →',
    openingAuction: 'Öppning + auktion →',
    replay: 'Spela upp igen',
    report: 'Rapportera fel →',
    seatHcp: (p: { seat: string; n: number }) => `${p.seat} ${p.n} hp`,
    passedOut: 'Ingen öppnade – given passades ut.',
    clickBid: 'Klicka ett bud för förklaring.',
    board: (p: { n: number }) => `Bricka ${p.n}`,
    vul: { none: 'Ingen i zon', ns: 'NS i zon', ew: 'ÖV i zon', all: 'Alla i zon' },
    reportTitle: 'Rapportera fel i budgivningen',
    reportIntro:
      'Hela given (händerna och budgivningen) följer med automatiskt. Korten spelas inte i Budvisningen, så inga stick skickas med.',
    detailsSummary: '🔎 Händernas poäng & alla budförklaringar',
    stepByStep: 'Budgivningen steg för steg',
    dealer: '(giv)',
    opener: 'öppnare',
    responder: 'svarare',
    uncertain: '⚑ osäker – kan vara stark 2♣',
    // Hålfinnarna: testverktyg som bara syns i utvecklingsläget.
    devSummary: '🛠 Hålfinnare – testverktyg för budmotorn (bara i dev)',
    devIntro:
      'Kör tusentals slumphänder genom motorn och visar hur ofta varje regel träffar – bra för att hitta hål i systemet.',
    devOpenings: 'Hålfinnare: öppningar',
    devResponses: 'Hålfinnare: svar',
    surveyOpeningsTitle: (p: { n: string }) => `Hålfinnare öppningar – ${p.n} händer`,
    surveyResponsesTitle: (p: { n: string }) => `Hålfinnare svar – ${p.n} högfärgsöppningar`,
    colRule: 'Regel',
    colCount: 'Antal',
    colShare: 'Andel',
    uncertainHeading: (p: { n: number }) => `Osäkra händer (${p.n} exempel)`,
    noUncertain: 'Inga osäkra händer i den här körningen.',
  },
  /** Budträning: temalistan (Budtraning.tsx) och ett tema (BudtraningTema.tsx). */
  bidding: {
    intro:
      'Välj en situation. Du får en ny giv varje gång, bjuder i budlådan — och ser direkt vad rebidz bjuder och varför.',
    missCount: (p: { n: number }): string => (p.n === 1 ? 'läge' : 'lägen'),
    /** {bok} = länken till Budsystem, {saBjuder} = länken till Så bjuder rebidz. */
    footer: 'Facit är alltid det bud rebidz själv gör i läget, enligt {bok}. Är du ny på 2 över 1? Börja med {saBjuder}.',
    systemBookLink: 'systemboken',
    howRebidzBidsLink: 'Så bjuder rebidz',
    backToList: 'Tillbaka till budträningen',
    sessionScore: (p: { ratt: number; antal: number }) => `Det här passet: ${p.ratt} av ${p.antal}`,
    fromYourDeals: 'Ur dina tävlingsgivar',
    queueEmpty: 'Kön är tom — bra jobbat!',
    noSavedYet: 'Inga sparade lägen än.',
    missesExplain:
      'När du spelar Dagens tävling sparas de lägen där du bjuder annorlunda än rebidz hit, så att du kan öva på dem efteråt.',
    toThemeList: 'Till temalistan',
    aboutSituation: 'Om situationen',
    fromSource: (p: { kalla: string }) => `Ur ${p.kalla}`,
    sameDealContinues: 'Samma giv — budgivningen fortsätter',
    yourTurn: 'Din tur – vad bjuder du?',
    whatOpen: 'Vad öppnar du med?',
    rebidzBids: 'rebidz bjuder',
    /** {bud} = ditt bud, {tolkning} = vad det hade betytt (motorns text). */
    yourBid: 'Ditt bud {bud} {tolkning}',
    /** {bud} = budet du gjorde i tävlingen. */
    inCompetitionYouBid: 'I tävlingen bjöd du {bud}.',
    continueBidding: 'Fortsätt budgivningen',
    nextSituation: 'Nästa läge →',
    reportTitle: 'Rapportera budet',
    reportIntro: 'Hela given och budgivningen fram till rebidz bud följer med automatiskt.',
  },
  /** Motspel: temalistan (Motspel.tsx) och ett tema (MotspelTema.tsx). */
  defense: {
    title: 'Motspelsträning',
    intro:
      'Välj vad du vill träna på. Du får en ny giv varje gång, lägger ditt kort — och ser direkt vilket kort rebidz lägger och varför.',
    /** {bok} = länken till Budsystem. */
    footer:
      'Facit är alltid det kort rebidz själv lägger, enligt {bok} (§8 Markeringar & utspel). Temana följer spelets gång: utspelet, partnerns utspel, spelförarens färg, första saket, partnerns fortsättning och ditt nästa utspel.',
    systemBookLink: 'systemboken',
    backToList: 'Tillbaka till motspelsträningen',
    sessionScore: (p: { ratt: number; budskap: number; antal: number }) =>
      `Det här passet: ${p.ratt} rätt${p.budskap > 0 ? `, ${p.budskap} rätt budskap` : ''} av ${p.antal}`,
    dealing: 'Delar en giv…',
    aboutPosition: 'Om läget',
    contract: (p: { bud: string; spelforare: string }) => `Kontrakt ${p.bud} av ${p.spelforare}`,
    dummy: (p: { seat: string }) => `Träkarl · ${p.seat}`,
    /** En rad i listan över spelade stick: korten och vem som vann. */
    trickLine: (p: { n: number; kort: string; vinnare: string }) => `Stick ${p.n}: ${p.kort} — ${p.vinnare}`,
    youInTrick: 'du',
    youWon: 'du vann',
    seatWon: (p: { seat: string }) => `${p.seat} vann`,
    /** Din plats under sticket på bordet. */
    you: 'Du',
    rebidzPlays: 'rebidz lägger',
    rebidzThinks: (p: { tanke: string }) => `rebidz tänker: ${p.tanke}`,
    reportTitle: 'Rapportera kortet',
    reportIntro: 'Hela given, budgivningen och spelet så här långt följer med automatiskt.',
  },
}

export const trainingEn: typeof trainingSv = {
  shared: {
    hcp: (p) => `${p.n} HCP`,
    percent: (p) => `${p.n}%`,
    lastN: (p) => `last ${p.n}`,
    notTried: 'not tried yet',
    goldTitle: 'At least nine out of ten right on your recent answers',
    themeNotFound: 'Theme not found.',
    allThemes: 'All themes',
    newDealEachTime: 'A new deal every time',
    recentForm: (p) => `last ${p.n}: ${p.pct}%`,
    noDealFound: "Couldn't find a suitable deal this time.",
    tryAgain: 'Try again',
    rulesIn: 'The rules are in {lank}: {paragraf}.',
    sameAsRebidz: '✓ Same as rebidz',
    showFullDeal: 'Show the full deal',
    hideHands: 'Hide the hands',
    disagreeReport: "Don't agree? Report it",
    nextDeal: 'Next deal →',
  },
  watch: {
    intro:
      'Watch mode: the engine deals and bids all four hands according to the bidding system. Click a bid on the table to see what it means.',
    newDeal: 'New deal →',
    openingAuction: 'Opening + auction →',
    replay: 'Replay',
    report: 'Report a problem →',
    seatHcp: (p) => `${p.seat} ${p.n} HCP`,
    passedOut: 'Nobody opened – the deal was passed out.',
    clickBid: 'Click a bid for an explanation.',
    board: (p) => `Board ${p.n}`,
    vul: { none: 'None vulnerable', ns: 'N-S vulnerable', ew: 'E-W vulnerable', all: 'Both vulnerable' },
    reportTitle: 'Report a problem with the bidding',
    reportIntro:
      'The full deal (the hands and the bidding) is included automatically. No cards are played in Watch the Bidding, so no tricks are sent.',
    detailsSummary: '🔎 Hand points & all bid explanations',
    stepByStep: 'The bidding step by step',
    dealer: '(dealer)',
    opener: 'opener',
    responder: 'responder',
    uncertain: '⚑ uncertain – may be a strong 2♣',
    devSummary: '🛠 Hole finder – test tool for the bidding engine (dev only)',
    devIntro:
      'Runs thousands of random hands through the engine and shows how often each rule fires – good for finding holes in the system.',
    devOpenings: 'Hole finder: openings',
    devResponses: 'Hole finder: responses',
    surveyOpeningsTitle: (p) => `Hole finder openings – ${p.n} hands`,
    surveyResponsesTitle: (p) => `Hole finder responses – ${p.n} major openings`,
    colRule: 'Rule',
    colCount: 'Count',
    colShare: 'Share',
    uncertainHeading: (p) => `Uncertain hands (${p.n} examples)`,
    noUncertain: 'No uncertain hands in this run.',
  },
  bidding: {
    intro:
      'Choose a situation. You get a new deal every time, bid with the bidding box — and see right away what rebidz bids and why.',
    missCount: (p) => (p.n === 1 ? 'situation' : 'situations'),
    footer: 'The answer is always the bid rebidz itself makes in the situation, according to {bok}. New to 2/1? Start with {saBjuder}.',
    systemBookLink: 'the bidding system',
    howRebidzBidsLink: 'How rebidz Bids',
    backToList: 'Back to Bidding Practice',
    sessionScore: (p) => `This session: ${p.ratt} of ${p.antal}`,
    fromYourDeals: 'From your tournament deals',
    queueEmpty: 'The queue is empty — well done!',
    noSavedYet: 'No saved situations yet.',
    missesExplain:
      'When you play Daily Matchpoints, the situations where you bid differently from rebidz are saved here so you can practice them afterward.',
    toThemeList: 'Back to the theme list',
    aboutSituation: 'About this situation',
    fromSource: (p) => `From ${p.kalla}`,
    sameDealContinues: 'Same deal — the bidding continues',
    yourTurn: 'Your turn – what do you bid?',
    whatOpen: 'What do you open?',
    rebidzBids: 'rebidz bids',
    yourBid: 'Your bid {bud} {tolkning}',
    inCompetitionYouBid: 'In the tournament you bid {bud}.',
    continueBidding: 'Continue the bidding',
    nextSituation: 'Next situation →',
    reportTitle: 'Report this bid',
    reportIntro: "The full deal and the bidding up to rebidz's bid are included automatically.",
  },
  defense: {
    title: 'Defensive Play',
    intro:
      'Choose what you want to practice. You get a new deal every time, play your card — and see right away which card rebidz plays and why.',
    footer:
      'The answer is always the card rebidz itself plays, according to {bok} (§8 Signals & leads). The themes follow the course of play: the opening lead, partner\'s lead, declarer\'s suit, the first discard, partner\'s continuation and your next lead.',
    systemBookLink: 'the bidding system',
    backToList: 'Back to Defensive Play',
    sessionScore: (p) =>
      `This session: ${p.ratt} correct${p.budskap > 0 ? `, ${p.budskap} with the right message` : ''} out of ${p.antal}`,
    dealing: 'Dealing…',
    aboutPosition: 'About this situation',
    contract: (p) => `Contract ${p.bud} by ${p.spelforare}`,
    dummy: (p) => `Dummy · ${p.seat}`,
    trickLine: (p) => `Trick ${p.n}: ${p.kort} — ${p.vinnare}`,
    youInTrick: 'you',
    youWon: 'you won',
    seatWon: (p) => `${p.seat} won`,
    you: 'You',
    rebidzPlays: 'rebidz plays',
    rebidzThinks: (p) => `rebidz thinks: ${p.tanke}`,
    reportTitle: 'Report this card',
    reportIntro: 'The full deal, the bidding and the play so far are included automatically.',
  },
}
