// PostToolUse hook: lints the file Claude just edited and reports errors back so they are fixed before the next edit.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const file = input.tool_input?.file_path;
if (!file) process.exit(0);

const rel = relative(root, file).replaceAll('\\', '/');
if (!/^(src|tests|scripts)\/.*\.[cm]?[jt]sx?$/.test(rel)) process.exit(0);

const result = spawnSync(`npx --no-install eslint "${rel}"`, { cwd: root, shell: true, encoding: 'utf8' });
if (result.status === 0) process.exit(0);

console.error(`ESLint failed on ${rel}. Fix these before the next edit (CLAUDE.md, Definition of done step 2):\n${(result.stdout + result.stderr).trim()}`);
process.exit(2);
