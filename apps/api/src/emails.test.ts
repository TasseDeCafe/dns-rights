import { LANGS } from '@dns-rights/shared';
import { describe, expect, it } from 'vitest';
import { confirmationEmail } from './emails.ts';

const ctx = {
  link: 'https://example.be/api/confirm?lang=nl&t=abc',
  siteOrigin: 'https://example.be',
  contactEmail: 'contact@example.be',
  ownerName: 'A & B <Owner>',
};

describe.each(LANGS)('confirmation email (%s)', (lang) => {
  const mail = confirmationEmail(lang, ctx);

  it('says the same in both versions', () => {
    const visible = mail.html
      .replace(/<title>[^<]*<\/title>/, '')
      .replace(/<br>/g, ' ')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
    // Every line of the text version, except the link and the line that introduces it
    // (the formatted version has a button there).
    const lines = mail.text
      .split('\n')
      .filter((l) => l && !l.includes('https://') && !l.endsWith(':'));
    for (const line of lines) {
      for (const sentence of line.split(/(?<=[.:?]) /)) expect(visible).toContain(sentence);
    }
  });

  it('escapes what it puts into the formatted version', () => {
    expect(mail.html).toContain('A &amp; B &lt;Owner&gt;');
    expect(mail.html).toContain('href="https://example.be/api/confirm?lang=nl&amp;t=abc"');
  });

  it('signs with the campaign name alone when no owner name is set', () => {
    const unsigned = confirmationEmail(lang, { ...ctx, ownerName: undefined });
    expect(unsigned.text).not.toContain('Owner');
    expect(unsigned.html).not.toContain('<br><br>');
  });
});
