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

1. In GitHub: **Settings → Environments → production → Variables**, set
   `PETITION_URL_NL` and `PETITION_URL_FR` to the petition's Dutch and French pages on
   petitions.lachambre.be (switch the language on the petition page to get the other
   address). Setting just one already works: both languages then link to it.
2. **Actions → Deploy → Run workflow → production**, then approve the run.

Every call to action now says "Sign on the Chamber's website" and links to the petition.
Do the same on the `staging` environment first if you want to check it.

### Update the signature counter

Edit `apps/site/src/data/signatures.json` on GitHub (pencil icon) and commit to `main`:

```json
{ "updated": "2027-01-10", "total": 1234, "regions": { "flanders": 700, "wallonia": 400, "brussels": 134 } }
```

Then run the production deploy as above. A typo fails the build instead of showing a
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

### One-time server setup (OVH Public Cloud, about €6 per month)

1. Create an Ubuntu 26.04 instance (d2-2, region Gravelines) in the Public Cloud project
   with the SSH key `~/.ssh/dnspetition_ed25519.pub`. Allow ports 22, 80 and 443.
2. Install Docker, create a `deploy` user in the `docker` group and the app directory:
   ```sh
   apt-get update && apt-get install -y docker.io docker-compose-v2 rsync
   adduser --disabled-password deploy && usermod -aG docker deploy
   install -d -o deploy -g deploy /opt/dns-rights/releases /opt/dns-rights/api
   ```
3. Create `/opt/dns-rights/.env` (owned by `deploy`, mode 600) with `SITE_DOMAIN`,
   `ACME_EMAIL`, `SITE_ORIGIN`, `MAIL_PROVIDER=brevo` and the `BREVO_*` values
   (see `.env.example`).
4. Point the domain's `A`/`AAAA` records (and `www`) at the server. Caddy gets TLS
   certificates automatically.
5. In GitHub, create the environments `staging` and `production` (production with
   "Required reviewers": you). In each, set the variables `SITE_URL`, `OWNER_NAME`,
   `CONTACT_EMAIL`, `PETITION_URL_NL` and `PETITION_URL_FR` (empty for now), `DEPLOY_HOST`, `DEPLOY_USER`,
   `DEPLOY_DIR` (`/opt/dns-rights`), `DEPLOY_KNOWN_HOSTS` (output of
   `ssh-keyscan <host>`), and the secret `DEPLOY_SSH_KEY` (a key allowed for `deploy`).
   Finally set the repository variable `DEPLOY_ENABLED=true`.

Pushes to `main` then deploy to staging. Production deploys are started by hand and
need your approval; a nightly run keeps the countdown correct for visitors without
JavaScript. Each deploy keeps the last five releases on the server.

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
