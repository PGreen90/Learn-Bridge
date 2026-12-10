// Katalogdelen "Så bjuder rebidz" (språkplanen etapp 3): systemet på EN sida,
// src/pages/SaBjuderRebidz.tsx. KÄLLAN är docs/budsystem.md — ändras en regel
// där som nämns här ska texten ändras på båda språken i samma veva.
// Regler som i sv.ts: hela meningar, nycklar på engelska. Engelskan följer
// docs/ordlista-en.md (§3 bridgeorden, §4 stilen).
//
// Listorna är objekt (inte arrayer) så att pseudospråket och reservspråket i
// katalog.ts kan gå igenom dem; sidan läser dem med Object.values i nyckelordning.

export const howRebidzBidsSv = {
  title: 'Så bjuder rebidz',
  intro:
    'Datorn bjuder 2 över 1 (2/1) — ett naturligt system med femkorts högfärg. Här är det du behöver veta för att förstå din partner från första given.',

  /** De fem sakerna en van klubbspelare behöver veta FÖRST. */
  differencesHeading: 'Fem saker som skiljer mot vanlig klubbstandard',
  differences: {
    twoOverOne: {
      rubrik: 'Ny färg på tvåläget är utgångskrav',
      text: 'Efter partnerns öppning 1♥ eller 1♠ lovar ett svar som 2♣ eller 2♦ öppningsstyrka, och budgivningen får inte stanna under utgång. Därför kan båda bjuda lugnt efteråt — ingen behöver hoppa för att visa styrka.',
    },
    oneNt: {
      rubrik: '1NT på en högfärgsöppning är brett: 6–11',
      text: 'Eftersom tvåläget kräver utgångsstyrka går alla svagare händer via 1NT — även inviter med tre trumf. Öppnaren passar bara med en jämn minimihand och bjuder annars vidare.',
    },
    majorRaises: {
      rubrik: 'Höjningarna i högfärg är konventionella',
      text: 'Med fyra trumf: 3♣ = 7–9, 3♦ = 10–12, hopp till 3 i färgen = spärr (Bergen). 2NT = utgångskrav med fyra trumf (Jacoby). Ett dubbelhopp i ny färg visar kortfärg och stöd (splinter).',
    },
    minorRaises: {
      rubrik: 'Lågfärgshöjningarna är omvända',
      text: '1♣–2♣ och 1♦–2♦ är starka (10+, krav) medan hoppet till tre är svagt och spärrande. Tvärtom mot vad många är vana vid.',
    },
    signals: {
      rubrik: 'Markeringarna',
      text: 'I motspel betyder ett högt kort "jag gillar färgen" och hög–låg visar jämnt antal. Första saket är Lavinthal: högt ber om den högre av de två andra färgerna. Utspelen är tredje/femte högsta från längd.',
    },
  },

  openingsHeading: 'Öppningsbuden',
  openings: {
    minors: { bud: '1♣ / 1♦', betyder: 'minst tre kort, 12+' },
    majors: { bud: '1♥ / 1♠', betyder: 'minst fem kort, 12+' },
    oneNt: { bud: '1NT', betyder: '15–17, balanserad' },
    twoClubs: { bud: '2♣', betyder: 'stark och konstgjord (krav)' },
    weakTwos: { bud: '2♦ / 2♥ / 2♠', betyder: 'svag tvåa: sex kort, 6–11' },
    twoNt: { bud: '2NT', betyder: '20–21, balanserad' },
    threeNt: { bud: '3NT', betyder: 'Gambling: en gående sjukorts lågfärg' },
    preempts: { bud: 'Tre- och fyraläget', betyder: 'spärr' },
  },
  openingsNote: 'Talen är honnörspoäng. En bra hand med lång färg kan öppna något lättare.',

  continuationsHeading: 'Det viktigaste i fortsättningen',
  continuations: {
    afterOneNt: {
      rubrik: 'Efter 1NT',
      rader: {
        staymanTransfers: '2♣ Stayman · 2♦ och 2♥ överföring till hjärter respektive spader',
        minorsTexas: '2♠ frågar efter lågfärgerna · 4♦ och 4♥ är överföring på fyraläget (Texas)',
        invite: '2NT inbjuder (8–9) · 3NT är slutbud',
      },
    },
    afterTwoNtTwoClubs: {
      rubrik: 'Efter 2NT och stark 2♣',
      rader: {
        puppet: '3♣ över 2NT frågar efter både fyr- och femkorts högfärg (Puppet Stayman)',
        twoClubs: '2♣–2♦ är ett väntebud; ett annat svar lovar 8+ och en egen femkortsfärg',
      },
    },
    slam: {
      rubrik: 'Slam',
      rader: {
        keycards: '4NT frågar efter fem nyckelkort — de fyra essen och trumfkungen (svaren i ordningen 1430)',
        controls: 'Kontrollbud (cue-bid) före essfrågan · 4♣ över sang är essfråga (Gerber)',
      },
    },
    competition: {
      rubrik: 'När motståndarna bjuder',
      rader: {
        doubles: 'Dubbling av en färgöppning är upplysande · negativa dubblingar efter inkliv',
        twoSuiters: 'Bud i motståndarnas färg och hopp till 2NT visar tvåfärgshänder (Michaels och ovanlig 2NT)',
        dont: 'Mot deras 1NT: DONT — dubbelt visar en enfärgshand, ett färgbud visar den färgen och en högre',
      },
    },
  },

  helpHeading: 'Du behöver inte kunna allt utantill',
  /** {fet} = tapBold i fetstil. */
  tapText: '{fet} vid bordet så förklaras vad det lovar — det gäller både partnerns och motståndarnas bud.',
  tapBold: 'Tryck på ett bud',
  /** {fet} = bidAidBold i fetstil. */
  bidAidText: '{fet} (⋮-menyn vid bordet) visar vad datorn själv hade bjudit med din hand.',
  bidAidBold: 'Budstödet',
  /** {lank} = länken till Budsystem (texten är t.nav.biddingSystem). */
  systemText: 'Hela systemet, paragraf för paragraf och med sökruta, finns under {lank}.',
  reportText: 'Tycker du att datorn bjöd fel? Rapportera given direkt från bordet — det tar tio sekunder och kräver inget konto.',
}

