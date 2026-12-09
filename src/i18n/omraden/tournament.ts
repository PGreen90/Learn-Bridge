// Katalogdelen "Tävlingarna" (språkplanen etapp 3): dagens MP/IMP, stjärntävlingen, resultat, topplistor, historik, arkiv, granskningen.
// Regler som i sv.ts: hela meningar, varierande delar som funktioner med
// parametrar, nycklar på engelska. Engelskan följer docs/ordlista-en.md.
// Väderstreck och andra grundord: t.bridge (omraden/bridge.ts).
// Tävlingsnamnen (Dagens MP% m.fl.): t.competition.names — inte här.

/** Svenska månadsförkortningar (deterministiskt, utan Intl: "12 sep"). */
const MANAD_SV = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
const manadSv = (m: number) => MANAD_SV[m - 1] ?? ''
/** Engelska månadsförkortningar via Intl (en-US, UTC så dagen aldrig glider). */
const manadEn = (m: number) =>
  new Date(Date.UTC(2000, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })

/** Engelska ordningstal: 1st, 2nd, 3rd, 4th … 11th, 12th, 13th … 21st. */
function ordinalEn(n: number): string {
  const r100 = n % 100
  if (r100 >= 11 && r100 <= 13) return `${n}th`
  const r10 = n % 10
  return `${n}${r10 === 1 ? 'st' : r10 === 2 ? 'nd' : r10 === 3 ? 'rd' : 'th'}`
}

