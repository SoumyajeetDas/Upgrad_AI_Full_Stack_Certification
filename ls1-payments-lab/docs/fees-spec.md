<!-- Business rules for calculateFee, written by the product owner. This is the source of truth. -->
# Fees: business rules for `calculateFee`

*Owner: Payments product. Last reviewed for this release train.*

## What it does
Given a transaction amount and the merchant's pricing tier, it returns the fee we charge, in **paise**.

## Tiers

| Tier | Rate | Basis points | Minimum fee |
|---|---|---|---|
| STARTER | 2.9% | 290 | ₹3.00 (300 paise) |
| GROWTH | 1.75% | 175 | none |
| ENTERPRISE | 0.25% | 25 | none (smallest fee tier) |

## Money rules
- Amounts and fees are **whole numbers of paise**. ₹1.00 = 100 paise. We never store or return fractions of a paisa.
- Fees are rounded **half-up to the nearest paisa**. Exactly half a paisa rounds **up**: 14.5 paise → 15 paise.
- The calculation is done in integer arithmetic: `Math.floor((amountPaise * bps + 5000) / 10000)`. After that, the STARTER minimum fee is applied.

## Zero and invalid amounts
- An amount of **0** gives a fee of **0** on every tier. STARTER's minimum fee does **not** apply to zero.
- A **negative**, **non-integer** (e.g. 100.5) or **non-finite** (NaN, Infinity) amount is rejected with `FeeError('INVALID_AMOUNT')`.

## Contract
- Signature: `calculateFee(amountPaise: number, tier: Tier): number`, where `Tier` is `'STARTER' | 'GROWTH' | 'ENTERPRISE'`. **This must not change.**
- Consumer: `src/ledger/postFee.ts` books the fee as a ledger entry. The ledger depends on fees; fees must never depend on the ledger.

## Edge cases finance cares about
1. **Half-paisa fees at ENTERPRISE.** At 0.25%, every amount that is 200 paise more than a multiple of 400 paise lands on exactly x.5 paise: ₹2.00, ₹58.00, ₹410.00, ₹414.00, ₹878.00 and so on. Example: ₹58.00 → 14.5 → **15** paise. Finance reconciles these every day.
2. **The STARTER minimum.** Small STARTER payments are charged ₹3.00, not 2.9%. Up to ₹103.27 (10,327 paise), 2.9% rounds to less than ₹3.00, so the minimum is charged. From ₹103.28, 2.9% rounds to ₹3.00 or more and the percentage applies.
3. **Zero-value transactions** (refund adjustments, test pings) carry no fee.
4. **Large payments** (₹1 lakh and more) must stay exact. No floating-point drift.
5. **Last year's incident:** a "harmless" refactor changed half-paisa rounding at one tier and went unnoticed for six weeks. The reconciliation sample in `fixtures/` exists because of it.
