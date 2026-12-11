#!/bin/sh
# Runs ON the server (piped over SSH by scripts/deploy.sh).
# Usage: sh -s -- <staging|production> <release-id>
set -eu
env="$1"
release="$2"
cd /opt/dns-rights

# Switch the site atomically: Caddy follows the symlink, no restart needed.
ln -sfn "$release" "releases/$env/current.new"
mv -T "releases/$env/current.new" "releases/$env/current"

profiles=""
for e in staging production; do
  [ -e "releases/$e/current" ] && [ -f ".env.$e" ] && profiles="$profiles --profile $e"
done

docker compose $profiles up -d --remove-orphans
docker compose $profiles restart "api-$env"
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile

# Keep the five most recent releases of this environment.
ls -1dt "releases/$env"/2* 2>/dev/null | tail -n +6 | xargs -r rm -rf
echo "deployed $env $release"
