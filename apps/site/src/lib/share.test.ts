import { describe, expect, it } from 'vitest';
import { shareLinks } from './share.ts';

describe('shareLinks', () => {
  const links = shareLinks({
    url: 'https://example.be/fr/',
    message: 'Signez : la pétition',
    emailSubject: 'Sujet',
    emailLabel: 'E-mail',
  });
  const byId = Object.fromEntries(links.map((l) => [l.id, l.href]));

  it('puts the language-specific URL in every link', () => {
    for (const href of Object.values(byId)) {
      expect(decodeURIComponent(href)).toContain('https://example.be/fr/');
    }
  });

  it('encodes the message for WhatsApp', () => {
    expect(byId.whatsapp).toBe(
      `https://wa.me/?text=${encodeURIComponent('Signez : la pétition https://example.be/fr/')}`,
    );
  });

  it('builds a mailto link with subject and body', () => {
    expect(byId.email).toMatch(/^mailto:\?subject=Sujet&body=/);
  });
});
