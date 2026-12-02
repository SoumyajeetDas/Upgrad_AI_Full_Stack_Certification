// Merge gate: check + reconcile + boundaries, plus a filled-in decision log changed on this branch.
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const problems: string[] = [];

function step(label: string, command: string): void {
  const result = spawnSync(command, { shell: true, encoding: 'utf8' });
  if (result.status === 0) {
    console.log(`✓ ${label}`);
  } else {
    console.log(`✗ ${label}`);
    console.log((result.stdout + result.stderr).trim().split('\n').slice(-15).map((l) => `    ${l}`).join('\n'));
    problems.push(`\`${command}\` fails — run it and fix what it reports`);
  }
}

function git(args: string): string {
  try {
    return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

// Text of a "## Heading" section, without HTML comments.
function section(markdown: string, heading: string): string {
  const parts = markdown.split(/^##\s+/m);
  const body = parts.find((p) => p.toLowerCase().startsWith(heading.toLowerCase())) ?? '';
  return body.slice(body.indexOf('\n') + 1).replace(/<!--[\s\S]*?-->/g, '').trim();
}

step('npm run check', 'npm run check');
step('npm run reconcile', 'npm run reconcile');
step('npm run boundaries', 'npm run boundaries');

const base = git('merge-base HEAD main') || git('merge-base HEAD origin/main');
const changed = new Set<string>([
  ...(base ? git(`diff --name-only ${base} HEAD`).split('\n') : []),
  ...git('diff --name-only HEAD').split('\n'),
  ...git('ls-files --others --exclude-standard').split('\n'),
]);
const logs = [...changed].filter((f) => /^docs\/decisions\/DL-[^/]+\.md$/.test(f) && existsSync(f)).sort();

if (logs.length === 0) {
  console.log('✗ decision log: no docs/decisions/DL-*.md added or changed on this branch');
  problems.push('write docs/decisions/DL-001.md from docs/decisions/TEMPLATE.md');
} else {
  for (const file of logs) {
    console.log(`✓ decision log: ${file}`);
    const text = readFileSync(file, 'utf8');
    for (const field of ['Residual risk', 'Approved by']) {
      const value = section(text, field);
      if (value === '') {
        console.log(`✗ ${file}: "${field}" is empty`);
        problems.push(`fill in "${field}" in ${file}`);
      } else if (/<[^>\n]+>/.test(value)) {
        console.log(`✗ ${file}: "${field}" still has template text`);
        problems.push(`replace the <placeholder> under "${field}" in ${file}`);
      } else {
        console.log(`✓ ${file}: "${field}" filled in`);
      }
    }
  }
}

if (problems.length === 0) {
  console.log('\nREADY TO MERGE');
} else {
  console.log('\nNOT READY TO MERGE. Missing:');
  problems.forEach((p, i) => console.log(`  ${i + 1}. ${p}`));
  process.exit(1);
}
