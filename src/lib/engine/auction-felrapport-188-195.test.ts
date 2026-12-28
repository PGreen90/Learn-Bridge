// FACIT FÖRE FIX — felrapport #188 och #195 (två små fel i konkurrensbudgivningen).
//
// #188 (2026-12-22, avsändare Oliver, Dagens MP% nr 143 giv 8, övning). Ordagrant:
// "Motorn föreslår en gång att visa 3 kort stöd och styrka genom att bjuda
// 3kl,sagt och gjort, sedan vill datorn bjuda 5kl för att visa kontroll och
// slamintresse, den straffdubblas, partner passar av den. Kan inte sluta agera
// när jag har bjudit 5 i motståndarens färg."
// Rapporten skickades efter 1♣–X–2♣. Budvägen hittad med sond: 1♣–X–2♣–3♣–
// (P/X)–3♥–4♣ → budhjälpen föreslog stöd-cuen 5♣, FÖRBI utgången 4♥. En cue som
// visar "utgång + slamintresse" ryms bara under utgången; annars bjuds utgången.
//
// #195 (2026-12-23, avsändare ThomasS45, Dagens IMP nr 144 giv 5). Ordagrant:
// "Efter mitt pass på öppn budet kan vi inte ha utgång . Att inte fi dubblar 5
// kl är också fel , men å andra sidan har ju de heller ngn utgång".
// 1♥–P–P–1♠–P–2♠–P–P–X–XX–3♣–3♠ → Nord (bot, 18 hp) cue-bjöd 4♠ = utgångskrav
// mot en partner som passat öppningen. Vakten från #87 (partnerns svar på min
// återöppningsdubbling lovar 0+) såg inte svaret, eftersom deras XX låg emellan.
// Hp räknade med kod (summa 40).

import { describe, expect, it } from 'vitest'
import type { Bid, Deal, Seat } from '../../types/bridge'
import { parseHand, seatAt, type ResolvedCall } from '../bidding'
import { decideCallTraced } from './auction-live'
import { hcp } from './hand'

const ORDER: Seat[] = ['N', 'E', 'S', 'W']
const mk = (dealer: Seat, vul: string, n: string, e: string, s: string, w: string) => ({ id: 'rapport', board: 1, dealer, vulnerability: vul, hands: { N: parseHand(n), E: parseHand(e), S: parseHand(s), W: parseHand(w) } }) as unknown as Deal
const D188 = mk('W', 'none', 'S:K43 H:J976 D:AQJ93 C:4', 'S:872 H:52 D:T5 C:KT9865', 'S:AQT65 H:AT8 D:K76 C:32', 'S:J9 H:KQ43 D:842 C:AQJ7')
const D195 = mk('N', 'ns', 'S:6 H:AKJ42 D:K963 C:AK2', 'S:754 H:QT5 D:AQJT C:QT9', 'S:KT3 H:63 D:8542 C:J763', 'S:AQJ982 H:987 D:7 C:854')
const bud = (d: Deal, s: string, seat: Seat) => decideCallTraced(d, s.split(' ').map((b, i) => ({ seat: seatAt(d.dealer, i), bid: b as Bid }) as ResolvedCall), seat).call.bid
const hpKoll = (d: Deal, vantat: number[]) => {
  const hp = ORDER.map((s) => hcp(d.hands[s]))
  expect(hp).toEqual(vantat)
  expect(hp.reduce((a, b) => a + b, 0)).toBe(40)
  for (const s of ORDER) expect(d.hands[s]).toHaveLength(13)
}

describe('#188 — stöd-cuen går aldrig förbi utgången', () => {
  it('hp med kod', () => hpKoll(D188, [11, 3, 13, 13]))
  it('de höjer till 4♣: Syd bjuder utgången 4♥ — inte cuen 5♣', () => {
    expect(bud(D188, '1C X 2C 3C P 3H 4C', 'S')).toBe('4H')
    expect(bud(D188, '1C X 2C 3C X 3H 4C', 'S')).toBe('4H')
  })
  it('motvikt: ryms cuen under utgången bjuds den som förut', () => {
    expect(bud(D188, '1C X 2C 3C P 3H P', 'S')).toBe('4C')
  })
})

