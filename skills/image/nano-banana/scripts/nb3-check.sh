#!/usr/bin/env bash
# Free metadata check for the Nano Banana 3 model. No generation call.
# Set GEMINI_API_KEY in the environment using the project's secret store.
set -euo pipefail
python3 - <<'PYCODE'
import json, os, sys, urllib.error, urllib.request

key = os.environ.get("GEMINI_API_KEY")
if not key:
    sys.exit("Set GEMINI_API_KEY from the secret store, never in chat.")
model = "models/gemini-nano-banana-3"
request = urllib.request.Request(
    "https://generativelanguage.googleapis.com/v1beta/" + model,
    headers={"x-goog-api-key": key},
)
try:
    with urllib.request.urlopen(request, timeout=15) as response:
        result = json.load(response)
except urllib.error.HTTPError as error:
    sys.exit(f"Gemini model check failed (HTTP {error.code}).")
except (urllib.error.URLError, TimeoutError, ValueError):
    sys.exit("Gemini model metadata was unavailable.")
if not isinstance(result, dict) or result.get("name") != model:
    sys.exit("Gemini returned unexpected model metadata.")
print("Auth OK; Nano Banana 3 model is visible.")
PYCODE
cat <<'TABLE'
Cost per generation (Gemini API Standard, official docs Dec 2026; Batch is half):
  1K image $0.0336 | 2K $0.0504 | 4K $0.113 | 8K $0.3402
  input $1.50/1M tokens | layered SVG at standard text+image rates
  grounding queries: 5000/month free then $14 per 1000
No free tier. nb3-generate.sh requires NB3_OWNER_APPROVED=yes.
TABLE
