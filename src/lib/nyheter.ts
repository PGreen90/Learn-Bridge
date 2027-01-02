// NYHETERNA — 'Uppdatering vX.Y.Z' (ägarbeslut 2026-11-12).
//
// Rutinen (docs/arbetsrutiner.md 'Kommunicera uppdateringen'): före varje
// publicering av något användaren märker FRÅGAR Claude ägaren om det ska
// kommuniceras. Om ja: höj versionen i package.json (sista siffran) och lägg en
// post ÖVERST här. Testet nyheter.test.ts kräver att de två följs åt och att
// texterna är korta — annars hoppar användaren över allt.
//
// Rutan visas en gång per användare och version, bara på lugna sidor (aldrig
// över en pågående giv). Alla poster går att läsa igen via versionsnumret i
// sidfoten.
//
// SPRÅK (språkplanen etapp 2): `punkter` är svenskan. Från och med posten EFTER
// 1.0.17 ska varje post också ha `oversattningar.en` (testet kräver det). Äldre
// poster finns bara på svenska och visas inte på andra språk.

import type { AktivKod, SprakKod } from '../i18n/sprak'

export interface Nyhetspunkt {
  /** Vad det är — två-tre ord. */
  rubrik: string
  /** Vad det ger användaren — en rad. */
  text: string
}

export interface Nyhet {
  version: string
  /** ISO-datum då versionen släpptes. */
  datum: string
  /** Punkterna på svenska (källan). */
  punkter: Nyhetspunkt[]
  /** Samma punkter på andra språk. */
  oversattningar?: Partial<Record<Exclude<SprakKod, 'sv'>, Nyhetspunkt[]>>
}

/** Postens punkter på ett språk, eller null om posten saknar det språket.
 *  Pseudospråket (dev) visar svenskan. */
export function punkterPa(nyhet: Nyhet, sprak: AktivKod): Nyhetspunkt[] | null {
  if (sprak === 'sv' || sprak === 'pseudo') return nyhet.punkter
  return nyhet.oversattningar?.[sprak] ?? null
}

/** Den sista versionen som bara finns på svenska. Poster efter den måste ha
 *  engelska (nyheter.test.ts). */
export const SISTA_ENBART_SVENSKA = '1.0.17'

