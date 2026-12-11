#!/bin/sh
# Checks the live server after a deploy that touched Caddy or docker-compose.yml.
# Usage: scripts/verify-server.sh [since]
#   since: Unix time of the deploy; only log entries after it are judged (default: now).
# Prints one line per check and counts only, never an address. Exit code 1 if any failed.
# Sends no email: the signup it posts has no consent, so the API refuses it.
set -u
host="${DEPLOY_HOST:-dnspetition}"
since="${1:-$(date +%s)}"
cd "$(dirname "$0")/.."
site_url() { sed -n 's/^SITE_URL=//p' "deploy/env/$1.env"; }
prod="$(site_url production)"
staging="$(site_url staging)"
failed=0
check() { # check <description> <command...>
  desc="$1"
  shift
  if "$@" > /dev/null 2>&1; then echo "ok    $desc"; else
    echo "FAIL  $desc"
    failed=1
  fi
}
health() { curl -fsS -m 15 "$1/api/health" | grep -q '"ok":true'; }
status() { [ "$(curl -s -m 15 -o /dev/null -w '%{http_code}' "$2")" = "$1" ]; }
refuses_without_consent() {
  curl -s -m 15 -o /dev/null -w '%{http_code} %{redirect_url}' -X POST -H "Origin: $prod" \
    -d 'email=check%40example.be&lang=nl' "$prod/api/subscribe" | grep -q '^303 .*/nl/signup/error/consent/$'
}
www_redirects() {
  curl -s -m 15 -o /dev/null -w '%{redirect_url}' "$(echo "$prod" | sed 's#://#://www.#')/" | grep -q "^$prod/"
}
api_port_closed() { ! curl -s -m 5 -o /dev/null "http://${prod#https://}:8787/api/health"; }

check "production API answers through Caddy" health "$prod"
check "staging API answers through Caddy" health "$staging"
check "production signup form reaches the API (refused: no consent)" refuses_without_consent
check "production /nl/ loads" status 200 "$prod/nl/"
check "production /fr/ loads" status 200 "$prod/fr/"
check "www redirects to the main address" www_redirects
check "the API port is closed to the outside" api_port_closed

# One IPv6 request from the server to itself: behind Docker's published ports it would be
# logged with the bridge gateway's private address, on the host network with a real one.
ssh "$host" "curl -6 -s -m 10 -o /dev/null $prod/nl/" > /dev/null 2>&1 && sent6=1 || sent6=0
counts="$(ssh "$host" "docker exec -i dns-rights-caddy-1 sh -s -- $since" << 'REMOTE'
awk -v since="$1" '
{
  ts = 0; if (match($0, /"ts":[0-9]+/)) ts = substr($0, RSTART + 5, RLENGTH - 5) + 0
  if (ts < since) next
  ip = ""; if (match($0, /"client_ip":"[^"]*"/)) ip = substr($0, RSTART + 13, RLENGTH - 14)
  if (ip ~ /^(10|127)\./ || ip ~ /^172\.(1[6-9]|2[0-9]|3[01])\./ || ip ~ /^192\.168\./) private++
  else if (ip ~ /:/) v6++
  else v4++
}
END { printf "%d %d %d\n", v4, v6, private }' /data/logs/access.log
REMOTE
)"
set -- $counts
v4="${1:-?}" v6="${2:-?}" private="${3:-?}"
echo "      access log since $since: $v4 real IPv4, $v6 real IPv6, $private private-address requests"
check "no visitor is logged with a private address" [ "$private" = 0 ]
if [ "$sent6" = 1 ]; then
  check "IPv6 visitors are logged with a real address" [ "$v6" -ge 1 ]
else
  echo "skip  the server could not send itself an IPv6 request"
fi
check "the Caddy container log holds no visitor requests" \
  ssh "$host" '! docker logs dns-rights-caddy-1 2>&1 | grep -q http.log.access'
check "the production API saw no private client address" \
  ssh "$host" '! docker logs dns-rights-api-production-1 2>&1 | grep -q "private client address"'
exit "$failed"
