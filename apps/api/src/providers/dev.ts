import type { MailingProvider, OptInRequest } from './types.ts';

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
}
