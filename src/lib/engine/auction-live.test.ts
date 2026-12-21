import { describe, expect, it } from 'vitest'
import { hcp } from './hand'
import type { Deal, Seat } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { parseHand } from '../bidding'
import { auctionFacts } from './auction-facts'
import { meaningOf } from './auction-meaning'
import { forcedMinimumBid } from './catch-all-continuations'
import { dealRandom } from './deal'
import { dealFromSeed } from './revisor'
import { buildAuction } from './auction'

import {
  auctionComplete,
  contractFromCalls,
  decideCall,
  legalCalls,
  seatToAct,
} from './auction-live'

function call(seat: Seat, bid: string): ResolvedCall {
  return { seat, bid }
}

/** Bygger en giv ur fyra handtexter (zon/bricka spelar ingen roll här). */
function dealOf(dealer: Seat, hands: Record<Seat, string>): Deal {
  return {
    id: 'test',
    dealer,
    vulnerability: 'none',
    board: 1,
    hands: {
      N: parseHand(hands.N),
      E: parseHand(hands.E),
      S: parseHand(hands.S),
      W: parseHand(hands.W),
    },
  }
}

describe('seatToAct – vems tur det är', () => {
  it('går medurs från given', () => {
    expect(seatToAct('N', 0)).toBe('N')
    expect(seatToAct('N', 1)).toBe('E')
    expect(seatToAct('N', 2)).toBe('S')
    expect(seatToAct('N', 3)).toBe('W')
    expect(seatToAct('N', 4)).toBe('N')
    expect(seatToAct('E', 1)).toBe('S')
  })
})

describe('legalCalls – bridge-reglerna för tillåtna bud', () => {
  it('tom budgivning: pass + alla 35 kontraktsbud, inget X/XX', () => {
    const legal = legalCalls([], 'N')
    expect(legal).toContain('P')
    expect(legal).toContain('1C')
    expect(legal).toContain('7NT')
    expect(legal).not.toContain('X')
    expect(legal).not.toContain('XX')
    expect(legal.length).toBe(1 + 35)
  })

  it('bara bud högre än senaste kontraktsbudet är tillåtna', () => {
    const legal = legalCalls([call('N', '1NT')], 'E')
    expect(legal).not.toContain('1C')
    expect(legal).not.toContain('1NT')
    expect(legal).toContain('2C')
    expect(legal).toContain('7NT')
  })

  it('X tillåtet mot motståndarens bud, inte mot partnerns', () => {
    // N öppnar, S (partner) får inte dubbla; Ö (motståndare) får.
    expect(legalCalls([call('N', '1H')], 'S')).not.toContain('X')
    expect(legalCalls([call('N', '1H')], 'E')).toContain('X')
  })

  it('X inte tillåtet om bara pass följt men senaste icke-pass var partnerns bud', () => {
    // N 1H, Ö P → S (Nords partner) får inte dubbla Nords bud.
    expect(legalCalls([call('N', '1H'), call('E', 'P')], 'S')).not.toContain('X')
  })

  it('XX tillåtet efter motståndarens X, X inte längre', () => {
    // N 1H, Ö X → N/S får redubbla, inte dubbla igen.
    const legal = legalCalls([call('N', '1H'), call('E', 'X')], 'S')
    expect(legal).toContain('XX')
    expect(legal).not.toContain('X')
  })

  it('pass-i-mellanrum bryter inte dubbelrätten mot motståndarens bud', () => {
    // Ö 1S, S P, V P → N får fortfarande dubbla Östs 1S.
    const legal = legalCalls([call('E', '1S'), call('S', 'P'), call('W', 'P')], 'N')
    expect(legal).toContain('X')
  })
})

describe('auctionComplete – när budgivningen är slut', () => {
  it('färre än fyra bud → aldrig slut', () => {
    expect(auctionComplete([call('N', 'P'), call('E', 'P'), call('S', 'P')])).toBe(false)
  })

  it('fyra inledande pass → passat ut (slut)', () => {
    expect(
      auctionComplete([call('N', 'P'), call('E', 'P'), call('S', 'P'), call('W', 'P')]),
    ).toBe(true)
  })

  it('bud + tre pass → slut', () => {
    expect(
      auctionComplete([call('N', '1NT'), call('E', 'P'), call('S', 'P'), call('W', 'P')]),
    ).toBe(true)
  })

  it('bud + bara två pass → ännu öppen', () => {
    expect(
      auctionComplete([call('N', '1NT'), call('E', 'P'), call('S', 'P')]),
    ).toBe(false)
  })

  it('tre pass men inte i rad → öppen', () => {
    expect(
      auctionComplete([call('N', '1NT'), call('E', 'P'), call('S', '2C'), call('W', 'P'), call('N', 'P')]),
    ).toBe(false)
  })
})

describe('contractFromCalls – slutkontrakt ur en budföljd', () => {
  it('passat ut → null', () => {
    expect(
      contractFromCalls([call('N', 'P'), call('E', 'P'), call('S', 'P'), call('W', 'P')]),
    ).toBeNull()
  })

  it('1NT passat ut → 1NT av öppnaren', () => {
    const c = contractFromCalls([call('S', '1NT'), call('W', 'P'), call('N', 'P'), call('E', 'P')])
    expect(c).toEqual({ declarer: 'S', strain: 'NT', level: 1 })
  })

  it('spelförare = den som FÖRST nämnde slutfärgen', () => {
    // S 1C – N 1S – S 2S: spader ägs N/S, först nämnd av N.
    const c = contractFromCalls([
      call('S', '1C'), call('W', 'P'), call('N', '1S'), call('E', 'P'),
      call('S', '2S'), call('W', 'P'), call('N', 'P'), call('E', 'P'),
    ])
    expect(c).toEqual({ declarer: 'N', strain: 'spades', level: 2 })
  })

  it('inkliv: motståndaren spelar slutkontraktet', () => {
    const c = contractFromCalls([
      call('S', '1H'), call('W', '2D'), call('N', 'P'), call('E', 'P'), call('S', 'P'),
    ])
    expect(c).toEqual({ declarer: 'W', strain: 'diamonds', level: 2 })
  })

  // X/XX ska följa med in i slutkontraktet (poängräkningen kräver det).
  it('dubblat kontrakt: X följer med', () => {
    const c = contractFromCalls([
      call('S', '4H'), call('W', 'X'), call('N', 'P'), call('E', 'P'), call('S', 'P'),
    ])
    expect(c).toEqual({ declarer: 'S', strain: 'hearts', level: 4, doubled: 'X' })
  })

  it('redubblat kontrakt: XX följer med', () => {
    const c = contractFromCalls([
      call('S', '2S'), call('W', 'X'), call('N', 'XX'), call('E', 'P'), call('S', 'P'), call('W', 'P'),
    ])
    expect(c).toEqual({ declarer: 'S', strain: 'spades', level: 2, doubled: 'XX' })
  })

  it('nytt bud nollställer dubblingen: slutkontraktet är odubblat', () => {
    // 2H dubblas, men Öst flyr till 2S som passas ut → 2S ODUBBLAT.
    const c = contractFromCalls([
      call('N', '2H'), call('E', 'X'), call('S', 'P'), call('W', '2S'),
      call('N', 'P'), call('E', 'P'), call('S', 'P'),
    ])
    expect(c?.doubled).toBeUndefined()
    expect(c).toEqual({ declarer: 'W', strain: 'spades', level: 2 })
  })
})

// Känd gräns: vissa slamlinjer (Jacoby 2NT → cue → 1430 RKC) genererar i
// buildAuction två bud i rad från SAMMA plats (öppnarens cue hoppas över när
// hon saknar kontroll att visa). Det är ingen laglig medurs-auktion, så
// decideCall kan inte spela upp den bud för bud. ~0,25 % av färdiga auktioner.
// Fixas när slamverktygen kopplas in i den levande budlådan (egen punkt).
function isLegalMedurs(turns: { seat: Seat }[]): boolean {
  return turns.every((t, k) => k === 0 || t.seat !== turns[k - 1].seat)
}

// (playOut/divergesOnlyByPreemptWake/KONSISTENS_FRÖN togs bort i motorbytets
// etapp 5 session B, 2026-09-11: konsistenstesterna linje-mot-budlåda är rivna.)

