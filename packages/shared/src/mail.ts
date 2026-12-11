import type { Lang } from './langs.ts';

/**
 * Sender name of the campaign's emails, as set in Brevo (docs/emails/README.md).
 * The site shows it after signing up, so people know which email to look for.
 */
export const MAIL_SENDER_NAME = 'DNS-petitie / Pétition DNS';

/**
 * Subject of the confirmation email per language: the same in our own email and in
 * Brevo's templates (docs/emails), and shown on the page after signing up.
 */
export const CONFIRMATION_SUBJECTS: Record<Lang, string> = {
  nl: 'Bevestig je inschrijving voor de DNS-petitie',
  fr: 'Confirmez votre inscription à la pétition DNS',
  en: 'Confirm your sign-up for the DNS petition',
};

/** Label of the button in the confirmation email, also named on the page after signing up. */
export const CONFIRMATION_BUTTONS: Record<Lang, string> = {
  nl: 'Bevestig mijn inschrijving',
  fr: 'Confirmer mon inscription',
  en: 'Confirm my sign-up',
};

/** The confirmation link in our own email leads here; the API adds the address to the list. */
export const CONFIRM_PATH = '/api/confirm';
