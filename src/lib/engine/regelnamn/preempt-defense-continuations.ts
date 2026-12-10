// Regelnamnen ur preempt-defense-continuations.ts (försvar mot svaga tvåor/spärrar,
// störning över vår svaga tvåa, systems on efter vårt 2NT-inkliv) → engelsk rubrik.
// Regler som bara passerar igenom från andra moduler (PUPPET-konstanterna,
// answerPreemptInterference, Ogust-svaren …) står i sina egna familjer.

/** Svenska regelnamnet → engelsk rubrik (fortsättningar i spärrkonkurrensen). */
export const preemptDefenseContinuationsRegler: Record<string, string> = {
  'pass': 'pass',
  'till spel': 'to play',
  'svar på tvåfärgs-cue': 'answer to two-suited cuebid',
  'svar på cue (svag tvåa): utgång': 'answer to cuebid (weak two): game',
  'svar på cue (svag tvåa): 3NT': 'answer to cuebid (weak two): 3NT',
  'svar på cue (svag tvåa): minimum': 'answer to cuebid (weak two): minimum',
  'svar på negativ dubbling': 'answer to negative double',
  'konkurrenshöjning': 'competitive raise',
  'advance 3-lägesinkliv: ny färg': 'advance 3-level overcall: new suit',
  'advance 3-lägesinkliv: svar': 'advance 3-level overcall: answer',
  '2NT-inkliv: transfer': '2NT overcall: transfer',
  '2NT-inkliv: till spel': '2NT overcall: to play',
  '2NT-inkliv: super-accept': '2NT overcall: super-accept',
  '2NT-inkliv: fullföljd transfer': '2NT overcall: transfer completed',
  '2NT-inkliv: utgång': '2NT overcall: game',
  '2NT-inkliv: inbjudan': '2NT overcall: invitation',
  '2NT-inkliv: stannar': '2NT overcall: stops',
}
