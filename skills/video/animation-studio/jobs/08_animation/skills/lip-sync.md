---
name: animation-lip-sync
description: Use only when a character speaks on screen with the mouth visible; most Yappyverse lines are narration or off-screen and need no lip-sync.
stage: PROPOSED
checked: 2026-12-09
---

# Lip-sync

**Use when.** The shot list marks a line as "on-screen mouth".

**Inputs.** Approved shot, the locked line read from `05_VOICE_LINES.md`.

**Outputs.** Synced shot outside git; `STATUS.md` line.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise L1 Sync (Higgsfield `sync_so`). Fallback: regenerate the shot with V1 using the line as audio reference. Open L2 LatentSync for tests only until its license is read.

**Cost and license.** Quote before use. L3 LivePortrait ships InsightFace parts with non-commercial terms (ASSUMED); do not use for shipped shots.

**Steps.**
1. Ask first: can this line play over a cutaway, a back view, or a reaction? If yes, do that instead (cheaper and closer to Ink Noir's minimal faces).
2. If not: sync on a 3 to 4 s medium shot, mouth simple (2 to 4 mouth shapes look right in this style).

**Quality bar.** No teeth or lip detail beyond the face rule; sync within 2 frames.

**Failure modes.** Realistic mouth on a minimal face (reject; prefer cutaway).

**Human check.** A person watches the synced shot with sound before it enters the cut.
