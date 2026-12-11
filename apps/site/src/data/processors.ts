import type { Lang } from '@dns-rights/shared';

/**
 * Data processors named in the privacy notice. DRAFT: the owner confirms the
 * providers (and signs their data-processing agreements) before production.
 */
export const processors: Record<Lang, { mail: string; host: string }> = {
  nl: { mail: 'Brevo (Frankrijk)', host: 'Hetzner Online (Duitsland)' },
  fr: { mail: 'Brevo (France)', host: 'Hetzner Online (Allemagne)' },
  en: { mail: 'Brevo (France)', host: 'Hetzner Online (Germany)' },
};
