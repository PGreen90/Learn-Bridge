// Serverns felkoder (språkplanen §3.3, etapp 3). Servern (api-src/) skickar en
// KOD; klienten visar texten på användarens språk. Den svenska tabellen är
// källan och används också av servern för det gamla textfältet `fel`, så
// äldre klienter fortsätter att fungera under övergången.
//
// Filen importerar INGENTING: serverfunktionerna buntar in den (via
// api-src/_lib/fel-svar.ts) utan att dra med sig React eller resten av katalogen.
//
// Nycklarna ÄR koderna (kebab-case, ASCII). Några få koder skapas bara av
// klienten själv (nätfel, "Servern svarade 500.") — de bor här för att all
// felvisning ska gå samma väg. Dynamiska fel är funktioner; servern skickar då
// parametrarna i fältet `param` bredvid koden.

export const serverErrorsSv = {
  // --- Inloggning och anropstakt (alla endpoints) ---------------------------
  'ej-inloggad': 'Inte inloggad',
  'ogiltig-session': 'Ogiltig session',
  'for-manga-anrop': 'För många anrop — vänta en liten stund',

  // --- Borden: skapa och gå med ----------------------------------------------
  'ogiltig-spelform': 'Ogiltig spelform',
  'ogiltigt-antal-givar': 'Antal givar måste vara 1–24',
  'ogiltigt-tempo': 'Ogiltigt tempo',
  'redan-vid-bord': 'Du sitter redan vid ett bord — lämna det först',
  fullt: (p: { max: number }) => `Fullt just nu — max ${p.max} bord samtidigt. Prova igen om en stund.`,
  'redan-aktivt-bord': 'Du har redan ett aktivt bord',
  'kunde-inte-skapa-bord': 'Kunde inte skapa bordet — försök igen',
  'ogiltig-bordskod': 'Ogiltig bordskod',
  'bord-hittades-inte': 'Hittade inget bord med den koden',
  'bordet-fullt': 'Bordet är fullt',
  'bordet-finns-inte': 'Bordet finns inte längre',
  'inte-vid-bordet': 'Du sitter inte vid det här bordet',

  // --- Borden: stolarna och närvaron ------------------------------------------
  'stol-upptagen': 'Stolen är upptagen — välj en annan',
  'stol-togs-precis': 'Stolen togs precis — prova en annan',
  'ogiltig-stol': 'Ogiltig stol',
  'stol-inte-ledig': 'Stolen är inte ledig',
  'stol-reserverad-bot': 'Stolen är reserverad för en bot',
  'bara-agare-reservera': 'Bara bordets ägare kan reservera stolar',
  'reservera-fore-start': 'Stolar reserveras före start',
  'stolbyte-fore-start': 'Stolbyte går bara före start',
  'redan-paus': 'Du har redan paus',
  'bara-agare-begaran': 'Bara bordets ägare svarar på begäranden',
  'ingen-begaran': 'Ingen väntande begäran för stolen',
  'bara-agare-avsluta': 'Bara bordets ägare kan avsluta det',

  // --- Borden: spelet ---------------------------------------------------------
  'bara-agare-starta': 'Bara bordets ägare kan starta spelet',
  'redan-startat': 'Bordet är redan startat',
  'bordet-spelar-inte': 'Bordet spelar inte',
  'boten-spelar-din-stol': 'Boten spelar din stol — ta tillbaka den först',
  'laget-andrat': 'Läget har ändrats',
  'giv-ej-klar': 'Given är inte färdigspelad',
  'bara-agare-nasta-giv': 'Bara bordets ägare startar nästa giv',
  'bara-budgivning': 'Bordet spelar bara budgivningen',
  'ingen-claim': 'Ingen claim väntar på svar',
  'claim-ej-din': 'Du behöver inte svara på claimen',
  'claim-redan-svarat': 'Du har redan svarat',
  'ogiltigt-drag': 'Ogiltigt drag',
  'budgivning-avslutad': 'Budgivningen är avslutad',
  'inte-din-tur-bud': 'Inte din tur att bjuda',
  'ogiltigt-bud': 'Ogiltigt bud',
  'kortspel-pagar-inte': 'Kortspelet pågår inte',
  'claim-vantar': 'Claimen väntar på svar',
  'claim-bara-spelforaren': 'Bara spelföraren kan claima',
  'claim-inte-din-tur': 'Du kan claima när det är din tur',
  'claim-ogiltigt-antal': 'Ogiltigt antal stick',
  'claim-sista-sticket': 'Bara ett stick kvar — spela det',
  'claim-nasta-stick': 'Vänta till nästa stick med en ny claim',
  'claim-ej-mojlig': 'Claim går inte just nu — spela vidare',
  'inte-din-tur-kort': 'Inte din tur att spela',
  'ogiltigt-kort': 'Ogiltigt kort',

  // --- Tävlingarna -------------------------------------------------------------
  'ogiltig-dag': 'Ogiltig dag',
  'ogiltig-tavlingsform': 'Ogiltig tävlingsform',
  'ogiltig-bricka': 'Ogiltig bricka',
  'ogiltigt-inskick': 'Ogiltigt inskick',
  'redan-inskickad': 'Redan inskickad',
  'giv-ej-spelad': 'Du har inte spelat den här given än',
  'ingen-tavling-idag': 'Ingen tävling idag',
  'ingen-tavling-den-dagen': 'Ingen tävling den dagen',
  'ingen-imp-idag': 'Ingen IMP-tävling idag',
  'ingen-imp-den-dagen': 'Ingen IMP-tävling den dagen',
  'tavling-ej-genererad': 'Ingen tävling genererad för idag än',
  'imp-ej-genererad': 'Ingen IMP-tävling genererad för idag än',
  'ingen-stjarna-veckan': 'Ingen stjärntävling den här veckan',
  'ingen-stjarna-den-veckan': 'Ingen stjärntävling den veckan',
  'stjarna-ej-upplagd': 'Veckans stjärntävling är inte upplagd än',

  // --- Rapportlådan (felrapport, förslag, Tyck till) ---------------------------
  'rapport-avstangd': 'Rapporteringen är inte påslagen ännu',
  'ogiltig-rapport': 'Ogiltig rapport',
  'okand-rapporttyp': 'Okänd rapporttyp',
  'rapport-for-lang': 'Rapporten är för lång',
  'ogiltig-rubrik': 'Ogiltig rubrik',
  'rapport-tom': 'Rapporten är tom',
  'for-manga-rapporter': 'För många rapporter på kort tid — vänta några minuter',
  'rapportladan-full': 'Rapportlådan är full för i dag — försök igen i morgon',
  'rapport-ej-sparad': 'Rapporten kunde inte sparas just nu',
  serverfel: 'Något gick fel på servern',

  // --- Klientens egna (skickas aldrig av servern) -------------------------------
  natverk: 'Kunde inte nå servern. Kontrollera nätet och försök igen.',
  'natverk-kort': 'Kunde inte nå servern.',
  'ej-inloggad-punkt': 'Inte inloggad.',
  'server-svarade': (p: { status: number }) => `Servern svarade ${p.status}.`,
  'giv-ej-registrerad':
    'Given är inte registrerad på servern än. Gå tillbaka till översikten och tryck på uppdatera-knappen, så skickas den in igen.',
}

