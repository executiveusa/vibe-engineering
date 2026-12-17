#!/usr/bin/env bash
# Free model visibility check. Reads the key from the environment only.
set -euo pipefail
python3 - <<'PY'
import json
import os
import sys
import urllib.request
key = os.environ.get("GEMINI_API_KEY")
if not key:
    sys.exit("no key: set GEMINI_API_KEY from the authorized vault, never from chat")
page_token = None
for _ in range(10):
    url = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=100"
    if page_token:
        from urllib.parse import quote
        url += "&pageToken=" + quote(page_token, safe="")
    req = urllib.request.Request(url, headers={"x-goog-api-key": key})
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            body = json.load(response)
    except Exception:
        sys.exit("auth/reachability check failed; no generation attempted")
    if any(m.get("name") == "models/gemini-nano-banana-3" for m in body.get("models", [])):
        print("auth OK; models/gemini-nano-banana-3 visible")
        break
    page_token = body.get("nextPageToken")
    if not page_token:
        sys.exit("model not visible to this key")
else:
    sys.exit("model listing exceeded bounded page check")
PY
echo "Verify current official pricing and obtain owner approval before generating."
