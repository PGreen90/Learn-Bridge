// Katalogdelen "Juridiken" (språkplanen etapp 6): integritetspolicyn och
// användarvillkoren. ÄGAREN GODKÄNNER texten på båda språken — ändra inte utan
// att stämma av, och spegla besluten i docs/beslut-b-plan.md.
// Platshållare: {kontakt} = e-postlänken, {lank} = länken till policyn.

export const legalSv = {
  privacy: {
    title: 'Integritetspolicy',
    intro:
      'Så här hanterar rebidz dina personuppgifter. Vi samlar in så lite som möjligt och säljer aldrig dina uppgifter.',
    updated: 'Senast uppdaterad: 2026-12-17',
    whoTitle: 'Vem ansvarar',
    who: 'rebidz är ett litet, ideellt bridgeprojekt. Den som ansvarar för dina uppgifter (personuppgiftsansvarig) nås på {kontakt}.',
    dataTitle: 'Vilka uppgifter vi samlar in',
    dataLead: 'Bara det som behövs för att du ska kunna ha ett konto och tävla:',
    dataEmail: 'din e-postadress (för inloggning och viktiga meddelanden),',
    dataName: 'ditt visningsnamn (syns för andra spelare — din e-post gör det aldrig),',
    dataAge: 'att du bekräftat att du är minst 13 år,',
    dataLanguage: 'ditt valda språk (svenska eller engelska), så att appen och e-posten får rätt språk,',
    dataResults: 'dina spelresultat (givar du spelat, poäng, tävlingsresultat).',
    dataNothingElse:
      'Inget annat. Vi frågar aldrig efter födelsedatum, adress eller liknande. Ditt lösenord ser vi aldrig i klartext — det sköts krypterat av vår leverantör.',
    reportsTitle: 'Felrapporter och synpunkter',
    reports1:
      'Du kan rapportera fel och lämna förslag utan konto. Det du skickar är texten du själv skriver och — för en felrapport — given du spelade (korten, buden och sticken). Är du inloggad följer ditt spelnamn med, så att vi vet vem som rapporterat; din e-post följer aldrig med. Är du inte inloggad skickas rapporten utan avsändare.',
    reports2:
      'Rapporterna sparas i projektets ärendelista, som är öppen att läsa för vem som helst — även spelnamnet syns där. Skriv därför inget personligt i dem. För att stoppa missbruk räknar vi hur många rapporter som kommer från samma nätverksadress under ett dygn. Adressen sparas aldrig i läsbar form — bara som ett engångsmärke som byts varje dag och inte går att räkna tillbaka till dig.',
    whyTitle: 'Varför vi behandlar uppgifterna',
    why: 'För att du ska kunna skapa ett konto, logga in, spela de dagliga tävlingarna och synas på topplistor. Den lagliga grunden är att uppfylla vårt avtal med dig (att tillhandahålla tjänsten) samt ditt samtycke som du ger vid registreringen.',
    whereTitle: 'Var uppgifterna lagras',
    where:
      'Hos vår databasleverantör Supabase, i EU (region Stockholm). Vi har ett personuppgiftsbiträdesavtal (DPA) med dem. Viss teknisk behandling (t.ex. support och loggar) kan ske hos underleverantörer utanför EU — då skyddad av EU:s standardavtalsklausuler (SCC). Uppgifterna lämnar aldrig den skyddsnivån.',
    howLongTitle: 'Hur länge vi sparar',
    howLong:
      'Så länge du har ett konto. Raderar du kontot raderas {allt} — dina uppgifter och dina resultat tas bort. (Se dina rättigheter nedan.)',
    howLongAll: 'allt',
    rightsTitle: 'Dina rättigheter',
    rightsLead: 'Du har rätt att:',
    rightsAccess: 'få veta vilka uppgifter vi har om dig,',
    rightsRectify: 'rätta felaktiga uppgifter,',
    rightsErase: 'radera ditt konto och all din data (”rätten att bli glömd”),',
    rightsPortability: 'få ut din data i ett vanligt filformat (dataportabilitet).',
    rightsHow:
      'Du kan själv {radera} och {exportera} direkt inne i appen, under Mitt konto. Har du andra frågor, hör av dig till {kontakt}. Du har också rätt att klaga hos Integritetsskyddsmyndigheten (IMY).',
    rightsDelete: 'radera ditt konto',
    rightsExport: 'exportera din data',
    cookiesTitle: 'Cookies och spårning',
    cookies:
      'Vi använder bara nödvändig lagring i din webbläsare för att hålla dig inloggad. Ingen tredjepartsanalys, ingen spårning och inga annonser — därför behöver vi heller ingen cookiebanner.',
    ageTitle: 'Åldersgräns',
    age: 'Tjänsten kräver att du är minst 13 år. Vi samlar inte in något födelsedatum.',
    incidentTitle: 'Om något går fel',
    incident:
      'Skulle en säkerhetsincident inträffa som rör dina uppgifter anmäler vi allvarliga intrång till Integritetsskyddsmyndigheten (IMY) inom 72 timmar och informerar dig när lagen kräver det.',
    changesTitle: 'Ändringar',
    changes:
      'Policyn kan behöva uppdateras. Väsentliga ändringar meddelar vi, och datumet högst upp visar när den senast ändrades.',
  },
  terms: {
    title: 'Användarvillkor',
    intro: 'De enkla reglerna för att använda rebidz. Genom att skapa ett konto godkänner du dem.',
    updated: 'Senast uppdaterad: 2026-08-10',
    serviceTitle: 'Om tjänsten',
    service:
      'rebidz är en gratis webbapp för att spela och lära sig bridge. Det är ett litet hobbyprojekt som tillhandahålls i befintligt skick, efter bästa förmåga.',
    accountTitle: 'Ditt konto',
    account:
      'Du ansvarar för ditt lösenord och för det som sker på ditt konto. Håll uppgifterna för dig själv. Du måste vara minst 13 år för att skapa ett konto.',
    nameTitle: 'Visningsnamn',
    name: 'Ditt visningsnamn ska följa reglerna (4–10 tecken, bokstäver, siffror, _ och -) och får inte vara stötande, vilseledande eller utge sig för att vara någon annan. Namnet är låst när du valt det. Vi förbehåller oss rätten att ändra eller spärra ett visningsnamn som bryter mot reglerna.',
    fairTitle: 'Spela schysst',
    fair: 'Fuska inte, försök inte manipulera resultat eller störa tjänsten eller andra spelare. Dina resultat och ditt visningsnamn kan visas på topplistor.',
    liabilityTitle: 'Ansvarsbegränsning',
    liability:
      'Tjänsten kan ha avbrott, fel eller ändras över tid, och vi kan inte lova att den alltid är tillgänglig eller felfri. Så långt lagen tillåter ansvarar vi inte för förluster som följer av att du använder tjänsten.',
    endTitle: 'Avsluta',
    end: 'Du kan när som helst radera ditt konto under Mitt konto — då tas allt bort. Vi kan stänga av konton som bryter mot dessa villkor.',
    dataTitle: 'Personuppgifter',
    data: 'Hur vi hanterar dina uppgifter beskrivs i {lank}.',
    dataLink: 'integritetspolicyn',
    changesTitle: 'Ändringar och kontakt',
    changes: 'Villkoren kan uppdateras; datumet högst upp visar när. Frågor? Hör av dig till {kontakt}.',
  },
}

