// Regelnamnen ur double-continuations.ts (upplysningsdubblingen på vår sida:
// advancerns svar, dubblarens fortsättningar, cuet efter dubblingen) →
// engelsk rubrik. Delade namn ('pass', 'utgång'-familjen …) har samma rubrik
// som i de andra familjerna (vakten i engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (dubblingsfamiljens fortsättningar). */
export const doubleContinuationsRegler: Record<string, string> = {
  'pass': 'pass',
  'svar på dubblarens cue': "answer to the doubler's cuebid",
  'dubblaren placerar utgång': 'doubler places game',
  'dubblaren nöjer sig': 'doubler settles',
  'dubblaren accepterar inbjudan': 'doubler accepts invitation',
  'dubblaren bjuder utgång': 'doubler bids game',
  'dubblaren höjer (inbjudan)': 'doubler raises (invitational)',
  'dubblaren höjer till 3NT': 'doubler raises to 3NT',
  'starkt återbud': 'strong rebid',
  'stöd-cue (slamintresse)': 'support cuebid (slam interest)',
  // `stödhöjning – ${label}` (label: utgång / hopphöjning (inbjudan) / enkel höjning (minimum))
  'stödhöjning – utgång': 'support raise – game',
  'stödhöjning – hopphöjning (inbjudan)': 'support raise – jump raise (invitational)',
  'stödhöjning – enkel höjning (minimum)': 'support raise – simple raise (minimum)',
  'tvångssvar (utan stöd)': 'forced response (no support)',
  'tvångssvar (preferens)': 'forced response (preference)',
  'accepterar (minimum)': 'accepts (minimum)',
  'accepterar utgång': 'accepts game',
  'starkt återbud (utgångskrav)': 'strong rebid (game forcing)',
  'starkt återbud (lägsta)': 'strong rebid (lowest)',
  'starkt återbud (hopp)': 'strong rebid (jump)',
  'utgång (1–2 korts stöd)': 'game (1–2-card support)',
  'nekar stöd (3NT)': 'denies support (3NT)',
  'cue-advancerns dom (utgång)': "cuebidding advancer's verdict (game)",
  'cue-advancerns dom (3NT)': "cuebidding advancer's verdict (3NT)",
  'enkelt inkliv': 'simple overcall',
  'upplysningsdubbling': 'takeout double',
  'responsiv-dubblaren bjuder utgång': 'responsive doubler bids game',
  'responsiv-dubblaren höjer (inbjudan)': 'responsive doubler raises (invitational)',
  'responsiv-dubblaren nöjer sig': 'responsive doubler settles',
  'stark dubblare: fortsätter': 'strong doubler: continues',
  'upprepad upplysningsdubbling': 'repeated takeout double',
  'svar på upprepad dubbling': 'answer to repeated double',
}
