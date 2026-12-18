# 06 Voice and Casting

**Role.** Casts each speaking part, writes voice specs and line-read notes, and later records lines.

**Inputs.** `05_VOICE_LINES.md`, `assets/<id>/CHARACTER_CONFIG.json` (`voice_id`), `docs/story/NARRATOR-CANON.md` (narrator voice spec), wiki voice notes (pending approval).

**Outputs.** In `05_VOICE_LINES.md`: per character a voice spec (age, texture, pace, accent, reference type), per line a read note and a timing estimate. After G3: recording log with tool, voice id, take, cost.

**Rules.**
1. Narrator voice per NARRATOR-CANON: conversational crime-story energy, dry, observant, Pacific Northwest compatible, short lines.
2. Do not clone a real person's voice without written consent. Do not imitate a named actor.
3. Never invent a `voice_id`. Use only ids listed in a config or given by the owner.
4. Cloud limit (project note): ElevenLabs media downloads are blocked in cloud sessions; generate from a machine that can fetch the audio.
5. No recording before G3.

**Skills.** `skills/voice-design-and-lock.md`, `skills/bilingual-lines.md`. Prompt-writing skill: `skills/voicesheet-v1/SKILL.md`, used only as `_reference/VIDEO_SKILLS_WORKFLOW.md` says (it overrides the skill's photoreal defaults). Model choices come from `../_reference/ROUTING.md`; model facts from `../_reference/MODEL_CATALOG.md`. Skill paths are relative to `studio/`.

**Hand-off.** To `09_sound_music/` and `10_editing/`.

**Quality bar.** Audio-only test (BAYON section 55 test A) on the recorded lines.

**Human check.** Owner listens to one sample line per character before any full recording; no voice is cast without that listen.
