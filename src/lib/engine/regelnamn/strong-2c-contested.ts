// Regelnamnen ur strong-2c-contested.ts (störd stark 2♣, §7.9) → engelsk
// rubrik. Delade namn ('pass', 'rebid: krav-färg', 'rebid: stöd (GF)',
// 'slamavslut') har samma rubrik som i de andra familjerna (vakten i
// engelska-svep.test.ts).

/** Svenska regelnamnet → engelsk rubrik (störd stark 2♣). */
export const strong2cContestedRegler: Record<string, string> = {
  'rebid: krav-färg': 'rebid: forcing suit',
  'stört 2♣: egen färg': 'contested 2♣: own suit',
  'stört 2♣: sang': 'contested 2♣: notrump',
  'stört 2♣: dubbling': 'contested 2♣: double',
  'svar på 2♣-öppnarens dubbling': "answer to the 2♣ opener's double",
  // Öppnarens höjning efter 2♣ – positivt svar – (inkliv): regeln ur responses-2c.ts.
  'rebid: stöd (GF)': 'rebid: support (GF)',
  'slamavslut': 'slam sign-off',
  'pass': 'pass',
}
