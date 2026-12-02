// Runs finance's reconciliation samples through the current code and reports any row that disagrees.
import { readFileSync } from 'node:fs';
import { calculateFee, type Tier } from '../src/fees/calculateFee.js';
import { applyFxMarkup } from '../src/fx/applyFxMarkup.js';

interface Mismatch {
  txn: string;
  amount: string;
  tier: string;
  expected: string;
  got: string;
}

function readRows(path: string): string[][] {
  const lines = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').trim().split('\n');
  return lines.slice(1).map((line) => line.split(','));
}

function run(label: string, rows: string[][], compute: (row: string[]) => Mismatch | null): boolean {
  const mismatches = rows.map(compute).filter((m): m is Mismatch => m !== null);
  const matched = rows.length - mismatches.length;
  console.log(`${label}: ${matched} / ${rows.length} rows match`);
  if (mismatches.length === 0) return true;
  console.log(`  first ${Math.min(10, mismatches.length)} of ${mismatches.length} mismatches:`);
  console.log('  txn amount tier expected got');
  for (const m of mismatches.slice(0, 10)) {
    console.log(`  ${m.txn} ${m.amount} ${m.tier} ${m.expected} ${m.got}`);
  }
  return false;
}

function safe(fn: () => number): string {
  try {
    return String(fn());
  } catch (err) {
    return `threw:${(err as Error).message}`;
  }
}

const feesOk = run('reconcile', readRows('fixtures/reconciliation-sample.csv'), ([txn = '', amount = '', tier = '', expected = '']) => {
  const got = safe(() => calculateFee(Number(amount), tier as Tier));
  return got === expected ? null : { txn, amount, tier, expected, got };
});

const fxOk = run('fx', readRows('fixtures/fx-reconciliation-sample.csv'), ([txn = '', amount = '', expected = '']) => {
  const got = safe(() => applyFxMarkup(Number(amount)));
  return got === expected ? null : { txn, amount, tier: 'FX', expected, got };
});

process.exit(feesOk && fxOk ? 0 : 1);
