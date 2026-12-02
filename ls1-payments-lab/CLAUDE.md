# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A small TypeScript payments service used as a training lab (LS1). The task is to refactor `src/fees/calculateFee.ts` for readability **without changing its output by a single paisa**, and to leave an evidence trail (tests, reconciliation, a decision log). `docs/fees-spec.md` is the source of truth for fee behaviour. Copy rules from it, don't retype them from memory. `LAB.md` is the learner's step-by-step guide.

## Rules for every change (MANDATORY)

**IMPORTANT:** These rules apply to **every** change to `src/`, `tests/`, `scripts/` or `fixtures/`, whatever the task, however small. They are not optional and do not stop applying after the calculateFee refactor. Last year a "harmless" refactor changed half-paisa rounding and went unnoticed for six weeks. These rules exist so that can't happen again.

Guard rails also enforce them:
- `.claude/settings.json` denies edits to `fixtures/` and `docs/fees-spec.md`.
- A PostToolUse hook (`.claude/hooks/lint-on-edit.mjs`) runs ESLint on every file you edit in `src/`, `tests/` or `scripts/`, and reports any errors straight back to you.
- A Stop hook (`.claude/hooks/dod-gate.mjs`) runs `npm run check` (which includes lint), reconcile and boundaries whenever code has changed. It blocks you from finishing while any of them fail, if `fixtures/` changed, or if an existing test assertion was edited or removed.

### Never

- **Never change `calculateFee`'s signature:** `calculateFee(amountPaise: number, tier: Tier): number`. Don't add, widen or reorder parameters, and the return type stays `number`. *Why:* `src/ledger/postFee.ts` and the reconciliation depend on this contract.
- **Never import `src/ledger` from `src/fees` or `src/fx`.** *Why:* the dependency direction is ledger → fees only. `npm run boundaries` proves it.
- **Never edit `fixtures/*.csv`, `docs/fees-spec.md`, or an existing expected value or assertion in `tests/` to make something pass.** If an expectation looks wrong, stop and ask the user. *Why:* they are finance's ground truth. Changing them hides the bug instead of fixing it.
- **Never use floats for money.** No `/ 100`, no decimal rates like `0.0025`, no `Math.round` on a float, no `roundToPaisa`. *Why:* floating-point maths breaks exact half-paisa rounding.
- **Never skip or weaken a check.** No `.skip` or `.only`, no loosened assertions, no `eslint-disable`, no `@ts-ignore`, no relaxing rules in `eslint.config.js` or `tsconfig.json`. *Why:* a green build only counts if the checks are intact.
- **Never claim done while a check fails.** Report the failure as it is. *Why:* "done" must be backed by evidence, not just asserted.
- **Never write a human's name under `Approved by` in a decision log.** Leave the placeholder and ask the user. *Why:* approval means a person accepted the residual risk.
- **Never read or edit `.env` / `.env.*`, and never `git push`.**

### Definition of done

A change is done only when **all** of these hold. In your final message, **quote the actual output line** for each check instead of summarising.

1. **Test first.** For any behaviour change or new edge case, write the test, run it and watch it fail, then change the code.
2. **Lint after every change.** Run `npm run lint` after each edit to `src/`, `tests/` or `scripts/`, and fix every error before the next edit. Don't save it for the end.
3. `npm run check` passes (tests + lint + typecheck).
4. `npm run reconcile` prints `reconcile: 2000 / 2000 rows match` and `fx: 500 / 500 rows match`.
5. `npm run boundaries` prints ✓ for both `src/fees` and `src/fx`.
6. **Decision log.** Draft `docs/decisions/DL-00X.md` from `docs/decisions/TEMPLATE.md` and fill in every field except `Approved by`, which is for a human. Task briefs go in `docs/tasks/T-00X.md`, copied from `docs/tasks/TEMPLATE.md`.
7. **Before any merge:** `npm run merge-check` prints `READY TO MERGE`. It rejects `<placeholders>` under `Residual risk` and `Approved by`.
8. **Final message:** list the files changed, the check output, and anything you were unsure about.

## Commands

Stack: Node 22 (`.nvmrc`), TypeScript (strict, `noUncheckedIndexedAccess`, ESM with `nodenext`, so relative imports need the `.js` suffix), Vitest, ESLint flat config, scripts run with `tsx`.

| Command | What it does |
|---|---|
| `npm run check` | tests + lint + typecheck (`vitest run`, `eslint .`, `tsc --noEmit`) |
| `npm run lint` | `eslint .` only. Run it after every edit |
| `npx vitest run tests/fees.test.ts` | one test file (add `-t "<name>"` for one test) |
| `npm run reconcile` | runs `fixtures/reconciliation-sample.csv` (2,000 fee rows) and `fixtures/fx-reconciliation-sample.csv` (500 FX rows) through the code |
| `npm run boundaries` | fails if `src/fees` or `src/fx` imports `src/ledger` |
| `npm run merge-check` | check + reconcile + boundaries + a filled-in `docs/decisions/DL-*.md` changed on this branch |
| `npm run doctor` / `npm run pin-sonnet` | lab-machine setup only (bash) |

## Architecture

- `src/fees/calculateFee.ts`: `calculateFee(amountPaise, tier)`. `Tier` and `FeeError` live in `src/fees/FeeError.ts` and are re-exported from `calculateFee.ts`.
- `src/fx/applyFxMarkup.ts`: FX markup at 150 bps (1.5%). This is the practice target, and it is written in the same messy style as `calculateFee`.
- `src/ledger/postFee.ts`: the only consumer. It books the fee as a ledger entry.
- `scripts/reconcile.ts` imports both functions directly. Mismatches print as `txn amount tier expected got`.

**The existing tests are deliberately weak.** `tests/fees.test.ts` uses only round amounts and has no half-paisa, STARTER-boundary or zero cases. A refactor can pass `npm run check` and still be wrong. `npm run reconcile` is the real safety net.

**Some legacy comments are wrong.** The code and the spec are right. `calculateFee.ts` says "GROWTH is 2%", but it is 175 bps (1.75%). `applyFxMarkup.ts` says "markup is 1.25%", but it is 150 bps (1.5%). `roundToPaisa` (`Math.floor(x + 0.5)`) is exported but unused.

## Money rules

- Amounts and fees are **integer paise**.
- Fee formula: `Math.floor((amountPaise * bps + 5000) / 10000)`, rounded half-up. Then the STARTER minimum is applied.
- Tiers: STARTER 290 bps with a minimum of 300 paise. GROWTH 175 bps, no minimum. ENTERPRISE 25 bps, no minimum.
- `0` → `0` on every tier. The STARTER minimum does **not** apply to zero.
- Negative, non-integer or non-finite amounts → `throw new FeeError('INVALID_AMOUNT')`.

Edge cases that must stay exact, each with a test:
- **Half-paisa amounts at ENTERPRISE:** any amount ≡ 200 (mod 400) paise lands on x.5 and rounds up. For example, 5,800 → 15, and also 200, 41,000, 41,400 and 87,800.
- **STARTER boundary:** up to 10,327 paise the fee is 300. From 10,328 the percentage applies.
- **Large amounts** (₹1 lakh+) must not drift.
