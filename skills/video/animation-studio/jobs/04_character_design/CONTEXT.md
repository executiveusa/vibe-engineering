# 04 Character Design

**Role.** Builds and maintains each character's look: silhouette, proportions, face rules, props, signature pop color. Locks a design only with owner approval.

**Inputs.** `docs/drive-import/characters/<id>/` (transcripts, image manifest, Drive links in `docs/drive-import/INDEX.md`), `assets/<id>/CHARACTER_CONFIG.json`, `05_art_direction/STYLE_BIBLE.md`.

**Outputs.** Per character, the "Look", "Prompt block" and "Reference pack" sections of `characters/<id>/CANON.md` (template `_templates/character/CANON.md`); per episode, a pointer list in `04_ART_NOTES.md`. Silhouette sentence, 64 px read test, face rule, props, pop color, source lines, open items.

**Rules.**
1. Look comes from the archive images and Bambu's words. Do not describe an image you could not open.
2. When sources disagree on a look, list both with sources and raise a decision. Pauli's shapeshifter rule (NARRATOR-CANON) may let both stand; the owner decides.
3. Archive governance: a character stays unlocked until approved; after approval its look is locked (e.g. `docs/drive-import/characters/capitan_cubano/context/transcripts.md:22`).
4. Never copy another studio's character. Never design anything that reads as "the rain gentleman but" (Ink Noir doc, secondary).
5. Culturally rooted characters (the Raven) follow their own review gate: `docs/drive-import/characters/raven_narrator/context/transcripts.md:197`.

**Skills.** `skills/character-lock.md`, following `CONSISTENCY_METHOD.md` in this folder. Prompt-writing skill: `skills/castkit-v1/SKILL.md`, used only as `_reference/VIDEO_SKILLS_WORKFLOW.md` says (it overrides the skill's photoreal defaults). Model choices come from `../_reference/ROUTING.md`; model facts from `../_reference/MODEL_CATALOG.md`. Skill paths are relative to `studio/`.

**Hand-off.** To `05_art_direction/` for a style check, then to `08_animation/`.

**Quality bar.** The silhouette reads at 64 px; one owned pop color; every trait has a source or a `GUESS:` tag.

**Human check.** Owner compares each design against the cited archive file and the 64 px silhouette before 05 sees it.
