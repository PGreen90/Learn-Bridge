// SVENSKA KATALOGEN — källan för all gränssnittstext (språkplanen §3.1).
//
// Regler (docs/sprak-plan.md §6 + docs/ordlista-en.md):
//  · hela meningar, aldrig hopklistrade bitar; varierande delar blir en funktion
//    med parametrar, så att ordföljden kan skilja mellan språken;
//  · en ny text skrivs här OCH i en.ts samtidigt (tsc stoppar annars);
//  · nycklarna är engelska och beskriver VAR texten används, inte vad den säger.
//
// Typen `Katalog` härleds ur det här objektet: en.ts måste ha exakt samma form.

export const sv = {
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
}

export type Katalog = typeof sv
