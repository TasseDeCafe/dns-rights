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

# The server's own check of the live site, every five minutes (one line in the deploy
# user's crontab, replaced on each deploy so it always points at the current script).
job="*/5 * * * * /usr/bin/python3 /opt/dns-rights/monitor/scripts/server-monitor.py > /opt/dns-rights/monitor/last-run.log 2>&1"
{ crontab -l 2> /dev/null | grep -v 'server-monitor.py' || true; echo "$job"; } | crontab -

# Keep the five most recent releases of this environment.
ls -1dt "releases/$env"/2* 2>/dev/null | tail -n +6 | xargs -r rm -rf
echo "deployed $env $release"
