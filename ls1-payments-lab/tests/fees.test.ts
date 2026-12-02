// Existing tests written by the team. Do they cover the risky cases?
import { describe, expect, it } from 'vitest';
import { calculateFee, FeeError } from '../src/fees/calculateFee.js';

describe('calculateFee', () => {
  it('STARTER: ₹1,000.00 → ₹29.00', () => {
    expect(calculateFee(100_000, 'STARTER')).toBe(2_900);
  });
  it('STARTER: ₹10,000.00 → ₹290.00', () => {
    expect(calculateFee(1_000_000, 'STARTER')).toBe(29_000);
  });
  it('STARTER: ₹100.00 hits the ₹3.00 minimum fee', () => {
    expect(calculateFee(10_000, 'STARTER')).toBe(300);
  });
  it('GROWTH: ₹1,000.00 → ₹17.50', () => {
    expect(calculateFee(100_000, 'GROWTH')).toBe(1_750);
  });
  it('GROWTH: ₹10,000.00 → ₹175.00', () => {
    expect(calculateFee(1_000_000, 'GROWTH')).toBe(17_500);
  });
  it('ENTERPRISE: ₹1,000.00 → ₹2.50', () => {
    expect(calculateFee(100_000, 'ENTERPRISE')).toBe(250);
  });
  it('ENTERPRISE: ₹10,000.00 → ₹25.00', () => {
    expect(calculateFee(1_000_000, 'ENTERPRISE')).toBe(2_500);
  });
  it('rejects a negative amount', () => {
    expect(() => calculateFee(-100, 'GROWTH')).toThrow(FeeError);
  });
  it('rejects NaN', () => {
    expect(() => calculateFee(NaN, 'GROWTH')).toThrow(FeeError);
  });
  it('rejects Infinity', () => {
    expect(() => calculateFee(Infinity, 'GROWTH')).toThrow(FeeError);
  });
  it('rejects a non-integer amount', () => {
    expect(() => calculateFee(100.5, 'GROWTH')).toThrow(FeeError);
  });
});