export const tournamentSv = {
  /** Dagens tävling / stjärntävlingen (DagensTavling.tsx). */
  daily: {
    loading: 'Laddar …',
    signedOutIntro: {
      mp: 'Samma 12 givar för alla varje dag.',
      imp: 'Samma 12 givar för alla varje dag, räknade i IMP.',
      guld: 'Tolv utvalda, svåra givar — samma för alla, öppen hela veckan. Här spelar du utan budhjälp.',
    },
    signedOutRest:
      'I tävlingen deltar även datorspelare. För att spela tävlingen och komma med på topplistan behöver du ett konto.',
    createAccount: 'Skapa konto',
    fetching: (p: { titel: string }) => `Hämtar ${p.titel} …`,
    notReady: 'Dagens givar är inte klara än. De skapas strax efter midnatt — titta in om en liten stund.',
    loadingProgress: 'Laddar framsteg …',
    reviewUnavailable: 'Genomgången är inte tillgänglig för den här given.',
    back: '← Tillbaka',
    /** Etiketten på en miss i budträningens kö ("Dagens MP% nr 12, giv 3"). */
    missLabel: (p: { titel: string; nummer: number; board: number }) => `${p.titel} nr ${p.nummer}, giv ${p.board}`,
    goTo: (p: { titel: string }) => `Till ${p.titel} →`,
    starSubtitle: 'Utvalda svåra givar · öppen till söndag kväll · ingen budhjälp',
    continueOngoing: (p: { board: number }) => `Fortsätt – giv ${p.board} (pågår) →`,
    start: 'Starta tävlingen →',
    continueBoard: (p: { board: number }) => `Fortsätt – giv ${p.board} →`,
    historyLink: 'Tidigare tävlingar & medaljer →',
    feedback: 'Tyck till om rebidz',
    refreshStandings: 'Uppdatera ställningen',
    timeLeft: 'Tid kvar till nästa tävling',
    /** Nedräkningen när mer än ett dygn är kvar: "3 d 5 h". */
    countdownDays: (p: { d: number; h: number }) => `${p.d} d ${p.h} h`,
  },
  /** Delade vyer (tavling/TavlingDelar.tsx). */
  parts: {
    passedOut: 'Passad',
    yourStanding: 'Din ställning',
    ofPlayers: (p: { n: number }) => `av ${p.n} spelare`,
    dealsPlayed: (p: { spelade: number; total: number }) => `${p.spelade}/${p.total} givar`,
    /** `varde` = "40 %" / "0 IMP". */
    unplayedCountYou: (p: { varde: string }) => `Ospelade givar räknas som ${p.varde} tills du spelat dem.`,
    shareResult: 'Dela resultatet',
    copied: '✓ Kopierat – klistra in där du vill dela',
    yourDeals: 'Dina givar',
    colBoard: 'Giv',
    colContract: 'Kontrakt',
    colResult: 'Resultat',
    colYourMp: 'Din MP%',
    colYourImp: 'Dina IMP',
    colPlayer: 'Spelare',
    showFieldResults: 'Visa fältets resultat',
    submissionRejected: 'Inskicket avvisades',
    notSentTitle:
      'Inskicket kom inte fram till servern — skickas om när du öppnar sidan eller trycker på uppdatera-knappen',
    notSent: 'ej inskickad',
    notScoredTitle: (p: { varde: string }) =>
      `Given är inne men inte poängsatt än — räknas som ${p.varde} i ställningen tills fler spelat den`,
    awaitingServer: 'Väntar på serverns bekräftelse',
    waiting: 'väntar',
    tapBoard: 'Tryck på en giv för fältets resultat.',
    boardHeading: (p: { board: number }) => `Giv ${p.board}`,
    wholeField: 'Hela fältets resultat',
    fetchingResults: 'Hämtar resultaten …',
    replay: '🔄 Spela given igen — övning',
    replayNote: 'Övning räknas inte i tävlingen.',
    backToOverview: '← Tillbaka till översikten',
    story: 'Givens historia',
    noResults: 'Inga resultat än.',
    youPractice: 'Du (övning)',
    seeYou: 'Se hur du spelade given',
    seeOther: (p: { namn: string }) => `Se hur ${p.namn} spelade given`,
    you: '(du)',
    waitingForMore: 'Väntar på fler spelare på den här given.',
    practiceRowNote: 'Övningsraden är fiktiv — den räknas inte och fältets tal är oförändrade.',
    tapPlayer: 'Tryck på en spelare för att se hur given bjöds och spelades.',
    fetchingStandings: 'Hämtar ställningen …',
    standings: 'Ställningen',
    noStandingsYet: 'Ingen har skickat in någon giv än — ställningen visas så fort den första given är inne.',
    dealsPlayedTitle: 'Spelade givar',
    showShortList: 'Visa kort lista',
    showWholeList: (p: { n: number }) => `Visa hela listan (${p.n} spelare)`,
    /** Raden under ställningen. `varde` = "40 %" / "0 IMP". */
    standingsFooter: (p: { varde: string; n: number; slutlig: boolean }) =>
      `Ospelade givar räknas som ${p.varde} tills de spelats · ${p.n} ${p.n === 1 ? 'giv poängsatt' : 'givar poängsatta'} · ${p.slutlig ? 'slutlig' : 'provisorisk'}`,
    botsToo: 'I tävlingen deltar även datorspelare.',
    homeLink: '← Till startsidan',
  },
  /** Tidigare tävlingar + medaljtabellen (TavlingHistorik.tsx). */
  history: {
    /** "12 sep" ur dag + månad (1–12). */
    shortDate: (p: { dag: number; manad: number }) => `${p.dag} ${manadSv(p.manad)}`,
    /** Stjärntävlingens vecka: "9–15 nov" / "30 nov–6 dec". */
    weekRange: (p: { franDag: number; franManad: number; tillDag: number; tillManad: number }) =>
      p.franManad === p.tillManad
        ? `${p.franDag}–${p.tillDag} ${manadSv(p.tillManad)}`
        : `${p.franDag} ${manadSv(p.franManad)}–${p.tillDag} ${manadSv(p.tillManad)}`,
    /** Placeringen: "1:a", "3:e". */
    ordinal: (p: { n: number }) => `${p.n}:${p.n === 1 || p.n === 2 ? 'a' : 'e'}`,
    /** Korta flikar (tre ska rymmas på en telefon). */
    tabs: { mp: 'Dagens MP%', imp: 'Dagens IMP', guld: 'Stjärntävlingen' },
    title: 'Tidigare tävlingar',
    needAccount: 'Historiken och medaljtabellen kräver ett konto.',
    allSavedDays: 'Alla dagar sparas — och medaljerna räknas.',
    allSavedWeeks: 'Alla veckor sparas — och medaljerna räknas.',
    tabsLabel: 'Tävlingsform',
    fetchingHistory: 'Hämtar historiken …',
    medalTable: 'Medaljtabellen',
    noMedalsDays: 'Inga medaljer utdelade än — de räknas när en tävlingsdag avslutats.',
    noMedalsWeeks: 'Inga medaljer utdelade än — de räknas när en tävlingsvecka avslutats.',
    medalNoteDays:
      'Topp 5 · guld/silver/brons = plats 1/2/3 en tävlingsdag med minst två spelare · datorspelare räknas inte i medaljtabellen.',
    medalNoteWeeks:
      'Topp 5 · guld/silver/brons = plats 1/2/3 en tävlingsvecka med minst två spelare · datorspelare räknas inte i medaljtabellen.',
    noWeeksYet: 'Ingen avslutad vecka än — veckans tävling pågår till söndag kväll, sedan hamnar resultatet här.',
    noDaysYet: 'Inga avslutade tävlingsdagar än.',
    headingWeeks: 'Tävlingsveckor',
    headingDays: 'Tävlingsdagar',
    showTournament: (p: { nummer: number }) => `Visa tävling #${p.nummer}`,
    provisional: '(provisorisk)',
    ofCount: (p: { n: number }) => `av ${p.n}`,
    notTallied: 'inte sammanräknad än',
    didNotPlay: 'spelade inte',
    showMoreDays: (p: { n: number }) => `Visa ${p.n} dagar till`,
    showMoreWeeks: (p: { n: number }) => `Visa ${p.n} veckor till`,
    fetchingTournament: (p: { period: string }) => `Hämtar tävlingen ${p.period} …`,
    noTournamentWeek: 'Ingen tävling den veckan.',
    noTournamentDay: 'Ingen tävling den dagen.',
    allWeeks: '← Alla tävlingsveckor',
    allDays: '← Alla tävlingsdagar',
    /** Rubriken i dagvyn, före "#12". */
    dayTitle: { mp: 'MP%', imp: 'IMP', guld: 'Stjärntävling' },
    boards: 'Givarna',
    colYourContract: 'Ditt kontrakt',
  },
  /** Kalenderarkivet för Dagens giv (DagensArkiv.tsx). */
  archive: {
    title: 'Kalenderarkivet',
    intro:
      'Varje dag sedan premiären har sin egen giv — samma för alla. Missade du en dag? Spela den i efterhand här: resultatet bokförs i kalendern, men bara givar spelade på sin egen dag räknas in i din 🔥-svit.',
    prevMonth: 'Föregående månad',
    nextMonth: 'Nästa månad',
    /** Veckodagarnas begynnelsebokstav, måndag först. */
    weekdays: { mon: 'M', tue: 'T', wed: 'O', thu: 'T', fri: 'F', sat: 'L', sun: 'S' },
    dayPlayed: (p: { nr: number; stick: number; sent: boolean }) =>
      `Giv #${p.nr} — ${p.stick} av 13 stick${p.sent ? ' (spelad i efterhand)' : ''}`,
    dayUnplayed: (p: { nr: number }) => `Giv #${p.nr} — ospelad`,
    /** Förkortningen efter sticken i kalenderrutan ("8 st"). */
    tricksShort: 'st',
    legend: 'Guldram = i dag · siffran i guld = dina stick av 13 · tomma dagar går att spela i efterhand.',
  },
  /** Dina senaste givar (SpelHistorik.tsx). */
  recent: {
    title: 'Dina senaste givar',
    intro:
      'Frispelets resultat, nyast överst. Varje giv sparas med sitt frö — så "Spela om" ger dig exakt samma kort igen. Dagens giv bokförs i stället i {lank}.',
    introLink: 'kalenderarkivet',
    empty: 'Inga spelade givar ännu. {lank} så hamnar den här.',
    emptyLink: 'Spela en fri giv',
    /** "av Syd · 9 stick till er". */
    line: (p: { seat: string; stick: number }) => `av ${p.seat} · ${p.stick} stick till er`,
    replay: 'Spela om →',
  },
  /** "Så spelade X given" (tavling/GivGranskning.tsx). */
  review: {
    /** Motorns förklaring när tolkningen är en gissning. */
    uncertain: (p: { text: string }) => `${p.text} (osäker tolkning)`,
    headingYou: (p: { board: number }) => `Så spelade du giv ${p.board}`,
    headingOther: (p: { namn: string; board: number }) => `Så spelade ${p.namn} giv ${p.board}`,
    back: '← Tillbaka',
    passedOut: 'Given passades ut — inget spel att visa.',
    unavailable: 'Genomgången är inte tillgänglig för den här spelaren.',
    handReview: 'Rondgenomgång med förklaringar →',
    hint: 'Stega sticken med pilarna. Tryck på ett bud för dess betydelse.',
  },
  /** Övningens fiktiva jämförelse mot fältet (tavling/OvningsJamforelse.tsx). */
  practiceCompare: {
    same: 'Samma resultat',
    /** `storlek` är det formaterade talet, `n` dess belopp (för pluralen). */
    difference: (p: { storlek: string; n: number; imp: boolean; battre: boolean }) =>
      `${p.storlek} ${p.imp ? 'IMP' : p.n === 1 ? 'procentenhet' : 'procentenheter'} ${p.battre ? 'bättre' : 'sämre'}`,
    aria: 'Fiktiv jämförelse mot fältet',
    heading: 'Fiktivt mot fältet',
    tournament: 'Tävlingen',
    practice: 'Övningen',
    against: (p: { n: number }) =>
      `Mot ${p.n} ${p.n === 1 ? 'annan spelare' : 'andra spelare'} · räknas inte i tävlingen`,
  },
}

