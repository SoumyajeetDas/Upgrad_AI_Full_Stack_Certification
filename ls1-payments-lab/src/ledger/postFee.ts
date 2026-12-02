// Ledger consumer: turns a fee into a ledger entry. Only the ledger depends on fees, never the reverse.
import { calculateFee, type Tier } from '../fees/calculateFee.js';

export interface LedgerEntry {
  debit: string;
  credit: string;
  amountPaise: number;
}

export function postFee(merchantId: string, amountPaise: number, tier: Tier): LedgerEntry {
  return {
    debit: `merchant:${merchantId}`,
    credit: 'revenue:fees',
    amountPaise: calculateFee(amountPaise, tier),
  };
}