export const legalEn: typeof legalSv = {
  privacy: {
    title: 'Privacy policy',
    intro:
      'How rebidz handles your personal data. We collect as little as possible and never sell your data.',
    updated: 'Last updated: 2026-12-17',
    whoTitle: 'Who is responsible',
    who: 'rebidz is a small, non-profit bridge project. The person responsible for your data (the data controller) can be reached at {kontakt}.',
    dataTitle: 'What data we collect',
    dataLead: 'Only what is needed for you to have an account and compete:',
    dataEmail: 'your email address (for logging in and important messages),',
    dataName: 'your display name (visible to other players — your email never is),',
    dataAge: 'that you have confirmed you are at least 13 years old,',
    dataLanguage: 'your chosen language (Swedish or English), so the app and emails use the right language,',
    dataResults: 'your playing results (deals you have played, scores, tournament results).',
    dataNothingElse:
      'Nothing else. We never ask for your date of birth, address or the like. We never see your password in plain text — it is handled, encrypted, by our provider.',
    reportsTitle: 'Bug reports and feedback',
    reports1:
      'You can report bugs and send suggestions without an account. What you send is the text you write yourself and — for a bug report — the deal you played (the cards, the bids and the tricks). If you are logged in, your player name is included so that we know who reported; your email is never included. If you are not logged in, the report is sent without a sender.',
    reports2:
      "The reports are stored in the project's issue list, which anyone can read — the player name is visible there too. So don't write anything personal in them. To stop abuse we count how many reports come from the same network address within a day. The address is never stored in readable form — only as a one-time token that changes every day and cannot be traced back to you.",
    whyTitle: 'Why we process the data',
    why: 'So that you can create an account, log in, play the daily tournaments and appear on leaderboards. The legal basis is performing our agreement with you (providing the service) and the consent you give when you sign up.',
    whereTitle: 'Where the data is stored',
    where:
      'With our database provider Supabase, in the EU (Stockholm region). We have a data processing agreement (DPA) with them. Some technical processing (e.g. support and logs) may take place at subcontractors outside the EU — then protected by the EU Standard Contractual Clauses (SCC). The data never leaves that level of protection.',
    howLongTitle: 'How long we keep it',
    howLong:
      'For as long as you have an account. If you delete your account, {allt} is deleted — your data and your results are removed. (See your rights below.)',
    howLongAll: 'everything',
    rightsTitle: 'Your rights',
    rightsLead: 'You have the right to:',
    rightsAccess: 'know what data we hold about you,',
    rightsRectify: 'correct inaccurate data,',
    rightsErase: 'delete your account and all your data (“the right to be forgotten”),',
    rightsPortability: 'get your data in a common file format (data portability).',
    rightsHow:
      'You can {radera} and {exportera} yourself, right in the app under My account. For other questions, contact {kontakt}. You also have the right to lodge a complaint with the Swedish Authority for Privacy Protection (IMY).',
    rightsDelete: 'delete your account',
    rightsExport: 'export your data',
    cookiesTitle: 'Cookies and tracking',
    cookies:
      'We only use the browser storage that is needed to keep you logged in. No third-party analytics, no tracking and no ads — which is also why we need no cookie banner.',
    ageTitle: 'Age limit',
    age: 'The service requires you to be at least 13 years old. We do not collect any date of birth.',
    incidentTitle: 'If something goes wrong',
    incident:
      'Should a security incident affecting your data occur, we report serious breaches to the Swedish Authority for Privacy Protection (IMY) within 72 hours and inform you when the law requires it.',
    changesTitle: 'Changes',
    changes:
      'This policy may need to be updated. We announce significant changes, and the date at the top shows when it was last changed.',
  },
  terms: {
    title: 'Terms of use',
    intro: 'The simple rules for using rebidz. By creating an account you accept them.',
    updated: 'Last updated: 2026-08-10',
    serviceTitle: 'About the service',
    service:
      'rebidz is a free web app for playing and learning bridge. It is a small hobby project provided as is, to the best of our ability.',
    accountTitle: 'Your account',
    account:
      'You are responsible for your password and for what happens on your account. Keep your login details to yourself. You must be at least 13 years old to create an account.',
    nameTitle: 'Display name',
    name: 'Your display name must follow the rules (4–10 characters: letters, digits, _ and -) and must not be offensive, misleading or impersonate someone else. The name is locked once chosen. We reserve the right to change or block a display name that breaks the rules.',
    fairTitle: 'Play fair',
    fair: "Don't cheat, and don't try to manipulate results or disrupt the service or other players. Your results and your display name may be shown on leaderboards.",
    liabilityTitle: 'Limitation of liability',
    liability:
      'The service may have outages or errors or change over time, and we cannot promise that it is always available or error-free. To the extent permitted by law, we are not liable for losses resulting from your use of the service.',
    endTitle: 'Closing your account',
    end: 'You can delete your account at any time under My account — everything is then removed. We may suspend accounts that break these terms.',
    dataTitle: 'Personal data',
    data: 'How we handle your data is described in the {lank}.',
    dataLink: 'privacy policy',
    changesTitle: 'Changes and contact',
    changes: 'These terms may be updated; the date at the top shows when. Questions? Contact {kontakt}.',
  },
}
