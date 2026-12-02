Not used in this class (Bedrock unavailable). Kept for reference.

# Lab Guide — AWS account with Claude (Nuvepro)

## What this lab is

The **AWS account with Claude** lab on upGrad's Nuvepro CloudLabs gives you a temporary AWS account with Claude models available through **Amazon Bedrock**. You use its access keys to run **Claude Code** against Bedrock, from the Ubuntu lab VM or from your own computer. There is no desktop in this lab: it is an AWS account plus keys.

Use it for:

- Running Claude Code in the Session 2 (LS1) studio and later studios, matching the course's AWS reference platform.
- Instructors: building demo repos from your own terminal (`claude-lab`).

What you'll see on the lab page (as of 30 Nov 2026):

| Item | Value |
| --- | --- |
| Portal | https://cloudlabs.nuvepro.com/company/upGradLabs/home |
| Lab name | AWS account with Claude |
| Time limit | Stops automatically after **8 hours** running |
| Budget | About **$10** (top-up quota); the lab is **suspended** when it's used up |
| Expiry | 07-Dec-2026, 23:59 IST |
| Extras | **OPEN CONSOLE** (AWS console sign-in), **OPEN AWS COST EXPLORER**, **Get Usage** |

> **Keep it private:** the lab page shows live keys and passwords. Never share that page on screen, paste keys in chat, or commit them to a repository.

## Step 1 · Start the lab and find your keys

1. Sign in at the portal with the login ID and password upGrad gave you.
2. On the **Dashboard**, find **AWS account with Claude** under *My Labs* and click **View Lab**.
3. In the *Lab Control Panel*, click **Start**. Wait until *Latest Status* changes from *Cleanup - Complete* or *Stop - Complete* to a running state (refresh the page after a minute).
4. Open **Access Details**. You need two values:
   - **accessId** — your AWS access key ID (starts with `AKIA`)
   - **accessKey** — your AWS secret access key
5. Leave the page open in a private tab; you'll paste these in Step 2.

> **Note:** the keys can change each time the lab is started or cleaned up. If Claude Code later reports an AWS authentication error, come back here and copy the new ones.

**Optional — check Claude model access in the AWS console.** Click **Generate Login URL**, then **OPEN CONSOLE**. In the console, open **Amazon Bedrock → Model catalog** and check that an Anthropic Claude model (for example Claude Sonnet) is available. If AWS asks you to submit use-case details, ask your instructor first: upGrad may already have done this for every lab account.

## Step 2 · Connect Claude Code to Bedrock

Do this in a terminal on the Ubuntu lab VM (see the Ubuntu lab guide for opening one) or on your own computer. Claude Code must already be installed: `claude --version` should print a version.

**2.1 Add a `claude-lab` command** that keeps the lab's settings in their own folder, separate from any personal Claude login:

```bash
echo 'claude-lab() { CLAUDE_CONFIG_DIR="$HOME/.claude-upgrad" claude "$@"; }' >> ~/.bashrc
source ~/.bashrc
```

On a Mac, use `~/.zshrc` instead of `~/.bashrc`.

**2.2 Run the Bedrock setup wizard:**

1. Run `claude-lab`.
2. At the login prompt choose **3rd-party platform**, then **Amazon Bedrock**. If you see the chat prompt instead, type `/setup-bedrock` in full and press Enter (it's hidden from the command menu until Bedrock is switched on).
3. For authentication, choose **access key and secret**. Paste the **accessId**, then the **accessKey** from Step 1.
4. Region: accept **us-east-1** unless your instructor gives another.
5. The wizard checks which Claude models the account can use. At the model step, **pin a Sonnet model**. Without a pin, Claude Code on Bedrock defaults to Opus, which is billed at a higher rate, and the lab budget is only about $10.
6. The wizard saves your settings in `~/.claude-upgrad/settings.json`. You don't need to export any variables.

**2.3 Confirm it worked.** Inside Claude Code, run `/status`. It should show **Amazon Bedrock** as the provider, your region, and the Sonnet model. Then ask a one-line question (for example *"What's in this folder?"*) to check you get a reply.

> **Alternative (scripted setup):** run `aws configure --profile upgrad-lab`, paste the keys and region, then use `claude-lab() { CLAUDE_CONFIG_DIR="$HOME/.claude-upgrad" AWS_PROFILE=upgrad-lab CLAUDE_CODE_USE_BEDROCK=1 ANTHROPIC_MODEL=<sonnet-inference-profile-id> claude "$@"; }`. Get the model ID from the wizard or your instructor.

## Step 3 · Use it, watch cost, and stop

**Use it.** In your project folder, run `claude-lab` instead of `claude`. Everything else in the studio guides is the same.

**Watch the budget.**

- On the lab page, click **Get Usage** for the date range, or **OPEN AWS COST EXPLORER**. Nuvepro notes usage can take **24–48 hours** to appear, so don't treat a low number as final.
- Keep to Sonnet, keep tasks bounded, and close Claude Code when you're not using it.
- If the budget runs out, the lab is suspended. Tell your instructor.

**Stop when you're done.** The lab stops itself after 8 hours, but stop it yourself at the end of a session from the Lab Control Panel.

## Troubleshooting

| You see | What to do |
| --- | --- |
| An AWS authentication or credentials error | The lab may have restarted with new keys. Copy them again from Access Details and run `/setup-bedrock`. |
| The wizard shows models as unavailable | The account may not have Claude model access yet. Check Bedrock's Model catalog in the console and ask your instructor. |
| "on-demand throughput isn't supported" | Pin the model as an inference-profile ID (it starts with `us.`), which the wizard does for you. |
| `/setup-bedrock` doesn't appear in the menu | Type it in full; it's hidden until Bedrock is enabled. |
| The lab page says suspended | The budget is used up. Ask your instructor for a top-up. |
| Claude Code is using Opus | Run `/setup-bedrock` again and pin Sonnet at the model step. |

**Checklist before the session**

- [ ] Lab started and keys copied privately
- [ ] `claude-lab` set up and `/status` shows Amazon Bedrock with a Sonnet model
- [ ] One test question answered
- [ ] Lab stopped afterwards

Source: [Claude Code on Amazon Bedrock](https://code.claude.com/docs/en/amazon-bedrock). Lab details were read from the Nuvepro portal on 30 Nov 2026; button names can change.
