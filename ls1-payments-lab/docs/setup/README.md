<!-- Start here: the one setup path for this class (Ubuntu lab + plain claude on the lab's OpenRouter), how it fits together, and extra notes. -->
# Lab setup: start here

You work in the **Ubuntu with Claude Comp** lab: an Ubuntu desktop in your browser, with Claude Code already connected to OpenRouter. Lab guide: [ubuntu-lab.md](ubuntu-lab.md) (this class uses its Option A only).

## The setup (about 5 minutes)

1. Start the Ubuntu lab and open **Web desktop** ([ubuntu-lab.md](ubuntu-lab.md), Step 1).
2. Open a terminal and run these, one line at a time:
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
3. When `npm run doctor` says `ALL GOOD — type READY in chat`, type **READY** in the class chat.

What each step does:
- **`git config`**: puts your name on your commits. Without it, your first commit fails with *"Author identity unknown"*.
- **`npm run pin-sonnet`**: sets Claude Code's model to Sonnet in `~/.claude/settings.json` and stops Claude Code updating itself during class. The lab's OpenRouter key only allows certain models, so without this you can get *"Model blocked by guardrail"*.
- **`claude`**: the lab has already connected it to OpenRouter, so there are no keys to paste.

## How it fits together

```mermaid
flowchart LR
  L[Learner's laptop<br/>browser only] --> P[CloudLabs portal<br/>start, stop, budgets]
  I[Instructor's laptop] --> G[GitHub repo<br/>ls1-payments-lab]
  subgraph N[Nuvepro CloudLabs]
    P
    subgraph U[Ubuntu lab · Claude Comp · 10 h]
      W[Web desktop gateway] --> V[Ubuntu VM<br/>Claude Code + lab repo]
    end
  end
  P --> W
  G -- git clone --> V
  V -- claude --> O[OpenRouter API<br/>lab key, Sonnet pinned]
```

Your laptop only runs a browser: the portal starts the Ubuntu lab, and its web desktop opens the VM, where you clone the repo and run Claude Code. In the VM, `claude` reaches Claude through OpenRouter with the lab's own key, pinned to Sonnet.

## More notes

<a id="no-setup"></a>
### No setup? You can still do the lab
Setup problems should never cost you the session. Pick one:

- **Pair with someone** whose `npm run doctor` says ALL GOOD. Take turns: one person types, the other reads every line of the diff.
- **Use the ready-made AI refactor (no assistant needed).** The branch `lab/sample-ai-refactor` already has a refactor of `calculateFee` that an assistant wrote. You do the part that matters most: review, correct, record and merge. You need only Node, npm and git:
  ```bash
  cd ~/ls1-payments-lab
  git switch lab/sample-ai-refactor
  git switch -c refactor/calculate-fee
  npm run check
  npm run reconcile
  ```
  Expected: `check` is **green**, and `reconcile` is **not**:
  ```
  reconcile: 1995 / 2000 rows match
    first 5 of 5 mismatches:
    txn amount tier expected got
    TXN-00003 5800 ENTERPRISE 15 14
    ...
  ```
  Then follow **LAB.md → Independent build** from step 1 (`git diff main`).

### GitHub Copilot users
You still need Node 22 and the project (`npm install`). Wherever the lab says `CLAUDE.md`, write `.github/copilot-instructions.md` instead, and use Copilot Chat in **Agent** mode. Sign in to GitHub yourself, with your own account.

### Your own laptop (optional)
Install Git, Node 22 and Claude Code (`curl -fsSL https://claude.ai/install.sh | bash`, or on Windows `irm https://claude.ai/install.ps1 | iex`), then use the same steps from `git clone` onwards. On your own laptop you log in to Claude normally, so `npm run pin-sonnet` is optional there. On Windows, run the scripts in **Git Bash**.

### Troubleshooting
| You see | What to do |
| --- | --- |
| `Model blocked by guardrail` (or `400 0 endpoints … guardrail restrictions`) | Run `npm run pin-sonnet`, then restart `claude`. Or type `/model` and pick Sonnet. |
| `Author identity unknown` when you commit | Run the two `git config --global` lines from the setup. |
| `claude: command not found` | Close and reopen the terminal, or run `source ~/.bashrc`. |
| `/status` doesn't show `https://openrouter.ai/api` | Open a new terminal (the lab sets it in `~/.bashrc`), then run `claude` again. |
| A browser login page opens | The OpenRouter settings aren't loaded in this terminal. `/exit`, open a new terminal, `cd ls1-payments-lab`, then `claude`. |
| `/status` shows a **Settings Error** | A settings file isn't valid JSON (`~/.claude/settings.json` or the project's `.claude/settings.json`). Fix the file it names: one `{ }` per file. |
| `npm run doctor`: `✗ No Sonnet model pinned` | Run `npm run pin-sonnet`. |
| `EACCES` from npm | Don't use `sudo npm`. Ask your instructor. |
| npm prints `allow-scripts … esbuild` | A harmless npm 11 warning. Ignore it. |
| `fatal: invalid reference: lab/sample-ai-refactor` | Run `git fetch origin`, then switch again. |
| `Your local changes would be overwritten` | Run `git stash`, switch, and `git stash pop` later. |
