// Regelnamnen ur doubles.ts (negativ dubbling, stöddubbling, responsiv
// dubbling, svaren på upplysningsdubblingen, straffdubblingen) → engelsk rubrik.
// Delade namn ('höjning till utgång', '3NT till spel') har samma rubrik som i
// de andra familjerna (vakten i engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (dubblingarna, §7.3). */
export const doublesRegler: Record<string, string> = {
  'negativ dubbling': 'negative double',
  'cue efter negativ dubbling (krav)': 'cuebid after negative double (forcing)',
  'svar på negativ dubbling': 'answer to negative double',
  'responsiv dubbling': 'responsive double',
  'stöddubbling': 'support double',
  'höjning till utgång': 'raise to game',
  'cue (krav)': 'cuebid (forcing)',
  '3NT till spel': '3NT to play',
  'hoppbud (inbjudan)': 'jump bid (invitational)',
  'färgbud': 'suit bid',
  'straffdubbling': 'penalty double',
  'fritt svar på upplysningsdubbling': 'free answer to takeout double',
  'dubblarens svar på cue': "doubler's answer to the cuebid",
  'straffpass på stöddubbling': 'penalty pass of support double',
  'svar på stöddubbling': 'answer to support double',
  'stöddubblarens fortsättning': "support doubler's continuation",
}
