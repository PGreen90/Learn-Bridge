// MOTORDRIVEN BUDTRÄNING (nästa nivå etapp 3, 2026-11-11).
//
// Den gamla budträningen var tjugo handskrivna flervalsfrågor från juni — och
// ett tema lärde ut en regel motorn inte längre använder. Här är principen den
// omvända: ett TEMA är en budsituation (t.ex. "partnern öppnade 1♥/1♠ och du
// ska svara"), motorn delar slumpgivar tills Syd hamnar i den situationen, och
// FACIT är motorns eget beslut (`decideCall`) med dess egen förklaring. Då kan
// träningen per konstruktion aldrig lära ut något annat än det bottarna
// faktiskt spelar — och den tar aldrig slut.
//
// Ärlig inferens gäller som överallt: facit räknas ur Syds hand + auktionen
// (det är vad `decideCall` läser). De andra händerna bjuder sina egna bud på
// vägen fram till läget, precis som vid bordet.
//
// Bara beslut ur BESLUTSTABELLEN duger som facit. Ett läge tabellen inte
// täcker ("pass (ingen regel)") är ett hål i systemet, inte ett svar att öva in.

import type { Bid, Deal, Hand, Seat } from '../../types/bridge'
import type { ResolvedCall } from '../bidding'
import { auctionComplete, decideCallTraced, seatToAct } from './auction-live'
import { dealRandom } from './deal'
import { hcp } from './hand'
import { tx } from '../../i18n/tx'

/** Läget Syd står i när temat prövas. */
interface Lage {
  /** Alla bud före Syds tur, i ordning. */
  history: ResolvedCall[]
  /** Bara de riktiga buden (allt utom pass), i ordning. */
  bud: ResolvedCall[]
  /** Har Syd bjudit något annat än pass tidigare? */
  sydHarBjudit: boolean
  hand: Hand
  hp: number
  /** Motorns bud i läget (facit). */
  svar: Bid
}

export interface Traningstema {
  id: string
  titel: string
  /** En rad till temalistan. */
  beskrivning: string
  /** Kort introduktion: vad situationen handlar om och vad man ska tänka på. */
  intro: string
  /** Paragrafen i systemboken där reglerna står (visas som hänvisning). */
  paragraf: string
  /** Hör läget till temat? */
  passar: (l: Lage) => boolean
  /** Sena lägen (slam) kräver att hela auktionen gås igenom, inte bara början. */
  sent?: boolean
}

const NS = (s: Seat) => s === 'N' || s === 'S'
const niva = (b: Bid) => Number(b[0]) || 0
const farg = (b: Bid) => b.slice(1)
const arFargbud1 = (b: Bid) => niva(b) === 1 && farg(b) !== 'NT'
const hogfarg = (b: Bid) => farg(b) === 'H' || farg(b) === 'S'

/** Ostörd början: buden i tur och ordning kommer från just de här platserna. */
const platser = (l: Lage, ...vem: Seat[]) => l.bud.length === vem.length && l.bud.every((c, i) => c.seat === vem[i])

