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

Caddy runs on the server's own network (`network_mode: host`), so it sees each visitor's
real address; the signup APIs listen on the server's localhost only (production
`127.0.0.1:8787`, staging `127.0.0.1:8788`). Caddy and `deploy/docker-compose.yml` are
shared by both environments: a change to either reaches production with the next deploy
of any environment.

### Server logs

| Log | Where | What is in it | Kept |
| --- | --- | --- | --- |
| Access log (both sites) | `/data/logs/access.log` in the Docker volume `caddy_data` | Time, address requested, status, size, duration and a shortened visitor address (IPv4: first two of four numbers; IPv6: first 32 bits). No headers, so no browser name, referrer or cookies. | New file every day; deleted 10 days after it is closed (at most 12 days, the privacy notice says 14) |
| Caddy container log | `docker compose logs caddy` | Start-up, certificate and error messages. No visitor requests. | 3 files of 10 MB; emptied when the container is recreated |
| API container logs | `docker compose logs api-production` (or `api-staging`) | Start-up line and mail provider errors, never an email or IP address. Staging also logs one line per signup (language only). | Same |
| System journal | `journalctl` (root only) | SSH log-in attempts with full addresses, fail2ban bans. Nothing about site visitors. | Ubuntu's default |

Read the access log with
`ssh dnspetition 'cd /opt/dns-rights && docker compose exec -T caddy tail /data/logs/access.log'`.
The container log limits come from `/etc/docker/daemon.json` (written by
`deploy/cloud-init.yaml`), not from the compose file.

If the API log (or `scripts/status.sh`) says "Caddy passed a private client address", Caddy is no longer
passing visitors' real addresses (this happened to all IPv6 visitors on 2026-12-11, when
Caddy sat behind Docker's published ports). Those signups then share one bucket of 120
per 10 minutes instead of 5 per visitor; check `client_ip` in the access log.

### Deploys from GitHub

`.github/workflows/deploy.yml` deploys staging on every push to `main` and production
when started by hand (Actions → Deploy → Run workflow). It stays off until the owner
runs, once:

```sh
sh scripts/enable-github-deploys.sh
```

That gives GitHub its own SSH key to the server (the private half exists only as the
GitHub secret `DEPLOY_SSH_KEY`) and sets the variables `DEPLOY_HOST`,
`DEPLOY_KNOWN_HOSTS` and `DEPLOY_ENABLED`. Run it again to replace the key, or with
`--off` to remove it everywhere. The key can do on the server what the `deploy` user
can, so anyone who can push to `main` or start a workflow can change the server.
`PRODUCTION_LIVE=true` would add a nightly production rebuild (not needed for now).

After a deploy that changes Caddy or `deploy/docker-compose.yml`, run
`scripts/verify-server.sh`: it checks both sites, the signup path (without sending an
email), that visitors are logged with real addresses and that the API port is closed.

### Monitoring

No analytics, no cookies: only the server's own logs and the mail provider's totals.

- **Alerts.** `.github/workflows/monitor.yml` runs `scripts/check-live.sh` every ten
  minutes from GitHub: the pages load and show the signup form, the signup API answers
  and accepts a form (a test without consent, so no email is sent), the mail provider is
  not refusing signups, the redirects work and the certificate is not about to expire.
  When the checks fail twice in a row it opens an issue labelled `monitor` that mentions
  the owner (GitHub emails them), and closes it when the checks pass again. GitHub pauses
  scheduled workflows after 60 days without a commit; it emails the owner before it does.
- **Second watcher, on the server.** GitHub does not always start scheduled workflows
  (on launch day it started none). So the server also runs the same checks itself every
  five minutes (`scripts/server-monitor.py`, a cron job of the `deploy` user that every
  deploy reinstalls). After two failures in a row it emails the contact address through
  Brevo, and once more when the checks pass again. It cannot notice the whole server
  being unreachable, or Brevo itself being down: that is what the GitHub workflow is
  for. `ssh dnspetition python3 /opt/dns-rights/monitor/scripts/server-monitor.py --test`
  sends a test email.
- **Report.** `scripts/status.sh [hours]` prints the same checks plus, from the server:
  load, containers, page views, server errors, signup outcomes per reason, and Brevo's
  totals (sent, delivered, refused per mailbox provider, what is left of the plan).
  Counts only, never an address.
- The signup API logs one line per attempt (`[subscribe] ok lang=nl`: outcome and
  language, nothing else) and `/api/health` says `"mail":"failing"` after two mail
  provider errors in a row.
- Brevo's totals need a second API key, `dnspetition-status`: restricted, "Emails
  transactionnels" and "Compte" read-only. It lives only on the server, outside the
  signup API's settings: `SECRET_FILE=/opt/dns-rights/.env.status sh
  scripts/set-server-secret.sh production BREVO_STATS_KEY`.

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

Set up on 2026-12-11:

- Domain dnspetition.be authenticated (brevo-code TXT, DKIM CNAMEs, DMARC at OVH).
- Sender `DNS-petitie / Pétition DNS <contact@dnspetition.be>`; contact@ forwards to the
  owner's inbox (OVH email redirect).
- List 3 "Campagne DNS-petitie / Pétition DNS"; contact attributes `LANG`, `REGION`.
- Double opt-in templates: #2 Dutch, #1 French, #3 English, all with the tag `optin` (required:
  without it Brevo answers "An active DOI template does not exist"). Source in
  `docs/emails/`.
- API key `dnspetition-mail`: restricted to "contact" and "Emails transactionnels" (both
  "Tous"), usable only from the server's IPs. Stored in `/opt/dns-rights/.env.production`
  with `sh scripts/set-server-secret.sh production BREVO_API_KEY` (hidden input, sent
  over SSH standard input). It replaces `dnspetition-server` (contacts only), which was
  enough for Brevo's own double opt-in but cannot send our confirmation email.
- Confirmation emails: the API sends its own email (button, plus a text version) and adds the address to
  the list when its link is opened (`docs/emails/README.md` explains why). That needs
  two more lines in `/opt/dns-rights/.env.production`: `CONFIRM_SECRET` (random, made on
  the server with `openssl rand -base64 48`; never leaves it) and `OWNER_NAME` (signs the
  email). Remove `CONFIRM_SECRET` and restart the API to go back to Brevo's own flow.
- Transactional emails (the double opt-in confirmations): Brevo cannot switch tracking
  off here, only make it anonymous. Set on 2026-12-11: Paramètres → Email transactionnel
  → Suivi → "Suivi anonyme des emails ?" = Oui (opens and clicks are counted but not
  linked to a contact).
- Turn off open and click tracking in every campaign (the privacy notice promises it).

## Project files

- `AGENTS.md`: conventions and rules for AI agents working in this repo.
- `DECISIONS.md`: every deviation from the brief, one line each.
- `docs/brief.md`: the original brief (if published).
