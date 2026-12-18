---
name: animation-key-frame
description: Use before any motion: build the approved still for a shot (character in place, one pop) that the video model will start from.
stage: PROPOSED
checked: 2026-12-09
---

# Key frame

**Use when.** G3 passed and a shot in `03_SHOTLIST.md` has no approved key frame.

**Inputs.** Working: `episodes/<ep_id>/03_SHOTLIST.md`. Reference: locked `characters/<id>/CANON.md` (prompt block, pack paths), `07_background_layout/locations/<loc_id>.md`, `04_character_design/CONSISTENCY_METHOD.md` step 8, STYLE_BIBLE section 5 prompt packets.

**Outputs.** Key frame file outside git; line in `STATUS.md`: shot, model, seed, refs used, cost, anchor check score.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise I1 with refs (pack views matching the angle + location anchor). Placement fixes I4 FLUX 3.1 (boxes, mask). Second-color removal I4 or I3.

**Cost and license.** About 1.5 cr per image on I2/I3 class models (quote 2026-12-09); I1 not quoted.

**Steps.**
1. Prompt = Layer 1 + character prompt blocks (unchanged) + shot line + Layer 7. Aspect ratio as a setting.
2. 2 to 4 variations, one call.
3. Run the anchor check; fix with a masked edit before regenerating.

**Quality bar.** Anchor check lines 1 to 3 all pass; Pauli visibility check passes.

**Failure modes.** Character drifts to photoreal (raise Layer 7, add a sheet view). Two pops (mask edit).

**Human check.** A person other than the builder approves the key frame before it goes to motion.
