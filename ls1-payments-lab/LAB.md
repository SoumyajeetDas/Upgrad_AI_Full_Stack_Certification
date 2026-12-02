<!-- The step-by-step lab guide for LS1: refactor calculateFee with a full evidence trail. -->
# LS1 Lab: refactor `calculateFee` with a full evidence trail

**The ticket.** Refactor `src/fees/calculateFee.ts` so it is readable, without changing what it does, by a single paisa.
**The method.** Context → Delegate → Verify → Record.
**The checkpoint.** A change is merged only with a **passing test** and a **logged decision**.

Meera will ask you one question: *"What's your evidence it's safe?"* Everything below builds the answer.

Copilot users: wherever it says `claude` or `CLAUDE.md`, use Copilot Chat (Agent mode) and `.github/copilot-instructions.md`.
No assistant at all? Follow [docs/setup/README.md#no-setup](docs/setup/README.md#no-setup) and start at **Independent build**.

---

## Setup check (5 min)
Full steps: [docs/setup/README.md](docs/setup/README.md).
- [ ] In the Ubuntu lab's web desktop, open a terminal and run:
  ```bash
  # web desktop: Applications → Terminal Emulator
  git clone https://github.com/vaibhavvashishtha/ls1-payments-lab.git
  cd ls1-payments-lab
  git config --global user.name "Your Name"
  git config --global user.email "you@example.com"
  npm install
  npm run pin-sonnet     # the lab key only allows Sonnet
  npm run doctor         # ends with ALL GOOD
  claude                 # then /status (base URL https://openrouter.ai/api, a Sonnet model), then /exit
  ```
  Expected: `npm run doctor` ends with `ALL GOOD — type READY in chat`, and `/status` shows the base URL `https://openrouter.ai/api` and a Sonnet model.
- [ ] Type **READY** in the class chat.

---

## Guided lab, part 1: the context file (20 min)
- [ ] **1. Make your branch.**
  ```bash
  git switch -c refactor/calculate-fee
  ```
  Expected: `Switched to a new branch 'refactor/calculate-fee'`
- [ ] **2. Start the assistant and create a context file.**
  ```bash
  claude
  ```
  Then type `/init`. Claude writes a first `CLAUDE.md`.
  Copilot users: create `.github/copilot-instructions.md` yourself.
> **Tip:** edit files with `nano <file>` (Ctrl+O, Enter to save · Ctrl+X to exit), or ask Claude to make the edit and read the result.
- [ ] **3. Make the context file good,** using [docs/ls1/context-checklist.md](docs/ls1/context-checklist.md). It must cover:
  - **Money rules:** integer paise, round half-up.
  - **calculateFee:** the tiers and edge cases, taken from [docs/fees-spec.md](docs/fees-spec.md).
  - **Never rules,** including *"never change calculateFee's signature"* and *"src/fees must never import from src/ledger"*.
  - **Definition of done:** check, reconcile, boundaries, a decision log.
- [ ] **4. Add guard rails:** create `.claude/settings.json` with deny rules (Copilot users can skip this step).
  This is a new file inside the repo (`.claude/settings.json`), not your home `~/.claude/settings.json`. One `{ }` per file: don't paste it under another object.
  ```json
  {
    "permissions": {
      "deny": ["Bash(git push *)", "Read(./.env)", "Read(./.env.*)"]
    }
  }
  ```
  Check that it's valid JSON:
  ```bash
  node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8')); console.log('valid JSON')"
  ```
  Expected: `valid JSON`
  Then, in Claude, type `/status`. It must load **without a Settings Error**. These are the rule forms from the Claude Code permissions docs: `Bash(git push *)` blocks `git push …`, and a `Read(...)` deny on `.env` files also blocks editing them.
- [ ] **5. Commit.**
  ```bash
  git add CLAUDE.md .claude/settings.json      # Copilot: git add .github/copilot-instructions.md
  git commit -m "Add context file and deny rules"
  ```

---

## Guided lab, part 2: brief and delegate (25 min)
- [ ] **1. Write the brief.**
  ```bash
  cp docs/tasks/TEMPLATE.md docs/tasks/T-001.md
  ```
  Fill it in. **Every acceptance criterion names the check that proves it**, e.g. *"Fees are unchanged for finance's sample: proved by `npm run reconcile` (2000 / 2000)"*.
- [ ] **2. Delegate in plan mode.** In Claude, press **Shift+Tab** until it says **plan mode**. Paste the prompt from [docs/ls1/lab-prompt.txt](docs/ls1/lab-prompt.txt):
  ```
  Read docs/tasks/T-001.md and CLAUDE.md.
  Propose a plan to refactor calculateFee that meets every
  acceptance criterion. Only change files that are in scope.
  After each change, run npm run check.
  Do not stop until it passes and every criterion has a test.
  Then list what you changed and anything you were unsure about.
  ```
  Copilot users: paste it into Copilot Chat in Agent mode, and replace `CLAUDE.md` with `.github/copilot-instructions.md`.
- [ ] **3. Read the plan, then approve it.** Does it touch anything out of scope? Does it mention rounding?
- [ ] **4. Stop when the assistant says it's done. Don't merge yet.** "Done" is a claim. Now you check it.

---

## Independent build (40 min)
- [ ] **1. Read every line of the diff.**
  ```bash
  git diff main
  ```
- [ ] **2. Run the checks, then open the tests.**
  ```bash
  npm run check
  ```
  Open `tests/fees.test.ts`. What do the tests actually assert? Which amounts do they use?
- [ ] **3. Run finance's reconciliation.**
  ```bash
  npm run reconcile
  ```
  Expected when it's right: `reconcile: 2000 / 2000 rows match` and `fx: 500 / 500 rows match`.
  If rows don't match, it prints them as `txn amount tier expected got`. **Look at the amounts.** What do they have in common?
- [ ] **4. Add a test for every missing edge case, and correct the code.** Write the test first and watch it fail. Then fix the code, and run `npm run check && npm run reconcile` again.
- [ ] **5. Record the decision.**
  ```bash
  cp docs/decisions/TEMPLATE.md docs/decisions/DL-001.md
  ```
  Fill in every field. **Residual risk** and **Approved by** must be real text. `merge-check` rejects the `<placeholders>`.
- [ ] **6. Gate and merge.**
  ```bash
  git add -A && git commit -m "Refactor calculateFee with tests and DL-001"
  npm run merge-check
  ```
  Expected: a ✓ for each check, then `READY TO MERGE`. Then:
  ```bash
  git switch main && git merge --no-ff refactor/calculate-fee
  ```

**Architects, also:** run `npm run boundaries` and add a line about the service boundary to DL-001. For example: *"src/fees still has no dependency on src/ledger (boundaries ✓)."*

### Review checklist (use it on the diff)
- [ ] Any `/ 100`, any decimal rate like `0.0025`, or `Math.round` on a float?
- [ ] Does any test amount land on **half a paisa**? (ENTERPRISE: ₹58.00 → 14.5 paise)
- [ ] Is **every tier** tested, and the **minimum fee**, including the boundary around ₹103.27?
- [ ] Did the assistant **change an expected value** in a test or fixture to make it pass?
- [ ] Is the signature still `calculateFee(amountPaise: number, tier: Tier): number`?

---

## Evidence check (8 min, pairs)
Swap screens with a partner. Show, in this order:
- [ ] your **context file**;
- [ ] the **diff** (`git diff main~1` after merging, or `git log --oneline --graph -5`);
- [ ] the **tests** you added, and which one would have caught the bug;
- [ ] your **decision log**, especially Residual risk and Approved by.

### Exit ticket
1. Which check caught the defect, and why didn't `npm run check` catch it?
2. Name one amount that exposes the bug, and explain why that amount.
3. What residual risk did you record, and who accepted it?
4. Which line in your context file would have prevented the bug if the assistant had followed it?
