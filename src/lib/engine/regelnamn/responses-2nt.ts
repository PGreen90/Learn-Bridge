// Regelnamnen ur responses-2nt.ts (svaret på 2NT-öppningen, Puppet Stayman) → engelsk rubrik.

/** Svenska regelnamnet → engelsk rubrik (svaret på 2NT). Inkluderar alla värden i PUPPET. */
export const responses2ntRegler: Record<string, string> = {
  // PUPPET-konstanterna (delas med betydelselagret och beslutstabellen)
  'Puppet Stayman': 'Puppet Stayman',
  'Puppet-svar': 'Puppet answer',
  'Puppet-svar: ingen högfärg': 'Puppet answer: no major',
  'Puppet: 4 spader': 'Puppet: 4 spades',
  'Puppet: 4 hjärter': 'Puppet: 4 hearts',
  'Puppet: båda högfärgerna': 'Puppet: both majors',
  'Puppet: båda, slamintresse': 'Puppet: both, slam interest',
  'Puppet: trumf satt, slamintresse': 'Puppet: trumps agreed, slam interest',
  'Texas (2NT)': 'Texas (2NT)',
  'transfer (2NT)': 'transfer (2NT)',
  'väljer utgång efter Puppet': 'chooses game after Puppet',
  'transfer: 4 spader': 'transfer: 4 spades',
  'transfer: 5 hjärter': 'transfer: 5 hearts',
  // Övriga regelnamn i filen
  'minorfråga (2NT)': 'minor ask (2NT)',
  '6NT till spel': '6NT to play',
  '4NT kvantitativ': '4NT quantitative',
  '3NT till spel': '3NT to play',
  'pass': 'pass',
  'fullföljd transfer': 'transfer completed',
  'fullföljd Texas': 'Texas completed',
  'minorsvar': 'minor answer',
  'rebid: pass': 'rebid: pass',
  'accepterar slaminbjudan': 'accepts slam invitation',
}
