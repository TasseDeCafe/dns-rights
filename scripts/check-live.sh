#!/bin/sh
# Checks from the outside that the live site is up and that a signup can get through.
# Usage: scripts/check-live.sh [site address]   (default: production)
# Prints one line per check; exit code 1 if any failed. Run by the Monitor workflow every
# ten minutes and by scripts/status.sh.
# Sends no email: the signup it posts has no consent, so the API refuses it.
set -u
cd "$(dirname "$0")/.."
prod="$(sed -n 's/^SITE_URL=//p' deploy/env/production.env)"
site="${1:-$prod}"
host="${site#https://}"
failed=0
check() { # check <description> <command...>: three tries, so one slow answer is not an alarm
  desc="$1"
  shift
  for try in 1 2 3; do
    if "$@" > /dev/null 2>&1; then
      echo "ok    $desc"
      return
    fi
    [ "$try" = 3 ] || sleep 5
  done
  echo "FAIL  $desc"
  failed=1
}
get() { curl -fsS -m 15 "$site$1"; }
page_with_form() { get "$1" | grep -q 'action="/api/subscribe"'; }
status() { [ "$(curl -s -m 15 -o /dev/null -w '%{http_code}' "$2")" = "$1" ]; }
health_has() { get /api/health | grep -q "$1"; }
mail_not_failing() {
  body="$(get /api/health)" || return 1
  ! echo "$body" | grep -q '"mail":"failing"'
}
refuses_without_consent() {
  curl -s -m 15 -o /dev/null -w '%{http_code} %{redirect_url}' -X POST -H "Origin: $site" \
    -d 'email=check%40example.be&lang=nl' "$site/api/subscribe" | grep -q '^303 .*/nl/signup/error/consent/$'
}
redirects_here() { curl -s -m 15 -o /dev/null -w '%{redirect_url}' "$1" | grep -q "^$site/"; }
certificate_valid_for_two_weeks() {
  echo | openssl s_client -servername "$host" -connect "$host:443" 2> /dev/null |
    openssl x509 -noout -checkend 1209600
}

for lang in nl fr en; do
  check "/$lang/ loads and shows the signup form" page_with_form "/$lang/"
done
check "the page shown after signing up loads" status 200 "$site/nl/signup/check-inbox/"
check "the signup API answers" health_has '"ok":true'
check "the signup form reaches the API (refused: no consent)" refuses_without_consent
check "the mail provider accepts signups (no errors in a row)" mail_not_failing
check "the certificate is valid for at least two more weeks" certificate_valid_for_two_weeks
if [ "$site" = "$prod" ]; then
  check "signups go to the real mailing list (not the test one)" health_has '"provider":"brevo"'
  check "www redirects to the main address" redirects_here "https://www.$host/"
  check "dnspetitie.be redirects to the main address" redirects_here "https://dnspetitie.be/"
fi
exit "$failed"
