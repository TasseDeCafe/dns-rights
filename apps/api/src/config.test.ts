import { describe, expect, it } from 'vitest';
import { loadEnv } from './config.ts';

describe('loadEnv', () => {
  it('treats empty values as unset, like the lines in .env.example', () => {
    const env = loadEnv({
      SITE_ORIGIN: 'http://localhost:4321',
      MAIL_PROVIDER: 'dev',
      BREVO_LIST_ID: '',
      BREVO_TEMPLATE_FR: '',
      PORT: '',
    });
    expect(env.BREVO_LIST_ID).toBeUndefined();
    expect(env.PORT).toBe(8787);
  });

  it('strips a trailing slash from the site origin', () => {
    expect(loadEnv({ SITE_ORIGIN: 'https://example.be/' }).SITE_ORIGIN).toBe('https://example.be');
  });

  it('requires the Brevo settings when Brevo is the provider', () => {
    expect(() => loadEnv({ SITE_ORIGIN: 'https://example.be', MAIL_PROVIDER: 'brevo' })).toThrow(
      /BREVO_API_KEY/,
    );
  });
});
