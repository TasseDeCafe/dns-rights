import { describe, expect, it } from 'vitest';
import { daysUntil } from './campaign.ts';

describe('daysUntil', () => {
  it('counts calendar days in Belgium', () => {
    expect(daysUntil('2027-01-02', new Date('2026-12-11T12:00:00Z'))).toBe(22);
  });
  it('uses the Belgian date, not UTC, around midnight', () => {
    // 23:30 UTC on 1 January is already 2 January in Brussels.
    expect(daysUntil('2027-01-02', new Date('2027-01-01T23:30:00Z'))).toBe(0);
    expect(daysUntil('2027-01-02', new Date('2027-01-01T22:30:00Z'))).toBe(1);
  });
  it('is negative after the date', () => {
    expect(daysUntil('2027-01-02', new Date('2027-01-05T10:00:00Z'))).toBe(-3);
  });
});
