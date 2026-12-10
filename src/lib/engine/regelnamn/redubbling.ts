// Regelnamnen ur redubbling.ts (redubblingen på 1-läget och stödredubblingen)
// → engelsk rubrik. Delade namn ('pass', 'accepterar inbjudan') har samma
// rubrik som i de andra familjerna (vakten i engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (redubblingen). */
export const redubblingRegler: Record<string, string> = {
  'pass': 'pass',
  'accepterar inbjudan': 'accepts invitation',
  // A. 1M–(X)–XX = exakt tre stöd
  'efter XX: utgång': 'after XX: game',
  'efter XX: inbjudan': 'after XX: invitation',
  'efter XX: minimum': 'after XX: minimum',
  'redubblaren: utgång': 'redoubler: game',
  'redubblaren: inbjudan': 'redoubler: invitation',
  'redubblaren: stöd': 'redoubler: support',
  // B. 1m–(X)–XX = 8+ utan fyrkorts högfärg
  'efter XX: egen färg': 'after XX: own suit',
  'efter XX: straffdubbling': 'after XX: penalty double',
  'efter XX: sang': 'after XX: notrump',
  'efter XX: ny färg': 'after XX: new suit',
  'redubblaren: straffdubbling': 'redoubler: penalty double',
  'redubblaren: sang': 'redoubler: notrump',
  'redubblaren: sang (inbjudan)': 'redoubler: notrump (invitational)',
  'redubblaren: egen färg': 'redoubler: own suit',
  // C. Stödredubblingen
  'stödredubbling': 'support redouble',
  'svar på stödredubbling': 'answer to support redouble',
  'svar på stödredubbling (inbjudan)': 'answer to support redouble (invitational)',
  'svar på stödredubbling (minimum)': 'answer to support redouble (minimum)',
  'stödredubblaren: utgång': 'support redoubler: game',
  'stödredubblaren: inbjudan': 'support redoubler: invitation',
}
