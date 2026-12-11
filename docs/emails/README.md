# Confirmation emails (double opt-in)

## Our own email (the normal case)

When `CONFIRM_SECRET` is set on the server, the signup API sends the confirmation
itself: a plain-text email with one link, through Brevo's transactional API
(`apps/api/src/emails.ts` has the three texts). The link is
`/api/confirm?lang=…&t=…`; `t` is the signup itself (address, language, region,
expiry after 7 days), encrypted with `CONFIRM_SECRET`, so the server stores nothing.
Opening the link adds the address to the Brevo list with the same attributes as
Brevo's own double opt-in (`DOUBLE_OPT-IN` = Yes).

Why: on 2026-12-11 Proton-hosted mailboxes refused 9 in 10 of Brevo's built-in
confirmations ("554 5.7.1 rejected by rspamd filter"). Tests to a Proton mailbox, same
day, same sender, all signed correctly (SPF, DKIM, DMARC pass):

| Email | Proton's spam score |
| --- | --- |
| Brevo's double opt-in template | 14 |
| The same design sent through the transactional API (links rewritten by Brevo) | 7 |
| Plain text through the transactional API (links left alone) | 8 |
| A plain email from Gmail containing a link to the site | 4 |

Brevo leaves the links of a text-only email untouched, but still counts opens (it
adds a 1×1 image); the privacy notice says so.

## Brevo templates (the fallback)

If our own email cannot be sent, or `CONFIRM_SECRET` is not set, the API asks Brevo for
its double opt-in instead, with these templates.

One template per language, pasted into Brevo's HTML editor ("Paste your code").
The confirmation button links to `{{ doubleoptin }}`, which Brevo replaces with the
personal confirmation link. Sender: `DNS-petitie / Pétition DNS <contact@dnspetition.be>`.

| Language | Subject | HTML | Brevo template id |
| --- | --- | --- | --- |
| Dutch | Bevestig je inschrijving voor de DNS-petitie | `doi-nl.html` | 2 |
| French | Confirmez votre inscription à la pétition DNS | `doi-fr.html` | 1 |
| English | Confirm your sign-up for the DNS petition | `doi-en.html` | 3 |

The template ids go into the server's `/opt/dns-rights/.env.production` as
`BREVO_TEMPLATE_NL`, `BREVO_TEMPLATE_FR` and `BREVO_TEMPLATE_EN`.
Turn off open and click tracking for every campaign (the privacy notice promises it).

The double opt-in emails themselves are tracked: Brevo adds a 1×1 open pixel and routes every
link through its click tracker (`sendibt2.com/tr/…`), and offers no switch to turn that off for
transactional emails, only "anonymous tracking" (on since 2026-12-11). The privacy notice says
so.
