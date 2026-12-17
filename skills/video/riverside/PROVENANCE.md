# PROVENANCE — skills/video/riverside

Adopted 2026-12-16 on the owner's direct instruction ("add this skill to our workflow there so we can always run podcast and chop it into a lot of content").

- **Upstream:** https://github.com/guerrilla2799/riverside-skills (MIT License, verbatim `LICENSE` kept alongside, pinned commit `e6979ab09e82d00c404f62b57900503fd5657855`, 2026-12-16).
- **What was taken:** All 17 Riverside MCP skills (`riverside-skills`, `podcast-episode-pipeline`, `podcast-guest-ops`, `podcast-host-and-rss`, `podcast-recut-and-republish`, `podcast-show-notes-and-chapters`, `clip-selection`, `social-asset-pack`, `transcript-to-written`, `distribution-and-scheduling`, `research-call-mining`, `customer-interview-engine`, `sales-enablement-clips`, `webinar-production`, `webinar-archive-mining`, `content-quality-gates`, `skill-capture-loop`), clearance/canonical scripts, templates, `templates/claude-settings.json` (imported from upstream `.claude/settings.json`), and docs.
- **House guardrails (override upstream where they conflict):**
  - Human publish gate stands — nothing posts, renders final external publication, or changes live feeds without explicit owner/editor approval. Install the `permissions.ask` rules from `skills/video/riverside/templates/claude-settings.json` into `~/.claude/settings.json` (or project `.claude/settings.json`).
  - Clearance gate (`clearance-check`) is mandatory before transcript access in research-call mining, transcript-to-written, and clip selection. Check the exact recording and intended use; internal approval never permits public use. Human publish approval remains separate.
  - Recordings and client transcripts stay in gitignored local `workspace/` folders (ignored via root `.gitignore`: `workspace/` and `skills/video/riverside/workspace/`); never commit NDA or client audio/video.
  - House path adaptation: `skills/riverside-skills/SKILL.md` step 2 points to `skills/video/riverside/templates/claude-settings.json` so setup recovery works directly from this repo.
