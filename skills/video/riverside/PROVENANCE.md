# PROVENANCE — skills/video/riverside

Adopted 2026-12-16 on the owner's direct instruction ("add this skill to our workflow there so we can always run podcast and chop it into a lot of content").

- **Upstream:** https://github.com/guerrilla2799/riverside-skills (MIT License, verbatim `LICENSE` kept alongside, pinned commit `e6979ab09e82d00c404f62b57900503fd5657855`, 2026-12-16).
- **What was taken:** All 17 Riverside MCP skills (`riverside-skills`, `podcast-episode-pipeline`, `podcast-guest-ops`, `podcast-host-and-rss`, `podcast-recut-and-republish`, `podcast-show-notes-and-chapters`, `clip-selection`, `social-asset-pack`, `transcript-to-written`, `distribution-and-scheduling`, `research-call-mining`, `customer-interview-engine`, `sales-enablement-clips`, `webinar-production`, `webinar-archive-mining`, `content-quality-gates`, `skill-capture-loop`), clearance/canonical scripts, templates, and docs.
- **House guardrails (override upstream where they conflict):**
  - Human publish gate stands — nothing posts, renders final external publication, or changes live feeds without explicit owner/editor approval.
  - Clearance gate (`clearance-check`) is mandatory before external clips or quotes leave local workspace.
  - Recordings and client transcripts stay in gitignored local `workspace/` folders; never commit NDA or client audio/video.
  - Upstream files remain immutable reference; house adaptations belong here or in a local `OVERRIDE.md`.
