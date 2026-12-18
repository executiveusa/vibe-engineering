---
name: voice-design-and-lock
description: Use when a character or the narrator needs a voice that stays the same in every episode, in English and Spanish.
stage: PROPOSED
checked: 2026-12-09
---

# Voice design and lock

**Use when.** A speaking character has no locked voice, or a new language is added.

**Inputs.** Reference: `characters/<id>/CANON.md` "Voice" row (age, pace, accent, words they use, words they never use, sample line), `../docs/story/NARRATOR-CANON.md` "Voice" for the narrator.

**Outputs.** `CANON.md` "Voice" row filled with: provider, voice name, voice id (an id, never an API key), settings, 3 approved sample lines with file paths outside git, language list.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise A1 ElevenLabs Voice Design (`creative_design_voice`, then `creative_save_designed_voice`). Narrator is ElevenLabs by locked canon. Open option for tests and bilingual drafts: A2 Qwen3-TTS (Apache-2.0, Spanish included).

**Cost and license.** ElevenLabs commercial use needs a paid plan; check `account_get_usage` (needs a connector reconnect, project memory). Never clone a real person's voice without their written consent on file; Bambu's own voice needs Bambu's written OK in `CANON.md`. Avoid A6 models (non-commercial weights).

**Steps.**
1. Write a one-paragraph voice brief from `CANON.md`: who they sound like in life (a type, never a named actor), pace, texture, what they hide.
2. Design 3 candidates with the same sample line.
3. Owner picks; save the voice; record the id.
4. Record the 3 sample lines (one calm, one under pressure, one in Spanish if bilingual). These become the reference for every later read.
5. Lock: from here, line reads use the saved voice only.

**Quality bar.** A listener can tell the character apart from every other locked voice with eyes closed; the narrator never sounds like a documentary voice (NARRATOR-CANON).

**Failure modes.** Voice drifts across long scripts (generate per line, not per page). Accent becomes a caricature (owner and, for culturally rooted characters, the character's review gate decide; 04 rule 5).

**Human check.** The owner listens to the 3 samples and writes the lock line.
