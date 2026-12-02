#!/usr/bin/env bash
# Checks your lab machine is ready for LS1: tools, the Claude connection (never values), and the project checks.
cd "$(dirname "$0")/.." || exit 1

fixes=()
ok()   { printf '  ✓ %s\n' "$1"; }
bad()  { printf '  ✗ %s\n' "$1"; fixes+=("$2"); }
info() { printf '  · %s\n' "$1"; }

echo "LS1 doctor"
echo
echo "Tools"
if command -v node >/dev/null 2>&1; then
  major=$(node -p 'process.versions.node.split(".")[0]')
  if [ "$major" -ge 22 ]; then ok "node $(node -v)"; else bad "node $(node -v) is older than 22" "Install Node 22 (see docs/setup/ubuntu-lab.md, Step 2)"; fi
else
  bad "node not found" "Install Node 22 (see docs/setup/ubuntu-lab.md, Step 2)"
fi
if command -v npm >/dev/null 2>&1; then ok "npm $(npm -v)"; else bad "npm not found" "Install Node 22, which includes npm (see docs/setup/ubuntu-lab.md, Step 2)"; fi
if command -v git >/dev/null 2>&1; then ok "$(git --version)"; else bad "git not found" "Install git (see docs/setup/ubuntu-lab.md, Step 2)"; fi
has_claude=0
if command -v claude >/dev/null 2>&1 && claude --version >/dev/null 2>&1; then
  has_claude=1
  ok "claude $(claude --version 2>/dev/null | head -n 1)"
else
  info "claude not found (Copilot users: skip). Claude Code users: see docs/setup/ubuntu-lab.md, Step 2"
fi
if [ -n "$(git config user.email 2>/dev/null)" ]; then
  ok "git identity set"
else
  bad "git identity not set (your first commit would fail with \"Author identity unknown\")" "Run: git config --global user.name \"Your Name\" and git config --global user.email \"you@example.com\""
fi

echo
echo "Claude connection (shows only whether it is set up, never the value)"
if [ "$has_claude" -eq 1 ]; then
  case "${ANTHROPIC_BASE_URL:-}" in
    *openrouter.ai*)
      ok "Claude Code points at OpenRouter (the lab's pre-connected setup)"
      model=$(node -e 'try{const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.stdout.write(String(j.model||""))}catch(e){}' "$HOME/.claude/settings.json" 2>/dev/null)
      case "$model" in
        *sonnet*) ok "Sonnet pinned in ~/.claude/settings.json" ;;
        *) bad "No Sonnet model pinned in ~/.claude/settings.json" "Run npm run pin-sonnet (the lab key only allows Sonnet)" ;;
      esac
      ;;
    "") info "No ANTHROPIC_BASE_URL in this shell: on your own laptop, a normal Claude login is fine" ;;
    *) info "ANTHROPIC_BASE_URL points somewhere other than OpenRouter: on your own laptop, a normal Claude login is fine" ;;
  esac
  info "To confirm: run claude, then /status, then /exit"
else
  info "Claude Code not found (Copilot users: skip)"
fi

echo
echo "Project"
if [ ! -d node_modules ]; then
  bad "node_modules missing" "Run npm install in the project folder (see docs/setup/README.md)"
else
  if npm run check --silent >/tmp/ls1-doctor-check.log 2>&1; then ok "npm run check passes"; else bad "npm run check fails (see /tmp/ls1-doctor-check.log)" "Run npm run check and read the first error (see docs/setup/README.md, More notes)"; fi
  if npm run reconcile --silent >/tmp/ls1-doctor-reconcile.log 2>&1; then ok "npm run reconcile: all rows match"; else bad "npm run reconcile has mismatches (see /tmp/ls1-doctor-reconcile.log)" "On main this should pass. Run git switch main, then npm run reconcile (see docs/setup/README.md, More notes)"; fi
fi

echo
if [ "${#fixes[@]}" -eq 0 ]; then
  echo "ALL GOOD — type READY in chat"
else
  echo "Fix these, then run npm run doctor again:"
  i=1
  for f in "${fixes[@]}"; do echo "  $i. $f"; i=$((i + 1)); done
  echo "Stuck? See the Troubleshooting table in docs/setup/ubuntu-lab.md, or docs/setup/README.md#no-setup"
  exit 1
fi
