import { describe, expect, it } from 'vitest';
import { petitionUrlFor, siteMode } from './petition.ts';

const NL = 'https://dekamer.mijnopinie.belgium.be/processes/petitions/f/1/petitions/42';

describe('siteMode', () => {
  it('is prelaunch when the URL is missing or blank', () => {
    expect(siteMode(undefined)).toBe('prelaunch');
    expect(siteMode('')).toBe('prelaunch');
    expect(siteMode('   ')).toBe('prelaunch');
  });
  it('is live when a URL is set', () => {
    expect(siteMode(NL)).toBe('live');
  });
});

describe('petitionUrlFor', () => {
  it('returns null in prelaunch mode', () => {
    expect(petitionUrlFor('', 'nl')).toBeNull();
  });
  it('keeps the Dutch host for Dutch and sets the locale', () => {
    expect(petitionUrlFor(NL, 'nl')).toBe(`${NL}?locale=nl`);
  });
  it('switches to the French host for French', () => {
    expect(petitionUrlFor(NL, 'fr')).toBe(
      'https://lachambre.monopinion.belgium.be/processes/petitions/f/1/petitions/42?locale=fr',
    );
  });
  it('works whichever host was configured', () => {
    const fr = NL.replace('dekamer.mijnopinie', 'lachambre.monopinion');
    expect(petitionUrlFor(fr, 'nl')).toBe(`${NL}?locale=nl`);
  });
  it('replaces an existing locale parameter', () => {
    expect(petitionUrlFor(`${NL}?locale=fr`, 'nl')).toBe(`${NL}?locale=nl`);
  });
  it('leaves URLs outside the platform untouched', () => {
    expect(petitionUrlFor('https://example.org/x', 'fr')).toBe('https://example.org/x');
  });
});
