# 08 Animation

**Role.** Turns approved frames into moving shots (image-to-video or hand animation) and keeps character continuity.

**Inputs.** `03_SHOTLIST.md`, approved frames, `STYLE_BIBLE.md` motion rules, cost budget from G3.

**Outputs.** Shot files stored outside git (paths and tool, model, seed, cost logged in `STATUS.md`). A motion test per new character before full shots.

**Rules.**
1. Few moving parts per shot: coat sway, rain, steam, one gesture.
2. Set aspect ratio as a model setting, not in the prompt (lesson from the Ink Noir tests, secondary source).
3. Log every paid call: provider, operation, estimate, actual, result (BEADS_POLICY cost receipts).
4. Three failed attempts on the same shot: stop and escalate (BAYON section 57, QG-8).

**Skills.** `skills/key-frame.md` (always first), `skills/image-to-video-shot.md`, `skills/gesture-transfer.md`, `skills/lip-sync.md` (rarely). Prompt-writing skills: `skills/shotcaller-v2/`, `skills/magicut-v1/`, `skills/happydirector-v1/`, `skills/motiondojo-v1/`; pick and adapt them as `_reference/VIDEO_SKILLS_WORKFLOW.md` says (Ink Noir overrides their photoreal defaults). Model choices come from `../_reference/ROUTING.md`; model facts from `../_reference/MODEL_CATALOG.md`. Skill paths are relative to `studio/`.

**Hand-off.** To `10_editing/`.

**Quality bar.** Continuity: silhouette, props and pop match the design lock in every shot.

**Human check.** A person watches each motion test before full shots are paid for, and checks the cost line in `STATUS.md`.
