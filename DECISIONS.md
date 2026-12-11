# Decisions

One line per deviation from the brief (`docs/brief.md`), newest last.

- 2026-12-11: Separate Hono API next to the static Astro site (not Astro server endpoints): pages stay plain files that survive an API outage.
- 2026-12-11: Hosting on one server (Caddy + API), no CDN: OONI reports Bunny CDN was also hit by the Spanish LaLiga IP blocks; the authoritative DNS server for the later resolver check also needs a server.
- 2026-12-11: Double opt-in, storage and unsubscribe are run by the mail provider (draft: Brevo, France); our server stores no email addresses.
- 2026-12-11: Spam protection is a honeypot, an Origin check and per-IP/per-address rate limits; no CAPTCHA, because every CAPTCHA either needs JavaScript or a third party.
- 2026-12-11: Countdown counts whole days (Cloudflare gives no time of day); rendered at build, rebuilt daily, refreshed by a small script.
- 2026-12-11: Signup errors have one static page per reason (no query string), so they work without JavaScript.
- 2026-12-11: URL slugs are English in every language (/nl/privacy/, /fr/sources/) to keep one route per page.
- 2026-12-11: Share kit adds Telegram and Facebook links; Signal and Mastodon have no share URL, so visitors copy a ready-made message.
- 2026-12-11: Walkthrough screenshots are omitted rather than shown as placeholders until the owner supplies them.
- 2026-12-11: The petitions platform is petitions.lachambre.be (Drupal 11), not the Decidim addresses in the brief. Dutch and French petition pages have different, translated addresses, so the one switch value became two (PETITION_URL_NL, PETITION_URL_FR); setting either one switches the site to live mode.
- 2026-12-11: The Decidim GraphQL counter idea does not apply to the real platform; the automatic counter needs a new approach (the petition page shows totals per region).
- 2026-12-11: Server is a Hetzner Cloud CX23 in Falkenstein (Germany): OVH VPS had no stock in EU datacenters with anti-DDoS, and OVH's Public Cloud checkout refused the owner's card. Domains and DNS stay at OVH.
- 2026-12-11: Staging (staging.dnspetition.be, noindex, signups only logged) and production share one server, one Caddy and separate API processes; public build settings live in deploy/env/<env>.env so the owner can switch to live mode by editing one committed file.
- 2026-12-11: Production launched on https://dnspetition.be in pre-launch mode, with the owner's approval; dnspetitie.be and www redirect to it. Email tracking stays off (no branded tracking subdomain in Brevo).
- 2026-12-11: Petition filed in French, Dutch and German (the platform advises all three national languages when asking to be heard); the German text is not yet checked by a native speaker, while the site itself stays NL/FR for now.
- 2026-12-11: Petition text puts the request first and states it targets neither the court order nor the pending appeal (platform tips; the Chamber refuses petitions about a judicial case); the cut-off is worded as Cloudflare's announcement so the unchangeable published text stays true after 2 January.
- 2026-12-11: No GitHub deploy key for now (owner's choice): without JavaScript the countdown shows only the date, so it needs no daily rebuild.
- 2026-12-11: The double opt-in emails keep Brevo's open pixel and click redirects (no switch for transactional emails); tracking is set to anonymous and the privacy notice discloses it, pending Brevo support's answer.
- 2026-12-11: English version added (en, unreviewed) ahead of German, for readers in Belgium who don't read Dutch or French well and for readers abroad; the English petition link falls back to the Dutch page, since the Chamber's platform has no English.
- 2026-12-11: GitHub deploy key added after all (owner's choice, replaces the earlier "no deploy key" line): the server change for issue #1 has to run at a quiet hour without depending on the owner's Mac being on.
- 2026-12-11: The confirmation email is now our own (plain text, one direct link, sent through Brevo's transactional API; the address joins the list when the link is opened) instead of Brevo's double opt-in flow, because Proton-hosted mailboxes refused 9 in 10 of Brevo's confirmations; Brevo's flow stays as the fallback. Brevo still adds its open pixel; links are no longer rewritten.
- 2026-12-11: Our own confirmation email gets the campaign design and a button again (owner's choice: easier to click than a long link); Brevo therefore counts clicks on it anonymously, as it did before, and the full link printed under the button stays uncounted.
