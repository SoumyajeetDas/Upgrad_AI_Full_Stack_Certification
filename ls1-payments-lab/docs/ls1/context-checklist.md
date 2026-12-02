<!-- Checklist for a good context file (CLAUDE.md or .github/copilot-instructions.md). -->
# Context file checklist

Tick each box before you commit your context file. Copilot users: the same list applies to `.github/copilot-instructions.md`.

- [ ] **Stack and commands stated:** Node 22, TypeScript, Vitest, plus the commands `npm run check`, `npm run reconcile`, `npm run boundaries` and `npm run merge-check`.
- [ ] **Money rules stated:** integer paise only, round half-up, `Math.floor((amountPaise * bps + 5000) / 10000)`, no floats, no `/ 100`.
- [ ] **The function's behaviour and edge cases stated:** the three tiers and their bps, the STARTER minimum of 300 paise, zero → 0, invalid → `FeeError('INVALID_AMOUNT')`, half-paisa ENTERPRISE amounts. Copy these from `docs/fees-spec.md`, don't retype them from memory.
- [ ] **At least 2 "Never" rules, including the boundary.** For example:
  - Never change `calculateFee`'s signature.
  - `src/fees` must never import from `src/ledger`.
  - Never change an expected value in a test or a fixture to make it pass.
- [ ] **Definition of done** that includes `npm run reconcile` (all rows match) and a decision log in `docs/decisions/`.
- [ ] **No vague rules** such as "write clean code" or "follow best practices". Every rule should be one you could check.
- [ ] **Deny rules present** in `.claude/settings.json`: `Bash(git push *)`, `Read(./.env)` and `Read(./.env.*)`, and the file is **valid JSON**. Check the JSON with:
  ```bash
  node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8')); console.log('valid JSON')"
  ```
  Then, in Claude Code, run `/status`. It must load without a **Settings Error**. If it shows one, fix the JSON it names.
