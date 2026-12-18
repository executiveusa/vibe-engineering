# 03 Storyboard

**Role.** Turns the locked script into shots: framing, camera, duration, action, sound cue, pop object. Writes storyboard notes that a human or an image model can draw.

**Inputs.** `02_SCRIPT.md` (G2 locked), `05_art_direction/STYLE_BIBLE.md`, `_doctrine/BAYON-v1.0.0.md` sections 19 to 23 and 48.

**Outputs.** `03_SHOTLIST.md`: one row per shot (id, scene, type, camera, seconds, action, base, pop object, audio, notes). A scene card (BAYON section 48) per scene when the scene is meaningful.

**Rules.**
1. Ink Noir camera: mostly locked or slow push-in; over-the-shoulder, side-on, high watcher's view; no whip pans; 3 to 6 second shots, cut on the gesture (STYLE_BIBLE).
2. Exactly one pop object per shot. Name it.
3. Pauli: back, silhouette, hands, reflection, shadow. Never a clean face.
4. Storyboard frames, if drawn, follow the Juice-first rule in `05_art_direction/CONTEXT.md`.

**Skills.** `skills/storyboard-frames.md` (boards, animatic, cost per shot for G3). Model choices come from `../_reference/ROUTING.md`; model facts from `../_reference/MODEL_CATALOG.md`. Skill paths are relative to `studio/`.

**Hand-off.** To `07_background_layout/` and `08_animation/`; copy to `10_editing/` as the animatic plan.

**Quality bar.** Silent-picture test (BAYON section 55 test B): the boards alone tell the story.

**Human check.** A person reads `03_SHOTLIST.md` with the sound off in their head: can they follow the story from shots alone?
