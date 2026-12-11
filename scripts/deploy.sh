#!/bin/sh
# Builds and deploys the site and the signup API to one environment.
# Usage: scripts/deploy.sh staging|production
# Needs SSH access to the server (host alias "dnspetition" locally, or DEPLOY_HOST).
set -eu
env="${1:?usage: scripts/deploy.sh staging|production}"
case "$env" in staging|production) ;; *) echo "unknown environment: $env" >&2; exit 2 ;; esac
host="${DEPLOY_HOST:-dnspetition}"
root=/opt/dns-rights
cd "$(dirname "$0")/.."

# Public build settings for this environment (committed, no secrets).
set -a
. "deploy/env/$env.env"
set +a

pnpm --filter site build
pnpm --filter api build

release="$(date -u +%Y%m%d%H%M%S)-$(git rev-parse --short HEAD)"
echo "Uploading $env release $release"
ssh "$host" "test -f $root/.env.$env" || {
  echo "Missing $root/.env.$env on the server (API settings). See README." >&2
  exit 1
}
rsync -az --delete apps/site/dist/ "$host:$root/releases/$env/$release/"
rsync -az --delete --exclude 'sites/' deploy/caddy/ "$host:$root/caddy/"
ssh "$host" "mkdir -p $root/caddy/sites"
rsync -az "deploy/caddy/sites/$env.caddy" "$host:$root/caddy/sites/"
rsync -az deploy/docker-compose.yml "$host:$root/"
rsync -az apps/api/dist/server.js "$host:$root/api/$env.js"
# The server's own five-minute check (scripts/server-monitor.py; README, "Monitoring").
ssh "$host" "mkdir -p $root/monitor/scripts $root/monitor/deploy/env"
rsync -az scripts/check-live.sh scripts/server-monitor.py "$host:$root/monitor/scripts/"
rsync -az deploy/env/production.env "$host:$root/monitor/deploy/env/"
ssh "$host" sh -s -- "$env" "$release" < deploy/remote-deploy.sh

echo "Smoke test $SITE_URL"
for path in /api/health /nl/ /fr/; do
  curl -fsS -o /dev/null --retry 5 --retry-delay 3 --retry-all-errors "$SITE_URL$path"
done
echo "OK: $SITE_URL"
