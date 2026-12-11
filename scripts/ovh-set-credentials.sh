#!/bin/sh
# Saves an OVH API token (application key, application secret, consumer key) to
# ~/.config/dnspetition/ovh.env, readable only by you. Input is not echoed.
# Create the token first (see README, "OVH API access").
set -eu
dir="$HOME/.config/dnspetition"
file="$dir/ovh.env"
mkdir -p "$dir" && chmod 700 "$dir"

ask() {
  printf '%s: ' "$1" >&2
  [ -t 0 ] && stty -echo
  IFS= read -r value
  [ -t 0 ] && stty echo
  printf '\n' >&2
  [ -n "$value" ] || { echo "Empty value, nothing saved." >&2; exit 1; }
  printf '%s' "$value"
}

app_key=$(ask "Application key")
app_secret=$(ask "Application secret")
consumer_key=$(ask "Consumer key")

umask 077
{
  echo "OVH_ENDPOINT=ovh-eu"
  echo "OVH_APPLICATION_KEY=$app_key"
  echo "OVH_APPLICATION_SECRET=$app_secret"
  echo "OVH_CONSUMER_KEY=$consumer_key"
} > "$file"
chmod 600 "$file"
echo "Saved to $file"
