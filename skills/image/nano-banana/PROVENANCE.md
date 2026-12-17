# Provenance and local guardrails

Not vendored. This folder is a usage note and scripts for Google's hosted Nano Banana 3 model (`gemini-nano-banana-3`). No model code or weights exist here; calls go to Google's Gemini API or to Higgsfield. Added 2026-12-10 at the owner's request (voice note, Dec 10, 6:44 PM CST: "upgrade vibe-engineering to understand images via Nano Banana 3").

## Sources

- AI Samson, "Nano Banana 3 is FINALLY Here: Full-Testing Realism + Restrictions", Dec 9, 2026, https://youtu.be/XzWHbeyDPZ0 (full transcript reviewed; test results, Higgsfield credits, restriction profile).
- Gemini API model page: https://aistudio.google.com/docs/models/gemini-nano-banana-3 (model id, pricing table, tasks, parameters).
- Google DeepMind product page: https://deepmind.google/models/nano-banana/nano-banana-3/ (capabilities, SynthID).
- Google Cloud dev guide: https://cloud.google.com/blog/topics/developers-practitioners/devs-guide-to-nano-banana-3 (mask edits, multi-reference, multi-turn, upscale task, svg_layering task).

## Guardrails

- Paid-only model with no free tier. Every generation needs the owner's explicit yes for that spend; `scripts/nb3-generate.sh` hard-refuses without `NB3_OWNER_APPROVED=yes`. Auth checks, model listing and cost quotes are free.
- All outputs carry SynthID watermarks and C2PA Content Credentials; do not strip them and plan disclosure accordingly.
- Assets stay private previews. Nothing is posted, published or attached to a client deliverable without his yes.
- Per-brand asset rules still apply; never mix brand footage or styles across brands.
- No new paid accounts or keys to run this skill. The Gemini AI Studio key is already in the vault ("Google Gemini AI Studio API key"); the Higgsfield path uses the existing Higgsfield key.
- API pricing verified against the official docs Dec 10, 2026; re-check the pricing page before quoting if this note is older than a month.
