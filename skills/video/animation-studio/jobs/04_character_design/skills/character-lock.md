---
name: design-character-lock
description: Use when a character needs a look that stays the same in every shot: concept, sheet, 64 px silhouette test, owner lock, optional LoRA.
stage: PROPOSED
checked: 2026-12-09
---

# Character lock

**Use when.** A character in a G2-locked script has no locked look, or a locked look keeps drifting.

**Inputs.** Reference: `docs/drive-import/characters/<id>/` (CHARACTER.md, context/transcripts.md, images/manifest.md), `assets/<id>/CHARACTER_CONFIG.json` if it exists, `characters/<id>/CANON.md`, `05_art_direction/STYLE_BIBLE.md`, `CONSISTENCY_METHOD.md` (this folder).

**Outputs.** `characters/<id>/CANON.md` sections "Look", "Prompt block", "Reference pack", "Lock". Image files outside git, paths and hashes in the "Reference pack" table.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise Follow `CONSISTENCY_METHOD.md` steps 1 to 7. Concepts I2 (fallback I1, open I7). Sheet I3 via `/character-sheet`. Adapter: LoRA on I6 Qwen-Image or I7 Z-Image (Apache-2.0 bases only).

**Cost and license.** Concepts at 1.5 cr each on I2 (quote, 2026-12-09); a sheet set is about 4 to 6 images. LoRA training runs on rented GPU (Higgsfield `gpu_*` tools or Bambu's server); log the GPU hours on the tracker.

**Steps.** As in `CONSISTENCY_METHOD.md`. Do not skip the 64 px test.

**Quality bar.** Anchor check lines 1 to 6 pass on every sheet view; every trait cites a source or is tagged `GUESS:`; nothing reads as another studio's character (04 rule 4).

**Failure modes.** Archive sources disagree on the look (list both, raise a decision; 04 rule 2). Archive images cannot be opened from the cloud (say so, never describe an unseen image). A design leans on a real brand or team mark (STYLE_BIBLE section 6).

**Human check.** The owner approves the reference pack and writes the lock line in `CANON.md`.
