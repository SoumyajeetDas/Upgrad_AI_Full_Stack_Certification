// Existing tests written by the team. Do they cover the risky cases?
import { describe, expect, it } from 'vitest';
import { applyFxMarkup } from '../src/fx/applyFxMarkup.js';

describe('applyFxMarkup', () => {
  it('₹100.00 → ₹1.50', () => {
    expect(applyFxMarkup(10_000)).toBe(150);
  });
  it('₹1,000.00 → ₹15.00', () => {
    expect(applyFxMarkup(100_000)).toBe(1_500);
  });
  it('₹10,000.00 → ₹150.00', () => {
    expect(applyFxMarkup(1_000_000)).toBe(15_000);
  });
  it('zero → zero', () => {
    expect(applyFxMarkup(0)).toBe(0);
  });
});
