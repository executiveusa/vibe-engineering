---
name: animation-image-to-video
description: Use when turning an approved key frame into a 3 to 6 second moving shot with Ink Noir motion rules.
stage: PROPOSED
checked: 2026-12-09
---

# Image-to-video shot

**Use when.** A shot has an approved key frame and a cost line under the G3 budget.

**Inputs.** Working: approved key frame, `03_SHOTLIST.md` row. Reference: `_reference/ROUTING.md` "Moving shots", STYLE_BIBLE rules 10, 11.

**Outputs.** Shot file outside git; `STATUS.md` line: provider, model, duration, seed, estimate, actual, result.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise By shot type, per ROUTING: locked small motion V3 Kling 3.0; push-in V3 or V1 with start and end frames; two characters V1 omni-reference; native sound V1. Open drafts V8 Wan 2.2.

**Cost and license.** Quotes 2026-12-09 for 5 s 9:16: V3 8.75 cr, V5 12.5 cr, V1 35 cr. Use V1 draft mode (480p) to preview, then finalize the draft. Run `estimate_video_cost` before every call; write the quote on the tracker first.

**Steps.**
1. Motion prompt names only the moving parts (rain, coat sway, steam, one gesture) and the camera (locked or slow push-in).
2. Start frame = key frame. Add end frame for any camera move.
3. One take first. Review. Then at most two more.
4. Third failure: stop, escalate (08 rule 4).

**Quality bar.** Anchor check passes on first, middle and last frame; no extra moving parts; cut point lands on the gesture.

**Failure modes.** Morphing faces or limbs (shorten to 3 s, add end frame). Camera wanders (add end frame; switch model). Style slides toward 3D (V3/V1 with stronger style refs; reject).

**Human check.** A person watches each shot at full size before it enters the cut.
