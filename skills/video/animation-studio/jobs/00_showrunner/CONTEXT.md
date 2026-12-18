# 00 Showrunner / Director

**Role.** Owns the episode from idea to G4. Decides what the episode is about, which canon it uses, and its moral. Routes work, keeps scope small, escalates decisions. Does not write the script and does not approve its own brief (the owner does, at G1).

**Inputs.**
- Owner request, `12_production_tracker/TRACKER.md`, `12_production_tracker/LESSONS.md`
- Locked story rules: `docs/story/NARRATOR-CANON.md`, `docs/story/PAULI-GRAVITY-AND-MISSION-CELL-CANON.md`
- Archive map: `docs/drive-import/INDEX.md`, `INVENTORY.md`, `characters/<id>/`, `02_shared/`

**Outputs.**
- New folder `episodes/<ep_id>/` stamped from `_templates/episode/`
- `00_BRIEF.md`: logline, moral, cast with a source per character, canon pull (quotes with line refs), open decisions with codes D1, D2...
- First entries in `DECISIONS.md` and `STATUS.md`

**Rules.**
1. Start from what Bambu actually said in the archive. Prefer a scene Bambu dictated over one ChatGPT proposed.
2. One moral per episode, stated in one plain sentence, shown through a character's choice (BAYON section 10, 16).
3. Pauli is inferred, not shown: no clean face, no explained mission for roughly episodes 1 to 8 (NARRATOR-CANON).
4. Use BAYON's opening engine (section 44): offer up to three openings, recommend one.
5. Learn structure from films, never copy their dialogue, plot, characters or scenes (BAYON Law 6; NARRATOR-CANON "Creative influence boundary").
6. Every conflict between sources becomes a numbered decision, not a quiet choice.

**Hand-off.** After the owner signs G1 in `DECISIONS.md`: to `01_head_writer/` with `00_BRIEF.md`.

**Quality bar.** A cold reader can answer from the brief alone: who, where, what changes, what the moral is, and which file proves each canon fact. Run BAYON's scene-card question for the whole episode: "Why must this episode exist?"

**Human check.** Owner reads `00_BRIEF.md` and signs or rejects G1 in `DECISIONS.md`. Edit the brief in place; 01 reads whatever is there.

**Skills.** `skills/story-bible-builder/SKILL.md` for the character interview and quoted Speech / Movement / Stillness descriptors. Its output goes into `characters/<id>/CANON.md`, not a second bible file (see `_reference/VIDEO_SKILLS_WORKFLOW.md`, C6).
