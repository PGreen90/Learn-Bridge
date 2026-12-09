// ENGLISH CATALOG — must have exactly the same keys as sv.ts (the type
// `Katalog` enforces it: a missing or extra key fails `npx tsc`, which is in
// the deploy gate). Terms follow docs/ordlista-en.md; American English.

import type { Katalog } from './sv'

export const en: Katalog = {
  nav: {
    home: 'Home',
    biddingPractice: 'Bidding Practice',
    defensivePlay: 'Defensive Play',
    watchBidding: 'Watch the Bidding',
    playHand: 'Play a Hand',
    playWithFriends: 'Play with Friends',
    biddingSystem: 'Bidding System',
    settings: 'Settings',
    mainMenu: 'Main menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    myAccount: 'My account',
    logIn: 'Log in',
    loadingPage: 'Loading page',
  },
  theme: {
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    lightMode: 'Light mode',
    darkMode: 'Dark mode',
  },
  newVersion: {
    available: 'A new version is available',
    update: 'Update',
    hide: 'Hide the update bar',
  },
  footer: {
    about: 'About rebidz',
    privacy: 'Privacy',
    terms: 'Terms',
  },
  settings: {
    title: 'Settings',
    intro: 'Manage the app and your progress here.',
    languageHeading: 'Language · Språk',
    languageLabel: 'App language',
    appearance: 'Appearance',
    theme: 'Theme',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'Match system',
    game: 'Game',
    gameHint: 'The same settings are in the ⋮ menu at the table. A change here applies from the next deal.',
    bidAid: 'Bidding aid',
    bidAidHint: "the engine's hints and explanations in the bidding box",
    sound: 'Sound',
    soundHint: 'subtle card sounds',
    autoClaim: 'Auto claim',
    autoClaimHint: 'sure tricks are taken automatically at the end of the deal',
    speed: 'Speed',
    speedOptions: { lugn: 'Relaxed', normal: 'Normal', snabb: 'Fast' },
    resetHeading: 'Reset progress',
    resetText:
      "Deletes everything the app has saved in this browser (e.g. which questions you've passed and your Deal of the Day streak). This can't be undone.",
    resetButton: 'Reset my progress',
    resetDone: '✓ Done – your progress has been reset.',
  },
}
