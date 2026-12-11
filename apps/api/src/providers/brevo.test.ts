import { describe, expect, it, vi } from 'vitest';
import { BrevoError, BrevoProvider } from './brevo.ts';

const request = {
  email: 'jan@example.be',
  lang: 'nl' as const,
  region: 'flanders' as const,
  confirmedUrl: 'https://example.be/nl/signup/confirmed/',
};

function provider(response: Response) {
  const fetch = vi.fn(async () => response);
  const p = new BrevoProvider({
    apiKey: 'k',
    listId: 7,
    templates: { nl: 11, fr: 12, en: 13 },
    sender: { name: 'Campaign', email: 'contact@example.be' },
    fetch,
  });
  return { p, fetch };
}

describe('BrevoProvider', () => {
  it('posts the double opt-in request with the language template', async () => {
    const { p, fetch } = provider(new Response('{}', { status: 201 }));
    await p.requestOptIn(request);
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/contacts/doubleOptinConfirmation');
    expect((init.headers as Record<string, string>)['api-key']).toBe('k');
    expect(JSON.parse(init.body as string)).toEqual({
      email: 'jan@example.be',
      attributes: { LANG: 'nl', REGION: 'flanders' },
      includeListIds: [7],
      templateId: 11,
      redirectionUrl: 'https://example.be/nl/signup/confirmed/',
    });
  });

  it('treats an already-known contact as success', async () => {
    const { p } = provider(
      new Response(JSON.stringify({ code: 'duplicate_parameter' }), { status: 400 }),
    );
    await expect(p.requestOptIn(request)).resolves.toBeUndefined();
  });

  it('throws on other errors', async () => {
    const { p } = provider(new Response(JSON.stringify({ code: 'unauthorized' }), { status: 401 }));
    await expect(p.requestOptIn(request)).rejects.toBeInstanceOf(BrevoError);
  });

  it('sends our own confirmation in a formatted and a text version', async () => {
    const { p, fetch } = provider(new Response('{}', { status: 201 }));
    await p.sendConfirmation({
      to: 'jan@example.be',
      subject: 'Confirm',
      text: 'Link: https://x',
      html: '<a href="https://x">Confirm</a>',
    });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(JSON.parse(init.body as string)).toEqual({
      sender: { name: 'Campaign', email: 'contact@example.be' },
      to: [{ email: 'jan@example.be' }],
      subject: 'Confirm',
      htmlContent: '<a href="https://x">Confirm</a>',
      textContent: 'Link: https://x',
      tags: ['optin'],
    });
  });

  it('adds a confirmed contact to the list, marked as double opt-in', async () => {
    const { p, fetch } = provider(new Response(null, { status: 204 }));
    await p.addContact({ email: 'jan@example.be', lang: 'fr', region: undefined });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.brevo.com/v3/contacts');
    expect(JSON.parse(init.body as string)).toEqual({
      email: 'jan@example.be',
      attributes: { LANG: 'fr', 'DOUBLE_OPT-IN': '1' },
      listIds: [7],
      updateEnabled: true,
    });
  });

  it('throws when sending or adding fails', async () => {
    const { p } = provider(new Response(JSON.stringify({ code: 'unauthorized' }), { status: 401 }));
    await expect(
      p.sendConfirmation({ to: 'a@example.be', subject: 's', text: 't', html: 'h' }),
    ).rejects.toBeInstanceOf(BrevoError);
  });
});
