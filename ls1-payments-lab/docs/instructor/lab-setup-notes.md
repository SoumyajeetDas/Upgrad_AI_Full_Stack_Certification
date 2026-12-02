<!-- Instructor notes: how the Ubuntu lab VM is set up for this class (plain claude on the lab's OpenRouter, Sonnet pinned), what we found on 30 Nov 2026, and the demo-day checklist. -->
# Lab setup notes for instructors (tested 30 Nov 2026)

**How the class runs:** learners use the **Ubuntu lab only**, with plain `claude`. The lab has already pointed it at OpenRouter through `~/.bashrc`. There's no claude-or, no claude-lab, no Bedrock and no bootstrap step. The repo is **public**, so cloning needs no token. Every learner runs `npm run pin-sonnet`.

## What the lab VM already has
| Item | Found on the VM |
|---|---|
| OS / desktop | Ubuntu 26.04 LTS with the **Xfce** desktop. Open a terminal from **Applications → Terminal Emulator** (the guides say *Activities → Terminal*). |
| Tools | git 2.53, Node v22.22, npm 10.9 and Claude Code 2.1.126 are **preinstalled**. No `sudo` needed. |
| Python | A `venv` is active in every terminal; `(venv)` shows in the prompt. That's harmless. |
| OpenRouter | **Already configured.** `~/.bashrc` exports `ANTHROPIC_BASE_URL=https://openrouter.ai/api`, `ANTHROPIC_AUTH_TOKEN` (the lab's `sk-or-` key) and an empty `ANTHROPIC_API_KEY`. The block appears several times. Plain `claude` uses it, with no login and no keys to paste. |
| git config | It has empty `http.proxy` / `https.proxy` entries, but git still reaches GitHub fine. No user name or email is set, so learners run the two `git config --global` lines. |

## Finding: the OpenRouter guardrail blocks the default model
- The lab's OpenRouter key only allows certain models. **Sonnet (`claude-sonnet-4-6`) is allowed.**
- Claude Code **auto-updates on launch**. On 30 Nov it went from **2.1.126 to 2.1.332**, and the new version's default model is **blocked**:
  ```
  API Error: 400 0 endpoints out of 5 requested are available matching your guardrail restrictions … Model blocked by guardrail
  ```
  `claude -p --model claude-sonnet-4-6 …` worked; the default model didn't.
- **Fix:** `npm run pin-sonnet`. It writes `"model": "claude-sonnet-4-6"` and `"env": { "DISABLE_AUTOUPDATER": "1" }` into `~/.claude/settings.json` and keeps every other key, so Claude Code stays on Sonnet and doesn't update itself again during class. `npm run doctor` checks the pin.
- One-off alternatives: inside Claude, `/model` → Sonnet; or `claude --model claude-sonnet-4-6`.

## Steps (about 5 minutes, the same as the learners')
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
Quick test without opening a session: `claude -p 'Reply with exactly: pinned ok'`.

## Instructor-only, untested, not used in class: Bedrock through the AWS lab
On this VM, `claude-lab` (from `docs/setup/aws-lab.md`) quietly uses OpenRouter: the lab's `~/.bashrc` variables win, there's no login screen, and `/status` shows `https://openrouter.ai/api`. It only reaches the Bedrock setup when started like this:
```bash
(unset ANTHROPIC_BASE_URL ANTHROPIC_AUTH_TOKEN ANTHROPIC_API_KEY; claude-lab)
```
Then `/setup-bedrock` → **3. Access key + secret** → **Access key ID** ← `accessId`, **Secret access key** ← `accessKey`, Session token empty → us-east-1 → pin Sonnet.
- **Not confirmed:** no Bedrock answer was ever seen.
- The AWS console login from *Generate Login URL* isn't allowed to list models (`bedrock:ListFoundationModels`).
- Treat this as reference only.

## Before learners arrive: check with upGrad
- [ ] The OpenRouter usage guardrail per learner is enough for a 3-hour studio.
- [ ] Learners' VMs come with OpenRouter preconfigured the same way. Check one learner VM with `echo $ANTHROPIC_BASE_URL`.
- [ ] The guardrail allows `claude-sonnet-4-6`. If upGrad changes the allowed models, change the model in `scripts/pin-sonnet.sh`.

## Demo day
- Run the demo in the VM with plain `claude`; see [demo-guide.md](demo-guide.md). Run `git pull`, `npm install` and `npm run pin-sonnet` first.
- Close every **Access Details** page before sharing your screen, **including the AWS lab's page in the VM's browser** behind the terminal, which shows the `accessKey` in full. `~/.bashrc` contains the OpenRouter key, so don't `cat` it on screen.
- **At the end:** commit, then stop the Ubuntu lab from the portal (10 hours in total, 60-minute idle stop). Keep the AWS lab stopped.