// Temats texter är getters (språkplanen etapp 4): listan byggs när modulen
// laddas, men språket kan bytas efteråt — texten läses på det aktiva språket
// varje gång den visas.
export const TRANINGSTEMAN: Traningstema[] = [
  {
    id: 'oppning',
    get titel() {
      return tx({ sv: 'Öppna eller passa?', en: 'Open or pass?' })
    },
    get beskrivning() {
      return tx({ sv: 'Ingen har bjudit. Vilken öppning — eller pass?', en: 'Nobody has bid. Which opening — or Pass?' })
    },
    get intro() {
      return tx({
        sv: 'Tolv honnörspoäng öppnar alltid. Högfärg kräver fem kort, annars öppnar du i längsta lågfärgen. 15–17 jämnt är 1NT, och en svag hand med sex kort i färgen kan öppna på tvåläget.',
        en: 'Twelve high-card points always open. A major needs five cards; otherwise you open your longest minor. 15–17 balanced is 1NT, and a weak hand with a six-card suit can open at the two level.',
      })
    },
    get paragraf() {
      return tx({ sv: '§3 Öppningsbud', en: '§3 Opening bids' })
    },
    passar: (l) => l.bud.length === 0 && (l.svar !== 'P' || (l.hp >= 9 && l.hp <= 11)),
  },
  {
    id: 'svar-hogfarg',
    get titel() {
      return tx({ sv: 'Svar på 1♥ / 1♠', en: 'Responding to 1♥ / 1♠' })
    },
    get beskrivning() {
      return tx({ sv: 'Partnern öppnar i högfärg. Höjning, 1NT eller ny färg?', en: 'Partner opens a major. Raise, 1NT or a new suit?' })
    },
    get intro() {
      return tx({
        sv: 'Med stöd väljer du höjning efter styrka och antal trumf — här bor Bergen-höjningarna och Jacoby 2NT. Utan stöd: ny färg på ettläget, 1NT med 6–11, eller ny färg på tvåläget som är utgångskrav.',
        en: 'With support you choose the raise by strength and number of trumps — this is where Bergen raises and Jacoby 2NT live. Without support: a new suit at the one level, 1NT with 6–11, or a new suit at the two level, which is game forcing.',
      })
    },
    get paragraf() {
      return tx({ sv: '§4.1 Svar på 1♥ / 1♠', en: '§4.1 Responses to 1♥ / 1♠' })
    },
    passar: (l) => platser(l, 'N') && arFargbud1(l.bud[0].bid) && hogfarg(l.bud[0].bid) && (l.svar !== 'P' || l.hp >= 4),
  },
  {
    id: 'svar-lagfarg',
    get titel() {
      return tx({ sv: 'Svar på 1♣ / 1♦', en: 'Responding to 1♣ / 1♦' })
    },
    get beskrivning() {
      return tx({ sv: 'Partnern öppnar i lågfärg. Visa högfärg, sang eller stöd?', en: 'Partner opens a minor. Show a major, notrump or support?' })
    },
    get intro() {
      return tx({
        sv: 'Fyrkorts högfärg bjuds före allt annat. Lågfärgshöjningarna är omvända: enkel höjning är stark och krav, hopphöjningen är svag. Utan högfärg avgör styrkan mellan 1NT, 2NT och 3NT.',
        en: 'A four-card major comes before everything else. The minor-suit raises are inverted: the simple raise is strong and forcing, the jump raise is weak. Without a major, strength decides between 1NT, 2NT and 3NT.',
      })
    },
    get paragraf() {
      return tx({ sv: '§4.2 Svar på 1♣ / 1♦', en: '§4.2 Responses to 1♣ / 1♦' })
    },
    passar: (l) => platser(l, 'N') && arFargbud1(l.bud[0].bid) && !hogfarg(l.bud[0].bid) && (l.svar !== 'P' || l.hp >= 4),
  },
  {
    id: 'svar-sang',
    get titel() {
      return tx({ sv: 'Svar på 1NT och 2NT', en: 'Responding to 1NT and 2NT' })
    },
    get beskrivning() {
      return tx({ sv: 'Partnern öppnar i sang. Stayman, överföring eller rakt på utgång?', en: 'Partner opens in notrump. Stayman, a transfer or straight to game?' })
    },
    get intro() {
      return tx({
        sv: 'Partnerns hand är snävt beskriven, så du är kapten. Med femkorts högfärg överför du, med fyrkorts frågar du — Stayman över 1NT, Puppet Stayman över 2NT. Räkna ihop poängen och välj nivå.',
        en: "Partner's hand is narrowly defined, so you are captain. With a five-card major you transfer, with a four-card major you ask — Stayman over 1NT, Puppet Stayman over 2NT. Add up the points and choose the level.",
      })
    },
    get paragraf() {
      return tx({ sv: '§4.3 Svar på 1NT · §4.3b Svar på 2NT', en: '§4.3 Responses to 1NT · §4.3b Responses to 2NT' })
    },
    passar: (l) => platser(l, 'N') && (l.bud[0].bid === '1NT' || l.bud[0].bid === '2NT') && (l.svar !== 'P' || l.hp >= 6),
  },
  {
    id: 'aterbud',
    get titel() {
      return tx({ sv: 'Öppnarens återbud', en: "Opener's rebid" })
    },
    get beskrivning() {
      return tx({ sv: 'Du öppnade och partnern svarade. Hur beskriver du handen vidare?', en: 'You opened and partner responded. How do you describe your hand further?' })
    },
    get intro() {
      return tx({
        sv: 'Nu visar du styrka och fördelning: minimum bjuder lågt, 16–18 visar extra, 19+ kräver till utgång. Efter partnerns utgångskrav på tvåläget bjuder du lugnt och naturligt — ingen behöver hoppa.',
        en: "Now you show strength and shape: a minimum bids low, 16–18 shows extras, 19+ forces to game. After partner's game-forcing two-level response you bid calmly and naturally — nobody needs to jump.",
      })
    },
    get paragraf() {
      return tx({ sv: '§5 Återbud', en: '§5 Rebids' })
    },
    passar: (l) => platser(l, 'S', 'N') && arFargbud1(l.bud[0].bid),
  },
  {
    id: 'svararens-andra',
    get titel() {
      return tx({ sv: 'Svararens andra bud', en: "Responder's second bid" })
    },
    get beskrivning() {
      return tx({ sv: 'Partnern öppnade och har bjudit en gång till. Sätt nivån.', en: 'Partner opened and has bid again. Set the level.' })
    },
    get intro() {
      return tx({
        sv: 'Öppnaren har beskrivit sin hand — nu placerar du kontraktet eller frågar vidare. Här finns New Minor Forcing efter 1NT-återbudet och fjärde färg som utgångskrav när ingen naturlig fortsättning passar.',
        en: 'Opener has described the hand — now you place the contract or ask further. Here you find New Minor Forcing after the 1NT rebid, and fourth suit forcing to game when no natural continuation fits.',
      })
    },
    get paragraf() {
      return tx({ sv: '§5.7 New Minor Forcing · §6.6 Fjärde färg krav', en: '§5.7 New Minor Forcing · §6.6 Fourth suit forcing' })
    },
    passar: (l) => platser(l, 'N', 'S', 'N') && arFargbud1(l.bud[0].bid),
  },
  {
    id: 'inkliv',
    get titel() {
      return tx({ sv: 'Inkliv och upplysningsdubbling', en: 'Overcalls and takeout doubles' })
    },
    get beskrivning() {
      return tx({ sv: 'Motståndarna öppnar på ettläget. Kliver du in?', en: 'The opponents open at the one level. Do you come in?' })
    },
    get intro() {
      return tx({
        sv: 'Ett inkliv lovar en bra femkortsfärg. Upplysningsdubblingen visar öppningsstyrka med kort i deras färg och stöd för de andra. Med två femkortsfärger finns Michaels och ovanlig 2NT. Passar handen ingetdera är pass rätt bud.',
        en: 'An overcall promises a good five-card suit. The takeout double shows opening strength with shortness in their suit and support for the others. With two five-card suits you have Michaels and Unusual 2NT. If the hand fits neither, Pass is the right call.',
      })
    },
    get paragraf() {
      return tx({ sv: '§7.1 Inkliv · §7.2 Tvåfärgsinkliv · §7.3 Upplysningsdubbling', en: '§7.1 Overcalls · §7.2 Two-suited overcalls · §7.3 Takeout double' })
    },
    passar: (l) =>
      l.bud.length === 1 && !NS(l.bud[0].seat) && arFargbud1(l.bud[0].bid) && (l.svar !== 'P' || l.hp >= 11),
  },
  {
    id: 'svar-stort',
    get titel() {
      return tx({ sv: 'Partnern öppnar, de kliver in', en: 'Partner opens, they overcall' })
    },
    get beskrivning() {
      return tx({ sv: 'Motståndaren stör efter partnerns öppning. Negativ dubbling eller bud?', en: "An opponent interferes after partner's opening. Negative double or a bid?" })
    },
    get intro() {
      return tx({
        sv: 'Inklivet tar bort utrymme. Den negativa dubblingen visar de objudna högfärgerna utan att du behöver ha styrka för ett eget bud på nästa nivå. Med stöd höjer du — ett bud i deras färg visar en stark höjning.',
        en: 'The overcall takes away space. The negative double shows the unbid majors without your needing the strength for a bid of your own at the next level. With support you raise — a bid in their suit shows a strong raise.',
      })
    },
    get paragraf() {
      return tx({ sv: '§7.4 Negativ dubbling · §7.8 När motståndarna stör', en: '§7.4 Negative double · §7.8 When the opponents interfere' })
    },
    passar: (l) =>
      l.bud.length === 2 && l.bud[0].seat === 'N' && arFargbud1(l.bud[0].bid) && l.bud[1].seat === 'E' && (l.svar !== 'P' || l.hp >= 6),
  },
  {
    id: 'advancer',
    get titel() {
      return tx({ sv: 'Partnern kliver in', en: 'Partner overcalls' })
    },
    get beskrivning() {
      return tx({ sv: 'Motståndarna öppnade och partnern bjöd eller dubblade. Vad gör du?', en: 'The opponents opened and partner bid or doubled. What do you do?' })
    },
    get intro() {
      return tx({
        sv: 'Efter partnerns inkliv räcker tre trumf för att höja, och ett bud i deras färg visar en bra höjning. Efter partnerns upplysningsdubbling MÅSTE du bjuda din bästa färg om nästa hand passar — även med noll poäng.',
        en: "After partner's overcall, three trumps are enough to raise, and a bid in their suit shows a good raise. After partner's takeout double you MUST bid your best suit if the next hand passes — even with zero points.",
      })
    },
    get paragraf() {
      return tx({ sv: '§7.1 Inkliv och svar · §7.3 Upplysningsdubbling', en: '§7.1 Overcalls and advances · §7.3 Takeout double' })
    },
    passar: (l) =>
      (l.bud.length === 2 || l.bud.length === 3) &&
      !NS(l.bud[0].seat) &&
      arFargbud1(l.bud[0].bid) &&
      l.bud[1].seat === 'N' &&
      !l.sydHarBjudit &&
      (l.bud.length === 2 || !NS(l.bud[2].seat)),
  },
  {
    id: 'mot-sang-sparr',
    get titel() {
      return tx({ sv: 'Mot deras 1NT och spärrar', en: 'Against their 1NT and preempts' })
    },
    get beskrivning() {
      return tx({ sv: 'Motståndarna öppnar 1NT, svag tvåa eller spärr. In eller pass?', en: 'The opponents open 1NT, a weak two or a preempt. In or Pass?' })
    },
    get intro() {
      return tx({
        sv: 'Mot 1NT spelas DONT: dubbelt visar en enfärgshand, ett färgbud den färgen och en högre. Mot svaga tvåor och spärrar är dubbelt upplysande och ett inkliv lovar en riktig hand — utrymmet är litet, så värdera noga.',
        en: "Against 1NT we play DONT: a double shows a one-suiter, a suit bid shows that suit and a higher one. Against weak twos and preempts a double is for takeout and an overcall promises a real hand — there's little room, so value your hand carefully.",
      })
    },
    get paragraf() {
      return tx({ sv: '§7.6 Mot motståndarnas 1NT · §7.7 Mot svaga öppningar', en: "§7.6 Against the opponents' 1NT · §7.7 Against weak openings" })
    },
    passar: (l) =>
      l.bud.length === 1 &&
      !NS(l.bud[0].seat) &&
      (l.bud[0].bid === '1NT' || (niva(l.bud[0].bid) >= 2 && niva(l.bud[0].bid) <= 3 && l.bud[0].bid !== '2C' && l.bud[0].bid !== '2NT')) &&
      (l.svar !== 'P' || l.hp >= 12),
  },
  {
    id: 'slam',
    get titel() {
      return tx({ sv: 'Slam: essfråga och svar', en: 'Slam: the keycard ask and the responses' })
    },
    get beskrivning() {
      return tx({ sv: 'Lägena kring 4NT — att fråga, att svara och att sätta slutbudet.', en: 'The situations around 4NT — asking, answering and setting the final contract.' })
    },
    get intro() {
      return tx({
        sv: '4NT frågar efter fem nyckelkort: de fyra essen och trumfkungen. Svaren går i ordningen 1430 — 5♣ visar ett eller fyra, 5♦ noll eller tre, 5♥ två utan trumfdam, 5♠ två med. Frågaren räknar sedan och sätter slutbudet.',
        en: '4NT asks for five keycards: the four aces and the trump king. The responses follow 1430 — 5♣ shows one or four, 5♦ zero or three, 5♥ two without the trump queen, 5♠ two with it. The asker then counts and sets the final contract.',
      })
    },
    get paragraf() {
      return tx({ sv: '§6.1 1430 RKC Blackwood · §6.2 Kontrollbud', en: '§6.1 1430 RKC Blackwood · §6.2 Control bids' })
    },
    sent: true,
    passar: (l) => {
      const partnersSista = [...l.bud].reverse().find((c) => c.seat === 'N')
      const partnerFragade = partnersSista?.bid === '4NT'
      const jagFragade = [...l.bud].reverse().find((c) => c.seat === 'S')?.bid === '4NT'
      return l.svar === '4NT' || (partnerFragade && l.svar !== 'P') || (jagFragade && niva(partnersSista?.bid ?? 'P') === 5)
    },
  },
]

