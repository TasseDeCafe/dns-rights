import type { Lang, Region } from '@dns-rights/shared';

export interface OptInRequest {
  email: string;
  lang: Lang;
  region: Region | undefined;
  /** Absolute URL the confirmation link leads to once the address is confirmed. */
  confirmedUrl: string;
}

/**
 * A mailing-list provider that runs double opt-in itself: it stores the address,
 * sends the confirmation email and handles unsubscribes. Our server keeps nothing.
 */
export interface MailingProvider {
  readonly name: string;
  requestOptIn(request: OptInRequest): Promise<void>;
}
