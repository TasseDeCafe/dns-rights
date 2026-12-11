# DNS petition campaign site

An independent citizen initiative: a small Dutch and French website that explains the
withdrawal of Cloudflare's public DNS resolver 1.1.1.1 from Belgium on 2 January 2027
and sends people to sign a petition on the Belgian Chamber of Representatives'
platform. It never collects signatures itself.

- Static pages (Astro), about 13 KB per page, no cookies, no trackers, no third-party
  requests, works without JavaScript.
- A tiny signup API (Hono) that hands email addresses to an EU mailing provider for
  double opt-in. The server stores no email addresses.
- Hosted in the EU on one server running Caddy, not behind Cloudflare.

## Everyday tasks for the owner

### Switch to live mode when the Chamber publishes the petition

1. On GitHub, edit `deploy/env/production.env` (pencil icon) and paste the petition's
   Dutch and French pages on petitions.lachambre.be into `PETITION_URL_NL` and
   `PETITION_URL_FR` (switch the language on the petition page to get the other
   address). Setting just one already works: both languages then link to it.
2. Commit, then deploy production (see "Deployment").

Every call to action now says "Sign on the Chamber's website" and links to the petition.
To preview live mode first, do the same in `deploy/env/staging.env`.

### Update the signature counter

Edit `apps/site/src/data/signatures.json` on GitHub (pencil icon) and commit to `main`:

```json
{ "updated": "2027-01-10", "total": 1234, "regions": { "flanders": 700, "wallonia": 400, "brussels": 134 } }
```

Then deploy production (see "Deployment"). A typo fails the build instead of showing a
wrong number.

### Change the text

The copy lives in `apps/site/src/i18n/nl.ts` and `fr.ts`. Factual sentences must stay
within the facts listed on the sources page (`apps/site/src/data/facts.ts`).

## Development

Requirements: Node 24, pnpm 11, Docker (for end-to-end tests).

```sh
pnpm install
cp .env.example .env
pnpm dev            # http://localhost:4321/nl/ — signups are logged, not sent
pnpm check          # lint, types, unit tests
pnpm --filter e2e build && pnpm test:e2e   # Playwright against the production Caddy config
```

CI runs all of this plus accessibility (axe), Lighthouse (mobile, 95+ required) and a
link check on every push and pull request.

## Deployment

One Hetzner Cloud server (CX23, Falkenstein, Ubuntu 26.04, about €6.50 a month) runs
Caddy and the signup API for both environments:

| Environment | Address | Mail | Deployed |
| --- | --- | --- | --- |
| staging | https://staging.dnspetition.be (not indexed) | logged, never sent | every push to `main` |
| production | https://dnspetition.be | Brevo double opt-in | by hand, with the owner's approval |

`scripts/deploy.sh staging|production` builds with `deploy/env/<env>.env`, uploads a new
release next to the old ones, switches it atomically and smoke-tests it. It needs the
SSH alias `dnspetition` (user `deploy`, key `~/.ssh/dnspetition_ed25519`). The server's
API settings live in `/opt/dns-rights/.env.staging` and `.env.production` (never in git).

The server was created with `deploy/cloud-init.yaml` (deploy user, Docker, key-only SSH,
automatic security updates) behind the Hetzner firewall `dnspetition-web`
(ports 22, 80, 443). Manage it with `hcloud` (context `dnspetition`).

### Deploys from GitHub

`.github/workflows/deploy.yml` stays off until the repository variable `DEPLOY_ENABLED`
is `true`. It needs a dedicated SSH key for GitHub (secret `DEPLOY_SSH_KEY`, its public
half in the server's `~deploy/.ssh/authorized_keys`), and the variables `DEPLOY_HOST`
and `DEPLOY_KNOWN_HOSTS` (output of `ssh-keyscan <host>`). Production stays manual; set
`PRODUCTION_LIVE=true` after launch for the nightly rebuild.

### OVH API access (DNS, VPS, email redirects)

`scripts/ovh <command>` runs OVH's official CLI in Docker (the Homebrew build is not
notarized for macOS). It reads a scoped API token from `~/.config/dnspetition/ovh.env`,
outside the repository. To create or renew the token (valid 30 days):

1. Open https://eu.api.ovh.com/createToken/ with rights limited to `/domain`, `/domain/zone`,
   `/vps` and `/email/domain` (GET, plus POST/PUT/DELETE on the zones, POST on VPS and
   email domains).
2. Run `sh scripts/ovh-set-credentials.sh` and paste the three values (input is hidden).
3. Check: `scripts/ovh domain-zone list`.

### Mailing provider (Brevo)

1. Create a list, and contact attributes `LANG` (text) and `REGION` (text).
2. Create one double opt-in template per language. It must contain the confirmation
   link and the unsubscribe link.
3. Sign Brevo's data-processing agreement.
4. Put the API key, list id and template ids in the server's `.env`.

## Project files

- `AGENTS.md`: conventions and rules for AI agents working in this repo.
- `DECISIONS.md`: every deviation from the brief, one line each.
- `docs/brief.md`: the original brief (if published).