export function traningstema(id: string): Traningstema | undefined {
  return TRANINGSTEMAN.find((t) => t.id === id)
}

export interface Traningsgiv {
  deal: Deal
  /** Buden fram till Syds tur. */
  history: ResolvedCall[]
  /** Motorns bud i läget, med regel och förklaring. */
  facit: ResolvedCall
}

/** Tidiga teman avgörs inom de första varven — sluta leta i given efter det. */
const TIDIG_GRANS = 9

/** Syds träningsläge i EN giv för temat, eller null om given inte innehåller något. */
export function lageIGiv(deal: Deal, tema: Traningstema): Traningsgiv | null {
  const history: ResolvedCall[] = []
  const hand = deal.hands.S
  const hp = hcp(hand)
  let vakt = 0
  while (!auctionComplete(history) && vakt++ < 40) {
    if (!tema.sent && history.length > TIDIG_GRANS) return null
    const seat = seatToAct(deal.dealer, history.length)
    const { call, källa } = decideCallTraced(deal, history, seat)
    // Bara rena tabellbeslut duger som facit (se filhuvudet).
    if (seat === 'S' && källa.startsWith('tabell:') && !källa.includes('olagligt')) {
      const lage: Lage = {
        history,
        bud: history.filter((c) => c.bid !== 'P'),
        sydHarBjudit: history.some((c) => c.seat === 'S' && c.bid !== 'P'),
        hand,
        hp,
        svar: call.bid,
      }
      if (tema.passar(lage)) return { deal, history: [...history], facit: call }
    }
    history.push(call)
  }
  return null
}

