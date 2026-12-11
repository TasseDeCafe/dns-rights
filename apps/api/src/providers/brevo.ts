import type { Lang } from '@dns-rights/shared';
import type { Contact, MailingProvider, OptInRequest, OutgoingMail } from './types.ts';

export interface BrevoConfig {
  apiKey: string;
  listId: number;
  /** Double opt-in template id per language. */
  templates: Record<Lang, number>;
  /** Sender of our own confirmation email; must be a verified sender in Brevo. */
  sender: { name: string; email: string };
  fetch?: typeof fetch;
  /** Base address of Brevo's API, without trailing slash. */
  baseUrl?: string;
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
    const { listId, templates } = this.#config;
    const attributes: Record<string, string> = { LANG: lang };
    if (region) attributes.REGION = region;

    const res = await this.#post('/contacts/doubleOptinConfirmation', {
      email,
      attributes,
      includeListIds: [listId],
      templateId: templates[lang],
      redirectionUrl: confirmedUrl,
    });
    if (res.ok) return;
    const code = await errorCode(res);
    if (res.status === 400 && code && ALREADY_KNOWN.has(code)) return;
    throw new BrevoError(res.status, code);
  }

  /**
   * POST /v3/smtp/email. Brevo routes the links of the formatted version through its
   * click counter and leaves the text version alone.
   */
  async sendConfirmation({ to, subject, text, html }: OutgoingMail): Promise<void> {
    const res = await this.#post('/smtp/email', {
      sender: this.#config.sender,
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
      tags: ['optin'],
    });
    if (!res.ok) throw new BrevoError(res.status, await errorCode(res));
  }

  /**
   * POST /v3/contacts with updateEnabled, so confirming twice is harmless. Sets the same
   * attributes as Brevo's own double opt-in, including its "confirmed" mark.
   */
  async addContact({ email, lang, region }: Contact): Promise<void> {
    const attributes: Record<string, string> = { LANG: lang, 'DOUBLE_OPT-IN': '1' };
    if (region) attributes.REGION = region;
    const res = await this.#post('/contacts', {
      email,
      attributes,
      listIds: [this.#config.listId],
      updateEnabled: true,
    });
    if (!res.ok) throw new BrevoError(res.status, await errorCode(res));
  }

  #post(path: string, body: unknown): Promise<Response> {
    const doFetch = this.#config.fetch ?? fetch;
    return doFetch(`${this.#config.baseUrl ?? 'https://api.brevo.com/v3'}${path}`, {
      method: 'POST',
      headers: {
        'api-key': this.#config.apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
  }
}

async function errorCode(res: Response): Promise<string | undefined> {
  try {
    return ((await res.json()) as { code?: string }).code;
  } catch {
    // Not JSON: the status alone is reported.
    return undefined;
  }
}
