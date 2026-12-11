#!/bin/sh
# Lets GitHub deploy to the server, so deploys no longer depend on the owner's Mac
# (README, "Deploys from GitHub"). Run by the owner: it gives GitHub a key to the server.
#
#   sh scripts/enable-github-deploys.sh         create (or replace) the key and switch on
#   sh scripts/enable-github-deploys.sh --off   switch off and remove the key everywhere
#
# It creates a dedicated SSH key, puts its public half on the server, stores the private
# half as the GitHub secret DEPLOY_SSH_KEY (GitHub never shows it again) and sets the
# variables the Deploy workflow reads. No copy of the private key stays on this computer.
set -eu
alias="${DEPLOY_HOST:-dnspetition}"
marker="github-actions-deploy"
cd "$(dirname "$0")/.."

if [ "${1:-}" = "--off" ]; then
  gh variable set DEPLOY_ENABLED --body false
  gh secret delete DEPLOY_SSH_KEY || true
  ssh "$alias" "sed -i '/ $marker\$/d' ~/.ssh/authorized_keys"
  echo "GitHub deploys are off and GitHub's key is removed from the server."
  exit 0
fi

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
address="$(ssh -G "$alias" 2>/dev/null | awk '$1 == "hostname" { print $2 }')"

ssh-keygen -q -t ed25519 -N "" -C "$marker" -f "$tmp/deploy"
# "restrict": this key can run commands and copy files, nothing else (no forwarding).
# An older GitHub key is replaced; every other key on the server is kept.
printf 'restrict %s\n' "$(cat "$tmp/deploy.pub")" |
  ssh "$alias" "sed -i '/ $marker\$/d' ~/.ssh/authorized_keys && cat >> ~/.ssh/authorized_keys"

# The server's identity, read over the connection this computer already trusts.
printf '%s %s\n' "$address" "$(ssh "$alias" 'cat /etc/ssh/ssh_host_ed25519_key.pub' | cut -d' ' -f1-2)" \
  > "$tmp/known_hosts"

# Prove the new key works the way GitHub will use it, before telling GitHub about it.
ssh -F /dev/null -i "$tmp/deploy" -o IdentitiesOnly=yes -o IdentityAgent=none \
  -o UserKnownHostsFile="$tmp/known_hosts" -o StrictHostKeyChecking=yes "deploy@$address" true

gh secret set DEPLOY_SSH_KEY < "$tmp/deploy"
gh variable set DEPLOY_HOST --body "$address"
gh variable set DEPLOY_KNOWN_HOSTS < "$tmp/known_hosts"
gh variable set DEPLOY_ENABLED --body true
echo "GitHub can now deploy: staging on every push to main, production when started by hand."
