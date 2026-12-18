---
name: qa-pauli-visibility-check
description: Use on every script, board, key frame, shot and cut that involves Pauli, to enforce the owner's hard rule that Pauli is never shown.
stage: PROPOSED
checked: 2026-12-09
---

# Pauli visibility check

**Use when.** Pauli is named, implied or present anywhere in a script, board, frame, shot or cut.

**Inputs.** `characters/CONTEXT.md` "Pauli hard rule" (the only home of the rule's wording). The item under review.

**Outputs.** One line in the episode's `QA_CANON.md` (script stage) or `QA_FINAL.md` (cut stage): item, pass or fail, timestamp of any failing frame.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise None. Frame-by-frame review by a person or a non-builder agent.

**Cost and license.** None.

**Steps.**
1. List every moment Pauli is in the scene.
2. For each, check the item against the hard rule's "Never" and "Allowed" lists.
3. Any doubt counts as a fail; the owner may overrule in writing in `DECISIONS.md`.

**Quality bar.** Zero frames that show Pauli.

**Failure modes.** A shadow or reflection that is actually a clean silhouette (fail). A prompt that names Pauli producing a figure (delete the output; 04 CONSISTENCY_METHOD "Pauli").

**Human check.** The owner signs the result at G2 (script) and G4 (cut).
