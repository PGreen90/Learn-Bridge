// Regelnamnen ur contested-opening.ts (svararen när de stört vår öppning,
// stöddubblingen, den negativa dubblingen, redubblaren, Jordan) → engelsk
// rubrik. Delade namn ('pass', 'konkurrenshöjning', 'redubblaren: …') har samma
// rubrik som i de andra familjerna (vakten i engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (när de stört vår öppning, §7.4/§7.8). */
export const contestedOpeningRegler: Record<string, string> = {
  'pass': 'pass',
  'stöddubblaren höjer den andra färgen': "support doubler raises the second suit",
  'stöddubblarens preferens': "support doubler's preference",
  // Svararen när de stört öppningen
  'straffdubbling': 'penalty double',
  'konkurrenshöjning': 'competitive raise',
  'utgång på självbärande färg': 'game on a self-sufficient suit',
  'höjning till utgång': 'raise to game',
  'fritt bud': 'free bid',
  'cue (limithöjning+)': 'cuebid (limit raise+)',
  'NT med stopp': 'NT with stopper',
  'cue (utgångskrav)': 'cuebid (game forcing)',
  'NT utan stopp': 'NT without stopper',
  'Jordan 2NT': 'Jordan 2NT',
  'redubbling (tre stöd)': 'redouble (three-card support)',
  'ny färg över X': 'new suit over X',
  '1NT över X': '1NT over X',
  'redubbling': 'redouble',
  // Den negativa dubblingen
  'svar på negativ dubbling': 'answer to negative double',
  'öppnarens dubbling (visa din hand)': "opener's double (show your hand)",
  'visar handen efter öppnarens dubbling': "shows the hand after opener's double",
  'öppnaren efter högfärgssvaret': "opener after the major answer",
  '1430 RKC': '1430 RKC',
  '6NT till spel': '6NT to play',
  'höjning efter negativ dubbling (pass)': 'raise after negative double (pass)',
  'negativ-dubblarens cue (utgångskrav)': "negative doubler's cuebid (game forcing)",
  'höjning efter negativ dubbling (utgång)': 'raise after negative double (game)',
  'höjning efter negativ dubbling (inbjudan)': 'raise after negative double (invitational)',
  'höjning efter negativ dubbling (enkel)': 'raise after negative double (simple)',
  'negativ-dubblarens utgång': "negative doubler's game",
  'negativ-dubblarens invit-fortsättning': "negative doubler's invitational continuation",
  'negativ-dubblarens preferens (visar andra högfärgen)': "negative doubler's preference (shows the other major)",
  'negativ-dubblarens preferens': "negative doubler's preference",
  'negativ-dubblaren avböjer inbjudan': 'negative doubler declines the invitation',
  'negativ-dubblaren accepterar inbjudan': 'negative doubler accepts the invitation',
  'svar på cue efter negativ dubbling': 'answer to cuebid after negative double',
  'svar på negativ dubbling (andra högfärgen)': 'answer to negative double (other major)',
  // Redubblaren och öppnaren efter XX
  'redubblaren: utgång': 'redoubler: game',
  'redubblaren: inbjudan': 'redoubler: invitation',
  'redubblaren: straffdubbling': 'redoubler: penalty double',
  'accepterar inbjudan': 'accepts invitation',
}