/**
 * Dela slumpgivar tills en innehåller temats läge. `null` om ingen hittades
 * inom budgeten (då visar sidan "hittade ingen giv — försök igen").
 */
export function traningsgiv(temaId: string, rng: () => number = Math.random, maxForsok = 6000): Traningsgiv | null {
  const tema = traningstema(temaId)
  if (!tema) return null
  for (let i = 0; i < maxForsok; i++) {
    const hittad = lageIGiv(dealRandom(rng), tema)
    if (hittad) return hittad
  }
  return null
}

// ---- Fortsätt budgivningen (flera beslut i samma giv) ----------------------

/**
 * Nästa beslut för Syd i SAMMA giv, om budgivningen fortsätter med motorns bud
 * (facit läggs, övriga platser bjuder sina egna bud). `null` när auktionen tar
 * slut eller Syds nästa läge saknar tabellregel. Fortsättningen är inte bunden
 * till temat — den följer given dit den leder.
 */
export function fortsattGiv(giv: Traningsgiv): Traningsgiv | null {
  const history = [...giv.history, giv.facit]
  let vakt = 0
  while (!auctionComplete(history) && vakt++ < 40) {
    const seat = seatToAct(giv.deal.dealer, history.length)
    const { call, källa } = decideCallTraced(giv.deal, history, seat)
    if (seat === 'S') {
      if (!källa.startsWith('tabell:') || källa.includes('olagligt')) return null
      return { deal: giv.deal, history, facit: call }
    }
    history.push(call)
  }
  return null
}

