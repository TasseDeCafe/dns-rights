import type { Lang } from './langs.ts';

/** Why a signup failed. Each reason has its own static page, so no JavaScript is needed. */
export const SIGNUP_ERRORS = ['consent', 'email', 'rate', 'origin', 'server', 'link'] as const;
export type SignupError = (typeof SIGNUP_ERRORS)[number];

/** Pages the API redirects to after a form post. Kept here so site and API agree. */
export const signupPaths = {
  checkInbox: (lang: Lang) => `/${lang}/signup/check-inbox/`,
  confirmed: (lang: Lang) => `/${lang}/signup/confirmed/`,
  error: (lang: Lang, reason: SignupError) => `/${lang}/signup/error/${reason}/`,
} as const;

/** Form field names shared by the signup form and the API. */
export const SIGNUP_FIELDS = {
  email: 'email',
  lang: 'lang',
  region: 'region',
  consent: 'consent',
  /** Honeypot: hidden from people, filled in by naive bots. */
  website: 'website',
} as const;
