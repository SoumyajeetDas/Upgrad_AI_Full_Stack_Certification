// Tests for the ledger consumer of calculateFee.
import { describe, expect, it } from 'vitest';
import { postFee } from '../src/ledger/postFee.js';

describe('postFee', () => {
  it('debits the merchant and credits fee revenue', () => {
    expect(postFee('m-42', 100_000, 'GROWTH')).toEqual({
      debit: 'merchant:m-42',
      credit: 'revenue:fees',
      amountPaise: 1_750,
    });
  });
  it('posts a zero fee for a zero amount', () => {
    expect(postFee('m-42', 0, 'STARTER').amountPaise).toBe(0);
  });
});
