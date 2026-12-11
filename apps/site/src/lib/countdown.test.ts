import { describe, expect, it } from 'vitest';
import { fr } from '../i18n/fr.ts';
import { nl } from '../i18n/nl.ts';
import { countdownText } from './countdown.ts';

describe('countdownText', () => {
  it('uses the plural, singular, same-day and after-the-date forms', () => {
    expect(countdownText(22, nl.hero)).toBe('Nog 22 dagen tot 2 januari.');
    expect(countdownText(1, nl.hero)).toBe(nl.hero.countdownOne);
    expect(countdownText(0, fr.hero)).toBe(fr.hero.countdownToday);
    expect(countdownText(-3, fr.hero)).toBe(fr.hero.countdownAfter);
  });
});
