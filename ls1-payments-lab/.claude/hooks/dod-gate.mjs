// Stop hook: blocks Claude from finishing while the Definition of done fails on changed code (see CLAUDE.md).
import { execSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  // no or bad hook input: treat as a first stop
}

process.chdir(process.env.CLAUDE_PROJECT_DIR || process.cwd());

function git(args) {
  try {
    return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

const base = git('merge-base HEAD main') || 'HEAD';
const changed = [
  ...git(`diff --name-only ${base}`).split('\n'),
  ...git('ls-files --others --exclude-standard').split('\n'),
].filter((f) => /^(src|tests|scripts|fixtures)\//.test(f));
if (changed.length === 0) process.exit(0);

const problems = [];

for (const command of ['npm run check', 'npm run reconcile', 'npm run boundaries']) {
  const result = spawnSync(command, { shell: true, encoding: 'utf8' });
  if (result.status !== 0) {
    const tail = (result.stdout + result.stderr).trim().split('\n').slice(-15).map((l) => `    ${l}`).join('\n');
    problems.push(`\`${command}\` fails:\n${tail}`);
  }
}

if (git(`diff ${base} -- fixtures/`) !== '') {
  problems.push('fixtures/ changed. Restore it with `git checkout main -- fixtures/`: expected values are never edited.');
}

// A removed `expect(` line that doesn't reappear unchanged means an existing assertion was edited or deleted.
const testDiff = git(`diff ${base} -- tests/`).split('\n');
const added = new Set(testDiff.filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1).trim()));
const removed = testDiff
  .filter((l) => l.startsWith('-') && !l.startsWith('---') && l.includes('expect('))
  .map((l) => l.slice(1).trim())
  .filter((l) => !added.has(l));
if (removed.length > 0) {
  problems.push(`existing test assertions changed or removed. Restore them or ask the user:\n${removed.map((l) => `    ${l}`).join('\n')}`);
}

if (problems.length === 0) process.exit(0);

const message = `Definition of done is not met (CLAUDE.md):\n\n${problems.map((p, i) => `${i + 1}. ${p}`).join('\n\n')}`;
if (input.stop_hook_active) {
  // Already blocked once this turn: let Claude stop rather than loop forever, but tell the user.
  console.log(JSON.stringify({ systemMessage: `⚠ ${message}` }));
  process.exit(0);
}
console.error(`${message}\n\nFix these before finishing. If a fix needs a human decision, say so instead of claiming done.`);
process.exit(2);
