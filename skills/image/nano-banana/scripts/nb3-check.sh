#!/usr/bin/env bash
# nb3-check.sh - free wiring check for Nano Banana 3.
# Verifies the Gemini API key authenticates and gemini-nano-banana-3 is visible,
# then prints the cost table. Makes NO generation call and prints NO key.
# Usage: GEMINI_API_KEY=... ./nb3-check.sh   (or pass the key as $1)
set -euo pipefail
KEY="${GEMINI_API_KEY:-${1:-}}"
if [ -z "$KEY" ]; then
  echo "no key: set GEMINI_API_KEY (agent: pull it from the vault, never from chat)" >&2
  exit 2
fi
resp=$(curl -s -o /tmp/nb3_models.$$.json -w "%{http_code}" \
  "https://generativelanguage.googleapis.com/v1beta/models?key=${KEY}&pageSize=100")
if [ "$resp" != "200" ]; then
  echo "auth FAILED (HTTP $resp)"; sed -n 's/.*"message": "\([^"]*\)".*/\1/p' /tmp/nb3_models.$$.json | head -1
  rm -f /tmp/nb3_models.$$.json; exit 1
fi
if grep -q "gemini-nano-banana-3" /tmp/nb3_models.$$.json; then
  echo "auth OK; models/gemini-nano-banana-3 visible"
else
  echo "auth OK but gemini-nano-banana-3 NOT visible to this key"; rm -f /tmp/nb3_models.$$.json; exit 1
fi
rm -f /tmp/nb3_models.$$.json
cat <<'TABLE'
Cost per generation (Gemini API Standard, official docs Dec 2026; Batch is half):
  1K image $0.0336 | 2K $0.0504 | 4K $0.113 | 8K $0.3402
  input $1.50/1M tokens | layered SVG at standard text+image rates
  grounding queries: 5000/month free then $14 per 1000
No free tier. nb3-generate.sh requires NB3_OWNER_APPROVED=yes.
TABLE