// ---- Träna dina missar (bud i tävlingen där du avvek från motorn) ----------

/** Ett sparat läge ur en spelad giv där Syd bjöd något annat än motorn. */
export interface Traningsmiss {
  /** Unik nyckel (varifrån + vilket bud i ordningen) — för att inte spara dubbelt. */
  nyckel: string
  /** Läsbar källa: "Dagens MP% nr 93, giv 7". */
  kalla: string
  deal: Deal
  /** Buden som de föll vid bordet, fram till Syds tur. */
  history: ResolvedCall[]
  /** Det du bjöd den gången. */
  mittBud: Bid
}

/**
 * Första läget i en färdigbjuden giv där Syd avvek från motorns tabellbud.
 * Bara det FÖRSTA: senare avvikelser är följder av den första och säger inget
 * eget. `null` = du bjöd som motorn hela vägen (eller motorn saknade regel).
 */
export function forstaMissen(deal: Deal, history: ResolvedCall[], kalla: string): Traningsmiss | null {
  for (let i = 0; i < history.length; i++) {
    const c = history[i]
    if (c.seat !== 'S') continue
    const fore = history.slice(0, i)
    const { call, källa } = decideCallTraced(deal, fore, 'S')
    if (!källa.startsWith('tabell:') || källa.includes('olagligt')) continue
    if (call.bid !== c.bid) return { nyckel: `${kalla}#${i}`, kalla, deal, history: fore, mittBud: c.bid }
  }
  return null
}

