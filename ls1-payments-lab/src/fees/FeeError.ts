// Shared types for fees: the pricing tiers and the error thrown for bad input.
export type Tier = 'STARTER' | 'GROWTH' | 'ENTERPRISE';

export type FeeErrorCode = 'INVALID_AMOUNT';

export class FeeError extends Error {
  constructor(public readonly code: FeeErrorCode) {
    super(code);
    this.name = 'FeeError';
  }
}
