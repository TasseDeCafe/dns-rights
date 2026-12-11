import {
  CONTACT_EMAIL,
  OWNER_NAME,
  PETITION_URL_FR,
  PETITION_URL_NL,
  REPO_URL,
  REQUIRE_OWNER,
} from 'astro:env/server';
import { siteMode } from '@dns-rights/shared';

if (REQUIRE_OWNER && (!OWNER_NAME || !CONTACT_EMAIL)) {
  throw new Error('OWNER_NAME and CONTACT_EMAIL must be set for a production build.');
}

const petitionUrls = { nl: PETITION_URL_NL, fr: PETITION_URL_FR };

export const config = {
  petitionUrls,
  mode: siteMode(petitionUrls),
  ownerName: OWNER_NAME || 'Owner name (not set)',
  contactEmail: CONTACT_EMAIL || 'contact@example.invalid',
  repoUrl: REPO_URL,
} as const;
