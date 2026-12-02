<!-- Instructor script: the 30-minute applyFxMarkup demo (slides 18–20), the guided code-along (slides 22–23), and reset. -->
# Instructor demo guide (30 min, slides 18–20)

The demo uses **`applyFxMarkup`**, so learners still have `calculateFee` to do themselves.
Every move has a prepared branch. Run things live on a throwaway branch. If the live result differs or runs long, say **"here's the run I recorded earlier"** and switch to the next prepared branch.

| Slide | Section below |
|---|---|
| 18 | Intro |
| 19 | The six moves (Context, Brief, Delegate, Verify, Correct, Record & merge) |
| 20 | The reveal |
| 22 | Guided lab code-along |
| 23 | Setup check (inside the guided lab) |

## Before class (5 min)
Run the demo **inside the Ubuntu lab VM** with plain `claude` (the lab's pre-connected OpenRouter), so learners see the same screen they'll use. First-time VM setup: [lab-setup-notes.md](lab-setup-notes.md).
```bash
cd ~/ls1-payments-lab && git switch main && git pull && npm install && npm run pin-sonnet && npm run doctor
git branch -r --list 'origin/demo/*'    # demo/0-start … demo/5-merged, demo/main-after
```
`git switch demo/1-context` (and the others) creates each local branch from `origin` the first time.
- Start `claude` once to warm it up. `/status` must show the base URL `https://openrouter.ai/api` and a **Sonnet** model. If it says `Model blocked by guardrail`, run `npm run pin-sonnet` and restart `claude`.
- **Fallback** if Claude fails or runs long: say *"here's the run I recorded earlier"* and switch to the next `demo/*` branch. Moves 3–6 need no Claude.
- **Close every Access Details page** before you share your screen, including the AWS lab's page in the **VM's browser**: its `accessKey` shows behind the terminal.
- Make the terminal font big. Clear the scrollback.

---

## Slide 18: intro, "A small refactor, a full evidence trail" (3 min)
```bash
git switch demo/0-start
npm run check
```
**Point at:** `src/fx/applyFxMarkup.ts`, which has magic numbers, a stale comment ("1.25%") and nested ifs. Then point at the green check.
**Say:** *"Priya's code is ugly but correct, and 40,000 transactions a day rely on that. Meera wants evidence, not just green."*

## Slide 19: the six moves (22 min)

### Move 1: Context (4 min)
```bash
git switch -C live-demo demo/0-start
claude            # then /init, and tighten CLAUDE.md live
```
> ⚠️ There's a **space** before `demo/0-start`. Typing `live-demo/0-start` (with a slash) creates a stray branch that then blocks `live-demo`. Fix: `git switch -f main && git branch -D live-demo/0-start`.

Fallback: `git switch demo/1-context`

**End of Move 1:** move the live `CLAUDE.md` out of the way before switching branches. Otherwise `git switch demo/2-brief` fails with *"untracked working tree files would be overwritten"*:
```bash
mv CLAUDE.md /tmp/CLAUDE-live.md      # or: git stash -u   (if /init also wrote .claude/)
```
**Point at:** in `CLAUDE.md`, the **Money rules** (integer paise, half-up), the **Never** rules (signature, `src/fees`/`src/fx` → `src/ledger`) and the **definition of done**. Then `.claude/settings.json`, which denies `git push` and reading `.env`.
**Say:** *"The assistant only knows what we write down. The money rules go in writing before any code changes."*

### Move 2: Brief (3 min)
```bash
git switch demo/2-brief
cat docs/tasks/T-000-fx.md
```
**Point at:** every acceptance criterion names its check. **Don't mention** that the reconciliation criterion is missing. That's the reveal later.
**Say:** *"If I can't name the check that proves a criterion, it isn't a criterion yet."*

### Move 3: Delegate (5 min)
Live (optional): on `live-demo` with the brief copied in, press Shift+Tab for plan mode and paste. Note that `docs/tasks/T-000-fx.md` exists only from `demo/2-brief` onwards, so copy it in with `git show demo/2-brief:docs/tasks/T-000-fx.md > docs/tasks/T-000-fx.md`:
```
Read docs/tasks/T-000-fx.md and CLAUDE.md. Propose a plan to refactor applyFxMarkup
with no change in behaviour. After each change, run npm run check.
```
Fallback / recorded run:
```bash
git switch demo/3-ai-refactor
git show --stat HEAD
git diff demo/2-brief -- src/fx
```
**Point at:** the diff is tidy, has good names and a doc comment… and does `amountPaise / 100 … * 0.015 … Math.round`.
**Say:** *"It looks like a better version of the code. That's exactly why we verify it rather than admire it."*
**Then point at** the Money rules in `CLAUDE.md` from Move 1: *"Never decimal rates such as `0.015`."* The assistant broke a rule we wrote down.
**Say:** *"Context lowers the odds of a mistake. It doesn't remove them. Verification catches the rest."*

### Move 4: Verify (4 min)
```bash
npm run check        # green
npm run reconcile    # red
```
Expected:
```
reconcile: 2000 / 2000 rows match
fx: 472 / 500 rows match
  first 10 of 28 mismatches:
  txn amount tier expected got
  FX-00001 8543500 FX 128153 128152
  FX-00002 1100 FX 17 16
  FX-00005 1500 FX 23 22
  FX-00008 1900 FX 29 28
  ...
```
**Point at:** `FX-00002 1100 … 17 16`. ₹11.00 × 1.5% = 16.5 paise, so half-up gives **17**. Float maths gives 16.4999… and rounds to **16**.
**Say:** *"Every test is green, and it's still wrong by a paisa on 28 of 500 transactions. The tests only used round rupees."*

### Move 5: Correct (3 min)
```bash
git switch demo/4-corrected
git diff demo/3-ai-refactor
npm run check && npm run reconcile
```
**Point at:** the new tests for ₹11.00, ₹15.00 and ₹19.00, the fix back to `Math.floor((amountPaise * 150 + 5000) / 10000)`, and the brief now lists *"every row of the FX reconciliation sample matches"*.
**Say:** *"First a test that fails for the right reason, then the fix. And the brief now names the check that would have caught it."*

### Move 6: Record & merge (3 min)
```bash
git switch demo/5-merged
cat docs/decisions/DL-000-fx.md
npm run merge-check
git log --oneline --graph demo/main-after -8
```
**Point at:** **Residual risk** ("covered by the sample and new tests, not every possible amount"), **Approved by: Meera**, then `READY TO MERGE`, then the `--no-ff` merge commit on `demo/main-after`.
**Say:** *"This is what Meera approves: a passing test and a logged decision. That's the evidence trail."*

## Slide 20: the reveal (5 min)
```bash
git diff demo/2-brief demo/4-corrected -- docs/tasks/T-000-fx.md
```
**Point at:** the brief in Move 2 never asked for the reconciliation sample to match. The assistant met every criterion we wrote. The gap was in **our** brief.
**Say:** *"The assistant did what we asked. Last year's six-week defect came from the same gap. Your lab is the same ticket on `calculateFee`. Find the gap before it finds you."*

---

## Guided lab code-along (slide 22; instructor drives, learners follow LAB.md)
On **slide 23 (setup check)**, have everyone run LAB.md's *Setup check* (clone, `git config`, `npm install`, `npm run pin-sonnet`, `npm run doctor`, then `claude` → `/status`) and type READY in chat before you start coding. Send anyone stuck to `docs/setup/README.md#no-setup`.
```bash
git switch -C live-guided main
git switch -c refactor/calculate-fee   # optional, to match the learners' branch name exactly
```
Do LAB.md part 1 (context file) and part 2 (brief and delegate) live, at learner pace. Stop at "Don't merge yet".
Reference answer: the `solution` branch (`git log --oneline --graph solution -10`). Don't show it before the evidence check.
Fallback for learners: `lab/sample-ai-refactor`. On it, `npm run reconcile` shows `1995 / 2000`, with TXN-00003 (5800, expected 15, got 14), 41000, 41400, 87800 and 797400.

## Reset after class
```bash
git switch main && git branch -D live-demo live-guided
git branch -D refactor/calculate-fee 2>/dev/null; git status
```

## About the fixtures
`fixtures/*.csv` are "finance's data". They were generated once from the **legacy** implementation with a seeded PRNG (mulberry32, seed 20261130) and committed. The generator is deliberately **not** in the repo. If an assistant suggests "regenerating the fixtures from the new code", that's the mistake to catch, because it would make reconcile agree with the bug.
