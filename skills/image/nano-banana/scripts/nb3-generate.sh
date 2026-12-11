#!/usr/bin/env bash
# nb3-generate.sh - PAID path. Generates one image with gemini-nano-banana-3.
# Hard gate: refuses unless NB3_OWNER_APPROVED=yes (the owner's explicit yes for
# this spend, quoted from the SKILL.md cost table first).
# Usage:
#   NB3_OWNER_APPROVED=yes GEMINI_API_KEY=... ./nb3-generate.sh \
#     --prompt-file brief.txt --size 2K --aspect 16:9 --out /path/out.png \
#     [--base-image ref.png] [--mask mask.png] [--task upscale|svg_layering]
# Writes the asset plus a JSON receipt next to it. Never prints the key.
set -euo pipefail
if [ "${NB3_OWNER_APPROVED:-}" != "yes" ]; then
  echo "REFUSED: paid model. Quote the cost table, get the owner's explicit yes, then rerun with NB3_OWNER_APPROVED=yes" >&2
  exit 3
fi
KEY="${GEMINI_API_KEY:-}"
PROMPT_FILE=""; SIZE="1K"; ASPECT=""; OUT=""; BASE=""; MASK=""; TASK=""
while [ $# -gt 0 ]; do case "$1" in
  --prompt-file) PROMPT_FILE="$2"; shift 2;;
  --size) SIZE="$2"; shift 2;;
  --aspect) ASPECT="$2"; shift 2;;
  --out) OUT="$2"; shift 2;;
  --base-image) BASE="$2"; shift 2;;
  --mask) MASK="$2"; shift 2;;
  --task) TASK="$2"; shift 2;;
  *) echo "unknown arg $1" >&2; exit 2;; esac; done
[ -n "$KEY" ] || { echo "set GEMINI_API_KEY (vault, never chat)" >&2; exit 2; }
[ -n "$PROMPT_FILE" ] && [ -n "$OUT" ] || { echo "need --prompt-file and --out" >&2; exit 2; }
case "$SIZE" in 1K|2K|4K|8K) ;; *) echo "size must be 1K|2K|4K|8K" >&2; exit 2;; esac
EST=$(case "$SIZE" in 1K) echo 0.0336;; 2K) echo 0.0504;; 4K) echo 0.113;; 8K) echo 0.3402;; esac)
echo "estimated image-output cost: \$$EST ($SIZE, Standard) plus input tokens"

python3 - "$KEY" "$PROMPT_FILE" "$SIZE" "$ASPECT" "$OUT" "$BASE" "$MASK" "$TASK" <<'PY'
import sys, json, base64, urllib.request, datetime, os
key, prompt_file, size, aspect, out, base, mask, task = sys.argv[1:9]
parts = [{"text": open(prompt_file).read()}]
def img_part(path, ref=None):
    data = base64.b64encode(open(path, "rb").read()).decode()
    p = {"inline_data": {"mime_type": "image/png", "data": data}}
    if ref: p["image_metadata"] = {"reference_type": ref}
    return p
if base: parts.append(img_part(base, "BASE_IMAGE"))
if mask: parts.append(img_part(mask, "MASK"))
image_config = {"image_size": size}
if aspect: image_config["aspect_ratio"] = aspect
if task: image_config["task"] = task.upper()
body = {"contents": [{"parts": parts}],
        "generation_config": {"response_modalities": ["IMAGE"], "image_config": image_config}}
req = urllib.request.Request(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-nano-banana-3:generateContent",
    data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
with urllib.request.urlopen(req, timeout=300) as r:
    resp = json.load(r)
saved = None
for cand in resp.get("candidates", []):
    for part in cand.get("content", {}).get("parts", []):
        blob = part.get("inlineData") or part.get("inline_data")
        if blob and blob.get("data"):
            open(out, "wb").write(base64.b64decode(blob["data"])); saved = out
if not saved:
    print(json.dumps(resp)[:800]); sys.exit("no image in response")
receipt = {"model": "gemini-nano-banana-3", "size": size, "aspect": aspect or None,
           "task": task or None, "prompt_file": os.path.abspath(prompt_file),
           "output": os.path.abspath(out), "when": datetime.datetime.now().isoformat(timespec="seconds"),
           "note": "owner approved via NB3_OWNER_APPROVED; estimate printed at run time"}
open(out + ".receipt.json", "w").write(json.dumps(receipt, indent=2))
print("saved", saved, "+ receipt")
PY
