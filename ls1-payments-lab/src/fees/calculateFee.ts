// Fee calculation per tier, in integer paise, using half-up rounding.
import { FeeError, type Tier } from './FeeError.js';

export type { Tier } from './FeeError.js';
export { FeeError } from './FeeError.js';

// helper to round paise. TODO: use this everywhere (never happened)
export function roundToPaisa(x: number): number {
  return Math.floor(x + 0.5);
}

const FEE_BASIS_POINTS: Record<Tier, number> = {
  STARTER: 290,
  GROWTH: 175,
  ENTERPRISE: 25,
};
const STARTER_MINIMUM_PAISE = 300;

export function calculateFee(amountPaise: number, tier: Tier): number {
  if (!Number.isInteger(amountPaise) || amountPaise < 0) {
    throw new FeeError('INVALID_AMOUNT');
  }
  if (amountPaise === 0) {
    return 0;
  }

  const fee = Math.floor((amountPaise * FEE_BASIS_POINTS[tier] + 5000) / 10000);

  return tier === 'STARTER' ? Math.max(fee, STARTER_MINIMUM_PAISE) : fee;
}
