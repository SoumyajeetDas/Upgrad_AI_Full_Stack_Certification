// Fails if anything in src/fees or src/fx imports from src/ledger (only the ledger may depend on fees).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const forbidden = resolve(root, 'src/ledger');
const guarded = ['src/fees', 'src/fx'];
const importPattern = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|require\(\s*['"]([^'"]+)['"]\s*\)/g;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? files(full) : /\.[cm]?[jt]sx?$/.test(name) ? [full] : [];
  });
}

let ok = true;
for (const area of guarded) {
  const violations: string[] = [];
  for (const file of files(resolve(root, area))) {
    for (const match of readFileSync(file, 'utf8').matchAll(importPattern)) {
      const spec = match[1] ?? match[2] ?? match[3] ?? match[4] ?? '';
      const target = spec.startsWith('.') ? resolve(dirname(file), spec) : resolve(root, spec);
      if (target === forbidden || target.startsWith(forbidden + '/') || /(^|\/)src\/ledger(\/|$)/.test(spec)) {
        violations.push(`${relative(root, file)} imports '${spec}'`);
      }
    }
  }
  if (violations.length === 0) {
    console.log(`✓ boundaries: ${area} does not import src/ledger`);
  } else {
    ok = false;
    console.log(`✗ boundaries: ${area} imports src/ledger`);
    for (const v of violations) console.log(`    ${v}`);
  }
}
process.exit(ok ? 0 : 1);