describe('decideCall – bot-hjärnan återskapar motorns systemlinje', () => {
  it('varje bud är lagligt och ligger på rätt plats', () => {
    for (let i = 0; i < 200; i++) {
      const deal = dealRandom()
      const history: ResolvedCall[] = []
      for (let step = 0; step < 40 && !auctionComplete(history); step++) {
        const seat = seatToAct(deal.dealer, history.length)
        const c = decideCall(deal, history, seat)
        expect(c.seat).toBe(seat)
        expect(legalCalls(history, seat)).toContain(c.bid)
        history.push(c)
      }
      expect(auctionComplete(history)).toBe(true)
    }
  })

  // (De två invarianstesterna "kontraktet/budföljden matchar buildAuctions linje"
  // togs bort i motorbytets etapp 5 session B, 2026-09-11: `buildAuction` spelar nu
  // SJÄLV `decideCall` stol för stol, så jämförelsen mot `playOut` är tautologisk.
  // Laglighetstestet ovan står kvar.)

  // Nord öppnar 1♣, Öst upplysningsdubblar. Väst (Östs partner) MÅSTE svara när
  // Syd passar – får inte passa take-out-dubbla bort kontraktet. (Buggen som
  // syntes i budlådan: Väst passade med 5-korts spader.)
  describe('svar på partnerns upplysningsdubbling', () => {
    const deal = dealOf('N', {
      N: 'S:A3 H:K3 D:K32 C:KQT432', // öppnar 1♣ (6-korts klöver, 15 hp)
      E: 'S:KQ32 H:KJ32 D:KJ32 C:3', // upplysningsdubbling av 1♣ (13 hp, kort klöver)
      S: 'S:765 H:Q765 D:Q65 C:765', // svag
      W: 'S:KQT98 H:432 D:432 C:32', // 5-korts spader, svag
    })

    it('Väst tvingas bjuda sin längsta färg när Syd passar', () => {
      const history = [call('N', '1C'), call('E', 'X'), call('S', 'P')]
      const c = decideCall(deal, history, 'W')
      expect(c.seat).toBe('W')
      expect(c.bid).toBe('1S') // längsta objudna färg, billigaste nivå
      expect(legalCalls(history, 'W')).toContain(c.bid)
    })

    it('Väst slipper svara (passar) om Syd själv bjuder över dubblingen', () => {
      const history = [call('N', '1C'), call('E', 'X'), call('S', '2C')]
      expect(decideCall(deal, history, 'W').bid).toBe('P')
    })

    it('en stark advancer (12+) cue-bjuder deras färg i stället', () => {
      const strong = dealOf('N', {
        N: 'S:A3 H:K3 D:K32 C:KQT432',
        E: 'S:KQ32 H:KJ32 D:KJ32 C:3',
        S: 'S:765 H:Q765 D:Q65 C:765',
        W: 'S:AKJ98 H:AK2 D:432 C:32', // 14 hp → cue 2♣ (utgångskrav)
      })
      const history = [call('N', '1C'), call('E', 'X'), call('S', 'P')]
      expect(decideCall(strong, history, 'W').bid).toBe('2C')
    })
  })

  // Pivotens kärna: när Syd bjuder utanför systemlinjen (off-book) ska
  // datorpartnern HÄNGA MED i stället för att passa – stöda partnerns färg vid
  // fit (graderat efter styrka), annars bjuda egen färg/sang. Syd är balanserad
  // 17 hp så motorns linje öppnar 1NT; vi matar in ett annat öppningsbud för Syd
  // för att tvinga fram divergensen.
  // Motorbytet etapp 3 familj 2 (2026-09-04): svaret på Syds egna öppning tas
  // ur BESLUTSTABELLEN med systemets svarsfunktioner (samma som när boten
  // öppnar) — inte längre ur gisslagret `offBookResponse`. Facit-buden nedan
  // är därför systemboken §4: Bergen, Jacoby 2NT, semi-forcing 1NT, inverterade
  // minorhöjningar. (Före bytet: 3♠/4♠/2NT/5♦/3♦ — gisslagrets egna nivåer.)
  describe('datorpartnern svarar med systemet på Syds egna bud (tabellraden svar)', () => {
    const base = {
      S: 'S:KQ4 H:AQ5 D:K843 C:QJ2', // 17 hp, balanserad → linjen säger 1NT
      W: 'S:865 H:J983 D:JT6 C:T54',
      E: 'S:T92 H:T76 D:AQ7 C:AK97',
    }
    const dealWithN = (n: string) => dealOf('S', { ...base, N: n })

    // ---- Steg 1: 3-korts fit för en öppnad högfärg räcker -------------------
    it('Nord höjer Syds off-book 1♠ till 2♠ med 3-korts fit (svag)', () => {
      const deal = dealWithN('S:A73 H:K642 D:952 C:863') // 7 hp, 3-korts spader
      const history = [call('S', '1S'), call('W', 'P')]
      const c = decideCall(deal, history, 'N')
      expect(c.bid).toBe('2S')
      expect(legalCalls(history, 'N')).toContain('2S')
    })

    // ---- Steg 2: styrkan styr höjningens nivå -------------------------------
    it('inbjudande styrka med 4-korts stöd → Bergen 3♦ (limithöjning, §4.1)', () => {
      const deal = dealWithN('S:KQ73 H:K65 D:Q92 C:83') // 10 hp + dubbleton → inbjudan
      const c = decideCall(deal, [call('S', '1S'), call('W', 'P')], 'N')
      expect(c.bid).toBe('3D')
      expect(c.rule).toBe('Bergen limit')
    })

    it('utgångsstyrka med 4-korts stöd → Jacoby 2NT (utgångskrav, §4.1)', () => {
      const deal = dealWithN('S:KQ73 H:AK5 D:K92 C:83') // 15 hp + fit → utgång
      const c = decideCall(deal, [call('S', '1S'), call('W', 'P')], 'N')
      expect(c.bid).toBe('2NT')
      expect(c.rule).toBe('Jacoby 2NT')
    })

    // ---- Steg 3: utan fit – egen färg eller sang ----------------------------
    it('utan fit men egen 4-färg på 1-läget → ny färg (1♥ över Syds 1♣)', () => {
      const deal = dealWithN('S:743 H:KQ65 D:KJ2 C:863') // 9 hp, 4-korts hjärter, 3 klöver
      expect(decideCall(deal, [call('S', '1C'), call('W', 'P')], 'N').bid).toBe('1H')
    })

    it('utan fit, balanserad utan billig färg → 1NT-svar', () => {
      const deal = dealWithN('S:A3 H:K642 D:9532 C:863') // 7 hp, balanserad, 2-korts spader
      expect(decideCall(deal, [call('S', '1S'), call('W', 'P')], 'N').bid).toBe('1NT')
    })

    it('för svag hand (<6 hp) passar fortfarande', () => {
      const deal = dealWithN('S:A3 H:8642 D:9532 C:863') // 4 hp
      expect(decideCall(deal, [call('S', '1S'), call('W', 'P')], 'N').bid).toBe('P')
    })

    // ---- Grenluckor (punkt 10b): lås 2-läges färg, 2NT och minor-utan-blast ----
    it('utan fit, egen färg på 2-läget kräver 12+ (2♣ över Syds 1♠)', () => {
      const deal = dealWithN('S:A2 H:K3 D:832 C:KQJ842') // 13 hp, 6 klöver, 2 spader
      expect(decideCall(deal, [call('S', '1S'), call('W', 'P')], 'N').bid).toBe('2C')
    })

    it('utan fit, balanserad 11 hp → semi-forcing 1NT (6–11, för svag för 2-läges färg)', () => {
      const deal = dealWithN('S:A2 H:KJ32 D:Q432 C:J83') // 11 hp balanserad, 2 spader
      const c = decideCall(deal, [call('S', '1S'), call('W', 'P')], 'N')
      expect(c.bid).toBe('1NT')
      expect(c.rule).toBe('semi-forcing 1NT')
    })

    // Minorfit utan högfärg → inverterad höjning 2♦ (10+, krav, §4.2) — både med
    // utgångsvärden (14 hp) och inbjudande (11 hp); nivån avgörs i fortsättningen,
    // inte genom att hoppa till 5♦/3♦ direkt (gisslagrets gamla facit).
    it('minorfit + utgångsvärden: 14 hp, 5-korts ruter → inverterad 2♦ (krav)', () => {
      const deal = dealWithN('S:A2 H:K3 D:KQ982 C:Q832') // 14 hp, 5-4-2-2
      const c = decideCall(deal, [call('S', '1D'), call('W', 'P')], 'N')
      expect(c.bid).toBe('2D')
      expect(c.rule).toBe('inverterad minor')
    })

    it('minorfit, inbjudande (11 hp) → inverterad 2♦ (10+), inte 3♦', () => {
      const deal = dealWithN('S:A2 H:83 D:KQ982 C:9832') // 11 hp, 5-korts ruterfit
      const c = decideCall(deal, [call('S', '1D'), call('W', 'P')], 'N')
      expect(c.bid).toBe('2D')
      expect(c.rule).toBe('inverterad minor')
    })

    it('motståndaren (Väst) lägger sig still – svarar inte på Syds bud', () => {
      // Väst är Syds motståndare, inte partner → inget svar, bara pass.
      const deal = dealWithN('S:A73 H:K642 D:952 C:863')
      expect(decideCall(deal, [call('S', '1S')], 'W').bid).toBe('P')
    })

    // (Invarianttestet "on-book budgivning är oförändrad" togs bort i motorbytets
    // etapp 5 session B, 2026-09-11: linjen ÄR nu decideCall, så jämförelsen är
    // tautologisk. De beteende-testerna kring off-book-svaret nedan står kvar.)
  })

  // Felrapport #77: Nord 1NT, Öst 2♣ (DONT) — Syd med 10 hp + sex hjärter bjuder
  // Texas 4♦ (ägaren: systems on; hela strukturen i nt-systems-on.test.ts).
  describe('felrapport #77 – 1NT–(2♣ DONT): utgångsvärden + 6 hjärter → Texas 4♦', () => {
    it('Syd bjuder Texas 4♦ och Nord fullföljer 4♥', () => {
      const deal = dealOf('N', {
        N: 'S:K62 H:A6 D:J963 C:AK84',
        E: 'S:AT93 H:- D:AK84 C:76532',
        S: 'S:Q87 H:KQT985 D:Q2 C:JT',
        W: 'S:J54 H:J7432 D:T75 C:Q9',
      })
      expect(decideCall(deal, [call('N', '1NT'), call('E', '2C')], 'S').bid).toBe('4D')
      expect(decideCall(deal, [call('N', '1NT'), call('E', '2C'), call('S', '4D'), call('W', 'P')], 'N').bid).toBe('4H')
    })
  })

  // Felrapport #76 (bricka 12, 2026-09-17): Väst öppnade 1♦ och Nord (♠64
  // ♥T8432 ♦J ♣T9543 = 5-5 hjärter+klöver men BARA 1 HP) bjöd ovanlig 2NT — allt
  // för aggressivt. Ägaren satte golvet 8 HP. Live ska Nord passa här.
  describe('felrapport #76 – ovanlig 2NT kräver värden (golv 8 HP)', () => {
    it('Nord med 5-5 men 1 HP passar över Västs 1♦', () => {
      const deal = dealOf('W', {
        N: 'S:64 H:T8432 D:J C:T9543',
        E: 'S:KJ83 H:KQ6 D:A8 C:K762',
        S: 'S:QT5 H:J D:KT7532 C:AJ8',
        W: 'S:A972 H:A975 D:Q964 C:Q',
      })
      expect(decideCall(deal, [call('W', '1D')], 'N').bid).toBe('P')
    })
  })

  // Straffdubbling (ägarbeslut 2026-07-04, poängarbetet): boten dubblar
  // motståndarnas höga färgkontrakt med trumfstack + styrka — men BARA när
  // X:et inte kan läsas som en konventionell dubbling (vår sida har redan
  // gjort två kontraktsbud) och kontraktet är på 3-läget eller högre.
  describe('straffdubbling i live-flödet', () => {
    // Väst öppnar 1♥, Öst höjer, Syd kliver (off-book) in i spader — och Väst
    // sitter med EK-tredje i spader + 13 hp: kontraktet ska betas → X.
    const base = dealOf('W', {
      W: 'S:AK5 H:KQJ94 D:752 C:83', // 13 hp, EK i deras spader = 2 säkra trumfstick
      N: 'S:432 H:82 D:QJT3 C:J972', // svag
      E: 'S:76 H:A763 D:K64 C:QT65', // hjärterhöjning
      S: 'S:QJT98 H:T5 D:A98 C:AK4', // Syds off-book spaderbud
    })

    it('Väst straffdubblar Syds 3♠ (EK i trumfen + 13 hp, vår sida har bjudit två gånger)', () => {
      const history = [call('W', '1H'), call('N', 'P'), call('E', '2H'), call('S', '3S')]
      const c = decideCall(base, history, 'W')
      expect(c.bid).toBe('X')
      expect(c.rule).toBe('straffdubbling')
    })

    it('utan trumfstick passar samma styrka i stället (ingen X)', () => {
      const noStack = dealOf('W', {
        W: 'S:542 H:KQJ94 D:KQ2 C:83', // 11 hp men NOLL trumfstick i spader
        N: 'S:AK3 H:82 D:JT73 C:J972',
        E: 'S:76 H:A763 D:654 C:QT65',
        S: 'S:QJT98 H:T5 D:A98 C:AK4',
      })
      const history = [call('W', '1H'), call('N', 'P'), call('E', '2H'), call('S', '3S')]
      expect(decideCall(noStack, history, 'W').bid).toBe('P')
    })

    it('låga delkontrakt straffdubblas inte (2♠ → pass)', () => {
      const history = [call('W', '1H'), call('N', 'P'), call('E', '2H'), call('S', '2S')]
      expect(decideCall(base, history, 'W').bid).not.toBe('X')
    })

    it('bara ETT eget kontraktsbud → ingen straffdubbling (X kunde läsas konventionellt)', () => {
      const history = [call('W', '1H'), call('N', 'P'), call('E', 'P'), call('S', '3S')]
      expect(decideCall(base, history, 'W').bid).not.toBe('X')
    })
  })

  // Off-book i KONKURRENS: när motståndarna också bjudit ska boten fortsätta
  // konkurrera i stället för att tystna. Vi matar in en störd budföljd (Syd
  // off-book 1♥, Väst inkliv 1♠) och kontrollerar att både partnern och
  // motståndarens advancer agerar vettigt.
  describe('off-book i konkurrens', () => {
    it('partnern höjer i konkurrens (Nord 2♥ med fit över Västs 1♠-inkliv)', () => {
      const deal = dealOf('S', {
        S: 'S:KQ4 H:AQ5 D:K843 C:QJ2', // 17 hp balanserad → linjen säger 1NT
        W: 'S:AJ984 H:A5 D:KQ5 C:72', // (inklivshand – matas in i historiken)
        N: 'S:A73 H:K642 D:Q52 C:83', // 9 hp, 4-korts hjärterstöd
        E: 'S:Q652 H:JT7 D:J96 C:T54',
      })
      const history = [call('S', '1H'), call('W', '1S')]
      const c = decideCall(deal, history, 'N')
      expect(c.bid).toBe('2H')
      expect(legalCalls(history, 'N')).toContain('2H')
    })

    it('motståndarens advancer konkurrerar (Öst höjer Västs 1♠ till 2♠)', () => {
      const deal = dealOf('S', {
        S: 'S:KQ4 H:AQ5 D:K843 C:QJ2',
        W: 'S:AJ98 H:A5 D:KQ75 C:72', // Väst klev in 1♠ (matas in)
        N: 'S:73 H:KJ6 D:J43 C:98542',
        E: 'S:KQ65 H:732 D:982 C:K63', // 8 hp, 4-korts spaderstöd för Väst
      })
      const history = [call('S', '1H'), call('W', '1S'), call('N', 'P')]
      const c = decideCall(deal, history, 'E')
      expect(c.bid).toBe('2S')
      expect(legalCalls(history, 'E')).toContain('2S')
    })

    it('öppen konkurrensauktion spelas ut lagligt och avslutas', () => {
      // En störd budföljd som linjen bara modellerar en rond av ska ändå nå ett
      // slut – boten ska aldrig fastna eller bjuda olagligt i fortsättningen.
      for (let i = 0; i < 200; i++) {
        const deal = dealRandom()
        const history: ResolvedCall[] = []
        for (let step = 0; step < 40 && !auctionComplete(history); step++) {
          const seat = seatToAct(deal.dealer, history.length)
          const c = decideCall(deal, history, seat)
          expect(legalCalls(history, seat)).toContain(c.bid)
          history.push(c)
        }
        expect(auctionComplete(history)).toBe(true)
      }
    })
  })

  // §7-försvaret in i budlådan: när auktionen gått off-book ska motståndarna
  // kunna KLIVA IN på riktigt (direkt sits) i stället för att tystna. Syd är
  // balanserad 17 hp → linjen öppnar 1NT; vi matar in ett annat öppningsbud för
  // Syd för att tvinga fram off-book, och kollar Västs aktion direkt över det.
  describe('off-book: motståndarna kliver in på riktigt (§7)', () => {
    const base = {
      S: 'S:KQ4 H:AQ5 D:K843 C:QJ2', // 17 hp balanserad → linjen säger 1NT
      N: 'S:T92 H:T76 D:752 C:T954', // svag, irrelevant här
    }
    const dealWithEW = (e: string, w: string) => dealOf('S', { ...base, E: e, W: w })

    it('Väst kliver in 1♠ över Syds off-book 1♥ med bra 5-korts färg', () => {
      const deal = dealWithEW(
        'S:73 H:KJ65 D:Q92 C:8643', // Öst – irrelevant, Väst agerar
        'S:KQJ85 H:43 D:KJ86 C:Q5', // 12 hp, 5-korts spader, kort klöver → inkliv 1♠ (ej X)
      )
      const history = [call('S', '1H')]
      const c = decideCall(deal, history, 'W')
      expect(c.bid).toBe('1S')
      expect(c.rule).toBe('enkelt inkliv')
      expect(legalCalls(history, 'W')).toContain('1S')
    })

    it('Väst upplysningsdubblar Syds off-book 1♥ med kort hjärter + öppningsstyrka', () => {
      const deal = dealWithEW(
        'S:73 H:Q865 D:T92 C:8643',
        'S:KQ54 H:3 D:KJ65 C:AJ72', // 14 hp, singel hjärter, stöd i övriga → X
      )
      const history = [call('S', '1H')]
      const c = decideCall(deal, history, 'W')
      expect(c.bid).toBe('X')
      expect(c.rule).toBe('upplysningsdubbling')
    })

    it('Väst passar med en svag hand (inget lämpligt inkliv)', () => {
      const deal = dealWithEW(
        'S:73 H:KJ65 D:Q92 C:8643',
        'S:865 H:J983 D:JT6 C:T54', // 1 hp → pass
      )
      expect(decideCall(deal, [call('S', '1H')], 'W').bid).toBe('P')
    })

    it('balansering (felrapport #5): i utpassningsläget kliver boten in med inklivshanden', () => {
      // Syd 1♥ (off-book), Väst pass, Nord pass → Öst sitter i balanseringssits
      // och får inte passa ut given med en klar §7-aktion på handen (här: kort
      // hjärter + stöd i övriga färger → upplysningsdubbling).
      const deal = dealWithEW(
        'S:KQJ85 H:43 D:KJ4 C:Q52', // 12 hp, kort i deras hjärter → X i balansering
        'S:73 H:KJ65 D:Q92 C:8643',
      )
      const history = [call('S', '1H'), call('W', 'P'), call('N', 'P')]
      const c = decideCall(deal, history, 'E')
      expect(c.bid).toBe('X')
      expect(c.rule).toBe('upplysningsdubbling')
    })

    it('ingen balansering med svag hand: given får passas ut', () => {
      const deal = dealWithEW(
        'S:86532 H:J98 D:JT6 C:T5', // 2 hp → inget inkliv ens i balansering
        'S:73 H:KJ65 D:Q92 C:8643',
      )
      const history = [call('S', '1H'), call('W', 'P'), call('N', 'P')]
      expect(decideCall(deal, history, 'E').bid).toBe('P')
    })
  })

  it('slam-quirken (två bud i rad, samma plats) är sällsynt – under 2 %', () => {
    let closed = 0
    let quirky = 0
    for (let i = 0; i < 4000; i++) {
      const built = buildAuction(dealRandom())
      if (!built) continue
      closed++
      if (!isLegalMedurs(built.turns)) quirky++
    }
    expect(quirky / closed).toBeLessThan(0.02)
  })
})

// Felrapport #2 (github.com/PGreen90/Learn-Bridge/issues/2): bricka 14,
// 1♣ (Ö) – 2♥ (S, svagt hoppinkliv) – X (V, negativ dubbling) – P – P – P.
// Ägarbeslut 2026-07-02: (1) Öst FÅR INTE passa partnerns negativa dubbling
// (rondkrav, §7.3 "öppnaren svarar som på en upplysningsdubbling") – med 4
// spader (som X:et visar) bjuder Öst 2♠. (2) Nord (inklivarens partner) höjer
// spärren till 3♥ med 3-korts stöd – partnerns hoppinkliv lovar 6+ kort.
describe('felrapport #2 – negativ dubbling måste besvaras + höj partnerns spärr', () => {
  const deal = dealOf('E', {
    N: 'S:K2 H:A62 D:KQ76 C:Q763',
    E: 'S:JT97 H:KJ D:53 C:AK852',
    S: 'S:A43 H:QT9875 D:T984 C:-',
    W: 'S:Q865 H:43 D:AJ2 C:JT94',
  })

  it('Öst svarar 2♠ på Västs negativa dubbling (rondkrav – pass förbjudet)', () => {
    const history = [call('E', '1C'), call('S', '2H'), call('W', 'X'), call('N', 'P')]
    const c = decideCall(deal, history, 'E')
    expect(c.bid).toBe('2S')
  })

  it('Nord höjer Syds svaga hoppinkliv till 3♥ med 3-korts stöd (spärrhöjning)', () => {
    const history = [call('E', '1C'), call('S', '2H'), call('W', 'X')]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('3H')
  })
})

