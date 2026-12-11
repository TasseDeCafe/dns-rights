import { CONTACT_EMAIL, OWNER_NAME, PETITION_URL, REPO_URL, REQUIRE_OWNER } from 'astro:env/server';
import { siteMode } from '@dns-rights/shared';

if (REQUIRE_OWNER && (!OWNER_NAME || !CONTACT_EMAIL)) {
  throw new Error('OWNER_NAME and CONTACT_EMAIL must be set for a production build.');
}

export const config = {
  petitionUrl: PETITION_URL,
  mode: siteMode(PETITION_URL),
  ownerName: OWNER_NAME || 'Owner name (not set)',
  contactEmail: CONTACT_EMAIL || 'contact@example.invalid',
  repoUrl: REPO_URL,
} as const;
