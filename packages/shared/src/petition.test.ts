import { describe, expect, it } from 'vitest';
import { petitionUrlFor, siteMode } from './petition.ts';

const FR = 'https://petitions.lachambre.be/fr/petitions/pas-de-blocage-des-resolveurs-dns';
const NL = 'https://petitions.lachambre.be/nl/petitie/geen-blokkering-van-dns-resolvers';

describe('siteMode', () => {
  it('is prelaunch when no address is set, or only blanks', () => {
    expect(siteMode({})).toBe('prelaunch');
    expect(siteMode({ nl: '', fr: '   ' })).toBe('prelaunch');
  });
  it('is live as soon as one address is set', () => {
    expect(siteMode({ fr: FR })).toBe('live');
  });
});

describe('petitionUrlFor', () => {
  it('returns null in prelaunch mode', () => {
    expect(petitionUrlFor({}, 'nl')).toBeNull();
  });
  it("uses each language's own address", () => {
    expect(petitionUrlFor({ nl: NL, fr: FR }, 'nl')).toBe(NL);
    expect(petitionUrlFor({ nl: NL, fr: FR }, 'fr')).toBe(FR);
  });
  it('falls back to the other language when one address is missing', () => {
    expect(petitionUrlFor({ fr: FR }, 'nl')).toBe(FR);
    expect(petitionUrlFor({ nl: ' ', fr: FR }, 'nl')).toBe(FR);
  });
  it('rejects a malformed address instead of linking to it', () => {
    expect(() => petitionUrlFor({ fr: 'not a url' }, 'fr')).toThrow();
  });
});
