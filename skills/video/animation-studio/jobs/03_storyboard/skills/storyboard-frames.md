---
name: storyboard-frames
description: Use when a locked script needs drawn boards and an animatic before any paid motion, so cost and timing are known at G3.
stage: PROPOSED
checked: 2026-12-09
---

# Storyboard frames and animatic

**Use when.** G2 passed; `03_SHOTLIST.md` exists or is being written.

**Inputs.** Working: `episodes/<ep_id>/02_SCRIPT.md`, `03_SHOTLIST.md`. Reference: `05_art_direction/STYLE_BIBLE.md` rules 1 to 11, locked `characters/<id>/CANON.md` prompt blocks, location anchors from `07_background_layout/`, `_reference/ROUTING.md` "Stills".

**Outputs.** Board frames stored outside git; one line per shot in `03_SHOTLIST.md`: frame path, model, seed, cost. An animatic (boards + scratch voice + temp sound) path in `STATUS.md`.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise Primary I9 Higgsfield Popcorn (up to 4 refs in, 8 frames out per scene). Fallback I5 Nano Banana Pro shots. Cheap open option I7 Z-Image. Scratch voice A4 Kokoro.

**Cost and license.** Boards are internal; open models with non-commercial output terms are allowed here only (never reused as final frames). Popcorn needs Higgsfield credits (0 today).

**Steps.**
1. One scene per board set. Refs: location anchor + up to 3 locked character views.
2. Boards are rough on purpose: gray base, no pop color yet, composition and eyelines only.
3. Check each frame against the shot list: angle, camera move (locked or slow push-in only), 3 to 6 s.
4. Cut the animatic at shot-list timings with scratch voice. Total runtime must match the script length target.
5. Write the cost estimate for every shot (from `estimate_video_cost` quotes, no spend) into the shot list. That number goes to G3.
6. Boards go through Juice first when they are presentation boards for the owner (project rule: design from Juice).

**Quality bar.** Every shot has a frame; the animatic plays start to end at the target length; every frame passes the Pauli visibility check (`11_qa_canon/skills/pauli-visibility-check.md`).

**Failure modes.** Boards too polished (time wasted; they will be redrawn). Popcorn drifts the character after frame 4 (re-feed the best frame as a reference, CONSISTENCY_METHOD step 9).

**Human check.** The owner watches the animatic at G3 with the cost total beside it.
