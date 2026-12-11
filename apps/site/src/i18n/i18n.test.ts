import { readFileSync } from 'node:fs';
import {
  CONFIRMATION_BUTTONS,
  CONFIRMATION_SUBJECTS,
  LANGS,
  MAIL_SENDER_NAME,
} from '@dns-rights/shared';
import { describe, expect, it } from 'vitest';
import { FACT_IDS, FACTS, SOURCES } from '../data/facts.ts';
import { dictionaries, fill } from './index.ts';

type Leaf = { path: string; value: unknown };

function leaves(value: unknown, path = ''): Leaf[] {
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
  }
  return [{ path, value }];
}

const placeholders = (s: unknown) =>
  typeof s === 'string' ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort() : [];

const reference = leaves(dictionaries.nl);

describe.each(LANGS.filter((l) => l !== 'nl'))('%s dictionary', (lang) => {
  const own = leaves(dictionaries[lang]);

  it('has exactly the same keys as Dutch', () => {
    expect(own.map((l) => l.path)).toEqual(reference.map((l) => l.path));
  });

  it('uses the same placeholders as Dutch in every string', () => {
    const ownByPath = new Map(own.map((l) => [l.path, l.value]));
    for (const { path, value } of reference) {
      expect(placeholders(ownByPath.get(path)), path).toEqual(placeholders(value));
    }
  });
});

describe.each(LANGS)('%s dictionary', (lang) => {
  const dict = dictionaries[lang];

  it('has no empty strings', () => {
    for (const { path, value } of leaves(dict)) {
      if (typeof value === 'string') expect(value.trim(), path).not.toBe('');
    }
  });

  it('describes every fact on the sources page, and nothing else', () => {
    expect(Object.keys(dict.pages.sources.claims).sort()).toEqual([...FACT_IDS].sort());
  });

  it('labels the signup as campaign updates, not a signature', () => {
    expect(dict.signup.notSignature.length).toBeGreaterThan(0);
  });

  it('names the confirmation email by the subject, sender and button it really has', () => {
    const emails = new URL('../../../../docs/emails/', import.meta.url);
    const read = (name: string) => readFileSync(new URL(name, emails), 'utf8');
    // Brevo's fallback templates use the same subject and button as our own email.
    expect(read(`doi-${lang}.html`)).toContain(`>${CONFIRMATION_BUTTONS[lang]}</a>`);
    expect(read(`subject-${lang}.txt`).trim()).toBe(CONFIRMATION_SUBJECTS[lang]);
    expect(read('README.md')).toContain(`Sender: \`${MAIL_SENDER_NAME} <`);
    const text = dict.pages.checkInbox.steps.join(' ');
    for (const part of ['{sender}', '{subject}', '{button}']) expect(text).toContain(part);
  });
});

describe('facts', () => {
  it('point at known sources', () => {
    for (const fact of Object.values(FACTS)) expect(SOURCES).toHaveProperty(fact.source);
  });
});

describe('fill', () => {
  it('replaces placeholders', () => {
    expect(fill('{n} of {total}', { n: 1, total: 2 })).toBe('1 of 2');
  });
  it('throws on a missing value', () => {
    expect(() => fill('{name}', {})).toThrow();
  });
});
