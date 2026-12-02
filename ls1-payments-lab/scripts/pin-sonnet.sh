#!/usr/bin/env bash
# Pins Claude Code to Sonnet (the lab's OpenRouter key only allows Sonnet) and turns off auto-update, keeping all other settings. Safe to run twice.
set -u

command -v node >/dev/null 2>&1 || { echo "✗ node not found. See docs/setup/ubuntu-lab.md, Step 2"; exit 1; }

pin() {
  node -e '
    const fs = require("fs"), path = require("path");
    const f = process.argv[1];
    let j = {};
    if (fs.existsSync(f)) {
      try { j = JSON.parse(fs.readFileSync(f, "utf8")); }
      catch (e) { console.error("✗ " + f + " is not valid JSON; fix it first, nothing changed"); process.exit(1); }
    }
    if (typeof j !== "object" || j === null || Array.isArray(j)) j = {};
    const before = JSON.stringify(j);
    j.model = "claude-sonnet-4-6";
    j.env = Object.assign({}, (j.env && typeof j.env === "object") ? j.env : {}, { DISABLE_AUTOUPDATER: "1" });
    if (JSON.stringify(j) === before) { console.log("✓ " + f + " already pinned (no change)"); process.exit(0); }
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n");
    console.log("✓ " + f + ": model claude-sonnet-4-6, auto-update off");
  ' "$1"
}

pin "$HOME/.claude/settings.json" || exit 1
if [ -d "$HOME/.claude-openrouter" ]; then
  pin "$HOME/.claude-openrouter/settings.json" || exit 1
fi
echo "Sonnet pinned. Start Claude with: claude"
