# Double opt-in emails (Brevo templates)

One template per language, pasted into Brevo's HTML editor ("Paste your code").
The confirmation button links to `{{ doubleoptin }}`, which Brevo replaces with the
personal confirmation link. Sender: `DNS-petitie / Pétition DNS <contact@dnspetition.be>`.

| Language | Subject | HTML | Brevo template id |
| --- | --- | --- | --- |
| Dutch | Bevestig je inschrijving voor de DNS-petitie | `doi-nl.html` | 2 |
| French | Confirmez votre inscription à la pétition DNS | `doi-fr.html` | 1 |
| English | Confirm your sign-up for the DNS petition | `doi-en.html` | (fill in) |

The template ids go into the server's `/opt/dns-rights/.env.production` as
`BREVO_TEMPLATE_NL`, `BREVO_TEMPLATE_FR` and `BREVO_TEMPLATE_EN`.
Turn off open and click tracking for every campaign (the privacy notice promises it).

The double opt-in emails themselves are tracked: Brevo adds a 1×1 open pixel and routes every
link through its click tracker (`sendibt2.com/tr/…`), and offers no switch to turn that off for
transactional emails, only "anonymous tracking" (on since 2026-12-11). The privacy notice says
so.