export const serverErrorsEn: typeof serverErrorsSv = {
  'ej-inloggad': 'Not logged in',
  'ogiltig-session': 'Invalid session',
  'for-manga-anrop': 'Too many requests — please wait a moment',

  'ogiltig-spelform': 'Invalid format',
  'ogiltigt-antal-givar': 'The number of deals must be 1–24',
  'ogiltigt-tempo': 'Invalid speed',
  'redan-vid-bord': 'You are already sitting at a table — leave it first',
  fullt: (p) => `Full right now — at most ${p.max} tables at a time. Try again in a while.`,
  'redan-aktivt-bord': 'You already have an active table',
  'kunde-inte-skapa-bord': 'Could not create the table — please try again',
  'ogiltig-bordskod': 'Invalid table code',
  'bord-hittades-inte': 'No table found with that code',
  'bordet-fullt': 'The table is full',
  'bordet-finns-inte': 'The table no longer exists',
  'inte-vid-bordet': 'You are not sitting at this table',

  'stol-upptagen': 'That seat is taken — choose another one',
  'stol-togs-precis': 'That seat was just taken — try another one',
  'ogiltig-stol': 'Invalid seat',
  'stol-inte-ledig': 'That seat is not empty',
  'stol-reserverad-bot': 'That seat is reserved for a bot',
  'bara-agare-reservera': 'Only the table owner can reserve seats',
  'reservera-fore-start': 'Seats are reserved before the start',
  'stolbyte-fore-start': 'You can only change seats before the start',
  'redan-paus': 'You are already on a break',
  'bara-agare-begaran': 'Only the table owner answers requests',
  'ingen-begaran': 'No pending request for that seat',
  'bara-agare-avsluta': 'Only the table owner can close it',

  'bara-agare-starta': 'Only the table owner can start the game',
  'redan-startat': 'The table has already started',
  'bordet-spelar-inte': 'The table is not playing',
  'boten-spelar-din-stol': 'The bot is playing your seat — take it back first',
  'laget-andrat': 'The game has moved on',
  'giv-ej-klar': 'The deal has not been played to the end',
  'bara-agare-nasta-giv': 'Only the table owner starts the next deal',
  'bara-budgivning': 'This table only plays the bidding',
  'ingen-claim': 'No claim is waiting for an answer',
  'claim-ej-din': 'You do not need to answer the claim',
  'claim-redan-svarat': 'You have already answered',
  'ogiltigt-drag': 'Invalid move',
  'budgivning-avslutad': 'The bidding is over',
  'inte-din-tur-bud': 'It is not your turn to bid',
  'ogiltigt-bud': 'Invalid bid',
  'kortspel-pagar-inte': 'The play is not in progress',
  'claim-vantar': 'The claim is waiting for an answer',
  'claim-bara-spelforaren': 'Only declarer can claim',
  'claim-inte-din-tur': 'You can claim when it is your turn',
  'claim-ogiltigt-antal': 'Invalid number of tricks',
  'claim-sista-sticket': 'Only one trick left — play it',
  'claim-nasta-stick': 'Wait until the next trick before claiming again',
  'claim-ej-mojlig': 'Claiming is not possible right now — play on',
  'inte-din-tur-kort': 'It is not your turn to play',
  'ogiltigt-kort': 'Invalid card',

  'ogiltig-dag': 'Invalid day',
  'ogiltig-tavlingsform': 'Invalid tournament type',
  'ogiltig-bricka': 'Invalid board',
  'ogiltigt-inskick': 'Invalid submission',
  'redan-inskickad': 'Already submitted',
  'giv-ej-spelad': 'You have not played this deal yet',
  'ingen-tavling-idag': 'No tournament today',
  'ingen-tavling-den-dagen': 'No tournament that day',
  'ingen-imp-idag': 'No Daily IMPs tournament today',
  'ingen-imp-den-dagen': 'No Daily IMPs tournament that day',
  'tavling-ej-genererad': 'No tournament has been generated for today yet',
  'imp-ej-genererad': 'No Daily IMPs tournament has been generated for today yet',
  'ingen-stjarna-veckan': 'No Star Tournament this week',
  'ingen-stjarna-den-veckan': 'No Star Tournament that week',
  'stjarna-ej-upplagd': "This week's Star Tournament has not been set up yet",

  'rapport-avstangd': 'Reporting is not switched on yet',
  'ogiltig-rapport': 'Invalid report',
  'okand-rapporttyp': 'Unknown report type',
  'rapport-for-lang': 'The report is too long',
  'ogiltig-rubrik': 'Invalid title',
  'rapport-tom': 'The report is empty',
  'for-manga-rapporter': 'Too many reports in a short time — please wait a few minutes',
  'rapportladan-full': 'The report box is full for today — please try again tomorrow',
  'rapport-ej-sparad': 'The report could not be saved right now',
  serverfel: 'Something went wrong on the server',

  natverk: 'Could not reach the server. Check your connection and try again.',
  'natverk-kort': 'Could not reach the server.',
  'ej-inloggad-punkt': 'Not logged in.',
  'server-svarade': (p) => `The server responded ${p.status}.`,
  'giv-ej-registrerad':
    'The deal has not been registered on the server yet. Go back to the overview and press the refresh button, and it will be sent again.',
}

/** En felkod = en nyckel i tabellen. */
export type ServerFelKod = keyof typeof serverErrorsSv

/** Parametrarna till en dynamisk kod (t.ex. `fullt` → `{ max }`), annars undefined. */
export type ServerFelParam<K extends ServerFelKod> = (typeof serverErrorsSv)[K] extends (p: infer P) => string
  ? P
  : undefined

export function arServerFelKod(x: unknown): x is ServerFelKod {
  return typeof x === 'string' && Object.prototype.hasOwnProperty.call(serverErrorsSv, x)
}

/** Texten för en kod ur en tabell (svenska på servern, aktivt språk i klienten). */
export function serverFelTextFor<K extends ServerFelKod>(
  tabell: typeof serverErrorsSv,
  kod: K,
  param?: ServerFelParam<K>,
): string {
  const v = tabell[kod] as string | ((p: unknown) => string)
  return typeof v === 'function' ? v(param ?? {}) : v
}
