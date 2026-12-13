/**
 * Dutch (Belgian) copy. This file is the reference: every other language must
 * have exactly the same keys and the same {placeholders} (checked by the type
 * system and by i18n.test.ts).
 *
 * Factual sentences cite their fact id from src/data/facts.ts in a comment.
 */
export const nl = {
  meta: {
    /** Set to true once the owner has reviewed this language. */
    reviewed: false,
    htmlLang: 'nl-BE',
    name: 'Nederlands',
    siteName: 'DNS-petitie',
    // fact: cf-cutoff
    title: 'Op 2 januari verdwijnt een telefoonboek van het internet uit België',
    description:
      'Websites en apps die niet meer laden door een gerechtelijk bevel. Een burgerinitiatief vraagt de Kamer om de regels te veranderen.',
  },
  nav: {
    skip: 'Naar de inhoud',
    language: 'Taal',
    home: 'Campagne',
  },
  hero: {
    // fact: cf-cutoff
    title: 'Op 2 januari verdwijnt een van de telefoonboeken van het internet uit België.',
    // fact: cf-cutoff, cf-court-order, cisco-cutoff
    lead: 'Voor je een website of app opent, zoekt je toestel eerst het adres op in een soort telefoonboek. Na een gerechtelijk bevel stopt het telefoonboek van Cloudflare (1.1.1.1) in België: wie het gebruikt, ziet websites en apps niet meer laden. Dat van Cisco (OpenDNS) stopt al op 17 december. Wij vragen de Kamer om de regels te veranderen.',
    // fact: cf-cutoff
    lookupCaption: 'Met het telefoonboek van Cloudflare, vanaf 2 januari',
    lookupRows: [
      { name: 'websites', result: 'laden niet' },
      { name: 'apps', result: 'laden niet' },
    ],
    ctaPrelaunch: 'Laat me weten wanneer de petitie opent',
    // fact: petition-filed, platform-review
    notePrelaunch:
      'De petitie is op 11 december 2026 bij de Kamer ingediend. De Kamer kijkt eerst na of ze aan de voorwaarden voldoet, in principe binnen een twintigtal dagen, voor ze gepubliceerd wordt. We laten je weten wanneer je kan tekenen.',
    ctaLive: 'Teken op de website van de Kamer',
    // fact: platform-login
    noteLive: 'Je meldt je daar aan met itsme of je eID. Wij zien je gegevens nooit.',
    // fact: cf-cutoff
    countdownStatic: 'Het telefoonboek van Cloudflare stopt in België op 2 januari 2027.',
    countdownMany: 'Nog {n} dagen tot 2 januari.',
    countdownOne: 'Nog 1 dag tot 2 januari.',
    countdownToday: 'Vandaag is het 2 januari.',
    // fact: cf-cutoff
    countdownAfter:
      'Sinds 2 januari is het telefoonboek van Cloudflare niet meer bereikbaar in België.',
  },
  what: {
    title: 'Wat is er aan de hand?',
    paragraphs: [
      'Telkens als je een website of app opent, vraagt je toestel eerst aan een telefoonboek waar die te vinden is. Zo’n telefoonboek heet een DNS-dienst. Je internetprovider heeft er een, en er bestaan ook openbare, zoals 1.1.1.1 van Cloudflare.',
      // fact: cf-court-order, cf-penalty
      'Op vraag van rechthebbenden heeft een Brusselse rechtbank drie uitgevers van zulke telefoonboeken, Cloudflare, Google en Cisco, bevolen om bepaalde websites eruit te schrappen. Het gaat om websites die van piraterij beschuldigd worden. Wie het bevel niet uitvoert, riskeert een dwangsom van 100.000 euro per dag.',
      // fact: cf-ex-parte, cf-cutoff
      'Volgens Cloudflare werd het bevel in maart 2025 gegeven zonder dat Cloudflare gehoord werd. Het is in beroep gegaan, maar de dwangsommen beginnen al in januari, voor dat beroep behandeld wordt. Daarom stopt Cloudflare op 2 januari 2027 met zijn telefoonboek in België.',
      // fact: cisco-cutoff, cisco-appeal
      'Ook Cisco stopt. Volgens Cisco is zijn telefoonboek OpenDNS vanaf 17 december 2026 niet meer beschikbaar in België, door een Belgisch gerechtelijk bevel om bepaalde websites te blokkeren. Cisco is eveneens in beroep gegaan.',
    ],
  },
  stance: {
    title: 'Waarom dit iedereen aangaat',
    // fact: cf-cutoff
    text: 'Piraterij bestrijden is legitiem. Maar je pakt een paar websites niet aan door iedereen zijn telefoonboek af te nemen. Wie 1.1.1.1 gebruikt, verliest op 2 januari niet alleen die websites: websites en apps laden dan helemaal niet meer.',
  },
  why: {
    title: 'Wie wordt getroffen?',
    paragraphs: [
      // fact: cf-users
      'Volgens Cloudflare gebruiken gezinnen, overheidsdiensten, ziekenhuizen, universiteiten, banken en Europese instellingen in België zijn telefoonboek.',
      // fact: cf-devices
      'Cloudflare waarschuwt ook dat sommige toestellen waarin 1.1.1.1 vast ingesteld is, kunnen stoppen met werken. En mensen vlak bij de Belgische grens kunnen per vergissing als ‘in België’ herkend worden.',
    ],
  },
  asks: {
    title: 'Wat vragen we aan de Kamer?',
    intro:
      'Pak de overtreders aan, niet het telefoonboek. De petitie vraagt de Kamer om de regels voor blokkeringsbevelen te veranderen. Een rechterlijke beslissing ongedaan maken kan het parlement niet, en dat vragen we ook niet.',
    items: [
      {
        title: 'Viseer de websites, niet het telefoonboek.',
        text: 'Geen blokkeringsbevelen meer tegen algemene DNS-diensten zoals 1.1.1.1. Maatregelen moeten gericht en evenredig zijn.',
      },
      {
        title: 'Eerst luisteren, dan beboeten.',
        text: 'Geen dwangsommen voordat een rechter de getroffen dienst gehoord heeft.',
      },
      {
        title: 'Open kaart spelen.',
        text: 'Openbare lijsten van geblokkeerde websites, onafhankelijk toezicht en een klachtenprocedure voor websites die ten onrechte geblokkeerd worden.',
      },
    ],
    note: 'Dit zijn de vragen in gewone taal. De tekst die bij de Kamer ingediend is, vraagt hetzelfde, in meer detail.',
  },
  threshold: {
    title: 'Wanneer moet de Kamer luisteren?',
    // fact: law-threshold
    text: 'Bij 25.000 handtekeningen moet de Kamer de indiener horen. Tekenen kan vanaf 16 jaar, als je in België woont. Per gewest zijn er minstens zoveel handtekeningen nodig:',
    regions: {
      flanders: 'Vlaams Gewest',
      wallonia: 'Waals Gewest',
      brussels: 'Brussels Hoofdstedelijk Gewest',
    },
    total: 'Totaal',
    // fact: law-abroad
    abroad:
      'Belgen die bij een Belgisch consulaat in het buitenland ingeschreven zijn, tellen ook mee.',
  },
  counter: {
    title: 'Handtekeningen tot nu toe',
    of: '{n} van {total}',
    updated:
      'Met de hand bijgewerkt op {date}. Het officiële aantal staat op de website van de Kamer.',
  },
  sign: {
    title: 'Hoe teken je?',
    introPrelaunch:
      'Zodra de petitie open is, duurt tekenen enkele minuten. Je tekent op de website van de Kamer, nooit op deze site.',
    introLive:
      'Tekenen duurt enkele minuten. Je tekent op de website van de Kamer, nooit op deze site.',
    // fact: platform-login
    steps: [
      'Tik op de knop ‘Teken op de website van de Kamer’. Je komt op de pagina van de petitie.',
      'Tik op aanmelden. Je gaat naar CSAM, de federale aanmeldingsdienst, waar je kiest voor itsme of je eID-kaartlezer.',
      'Keur de aanmelding goed in de itsme-app en keer terug naar de petitie. Teken je voor het eerst, dan vul je eerst een kort profiel in.',
      'Bevestig je steun aan de petitie.',
    ],
    lost: 'Kom je na het aanmelden niet terug op de petitie? Open de link dan opnieuw.',
  },
  dns: {
    title: 'Ben jij getroffen?',
    // fact: cf-check
    intro:
      'Controleer het in tien seconden, op elk toestel en elk wifi-netwerk dat je gebruikt: open de testpagina van Cloudflare en kijk naar de regel ‘Connected to 1.1.1.1’.',
    button: 'Open de testpagina van Cloudflare',
    yes: 'Je gebruikt het telefoonboek van Cloudflare. Pas je instellingen aan vóór 2 januari.',
    no: 'Dit toestel gebruikt het niet, op dit netwerk. Hier hoef je niets te doen.',
    // fact: cisco-cutoff
    opendns:
      'Gebruik je OpenDNS van Cisco? Dat werkt in België niet meer vanaf 17 december. De testpagina hierboven ziet dat niet: kijk in je instellingen, en staat OpenDNS daar, volg dan ook de stappen hieronder.',
    switchTitle: 'Zo los je het op',
    switchSteps: [
      'Zet de DNS-instelling van je router, computer en smartphone op ‘automatisch’, of verwijder 1.1.1.1 of de adressen van OpenDNS als ze daar ingevuld staan.',
      'Weet je niet hoe? Vraag het aan wie je internet geïnstalleerd heeft, of zoek op ‘DNS wijzigen’ met de naam van je toestel.',
      'Op het werk of op school? Vraag het aan je IT-dienst.',
    ],
  },
  share: {
    title: 'Deel deze pagina',
    intro: 'Stuur ze naar wie 1.1.1.1 zou kunnen gebruiken. Elke knop opent je eigen app.',
    // fact: cf-cutoff, petition-filed
    messagePrelaunch:
      'Op 2 januari verdwijnt het telefoonboek van Cloudflare (1.1.1.1) uit België: wie het gebruikt, ziet websites en apps niet meer laden. Een petitie bij de Kamer vraagt om de regels te veranderen:',
    messageLive:
      'Teken de petitie aan de Kamer: pak de overtreders aan, niet het telefoonboek van het internet.',
    emailSubject: 'Op 2 januari verdwijnt een telefoonboek van het internet uit België',
    email: 'E-mail',
    copyLink: 'Kopieer de link',
    copied: 'Gekopieerd',
    messageLabel: 'Voor Signal, Mastodon of elders: kopieer dit bericht.',
    copyMessage: 'Kopieer het bericht',
  },
  signup: {
    title: 'Blijf op de hoogte',
    introPrelaunch:
      'We mailen je zodra de petitie open is, en op belangrijke momenten van de campagne.',
    introLive: 'We mailen je op belangrijke momenten van de campagne.',
    notSignature:
      'Campagne-updates, geen handtekening. Alleen een handtekening op de website van de Kamer telt.',
    email: 'E-mailadres',
    region: 'Gewest (niet verplicht)',
    regions: {
      none: 'Zeg ik liever niet',
      flanders: 'Vlaanderen',
      wallonia: 'Wallonië',
      brussels: 'Brussel',
      abroad: 'Buitenland',
    },
    consent: 'Ik wil e-mails over deze campagne ontvangen. Ik kan me altijd uitschrijven.',
    privacy: 'Lees de privacyverklaring',
    submit: 'Hou me op de hoogte',
    after: 'Daarna krijg je een e-mail. Klik op de knop erin: pas dan ben je ingeschreven.',
    honeypot: 'Laat dit veld leeg',
  },
  faq: {
    title: 'Vragen',
    items: [
      {
        q: 'Verdedigt deze campagne piraterij?',
        a: 'Nee. Piraterij bestrijden is legitiem. Wij hebben bezwaar tegen de methode: een telefoonboek dat iedereen gebruikt, laten verdwijnen om enkele websites te raken.',
      },
      {
        q: 'Heeft de rechtbank het telefoonboek verboden?',
        // fact: cf-court-order, cf-penalty, cf-cutoff, cisco-cutoff
        a: 'Nee. Ze heeft Cloudflare, Google en Cisco bevolen om bepaalde websites uit hun telefoonboek te schrappen, op straffe van 100.000 euro per dag. Cloudflare stopt daarop met zijn telefoonboek in België, en Cisco met OpenDNS. Voor wie ze gebruikt, komt dat neer op hetzelfde.',
      },
      {
        q: 'Wie zit achter deze site?',
        a: 'Een onafhankelijk burgerinitiatief van {name}, die de Belgische nationaliteit heeft en in Spanje woont. Deze site heeft geen band met de Kamer, de overheid, Cloudflare of een ander bedrijf. De broncode is openbaar.',
      },
      {
        q: 'Ik heb geen itsme.',
        // fact: platform-login, platform-paper
        a: 'Je kan je ook aanmelden met je eID en een kaartlezer. De Kamer heeft ook papieren formulieren; papieren en online handtekeningen worden samengeteld.',
      },
      {
        q: 'Ik woon in het buitenland.',
        // fact: law-abroad
        a: 'Ben je Belg, minstens 16 jaar en ingeschreven bij een Belgisch consulaat, dan kan je de petitie steunen. Je telt mee voor het gewest van de gemeente waar je op de kiezerslijst staat.',
      },
      {
        q: 'Ik ben geen Belg.',
        // fact: law-threshold
        a: 'Woon je in België en ben je minstens 16? Dan telt je handtekening mee, wat je nationaliteit ook is. Woon je niet in België, dan kan je helpen door deze pagina te delen.',
      },
      {
        q: 'Gebeurt dit alleen in België?',
        // fact: quad9-france
        a: 'Nee. Quad9, een Zwitserse non-profit DNS-dienst, kondigde aan dat het vanaf 24 november 2026 geen gebruikers in Frankrijk meer bedient, na een bevel van een Parijse rechtbank op vraag van een rechthebbende.',
      },
      {
        q: 'Wat is DNS precies? (de technische uitleg)',
        // fact: cf-court-order, cf-cutoff, cisco-cutoff
        a: 'DNS (Domain Name System) vertaalt domeinnamen zoals dnspetition.be naar de IP-adressen waarmee toestellen verbinding maken. Een DNS-resolver doet die opzoeking voor je toestel; 1.1.1.1 is de openbare resolver van Cloudflare. Het bevel verplicht Cloudflare, Google en Cisco om de websites uit het bevel te blokkeren via hun openbare resolvers. Vanaf 2 januari 2027 beantwoordt 1.1.1.1 geen verzoeken meer van IP-adressen die in België gelokaliseerd worden en krijgen gebruikers een DNS-fout. Volgens Cisco is OpenDNS vanaf 17 december 2026 niet meer beschikbaar voor gebruikers in België.',
      },
    ],
  },
  footer: {
    runBy:
      'Een onafhankelijk burgerinitiatief van {name}. Geen band met de Kamer, de overheid, Cloudflare of Cisco.',
    contact: 'Contact',
    privacy: 'Privacy',
    sources: 'Bronnen',
    code: 'Broncode',
  },
  pages: {
    checkInbox: {
      title: 'Nog één stap: bevestig je e-mailadres',
      notYet: 'Je bent nog niet ingeschreven.',
      steps: [
        'Open de e-mail van {sender}. Het onderwerp is “{subject}”.',
        'Klik in die e-mail op de knop “{button}”. Pas dan ben je ingeschreven.',
      ],
      why: 'Zo weten we zeker dat het adres van jou is.',
      noEmail:
        'Geen e-mail na een paar minuten? Kijk bij je spam of ongewenste e-mail. Nog altijd niets? Schrijf je opnieuw in, als het kan met een ander e-mailadres.',
    },
    confirmed: {
      title: 'Je inschrijving is bevestigd',
      text: 'Bedankt. We mailen je wanneer de petitie open is. Uitschrijven kan via de link onderaan elke e-mail.',
    },
    error: {
      title: 'Je inschrijving is niet gelukt',
      reasons: {
        consent: 'Vink het vakje aan om e-mails te ontvangen, en probeer opnieuw.',
        email: 'Dat e-mailadres lijkt niet te kloppen. Controleer het en probeer opnieuw.',
        rate: 'Te veel pogingen kort na elkaar. Probeer het over tien minuten opnieuw.',
        origin: 'Het formulier kwam niet van deze site. Probeer opnieuw vanaf de campagnepagina.',
        server: 'Het versturen is mislukt. Probeer het later opnieuw.',
        link: 'Deze bevestigingslink werkt niet of niet meer. Schrijf je opnieuw in: je krijgt dan een nieuwe link.',
      },
      retry: 'Opnieuw proberen',
    },
    back: 'Terug naar de campagne',
    notFound: {
      title: 'Deze pagina bestaat niet',
      text: 'Controleer het adres, of ga terug naar de campagne.',
    },
    contact: {
      title: 'Contact',
      text: 'Vragen, een fout op de site, of wil je organisatie de campagne steunen? Mail naar {email}.',
      who: 'Deze site is een onafhankelijk burgerinitiatief van {name}. Ze heeft geen band met de Kamer van volksvertegenwoordigers, de Belgische overheid, Cloudflare of een ander bedrijf.',
      code: 'De broncode van deze site is openbaar:',
    },
    sources: {
      title: 'Bronnen',
      intro:
        'Elke feitelijke bewering op deze site komt uit een van deze bronnen. Naast elke bewering staat de datum waarop we de bron gecontroleerd hebben.',
      checked: 'gecontroleerd op {date}',
      notPublic: 'nog niet openbaar: de Kamer publiceert ze na haar controle',
      unchecked: 'nog te controleren',
      claims: {
        'cf-cutoff':
          'Vanaf 2 januari 2027 beantwoordt Cloudflare geen 1.1.1.1-verzoeken meer van IP-adressen die in België gelokaliseerd worden. Getroffen gebruikers krijgen een DNS-fout, zodat websites en apps niet laden.',
        'cf-court-order':
          'De oorzaak is een bevel van de Franstalige ondernemingsrechtbank van Brussel, gevraagd door de rechthebbenden DAZN en The 12th Player. Het beveelt Cloudflare, Google en Cisco om vermeend inbreukmakende websites te blokkeren via hun openbare DNS-resolvers.',
        'cf-penalty': 'De dwangsom bij niet-naleving bedraagt 100.000 euro per dag.',
        'cf-ex-parte':
          'Het bevel werd in maart 2025 uitgevaardigd zonder dat Cloudflare gehoord werd. Cloudflare is in beroep gegaan. De dwangsommen beginnen in januari 2027, voor het beroep behandeld wordt.',
        'cf-users':
          'Volgens Cloudflare zijn er onder de gebruikers van 1.1.1.1 in België gezinnen, overheidsdiensten, ziekenhuizen, universiteiten, banken en Europese instellingen.',
        'cf-devices':
          'Volgens Cloudflare kunnen sommige toestellen met vastgelegde DNS-instellingen stoppen met werken, en kunnen fouten in de geolocatie gebruikers vlak bij de Belgische grens treffen.',
        'cf-check':
          'Op one.one.one.one/help kan iedereen nagaan of hij of zij ‘Connected to 1.1.1.1’ is.',
        'law-threshold':
          'De indiener heeft het recht om door de Kamer gehoord te worden als de petitie 25.000 handtekeningen heeft van mensen van minstens 16 jaar met domicilie in België: minstens 14.500 in het Vlaams Gewest, 8.000 in het Waals Gewest en 2.500 in het Brussels Hoofdstedelijk Gewest (art. 4).',
        'law-conditions':
          'De petitie moet een concrete vraag stellen, in overeenstemming zijn met het Europees Verdrag voor de Rechten van de Mens en onder de federale bevoegdheid vallen (art. 4).',
        'law-abroad':
          'Belgen van minstens 16 jaar die bij een Belgisch consulaat in het buitenland ingeschreven zijn, kunnen een petitie steunen. Ze tellen mee voor het gewest van de gemeente waar ze op de kiezerslijst staan (art. 4/1).',
        'platform-login':
          'Online tekenen gebeurt op het platform van de Kamer, na een elektronische aanmelding via CSAM, met itsme of een eID-kaartlezer.',
        'platform-paper':
          'Papieren en online handtekeningen kunnen gecombineerd worden. Handtekeningen mogen tot twee jaar lang verzameld worden.',
        'platform-review':
          'De Kamer gaat eerst na of een petitie ontvankelijk is en publiceert ze pas daarna. Ze deelt haar beslissing in principe binnen ongeveer 20 dagen mee.',
        'platform-languages':
          'Het petitieplatform van de Kamer bestaat in het Nederlands, het Frans en het Duits.',
        'petition-filed':
          'Deze petitie werd op 11 december 2026 ingediend op het platform van de Kamer, in het Frans, Nederlands en Duits, met een vraag om gehoord te worden.',
        'cisco-cutoff':
          'Cisco meldt dat zijn DNS-dienst OpenDNS vanaf 17 december 2026 niet meer beschikbaar is voor gebruikers in België, door een gerechtelijk bevel in België dat blokkeringsmaatregelen oplegt om de toegang tot bepaalde domeinen te verhinderen.',
        'cisco-appeal': 'Cisco is tegen die beslissing in beroep gegaan; de procedure loopt nog.',
        'quad9-france':
          'Quad9, een Zwitserse non-profit DNS-resolver, kondigde aan dat het vanaf 24 november 2026 geen gebruikers in Frankrijk meer bedient, na een bevel van een Parijse rechtbank op vraag van beIN Sports.',
      },
    },
    privacy: {
      title: 'Privacyverklaring',
      sections: [
        {
          title: 'Wie is verantwoordelijk?',
          text: '{name}, als privépersoon. Contact: {email}.',
        },
        {
          title: 'Welke gegevens?',
          text: 'Als je je inschrijft: je e-mailadres, je taal en, als je dat kiest, je gewest. Niets anders. Je handtekening op de petitie zien wij nooit: die zet je op de website van de Kamer.',
        },
        {
          title: 'Waarom?',
          text: 'Om je e-mails over deze campagne te sturen. Omdat steun voor een petitie een politieke mening kan tonen, vragen we je uitdrukkelijke toestemming (artikel 6.1.a en 9.2.a van de AVG). Je bevestigt je inschrijving via een link in een e-mail.',
        },
        {
          title: 'Wie verwerkt ze voor ons?',
          text: '{mailProcessor} beheert de mailinglijst en verstuurt de e-mails. De bevestigingsmail bevat een onzichtbare afbeelding en volglinks van Brevo: Brevo telt openingen en klikken anoniem, zonder ze aan je adres te koppelen. Onder de knop staat de link ook voluit; wie die kopieert, wordt niet geteld. In de campagnemails zetten we dat volgen uit. {hostProcessor} host deze site. Met beide is een verwerkersovereenkomst gesloten. Je gegevens blijven in de Europese Unie.',
        },
        {
          title: 'Hoe lang?',
          text: 'Tot je je uitschrijft, en uiterlijk drie maanden na het einde van de campagne. Dan wissen we de lijst.',
        },
        {
          title: 'Wat gebeurt er als je de site bezoekt?',
          text: 'Geen cookies, geen trackers, geen advertenties en geen externe lettertypes. De server houdt een technisch logboek met ingekorte IP-adressen bij, dat na 14 dagen gewist wordt.',
        },
        {
          title: 'Je rechten',
          text: 'Je kan je gegevens inzien, laten verbeteren of laten wissen, en je toestemming altijd intrekken via de uitschrijflink of door te mailen naar {email}. Je kan ook klacht indienen bij de Gegevensbeschermingsautoriteit (www.gegevensbeschermingsautoriteit.be).',
        },
      ],
    },
  },
};

export type Dict = typeof nl;
