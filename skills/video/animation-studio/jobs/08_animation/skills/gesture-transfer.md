---
name: animation-gesture-transfer
description: Use when a shot's story beat is a specific gesture or bit of acting that prompts cannot get right; a person acts it on a phone and the motion is transferred to the drawn character.
stage: PROPOSED
checked: 2026-12-09
---

# Gesture transfer

**Use when.** The shot list marks a gesture as the beat (head tilt, hand on flipper, a turn away).

**Inputs.** A phone video (3 to 10 s, plain background, one person, matching camera angle); the approved key frame.

**Outputs.** Shot file outside git; `STATUS.md` line with the reference video path and performer name.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise V7 Higgsfield Genjutsu motion transfer (`hf_mult_motion_control`, Lite for up to 15 s). Fallback V1 with a video reference. Open option Wan-Animate on V8.

**Cost and license.** Not quoted yet; quote before use. The performer must agree in writing that their motion is used; store consent outside git and note it in `DECISIONS.md`.

**Steps.**
1. Act the gesture slower than feels natural; hold before and after.
2. Transfer onto the key frame's character.
3. Run the anchor check; the silhouette must hold through the move.

**Quality bar.** The gesture reads at 64 px; the character stays on model.

**Failure modes.** Performer's real face or body proportions leak in (reject; increase reference weight on the sheet).

**Human check.** The owner approves any shot where the gesture carries the episode's Choice.
