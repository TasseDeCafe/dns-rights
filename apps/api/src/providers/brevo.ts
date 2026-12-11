import type { Lang } from '@dns-rights/shared';
import type { MailingProvider, OptInRequest } from './types.ts';

export interface BrevoConfig {
  apiKey: string;
  listId: number;
  /** Double opt-in template id per language. */
  templates: Record<Lang, number>;
  fetch?: typeof fetch;
  endpoint?: string;
}

/** Brevo answers with these codes when the contact already exists or was just asked. */
const ALREADY_KNOWN = new Set([
  'duplicate_parameter',
  'duplicate_request',
  'Request already processed',
]);

export class BrevoError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, code: string | undefined) {
    super(`Brevo request failed with ${status}${code ? ` (${code})` : ''}`);
    this.status = status;
    this.code = code;
  }
}

/**
 * Brevo's double opt-in endpoint: POST /v3/contacts/doubleOptinConfirmation.
 * https://developers.brevo.com/reference/createdoicontact
 */
export class BrevoProvider implements MailingProvider {
  readonly name = 'brevo';
  readonly #config: BrevoConfig;

  constructor(config: BrevoConfig) {
    this.#config = config;
  }

  async requestOptIn({ email, lang, region, confirmedUrl }: OptInRequest): Promise<void> {
    const { apiKey, listId, templates } = this.#config;
    const doFetch = this.#config.fetch ?? fetch;
    const endpoint =
      this.#config.endpoint ?? 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation';

    const attributes: Record<string, string> = { LANG: lang };
    if (region) attributes.REGION = region;

    const res = await doFetch(endpoint, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        email,
        attributes,
        includeListIds: [listId],
        templateId: templates[lang],
        redirectionUrl: confirmedUrl,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (res.ok) return;

    let code: string | undefined;
    try {
      code = ((await res.json()) as { code?: string }).code;
    } catch {
      // Body was not JSON; keep the status only.
    }
    // Same answer for new and existing subscribers: never reveal who is on the list.
    if (res.status === 400 && code && ALREADY_KNOWN.has(code)) return;
    throw new BrevoError(res.status, code);
  }
}
