import { CONFIRMATION_BUTTONS, CONFIRMATION_SUBJECTS, type Lang } from '@dns-rights/shared';

/**
 * Our own confirmation email, in two versions of the same wording:
 * - `html`: the campaign's design with a button. Brevo routes the links of a formatted
 *   email through its click counter (anonymously; the privacy notice says so).
 * - `text`: for mail programs that show plain text. Brevo leaves its link alone.
 * The formatted version also prints the link in full under the button: Brevo does not
 * rewrite text that is not a link, so that line is a way to confirm without the counter.
 *
 * Mail providers that refused Brevo's built-in confirmation accept this one
 * (docs/emails/README.md). The subjects and button labels are shared with the site,
 * because the page shown after signing up tells people what to look for.
 */
export interface ConfirmationEmail {
  subject: string;
  text: string;
  html: string;
}

interface Wording {
  htmlLang: string;
  campaign: string;
  hello: string;
  /** `{site}` is replaced by the site's host name. */
  intro: string;
  /** Plain-text version: introduces the link. */
  linkIntro: string;
  /** Formatted version: introduces the link printed under the button. */
  copyLink: string;
  notSignatureLead: string;
  notSignature: string;
  notYou: string;
  footer: string;
  privacy: string;
}

const WORDING: Record<Lang, Wording> = {
  nl: {
    htmlLang: 'nl-BE',
    campaign: 'DNS-petitie',
    hello: 'Hallo,',
    intro:
      'Iemand, hopelijk jij, heeft dit adres ingeschreven op {site} voor nieuws over de campagne tegen de DNS-blokkering in België.',
    linkIntro: 'Bevestig je inschrijving via deze link:',
    copyLink: 'Werkt de knop niet? Kopieer dan deze link naar je browser:',
    notSignatureLead: 'Dit is geen handtekening:',
    notSignature:
      'tekenen kan alleen op de website van de Kamer. We mailen je zodra de petitie open is.',
    notYou: 'Was jij het niet? Dan hoef je niets te doen. Zonder bevestiging sturen we je niets.',
    footer:
      'Een onafhankelijk burgerinitiatief, zonder band met de Kamer, de overheid of Cloudflare.',
    privacy: 'Privacy',
  },
  fr: {
    htmlLang: 'fr-BE',
    campaign: 'Pétition DNS',
    hello: 'Bonjour,',
    intro:
      'Quelqu’un, vous on l’espère, a inscrit cette adresse sur {site} pour recevoir des nouvelles de la campagne contre le blocage DNS en Belgique.',
    linkIntro: 'Confirmez votre inscription via ce lien :',
    copyLink: 'Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :',
    notSignatureLead: 'Ceci n’est pas une signature :',
    notSignature:
      'on ne peut signer que sur le site de la Chambre. Nous vous écrivons dès l’ouverture de la pétition.',
    notYou:
      'Ce n’était pas vous ? Vous n’avez rien à faire. Sans confirmation, nous ne vous enverrons rien.',
    footer:
      'Une initiative citoyenne indépendante, sans lien avec la Chambre, les autorités ni Cloudflare.',
    privacy: 'Vie privée',
  },
  en: {
    htmlLang: 'en',
    campaign: 'DNS petition',
    hello: 'Hello,',
    intro:
      'Someone, hopefully you, signed up this address on {site} to receive news about the campaign against DNS blocking in Belgium.',
    linkIntro: 'Confirm your sign-up with this link:',
    copyLink: 'Button not working? Copy this link into your browser:',
    notSignatureLead: 'This is not a signature:',
    notSignature:
      'you can only sign on the Chamber’s website. We will email you as soon as the petition opens.',
    notYou:
      'Wasn’t you? Then there is nothing to do. Without confirmation, we will send you nothing.',
    footer:
      'An independent citizens’ initiative, not affiliated with the Chamber, the authorities or Cloudflare.',
    privacy: 'Privacy',
  },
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

/** Makes text safe to put into the formatted version. */
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function confirmationEmail(lang: Lang, ctx: EmailContext): ConfirmationEmail {
  const w = WORDING[lang];
  const site = new URL(ctx.siteOrigin).host;
  const intro = w.intro.replace('{site}', site);
  const home = `${ctx.siteOrigin}/${lang}/`;
  const privacy = `${ctx.siteOrigin}/${lang}/privacy/`;
  const signature = [ctx.ownerName, w.campaign].filter((line): line is string => Boolean(line));

  const text = `${w.hello}

${intro}

${w.linkIntro}
${ctx.link}

${w.notSignatureLead} ${w.notSignature}

${w.notYou}

${signature.join('\n')}

${w.footer}
${home} · ${ctx.contactEmail} · ${w.privacy}: ${privacy}
`;

  // Table layout and inline styles: the only thing every mail program understands.
  const p = 'margin:0 0 16px;';
  const small = 'color:#4d586b;font-size:13px;';
  const html = `<!doctype html>
<html lang="${w.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(CONFIRMATION_SUBJECTS[lang])}</title>
</head>
<body style="margin:0;padding:0;background:#ffffff;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
<tr><td align="center" style="padding:24px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:Arial,Helvetica,sans-serif;color:#1b2a4a;font-size:16px;line-height:1.55;">
<tr><td style="background:#ffd84d;padding:16px 24px;font-weight:bold;font-size:18px;">${esc(w.campaign)}</td></tr>
<tr><td style="padding:24px;">
<p style="${p}">${esc(w.hello)}</p>
<p style="margin:0 0 24px;">${esc(intro)}</p>
<p style="margin:0 0 24px;"><a href="${esc(ctx.link)}" style="display:inline-block;background:#1b2a4a;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:8px;">${esc(CONFIRMATION_BUTTONS[lang])}</a></p>
<p style="${p}"><strong>${esc(w.notSignatureLead)}</strong> ${esc(w.notSignature)}</p>
<p style="margin:0 0 24px;">${esc(w.notYou)}</p>
<p style="margin:0 0 24px;">${signature.map(esc).join('<br>')}</p>
<p style="margin:0;${small}">${esc(w.copyLink)}<br><span style="word-break:break-all;">${esc(ctx.link)}</span></p>
</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #d5d9e0;${small}">
${esc(w.footer)}<br>
<a href="${esc(home)}" style="color:#4d586b;">${esc(site)}</a> · <a href="mailto:${esc(ctx.contactEmail)}" style="color:#4d586b;">${esc(ctx.contactEmail)}</a> · <a href="${esc(privacy)}" style="color:#4d586b;">${esc(w.privacy)}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`;

  return { subject: CONFIRMATION_SUBJECTS[lang], text, html };
}