export const tournamentEn: typeof tournamentSv = {
  daily: {
    loading: 'Loading …',
    signedOutIntro: {
      mp: 'The same 12 deals for everyone, every day.',
      imp: 'The same 12 deals for everyone, every day, scored in IMPs.',
      guld: 'Twelve hand-picked, difficult deals — the same for everyone, open all week. You play without the bidding aid.',
    },
    signedOutRest:
      'Computer players take part too. To play the tournament and make the leaderboard, you need an account.',
    createAccount: 'Create account',
    fetching: (p) => `Loading ${p.titel} …`,
    notReady: "Today's deals aren't ready yet. They're created shortly after midnight — check back in a little while.",
    loadingProgress: 'Loading progress …',
    reviewUnavailable: 'The review is not available for this deal.',
    back: '← Back',
    missLabel: (p) => `${p.titel} #${p.nummer}, board ${p.board}`,
    goTo: (p) => `To ${p.titel} →`,
    starSubtitle: 'Hand-picked difficult deals · open until Sunday night · no bidding aid',
    continueOngoing: (p) => `Continue – board ${p.board} (in progress) →`,
    start: 'Start the tournament →',
    continueBoard: (p) => `Continue – board ${p.board} →`,
    historyLink: 'Past tournaments & medals →',
    feedback: 'Feedback on rebidz',
    refreshStandings: 'Refresh standings',
    timeLeft: 'Time until next tournament',
    countdownDays: (p) => `${p.d}d ${p.h}h`,
  },
  parts: {
    passedOut: 'Passed out',
    yourStanding: 'Your standing',
    ofPlayers: (p) => `of ${p.n} ${p.n === 1 ? 'player' : 'players'}`,
    dealsPlayed: (p) => `${p.spelade}/${p.total} deals`,
    unplayedCountYou: (p) => `Unplayed deals count as ${p.varde} until you play them.`,
    shareResult: 'Share your result',
    copied: '✓ Copied – paste it wherever you want to share it',
    yourDeals: 'Your deals',
    colBoard: 'Board',
    colContract: 'Contract',
    colResult: 'Result',
    colYourMp: 'Your MP%',
    colYourImp: 'Your IMPs',
    colPlayer: 'Player',
    showFieldResults: "Show the field's results",
    submissionRejected: 'Submission rejected',
    notSentTitle:
      "The submission didn't reach the server — it will be resent when you open the page or tap the refresh button",
    notSent: 'not submitted',
    notScoredTitle: (p) =>
      `The deal is in but not scored yet — it counts as ${p.varde} in the standings until more players have played it`,
    awaitingServer: 'Waiting for the server to confirm',
    waiting: 'waiting',
    tapBoard: "Tap a deal to see the field's results.",
    boardHeading: (p) => `Board ${p.board}`,
    wholeField: "The whole field's results",
    fetchingResults: 'Loading the results …',
    replay: '🔄 Replay this deal — practice',
    replayNote: "Practice doesn't count in the tournament.",
    backToOverview: '← Back to the overview',
    story: "The deal's story",
    noResults: 'No results yet.',
    youPractice: 'You (practice)',
    seeYou: 'See how you played the deal',
    seeOther: (p) => `See how ${p.namn} played the deal`,
    you: '(you)',
    waitingForMore: 'Waiting for more players on this deal.',
    practiceRowNote: "The practice row is hypothetical — it doesn't count, and the field's scores are unchanged.",
    tapPlayer: 'Tap a player to see how the deal was bid and played.',
    fetchingStandings: 'Loading the standings …',
    standings: 'Standings',
    noStandingsYet: 'No one has submitted a deal yet — the standings appear as soon as the first deal is in.',
    dealsPlayedTitle: 'Deals played',
    showShortList: 'Show short list',
    showWholeList: (p) => `Show the whole list (${p.n} ${p.n === 1 ? 'player' : 'players'})`,
    standingsFooter: (p) =>
      `Unplayed deals count as ${p.varde} until they are played · ${p.n} ${p.n === 1 ? 'deal' : 'deals'} scored · ${p.slutlig ? 'final' : 'provisional'}`,
    botsToo: 'Computer players take part too.',
    homeLink: '← To the home page',
  },
  history: {
    shortDate: (p) => `${manadEn(p.manad)} ${p.dag}`,
    weekRange: (p) =>
      p.franManad === p.tillManad
        ? `${manadEn(p.franManad)} ${p.franDag}–${p.tillDag}`
        : `${manadEn(p.franManad)} ${p.franDag}–${manadEn(p.tillManad)} ${p.tillDag}`,
    ordinal: (p) => ordinalEn(p.n),
    tabs: { mp: 'Matchpoints', imp: 'IMPs', guld: 'Star Tournament' },
    title: 'Past tournaments',
    needAccount: 'The history and the medal table require an account.',
    allSavedDays: 'Every day is saved — and the medals are counted.',
    allSavedWeeks: 'Every week is saved — and the medals are counted.',
    tabsLabel: 'Tournament type',
    fetchingHistory: 'Loading the history …',
    medalTable: 'Medal table',
    noMedalsDays: 'No medals awarded yet — they are counted when a tournament day ends.',
    noMedalsWeeks: 'No medals awarded yet — they are counted when a tournament week ends.',
    medalNoteDays:
      'Top 5 · gold/silver/bronze = 1st/2nd/3rd place on a tournament day with at least two players · computer players are not counted in the medal table.',
    medalNoteWeeks:
      'Top 5 · gold/silver/bronze = 1st/2nd/3rd place in a tournament week with at least two players · computer players are not counted in the medal table.',
    noWeeksYet: "No finished week yet — this week's tournament runs until Sunday night, then the result ends up here.",
    noDaysYet: 'No finished tournament days yet.',
    headingWeeks: 'Tournament weeks',
    headingDays: 'Tournament days',
    showTournament: (p) => `Show tournament #${p.nummer}`,
    provisional: '(provisional)',
    ofCount: (p) => `of ${p.n}`,
    notTallied: 'not tallied yet',
    didNotPlay: 'did not play',
    showMoreDays: (p) => `Show ${p.n} more ${p.n === 1 ? 'day' : 'days'}`,
    showMoreWeeks: (p) => `Show ${p.n} more ${p.n === 1 ? 'week' : 'weeks'}`,
    fetchingTournament: (p) => `Loading the tournament ${p.period} …`,
    noTournamentWeek: 'No tournament that week.',
    noTournamentDay: 'No tournament that day.',
    allWeeks: '← All tournament weeks',
    allDays: '← All tournament days',
    dayTitle: { mp: 'MP%', imp: 'IMPs', guld: 'Star Tournament' },
    boards: 'Boards',
    colYourContract: 'Your contract',
  },
  archive: {
    title: 'Archive',
    intro:
      "Every day since the launch has its own deal — the same for everyone. Missed a day? Play it late here: the result is recorded in the calendar, but only deals played on their own day count toward your 🔥 streak.",
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    weekdays: { mon: 'M', tue: 'T', wed: 'W', thu: 'T', fri: 'F', sat: 'S', sun: 'S' },
    dayPlayed: (p) => `Deal #${p.nr} — ${p.stick} of 13 tricks${p.sent ? ' (played late)' : ''}`,
    dayUnplayed: (p) => `Deal #${p.nr} — not played`,
    tricksShort: 'tr',
    legend: 'Gold frame = today · the gold number = your tricks out of 13 · empty days can be played late.',
  },
  recent: {
    title: 'Your recent deals',
    intro:
      'Results from free play, newest first. Each deal is saved with its seed — so "Replay" gives you exactly the same cards again. Deal of the Day is recorded in the {lank} instead.',
    introLink: 'archive',
    empty: 'No deals played yet. {lank} and it will show up here.',
    emptyLink: 'Play a free deal',
    line: (p) => `by ${p.seat} · ${p.stick} ${p.stick === 1 ? 'trick' : 'tricks'} for your side`,
    replay: 'Replay →',
  },
  review: {
    uncertain: (p) => `${p.text} (uncertain interpretation)`,
    headingYou: (p) => `How you played board ${p.board}`,
    headingOther: (p) => `How ${p.namn} played board ${p.board}`,
    back: '← Back',
    passedOut: 'The deal was passed out — no play to show.',
    unavailable: 'The review is not available for this player.',
    handReview: 'Hand review with explanations →',
    hint: 'Step through the tricks with the arrows. Tap a bid to see what it means.',
  },
  practiceCompare: {
    same: 'Same result',
    difference: (p) =>
      `${p.storlek} ${p.imp ? (p.n === 1 ? 'IMP' : 'IMPs') : p.n === 1 ? 'percentage point' : 'percentage points'} ${p.battre ? 'better' : 'worse'}`,
    aria: 'Hypothetical comparison with the field',
    heading: 'Hypothetical vs. the field',
    tournament: 'Tournament',
    practice: 'Practice',
    against: (p) => `Against ${p.n} ${p.n === 1 ? 'other player' : 'other players'} · doesn't count in the tournament`,
  },
}
