// SVENSKA KATALOGEN — källan för all gränssnittstext (språkplanen §3.1).
//
// Regler (docs/sprak-plan.md §6 + docs/ordlista-en.md):
//  · hela meningar, aldrig hopklistrade bitar; varierande delar blir en funktion
//    med parametrar, så att ordföljden kan skilja mellan språken;
//  · en ny text skrivs här OCH i en.ts samtidigt (tsc stoppar annars);
//  · nycklarna är engelska och beskriver VAR texten används, inte vad den säger.
//
// Typen `Katalog` härleds ur det här objektet: en.ts måste ha exakt samma form.
//
// Från etapp 3 bor de stora områdena i egna filer under omraden/ (en fil per
// område, svenska och engelska bredvid varandra) och kopplas in längst ner.

import { bridgeSv } from './omraden/bridge'
import { tableSv } from './omraden/table'
import { tournamentSv } from './omraden/tournament'
import { friendsSv } from './omraden/friends'
import { trainingSv } from './omraden/training'
import { serverErrorsSv } from './omraden/serverErrors'
import { howRebidzBidsSv } from './omraden/howRebidzBids'
import { bookSv } from './omraden/book'
import { legalSv } from './omraden/legal'

export const sv = {
  /** Fliktiteln och sidbeskrivningen (etapp 6) — samma som index.html på svenska. */
  meta: {
    documentTitle: 'rebidz – spela och lär dig bridge',
    description: 'rebidz – spela och lär dig bridge (2/1-systemet) direkt i webbläsaren.',
  },
  nav: {
    home: 'Hem',
    biddingPractice: 'Budträning',
    defensivePlay: 'Motspel',
    watchBidding: 'Budvisning',
    playHand: 'Spela kort',
    playWithFriends: 'Spela med vänner',
    biddingSystem: 'Budsystem',
    settings: 'Inställningar',
    mainMenu: 'Huvudmeny',
    openMenu: 'Öppna menyn',
    closeMenu: 'Stäng menyn',
    myAccount: 'Mitt konto',
    logIn: 'Logga in',
    loadingPage: 'Laddar sidan',
  },
  theme: {
    switchToLight: 'Byt till ljust läge',
    switchToDark: 'Byt till mörkt läge',
    lightMode: 'Ljust läge',
    darkMode: 'Mörkt läge',
  },
  newVersion: {
    available: 'Ny version finns',
    update: 'Uppdatera',
    hide: 'Dölj uppdateringsraden',
  },
  footer: {
    about: 'Om rebidz',
    privacy: 'Integritet',
    terms: 'Villkor',
  },
  settings: {
    title: 'Inställningar',
    intro: 'Här hanterar du appen och dina framsteg.',
    // Rubriken bär båda språken: den som hamnat i fel språk ska hitta tillbaka.
    languageHeading: 'Språk · Language',
    languageLabel: 'Appens språk',
    appearance: 'Utseende',
    theme: 'Läge',
    themeLight: 'Ljust',
    themeDark: 'Mörkt',
    themeSystem: 'Följ systemet',
    game: 'Spelet',
    gameHint: 'Samma inställningar finns i ⋮-menyn vid spelbordet. En ändring här gäller från nästa giv.',
    bidAid: 'Budstöd',
    bidAidHint: 'motorns hintar och förklaringar i budlådan',
    sound: 'Ljud',
    soundHint: 'diskreta kortljud',
    autoClaim: 'Auto Claim',
    autoClaimHint: 'säkra stick tas automatiskt i slutet av given',
    speed: 'Tempo',
    speedOptions: { lugn: 'Lugn', normal: 'Normal', snabb: 'Snabb' },
    resetHeading: 'Nollställ framsteg',
    resetText:
      'Raderar allt appen sparat i den här webbläsaren (t.ex. vilka frågor du klarat och din Dagens giv-svit). Går inte att ångra.',
    resetButton: 'Nollställ mina framsteg',
    resetDone: '✓ Klart – framstegen är nollställda.',
  },

  // --- Etapp 2: skalet ----------------------------------------------------------
  common: {
    close: 'Stäng',
    cancel: 'Avbryt',
    ok: 'Okej',
    sending: 'Skickar …',
    somethingWrong: 'Något gick fel.',
    somethingWrongRetry: 'Något gick fel. Försök igen.',
    mailUs: 'Fungerar det inte alls? Mejla {mejl}.',
    noPersonal: 'Skriv inget personligt: texten sparas i projektets öppna ärendelista.',
    nameFollows: (p: { namn: string }) => `Ditt spelnamn (${p.namn}) följer med rapporten.`,
    honeypot: 'Webbplats',
  },
  competition: {
    names: { mp: 'Dagens MP%', imp: 'Dagens IMP', guld: 'Veckans stjärntävling' },
    openUntilSunday: 'Öppen till söndag',
    deals: (p: { n: number }) => `${p.n} givar`,
    doneCheck: 'Klar ✓',
    played: (p: { antal: number; av: number }) => `${p.antal} av ${p.av} spelade`,
  },
  home: {
    starOfWeek: 'Veckans stjärna',
    crownedMonday: 'Koras på måndag',
    wonWeek: (p: { vecka: number }) => `vann vecka ${p.vecka}`,
    compete: 'Tävla',
    practice: 'Träna',
    needAccount: 'Tävlingarna kräver ett gratis konto.',
    createAccount: 'Skapa konto',
    logIn: 'Logga in',
    continue: 'Fortsätt',
    results: 'Resultat',
    play: 'Spela',
    done: 'Klar',
    howItWorks: 'Så funkar rebidz',
    howComputerBids: 'Så bjuder datorn',
  },
  about: {
    title: 'Om rebidz',
    intro: 'Träna, spela och tävla i bridge — direkt i webbläsaren, gratis.',
    filmHeading: 'Se filmen – en minut',
    filmText: 'Allt det viktigaste på rebidz, visat i appen.',
    filmAria: 'Film: Så funkar rebidz',
    firstHeading: 'Det viktigaste först',
    southBold: 'Du sitter alltid Syd.',
    southRest: 'Datorn spelar Väst, Nord och Öst — Nord är din partner.',
    systemText: 'Datorn bjuder {system} (2/1). Är du van vid ett annat system? Läs {lank} — hela systemet på en sida, med skillnaderna först.',
    systemName: '2 över 1',
    systemLink: 'Så bjuder rebidz',
    tapText: '{fet} i budgivningen så förklaras vad det lovar. Tryck på ett spelat kort så berättar datorn varför den valde det.',
    tapBold: 'Tryck på ett bud',
    accountText: 'Det mesta fungerar {fet}. Ett konto (gratis) behövs för de dagliga tävlingarna och för att spela med vänner.',
    accountBold: 'utan konto',
    dailyHeading: 'Dagens tävlingar',
    dailyText:
      'Varje dag finns två tävlingar med tolv givar var. Alla spelar samma givar mot datorn, och ditt resultat jämförs med alla andras — även några datorspelare deltar, så det finns alltid någon att mäta sig mot. Du kan pausa och fortsätta senare under dagen.',
    mpText:
      'matchpoäng. På varje giv får du procent efter hur många du slog: bäst av alla ger 100 %, mitt i fältet 50 %. Här kan ett enda övertrick avgöra.',
    impText:
      'skillnaden mot de andra räknas om till IMP. Utgångar och slammar väger tungt, övertrick nästan ingenting — spela säkert hem kontraktet.',
    starText:
      'Varje måndag kommer {lank} som är öppna hela veckan. De är valda för att innehålla riktiga beslut: utgångar och slammar som går precis hem, och givar där rätt benämning avgör. Här spelar du som vid ett riktigt bord — utan budhjälp. Du kan fortfarande trycka på ett bud för att se vad det betyder. Räknas i matchpoäng.',
    starLink: 'tolv utvalda, svåra givar',
    afterText:
      'När du spelat en giv ser du hur alla andra bjöd och spelade den. Dagen efter är resultatet slutligt, och de bästa får medalj i historiken.',
    moreHeading: 'Mer att göra',
    modePlayHand: 'en hel giv mot datorn, när du vill och hur många du vill. Efteråt får du omspelning och en genomgång som förklarar varje stick.',
    modeFriends: 'öppna ett eget bord, bjud in med en länk och fyll tomma stolar med datorspelare.',
    modeBidding: 'öva på att hitta rätt bud, tema för tema, med förklaringar.',
    modeDefense: 'öva på försvaret — markeringar och utspel — läge för läge, med facit.',
    modeWatch: 'luta dig tillbaka och titta när datorn bjuder alla fyra händerna öppet.',
    modeSystem: 'hela systemet som uppslagsbok, med sökruta.',
    tipsHeading: 'Bra att veta i spelet',
    tipMenu: '{fet} vid bordet har tempo, ljud, budstöd, Auto Claim, ångra och hjälptexter. Samma inställningar finns under {lank}.',
    tipMenuBold: '⋮-menyn',
    tipReview: '{fet} visar hur många stick som gick att ta med perfekt spel och pekar ut var sticken tappades.',
    tipReviewBold: 'Genomgången efter given',
    tipSaved:
      'En pågående giv sparas automatiskt — även i tävlingarna — så stängs fliken fortsätter du exakt där du var nästa gång. Ångra tar bara tillbaka ditt senaste kort (ett feltryck), aldrig flera steg.',
    tipInstall: 'Appen går att lägga på hemskärmen (”Lägg till på hemskärmen” i webbläsarens meny) och fungerar även utan nät.',
    installNow: 'Installera rebidz nu →',
    helpHeading: 'Hjälp oss göra rebidz bättre',
    helpReport: '{fet} Välj ”Rapportera fel” i ⋮-menyn vid bordet. Hela given följer med automatiskt, och inget konto behövs.',
    helpReportBold: 'Bjöd eller spelade datorn fel?',
    helpMissing: '{fet} {lank} — två korta frågor, och allt som skickas in läses.',
    helpMissingBold: 'Saknar du något?',
    helpMissingLink: 'Tyck till om rebidz',
  },
  notFound: {
    title: 'Sidan hittades inte',
    text: 'Adressen finns inte (längre). Kanske en felskrivning, eller en gammal länk — men härifrån hittar du snabbt tillbaka.',
    home: '← Till start',
  },
  errorBoundary: {
    title: 'Något gick fel',
    text: 'Ett oväntat fel stoppade appen. Ladda om sidan och försök igen — om det händer flera gånger, rapportera det gärna.',
    reload: 'Ladda om',
    home: '← Till startsidan',
  },
  auth: {
    email: 'E-post',
    password: 'Lösenord',
    passwordHint: 'Minst 8 tecken.',
    login: {
      title: 'Logga in',
      forgot: 'Glömt lösenordet?',
      busy: 'Loggar in…',
      submit: 'Logga in',
      noAccount: 'Har du inget konto?',
      createAccount: 'Skapa konto',
    },
    forgot: {
      title: 'Glömt lösenord',
      sent: 'Om det finns ett konto med {epost} har vi skickat en återställningslänk dit. Öppna länken i mejlet för att välja ett nytt lösenord.',
      intro: 'Skriv din e-postadress så skickar vi en länk där du kan välja ett nytt lösenord.',
      busy: 'Skickar…',
      submit: 'Skicka länk',
      back: 'Tillbaka till inloggning',
    },
    register: {
      almostDone: 'Nästan klar',
      sent: 'Vi har skickat ett bekräftelsemejl till {epost}. Klicka på länken i mejlet för att aktivera kontot och logga in. Kolla även skräpposten.',
      whenConfirmed: 'När du bekräftat: {lank}.',
      loginHere: 'logga in här',
      title: 'Skapa konto',
      displayName: 'Visningsnamn',
      displayNameHint: '4–10 tecken: bokstäver, siffror, _ och -. Syns för andra spelare. Låst efteråt — välj med omsorg.',
      age: 'Jag är minst 13 år.',
      terms: 'Jag har läst och godkänner {villkor} och {integritet}.',
      termsLink: 'användarvillkoren',
      privacyLink: 'integritetspolicyn',
      busy: 'Skapar konto…',
      submit: 'Skapa konto',
      haveAccount: 'Har du redan ett konto?',
      logIn: 'Logga in',
    },
    newPassword: {
      title: 'Nytt lösenord',
      mismatch: 'Lösenorden matchar inte.',
      done: 'Lösenordet är uppdaterat. Skickar dig vidare…',
      expired: 'Länken verkar ha gått ut eller redan använts. Begär en ny från "Glömt lösenord".',
      requestNew: 'Begär ny återställningslänk',
      label: 'Nytt lösenord',
      repeat: 'Upprepa lösenord',
      busy: 'Sparar…',
      submit: 'Spara lösenord',
    },
    callback: {
      title: 'Loggar in',
      linkFailed: (p: { fel: string }) => `Länken gick inte att använda: ${p.fel}`,
      invalid: 'Ogiltig länk — parametrar saknas.',
      tryAgain: 'Prova att {lank} eller begära en ny länk.',
      loginLink: 'logga in',
      finishing: 'Ett ögonblick — vi slutför inloggningen…',
    },
    account: {
      title: 'Mitt konto',
      displayName: 'Visningsnamn',
      played: 'Spelade givar',
      playedSub: (p: { tavling: number; dagensGiv: number }) => `tävling ${p.tavling} · dagens giv ${p.dagensGiv}`,
      filmTitle: 'Ny på rebidz? Se filmen',
      filmSub: 'Så funkar rebidz – på en minut',
      export: 'Exportera min data',
      signingOut: 'Loggar ut…',
      signOut: 'Logga ut',
      deleteHeading: 'Radera konto',
      deleteText: 'Tar bort ditt konto och {all} din data permanent. Detta går inte att ångra. Skriv {ord} i rutan för att bekräfta.',
      all: 'all',
      // Ordet man skriver för att bekräfta raderingen — på användarens språk.
      deleteWord: 'RADERA',
      deleteAria: (p: { ord: string }) => `Skriv ${p.ord} för att bekräfta`,
      deleting: 'Raderar…',
      deleteButton: 'Radera konto permanent',
      notSignedIn: 'Inte inloggad.',
    },
    errors: {
      wrongCredentials: 'Fel e-post eller lösenord.',
      confirmEmail: 'Bekräfta din e-post först — kolla mejlen (även skräpposten).',
      alreadyRegistered: 'Det finns redan ett konto med den e-postadressen.',
      passwordLength: 'Lösenordet måste vara minst 8 tecken.',
      tooMany: 'För många försök — vänta en liten stund och prova igen.',
      nameTaken: 'Kunde inte skapa kontot — visningsnamnet kan vara upptaget. Prova ett annat namn.',
      invalidEmail: 'Ogiltig e-postadress.',
      age: 'Du måste bekräfta att du är minst 13 år.',
      nameLength: (p: { min: number; max: number }) => `Visningsnamnet måste vara ${p.min}–${p.max} tecken.`,
      nameChars: 'Bara bokstäver, siffror, _ och - är tillåtna (inga mellanslag).',
      nameBlocked: 'Det namnet är inte tillåtet. Välj ett annat.',
    },
  },
  report: {
    defaultTitle: 'Rapportera fel i given',
    defaultIntro: 'Hela given (händerna, budgivningen och sticken) följer med automatiskt.',
    sentReport: '✓ Tack – rapporten är skickad!',
    sentSuggestion: '✓ Tack – förslaget är skickat!',
    sentText: 'Hela given följde med. Du behöver inte göra något mer.',
    legend: 'Vad gäller det?',
    // Kategorierna skickas till ärendelistan på svenska (de är nycklar som
    // /felrapporter läser); här står bara hur de VISAS.
    categories: {
      'Felaktig budgivning': 'Felaktig budgivning',
      'Fel budförklaring': 'Fel budförklaring',
      'Datorn spelade korten fel': 'Datorn spelade korten fel',
      'Fel i resultat/poäng': 'Fel i resultat/poäng',
      'Fel slutkontrakt': 'Fel slutkontrakt',
      'Förslag: jag hade bjudit eller spelat annorlunda': 'Förslag: jag hade bjudit eller spelat annorlunda',
      'Förslag: jag hade bjudit annorlunda': 'Förslag: jag hade bjudit annorlunda',
      Annat: 'Annat',
    },
    describeSuggestionAria: 'Beskriv ditt förslag',
    describeErrorAria: 'Beskriv vad som kändes fel',
    describeSuggestion: 'Beskriv med egna ord vad du hade gjort i stället …',
    describeError: 'Beskriv gärna med egna ord vad som kändes fel …',
    expectedLabel: 'Rätt bud eller kort + varför',
    expectedPlaceholder: 'T.ex. 3♥ – visar fem spader och fyra hjärter. Eller: ♠A – ta sticket, annars tappas det.',
    expectedHint: 'Frivilligt, men det gör att saken kan rättas mycket snabbare.',
    sendsDirect: 'Skickas direkt – inget konto behövs.',
    sendSuggestion: 'Skicka förslag ✓',
    sendReport: 'Skicka rapport ✓',
    errors: {
      network: 'Kunde inte nå servern – kontrollera din internetanslutning.',
      tooMany: 'Du har skickat många rapporter på kort tid – vänta några minuter och försök igen.',
      tooLong: 'Texten är för lång – korta ner den lite.',
      other: (p: { status: number }) => `Rapporten kunde inte tas emot just nu (felkod ${p.status}).`,
    },
  },
  feedback: {
    button: 'Tyck till',
    title: 'Tyck till om rebidz',
    intro: 'Svara på en eller båda frågorna – kort eller långt. Inget konto behövs.',
    question1: 'Vad saknar du på rebidz?',
    question2: 'Hur kan appen bli bättre?',
    thanks: '✓ Tack – det här hjälper rebidz att bli bättre!',
    thanksText: 'Allt som skickas in läses. Kom gärna tillbaka när du har fler idéer.',
    send: 'Skicka ✓',
  },
  news: {
    update: (p: { version: string }) => `Uppdatering v${p.version}`,
    versionAria: (p: { version: string }) => `Version ${p.version} — visa nyheter`,
    noneInLanguage: 'Inga nyheter att visa än.',
  },

  // --- Etapp 3: områdena (omraden/) ---------------------------------------------
  bridge: bridgeSv,
  table: tableSv,
  tournament: tournamentSv,
  friends: friendsSv,
  training: trainingSv,
  serverErrors: serverErrorsSv,
  howRebidzBids: howRebidzBidsSv,
  book: bookSv,
  legal: legalSv,
}

export type Katalog = typeof sv