export const howRebidzBidsEn: typeof howRebidzBidsSv = {
  title: 'How rebidz Bids',
  intro:
    'The computer bids Two Over One (2/1) — a natural system with five-card majors. Here is what you need to know to understand your partner from the very first deal.',

  differencesHeading: 'Five things that differ from standard club bidding',
  differences: {
    twoOverOne: {
      rubrik: 'A new suit at the two level is game forcing',
      text: 'After partner opens 1♥ or 1♠, a response such as 2♣ or 2♦ promises opening values, and the auction may not stop below game. So both partners can take their time afterward — nobody needs to jump to show strength.',
    },
    oneNt: {
      rubrik: 'The 1NT response to a major is wide: 6–11',
      text: 'Since a two-level response is game forcing, every weaker hand goes through 1NT — even invitational hands with three trumps. Opener passes only with a balanced minimum and otherwise bids on.',
    },
    majorRaises: {
      rubrik: 'Major-suit raises are conventional',
      text: 'With four trumps: 3♣ = 7–9, 3♦ = 10–12, a jump to three of the major = preemptive (Bergen). 2NT = game forcing with four trumps (Jacoby 2NT). A double jump in a new suit shows shortness and support (splinter).',
    },
    minorRaises: {
      rubrik: 'Minor-suit raises are inverted',
      text: '1♣–2♣ and 1♦–2♦ are strong (10+, forcing), while the jump to three is weak and preemptive — the opposite of what many players are used to.',
    },
    signals: {
      rubrik: 'Signals',
      text: 'On defense, high encourages ("I like this suit") and high-low shows an even number. The first discard is Lavinthal: a high card asks for the higher of the other two suits. Leads are third and fifth best from length.',
    },
  },

  openingsHeading: 'Opening bids',
  openings: {
    minors: { bud: '1♣ / 1♦', betyder: 'at least three cards, 12+' },
    majors: { bud: '1♥ / 1♠', betyder: 'at least five cards, 12+' },
    oneNt: { bud: '1NT', betyder: '15–17, balanced' },
    twoClubs: { bud: '2♣', betyder: 'strong and artificial (forcing)' },
    weakTwos: { bud: '2♦ / 2♥ / 2♠', betyder: 'weak two: six cards, 6–11' },
    twoNt: { bud: '2NT', betyder: '20–21, balanced' },
    threeNt: { bud: '3NT', betyder: 'Gambling: a solid seven-card minor' },
    preempts: { bud: 'Three and four level', betyder: 'preemptive' },
  },
  openingsNote: 'The numbers are HCP. A good hand with a long suit may open slightly lighter.',

  continuationsHeading: 'The key continuations',
  continuations: {
    afterOneNt: {
      rubrik: 'After 1NT',
      rader: {
        staymanTransfers: '2♣ Stayman · 2♦ and 2♥ are transfers to hearts and spades',
        minorsTexas: '2♠ asks about the minors · 4♦ and 4♥ are four-level transfers (Texas)',
        invite: '2NT is invitational (8–9) · 3NT is to play',
      },
    },
    afterTwoNtTwoClubs: {
      rubrik: 'After 2NT and a strong 2♣',
      rader: {
        puppet: '3♣ over 2NT asks for both four- and five-card majors (Puppet Stayman)',
        twoClubs: '2♣–2♦ is a waiting bid; any other response promises 8+ and a five-card suit of its own',
      },
    },
    slam: {
      rubrik: 'Slam',
      rader: {
        keycards: '4NT asks for five keycards — the four aces and the trump king (responses 1430)',
        controls: 'Control bids (cuebids) before asking for keycards · 4♣ over notrump asks for aces (Gerber)',
      },
    },
    competition: {
      rubrik: 'When the opponents bid',
      rader: {
        doubles: 'A double of a suit opening is takeout · negative doubles after an overcall',
        twoSuiters: 'Bidding their suit and jumping to 2NT show two-suited hands (Michaels and Unusual 2NT)',
        dont: 'Against their 1NT: DONT — double shows a one-suiter, a suit bid shows that suit and a higher one',
      },
    },
  },

  helpHeading: "You don't need to know it all by heart",
  tapText: "{fet} at the table to see what it promises — partner's bids and the opponents' alike.",
  tapBold: 'Tap a bid',
  bidAidText: '{fet} (⋮ menu at the table) shows what the computer itself would have bid with your hand.',
  bidAidBold: 'Bidding aid',
  systemText: 'The whole system, section by section and with a search box, is under {lank}.',
  reportText: 'Think the computer bid wrong? Report the deal right from the table — it takes ten seconds and no account is needed.',
}
