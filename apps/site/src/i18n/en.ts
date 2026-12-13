import type { Dict } from './nl.ts';

/**
 * English copy, for people in Belgium who read Dutch or French less easily and for
 * readers abroad. Must match nl.ts key for key, placeholder for placeholder.
 * Factual sentences cite their fact id from src/data/facts.ts in a comment.
 */
export const en: Dict = {
  meta: {
    reviewed: false,
    htmlLang: 'en-GB',
    name: 'English',
    siteName: 'DNS petition',
    // fact: cf-cutoff
    title: 'On 2 January, one of the internet’s phone books disappears from Belgium',
    description:
      'Websites and apps that stop loading because of a court order. A citizens’ initiative asks the Belgian Chamber of Representatives to change the rules.',
  },
  nav: {
    skip: 'Skip to content',
    language: 'Language',
    home: 'Campaign',
  },
  hero: {
    // fact: cf-cutoff
    title: 'On 2 January, one of the internet’s phone books disappears from Belgium.',
    // fact: cf-cutoff, cf-court-order, cisco-cutoff
    lead: 'Before your device opens a website or an app, it looks up the address in a kind of phone book. After a court order, Cloudflare’s phone book (1.1.1.1) stops working in Belgium: if you use it, websites and apps will no longer load. Cisco’s (OpenDNS) stops even sooner, on 17 December. We are asking the Belgian Chamber of Representatives to change the rules.',
    // fact: cf-cutoff
    lookupCaption: 'With Cloudflare’s phone book, from 2 January',
    lookupRows: [
      { name: 'websites', result: 'won’t load' },
      { name: 'apps', result: 'won’t load' },
    ],
    ctaPrelaunch: 'Tell me when the petition opens',
    // fact: petition-filed, platform-review
    notePrelaunch:
      'The petition was filed with the Chamber on 11 December 2026. The Chamber first checks that it meets the conditions, normally within about twenty days, before publishing it. We will let you know as soon as you can sign.',
    ctaLive: 'Sign on the Chamber’s website',
    // fact: platform-login
    noteLive: 'You log in there with itsme or your eID. We never see your data.',
    // fact: cf-cutoff
    countdownStatic: 'Cloudflare’s phone book stops in Belgium on 2 January 2027.',
    countdownMany: '{n} days left until 2 January.',
    countdownOne: '1 day left until 2 January.',
    countdownToday: 'It is 2 January today.',
    // fact: cf-cutoff
    countdownAfter: 'Since 2 January, Cloudflare’s phone book no longer answers in Belgium.',
  },
  what: {
    title: 'What is happening?',
    paragraphs: [
      'Every time you open a website or an app, your device first asks a phone book where to find it. That phone book is called a DNS service. Your internet provider has one, and there are public ones too, like Cloudflare’s 1.1.1.1.',
      // fact: cf-court-order, cf-penalty
      'At the request of rights holders, a Brussels court ordered three providers of these phone books, Cloudflare, Google and Cisco, to remove certain websites from them. These are websites accused of piracy. Whoever does not comply risks a penalty of 100,000 euros a day.',
      // fact: cf-ex-parte, cf-cutoff
      'According to Cloudflare, the order was issued in March 2025 without Cloudflare being heard. Cloudflare has appealed, but the penalties start in January, before the appeal is heard. So Cloudflare stops its phone book in Belgium on 2 January 2027.',
      // fact: cisco-cutoff, cisco-appeal
      'Cisco is stopping too. According to Cisco, its phone book OpenDNS is no longer available in Belgium from 17 December 2026, because of a Belgian court order requiring it to block certain websites. Cisco has also appealed.',
    ],
  },
  stance: {
    title: 'Why this concerns all of us',
    // fact: cf-cutoff
    text: 'Fighting piracy is legitimate. But you don’t fight a few websites by taking the phone book away from everyone. People who use 1.1.1.1 don’t just lose those websites on 2 January: no website and no app will load at all.',
  },
  why: {
    title: 'Who is affected?',
    paragraphs: [
      // fact: cf-users
      'According to Cloudflare, households, public administrations, hospitals, universities, banks and European institutions use its phone book in Belgium.',
      // fact: cf-devices
      'Cloudflare also warns that some devices with 1.1.1.1 set once and for all may stop working. And people near the border may be wrongly detected as being in Belgium.',
    ],
  },
  asks: {
    title: 'What are we asking the Chamber?',
    intro:
      'Target the culprits, not the phone book. The petition asks the Chamber to change the rules for blocking orders. Parliament cannot overturn a court decision, and we are not asking it to.',
    items: [
      {
        title: 'Block the websites, not the phone book.',
        text: 'No more blocking orders against general-purpose DNS services like 1.1.1.1. Measures must be targeted and proportionate.',
      },
      {
        title: 'Listen first, then penalise.',
        text: 'No penalties before a judge has heard the service concerned.',
      },
      {
        title: 'Put the cards on the table.',
        text: 'Public lists of blocked websites, independent oversight, and a way to appeal for websites blocked by mistake.',
      },
    ],
    note: 'These are the asks in plain language. The text filed with the Chamber asks for the same things, in more detail.',
  },
  threshold: {
    title: 'When must the Chamber listen?',
    // fact: law-threshold
    text: 'At 25,000 signatures, the Chamber must hear the petitioner. Anyone aged 16 or over who lives in Belgium can sign. At least this many signatures are needed per region:',
    regions: {
      flanders: 'Flemish Region',
      wallonia: 'Walloon Region',
      brussels: 'Brussels-Capital Region',
    },
    total: 'Total',
    // fact: law-abroad
    abroad: 'Belgians registered with a Belgian consulate abroad count too.',
  },
  counter: {
    title: 'Signatures so far',
    of: '{n} of {total}',
    updated: 'Updated by hand on {date}. The official count is on the Chamber’s website.',
  },
  sign: {
    title: 'How to sign',
    // fact: platform-languages
    introPrelaunch:
      'Once the petition is open, signing takes a few minutes. You sign on the Chamber’s website, never on this one. The Chamber’s website is in Dutch, French and German, not in English.',
    // fact: platform-languages
    introLive:
      'Signing takes a few minutes. You sign on the Chamber’s website, never on this one. The Chamber’s website is in Dutch, French and German, not in English.',
    // fact: platform-login
    steps: [
      'Tap the “Sign on the Chamber’s website” button. You arrive on the petition page.',
      'Tap the log-in button. You are sent to CSAM, the federal identification service, where you choose itsme or your eID card reader.',
      'Approve the log-in in the itsme app and return to the petition. The first time, you fill in a short profile first.',
      'Confirm your support for the petition.',
    ],
    lost: 'Not taken back to the petition after logging in? Simply open the link again.',
  },
  dns: {
    title: 'Are you affected?',
    // fact: cf-check
    intro:
      'Check in ten seconds, on every device and every wifi network you use: open Cloudflare’s test page and look at the line “Connected to 1.1.1.1”.',
    button: 'Open Cloudflare’s test page',
    yes: 'You use Cloudflare’s phone book. Change your settings before 2 January.',
    no: 'This device doesn’t use it, on this network. Nothing to do here.',
    // fact: cisco-cutoff
    opendns:
      'Do you use Cisco’s OpenDNS? It stops working in Belgium on 17 December. The test page above does not detect it: look at your settings, and if OpenDNS is there, follow the steps below too.',
    switchTitle: 'How to fix it',
    switchSteps: [
      'Set the DNS setting of your modem or router, your computer and your smartphone to “automatic”, or remove 1.1.1.1 or the OpenDNS addresses if they are listed.',
      'Not sure how? Ask whoever set up your internet, or search for “change DNS” with the name of your device.',
      'At work or at school? Ask your IT department.',
    ],
  },
  share: {
    title: 'Share this page',
    intro: 'Send it to people who might use 1.1.1.1. Each button opens your own app.',
    // fact: cf-cutoff, petition-filed
    messagePrelaunch:
      'On 2 January, Cloudflare’s phone book (1.1.1.1) disappears from Belgium: people who use it won’t be able to load websites and apps. A petition filed with the Chamber asks to change the rules:',
    messageLive:
      'Sign the petition to the Chamber: target the culprits, not the internet’s phone book.',
    emailSubject: 'On 2 January, one of the internet’s phone books disappears from Belgium',
    email: 'Email',
    copyLink: 'Copy link',
    copied: 'Copied',
    messageLabel: 'For Signal, Mastodon or anywhere else: copy this message.',
    copyMessage: 'Copy message',
  },
  signup: {
    title: 'Stay informed',
    introPrelaunch:
      'We will email you as soon as the petition opens, and at key moments of the campaign.',
    introLive: 'We will email you at key moments of the campaign.',
    notSignature:
      'Campaign news, not a signature. Only a signature on the Chamber’s website counts.',
    email: 'Email address',
    region: 'Region (optional)',
    regions: {
      none: 'I’d rather not say',
      flanders: 'Flanders',
      wallonia: 'Wallonia',
      brussels: 'Brussels',
      abroad: 'Abroad',
    },
    consent: 'I agree to receive emails about this campaign. I can unsubscribe at any time.',
    privacy: 'Read the privacy notice',
    submit: 'Keep me informed',
    after: 'You will then get an email. Click the button in it: only then are you signed up.',
    honeypot: 'Leave this field empty',
  },
  faq: {
    title: 'Questions',
    items: [
      {
        q: 'Does this campaign defend piracy?',
        a: 'No. Fighting piracy is legitimate. We dispute the method: making a phone book that everyone uses disappear in order to reach a few websites.',
      },
      {
        q: 'Did the court ban the phone book?',
        // fact: cf-court-order, cf-penalty, cf-cutoff, cisco-cutoff
        a: 'No. It ordered Cloudflare, Google and Cisco to remove certain websites from their phone book, under penalty of 100,000 euros a day. Cloudflare is therefore stopping its phone book in Belgium, and Cisco is stopping OpenDNS. For the people who use them, the result is the same.',
      },
      {
        q: 'Who is behind this website?',
        a: 'An independent citizens’ initiative by {name}, a Belgian citizen living in Spain. This website has no link with the Chamber, the authorities, Cloudflare or any company. Its source code is public.',
      },
      {
        q: 'I don’t have itsme.',
        // fact: platform-login, platform-paper
        a: 'You can also log in with your eID card and a card reader. The Chamber also offers paper forms; paper and online signatures add up.',
      },
      {
        q: 'I live abroad.',
        // fact: law-abroad
        a: 'If you are Belgian, aged 16 or over and registered with a Belgian consulate, you can support the petition. You count for the region of the municipality where you are on the electoral roll.',
      },
      {
        q: 'I am not Belgian.',
        // fact: law-threshold
        a: 'Do you live in Belgium and are you 16 or over? Then your signature counts, whatever your nationality. If not, you can help by sharing this page.',
      },
      {
        q: 'Is this only happening in Belgium?',
        // fact: quad9-france
        a: 'No. Quad9, a Swiss non-profit DNS service, announced that it would stop serving users in France from 24 November 2026, after a Paris court decision requested by a rights holder.',
      },
      {
        q: 'What is DNS, exactly? (the technical explanation)',
        // fact: cf-court-order, cf-cutoff, cisco-cutoff
        a: 'DNS (the Domain Name System) translates domain names such as dnspetition.be into IP addresses, which devices use to connect. A DNS resolver does this lookup for your device; 1.1.1.1 is Cloudflare’s public resolver. The order requires Cloudflare, Google and Cisco to block the websites it targets through their public resolvers. From 2 January 2027, 1.1.1.1 no longer answers queries from IP addresses geolocated in Belgium, and users get a DNS error. According to Cisco, OpenDNS is no longer available to users in Belgium from 17 December 2026.',
      },
    ],
  },
  footer: {
    runBy:
      'An independent citizens’ initiative by {name}. Not affiliated with the Chamber, the authorities, Cloudflare or Cisco.',
    contact: 'Contact',
    privacy: 'Privacy',
    sources: 'Sources',
    code: 'Source code',
  },
  pages: {
    checkInbox: {
      title: 'One more step: confirm your email address',
      notYet: 'You are not signed up yet.',
      steps: [
        'Open the email from {sender}. Its subject is “{subject}”.',
        'In that email, click the button “{button}”. Only then are you signed up.',
      ],
      why: 'This is how we make sure the address is yours.',
      noEmail:
        'No email after a few minutes? Look in your spam or junk folder. Still nothing? Sign up again, with a different email address if you can.',
    },
    confirmed: {
      title: 'Your sign-up is confirmed',
      text: 'Thank you. We will email you when the petition opens. You can unsubscribe via the link at the bottom of every email.',
    },
    error: {
      title: 'Your sign-up did not go through',
      reasons: {
        consent: 'Tick the box to receive emails, then try again.',
        email: 'This email address looks incorrect. Check it, then try again.',
        rate: 'Too many attempts in a short time. Try again in ten minutes.',
        origin: 'The form did not come from this website. Try again from the campaign page.',
        server: 'Sending failed. Please try again later.',
        link: 'This confirmation link does not work, or no longer works. Sign up again and you will get a new link.',
      },
      retry: 'Try again',
    },
    back: 'Back to the campaign',
    notFound: {
      title: 'This page does not exist',
      text: 'Check the address, or go back to the campaign.',
    },
    contact: {
      title: 'Contact',
      text: 'A question, a mistake on the website, or does your organisation want to support the campaign? Write to {email}.',
      who: 'This website is an independent citizens’ initiative by {name}. It has no link with the Belgian Chamber of Representatives, the Belgian authorities, Cloudflare or any company.',
      code: 'The source code of this website is public:',
    },
    sources: {
      title: 'Sources',
      intro:
        'Every factual statement on this website comes from one of these sources. Next to each statement is the date on which we checked the source.',
      checked: 'checked on {date}',
      notPublic: 'not public yet: the Chamber publishes it after its check',
      unchecked: 'to be checked',
      claims: {
        'cf-cutoff':
          'From 2 January 2027, Cloudflare no longer answers 1.1.1.1 queries from IP addresses geolocated in Belgium. Affected users get a DNS error: websites and apps no longer load.',
        'cf-court-order':
          'The cause is an order of the French-speaking Enterprise Court of Brussels, requested by the rights holders DAZN and The 12th Player. It orders Cloudflare, Google and Cisco to block allegedly infringing websites through their public DNS resolvers.',
        'cf-penalty': 'The penalty for non-compliance is 100,000 euros a day.',
        'cf-ex-parte':
          'The order was issued in March 2025 without Cloudflare being heard. Cloudflare has appealed. The penalties start in January 2027, before the appeal is heard.',
        'cf-users':
          'According to Cloudflare, users of 1.1.1.1 in Belgium include households, public administrations, hospitals, universities, banks and European institutions.',
        'cf-devices':
          'According to Cloudflare, some devices with fixed DNS settings may stop working, and geolocation errors may affect users near the Belgian border.',
        'cf-check':
          'On one.one.one.one/help, anyone can check whether they are “Connected to 1.1.1.1”.',
        'law-threshold':
          'The petitioner has the right to be heard by the Chamber if the petition gathers 25,000 signatures from people aged 16 or over who live in Belgium: at least 14,500 in the Flemish Region, 8,000 in the Walloon Region and 2,500 in the Brussels-Capital Region (art. 4).',
        'law-conditions':
          'The petition must ask a concrete question, comply with the European Convention on Human Rights and fall within federal competence (art. 4).',
        'law-abroad':
          'Belgians aged 16 or over registered with a Belgian consular post abroad can support a petition. They count for the region of the municipality where they are on the electoral roll (art. 4/1).',
        'platform-login':
          'Online signing takes place on the Chamber’s platform, after electronic identification through CSAM, with itsme or an eID card reader.',
        'platform-paper':
          'Paper and online signatures can be combined. Signatures can be collected for up to two years.',
        'platform-review':
          'The Chamber first checks whether a petition is admissible and only publishes it afterwards. It normally announces its decision within about 20 days.',
        'platform-languages':
          'The Chamber’s petitions platform is available in Dutch, French and German.',
        'petition-filed':
          'This petition was filed on the Chamber’s platform on 11 December 2026, in French, Dutch and German, with a request to be heard.',
        'cisco-cutoff':
          'Cisco says that its DNS service OpenDNS is no longer available to users in Belgium from 17 December 2026, because of a court order in Belgium requiring blocking measures to prevent access to certain domains.',
        'cisco-appeal': 'Cisco has appealed this decision, and the legal proceedings are ongoing.',
        'quad9-france':
          'Quad9, a Swiss non-profit DNS resolver, announced that it would stop serving users in France from 24 November 2026, after a Paris court decision requested by beIN Sports.',
      },
    },
    privacy: {
      title: 'Privacy notice',
      sections: [
        {
          title: 'Who is responsible?',
          text: '{name}, in a private capacity. Contact: {email}.',
        },
        {
          title: 'What data?',
          text: 'If you sign up: your email address, your language and, if you choose, your region. Nothing else. We never see your signature on the petition: you give it on the Chamber’s website.',
        },
        {
          title: 'Why?',
          text: 'To send you emails about this campaign. As supporting a petition may reveal a political opinion, we ask for your explicit consent (GDPR articles 6(1)(a) and 9(2)(a)). You confirm your sign-up through a link sent by email.',
        },
        {
          title: 'Who processes it for us?',
          text: '{mailProcessor} manages the mailing list and sends the emails. The confirmation email contains an invisible image and tracking links from Brevo: Brevo counts opens and clicks anonymously, without linking them to your address. Under the button the link is also written out in full; if you copy that, your click is not counted. We turn this tracking off in the campaign emails. {hostProcessor} hosts this website. A data processing agreement is in place with each. Your data stays in the European Union.',
        },
        {
          title: 'How long?',
          text: 'Until you unsubscribe, and at the latest three months after the end of the campaign. The list is then deleted.',
        },
        {
          title: 'What happens when you visit the website?',
          text: 'No cookies, no trackers, no advertising and no external fonts. The server keeps a technical log with shortened IP addresses, deleted after 14 days.',
        },
        {
          title: 'Your rights',
          text: 'You can access, correct or delete your data, and withdraw your consent at any time via the unsubscribe link or by writing to {email}. You can also lodge a complaint with the Data Protection Authority (www.dataprotectionauthority.be).',
        },
      ],
    },
  },
};
