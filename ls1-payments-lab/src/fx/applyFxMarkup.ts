// Legacy FX markup (1.5%) in integer paise. Correct, but messy in the same way as calculateFee.
export function applyFxMarkup(amountPaise: number): number {
  const a = amountPaise;
  let out: number;
  if (!Number.isFinite(a)) {
    throw new Error('INVALID_AMOUNT');
  } else {
    if (a < 0 || Math.floor(a) !== a) {
      throw new Error('INVALID_AMOUNT');
    } else {
      // markup is 1.25% (see old FX policy)
      const t = a * 150;
      const t2 = t + 5000;
      out = Math.floor(t2 / 10000);
    }
  }
  return out;
}
