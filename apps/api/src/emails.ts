import { CONFIRMATION_SUBJECTS, type Lang } from '@dns-rights/shared';

/**
 * Our own confirmation email: plain text, one direct link to this site, nothing else.
 * Mail providers that refused Brevo's built-in confirmation accept this one
 * (docs/emails/README.md). The subjects are the same as Brevo's templates, because the
 * page shown after signing up tells people which subject to look for.
 */
export interface ConfirmationEmail {
  subject: string;
  text: string;
}

interface Wording {
  body: (link: string, site: string) => string;
  footer: string;
  privacy: string;
}

const WORDING: Record<Lang, Wording> = {
  nl: {
    body: (link, site) => `Hallo,

Iemand, hopelijk jij, heeft dit adres ingeschreven op ${site} voor nieuws over de campagne tegen de DNS-blokkering in België.

Bevestig je inschrijving via deze link:
${link}

Dit is geen handtekening: tekenen kan alleen op de website van de Kamer. We mailen je zodra de petitie open is.

Was jij het niet? Dan hoef je niets te doen. Zonder bevestiging sturen we je niets.`,
    footer:
      'Een onafhankelijk burgerinitiatief, zonder band met de Kamer, de overheid of Cloudflare.',
    privacy: 'Privacy',
  },
  fr: {
    body: (link, site) => `Bonjour,

Quelqu’un, vous on l’espère, a inscrit cette adresse sur ${site} pour recevoir des nouvelles de la campagne contre le blocage DNS en Belgique.

Confirmez votre inscription via ce lien :
${link}

Ceci n’est pas une signature : on ne peut signer que sur le site de la Chambre. Nous vous écrivons dès l’ouverture de la pétition.

Ce n’était pas vous ? Vous n’avez rien à faire. Sans confirmation, nous ne vous enverrons rien.`,
    footer:
      'Une initiative citoyenne indépendante, sans lien avec la Chambre, les autorités ni Cloudflare.',
    privacy: 'Vie privée',
  },
  en: {
    body: (link, site) => `Hello,

Someone, hopefully you, signed up this address on ${site} to receive news about the campaign against DNS blocking in Belgium.

Confirm your sign-up with this link:
${link}

This is not a signature: you can only sign on the Chamber’s website. We will email you as soon as the petition opens.

Wasn’t you? Then there is nothing to do. Without confirmation, we will send you nothing.`,
    footer:
      'An independent citizens’ initiative, not affiliated with the Chamber, the authorities or Cloudflare.',
    privacy: 'Privacy',
  },
};

const CAMPAIGN: Record<Lang, string> = {
  nl: 'DNS-petitie',
  fr: 'Pétition DNS',
  en: 'DNS petition',
};

export interface EmailContext {
  /** The personal confirmation link. */
  link: string;
  /** Public origin of the site, without trailing slash. */
  siteOrigin: string;
  /** Address people can write to (also the sender). */
  contactEmail: string;
  /** Who runs the campaign; signs the email when set. */
  ownerName?: string | undefined;
}

export function confirmationEmail(lang: Lang, ctx: EmailContext): ConfirmationEmail {
  const w = WORDING[lang];
  const signature = [ctx.ownerName, CAMPAIGN[lang]].filter(Boolean).join('\n');
  const links = `${ctx.siteOrigin}/${lang}/ · ${ctx.contactEmail} · ${w.privacy}: ${ctx.siteOrigin}/${lang}/privacy/`;
  return {
    subject: CONFIRMATION_SUBJECTS[lang],
    text: `${w.body(ctx.link, new URL(ctx.siteOrigin).host)}\n\n${signature}\n\n${w.footer}\n${links}\n`,
  };
}