/** Nyast först. */
export const NYHETER: Nyhet[] = [
  {
    version: '1.0.27',
    datum: '2027-01-02',
    punkter: [
      {
        rubrik: 'Äkta väderstreck',
        text: 'Spela med vänner: din stol heter det du valde. Korten ligger kvar nertill.',
      },
      {
        rubrik: 'Namn i budgivningen',
        text: 'Spelarens namn, eller Bot, står ovanför varje väderstreck i budrutnätet.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'True compass seats',
          text: 'Play with friends: your seat keeps the name you chose. Your cards stay at the bottom.',
        },
        {
          rubrik: 'Names in the auction',
          text: 'The player name, or Bot, is shown above each seat in the auction grid.',
        },
      ],
    },
  },
  {
    version: '1.0.26',
    datum: '2026-12-27',
    punkter: [
      {
        rubrik: 'Claima själv',
        text: 'Spela med vänner: som spelförare kan du claima via ⋮-menyn, precis som i tävlingen.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Claim your tricks',
          text: 'Play with friends: as declarer you can claim from the ⋮ menu, as in the tournaments.',
        },
      ],
    },
  },
  {
    version: '1.0.25',
    datum: '2026-12-26',
    punkter: [
      {
        rubrik: 'Träkarlen ser korten',
        text: 'Spela med vänner: som träkarl ser du din partners hand efter utspelet.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Dummy sees the cards',
          text: "Play with friends: as dummy you see partner's hand after the opening lead.",
        },
      ],
    },
  },
  {
    version: '1.0.24',
    datum: '2026-12-22',
    punkter: [
      {
        rubrik: 'Poäng vid varje hand',
        text: 'Genomgången efter en giv visar honnörspoängen vid varje hand.',
      },
      {
        rubrik: 'Parens poäng',
        text: 'Under bricknumret står summan för Nord–Syd och Öst–Väst.',
      },
      {
        rubrik: 'Tack till Oskar',
        text: 'Idén kom från Oskar, som kallar appen "bidz". Tack för bidraget!',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Points at every hand',
          text: 'The review after a deal shows the high-card points at each hand.',
        },
        {
          rubrik: 'Pair totals',
          text: 'Below the board number you see the totals for North–South and East–West.',
        },
        {
          rubrik: 'Thanks to Oskar',
          text: 'The idea came from Oskar, who calls the app "bidz". Thanks for the contribution!',
        },
      ],
    },
  },
  {
    version: '1.0.23',
    datum: '2026-12-22',
    punkter: [
      {
        rubrik: 'Tar betstickarna',
        text: 'Försvararen tar sina säkra stick när de räcker till bet.',
      },
      {
        rubrik: 'Avblockerar honnören',
        text: 'Botten lägger knekten under partnerns ess i hans långa färg.',
      },
      {
        rubrik: 'Kungen och esset',
        text: 'Tredje hand lägger kungen från K-kn, och esset leds även i partnerns färg.',
      },
      {
        rubrik: 'Passivt mot slam i sang',
        text: 'Inget utspel från en honnör mot 6 sang, och esset tas i tid.',
      },
      {
        rubrik: 'Tack till Thomas med flera',
        text: 'Era felrapporter gör bottarna bättre. Fortsätt rapportera det som känns fel.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Cashes the setting tricks',
          text: 'The defender takes the sure tricks when they are enough to set the contract.',
        },
        {
          rubrik: 'Unblocks the honor',
          text: "The bot drops the jack under partner's ace in partner's long suit.",
        },
        {
          rubrik: 'The king and the ace',
          text: "Third hand plays the king from K-J, and the ace is led in partner's suit too.",
        },
        {
          rubrik: 'Passive against notrump slams',
          text: 'No lead from an honor against 6NT, and the ace is taken in time.',
        },
        {
          rubrik: 'Thanks to Thomas and others',
          text: 'Your bug reports make the bots better. Keep reporting what feels wrong.',
        },
      ],
    },
  },
  {
    version: '1.0.22',
    datum: '2026-12-22',
    punkter: [
      {
        rubrik: 'Flykt från straffdubbling',
        text: 'Flyr de efter vårt straffpass dubblar vi igen för straff, och partnern sitter kvar.',
      },
      {
        rubrik: 'Sen dubbling är straff',
        text: 'Öppnarens sena dubbling av deras utgång är straff, och partnern passar.',
      },
      {
        rubrik: 'Dubbling med 4-4',
        text: 'Öppnarens dubbling med 4-4 i högfärgerna ber partnern välja högfärg.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Running from a penalty double',
          text: 'If they run after our penalty pass we double again for penalty, and partner sits.',
        },
        {
          rubrik: 'A late double is penalty',
          text: "Opener's late double of their game is for penalty, and partner passes.",
        },
        {
          rubrik: 'Double with 4-4',
          text: "Opener's double with 4-4 in the majors asks partner to pick a major.",
        },
      ],
    },
  },
  {
    version: '1.0.21',
    datum: '2026-12-21',
    punkter: [
      {
        rubrik: 'Systems on efter 2 sang',
        text: 'Efter 2 sang över en svag tvåa gäller överföringar, även i balansering och dubblat.',
      },
      {
        rubrik: 'Spärröppnaren är tyst',
        text: 'Den som öppnat med spärr bjuder inte igen själv förrän partnern har bjudit.',
      },
      {
        rubrik: 'Utgång höjs inte',
        text: 'Botten höjer inte partnerns utgångsbud och passar ett tvingat svar, även dubblat.',
      },
      {
        rubrik: 'Essvaret räknar rätt',
        text: 'Trumfdam visas på tio trumf bara när partnern faktiskt har höjt färgen.',
      },
      {
        rubrik: 'Rätt budförklaringar',
        text: 'Dubblarens återbud förklaras rätt: 1 sang 17–19, 2 sang 20–21, hopp 20+.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Systems on after 2NT',
          text: 'After 2NT over a weak two, transfers apply, also when balancing and doubled.',
        },
        {
          rubrik: 'The preempter stays silent',
          text: 'Whoever opened with a preempt does not bid again alone until partner has bid.',
        },
        {
          rubrik: 'Game is not raised',
          text: "The bot no longer raises partner's game bid and passes a forced answer, even doubled.",
        },
        {
          rubrik: 'Keycard answer counts right',
          text: 'The trump queen is shown on ten trumps only when partner has actually raised.',
        },
        {
          rubrik: 'Correct bid explanations',
          text: "The doubler's rebids are explained right: 1NT 17–19, 2NT 20–21, a jump 20+.",
        },
      ],
    },
  },
  {
    version: '1.0.20',
    datum: '2026-12-17',
    punkter: [
      {
        rubrik: 'Partnerns färg spelas tillbaka',
        text: 'I sang spelar botten tillbaka den långfärg du bjudit och spelat ut.',
      },
      {
        rubrik: 'Botten läser överföringar',
        text: 'Överföring och Michaels räknas nu som de färger de visar, även i motspelet.',
      },
      {
        rubrik: 'Ingen stöld och sak',
        text: 'Försvaret spelar inte en färg där både bordet och spelföraren är renons.',
      },
      {
        rubrik: 'Återbud efter partnerns 1NT',
        text: 'Inklivaren bjuder 2 med sex kort, 3 som inbjudan och 4♥/4♠ med sju kort och 12+ hp.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: "Partner's suit is returned",
          text: 'In notrump the bot returns the long suit you bid and led.',
        },
        {
          rubrik: 'The bot reads transfers',
          text: 'Transfers and Michaels now count as the suits they show, on defense too.',
        },
        {
          rubrik: 'No ruff and discard',
          text: 'The defense no longer leads a suit where both dummy and declarer are void.',
        },
        {
          rubrik: "Rebid after partner's 1NT",
          text: 'The overcaller bids 2 with six cards, 3 to invite and 4♥/4♠ with seven and 12+ HCP.',
        },
      ],
    },
  },
  {
    version: '1.0.19',
    datum: '2026-12-16',
    punkter: [
      {
        rubrik: 'Lebensohl över 2♥ och 2♠',
        text: 'När motståndarna kliver in över vår 1NT är 2NT ett relä till 3♣. Dubbelt är upplysning.',
      },
      {
        rubrik: 'Kravpass',
        text: 'Bjuder de över vår utgång passar vi aldrig ut. Pass ber partnern välja, dubbelt är straff.',
      },
      {
        rubrik: 'Stört 2♣: pass och dubbelt',
        text: 'Egen färg visar fem kort och 8+ hp. Dubbelt är straff, pass är svagt eller avvaktande.',
      },
      {
        rubrik: 'Sundare spärrar',
        text: 'En 3-lägesspärr i första och andra hand lovar en bra färg. Tredje hand spärrar fritt.',
      },
      {
        rubrik: 'Tio rättade fel',
        text: 'Tack för rapporterna. Bland annat Gerber, DONT och preferens i störda lägen.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'Lebensohl over 2♥ and 2♠',
          text: 'When they overcall our 1NT, 2NT is a relay to 3♣. Double is takeout.',
        },
        {
          rubrik: 'Forcing pass',
          text: 'They bid over our game: we never pass it out. Pass asks partner, double is penalty.',
        },
        {
          rubrik: 'Interfered 2♣: pass and double',
          text: 'A new suit shows five cards and 8+ HCP. Double is penalty, pass is weak or waiting.',
        },
        {
          rubrik: 'Sounder preempts',
          text: 'A three-level preempt in first or second seat promises a good suit. Third seat is free.',
        },
        {
          rubrik: 'Ten bugs fixed',
          text: 'Thanks for the reports. Among others Gerber, DONT and preference in contested auctions.',
        },
      ],
    },
  },
  {
    version: '1.0.18',
    datum: '2026-12-10',
    punkter: [
      {
        rubrik: 'Ny: rebidz på engelska',
        text: 'Välj English under Inställningar. Budförklaringarna och systemboken följer med.',
      },
    ],
    oversattningar: {
      en: [
        {
          rubrik: 'New: rebidz in English',
          text: 'The whole app is now in English, including bid explanations and the system book.',
        },
      ],
    },
  },
  {
    version: '1.0.17',
    datum: '2026-12-09',
    punkter: [
      {
        rubrik: 'Ny: filmen Så funkar rebidz',
        text: 'En minut med tal som visar appen. Finns under Så funkar rebidz på startsidan.',
      },
    ],
  },
  {
    version: '1.0.16',
    datum: '2026-12-08',
    punkter: [
      {
        rubrik: 'Nytt bud: 3♣ och 3♦ över 1NT',
        text: 'Visar en stark hand med lång lågfärg och slamintresse. Partnern får inte passa.',
      },
      {
        rubrik: 'Säkrare bud i störda lägen',
        text: 'Bottarna hittar rätt efter 2♣ med inkliv och efter en dubblad splinter.',
      },
    ],
  },
  {
    version: '1.0.15',
    datum: '2026-12-08',
    punkter: [
      {
        rubrik: 'Nytt: Motspelsträning',
        text: 'Sex teman på ett ställe: utspel, attityd, räkning, sak, färgpreferens, fortsätt eller byt.',
      },
      {
        rubrik: 'Facit direkt',
        text: 'Du lägger ditt kort och ser direkt vilket kort rebidz lägger och varför.',
      },
    ],
  },
  {
    version: '1.0.14',
    datum: '2026-12-04',
    punkter: [
      {
        rubrik: 'Mjukare övergångar',
        text: 'Rutor och menyer växer fram ur knappen du tryckte på och glider tillbaka dit.',
      },
      {
        rubrik: 'Träkarlen läggs upp',
        text: 'Efter utspelet tonar träkarlen fram från sin plats vid bordet.',
      },
      {
        rubrik: 'Lugnare ikonbyten',
        text: 'Meny-, tema- och På/Av-knappar byter mjukt i stället för att hoppa.',
      },
    ],
  },
  {
    version: '1.0.13',
    datum: '2026-11-23',
    punkter: [
      {
        rubrik: 'Markeringarna vidareutvecklade',
        text: 'Högt kort uppmuntrar, lågt avskräcker. Högt-lågt visar jämnt antal.',
      },
      {
        rubrik: 'Uppmuntran i sang',
        text: 'Mot partnerns honnörsutspel uppmuntrar även längd: fyra kort eller fler.',
      },
      {
        rubrik: 'Utspel från 10-9',
        text: 'Tian spelas ut från 10-9-8 och 10-9-x.',
      },
    ],
  },
  {
    version: '1.0.12',
    datum: '2026-11-23',
    punkter: [
      {
        rubrik: 'Bottarnas markeringar',
        text: 'Genomgångna och rättade: det bottarna lägger och det de läser betyder nu samma sak.',
      },
      {
        rubrik: 'Lavinthal-saken',
        text: 'Högt kort (sjua eller högre) ber om den högre av de två andra färgerna, lågt om den lägre.',
      },
    ],
  },
  {
    version: '1.0.11',
    datum: '2026-11-22',
    punkter: [
      {
        rubrik: 'Ny startsida',
        text: 'Tävlingarna, träningen och veckans stjärna samlade på en skärm. Du ser direkt var du står.',
      },
    ],
  },
  {
    version: '1.0.10',
    datum: '2026-11-21',
    punkter: [
      {
        rubrik: 'Övning mot fältet',
        text: 'Spela om en tävlingsgiv och se vad resultatet hade gett mot de andra, och mot ditt eget.',
      },
    ],
  },
  {
    version: '1.0.9',
    datum: '2026-11-17',
    punkter: [
      {
        rubrik: 'Givens historia',
        text: 'Stjärngivens historia visas nu direkt efter given, i en bubbla du kan kryssa bort.',
      },
    ],
  },
  {
    version: '1.0.8',
    datum: '2026-11-16',
    punkter: [
      {
        rubrik: 'Kortare stickväntan',
        text: 'Sticket ligger kvar kortare tid innan nästa spelas ut.',
      },
    ],
  },
  {
    version: '1.0.7',
    datum: '2026-11-16',
    punkter: [
      {
        rubrik: 'Jämnare tempo',
        text: 'Bottarna spelar ut direkt efter stickväntan och lägger tvingade kort snabbare.',
      },
    ],
  },
  {
    version: '1.0.6',
    datum: '2026-11-16',
    punkter: [
      {
        rubrik: 'Snabbare bottar',
        text: 'Bottarna lägger sina kort direkt – ingen lång betänketid mitt i given.',
      },
    ],
  },
  {
    version: '1.0.5',
    datum: '2026-11-15',
    punkter: [
      {
        rubrik: 'Mer känsla vid bordet',
        text: 'Korten landar mjukt och sticket dras hem till vinnaren.',
      },
      {
        rubrik: 'Nya ljud',
        text: 'Diskreta toner för din tur, sticket och resultatet.',
      },
      {
        rubrik: 'Tydligt avslut',
        text: 'Hemgång eller bet visas på bordet innan resultatet.',
      },
    ],
  },
  {
    version: '1.0.4',
    datum: '2026-11-15',
    punkter: [
      {
        rubrik: 'Stadigare bord',
        text: 'Bordet står still när du väljer färg. Tryck på duken för att ångra.',
      },
      {
        rubrik: 'Tydligare val',
        text: 'Kortet du tryckt på får guldkant. Nästa tryck spelar det.',
      },
    ],
  },
  {
    version: '1.0.3',
    datum: '2026-11-15',
    punkter: [
      {
        rubrik: 'Kortet stannar kvar',
        text: 'Vald färg fälls ut runt kortet du trycker på.',
      },
    ],
  },
  {
    version: '1.0.2',
    datum: '2026-11-13',
    punkter: [
      {
        rubrik: 'Lättare öppningar',
        text: 'Elva poäng med femkorts högfärg öppnar nu alltid.',
      },
      {
        rubrik: 'Vassare motspel',
        text: 'Bottarna ger inte längre stöld och sak i samma stick.',
      },
      {
        rubrik: 'Dina felrapporter',
        text: 'Sju rapporterade bud- och spelfel är lagade. Tack!',
      },
    ],
  },
  {
    version: '1.0.1',
    datum: '2026-11-12',
    punkter: [
      {
        rubrik: 'Veckans stjärntävling',
        text: 'Tolv utvalda, svåra givar. Öppen hela veckan — och utan budhjälp.',
      },
      {
        rubrik: 'Ny budträning',
        text: 'Välj ett tema, så delar datorn givarna. Du bjuder i den riktiga budlådan.',
      },
      {
        rubrik: 'Tyck till',
        text: 'Säg vad du saknar eller rapportera ett fel med två tryck. Inget konto behövs.',
      },
      {
        rubrik: 'Uppdateras av sig själv',
        text: 'Appen hämtar nya versioner själv när du är på startsidan.',
      },
    ],
  },
]

function delar(version: string): number[] | null {
  if (!/^\d+\.\d+\.\d+$/.test(version)) return null
  return version.split('.').map(Number)
}

/** Är version `a` nyare än `b`? Siffra för siffra (1.0.10 > 1.0.9). */
export function nyareAn(a: string, b: string): boolean {
  const x = delar(a)
  const y = delar(b)
  if (!x || !y) return false
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return x[i] > y[i]
  }
  return false
}

/** Nyheten användaren inte sett än, eller null.
 *  `seddVersion` = senaste version vars nyhet användaren stängt (råvärde ur
 *  lagringen). `befintligAnvandare` = har använt appen förut: en helt ny
 *  besökare får ingen "nyhets"-ruta, för dem är allt nytt. */
export function olastNyhet(seddVersion: unknown, befintligAnvandare: boolean): Nyhet | null {
  const senaste = NYHETER[0]
  if (!senaste) return null
  if (typeof seddVersion === 'string' && delar(seddVersion)) {
    return nyareAn(senaste.version, seddVersion) ? senaste : null
  }
  return befintligAnvandare ? senaste : null
}
