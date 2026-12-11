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
  /** Sends our own confirmation email instead of the provider's. */
  sendConfirmation(mail: OutgoingMail): Promise<void>;
  /** Adds an address to the list once its owner has confirmed it. */
  addContact(contact: Contact): Promise<void>;
}

export interface OutgoingMail {
  to: string;
  subject: string;
  /** Shown by mail programs that do not display formatted emails. */
  text: string;
  /** The formatted version. */
  html: string;
}

export interface Contact {
  email: string;
  lang: Lang;
  region: Region | undefined;
}