// ÄGARBESLUT 2026-12-26 (#195, vid genomgången av detaljvalen): "3 klöver pass
// för att syd flyr och är tvungen att bjuda. Men då väst tävlar vidare kan 4kl
// vara ok med 18+ poäng som i detta fallet. Men först OM konkurrens sker."
// Alltså: tre kort i partnerns påtvingade färg → pass när svaret står, men
// tävlande höjning med 18+ hp när motståndarna bjuder vidare. Aldrig cue.
// D195B = samma giv med ♣K flyttad till Öst (Nord 15 hp) som motvikt.
//
// ÄGARBESLUT 2026-12-28 (genomgången av detaljvalen): "Jag personligen hade
// bjudit färgen i ozon. Pass i zon" — och på frågan om det gäller alla
// höjningar på tre kort: "A". Alltså: höjningen på tre kort bjuds BARA i ozon,
// då också till högfärgsutgång (4♥/4♠); i zon passar handen. Rapportens giv
// (Nord–Syd i zon) blir därmed pass — beslutet 12-26 ("4kl kan vara ok") gäller
// i ozon. D195O/D195BO = samma händer i ozon. D195H = högfärgsläget: partnerns
// påtvingade färg är hjärter, billigaste höjningen är utgången 4♥.
const HÄNDER_195 = ['S:6 H:AKJ42 D:K963 C:AK2', 'S:754 H:QT5 D:AQJT C:QT9', 'S:KT3 H:63 D:8542 C:J763', 'S:AQJ982 H:987 D:7 C:854'] as const
const HÄNDER_195B = ['S:6 H:AKJ42 D:K963 C:A52', 'S:754 H:QT5 D:AQJT C:KT9', 'S:QT3 H:63 D:8542 C:J763', 'S:AKJ982 H:987 D:7 C:Q84'] as const
const HÄNDER_195H = ['S:6 H:AK4 D:AKJ42 C:K963', 'S:754 H:QT5 D:QT9 C:AQJT', 'S:KT3 H:J7632 D:63 C:854', 'S:AQJ982 H:98 D:875 C:72'] as const
const D195B = mk('N', 'ns', ...HÄNDER_195B)
const D195O = mk('N', 'none', ...HÄNDER_195)
const D195OEW = mk('N', 'ew', ...HÄNDER_195)
const D195ALLA = mk('N', 'all', ...HÄNDER_195)
const D195BO = mk('N', 'none', ...HÄNDER_195B)
const D195HO = mk('N', 'none', ...HÄNDER_195H)
const D195HZ = mk('N', 'ns', ...HÄNDER_195H)

describe('#195 — tre kort i partnerns påtvingade färg: tävla först när de bjuder vidare, och bara i ozon', () => {
  it('hp med kod', () => {
    hpKoll(D195, [18, 11, 4, 7])
    hpKoll(D195B, [15, 12, 3, 10])
    hpKoll(D195O, [18, 11, 4, 7])
    hpKoll(D195HO, [18, 11, 4, 7])
  })
  it('ozon: de bjuder 3♠ över svaret — Nord (18 hp, tre klöver) tävlar 4♣, inte cuen 4♠', () => {
    expect(bud(D195O, '1H P P 1S P 2S P P X XX 3C 3S', 'N')).toBe('4C')
    expect(bud(D195OEW, '1H P P 1S P 2S P P X XX 3C 3S', 'N')).toBe('4C')
  })
  it('ozon: samma utan deras redubbling', () => {
    expect(bud(D195O, '1H P P 1S P 2S P P X P 3C 3S', 'N')).toBe('4C')
  })
  it('zon (rapportens giv): Nord passar — aldrig cuen 4♠, ingen höjning på tre kort', () => {
    expect(bud(D195, '1H P P 1S P 2S P P X XX 3C 3S', 'N')).toBe('P')
    expect(bud(D195, '1H P P 1S P 2S P P X P 3C 3S', 'N')).toBe('P')
    expect(bud(D195ALLA, '1H P P 1S P 2S P P X XX 3C 3S', 'N')).toBe('P')
  })
  it('höjningen är ej krav: Syd (4 hp) passar 4♣', () => {
    expect(bud(D195O, '1H P P 1S P 2S P P X XX 3C 3S 4C P', 'S')).toBe('P')
  })
  it('svaret står (ingen konkurrens): Nord passar med tre klöver, i båda zonlägena', () => {
    expect(bud(D195, '1H P P 1S P 2S P P X P 3C P', 'N')).toBe('P')
    expect(bud(D195, '1H P P 1S P 2S P P X XX 3C P', 'N')).toBe('P')
    expect(bud(D195O, '1H P P 1S P 2S P P X P 3C P', 'N')).toBe('P')
    expect(bud(D195O, '1H P P 1S P 2S P P X XX 3C P', 'N')).toBe('P')
  })
  it('motvikt: under 18 hp passar Nord också när de bjuder vidare — även i ozon', () => {
    expect(bud(D195B, '1H P P 1S P 2S P P X XX 3C 3S', 'N')).toBe('P')
    expect(bud(D195BO, '1H P P 1S P 2S P P X XX 3C 3S', 'N')).toBe('P')
  })
  it('högfärgsläget i ozon: billigaste höjningen är utgången — Nord (18 hp, tre hjärter) bjuder 4♥', () => {
    expect(bud(D195HO, '1D P P 1S P 2S P P X P 3H 3S', 'N')).toBe('4H')
  })
  it('högfärgsläget i zon: Nord passar', () => {
    expect(bud(D195HZ, '1D P P 1S P 2S P P X P 3H 3S', 'N')).toBe('P')
  })
  it('högst en höjning, aldrig till femläget: Nord passar över deras 4♠', () => {
    expect(bud(D195O, '1H P P 1S P 2S P P X XX 3C 3S 4C 4S P P', 'N')).toBe('P')
    expect(bud(D195O, '1H P P 1S P 2S P P X XX 3C 4S', 'N')).toBe('P')
  })
})
