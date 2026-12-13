import type { Dict } from './nl.ts';

/**
 * French (Belgian) copy. Must match nl.ts key for key, placeholder for placeholder.
 * Factual sentences cite their fact id from src/data/facts.ts in a comment.
 */
export const fr: Dict = {
  meta: {
    reviewed: false,
    htmlLang: 'fr-BE',
    name: 'Français',
    siteName: 'Pétition DNS',
    // fact: cf-cutoff
    title: 'Le 2 janvier, un annuaire d’internet disparaît de Belgique',
    description:
      'Des sites et des applications qui ne se chargent plus à cause d’une décision de justice. Une initiative citoyenne demande à la Chambre de changer les règles.',
  },
  nav: {
    skip: 'Aller au contenu',
    language: 'Langue',
    home: 'Campagne',
  },
  hero: {
    // fact: cf-cutoff
    title: 'Le 2 janvier, l’un des annuaires d’internet disparaît de Belgique.',
    // fact: cf-cutoff, cf-court-order, cisco-cutoff
    lead: 'Avant d’ouvrir un site ou une application, votre appareil cherche son adresse dans une sorte d’annuaire. Après une décision de justice, l’annuaire de Cloudflare (1.1.1.1) s’arrête en Belgique : si vous l’utilisez, sites et applications ne se chargeront plus. Celui de Cisco (OpenDNS) s’arrête dès le 17 décembre. Nous demandons à la Chambre de changer les règles.',
    // fact: cf-cutoff
    lookupCaption: 'Avec l’annuaire de Cloudflare, dès le 2 janvier',
    lookupRows: [
      { name: 'sites web', result: 'ne se chargent pas' },
      { name: 'applications', result: 'ne se chargent pas' },
    ],
    ctaPrelaunch: 'Prévenez-moi à l’ouverture de la pétition',
    // fact: petition-filed, platform-review
    notePrelaunch:
      'La pétition a été déposée à la Chambre le 11 décembre 2026. La Chambre vérifie d’abord qu’elle remplit les conditions, en principe en une vingtaine de jours, avant de la publier. Nous vous prévenons dès que vous pouvez signer.',
    ctaLive: 'Signer sur le site de la Chambre',
    // fact: platform-login
    noteLive: 'Vous vous y identifiez avec itsme ou votre eID. Nous ne voyons jamais vos données.',
    // fact: cf-cutoff
    countdownStatic: 'Arrêt de l’annuaire de Cloudflare en Belgique : le 2 janvier 2027.',
    countdownMany: 'Plus que {n} jours avant le 2 janvier.',
    countdownOne: 'Plus qu’un jour avant le 2 janvier.',
    countdownToday: 'C’est aujourd’hui, le 2 janvier.',
    // fact: cf-cutoff
    countdownAfter: 'Depuis le 2 janvier, l’annuaire de Cloudflare ne répond plus en Belgique.',
  },
  what: {
    title: 'Que se passe-t-il ?',
    paragraphs: [
      'Chaque fois que vous ouvrez un site ou une application, votre appareil demande d’abord à un annuaire où le trouver. Cet annuaire s’appelle un service DNS. Votre fournisseur d’accès en a un, et il en existe des publics, comme 1.1.1.1 de Cloudflare.',
      // fact: cf-court-order, cf-penalty
      'À la demande d’ayants droit, un tribunal bruxellois a ordonné à trois éditeurs de ces annuaires, Cloudflare, Google et Cisco, d’en retirer certains sites web. Il s’agit de sites accusés de piratage. Celui qui n’exécute pas l’ordre risque une astreinte de 100 000 euros par jour.',
      // fact: cf-ex-parte, cf-cutoff
      'Selon Cloudflare, l’ordonnance a été rendue en mars 2025 sans que Cloudflare soit entendu. Cloudflare a fait appel, mais les astreintes commencent dès janvier, avant que l’appel soit examiné. Cloudflare arrête donc son annuaire en Belgique le 2 janvier 2027.',
      // fact: cisco-cutoff, cisco-appeal
      'Cisco s’arrête aussi. Selon Cisco, son annuaire OpenDNS n’est plus disponible en Belgique à partir du 17 décembre 2026, à cause d’une décision de justice belge qui impose de bloquer certains sites. Cisco a lui aussi fait appel.',
    ],
  },
  stance: {
    title: 'Pourquoi cela nous concerne tous',
    // fact: cf-cutoff
    text: 'Lutter contre le piratage est légitime. Mais on ne combat pas quelques sites en retirant l’annuaire à tout le monde. Ceux qui utilisent 1.1.1.1 ne perdent pas seulement ces sites-là le 2 janvier : plus aucun site ni aucune application ne se charge.',
  },
  why: {
    title: 'Qui est touché ?',
    paragraphs: [
      // fact: cf-users
      'Selon Cloudflare, des ménages, des administrations publiques, des hôpitaux, des universités, des banques et des institutions européennes utilisent son annuaire en Belgique.',
      // fact: cf-devices
      'Cloudflare prévient aussi que certains appareils sur lesquels 1.1.1.1 est réglé une fois pour toutes pourraient cesser de fonctionner. Et des personnes proches de la frontière pourraient être reconnues par erreur comme se trouvant en Belgique.',
    ],
  },
  asks: {
    title: 'Que demandons-nous à la Chambre ?',
    intro:
      'Viser les fautifs, pas l’annuaire. La pétition demande à la Chambre de changer les règles des ordres de blocage. Le Parlement ne peut pas annuler une décision de justice, et nous ne le demandons pas.',
    items: [
      {
        title: 'Visez les sites, pas l’annuaire.',
        text: 'Plus d’ordres de blocage contre des services DNS généralistes comme 1.1.1.1. Les mesures doivent être ciblées et proportionnées.',
      },
      {
        title: 'D’abord écouter, ensuite sanctionner.',
        text: 'Pas d’astreintes avant qu’un juge ait entendu le service concerné.',
      },
      {
        title: 'Jouer cartes sur table.',
        text: 'Des listes publiques des sites bloqués, un contrôle indépendant et un recours pour les sites bloqués à tort.',
      },
    ],
    note: 'Ce sont les demandes en langage clair. Le texte déposé à la Chambre demande la même chose, de façon plus détaillée.',
  },
  threshold: {
    title: 'Quand la Chambre doit-elle écouter ?',
    // fact: law-threshold
    text: 'À 25 000 signatures, la Chambre doit entendre le pétitionnaire. On peut signer dès 16 ans, si l’on habite en Belgique. Il faut au moins ce nombre de signatures par région :',
    regions: {
      flanders: 'Région flamande',
      wallonia: 'Région wallonne',
      brussels: 'Région de Bruxelles-Capitale',
    },
    total: 'Total',
    // fact: law-abroad
    abroad: 'Les Belges inscrits dans un consulat belge à l’étranger comptent aussi.',
  },
  counter: {
    title: 'Signatures à ce jour',
    of: '{n} sur {total}',
    updated:
      'Mis à jour à la main le {date}. Le chiffre officiel se trouve sur le site de la Chambre.',
  },
  sign: {
    title: 'Comment signer ?',
    introPrelaunch:
      'Une fois la pétition ouverte, signer prend quelques minutes. Vous signez sur le site de la Chambre, jamais sur ce site.',
    introLive:
      'Signer prend quelques minutes. Vous signez sur le site de la Chambre, jamais sur ce site.',
    // fact: platform-login
    steps: [
      'Touchez le bouton « Signer sur le site de la Chambre ». Vous arrivez sur la page de la pétition.',
      'Touchez le bouton de connexion. Vous êtes envoyé vers CSAM, le service fédéral d’identification, où vous choisissez itsme ou votre lecteur de carte eID.',
      'Validez la connexion dans l’application itsme et revenez à la pétition. La première fois, vous remplissez d’abord un court profil.',
      'Confirmez votre soutien à la pétition.',
    ],
    lost: 'Vous ne revenez pas sur la pétition après la connexion ? Rouvrez simplement le lien.',
  },
  dns: {
    title: 'Êtes-vous concerné ?',
    // fact: cf-check
    intro:
      'Vérifiez-le en dix secondes, sur chaque appareil et chaque réseau wifi que vous utilisez : ouvrez la page de test de Cloudflare et regardez la ligne « Connected to 1.1.1.1 ».',
    button: 'Ouvrir la page de test de Cloudflare',
    yes: 'Vous utilisez l’annuaire de Cloudflare. Modifiez vos réglages avant le 2 janvier.',
    no: 'Cet appareil ne l’utilise pas, sur ce réseau. Rien à faire ici.',
    // fact: cisco-cutoff
    opendns:
      'Vous utilisez OpenDNS de Cisco ? Il ne fonctionne plus en Belgique à partir du 17 décembre. La page de test ci-dessus ne le détecte pas : regardez vos réglages et, si OpenDNS y figure, suivez aussi les étapes ci-dessous.',
    switchTitle: 'Comment régler le problème',
    switchSteps: [
      'Mettez le réglage DNS de votre box ou routeur, de votre ordinateur et de votre smartphone sur « automatique », ou supprimez 1.1.1.1 ou les adresses d’OpenDNS s’ils y figurent.',
      'Vous ne savez pas comment faire ? Demandez à la personne qui a installé votre internet, ou cherchez « changer DNS » avec le nom de votre appareil.',
      'Au travail ou à l’école ? Demandez à votre service informatique.',
    ],
  },
  share: {
    title: 'Partager cette page',
    intro:
      'Envoyez-la à ceux qui pourraient utiliser 1.1.1.1. Chaque bouton ouvre votre propre application.',
    // fact: cf-cutoff, petition-filed
    messagePrelaunch:
      'Le 2 janvier, l’annuaire de Cloudflare (1.1.1.1) disparaît de Belgique : ceux qui l’utilisent ne pourront plus charger sites et applications. Une pétition déposée à la Chambre demande de changer les règles :',
    messageLive: 'Signez la pétition à la Chambre : visez les fautifs, pas l’annuaire d’internet.',
    emailSubject: 'Le 2 janvier, un annuaire d’internet disparaît de Belgique',
    email: 'E-mail',
    copyLink: 'Copier le lien',
    copied: 'Copié',
    messageLabel: 'Pour Signal, Mastodon ou ailleurs : copiez ce message.',
    copyMessage: 'Copier le message',
  },
  signup: {
    title: 'Restez au courant',
    introPrelaunch:
      'Nous vous écrivons dès l’ouverture de la pétition, et aux moments clés de la campagne.',
    introLive: 'Nous vous écrivons aux moments clés de la campagne.',
    notSignature:
      'Des nouvelles de la campagne, pas une signature. Seule une signature sur le site de la Chambre compte.',
    email: 'Adresse e-mail',
    region: 'Région (facultatif)',
    regions: {
      none: 'Je préfère ne pas le dire',
      flanders: 'Flandre',
      wallonia: 'Wallonie',
      brussels: 'Bruxelles',
      abroad: 'Étranger',
    },
    consent:
      'J’accepte de recevoir des e-mails sur cette campagne. Je peux me désinscrire à tout moment.',
    privacy: 'Lire la déclaration de confidentialité',
    submit: 'Me tenir au courant',
    after:
      'Vous recevrez ensuite un e-mail. Cliquez sur le bouton qu’il contient\u00a0: votre inscription ne compte qu’après ce clic.',
    honeypot: 'Laissez ce champ vide',
  },
  faq: {
    title: 'Questions',
    items: [
      {
        q: 'Cette campagne défend-elle le piratage ?',
        a: 'Non. Lutter contre le piratage est légitime. Nous contestons la méthode : faire disparaître un annuaire que tout le monde utilise pour atteindre quelques sites.',
      },
      {
        q: 'Le tribunal a-t-il interdit l’annuaire ?',
        // fact: cf-court-order, cf-penalty, cf-cutoff, cisco-cutoff
        a: 'Non. Il a ordonné à Cloudflare, Google et Cisco de retirer certains sites de leur annuaire, sous peine de 100 000 euros par jour. Cloudflare arrête alors son annuaire en Belgique, et Cisco arrête OpenDNS. Pour ceux qui les utilisent, cela revient au même.',
      },
      {
        q: 'Qui est derrière ce site ?',
        a: 'Une initiative citoyenne indépendante de {name}, de nationalité belge, qui vit en Espagne. Ce site n’a aucun lien avec la Chambre, les autorités, Cloudflare ni aucune entreprise. Son code source est public.',
      },
      {
        q: 'Je n’ai pas itsme.',
        // fact: platform-login, platform-paper
        a: 'Vous pouvez aussi vous identifier avec votre carte eID et un lecteur de carte. La Chambre propose aussi des formulaires papier ; les signatures papier et en ligne s’additionnent.',
      },
      {
        q: 'J’habite à l’étranger.',
        // fact: law-abroad
        a: 'Si vous êtes Belge, avez 16 ans ou plus et êtes inscrit dans un consulat belge, vous pouvez soutenir la pétition. Vous comptez pour la région de la commune où vous êtes inscrit sur la liste des électeurs.',
      },
      {
        q: 'Je ne suis pas Belge.',
        // fact: law-threshold
        a: 'Vous habitez en Belgique et avez 16 ans ou plus ? Votre signature compte, quelle que soit votre nationalité. Sinon, vous pouvez aider en partageant cette page.',
      },
      {
        q: 'Cela n’arrive-t-il qu’en Belgique ?',
        // fact: quad9-france
        a: 'Non. Quad9, un service DNS suisse à but non lucratif, a annoncé qu’il ne servirait plus les utilisateurs en France à partir du 24 novembre 2026, après une décision d’un tribunal parisien demandée par un ayant droit.',
      },
      {
        q: 'Qu’est-ce que le DNS, exactement ? (l’explication technique)',
        // fact: cf-court-order, cf-cutoff, cisco-cutoff
        a: 'Le DNS (Domain Name System) traduit les noms de domaine comme dnspetition.be en adresses IP, avec lesquelles les appareils se connectent. Un résolveur DNS fait cette recherche pour votre appareil ; 1.1.1.1 est le résolveur public de Cloudflare. L’ordonnance oblige Cloudflare, Google et Cisco à bloquer les sites qu’elle vise via leurs résolveurs publics. À partir du 2 janvier 2027, 1.1.1.1 ne répond plus aux requêtes venant d’adresses IP géolocalisées en Belgique, et les utilisateurs reçoivent une erreur DNS. Selon Cisco, OpenDNS n’est plus disponible pour les utilisateurs en Belgique à partir du 17 décembre 2026.',
      },
    ],
  },
  footer: {
    runBy:
      'Une initiative citoyenne indépendante de {name}. Sans lien avec la Chambre, les autorités, Cloudflare ni Cisco.',
    contact: 'Contact',
    privacy: 'Confidentialité',
    sources: 'Sources',
    code: 'Code source',
  },
  pages: {
    checkInbox: {
      title: 'Encore une étape\u00a0: confirmez votre adresse e-mail',
      notYet: 'Votre inscription n’est pas encore terminée.',
      steps: [
        'Ouvrez l’e-mail de {sender}. Son objet est «\u00a0{subject}\u00a0».',
        'Dans cet e-mail, cliquez sur le bouton «\u00a0{button}\u00a0». Votre inscription ne compte qu’après ce clic.',
      ],
      why: 'Nous vérifions ainsi que l’adresse est bien la vôtre.',
      noEmail:
        'Pas d’e-mail après quelques minutes\u00a0? Regardez dans vos spams ou courriers indésirables. Toujours rien\u00a0? Inscrivez-vous à nouveau, si possible avec une autre adresse e-mail.',
    },
    confirmed: {
      title: 'Votre inscription est confirmée',
      text: 'Merci. Nous vous écrirons à l’ouverture de la pétition. Vous pouvez vous désinscrire via le lien en bas de chaque e-mail.',
    },
    error: {
      title: 'Votre inscription n’a pas abouti',
      reasons: {
        consent: 'Cochez la case pour recevoir des e-mails, puis réessayez.',
        email: 'Cette adresse e-mail semble incorrecte. Vérifiez-la, puis réessayez.',
        rate: 'Trop de tentatives rapprochées. Réessayez dans dix minutes.',
        origin: 'Le formulaire ne venait pas de ce site. Réessayez depuis la page de la campagne.',
        server: 'L’envoi a échoué. Réessayez plus tard.',
        link: 'Ce lien de confirmation ne fonctionne pas ou plus. Inscrivez-vous à nouveau\u00a0: vous recevrez un nouveau lien.',
      },
      retry: 'Réessayer',
    },
    back: 'Retour à la campagne',
    notFound: {
      title: 'Cette page n’existe pas',
      text: 'Vérifiez l’adresse, ou retournez à la campagne.',
    },
    contact: {
      title: 'Contact',
      text: 'Une question, une erreur sur le site, ou votre organisation veut soutenir la campagne ? Écrivez à {email}.',
      who: 'Ce site est une initiative citoyenne indépendante de {name}. Il n’a aucun lien avec la Chambre des représentants, les autorités belges, Cloudflare ni aucune entreprise.',
      code: 'Le code source de ce site est public :',
    },
    sources: {
      title: 'Sources',
      intro:
        'Chaque affirmation factuelle de ce site provient de l’une de ces sources. À côté de chaque affirmation figure la date à laquelle nous avons vérifié la source.',
      checked: 'vérifié le {date}',
      notPublic: 'pas encore publique : la Chambre la publie après sa vérification',
      unchecked: 'à vérifier',
      claims: {
        'cf-cutoff':
          'À partir du 2 janvier 2027, Cloudflare ne répond plus aux requêtes 1.1.1.1 venant d’adresses IP géolocalisées en Belgique. Les utilisateurs concernés reçoivent une erreur DNS : sites web et applications ne se chargent plus.',
        'cf-court-order':
          'La cause est une ordonnance du tribunal de l’entreprise francophone de Bruxelles, demandée par les ayants droit DAZN et The 12th Player. Elle ordonne à Cloudflare, Google et Cisco de bloquer des sites web prétendument contrefaisants via leurs résolveurs DNS publics.',
        'cf-penalty': 'L’astreinte en cas de non-respect est de 100 000 euros par jour.',
        'cf-ex-parte':
          'L’ordonnance a été rendue en mars 2025 sans que Cloudflare soit entendu. Cloudflare a fait appel. Les astreintes commencent en janvier 2027, avant que l’appel soit examiné.',
        'cf-users':
          'Selon Cloudflare, les utilisateurs de 1.1.1.1 en Belgique comprennent des ménages, des administrations publiques, des hôpitaux, des universités, des banques et des institutions européennes.',
        'cf-devices':
          'Selon Cloudflare, certains appareils aux réglages DNS figés pourraient cesser de fonctionner, et des erreurs de géolocalisation pourraient toucher des utilisateurs proches de la frontière belge.',
        'cf-check':
          'Sur one.one.one.one/help, chacun peut vérifier s’il est « Connected to 1.1.1.1 ».',
        'law-threshold':
          'Le pétitionnaire a le droit d’être entendu par la Chambre si la pétition réunit 25 000 signatures de personnes de 16 ans ou plus domiciliées en Belgique : au moins 14 500 en Région flamande, 8 000 en Région wallonne et 2 500 en Région de Bruxelles-Capitale (art. 4).',
        'law-conditions':
          'La pétition doit formuler une question concrète, être conforme à la Convention européenne des droits de l’homme et relever de la compétence fédérale (art. 4).',
        'law-abroad':
          'Les Belges de 16 ans ou plus inscrits dans un poste consulaire belge à l’étranger peuvent soutenir une pétition. Ils comptent pour la région de la commune où ils sont inscrits sur la liste des électeurs (art. 4/1).',
        'platform-login':
          'La signature en ligne se fait sur la plateforme de la Chambre, après une identification électronique via CSAM, avec itsme ou un lecteur de carte eID.',
        'platform-paper':
          'Les signatures papier et en ligne peuvent être combinées. La récolte des signatures peut durer jusqu’à deux ans.',
        'platform-review':
          'La Chambre vérifie d’abord si une pétition est recevable et ne la publie qu’ensuite. Elle communique sa décision en principe dans les 20 jours environ.',
        'platform-languages':
          'La plateforme des pétitions de la Chambre existe en néerlandais, en français et en allemand.',
        'petition-filed':
          'Cette pétition a été déposée sur la plateforme de la Chambre le 11 décembre 2026, en français, en néerlandais et en allemand, avec une demande d’audition.',
        'cisco-cutoff':
          'Cisco indique que son service DNS OpenDNS n’est plus disponible pour les utilisateurs en Belgique à partir du 17 décembre 2026, en raison d’une décision de justice en Belgique qui impose des mesures de blocage pour empêcher l’accès à certains domaines.',
        'cisco-appeal':
          'Cisco a fait appel de cette décision ; la procédure est toujours en cours.',
        'quad9-france':
          'Quad9, un résolveur DNS suisse à but non lucratif, a annoncé qu’il ne servirait plus les utilisateurs en France à partir du 24 novembre 2026, après une décision d’un tribunal parisien demandée par beIN Sports.',
      },
    },
    privacy: {
      title: 'Déclaration de confidentialité',
      sections: [
        {
          title: 'Qui est responsable ?',
          text: '{name}, à titre privé. Contact : {email}.',
        },
        {
          title: 'Quelles données ?',
          text: 'Si vous vous inscrivez : votre adresse e-mail, votre langue et, si vous le choisissez, votre région. Rien d’autre. Nous ne voyons jamais votre signature de la pétition : vous la déposez sur le site de la Chambre.',
        },
        {
          title: 'Pourquoi ?',
          text: 'Pour vous envoyer des e-mails sur cette campagne. Comme le soutien à une pétition peut révéler une opinion politique, nous vous demandons un consentement explicite (articles 6.1.a et 9.2.a du RGPD). Vous confirmez votre inscription via un lien envoyé par e-mail.',
        },
        {
          title: 'Qui les traite pour nous ?',
          text: '{mailProcessor} gère la liste de diffusion et envoie les e-mails. L’e-mail de confirmation contient une image invisible et des liens de suivi de Brevo : Brevo compte les ouvertures et les clics de façon anonyme, sans les lier à votre adresse. Sous le bouton, le lien est aussi écrit en entier ; si vous le copiez, votre clic n’est pas compté. Nous désactivons ce suivi dans les e-mails de la campagne. {hostProcessor} héberge ce site. Un contrat de sous-traitance est conclu avec chacun. Vos données restent dans l’Union européenne.',
        },
        {
          title: 'Combien de temps ?',
          text: 'Jusqu’à votre désinscription, et au plus tard trois mois après la fin de la campagne. La liste est alors effacée.',
        },
        {
          title: 'Que se passe-t-il quand vous visitez le site ?',
          text: 'Pas de cookies, pas de traceurs, pas de publicité et pas de polices externes. Le serveur tient un journal technique avec des adresses IP tronquées, effacé après 14 jours.',
        },
        {
          title: 'Vos droits',
          text: 'Vous pouvez consulter, faire corriger ou faire effacer vos données, et retirer votre consentement à tout moment via le lien de désinscription ou en écrivant à {email}. Vous pouvez aussi introduire une plainte auprès de l’Autorité de protection des données (www.autoriteprotectiondonnees.be).',
        },
      ],
    },
  },
};
