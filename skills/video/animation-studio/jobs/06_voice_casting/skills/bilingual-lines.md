---
name: voice-bilingual-lines
description: Use when an episode ships in English and Spanish, or a character code-switches, so both versions keep the character's voice and timing.
stage: PROPOSED
checked: 2026-12-09
---

# Bilingual lines

**Use when.** The brief lists Spanish, or a character's `CANON.md` says they code-switch.

**Inputs.** Working: `episodes/<ep_id>/02_SCRIPT.md`, `05_VOICE_LINES.md`. Reference: each speaker's `CANON.md` "Voice" row.

**Outputs.** `05_VOICE_LINES.md` with two columns per line (EN, ES), the speaker's saved voice id, and target duration.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise A1 ElevenLabs (same saved voice, multilingual). Fallback A2 Qwen3-TTS. Dubbing a finished cut: Higgsfield `audio_dubbing` (ElevenLabs) or Seed Audio 1.5 `video_translation`.

**Cost and license.** As catalog rows A1, A2.

**Steps.**
1. Translate for meaning and character, not word for word; keep slang the character would use (Mexican, Cuban, Salvadoran Spanish differ; the `CANON.md` row names which).
2. Match durations within 10 percent so the cut does not change; rewrite, do not speed up.
3. Generate both languages from the same saved voice.

**Quality bar.** A native speaker of that variety signs off each line; no line is longer than its shot.

**Failure modes.** Generic textbook Spanish. Jokes that only work in one language (write a new joke in the other).

**Human check.** A native speaker (named in `DECISIONS.md`) approves the Spanish track before the mix.
