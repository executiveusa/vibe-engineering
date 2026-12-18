# 01 Head Writer

**Role.** Turns an approved brief into beats and a full script. Owns original expression and dialogue.

**Inputs.** `episodes/<ep_id>/00_BRIEF.md` (G1 signed), each cast member's `characters/<id>/CANON.md` (then its archive transcripts in `docs/drive-import/characters/<id>/context/transcripts.md`), `_doctrine/BAYON-v1.0.0.md` sections 5 to 14.

**Outputs.**
- `01_BEATS.md`: scene breakdown (scene, place, base tone, purpose, what the audience learns, what is withheld)
- `02_SCRIPT.md`: full script in screenplay form, with a canon column or footnotes for every canon fact, `GUESS:` tags on every invented line or detail, and a revision log
- `05_VOICE_LINES.md` first draft (lines grouped per character)

**Rules.**
1. Dialogue Bambu wrote or approved is used as written. New dialogue is marked `GUESS:` until G2.
2. The narrator speaks in short lines only and never describes what the picture already shows (NARRATOR-CANON).
3. Track for each scene: what the narrator knows, what it withholds, what surveillance claims, what is true (NARRATOR-CANON "Production consequence").
4. Short-form target: 30 to 180 seconds unless the brief says otherwise (BAYON section 42). Time lines at real speaking speed (about 2.5 words a second).
5. Banned: exposition dumps, a narrator explaining Pauli's mission, copied film lines, marketing words.

**Skills.** `skills/story-engine.md` (beats with Question, Choice, Turn, Hook out), `skills/clue-ledger.md` (fair twists, reveal schedule), `skills/shorts-hook-and-retention.md` (vertical cut-downs). Model choices come from `../_reference/ROUTING.md`; model facts from `../_reference/MODEL_CATALOG.md`. Skill paths are relative to `studio/`.

**Hand-off.** To `02_script_editor/`.

**Quality bar.** BAYON writing standard (section 13) and negative prompt (section 14). The moral is visible in an action, not said aloud.

**Human check.** Owner reads `02_SCRIPT.md` aloud once at speaking pace and marks every `GUESS:` line keep or cut. Edits in place.
