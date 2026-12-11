import type { Contact, MailingProvider, OptInRequest, OutgoingMail } from './types.ts';

/**
 * Local development and end-to-end tests: sends nothing, remembers the last
 * requests in memory so tests can assert on them.
 */
export class DevProvider implements MailingProvider {
  readonly name = 'dev';
  readonly outbox: OptInRequest[] = [];

  async requestOptIn(request: OptInRequest): Promise<void> {
    this.outbox.push(request);
    if (this.outbox.length > 50) this.outbox.shift();
    console.info(`[dev-mail] opt-in requested (${request.lang}) → ${request.confirmedUrl}`);
  }

  /** Our own confirmation emails, kept so tests can follow the link in them. */
  readonly mails: OutgoingMail[] = [];
  /** Addresses confirmed through that link. */
  readonly contacts: Contact[] = [];

  async sendConfirmation(mail: OutgoingMail): Promise<void> {
    this.mails.push(mail);
    if (this.mails.length > 50) this.mails.shift();
    console.info(`[dev-mail] confirmation email: ${mail.subject}`);
  }

  async addContact(contact: Contact): Promise<void> {
    this.contacts.push(contact);
    if (this.contacts.length > 50) this.contacts.shift();
    console.info(`[dev-mail] contact confirmed (${contact.lang})`);
  }
}
