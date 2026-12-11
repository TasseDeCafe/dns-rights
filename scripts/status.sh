#!/bin/sh
# Health report: is the site up, can people sign up, and are confirmation emails arriving?
# Usage: scripts/status.sh [hours]   (default: the last 24 hours)
# 1. Outside checks (scripts/check-live.sh).
# 2. On the server: load, containers, visitors, errors, signup outcomes.
# 3. Brevo: emails sent, delivered and refused, and what is left of the plan
#    (needs the read-only status key on the server: README, "Monitoring").
# Prints counts only: never an email address, never a visitor's address.
set -u
host="${DEPLOY_HOST:-dnspetition}"
hours="${1:-24}"
cd "$(dirname "$0")/.."
site="$(sed -n 's/^SITE_URL=//p' deploy/env/production.env)"

echo "== From the outside ($site)"
scripts/check-live.sh "$site"
failed=$?
ssh -o ConnectTimeout=15 "$host" python3 - "$hours" "${site#https://}" < scripts/status-remote.py || failed=1
exit "$failed"
