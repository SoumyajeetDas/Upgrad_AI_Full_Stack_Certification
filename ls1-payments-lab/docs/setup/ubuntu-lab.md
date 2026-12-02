This class uses Option A only (the lab's pre-connected OpenRouter). Skip Option B.

# Lab Guide — Ubuntu with Claude Comp (Nuvepro)

## What this lab is

The **Ubuntu with Claude Comp** lab on upGrad's Nuvepro CloudLabs gives you two things:

- An **Ubuntu desktop VM** ("Ubuntu 26 Desktop for Python", hosted on Google Cloud) that you open in your browser. This is where you clone the lab repo and run the studio.
- An **OpenRouter account and API key**, which Claude Code can use to reach Claude models.

Use it as your workspace for the Session 2 (LS1) studio and later studios: no installs on your own laptop.

What you'll see on the lab page (as of 30 Nov 2026):

| Item | Value |
| --- | --- |
| Portal | https://cloudlabs.nuvepro.com/company/upGradLabs/home |
| Lab name | Ubuntu with Claude Comp |
| Time allowance | **10 hours** in total across all your sessions (shown as Consumed / Remaining) |
| Idle stop | Stops automatically after **60 minutes idle** |
| Access | **Web desktop** link (opens the VM in your browser); VM username `labuser` and a password under *View password* |
| Claude access | OpenRouter **apiKey**, with a usage guardrail applied by Nuvepro |
| Expiry | 07-Dec-2026, 23:59 IST |

> **Keep it private:** the Access Details show a live API key and the VM password. Never share that page on screen, paste the key in chat, or commit it to a repository.

## Step 1 · Start the lab and open the desktop

1. Sign in at the portal with the login ID and password upGrad gave you.
2. On the **Dashboard**, find **Ubuntu with Claude Comp** under *My Labs* and click **View Lab**.
3. Click **Start**. Wait until *Latest Status* shows the lab is running (refresh after a minute or two). If it says *Lab not started. Please retry.*, click **Start** again.
4. Under the VM's details, click **Web desktop**. The Ubuntu desktop opens in a new browser tab.
5. If it asks you to sign in, the username is `labuser`. Use **View password** or **Copy password** on the lab page for the password.
6. On the desktop, open a terminal: **Activities → Terminal**, or press **Ctrl + Alt + T**.

### If paste doesn't work in the VM

The web desktop runs through Guacamole, which has its own clipboard, so your computer's clipboard doesn't reach the VM by default. Try these in order:

1. **Allow clipboard access in Chrome.** Click the clipboard or lock icon in the address bar of the web desktop tab and set **Clipboard** to **Allow**, then reload the tab. In Chrome this often makes Ctrl + C on your computer and paste in the VM work.
2. **Use the Guacamole clipboard box.** Press **Ctrl + Alt + Shift** (on a Mac, **Ctrl + Option + Shift**) inside the web desktop. A side menu opens with a **Clipboard** text box. Paste your text into that box with your normal shortcut, then press **Ctrl + Alt + Shift** again to close the menu. Now paste in the VM.
3. **Paste correctly in the terminal.** In the Ubuntu terminal, plain Ctrl + V doesn't paste. Use **Ctrl + Shift + V**, or right-click and choose **Paste**.
4. **Copy inside the VM instead.** Open Firefox *inside* the VM, sign in to the Nuvepro portal there, and copy the key or command from that page. Copy and paste within the VM always works.
5. **Avoid pasting.** After `git clone`, the repo's `docs/setup/` guides and `scripts/setup-ubuntu.sh` can be run by typing short commands, so only the clone URL needs typing.

## Step 2 · Check the tools, install what's missing

The lab image may already include some tools. Check first:

```bash
git --version
node --version      # need v22 or later
npm --version
claude --version
```

Install only what's missing.

**git** (needs admin rights on the VM):

```bash
sudo apt-get update && sudo apt-get install -y git curl
```

**Node 22**, using nvm in your home folder (no admin rights needed). Check [nvm's README](https://github.com/nvm-sh/nvm#installing-and-updating) for the current install command, then:

```bash
source ~/.bashrc
nvm install 22
node --version      # should print v22.x
```

**Claude Code**, with the official installer:

```bash
curl -fsSL https://claude.ai/install.sh | bash
claude --version
```

If that doesn't work, use npm instead: `npm install -g @anthropic-ai/claude-code`.

> **Using GitHub Copilot instead?** Open the project folder in VS Code with the Copilot extension and sign in yourself. You can skip Step 3, but do get the lab repo (Step 4).

## Step 3 · Connect Claude Code

Pick **one** option. Your instructor will say which one the class uses.

### Option A · This lab's OpenRouter key

1. **Save the key privately.** On the lab page, copy the OpenRouter **apiKey** (starts with `sk-or-`). In the VM terminal, run the line below, paste the key when it waits, and press Enter. Nothing is shown while you paste.

```bash
read -rs KEY && printf '%s' "$KEY" > ~/.openrouter_key && chmod 600 ~/.openrouter_key && unset KEY
```

2. **Add a `claude-or` command** that points Claude Code at OpenRouter:

```bash
cat >> ~/.bashrc <<'EOF'
claude-or() {
  ANTHROPIC_BASE_URL="https://openrouter.ai/api" \
  ANTHROPIC_AUTH_TOKEN="$(cat ~/.openrouter_key)" \
  ANTHROPIC_API_KEY="" \
  CLAUDE_CONFIG_DIR="$HOME/.claude-openrouter" \
  claude "$@"
}
EOF
source ~/.bashrc
```

`ANTHROPIC_API_KEY` must be explicitly empty, as OpenRouter's Claude Code guide requires.

3. **Check it.** Run `claude-or`, then `/status`. It should show the base URL `https://openrouter.ai/api`. Ask a one-line question to check you get a reply.

### Option B · Amazon Bedrock, with the AWS lab's keys

Follow **Lab Guide — AWS account with Claude**, Step 2, inside this VM's terminal. You'll run `claude-lab` instead of `claude-or`. This matches the course's AWS reference platform.

## Step 4 · Get the lab repo and check everything

```bash
git clone [repo URL]
cd ls1-payments-lab
npm install
npm run doctor
```

`npm run doctor` checks every tool and ends with **ALL GOOD — type READY in chat**, or with a numbered list of what to fix. Then start your assistant in the folder with `claude-or` (Option A) or `claude-lab` (Option B).

## Step 5 · Save time and stop the lab

- **Your 10 hours are shared across every session.** Check *Consumed* and *Remaining* on the lab page.
- **Stop the lab when you're done**, from the Lab Control Panel. Commit your work first: `git add -A && git commit -m "Lab progress"`.
- **The idle stop is 60 minutes.** A long break with nothing happening can stop the VM. Commit before breaks.
- **Files on the VM may not survive** a cleanup, so push your work to your own GitHub repo, or keep the commits, before the expiry date (07-Dec-2026).

## Troubleshooting

| You see | What to do |
| --- | --- |
| *Lab not started. Please retry.* | Click **Start** again and wait a minute. If it repeats, tell your instructor. |
| The web desktop is blank or disconnects | Refresh the tab. If the lab stopped (idle stop), start it again. |
| Paste doesn't work in the terminal | Try **Ctrl + Shift + V**, or the Guacamole clipboard box (Ctrl + Alt + Shift). See “If paste doesn't work in the VM” in Step 1. |
| `sudo` asks for a password | Use the VM password from *View password*. If you have no admin rights, skip git and ask your instructor; Node and Claude Code install without admin rights. |
| `claude: command not found` after installing | Close and reopen the terminal, or run `source ~/.bashrc`. |
| `/status` doesn't show the OpenRouter URL | Check you started `claude-or`, not plain `claude`, and that `~/.openrouter_key` exists. |
| An authentication error from OpenRouter | The key may have changed or hit its guardrail. Copy it again from the lab page into `~/.openrouter_key`, or tell your instructor. |
| `npm run doctor` reports a problem | Follow the numbered fix it prints; each line points to the setup guide in the repo's `docs/setup/`. |

**Checklist before the session**

- [ ] Lab started and web desktop open
- [ ] git, Node 22 and Claude Code installed
- [ ] Claude Code connected (`claude-or` or `claude-lab`) and `/status` checked
- [ ] Lab repo cloned and `npm run doctor` says ALL GOOD
- [ ] Lab stopped afterwards

Related: [Lab Guide — AWS account with Claude](aws-lab.md). Sources: [OpenRouter: Claude Code integration](https://openrouter.ai/docs/guides/coding-agents/claude-code-integration), [Claude Code setup](https://code.claude.com/docs/en/overview). Lab details were read from the Nuvepro portal on 30 Nov 2026, before the VM was started; button names and pre-installed tools may differ.
