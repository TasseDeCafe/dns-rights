#!/bin/sh
# Stores one secret in an API settings file on the server, without echoing it and
# without putting it on a command line. Usage:
#   sh scripts/set-server-secret.sh <production|staging> <NAME>
# Example: sh scripts/set-server-secret.sh production BREVO_API_KEY
set -eu
env="${1:?usage: set-server-secret.sh <production|staging> <NAME>}"
name="${2:?usage: set-server-secret.sh <production|staging> <NAME>}"
host="${DEPLOY_HOST:-dnspetition}"
file="${SECRET_FILE:-/opt/dns-rights/.env.$env}"
case "$name" in *[!A-Z0-9_]*|'') echo "Invalid name: $name" >&2; exit 2 ;; esac

printf '%s for %s: ' "$name" "$env" >&2
[ -t 0 ] && stty -echo
IFS= read -r value
[ -t 0 ] && stty echo
printf '\n' >&2
[ -n "$value" ] || { echo "Empty value, nothing saved." >&2; exit 1; }

# The value travels over SSH's standard input, never as an argument.
printf '%s=%s\n' "$name" "$value" | ssh "$host" "umask 077; f='$file'; touch \"\$f\"; grep -v '^$name=' \"\$f\" > \"\$f.new\" || true; cat >> \"\$f.new\"; mv \"\$f.new\" \"\$f\""
echo "Saved $name in $file on $host"
