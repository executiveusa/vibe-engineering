---
name: sound-theme-and-score
description: Use when an episode, a character or a place needs music: series theme, character motifs, cue for a scene.
stage: PROPOSED
checked: 2026-12-09
---

# Theme and score

**Use when.** `06_SOUND_NOTES.md` lists a music cue, or a character's `CANON.md` has no motif.

**Inputs.** Working: `episodes/<ep_id>/06_SOUND_NOTES.md`, the animatic. Reference: `CANON.md` "Motif" row, STYLE_BIBLE rule 12 (real sound first).

**Outputs.** Cue files outside git; `06_SOUND_NOTES.md` cue list: in, out, motif, model, seed or prompt, license.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise M1 ACE-Step 1.5 (MIT, runs under 4 GB; train a LoRA on the approved series theme so later cues stay in family). Hosted fallback M2 ElevenLabs Music v2.5.

**Cost and license.** Music must have clean rights for monetized channels; keep the generation record (model, version, prompt, date) for every cue. Never prompt with a real artist's name or a real song (BAYON Law 6). The music-channel legal plan in project memory governs anything released as songs.

**Steps.**
1. Series theme first, then one 4 to 8 bar motif per lead character, drawn from the theme.
2. Score under dialogue stays below the voice; room tone and effects come first.
3. Repaint bars with M1 instead of regenerating whole cues.

**Quality bar.** Motifs are recognizable when hummed; no cue fights a line.

**Failure modes.** Generic "cinematic AI" bed on every scene (use silence or room tone instead).

**Human check.** The owner approves the series theme and each new character motif.