/**
 * En sparad miss som träningsgiv — facit räknas om MOT DAGENS MOTOR, så en
 * regel som ändrats sedan dess ger dagens svar. `null` när läget inte längre
 * är en miss (motorn bjuder numera som du gjorde, eller saknar regel).
 */
export function missSomGiv(miss: Traningsmiss): Traningsgiv | null {
  const { call, källa } = decideCallTraced(miss.deal, miss.history, 'S')
  if (!källa.startsWith('tabell:') || källa.includes('olagligt')) return null
  if (call.bid === miss.mittBud) return null
  return { deal: miss.deal, history: miss.history, facit: call }
}

/** Lägg en ny miss först i kön (nyast först), utan dubbletter, högst `max`. */
export function laggTillMiss(ko: Traningsmiss[], ny: Traningsmiss, max = 40): Traningsmiss[] {
  return [ny, ...ko.filter((m) => m.nyckel !== ny.nyckel)].slice(0, max)
}

/** Pseudotemat för sparade missar (står inte i TRANINGSTEMAN — givarna kommer
 *  ur kön, inte ur slumpen). */
export const MISSTEMA: Traningstema = {
  id: 'missar',
  get titel() {
    return tx({ sv: 'Dina missar från tävlingen', en: 'Your misses from the tournament' })
  },
  get beskrivning() {
    return tx({ sv: 'Lägen där du bjöd annorlunda än rebidz. Öva tills de sitter.', en: 'Situations where you bid differently from rebidz. Practice until they stick.' })
  },
  get intro() {
    return tx({
      sv: 'Här samlas lägen ur dina tävlingsgivar där du valde ett annat bud än rebidz. Ett annat bud är inte alltid fel — men det är här systemet och din intuition går isär, så det är här det lönar sig att öva. Svarar du som rebidz försvinner läget ur listan.',
      en: 'This is where situations from your tournament deals collect when you chose a different bid from rebidz. A different bid is not always wrong — but this is where the system and your intuition part ways, so this is where practice pays off. Bid like rebidz and the situation drops off the list.',
    })
  },
  get paragraf() {
    return tx({ sv: '§4–§7 beroende på läget', en: '§4–§7 depending on the situation' })
  },
  passar: () => false,
}