// Felrapport #3 (github.com/PGreen90/Learn-Bridge/issues/3): bricka 1,
// 1♣ (N) – 1♥ (S) – 1♠ (N) – 2♦ (S = FJÄRDE FÄRG, utgångskrav §6.6) – och Nord
// PASSADE. Ett kravbud får aldrig passas: Nord svarar enligt §6.6-prioriteten
// (stöd i partnerns hf / extra längd / NT med stopp i fjärde färgen / höjning).
// Nords hand: inget hjärterstöd (singel), ingen 6-4/5-5, men ♦A = stopp → 2NT.
describe('felrapport #3 – fjärde färg är krav, öppnaren får inte passa', () => {
  const deal = dealOf('N', {
    N: 'S:AT95 H:T D:AT4 C:QT764',
    E: 'S:K7 H:J862 D:Q932 C:K92',
    S: 'S:J8 H:AQ954 D:J8 C:AJ85',
    W: 'S:Q6432 H:K73 D:K765 C:3',
  })

  it('1♣–1♥–1♠–2♦ (fjärde färg): Nord bjuder 2NT med ruterstopp', () => {
    const history = [
      call('N', '1C'), call('E', 'P'), call('S', '1H'), call('W', 'P'),
      call('N', '1S'), call('E', 'P'), call('S', '2D'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('2NT')
  })
})

// Felrapport #5 (github.com/PGreen90/Learn-Bridge/issues/5): bricka 8,
// 1♦ (V) – P – P – och motorn ville att SYD (12 hp, ♥KQT952 sexkorts) skulle
// passa ut given: balansering i utpassningsläget fanns inte (linjen fyller
// motståndarsitsarna med pass). Efter Syds 1♥ passade dessutom Nord trots
// 4-korts hjärterstöd. Facit: Syd balanserar 1♥, Nord höjer till 2♥.
// (Nords direkta X över 1♦ med 10 hp platt är standardpass — ägarfråga i issuen.)
describe('felrapport #5 – balansering i utpassningsläget + höjning av inklivet', () => {
  const deal = dealOf('W', {
    N: 'S:A63 H:J643 D:J43 C:A83',
    E: 'S:T7542 H:87 D:A98 C:J52',
    S: 'S:QJ8 H:KQT952 D:Q2 C:QT',
    W: 'S:K9 H:A D:KT765 C:K9764',
  })

  it('1♦–P–P: Syd balanserar 1♥ (given får inte passas ut med ett klart inkliv)', () => {
    const history = [call('W', '1D'), call('N', 'P'), call('E', 'P')]
    const c = decideCall(deal, history, 'S')
    expect(c.bid).toBe('1H')
  })

  it('efter balanseringen höjer Nord till 2♥ med 4-korts stöd', () => {
    const history = [
      call('W', '1D'), call('N', 'P'), call('E', 'P'),
      call('S', '1H'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('2H')
  })

  it('hela given bjuds av motorn till 2♥ av Syd', () => {
    const history: ResolvedCall[] = []
    for (let step = 0; step < 40 && !auctionComplete(history); step++) {
      const seat = seatToAct(deal.dealer, history.length)
      history.push(decideCall(deal, history, seat))
    }
    expect(history.map((c) => c.bid).join(' ')).toBe('1D P P 1H P 2H P P P')
  })
})

// Felrapport #7 (github.com/PGreen90/Learn-Bridge/issues/7): bricka 6,
// P – 1♣ (S) – 2♣ (V, Michaels = båda högfärgerna) – X (N) – P – P – P:
// auktionen dog och Väst spelade sitt EGET konstgjorda 2♣ dubblat med EN
// klöver på handen (4 bet). Två luckor:
//  (a) advancerns preferenssvar på tvåfärgsinklivet (§7.2, advanceTwoSuiter
//      fanns sedan FAS 10) var aldrig inkopplat i live-flödet — Öst ska ge
//      preferens 2♠ med 3-korts stöd även över dubblingen;
//  (b) tvåfärgshanden får ALDRIG passa ut sitt eget dubblade cue-bud: när
//      partnern inte visat preferens flyr Väst till sin längsta visade färg (2♥).
describe('felrapport #7 – Michaels-cue får aldrig passas ut dubblat', () => {
  const deal = dealOf('E', {
    N: 'S:K874 H:AQ7 D:K853 C:K8',
    E: 'S:Q93 H:84 D:QJ96 C:JT95',
    S: 'S:5 H:T6 D:AT72 C:AQ6432',
    W: 'S:AJT62 H:KJ9532 D:4 C:7',
  })

  it('Öst (advancer) ger preferens 2♠ med 3-korts stöd, även över X', () => {
    const history = [call('E', 'P'), call('S', '1C'), call('W', '2C'), call('N', 'X')]
    const c = decideCall(deal, history, 'E')
    expect(c.bid).toBe('2S')
  })

  it('kommer 2♣X tillbaka opreffat flyr Väst till längsta högfärgen: 2♥', () => {
    const history = [
      call('E', 'P'), call('S', '1C'), call('W', '2C'), call('N', 'X'),
      call('E', 'P'), call('S', 'P'),
    ]
    const c = decideCall(deal, history, 'W')
    expect(c.bid).toBe('2H')
  })
})

// Felrapport #9 (github.com/PGreen90/Learn-Bridge/issues/9): bricka 15,
// 1♦ (S) – 1♠ – X (N, negativ dubbling) – P – 2♥ – P – 4♥ – P – 4NT – och Nord
// PASSADE: 4NT spelades som kontrakt. Ägaren: "4NT skall vara essfråga RKC
// 1430 … odiskutabel essfråga." Hjärtern är överenskommen (båda har bjudit
// den) → 4NT är aldrig naturligt. Nord har 3 nyckelkort (♥E, ♥K, ♦E) → 5♦
// (0 eller 3 i 1430-schemat).
describe('felrapport #9 – 4NT med överenskommen trumf är essfråga (1430 RKC)', () => {
  const deal = dealOf('S', {
    N: 'S:Q9 H:AKJ4 D:AJ9 C:Q943',
    E: 'S:8532 H:T76 D:8 C:T8652',
    S: 'S:A6 H:Q953 D:KQT432 C:J',
    W: 'S:KJT74 H:82 D:765 C:AK7',
  })

  it('Nord svarar 5♦ (3 nyckelkort) på Syds 4NT – passar aldrig essfrågan', () => {
    const history = [
      call('S', '1D'), call('W', '1S'), call('N', 'X'), call('E', 'P'),
      call('S', '2H'), call('W', 'P'), call('N', '4H'), call('E', 'P'),
      call('S', '4NT'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('5D')
  })
})

// Felrapport #11 (github.com/PGreen90/Learn-Bridge/issues/11): bricka 11,
// P (S) – 1♣ (V) – X (N) – 2♣ (Ö) – 3♣ (S) – P – P – P: Syds cue i
// motståndarnas klöver (appen förklarade det som Michaels: båda högfärgerna)
// PASSADES av Nord → 3♣ spelades i motståndarnas färg, 3 bet. Ett cue-bud i
// deras färg är konstgjort och får aldrig passas. Igenkänningen krävde
// (a) cue på exakt 2-läget och (b) bara pass mellan öppningen och cuet —
// här kom cuet på 3-läget (Öst höjde) efter Nords upplysningsdubbling.
// Nord föredrar spader (4 kort mot 3 hjärter) → 3♠.
describe('felrapport #11 – partnerns cue i motståndarnas färg får aldrig passas', () => {
  const deal = dealOf('S', {
    N: 'S:KJ53 H:K64 D:JT94 C:K4',
    E: 'S:- H:T73 D:AQ875 C:T9862',
    S: 'S:98642 H:AQ82 D:K62 C:5',
    W: 'S:AQT7 H:J95 D:3 C:AQJ73',
  })

  it('P–1♣–X–2♣–3♣–P: Nord ger preferens 3♠ (4-korts spader)', () => {
    const history = [
      call('S', 'P'), call('W', '1C'), call('N', 'X'), call('E', '2C'),
      call('S', '3C'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('3S')
  })
})

// Felrapport #13 (github.com/PGreen90/Learn-Bridge/issues/13): bricka 16,
// P – 1NT (N) – P – 2♥ (S, Jacoby-transfer = 5+ spader) – P – 2♠ – P – 3NT
// (S, "välj utgång: pass med 2 spader, 4♠ med 3") – och Nord bjöd 4♥!
// Transferbudet 2♥ är KONSTGJORT (visar spader, säger inget om hjärter) men
// lästes som en naturlig hjärterfärg → Nord "stödde" till 4♥ på en
// 2-kortsfärg (3 bet). Nord har ♠K75 = 3-korts stöd → 4♠.
describe('felrapport #13 – öppnaren väljer utgång efter transfer + 3NT', () => {
  const deal = dealOf('W', {
    N: 'S:K75 H:AKT8 D:J98 C:A82',
    E: 'S:42 H:QJ652 D:K53 C:KT5',
    S: 'S:AQJT3 H:74 D:QT64 C:Q7',
    W: 'S:986 H:93 D:A72 C:J9643',
  })

  it('P–1NT–P–2♥–P–2♠–P–3NT–P: Nord bjuder 4♠ (3-korts stöd), aldrig 4♥', () => {
    const history = [
      call('W', 'P'), call('N', '1NT'), call('E', 'P'), call('S', '2H'),
      call('W', 'P'), call('N', '2S'), call('E', 'P'), call('S', '3NT'),
      call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('4S')
  })
})

// Felrapport #14 (github.com/PGreen90/Learn-Bridge/issues/14): bricka 4,
// V öppnar 1♠, Nord kliver in ovanlig 2NT (båda minorfärgerna), Öst passar och
// Syd – med ♠3 ♥AT6 ♦K86543 ♣QT2 (8 hp, 6-korts ruter) – FÖRESLOGS PASS av
// motorn i stället för att ge preferens. Roten: buildAuction stängde linjen
// 1♠–2NT–P (built.open=false) med advancern passande, så decideCall följde
// linjen och nådde ALDRIG advanceTwoSuiter (den låg bakom offBook/-open-grinden).
// Preferenssvaret är en TVINGAD konventionell fråga (som upplysnings-/negativ
// dubbling och fjärde färg) och får aldrig passas – flyttat till den ogrindade
// must-answer-sektionen. Syd ger preferens till sin längsta visade färg: 3♦.
describe('felrapport #14 – ovanlig 2NT måste besvaras även när linjen stängts', () => {
  const deal = dealOf('W', {
    N: 'S:65 H:3 D:QJT97 C:A8643',
    E: 'S:AJT2 H:KJ872 D:A2 C:J9',
    S: 'S:3 H:AT6 D:K86543 C:QT2',
    W: 'S:KQ9874 H:Q954 D:- C:K75',
  })

  it('1♠–2NT–P: Syd ger preferens 3♦ (6-korts ruter), aldrig pass', () => {
    const history = [call('W', '1S'), call('N', '2NT'), call('E', 'P')]
    const c = decideCall(deal, history, 'S')
    expect(c.bid).toBe('3D')
  })
})

// Felrapport #15 (github.com/PGreen90/Learn-Bridge/issues/15): bricka 12,
// V öppnar 1♥, Nord kliver in 2♣, Öst passar, Syd avancerar med NY färg 2♦
// (6-korts ruter). Nord – ♠T97 ♥96 ♦KQ9 ♣AJ972, 3-korts stöd KQ9 – PASSADE.
// En ny färg från advancern på 2-läget lovar 5+, så 3-korts stöd = 8-korts fit;
// det generella off-book-svaret krävde dock 4-korts stöd för en minor och
// passade därför fiten. Ägarbeslut 2026-07-04: inklivaren gör en ENKEL
// stödhöjning (ej hopp – advancern är begränsad) → Nord bjuder 3♦.
describe('felrapport #15 – inklivaren stöttar advancerns nya färg', () => {
  const deal = dealOf('W', {
    N: 'S:T97 H:96 D:KQ9 C:AJ972',
    E: 'S:J8432 H:K3 D:JT86 C:54',
    S: 'S:Q5 H:QJ42 D:A75432 C:Q',
    W: 'S:AK6 H:AT875 D:- C:KT863',
  })

  it('1♥–2♣–P–2♦–P: Nord höjer till 3♦ (3-korts stöd), aldrig pass', () => {
    const history = [
      call('W', '1H'), call('N', '2C'), call('E', 'P'), call('S', '2D'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('3D')
  })
})

// Felrapport #16 (github.com/PGreen90/Learn-Bridge/issues/16): bricka 14,
// Öst öppnar 1♦, Syd kliver in 1♠, Väst cue-bjuder 2♠ (= minst limithöjning i
// ruter, krav). Öst – ♠85 ♥AK6 ♦KJT863 ♣Q9, 13 hp – PASSADE cuet. Ett cue-bud i
// motståndarnas färg är konstgjort krav och får aldrig passas (jfr #11). Öst är
// ett minimum (13 hp) → återgår billigast i ruter (3♦); ägarbeslut 2026-07-04
// (accepterar utgång först med 15+ hp).
describe('felrapport #16 – öppnaren måste svara partnerns cue-höjning', () => {
  const deal = dealOf('E', {
    N: 'S:QJ97 H:JT972 D:52 C:J2',
    E: 'S:85 H:AK6 D:KJT863 C:Q9',
    S: 'S:AKT632 H:Q543 D:7 C:64',
    W: 'S:4 H:8 D:AQ94 C:AKT8753',
  })

  it('1♦–1♠–2♠–P: Öst svarar 3♦ (minimum), passar aldrig cuet', () => {
    const history = [call('E', '1D'), call('S', '1S'), call('W', '2S'), call('N', 'P')]
    const c = decideCall(deal, history, 'E')
    expect(c.bid).toBe('3D')
  })
})

// Felrapport #47 (github.com/PGreen90/Learn-Bridge/issues/47): bricka 9, giv N.
// Syd öppnade 1♥, Väst klev in 1♠ (♠AKQ8654 – 7 solida spader), Öst cue-bjöd 2♥
// (= minst limithöjning i spader). Syd konkurrerade 3♥ INNAN Väst hann svara på
// cuet, och Väst PASSADE — sålde given. En cue-höjning i vår färg + egen stark
// lång svit får aldrig säljas ut under fiten; Väst tävlar 4♠ (extra: 7-korts svit).
// answerCueRaise/partnerCueRaiseToAnswer täcker bara ÖPPNAREN i lugnt läge — här
// är budaren ÖVERKLIVAREN och motståndarna har bjudit vidare över cuet.
describe('felrapport #47 – överklivaren tävlar efter cue-höjning + motståndarnas 3♥', () => {
  const deal = dealOf('N', {
    N: 'S:JT3 H:JT64 D:QJ73 C:83',
    E: 'S:972 H:K D:64 C:AJ97654',
    S: 'S:- H:A987532 D:A98 C:KQT',
    W: 'S:AKQ8654 H:Q D:KT52 C:2',
  })

  it('P–P–1♥–1♠–P–2♥–3♥: Väst bjuder 4♠, säljer inte given', () => {
    const history = [
      call('N', 'P'), call('E', 'P'), call('S', '1H'), call('W', '1S'),
      call('N', 'P'), call('E', '2H'), call('S', '3H'),
    ]
    expect(decideCall(deal, history, 'W').bid).toBe('4S')
  })
})

// Felrapport #18 (github.com/PGreen90/Learn-Bridge/issues/18): bricka 15,
// Syd öppnar svag 2♠. Väst (♠T9 ♥AJT64 ♦T ♣J9752, 6 hp) cue-bjöd 3♠ som "stark
// tvåfärg" (5-5) UTAN poänggolv och spelade sedan cuet i deras färg (6 bet).
// Två delar: (1) cue-golv 15 hp (defense-conventional) → Väst passar och Nord
// (Syds partner, 12 hp + fit) får agera (2NT Ogust); (2) när en ÄKTA stark
// tvåfärgs-cue görs måste advancern ge preferens (aldrig passa cuet).
describe('felrapport #18 – tvåfärgs-cue över svag tvåa: golv + advancern svarar', () => {
  const deal = dealOf('S', {
    N: 'S:KQJ3 H:52 D:74 C:AKT86',
    E: 'S:4 H:KQ98 D:AJ9832 C:Q3',
    S: 'S:A87652 H:73 D:KQ65 C:4',
    W: 'S:T9 H:AJT64 D:T C:J9752',
  })

  it('Väst (6 hp) cue-bjuder inte längre – passar över 2♠', () => {
    expect(decideCall(deal, [call('S', '2S')], 'W').bid).toBe('P')
  })

  it('Nord (Syds partner, 12 hp + fit) får då agera: 2NT Ogust, inte pass', () => {
    const c = decideCall(deal, [call('S', '2S'), call('W', 'P')], 'N')
    expect(c.bid).toBe('2NT')
  })

  // Konstruerad giv: Väst har 18 hp 5-5 (hjärter+klöver) → äkta stark cue 3♠.
  // Advancern Öst (♦KJ9765 längst) måste ge preferens, inte passa cuet.
  const strong = dealOf('S', {
    N: 'S:T8 H:T32 D:AQ83 C:JT75',
    E: 'S:A43 H:J96 D:KJ9765 C:4',
    S: 'S:KQJ976 H:84 D:T2 C:863',
    W: 'S:52 H:AKQ75 D:4 C:AKQ92',
  })

  it('Väst cue-bjuder 3♠ med den starka 5-5-handen', () => {
    expect(decideCall(strong, [call('S', '2S')], 'W').bid).toBe('3S')
  })

  it('2♠–3♠–P: advancern Öst ger preferens (4♦), passar aldrig tvåfärgs-cuet', () => {
    const c = decideCall(strong, [call('S', '2S'), call('W', '3S'), call('N', 'P')], 'E')
    expect(c.bid).toBe('4D')
  })
})

// Felrapport #19 (github.com/PGreen90/Learn-Bridge/issues/19): bricka 11,
// 1♥(S) – P – 1♠(N) – 2♣(E) – X(S, stöddubbling = 3 spader) – P – 2♦(N) – P –
// 2♥(S) – P: Nord PASSADE 2♥ med ♠AJ86 ♥KT ♦QJ95 ♣J76 (12 hp). Syd öppnade OCH
// rebjöd hjärter → 6+ kort, så Nords KT-dubbleton är en 8-korts fit. Off-book-
// svaret krävde dock 3-korts stöd för en högfärg och passade fiten. När partnern
// bjudit färgen två gånger (6+) räcker nu 2-korts stöd → Nord höjer till utgång
// 4♥ (ägaren: "4 hjärter utgång solklar").
describe('felrapport #19 – 2-korts stöd räcker mot en rebjuden 6-korts högfärg', () => {
  const deal = dealOf('S', {
    N: 'S:AJ86 H:KT D:QJ95 C:J76',
    E: 'S:3 H:95 D:AKT2 C:AT8543',
    S: 'S:KQ4 H:AQJ643 D:4 C:Q92',
    W: 'S:T9752 H:872 D:8763 C:K',
  })

  it('1♥…2♥ (rebjuden hjärter): Nord höjer KT-dubbletonen till 4♥, aldrig pass', () => {
    const history = [
      call('S', '1H'), call('W', 'P'), call('N', '1S'), call('E', '2C'),
      call('S', 'X'), call('W', 'P'), call('N', '2D'), call('E', 'P'),
      call('S', '2H'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('4H')
  })
})

// Felrapport #10 (github.com/PGreen90/Learn-Bridge/issues/10): bricka 12,
// P (V) – 3♠ (N) – P – 4NT (S) – och Nord PASSADE: 4NT spelades som kontrakt
// (13 stick togs – lillslammen missades). Ägaren: "partner svarar inte på min
// 4NT essfråga, helt oacceptabelt." Här har bara NORD bjudit spader (spärren),
// så #9-vakten (trumf = färg BÅDA bjudit) slog inte till. Standardregeln:
// 4NT är essfråga även UTAN överenskommen trumf när sidans senaste naturliga
// bud var en FÄRG (kvantitativt bara över sang) – trumfen är den färgen.
// Nord har 1 nyckelkort (♠K) → 5♣ (1 eller 4 i 1430-schemat).
describe('felrapport #10 – 4NT på partnerns spärröppning är essfråga (RKC i spärrfärgen)', () => {
  const deal = dealOf('W', {
    N: 'S:KQ98732 H:7 D:- C:QT864',
    E: 'S:J65 H:AJ64 D:T9863 C:2',
    S: 'S:A H:T83 D:AQ4 C:AKJ753',
    W: 'S:T4 H:KQ952 D:KJ752 C:9',
  })

  it('P–3♠–P–4NT–P: Nord svarar 5♣ (1 nyckelkort) – passar aldrig essfrågan', () => {
    const history = [
      call('W', 'P'), call('N', '3S'), call('E', 'P'), call('S', '4NT'),
      call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('5C')
  })

  it('följer Syd upp med 5NT (kungfrågan) svarar Nord 6♠ – ingen sidokung', () => {
    const history = [
      call('W', 'P'), call('N', '3S'), call('E', 'P'), call('S', '4NT'),
      call('W', 'P'), call('N', '5C'), call('E', 'P'), call('S', '5NT'),
      call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('6S')
  })
})

// Felrapport #4 (github.com/PGreen90/Learn-Bridge/issues/4): bricka 6,
// P – 1♠ (S) – P – 2♦ (N, 2-över-1) – P – 3♣ (S) – P – och Nord PASSADE.
// Ägaren: "2 över 1 = game force, partner får inte passa – grundregel i hela
// systemet." Nord (14 hp, ♥QJ72 stoppade, inget spaderstöd, bara 3 klöver)
// fortsätter naturligt mot utgången: 3NT.
describe('felrapport #4 – 2-över-1 är utgångskrav, svararen får inte passa', () => {
  const deal = dealOf('E', {
    N: 'S:3 H:QJ72 D:AKQJ9 C:T76',
    E: 'S:AT84 H:KT3 D:762 C:A93',
    S: 'S:KQJ52 H:84 D:43 C:KQ84',
    W: 'S:976 H:A965 D:T85 C:J52',
  })

  it('P–1♠–P–2♦–P–3♣–P: Nord bjuder 3NT (hjärterstopp, utgångskravet fullföljs)', () => {
    const history = [
      call('E', 'P'), call('S', '1S'), call('W', 'P'), call('N', '2D'),
      call('E', 'P'), call('S', '3C'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('3NT')
  })
})

// R1-fynd #3: off-book-lagret läste ett KONSTGJORT bud (Jacoby-kortfärg 3♣) som
// en naturlig klöverfärg när det letade trumf inför essfrågan. En Jacoby-2NT-fit
// sätter öppnarens HÖGFÄRG som trumf (systembok §6.1) – Nord ska svara RKC för
// hjärter (5♦ = 3 nyckelkort), inte för klöver (5♥ = 2 nyckelkort).
describe('R1-fynd #3 – Jacoby-2NT-fit sätter trumf inför off-book essfråga', () => {
  const deal = dealOf('N', {
    N: 'S:AQ2 H:AKJ43 D:Q432 C:5',   // 1♥, klöversingel → 3♣ (Jacoby-kortfärg)
    S: 'S:K54 H:Q1052 D:AK5 C:K43',  // Jacoby 2NT (4 hjärter, 15 hp)
    E: 'S:876 H:76 D:9876 C:9876',
    W: 'S:JT93 H:98 D:JT C:QJT82',
  })

  it('1♥–2NT–3♣–4NT: Nord svarar 5♦ (RKC hjärter, 3 nyckelkort), EJ 5♥', () => {
    const history = [
      call('N', '1H'), call('E', 'P'), call('S', '2NT'), call('W', 'P'),
      call('N', '3C'), call('E', 'P'), call('S', '4NT'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('5D')
    expect(c.rule).toBe('1430 RKC')
  })
})

// R1-fynd #4 (testfläck): de "färdiga men oanropade" §7-konventionerna hade egna
// enhetstester men NÅDDES aldrig i en levande auktion. Delbit 1 kopplade in DONT
// mot deras 1NT; delbit 2 (nedan) kopplar in takeout/Lebensohl mot deras svaga
// tvåor/spärrar. Detta test låser kvarvarande DONT-golv-gräns (delbit 1).
describe('R1-fynd #4 – §7-golv (DONT delbit 1)', () => {
  it('under DONT-golvet: 6-hp-hand passar mot deras 1NT (sund standard, delbit 1)', () => {
    // Delbit 1 av Fynd #2 kopplade in DONT MEN med ägarens golv 8 hp (direkt).
    // En 6-hp-hand passar därför korrekt – detta låser den gränsen.
    const deal = dealOf('E', {
      E: 'S:A5 H:KQ4 D:Q432 C:KJ32',   // 15 hp balanserad → 1NT
      S: 'S:KQJ982 H:54 D:76 C:432',   // 6-korts spader ~6 hp < golvet
      N: 'S:73 H:9762 D:9854 C:965',
      W: 'S:T64 H:AJT3 D:AJT C:AQ8',
    })
    expect(buildAuction(deal)?.turns[0].call).toBe('1NT')
    expect(decideCall(deal, [call('E', '1NT')], 'S').bid).toBe('P') // under 8-hp-golvet
  })
})

// Fynd #2 delbit 2 – takeout/Lebensohl mot deras SVAGA TVÅOR (2♦/2♥/2♠) och
// SPÄRRAR (3-läget+), systembok §7.6, inkopplad i budlådan (`buildAuction`).
// Ägarbeslut 2026-07-04: upplysningsdubblingens golv = 12 hp ej sårbar / 13 hp
// sårbar i direkt sits, 10 hp i balansering (lättare, jfr DONT 8→6). Verktygen
// (defendWeakTwo/defendPreempt) fanns men nåddes aldrig – nu modelleras inklivet
// och svaret på ett takeout-X (level-medvetet, Fynd #5) bjuds levande.
describe('Fynd #2 delbit 2 – försvar mot deras svaga tvåor/spärrar', () => {
  it('direkt takeout-X mot svag 2♠ (17 hp, kort spader, stöd i övriga)', () => {
    const deal = dealOf('E', {
      E: 'S:KQ9832 H:54 D:K3 C:762',   // 6-korts spader ~8 hp → svag 2♠
      S: 'S:2 H:AKJ3 D:AQ84 C:KJ32',   // kort spader, 17 hp, stöd i övriga = takeout
      N: 'S:AJ765 H:Q62 D:95 C:A85',
      W: 'S:T4 H:T987 D:JT76 C:QT9',
    })
    expect(buildAuction(deal)?.turns[0].call).toBe('2S')
    expect(decideCall(deal, [call('E', '2S')], 'S')).toMatchObject({ bid: 'X', rule: 'upplysningsdubbling' })
  })

  it('direkt takeout-X mot svag 2♥ + advancern svarar på X:et (hela loopen)', () => {
    // Återanvänder Fynd #5-given: E öppnar svag 2♥, S har 19 hp takeout. Nu bjuder
    // boten X själv, och advancern (N) svarar tvunget på 2-läget (level-medvetet).
    const deal = dealOf('E', {
      E: 'S:5 H:KQ9832 D:K3 C:9762',   // svag 2♥
      S: 'S:AQ2 H:5 D:AQ84 C:AKJ3',    // kort hjärter, 19 hp → X (takeout)
      N: 'S:QJ92 H:64 D:8732 C:642',   // ~3 hp, 4 spader → tvingas svara 2♠
      W: 'S:KT8743 H:JT7 D:JT C:QT',
    })
    expect(decideCall(deal, [call('E', '2H')], 'S')).toMatchObject({ bid: 'X', rule: 'upplysningsdubbling' })
    expect(decideCall(deal, [call('E', '2H'), call('S', 'X'), call('W', 'P')], 'N').bid).toBe('2S')
  })

  it('sårbarhets-golvet: 12 hp dubblar ej sårbar men PASSAR sårbar (13 krävs)', () => {
    const hands = {
      E: 'S:KQ8543 H:Q2 D:765 C:43',   // svag 2♠
      S: 'S:76 H:K54 D:KJ83 C:AJ92',   // exakt 12 hp, 2-3-4-4, takeout-form
      N: 'S:AJT H:AJ98 D:QT4 C:K76',
      W: 'S:92 H:T763 D:A92 C:QT85',
    }
    const nonVul = dealOf('E', hands)                         // NS ej sårbar
    expect(buildAuction(nonVul)?.turns[0].call).toBe('2S')
    expect(decideCall(nonVul, [call('E', '2S')], 'S').bid).toBe('X') // 12 ≥ golv 12

    const vul: Deal = { ...dealOf('E', hands), vulnerability: 'ns' } // S sårbar
    expect(decideCall(vul, [call('E', '2S')], 'S').bid).toBe('P')    // 12 < golv 13 → pass
  })

  it('balansering: svag 2♥ passas runt, fjärde hand dubblar på 10 hp', () => {
    const deal = dealOf('E', {
      E: 'S:K5 H:AQ9832 D:764 C:98',   // svag 2♥
      S: 'S:QT9 H:KJ5 D:AJ3 C:KT76',   // 3 hjärter → ingen direkt aktion, passar
      W: 'S:7642 H:T4 D:QT85 C:AJ3',   // 7 hp, 2 hjärter → passar öppningen
      N: 'S:AJ83 H:76 D:K92 C:Q542',   // 10 hp, kort hjärter, stöd → balansering-X
    })
    expect(buildAuction(deal)?.turns[0].call).toBe('2H')
    const bid = decideCall(deal, [call('E', '2H'), call('S', 'P'), call('W', 'P')], 'N')
    expect(bid.bid).toBe('X')
  })

  it('direkt takeout-X mot deras spärr (3♦, 15 hp kort ruter)', () => {
    const deal = dealOf('E', {
      E: 'S:542 H:86 D:KQJ9832 C:7',   // 7-korts ruter ~6 hp → spärr 3♦
      S: 'S:AQ83 H:KJ92 D:5 C:AJ84',   // 15 hp, singel ruter, stöd = takeout
      N: 'S:KJT H:AQ7 D:AT7 C:K965',
      W: 'S:976 H:T543 D:64 C:QT32',
    })
    expect(buildAuction(deal)?.turns[0].call).toBe('3D')
    expect(decideCall(deal, [call('E', '3D')], 'S')).toMatchObject({ bid: 'X', rule: 'upplysningsdubbling' })
  })
})

// Fynd #2 delbit 4 – motståndaren stör VÅR icke-1-färgs-öppning, och svararen
// (öppnarens partner) måste svara i stället för att passa. Ägarbeslut 2026-07-04
// (väg A): appen skapar bara DONT-störning över vårt 1NT och takeout-X/inkliv
// över vår svaga tvåa/spärr – så bara det byggs (naturligt-1NT-inkliv och
// störning av vårt 2♣ modelleras aldrig → skulle bli död kod). Detta är
// integrationsfacit som bevisar att verktygen NÅS i en levande auktion.
describe('Fynd #2 delbit 4 – svar när motståndaren stör vår öppning', () => {
  // Ägarens struktur 2026-09-18: X över deras 2♥ lovar fyrkorts spader. Jämn hand
  // med värden men UTAN stopp (♥Q2) och utan fyrkorts spader passar först — straff-X
  // kommer i andra ronden om budgivningen kommer tillbaka.
  it('vårt 1NT störs av DONT (2♥) → jämn 11 hp utan stopp/fyrkorts spader bjuder 3NT direkt (Lebensohl: förnekar stopp, 2026-12-16)', () => {
    const deal = dealOf('S', {
      S: 'S:A83 H:K84 D:AQ76 C:K92',    // 16 hp, jämn → 1NT
      W: 'S:KJ64 H:AJ973 D:4 C:T65',    // 5-4 hjärter+spader, 9 hp → DONT 2♥
      N: 'S:Q92 H:Q2 D:KJ53 C:QJ84',    // 11 hp, ingen 5-färg, inget hjärterstopp → direkt 3NT
      E: 'S:T75 H:T65 D:T982 C:A73',
    })
    expect(buildAuction(deal)?.turns[0].call).toBe('1NT')
    expect(buildAuction(deal)?.turns[1].call).toBe('2H') // DONT-störningen modelleras
    expect(decideCall(deal, [call('S', '1NT'), call('W', '2H')], 'N')).toMatchObject({ bid: '3NT', rule: 'Lebensohl: 3NT utan stopp' })
    // Syd har stoppet (♥K84) → passar.
    expect(decideCall(deal, [call('S', '1NT'), call('W', '2H'), call('N', '3NT'), call('E', 'P')], 'S').bid).toBe('P')
  })

  it('vår svaga 2♠ störs av takeout-X → svararen redubblar (värden, 10+)', () => {
    const deal = dealOf('S', {
      S: 'S:KJ9863 H:54 D:K72 C:T5',    // 6-korts spader, 7 hp → svag 2♠
      W: 'S:2 H:KJ73 D:AQ85 C:KJ93',    // singel spader, 14 hp, stöd i övriga → takeout-X
      N: 'S:Q5 H:AQ6 D:JT94 C:Q874',    // 11 hp, 2 spader (ingen fit) → XX (värden)
      E: 'S:AT74 H:T982 D:63 C:A62',
    })
    expect(buildAuction(deal)?.turns[0].call).toBe('2S')
    expect(buildAuction(deal)?.turns[1].call).toBe('X') // takeout-störningen modelleras
    expect(decideCall(deal, [call('S', '2S'), call('W', 'X')], 'N'))
      .toMatchObject({ bid: 'XX', rule: 'redubbling (värden)' })
  })
})

// Fynd #2 delbit 5 – FORTSÄTTNING bortom en konkurrensrond (Case A): efter att vi
// öppnat 1NT, motståndaren stört med DONT-X och partnern REDUBBLAT (XX = värden),
// äger vår sida handen (15–17 + 8+ = 23+, majoriteten). Flyr motståndarna undan
// XX:et till en färg ska vår sida STRAFFDUBBLA dem – varje steg – i stället för
// att låta dem smita undubblat. Idag passar öppnaren flykten (auktionen dör efter
// att XX-detektorn svarat en gång). Ägarbeslut 2026-07-04 (Case A).
describe('Fynd #2 delbit 5 – straffdubbla flykten efter vår XX (Case A)', () => {
  // Syd 1NT (16, jämn) · Väst DONT-X (6-korts hjärter enfärg, 9 hp) · Nord XX
  // (9 hp, ingen 5-färg → värden) · Öst flyr (2♣-relä) → Syd ska X (straff).
  const deal = dealOf('S', {
    S: 'S:A83 H:K84 D:AQ76 C:K92',   // 16 hp, jämn → 1NT
    W: 'S:4 H:KQJ962 D:K83 C:975',   // 6-korts hjärter enfärg, 9 hp → DONT X
    N: 'S:Q92 H:52 D:KJ53 C:QJ84',   // 9 hp, ingen 5-färg → XX (värden)
    E: 'S:KJT765 H:73 D:942 C:A6',
  })

  it('förutsättning: XX är reachable (buildAuction modellerar DONT-X, Nord XX:ar)', () => {
    expect(buildAuction(deal)?.turns[0].call).toBe('1NT')
    expect(buildAuction(deal)?.turns[1].call).toBe('X') // DONT-enfärg modelleras
    expect(decideCall(deal, [call('S', '1NT'), call('W', 'X')], 'N'))
      .toMatchObject({ bid: 'XX', rule: 'straff/värden' })
  })

  it('Syd (öppnaren) straffdubblar deras flykt: 1NT–(X)–XX–(2♣) → X', () => {
    const history = [call('S', '1NT'), call('W', 'X'), call('N', 'XX'), call('E', '2C')]
    const c = decideCall(deal, history, 'S')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling (vi äger handen)')
  })

  it('vi jagar dem: rättar de sig (2♥) dubblar Nord vidare', () => {
    const history = [
      call('S', '1NT'), call('W', 'X'), call('N', 'XX'),
      call('E', '2C'), call('S', 'X'), call('W', '2H'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling (vi äger handen)')
  })

  it('säkerhet: utan vår XX fyras inte straffregeln (ingen redubbling = ingen "äger handen")', () => {
    // Vårt 1NT störs av DONT-2♥ (tvåfärg), Nord svarar naturligt/pass (INGEN XX).
    // Flyr de vidare får straff-regeln INTE utlösas – vi har inte visat ägande.
    const history = [call('S', '1NT'), call('W', '2H'), call('N', 'P'), call('E', 'P')]
    const c = decideCall(deal, history, 'S')
    expect(c.rule).not.toBe('straffdubbling (vi äger handen)')
  })
})

// R1-fynd #5: answerTakeoutDouble antog att motståndarnas öppning låg på
// 1-läget. När Syd (människan) upplysningsdubblar en SVAG TVÅA måste Nord svara
// på 2-/3-läget – men motorn räknade fram 1-lägesbud (t.ex. 1♠), som är olagliga
// över 2♥, varpå anroparens laglighetsvakt släppte budet och Nord PASSADE bort
// partnerns rondkrav. Facit: Nord bjuder sin bästa färg på lägsta lagliga nivå.
describe('R1-fynd #5 – svar på takeout-X av en svag tvåa (ej 1-lägesantagande)', () => {
  const deal = dealOf('E', {
    E: 'S:5 H:KQ9832 D:K3 C:9762',   // 6-korts hjärter ~8 hp → svag 2♥
    S: 'S:AQ2 H:5 D:AQ84 C:AKJ3',    // kort hjärter, 19 hp, stöd i övriga → X (takeout)
    N: 'S:QJ92 H:64 D:8732 C:642',   // ~3 hp, 4 spader → tvingas svara 2♠
    W: 'S:KT8743 H:JT7 D:JT C:QT',
  })

  it('E 2♥ – (S X) – (W P) – N 2♠ (tvunget svar, EJ pass)', () => {
    const history = [call('E', '2H'), call('S', 'X'), call('W', 'P')]
    expect(buildAuction(deal)?.turns[0].call).toBe('2H') // förutsättning: svag 2♥
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('2S')
  })
})

// Fynd #2 delbit 1 – DONT mot deras 1NT (systembok §7.5) inkopplad i budlådan.
// Ägarbeslut 2026-07-04: golv 8 hp direkt / 6 hp balansering + rätt form.
describe('Fynd #2 delbit 1 – DONT mot deras 1NT', () => {
  it('direkt tvåfärg: E 1NT – S 2♥ (5-4 hjärter/spader), advancern väljer längsta högfärgen (#142)', () => {
    const deal = dealOf('E', {
      E: 'S:A5 H:KQ4 D:Q432 C:KJ32',   // 15 → 1NT
      S: 'S:KQ1098 H:KJ32 D:5 C:432',  // 5-4 S/H, 11 hp → 2♥ (lägre färgen visar ♥+♠)
      W: 'S:J43 H:9876 D:AJ76 C:AQ',
      N: 'S:762 H:A5 D:KT98 C:T985',
    })
    expect(decideCall(deal, [call('E', '1NT')], 'S')).toMatchObject({ bid: '2H', rule: 'DONT tvåfärg' })
    expect(decideCall(deal, [call('E', '1NT'), call('S', '2H'), call('W', 'P')], 'N').bid).toBe('2S') // 3-2 → 5-3-fiten
  })

  it('direkt enfärg: E 1NT – S X – (P) – N 2♣ (relä) – (P) – S 2♥ (rättelse)', () => {
    // SVAG enfärg (10 hp): under naturgränsen (11–15) → DONT-X-reläet som förut.
    // En STARK enfärg (11–15) klivar numera naturligt i stället (§7.5/§7.6).
    const deal = dealOf('E', {
      E: 'S:A5 H:KQ4 D:Q432 C:KJ32',   // 15 → 1NT
      S: 'S:32 H:AJT987 D:K5 C:Q98',   // 6-korts hjärter, 10 hp → X (enfärg, svag)
      W: 'S:KQ976 H:65 D:J87 C:T54',
      N: 'S:JT84 H:32 D:AT96 C:A76',
    })
    expect(decideCall(deal, [call('E', '1NT')], 'S')).toMatchObject({ bid: 'X', rule: 'DONT X (enfärg)' })
    expect(decideCall(deal, [call('E', '1NT'), call('S', 'X'), call('W', 'P')], 'N').bid).toBe('2C')
    const corr = decideCall(deal, [call('E', '1NT'), call('S', 'X'), call('W', 'P'), call('N', '2C'), call('E', 'P')], 'S')
    expect(corr).toMatchObject({ bid: '2H', rule: 'DONT: rättelse' })
  })

  it('balansering: E 1NT – (P) – (P) – N 2♥ (golv 6 hp)', () => {
    const deal = dealOf('E', {
      E: 'S:A5 H:KQ4 D:Q432 C:KJ32',   // 15 → 1NT
      S: 'S:7432 H:876 D:765 C:765',   // 0 hp → pass
      W: 'S:Q73 H:J8 D:T9842 C:J43',   // 5 hp, ingen 4-hf → pass
      N: 'S:KQ1098 H:KJ32 D:5 C:432',  // 11 hp 5-4 → balansering-DONT 2♥
    })
    const bid = decideCall(deal, [call('E', '1NT'), call('S', 'P'), call('W', 'P')], 'N')
    expect(bid.bid).toBe('2H')
    expect(bid.explanation).toContain('balansering')
  })

  // Felrapport #20 (bricka 12): W 1NT – (P) – (P) – S 2♣ (DONT, klöver+spader).
  // Nord PASSADE 2♣ med singel klöver → misfit. Facit: Nord relä:ar 2♦
  // (pass-eller-rätta) och Syd rättar till 2♠ (sin högre färg = 6-korts spader).
  it('DONT-tvåfärg i balansering: Nord relä:ar 2♦, Syd rättar 2♠ (ej passad misfit)', () => {
    const deal = dealOf('W', {
      N: 'S:JT97 H:J732 D:9862 C:K',      // 5 hp, singel klöver
      E: 'S:2 H:K865 D:Q75 C:Q9762',
      S: 'S:AQ8654 H:AT D:J C:T854',       // 6-4 spader/klöver → DONT 2♣ (visar ♣+♠)
      W: 'S:K3 H:Q94 D:AKT43 C:AJ3',       // 15 → 1NT
    })
    // Syd öppnar DONT-tvåfärg i balanseringssitsen.
    expect(decideCall(deal, [call('W', '1NT'), call('N', 'P'), call('E', 'P')], 'S').bid).toBe('2C')
    // Nord får inte passa singel-klövern – relä:ar 2♦ (pass-eller-rätta).
    const north = decideCall(deal, [call('W', '1NT'), call('N', 'P'), call('E', 'P'), call('S', '2C')], 'N')
    expect(north.bid).toBe('2D')
    // Syd rättar reläet till sin högre visade färg = spader.
    const south = decideCall(
      deal,
      [call('W', '1NT'), call('N', 'P'), call('E', 'P'), call('S', '2C'), call('W', 'P'), call('N', '2D'), call('E', 'P')],
      'S',
    )
    expect(south.bid).toBe('2S')
    expect(south.rule).toBe('DONT: rättelse (tvåfärg)')
  })
})

// Felrapport #23 (bricka 5): Syd (17 hp, 7 solida spader) passade motståndarens
// 1♣ – för stark för ett kapat inkliv, för lite stöd för en formstark X.
// Ägarregel: X (upplysning, 17+ valfri form), sedan "överrösta" partnern genom
// att bjuda egen färg = signalerar den starka enfärgshanden.
describe('Felrapport #23 – 17+ stark enfärgshand: upplysningsdubbling + starkt återbud', () => {
  const deal = dealOf('N', {
    N: 'S:84 H:J973 D:KJ62 C:T94',
    E: 'S:9 H:A5 D:973 C:KQJ8753',      // 10 hp, 7 klöver → öppnar 1♣
    S: 'S:AKQ7653 H:Q4 D:Q54 C:A',      // 17 hp, 7 solida spader → stark hand
    W: 'S:JT2 H:KT862 D:AT8 C:62',
  })

  it('Syd upplysningsdubblar 1♣ i stället för att passa den starka handen', () => {
    const s = decideCall(deal, [call('N', 'P'), call('E', '1C')], 'S')
    expect(s.bid).toBe('X')
    expect(s.rule).toBe('upplysningsdubbling (stark)')
  })

  it('Syd bjuder det starka återbudet 1♠ (billigast, rondkrav) efter partnerns påtvingade svar', () => {
    // N P, E 1C, S X, W P, N 1H (tvunget svar), E P → Syd igen.
    // Ägarbeslut 2026-07-05: hoppa ALDRIG rakt till utgång – partnerns 1♥ var
    // framtvingat (kan vara 0 hp). X + egen färg är redan rondkrav och visar
    // den starka handen; game avgörs på nästa varv. Alltså billigaste egna spader = 1♠.
    const s = decideCall(
      deal,
      [call('N', 'P'), call('E', '1C'), call('S', 'X'), call('W', 'P'), call('N', '1H'), call('E', 'P')],
      'S',
    )
    expect(s.bid).toBe('1S')
    expect(s.rule).toBe('starkt återbud')
  })

  it('Nord passar 1♠ (5 hp utan spaderstöd — ägarbeslut 2026-12-18, felrapport #170)', () => {
    // … 1♠ (starkt återbud) P → Nord igen. Nord: 2 spader (inget stöd) och 5 hp.
    // Dubbling + egen färg är inte krav: under 6 hp utan stöd passar alltid
    // (förr tvångssvar 2♦ i näst längsta objudna).
    expect(hcp(deal.hands.N)).toBe(5)
    const n = decideCall(
      deal,
      [call('N', 'P'), call('E', '1C'), call('S', 'X'), call('W', 'P'), call('N', '1H'), call('E', 'P'), call('S', '1S'), call('W', 'P')],
      'N',
    )
    expect(n.bid).toBe('P')
    expect(n.rule).toBe('pass')
  })

  // Sedan redubblingens struktur (2026-11-16) bjuder Väst (8 hp, fem hjärter)
  // naturligt 1♥ över dubblingen, så hela auktionen ser annorlunda ut: Syd visar
  // fortfarande den starka handen (X + 2♠) men säljer sedan ut 3♣ — den kända
  // luckan "den starka dubblaren säljer given i rond 2" (docs/senare.md).
  it.todo('efter 1♣–X–1♥–P–2♣–2♠–3♣ säljer den starka dubblaren inte ut 3♣ (docs/senare.md)')
  it('hela auktionen: Syd visar den starka handen med X + egen spader (förr 3♠ när Väst passade över X)', () => {
    // Felrapport #84 (2026-09-26): öppnaren Öst rebjuder nu sin 7-korts klöver
    // (2♣) över Nords tvångssvar, så Syds starka återbud blir 2♠, Nords tvångssvar
    // 3♦ och Syds rebud lägst = 3♠ (förr 2♠, när Öst passade utan regel).
    const order: Seat[] = ['N', 'E', 'S', 'W']
    let h: ResolvedCall[] = [call('N', 'P')]
    let idx = order.indexOf('E')
    let passes = 0
    while (passes < 3 && h.length < 20) {
      const seat = order[idx % 4]
      const c = decideCall(deal, h, seat)
      h = [...h, call(seat, c.bid)]
      passes = c.bid === 'P' ? passes + 1 : 0
      idx++
    }
    expect(h.slice(0, 7).map((c) => c.bid)).toEqual(['P', '1C', 'X', '1H', 'P', '2C', '2S'])
    expect(h[6].seat).toBe('S')
  })
})

// Felrapport #40 (bricka 1): Nord öppnade 1♥ och Öst — 20 hp med KQJ964 i
// HJÄRTER, alltså öppnarens egen färg — passade, så 1♥ såldes på fläcken.
// Roten: `overcall` hade inget utlopp för 17+ när långfärgen är deras (regel 3.5
// kräver en EGEN 5+ färg) och handen inte är kort i deras färg (upplysnings-X:et).
// Ägarbeslut (rapportens fritext): "jag ser hellre en dubbling" — 17+ säljer
// aldrig given, precis som §7.6-försvaret mot svaga tvåor/spärrar.
describe('Felrapport #40 – 17+ säljer aldrig given över deras 1-lägesöppning', () => {
  const deal = dealOf('N', {
    N: 'S:KJ87 H:AT852 D:A95 C:8',      // 12 hp, 5 hjärter → öppnar 1♥
    E: 'S:A H:KQJ964 D:Q4 C:AKJ3',      // 20 hp, långfärgen = deras hjärter
    S: 'S:T943 H:73 D:KJ63 C:T96',
    W: 'S:Q652 H:- D:T872 C:Q7542',
  })

  it('Öst dubblar 1♥ i stället för att passa med 20 hp', () => {
    const e = decideCall(deal, [call('N', '1H')], 'E')
    expect(e.bid).toBe('X')
    expect(e.rule).toBe('upplysningsdubbling (stark)')
  })

  it('given passas inte ut i 1♥ — Öst-Väst kommer in i auktionen', () => {
    const order: Seat[] = ['N', 'E', 'S', 'W']
    let h: ResolvedCall[] = [call('N', '1H')]
    let idx = order.indexOf('E')
    let passes = 0
    while (passes < 3 && h.length < 20) {
      const seat = order[idx % 4]
      const c = decideCall(deal, h, seat)
      h = [...h, call(seat, c.bid)]
      passes = c.bid === 'P' ? passes + 1 : 0
      idx++
    }
    expect(h.filter((c) => c.seat === 'E').map((c) => c.bid)).toContain('X')
    const contractBids = h.filter((c) => /^[1-7](C|D|H|S|NT)$/.test(c.bid))
    const last = contractBids[contractBids.length - 1]
    expect(last.bid).not.toBe('1H')
  })
})

// Den starka dubblingens FLERRONDS-fortsättning (ägarbeslut 2026-07-05): den starka
// handen visar färg lågt, partnern tvångssvarar, den starka handen dömer game på TP
// (6+ & 22+ TP = hopp till 3-läget = utgångskrav), partnern svarar 3-hoppet.
describe('Stark upplysningsdubbling – flerronds-fortsättning', () => {
  // Syd: 6 spader, 24 TP (≥22) → ska HOPPA till 3♠ (utgångskrav) på andra återbudet.
  const bigDeal = dealOf('N', {
    N: 'S:84 H:J973 D:Q762 C:T94',    // svag, inget spaderstöd
    E: 'S:9 H:A5 D:K93 C:KQJ875',      // öppnar 1♣
    S: 'S:AKQJ97 H:AK D:KJ32 C:5',     // 21 hp, 6 spader, 24 TP
    W: 'S:T652 H:QT642 D:A4 C:62',
  })

  // Ägarbeslut 2026-12-18 (felrapport #170): återbudet är inte krav, så 20+ hp
  // hoppar en nivå (förr 1♠ med 21 hp).
  it('Syd hoppar till 2♠ med 21 hp (rond 1)', () => {
    const s = decideCall(bigDeal, [call('N', 'P'), call('E', '1C')], 'S')
    expect(s.bid).toBe('X')
    const s2 = decideCall(
      bigDeal,
      [call('N', 'P'), call('E', '1C'), call('S', 'X'), call('W', 'P'), call('N', '1H'), call('E', 'P')],
      'S',
    )
    expect(s2.bid).toBe('2S')
    expect(s2.rule).toBe('starkt återbud (hopp)')
  })

  it('Syd HOPPAR till 3♠ (utgångskrav) med 24 TP efter Nords tvångssvar', () => {
    const s = decideCall(
      bigDeal,
      [
        call('N', 'P'), call('E', '1C'), call('S', 'X'), call('W', 'P'), call('N', '1H'),
        call('E', 'P'), call('S', '1S'), call('W', 'P'), call('N', '2D'), call('E', 'P'),
      ],
      'S',
    )
    expect(s.bid).toBe('3S')
    expect(s.rule).toBe('starkt återbud (utgångskrav)')
  })

  it('Nord svarar 3-hoppet: 4♠ med 1–2 korts stöd', () => {
    const n = decideCall(
      bigDeal,
      [
        call('N', 'P'), call('E', '1C'), call('S', 'X'), call('W', 'P'), call('N', '1H'),
        call('E', 'P'), call('S', '1S'), call('W', 'P'), call('N', '2D'), call('E', 'P'),
        call('S', '3S'), call('W', 'P'),
      ],
      'N',
    )
    expect(n.bid).toBe('4S')
    expect(n.rule).toBe('utgång (1–2 korts stöd)')
  })

  it('Nord nekar helt stöd (0 spader) → 3NT på 3-hoppet', () => {
    // Nord utan en enda spader (rebjuder egen hjärter på återbudet) svarar 3NT när
    // Syd hoppar till 3♠. Starka återbudet på 1-läget (1♠) så 3♠ är ett äkta hopp.
    const noSupport = dealOf('N', {
      N: 'S:- H:J9732 D:Q7654 C:T42',   // 0 spader, 6-korts hjärter
      E: 'S:92 H:A5 D:K93 C:KQJ85',      // öppnar 1♣
      S: 'S:AKQJ97 H:AK D:KJ32 C:5',
      W: 'S:T86543 H:QT64 D:A4 C:6',
    })
    const n = decideCall(
      noSupport,
      [
        call('N', 'P'), call('E', '1C'), call('S', 'X'), call('W', 'P'), call('N', '1H'),
        call('E', 'P'), call('S', '1S'), call('W', 'P'), call('N', '2H'), call('E', 'P'),
        call('S', '3S'), call('W', 'P'),
      ],
      'N',
    )
    expect(n.bid).toBe('3NT')
    expect(n.rule).toBe('nekar stöd (3NT)')
  })

  // Med 3-korts stöd svarar advancern på stödstegen i stället för en egen färg.
  it('advancern höjer på stödstegen: 7–9 hp + 3 stöd → 4♠ (utgång)', () => {
    const fitDeal = dealOf('N', {
      N: 'S:T84 H:KQ5 D:K762 C:942',    // 3 spader, 8 hp (♥KQ + ♦K)
      E: 'S:9 H:A5 D:AKJ93 C:KQ85',      // öppnar 1♦
      S: 'S:AKQJ97 H:Q4 D:5 C:A632',     // 6 spader, upplysningsdubblar 1♦
      W: 'S:652 H:JT862 D:QT4 C:J7',
    })
    const n = decideCall(
      fitDeal,
      [call('N', 'P'), call('E', '1D'), call('S', 'X'), call('W', 'P'), call('N', '1H'), call('E', 'P'), call('S', '1S'), call('W', 'P')],
      'N',
    )
    expect(n.bid).toBe('4S')
    expect(n.rule).toContain('utgång')
  })
})

// Två-färgs upplysningsdubbling (ägarregel 2026-07-05): när motståndarna bjudit
// TVÅ 1-lägesfärger (öppning + svar), t.ex. 1♦–P–1♥, lovar X 4+4+ i de objudna
// färgerna. Advancern får ALDRIG svara i en av deras bjudna färger (buggen förr:
// answerTakeoutDouble uteslöt bara den dubblade → kunde bjuda öppnarens ruter).
describe('Två-färgs upplysningsdubbling – 1♦–P–1♥–X (4-4 i objudna)', () => {
  const deal = dealOf('N', {
    N: 'S:AJ4 H:K87 D:AKQ3 C:T92',   // öppnar 1♦
    E: 'S:T6 H:52 D:KJ984 C:Q76',    // advancer – LÅNG ruter (öppnarens färg)
    S: 'S:972 H:AQT63 D:6 C:AK54',   // svarar 1♥
    W: 'S:KQ85 H:32 D:A76 C:KJ84',   // 13 hp, 4-4 spader/klöver → X
  })

  it('W upplysningsdubblar med 4-4 i de objudna färgerna', () => {
    const w = decideCall(deal, [call('N', '1D'), call('E', 'P'), call('S', '1H')], 'W')
    expect(w.bid).toBe('X')
    expect(w.rule).toBe('upplysningsdubbling')
  })

  it('advancern svarar i objuden färg (2♣), ALDRIG öppnarens ruter', () => {
    const e = decideCall(
      deal,
      [call('N', '1D'), call('E', 'P'), call('S', '1H'), call('W', 'X'), call('N', 'P')],
      'E',
    )
    expect(e.bid).toBe('2C')
    expect(e.bid).not.toBe('2D') // öppnarens färg – aldrig
  })
})

// Felrapport #27 (github.com/PGreen90/Learn-Bridge/issues/27): bricka 3,
// Syd öppnade 1♠, Nord svarade 2♥ (2-över-1 = utgångskrav), Syd höjde 3♥ – och
// Nord PASSADE med 17 hp och 8-korts hjärterfit. Roten: given är off-book (Syd
// öppnade den svagare handen; motorns kanoniska linje hade Nord som öppnare), så
// den on-book 2/1-fortsättningen (responderRebidIn2over1Auction) fyrar aldrig.
// Off-book-lagret saknade begreppet "2/1 = utgångskrav när öppnaren höjer min
// färg" → pass. Facit: Nord sätter utgång 4♥ (pass förbjudet i utgångskravet).
describe('felrapport #27 – 2-över-1 utgångskrav: svararen sätter utgång när öppnaren höjer (off-book)', () => {
  const deal = dealOf('S', {
    N: 'S:A H:KQT94 D:KT7 C:KQ32',
    E: 'S:T6532 H:A D:865 C:AT65',
    S: 'S:QJ874 H:J83 D:AQJ C:74',
    W: 'S:K9 H:7652 D:9432 C:J98',
  })

  it('1♠–P–2♥(2/1)–P–3♥–P: Nord bjuder 4♥ (utgång), aldrig pass', () => {
    const history = [
      call('S', '1S'), call('W', 'P'), call('N', '2H'), call('E', 'P'),
      call('S', '3H'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('4H')
  })
})

// Felrapport #26 (github.com/PGreen90/Learn-Bridge/issues/26): bricka 6,
// Syd öppnade 1♣, Väst klev in 2♥ (svagt hoppinkliv), Nord cue-bjöd 3♥
// (limithöjning+ i klöver, utgångskrav), Syd visade spaderstopp med 3♠ – och
// Nord PASSADE 3♠. Cue-höjningen är krav; öppnarens svar får inte passas.
// answerCueRaise hanterar bara ÖPPNAREN som svarar cuet – det fanns ingen
// hanterare för CUE-BJUDAREN som fullföljer efter öppnarens svar. Facit: Nord
// har hjärterstopp (♥AQ8) → 3NT (utgång), aldrig pass.
describe('felrapport #26 – cue-bjudaren fullföljer utgångskravet efter öppnarens svar', () => {
  const deal = dealOf('E', {
    N: 'S:9 H:AQ8 D:Q952 C:KJ862',
    E: 'S:86542 H:T D:JT C:AQ943',
    S: 'S:AKJ7 H:K42 D:K74 C:T75',
    W: 'S:QT3 H:J97653 D:A863 C:-',
  })

  it('P–1♣–2♥–3♥(cue)–P–3♠–P: Nord bjuder 3NT (hjärterstopp), aldrig pass', () => {
    const history = [
      call('E', 'P'), call('S', '1C'), call('W', '2H'), call('N', '3H'),
      call('E', 'P'), call('S', '3S'), call('W', 'P'),
    ]
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('3NT')
  })
})

// Felrapport #50 (github.com/PGreen90/Learn-Bridge/issues/50): NS försvarar.
// V 1♣ – N P – Ö 1♠ – S X(takeout) – V 2♥ – N P – Ö 2♠ – S P – V 4♠ – N P –
// Ö P – S X(STRAFF av deras utgång) – V P. Nu Nord: motorn läste Syds straff-X
// av 4♠ som en upplysningsdubbling som MÅSTE besvaras och drog till 5♦ på en
// SINGEL ♦Q (rule 'färgbud'). Facit: en dubbling av motståndarnas game-nivå
// (4+ i färg) är STRAFF – Nord passar och försvarar, pullar inte.
describe('felrapport #50 – straffdubbling av deras 4♠ pullas inte till 5♦', () => {
  const deal = dealOf('W', {
    N: 'S:QJ H:K83 D:Q C:9876542',
    E: 'S:KT8732 H:Q6 D:J987 C:T',
    S: 'S:A95 H:J974 D:AT542 C:A',
    W: 'S:64 H:AT52 D:K63 C:KQJ3',
  })
  const history = [
    call('W', '1C'), call('N', 'P'), call('E', '1S'), call('S', 'X'),
    call('W', '2H'), call('N', 'P'), call('E', '2S'), call('S', 'P'),
    call('W', '4S'), call('N', 'P'), call('E', 'P'), call('S', 'X'),
    call('W', 'P'),
  ]

  it('Nord passar Syds straffdubbling av 4♠ (drar inte till 5♦)', () => {
    const c = decideCall(deal, history, 'N')
    expect(c.bid).toBe('P')
    expect(c.bid).not.toBe('5D')
  })
})

// Felrapport #60 (2026-09-04, bricka 9): 1♥–(3♦)–4♦–P–4♥–P–4NT–P–5♣–P–5♥–P–**P**.
// Nord (♠AK ♥AK876 ♦64 ♣A762) svarade 5♣ = "1 eller 4" på Syds essfråga och
// Syd stannade i 5♥. Med FYRA nyckelkort får Nord aldrig passa stoppbudet:
// 5-trumf efter ett tvetydigt svar betyder "pass med det låga antalet, bjud
// vidare med det höga" (boken §6, "rättar partnern med det höga antalet själv
// upp till 6"). Mekaniken fanns bara i den kanoniska linjen (`slam-auction.ts`);
// i budlådan/konkurrens (3♦-inklivet) saknades regeln. Ägaren: "Partner skall
// bjuda 6 hjärter efter essfråga. Han har ju 4 ess."
describe('felrapport #60 – rättelsen över stoppbudet efter 1-eller-4-svaret', () => {
  const deal = dealOf('N', {
    N: 'S:AK H:AK876 D:64 C:A762',
    E: 'S:T652 H:- D:KQJT973 C:J9',
    S: 'S:Q84 H:T95432 D:A2 C:KQ',
    W: 'S:J973 H:QJ D:85 C:T8543',
  })
  const upToSignoff = [
    call('N', '1H'), call('E', '3D'), call('S', '4D'), call('W', 'P'),
    call('N', '4H'), call('E', 'P'), call('S', '4NT'), call('W', 'P'),
    call('N', '5C'), call('E', 'P'), call('S', '5H'), call('W', 'P'),
  ]

  it('Nord svarar 5♣ (4 nyckelkort) på 4NT', () => {
    const c = decideCall(deal, upToSignoff.slice(0, 8), 'N')
    expect(c.bid).toBe('5C')
  })

  it('Nord med 4 nyckelkort lyfter Syds 5♥-stopp till 6♥', () => {
    const c = decideCall(deal, upToSignoff, 'N')
    expect(c.bid).toBe('6H')
    expect(c.rule).toBe('RKC: rättelse')
    expect(c.explanation).toMatch(/1 ELLER 4|1 eller 4/)
  })

  it('… men med bara 1 nyckelkort står stoppet (pass)', () => {
    // Samma auktion, Nord har bara ♥K som nyckelkort (♠/♣-essen flyttade till Väst).
    const weak = dealOf('N', {
      N: 'S:QJ H:KQ876 D:64 C:K762',
      E: 'S:T652 H:- D:KQJT973 C:J9',
      S: 'S:K84 H:T95432 D:A2 C:AQ',
      W: 'S:A973 H:AJ D:85 C:T8543',
    })
    const c = decideCall(weak, upToSignoff, 'N')
    expect(c.bid).toBe('P')
  })

  it('0-eller-3-svaret: 3 nyckelkort lyfter till 6, 0 passar', () => {
    const three = dealOf('N', {
      N: 'S:AK H:A8763 D:64 C:A762',
      E: 'S:T652 H:- D:KQJT973 C:J9',
      S: 'S:Q84 H:KT9542 D:A2 C:KQ',
      W: 'S:J973 H:QJ D:85 C:T8543',
    })
    const hist = [...upToSignoff.slice(0, 8), call('N', '5D'), call('E', 'P'), call('S', '5H'), call('W', 'P')]
    expect(decideCall(three, hist, 'N').bid).toBe('6H')
    const zero = dealOf('N', {
      N: 'S:QJ H:Q8763 D:64 C:KQ62',
      E: 'S:T652 H:- D:KQJT973 C:J9',
      S: 'S:AK4 H:AKT954 D:A2 C:A7',
      W: 'S:9873 H:J2 D:85 C:T98543',
    })
    expect(decideCall(zero, hist, 'N').bid).toBe('P')
  })
})

// Felrapport #81 (bricka 8, 2026-09-24): Nord 1♥, Öst 2♣ — Syd (♠KQ ♥J8 ♦AT42
// ♣KQ975 = 15 hp, dubbelt klöverstopp, ingen 4-korts högfärg, ingen 5-korts
// fri färg) fick rådet PASS. Ägaren: "Motorn vill att jag ska passa på 15 hp?
// Fel." Svararens sang med stopp graderas nu som i boken: över ett 2-läges-
// inkliv 2NT = 10–12, 3NT = 13+; 5-4-2-2 räknas som sangduglig (jämn nog).
describe('felrapport #81 – 1♥–(2♣): 15 hp med dubbelt stopp → 3NT, inte pass', () => {
  const deal = dealOf('W', {
    N: 'S:T93 H:AKQT732 D:Q6 C:2',
    E: 'S:J75 H:64 D:J53 C:AJT64',
    S: 'S:KQ H:J8 D:AT42 C:KQ975',
    W: 'S:A8642 H:95 D:K987 C:83',
  })
  const hist = [call('W', 'P'), call('N', '1H'), call('E', '2C')]
  it('Syd bjuder 3NT (13+ med stopp)', () => {
    const c = decideCall(deal, hist, 'S')
    expect(c.bid).toBe('3NT')
    expect(c.rule).toBe('NT med stopp')
  })
  it('samma sits med 11 hp → 2NT (10–12); med 8 hp → pass (2NT lovar 10+)', () => {
    const elva = { ...deal, hands: { ...deal.hands, S: parseHand('S:J3 H:J8 D:AT42 C:KQ975') } } // 11 hp
    expect(decideCall(elva, hist, 'S').bid).toBe('2NT')
    const atta = { ...deal, hands: { ...deal.hands, S: parseHand('S:J43 H:J8 D:T842 C:KQ97') } } // 8 hp
    expect(decideCall(atta, hist, 'S').bid).toBe('P')
  })
})

// Felrapport #82 (bricka 1, 2026-09-25): Nord 2♦ (svag tvåa), Öst 2♠, Syd 3♠
// (cue = stark höjning, krav) — och Nord PASSADE. Ägaren: "Partner passar min
// starka höjning i ruter, 3 spader-budet. Helt fel." Kravet får aldrig passas:
// öppnaren svarar på cuet (minimum → billigaste bud i egen färg, maximum →
// utgång). Dessutom: svararen med 3+ stöd och 13+ hp CUE:ar själv (förr
// "spärrhöjning" 3♦ på 17 hp).
describe('felrapport #82 – svag tvåa, deras inkliv, partnerns cue: öppnaren passar aldrig', () => {
  const deal = dealOf('N', {
    N: 'S:652 H:K74 D:AT9743 C:J',
    E: 'S:QJT9874 H:J862 D:- C:K8',
    S: 'S:- H:AQ95 D:KQ2 C:AQT743',
    W: 'S:AK3 H:T3 D:J865 C:9652',
  })
  it('Syd (17 hp, 3-korts stöd) cue:ar 3♠ — stark höjning, inte 3♦', () => {
    const c = decideCall(deal, [call('N', '2D'), call('E', '2S')], 'S')
    expect(c.bid).toBe('3S')
    expect(c.rule).toBe('cue (limithöjning+)')
  })
  it('Nord (minimum, 7 hp, inget spaderstopp) svarar 4♦ på cuet — aldrig pass', () => {
    const hist = [call('N', '2D'), call('E', '2S'), call('S', '3S'), call('W', 'P')]
    const c = decideCall(deal, hist, 'N')
    expect(c.bid).toBe('4D')
  })
  it('Nord med maximum (10 hp) och spaderstopp svarar 3NT', () => {
    const max = { ...deal, hands: { ...deal.hands, N: parseHand('S:A52 H:K74 D:QT9743 C:J') } } // 10 hp, ♠A
    const hist = [call('N', '2D'), call('E', '2S'), call('S', '3S'), call('W', 'P')]
    expect(decideCall(max, hist, 'N').bid).toBe('3NT')
  })
  it('Nord med maximum (10 hp) UTAN spaderstopp svarar 4♦ — partnern höjer (ägarbeslut 2026-09-25)', () => {
    const max = { ...deal, hands: { ...deal.hands, N: parseHand('S:652 H:KQ4 D:AT9743 C:J') } } // 10 hp, ♠652
    const hist = [call('N', '2D'), call('E', '2S'), call('S', '3S'), call('W', 'P')]
    expect(decideCall(max, hist, 'N').bid).toBe('4D')
  })
  it('högfärg: 2♥–(2♠)–3♠ → öppnaren bjuder 4♥ (utgång)', () => {
    const hf = dealOf('N', {
      N: 'S:65 H:KQT974 D:743 C:J2',
      E: 'S:QJT984 H:2 D:Q98 C:K85',
      S: 'S:A3 H:AJ5 D:KJ2 C:AQT74',
      W: 'S:K72 H:863 D:AT65 C:963',
    })
    const hist = [call('N', '2H'), call('E', '2S'), call('S', '3S'), call('W', 'P')]
    expect(decideCall(hf, hist, 'N').bid).toBe('4H')
  })
})

// Felrapport #83 (bricka 8, 2026-09-25): Väst 1NT, Nord (bot) 2♥ "DONT", Syd
// 2♠ — Nord hade ♠4 ♥QJ9764 ♦QT82 ♣92, alltså inte hjärter+spader. Tabellen
// passade (6 hp under DONT-golvet) men tänkande lagret bjöd 2♥ som naturlig
// sexkortsfärg. Låst: tabellen passar, systemfiltret stryker 2♥ (resonemang.test),
// och advancern med ♠AKJT9 ♥A3 väljer 2♠ över ett äkta 2♥.
describe('felrapport #83 – DONT 2♥ = hjärter+spader: bjuds inte utan spader; advancern väljer spader', () => {
  const deal = dealOf('W', {
    N: 'S:4 H:QJ9764 D:QT82 C:92',
    E: 'S:875 H:T8 D:J953 C:KQJ5',
    S: 'S:AKJT9 H:A3 D:64 C:T876',
    W: 'S:Q632 H:K52 D:AK7 C:A43',
  })
  it('Nord passar över 1NT (tabellen: 6 hp, ingen DONT-form för 2♥)', () => {
    expect(decideCall(deal, [call('W', '1NT')], 'N').bid).toBe('P')
  })
  it('Syd bjuder 2♠ över partnerns 2♥ (fem spader, två hjärter) — inte pass', () => {
    const c = decideCall(deal, [call('W', '1NT'), call('N', '2H'), call('E', 'P')], 'S')
    expect(c.bid).toBe('2S')
  })
  it('Nord passar Syds 2♠ (valet är till spel)', () => {
    const hist = [call('W', '1NT'), call('N', '2H'), call('E', 'P'), call('S', '2S'), call('W', 'P')]
    expect(decideCall(deal, hist, 'N').bid).toBe('P')
  })
})

// Felrapport #82, fortsättning (skärmdump 2026-09-25, samma bricka 1 via Ogust):
// 2♦–P–2NT–P–3♣–(3♠)–4♠–P–PASS. Nord passade ut kravet igen — faktumet
// `partnerSignedOff` läste 4♠ som "utgång i spader, obestritt". Ägaren: "detta
// måste funka i alla lager". Tre lås: faktumet (cue ≠ utgång, krav ≠ avslut),
// den specifika svag-två-cue-raden (även efter Ogust) och den generella vakten
// sist i tabellen (partnerns kravbud besvaras alltid).
describe('felrapport #82 forts. – partnerns cue efter Ogust passas aldrig ut', () => {
  const deal = dealOf('N', {
    N: 'S:652 H:K74 D:AT9743 C:J',
    E: 'S:QJT9874 H:J862 D:- C:K8',
    S: 'S:- H:AQ95 D:KQ2 C:AQT743',
    W: 'S:AK3 H:T3 D:J865 C:9652',
  })
  const hist = [call('N', '2D'), call('E', 'P'), call('S', '2NT'), call('W', 'P'), call('N', '3C'), call('E', '3S'), call('S', '4S'), call('W', 'P')]
  it('faktumet: partnern har INTE avslutat med ett cue på 4-läget', () => {
    expect(auctionFacts(hist, 'N').partnerSignedOff).toBe(false)
  })
  it('Nord svarar 5♦ (lägsta bud i egen färg), aldrig pass', () => {
    const c = decideCall(deal, hist, 'N')
    expect(c.bid).toBe('5D')
  })
  it('den generella vakten: ett kravbud från partnern utan egen rad → naturligt minimibud, aldrig pass', () => {
    // Samma läge men tabellens specifika rad kringgås inte här — vi kontrollerar
    // vakten direkt: partnerns kravbud + inget kravfaktum + inget avslut → bud.
    const f = auctionFacts(hist, 'N')
    expect(f.force).toBeNull()
    expect(forcedMinimumBid(deal.hands.N, f)?.bid).toBe('5D')
  })
})

// Bricka 3 (skärmdump 2026-09-25): Syd 2♦, Väst 2♥, Nord (♠AKJ5 ♥A843 ♦JT ♣QJ8,
// 16 hp) passade — och passade igen över Västs 3♥. Ägaren: "Varför bjuder inte
// Nord? Har massa poäng!" Ägarens struktur (§7.8 b): 2NT Ogust systems on, 3NT
// 18+, ny färg 5+/12+ utan stöd, X på 3-läget = straff.
describe('bricka 3 – svararen agerar över deras inkliv efter vår svaga tvåa', () => {
  const deal = dealOf('S', {
    N: 'S:AKJ5 H:A843 D:JT C:QJ8',
    E: 'S:Q87632 H:- D:K7 C:K9632',
    S: 'S:T94 H:J7 D:A96532 C:A7',
    W: 'S:- H:KQT9652 D:Q84 C:T54',
  })
  it('Nord bjuder 2NT (Ogust) över 2♥ — 16 hp, ingen fit', () => {
    const c = decideCall(deal, [call('S', '2D'), call('W', '2H')], 'N')
    expect(c.bid).toBe('2NT')
    expect(c.rule).toBe('Ogust')
  })
  it('Syd svarar Ogust systems on: 3♥ = maximum (9 hp), dålig färg', () => {
    const hist = [call('S', '2D'), call('W', '2H'), call('N', '2NT'), call('E', 'P')]
    expect(decideCall(deal, hist, 'S').bid).toBe('3H')
  })
  it('Nord placerar 3NT mittemot maximum', () => {
    const hist = [call('S', '2D'), call('W', '2H'), call('N', '2NT'), call('E', 'P'), call('S', '3H'), call('W', 'P')]
    expect(decideCall(deal, hist, 'N').bid).toBe('3NT')
  })
  it('passade Nord första ronden: över deras 3♥ dubblar Nord för straff, och Syd passar', () => {
    const hist = [call('S', '2D'), call('W', '2H'), call('N', 'P'), call('E', '2S'), call('S', 'P'), call('W', '3H')]
    const c = decideCall(deal, hist, 'N')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('straffdubbling')
    expect(decideCall(deal, [...hist, c, call('E', 'P')], 'S').bid).toBe('P')
  })
})

// Ägarbeslut 2026-09-25: upplysningsdubbling av deras 2-lägesinkliv över vår
// svaga tvåa — öppnaren svarar med sin längsta av de två objudna färgerna.
describe('svag tvåa – partnerns upplysningsdubbling besvaras med längsta objudna färgen', () => {
  const deal = dealOf('S', {
    N: 'S:KQ84 H:9532 D:7 C:AJ86', // 10 hp, 4-4 i spader/klöver, singel ruter → X
    E: 'S:J7632 H:K D:KQ3 C:K9532',
    S: 'S:T94 H:J7 D:A96532 C:A7', // tre spader, två klöver → 2♠
    W: 'S:A5 H:AQT864 D:JT8 C:QT4',
  })
  it('Nord dubblar 2♥ (upplysning)', () => {
    const c = decideCall(deal, [call('S', '2D'), call('W', '2H')], 'N')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('negativ dubbling')
  })
  it('Syd svarar 2♠ (tre spader, två klöver) — ej krav, Nord passar', () => {
    const hist = [call('S', '2D'), call('W', '2H'), call('N', 'X'), call('E', 'P')]
    const c = decideCall(deal, hist, 'S')
    expect(c.bid).toBe('2S')
    expect(decideCall(deal, [...hist, c, call('W', 'P')], 'N').bid).toBe('P')
  })
})

// Tävlingsjämförelsen 2026-09-25, bricka 1: efter 2♦–P–2NT–P–3♣ klev Öst in
// med 3♠ och Syd (♠– ♥AQ95 ♦KQ2 ♣AQT743, 17 hp, tre ruter) PASSADE — ingen
// regel för placering efter Ogust-svar med inkliv emellan. Och ostört stannade
// samma hand i 3♦ mittemot minimum fast 5♦ stod. Ägarbeslut: 3+ stöd och 16+
// (eller 13+ mittemot maximum) → utgång i färgen, ostört som stört.
describe('bricka 1 – placering efter Ogust: utgångsvärden med fit → 5♦, även över deras inkliv', () => {
  const deal = dealOf('N', {
    N: 'S:652 H:K74 D:AT9743 C:J',
    E: 'S:QJT9874 H:J862 D:- C:K8',
    S: 'S:- H:AQ95 D:KQ2 C:AQT743',
    W: 'S:AK3 H:T3 D:J865 C:9652',
  })
  const ostort = [call('N', '2D'), call('E', 'P'), call('S', '2NT'), call('W', 'P'), call('N', '3C'), call('E', 'P')]
  const stort = [call('N', '2D'), call('E', 'P'), call('S', '2NT'), call('W', 'P'), call('N', '3C'), call('E', '3S')]
  it('ostört: 2♦–P–2NT–P–3♣–P → Syd 5♦ (inte 3♦)', () => {
    expect(decideCall(deal, ostort, 'S').bid).toBe('5D')
  })
  it('stört efter svaret: 2♦–P–2NT–P–3♣–(3♠) → Syd 5♦ (inte pass)', () => {
    expect(decideCall(deal, stort, 'S').bid).toBe('5D')
  })
  it('stört efter svaret med 13 hp och fit → tävlande 4♦ när 3♦ inte ryms', () => {
    const s13 = { ...deal, hands: { ...deal.hands, S: parseHand('S:8 H:AQ95 D:Q92 C:KQT74') } } // 13 hp, tre ruter
    expect(decideCall(s13, stort, 'S').bid).toBe('4D')
  })
})

// Sunt förnuft-svepet 2026-09-25 (SUNT=1, 8000 givar från 20290001): tre hål
// utan ägarfråga, byggda direkt. Givarna ur svepets frön.
describe('sunt förnuft-svepet 2026-09-25 – hål 1, 3 och 4', () => {
  it('hål 1 – svararens fria lågfärgsbud på 3-läget: 1♠–(2♥) med 15 hp och sju klöver → 3♣ (krav)', () => {
    const deal = dealFromSeed(20290750) // Väst ♠– ♥J98 ♦KJ7 ♣AKQJ982
    const hist = [call('N', 'P'), call('E', '1S'), call('S', '2H')]
    const c = decideCall(deal, hist, 'W')
    expect(c.bid).toBe('3C')
    expect(c.rule).toBe('fritt bud')
    // Öppnaren får inte passa det fria budet (rondkrav).
    expect(decideCall(deal, [...hist, c, call('N', 'P')], 'E').bid).not.toBe('P')
  })
  // Systems on även efter det balanserande 2NT:t (ägarbeslut 2026-12-21, #173):
  // 12 hp med trekorts högfärg går via 3♣ Puppet i stället för direkt 3NT.
  it('hål 3 – partnerns balanserande 2NT över deras svaga tvåa besvaras: 12 hp → 3♣ Puppet (utgångskrav)', () => {
    const deal = dealFromSeed(20291006) // Nord ♠K963 ♥KJ2 ♦KQ6 ♣954
    const hist = [call('W', '2S'), call('N', 'P'), call('E', 'P'), call('S', '2NT'), call('W', 'P')]
    expect(decideCall(deal, hist, 'N').bid).toBe('3C')
  })
  it('hål 4a – dubblaren återöppnar med 16 hp när deras höjning passas runt: 1♠–X–2♠–P–P → 3♦', () => {
    const deal = dealFromSeed(20290022) // Väst ♠– ♥AKT3 ♦KJ962 ♣AJ43
    const hist = [call('S', '1S'), call('W', 'X'), call('N', '2S'), call('E', 'P'), call('S', 'P')]
    expect(decideCall(deal, hist, 'W').bid).toBe('3D')
  })
  it('hål 4b – den starka dubblaren visar sin färg även över deras svaga tvåa: (2♦)–X–(XX)–3♣–(P) → 3♥', () => {
    const deal = dealFromSeed(20290030) // Öst ♠AQ5 ♥AQT9653 ♦K ♣A3 (19 hp)
    const hist = [call('W', 'P'), call('N', '2D'), call('E', 'X'), call('S', 'XX'), call('W', '3C'), call('N', 'P')]
    const c = decideCall(deal, hist, 'E')
    expect(c.bid).toBe('3H')
  })
})

// Ägarbeslut 2026-09-25 (sunt förnuft-svepet hål 2): advancern över partnerns
// 3-lägesinkliv över deras svaga tvåa bjuder ny färg = naturlig 5+, 12+ hp,
// tydligt avslag från partnerns färg. Inklivaren: 3NT med stopp i deras färg,
// utgång i advancerns färg med 3-korts stöd, annars rebud (6+) eller pass.
describe('advancern över partnerns 3-lägesinkliv över deras svaga tvåa (hål 2)', () => {
  it('frö 20290669: Väst 2♠, Nord 3♣, Öst pass → Syd 3♥ (12 hp, sex hjärter, klöverrenons)', () => {
    const deal = dealFromSeed(20290669) // Syd ♠Q98 ♥AJT853 ♦AJ72 ♣–
    const hist = [call('W', '2S'), call('N', '3C'), call('E', 'P')]
    const c = decideCall(deal, hist, 'S')
    expect(c.bid).toBe('3H')
    expect(c.rule).toBe('advance 3-lägesinkliv: ny färg')
    expect(decideCall(deal, [...hist, c, call('W', 'P')], 'N').bid).not.toBe('P')
  })
  const base = dealOf('W', {
    W: 'S:KQJT96 H:74 D:98 C:T52', // 2♠ (svag tvåa)
    N: 'S:A7 H:K6 D:Q43 C:AKJ983', // 3♣-inklivet
    E: 'S:832 H:QT9 D:KT65 C:Q64',
    S: 'S:54 H:AJ8532 D:AJ72 C:7',
  })
  const hist = [call('W', '2S'), call('N', '3C'), call('E', 'P'), call('S', '3H'), call('W', 'P')]
  it('inklivaren med spaderstopp (♠A7) och två hjärter → 3NT', () => {
    expect(decideCall(base, hist, 'N').bid).toBe('3NT')
  })
  it('inklivaren utan stopp men med tre hjärter → 4♥', () => {
    const tre = { ...base, hands: { ...base.hands, N: parseHand('S:7 H:K64 D:Q43 C:AKJ983') } }
    expect(decideCall(tre, hist, 'N').bid).toBe('4H')
  })
  it('inklivaren utan stopp och utan stöd → rebjuder 4♣ (6+)', () => {
    const inget = { ...base, hands: { ...base.hands, N: parseHand('S:73 H:K6 D:Q43 C:AKJ983') } }
    expect(decideCall(inget, hist, 'N').bid).toBe('4C')
  })
  it('advancern med 11 hp eller med 3-korts stöd i partnerns färg bjuder inte ny färg', () => {
    const elva = { ...base, hands: { ...base.hands, S: parseHand('S:54 H:AJ8532 D:J972 C:7') } } // 9 hp
    expect(decideCall(elva, [call('W', '2S'), call('N', '3C'), call('E', 'P')], 'S').bid).not.toBe('3H')
    const stod = { ...base, hands: { ...base.hands, S: parseHand('S:5 H:AJ853 D:A72 C:Q74') } } // 12 hp, tre klöver
    expect(decideCall(stod, [call('W', '2S'), call('N', '3C'), call('E', 'P')], 'S').bid).not.toBe('3H')
  })
})

// Felrapport #84 (bricka 7, 2026-09-26): P – (1♣) – ? med Nord ♠AKQ9 ♥QT4 ♦K82
// ♣642 (14 hp, 4-3-3-3). Nord passade och 2♠ av Öst gick 3 bet. Ägaren: "Varför
// bjuder inte nord take out dubbel? Shape och poäng stämmer för take out."
// Regel 4 i `overcall` krävde max 2 kort i deras färg; en jämn öppningshand med
// tre kort i deras färg och stöd i alla objudna dubblar nu från 12 hp (§7.3).
describe('felrapport #84 – jämn 14:a med tre kort i deras färg dubblar 1♣', () => {
  const deal = dealOf('S', {
    N: 'S:AKQ9 H:QT4 D:K82 C:642',
    E: 'S:T765 H:A65 D:Q93 C:Q95',
    S: 'S:4 H:9832 D:JT54 C:AJT7',
    W: 'S:J832 H:KJ7 D:A76 C:K83',
  })
  const hist = [call('S', 'P'), call('W', '1C')]
  it('Nord dubblar (upplysning)', () => {
    const c = decideCall(deal, hist, 'N')
    expect(c.bid).toBe('X')
    expect(c.rule).toBe('upplysningsdubbling')
  })
  it('Syd svarar tvunget i billigaste 4-kortsfärg (1♥) efter Östs pass', () => {
    expect(decideCall(deal, [...hist, call('N', 'X'), call('E', 'P')], 'S').bid).toBe('1H')
  })
})

// Felrapport #84 forts. — hålen som Nords X blottlade på ÖPPNARSIDAN:
// (1) 1♣–(X)–2♣–(P): Väst (13 hp, 4-3-3-3) föll till familj 5:s catch-all, som
//     behandlade öppnaren som "utan fit" och bjöd 2♠ ("ny färg på 2-läget");
//     Öst höjde sedan till 3♠ på 8 hp. Partnerns höjning är en konkurrenshöjning
//     (6–9, ej krav): öppnaren passar under utgångsvärden.
// (2) 1♥–(X)–P–(1♠): öppnaren med 6+ i öppningsfärgen passade (frö 20261375,
//     ♠6 ♥K85432 ♦AK7 ♣KQ3) — rebjuder nu 2♥ (extra längd, ej krav).
describe('felrapport #84 forts. – öppnaren efter partnerns konkurrenshöjning / efter deras X och partnerns pass', () => {
  const rapport = dealOf('S', {
    N: 'S:AKQ9 H:QT4 D:K82 C:642',
    E: 'S:T765 H:A65 D:Q93 C:Q95',
    S: 'S:4 H:9832 D:JT54 C:AJT7',
    W: 'S:J832 H:KJ7 D:A76 C:K83',
  })
  const histRapport = [call('S', 'P'), call('W', '1C'), call('N', 'X'), call('E', '2C'), call('S', 'P')]
  it('1♣–(X)–2♣–(P): öppnaren (13 hp) passar — ingen ny färg på 2-läget', () => {
    const c = decideCall(rapport, histRapport, 'W')
    expect(c.bid).toBe('P')
    expect(c.rule).toBe('rebid: pass')
  })
  it('1♣–(X)–2♣–(P): 18–19 balanserad → 2NT (inbjudan); 20+ → 3NT', () => {
    const arton = { ...rapport, hands: { ...rapport.hands, W: parseHand('S:AJ83 H:KJ7 D:AQ6 C:K83') } } // 18 hp
    expect(decideCall(arton, histRapport, 'W')).toMatchObject({ bid: '2NT', rule: 'rebid: 2NT (18–19)' })
    const tjugo = { ...rapport, hands: { ...rapport.hands, W: parseHand('S:AJ83 H:KQ7 D:AQ6 C:KQ3') } } // 21 hp
    expect(decideCall(tjugo, histRapport, 'W')).toMatchObject({ bid: '3NT', rule: 'rebid: 3NT' })
  })
  it('1♥–(X)–2♥–(P): 13 hp passar; 18+ stödpoäng → 4♥', () => {
    const hf = dealOf('W', {
      W: 'S:J83 H:KQJ72 D:A76 C:K8',
      N: 'S:AKQ95 H:T4 D:K82 C:642',
      E: 'S:T76 H:A65 D:Q93 C:Q975',
      S: 'S:42 H:983 D:JT54 C:AJT3',
    })
    const hist = [call('W', '1H'), call('N', 'X'), call('E', '2H'), call('S', 'P')]
    expect(decideCall(hf, hist, 'W')).toMatchObject({ bid: 'P', rule: 'rebid: pass' })
    const stark = { ...hf, hands: { ...hf.hands, W: parseHand('S:A3 H:KQJ72 D:AK76 C:K8') } } // 19 hp
    expect(decideCall(stark, hist, 'W')).toMatchObject({ bid: '4H', rule: 'rebid: utgång' })
  })
  it('1♥–(X)–P–(1♠): öppnaren med 6+ hjärter rebjuder 2♥ (frö 20261375)', () => {
    const fro = dealOf('E', {
      N: 'S:K32 H:J D:J98432 C:642',
      E: 'S:Q9875 H:Q97 D:5 C:A875',
      S: 'S:6 H:K85432 D:AK7 C:KQ3',
      W: 'S:AJT4 H:AT6 D:QT6 C:JT9',
    })
    const hist = [call('E', 'P'), call('S', '1H'), call('W', 'X'), call('N', 'P'), call('E', '1S')]
    expect(decideCall(fro, hist, 'S')).toMatchObject({ bid: '2H', rule: 'återbud i konkurrens: egen 6+ färg' })
    // Med bara 5 hjärter (minimum) passar öppnaren som förut.
    const fem = { ...fro, hands: { ...fro.hands, S: parseHand('S:64 H:K8543 D:AK7 C:KQ3') } }
    expect(decideCall(fem, hist, 'S').bid).toBe('P')
  })
})

// Felrapport #85 + #86 (bricka 8, 2026-09-26): 1♦–(1♥)–P–(2♥)–X–? Nord (boten)
// ♠AKQ4 ♥QJ8542 ♦A65 ♣— bjöd 2♠ ur catch-all-regeln ("ny färg, 4+ kort") och
// passade sedan ägarens 3♥ med 16 hp. Ägarens struktur (svar på tre frågor
// 2026-09-26): inklivaren efter advancerns ENKLA höjning: <16 pass · 16–17 med
// 4-korts sidofärg → ny färg = utgångsförsök (5+ inklivsfärg, 4 i nya, EJ krav)
// · 16–17 utan → 3M (utgångsinvit) · 18+ (totalpoäng) → 4M. Advancern: 3M =
// minimum 6–7 (inklivaren passar), 4M = maximum 8–9.
describe('felrapport #85/#86 – inklivaren efter advancerns enkla höjning (ägarens struktur)', () => {
  const deal = dealOf('W', {
    N: 'S:AKQ4 H:QJ8542 D:A65 C:-',
    E: 'S:J63 H:93 D:874 C:Q9653',
    S: 'S:982 H:T76 D:KJ3 C:AJ74',
    W: 'S:T75 H:AK D:QT92 C:KT82',
  })
  const tillX = [call('W', '1D'), call('N', '1H'), call('E', 'P'), call('S', '2H'), call('W', 'X')]
  const med = (N: string) => ({ ...deal, hands: { ...deal.hands, N: parseHand(N) } })

  it('rapportens Nord (16 hp, 19 totalpoäng) bjuder 4♥ direkt', () => {
    expect(decideCall(deal, tillX, 'N')).toMatchObject({ bid: '4H', rule: 'inklivaren till utgång' })
  })
  it('16–17 med 4-korts sidofärg → ny färg = utgångsförsök (5+♥, 4♠, 16+, ej krav)', () => {
    const c = decideCall(med('S:AKQ4 H:QJ854 D:K65 C:32'), tillX, 'N') // 15 hp / 17 totalpoäng, 5-4 (16 hp med 5-4 blir 18 TP → 4♥)
    expect(c.bid).toBe('2S')
    expect(c.rule).toBe('inklivarens utgångsförsök (ny färg)')
    expect(c.explanation).toContain('16+')
    expect(c.explanation).toContain('5+ ♥')
  })
  it('16–17 utan sidofärg → 3♥ (utgångsinvit); under 16 → pass', () => {
    expect(decideCall(med('S:AJ H:AKJ85 D:K65 C:432'), tillX, 'N')).toMatchObject({ bid: '3H', rule: 'inklivarens utgångsinvit' }) // 16 hp
    expect(decideCall(med('S:A4 H:KQJ85 D:K65 C:432'), tillX, 'N')).toMatchObject({ bid: 'P', rule: 'inklivaren passar höjningen' }) // 13 hp
  })
  it('advancern på utgångsförsöket 2♠: 8–9 → 4♥, 6–7 → 3♥; inklivaren passar 3♥', () => {
    const efter2S = [...tillX, call('N', '2S'), call('E', 'P')]
    expect(decideCall(deal, efter2S, 'S')).toMatchObject({ bid: '4H', rule: 'advancern accepterar utgångsförsöket' }) // 9 hp
    const svag = { ...deal, hands: { ...deal.hands, S: parseHand('S:982 H:T76 D:J83 C:QJ74') } } // 6 hp
    expect(decideCall(svag, efter2S, 'S')).toMatchObject({ bid: '3H', rule: 'advancern avböjer utgångsförsöket' })
    const n = decideCall(med('S:AKQ4 H:QJ854 D:K65 C:32'), [...efter2S, call('S', '3H'), call('W', 'P')], 'N')
    expect(n.bid).toBe('P')
  })
  it('advancern på utgångsinviten 3♥: 8–9 → 4♥, 6–7 → pass', () => {
    const efter3H = [...tillX, call('N', '3H'), call('E', 'P')]
    expect(decideCall(deal, efter3H, 'S').bid).toBe('4H')
    const svag = { ...deal, hands: { ...deal.hands, S: parseHand('S:982 H:T76 D:J83 C:QJ74') } }
    expect(decideCall(svag, efter3H, 'S').bid).toBe('P')
  })
  it('betydelselagret: 2♠ = utgångsförsök 16+ (ej krav), advancerns 3♥ = minimum (avslut)', () => {
    const h = [...tillX, call('N', '2S'), call('E', 'P'), call('S', '3H')]
    const tva = meaningOf(h, 5)
    expect(tva.text).toContain('16+')
    expect(tva.forcing).toBe('ej-krav')
    const tre = meaningOf(h, 7)
    expect(tre.text).toContain('minimum')
    expect(tre.forcing).toBe('avslut')
    expect(meaningOf([...tillX, call('N', '3H')], 5).forcing).toBe('inbjudan')
  })
})
