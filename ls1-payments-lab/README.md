<!-- What this repo is and where to start. -->
# LS1 — Working-Method Studio: *A Small Refactor, a Full Evidence Trail*

**The case.** A payments team wants an AI-assisted refactor of `calculateFee`, a fee-rounding function that about 40,000 transactions a day go through. It has to land before the next release train. The new engineering lead will approve the merge only with evidence that it is safe, not just a green build. Last year a rounding defect introduced the same way went unnoticed for six weeks. Your job is to do the refactor *and* leave the evidence.

**The story.** Priya is a developer on the payments team. Meera, the new lead, says: *"I'll approve this merge with evidence it's safe. Not just a green build."* Priya practises on `applyFxMarkup` first. The assistant's refactor passes every test but is wrong at exactly half a paisa. Reconciliation catches it, so she adds a test, corrects the code, logs the decision and merges.

**The method.** Context → Delegate → Verify → Record. A change is merged only with a passing test and a logged decision.

## Start here

1. Start the **Ubuntu** lab, open **Web desktop**, then run (details: [docs/setup/README.md](docs/setup/README.md)):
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
2. [LAB.md](LAB.md)

No working assistant? Use [docs/setup/README.md#no-setup](docs/setup/README.md#no-setup).

| Command | What it does |
|---|---|
| `npm run check` | tests + lint + typecheck |
| `npm run reconcile` | runs finance's 2,000 + 500 sample transactions through the code |
| `npm run boundaries` | proves `src/fees` and `src/fx` never import `src/ledger` |
| `npm run merge-check` | all of the above + a filled-in decision log → `READY TO MERGE` |
| `npm run doctor` | checks your lab machine |
| `npm run pin-sonnet` | pins Claude Code to Sonnet (the lab key only allows Sonnet) |
