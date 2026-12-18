# Routing: which model for which job

Stage: `PROPOSED`. Checked 2026-12-09. IDs point to `MODEL_CATALOG.md`; read the row before you call. Every paid call still needs a cost line on `12_production_tracker/TRACKER.md` and a passed G3 (studio rule 5).

**Owner models first (OWNER, 2026-12-10).** Bambu runs his own image and video models. Check `OWNER_MODELS.md` before every still or moving shot; use an active owner model when one covers the task. The tables below are the fallback.

**Default stance (fallback).** Hosted models (Higgsfield, ElevenLabs) for anything that ships, because their output terms are simple. Open-weights models for tests, animatics, LoRA training and bulk drafts, and only from the Apache-2.0 / MIT rows unless the owner reads the license.

## Stills (frames, plates, sheets)

| Task | Primary | Fallback | Open-weights option | Why |
|---|---|---|---|---|
| New character concept (drawn) | I2 Nano Banana 2.1 | I1 GPT Image 2.6 | I7 Z-Image, I6 Qwen-Image | Higgsfield routes new cartoon characters to I2; I1 made the first Ink Noir tests |
| Character sheet / turnaround of a locked design | I3 Seedream 5.5 (`/character-sheet` workflow) | I1 with the sheet as reference | I6 Qwen-Image-Edit + character LoRA | I3 keeps untargeted parts unchanged |
| Location plate (Vegas 2056, Seattle 2056, Foxies, Pauly's Place) | I1 GPT Image 2.6 with the location anchor | `/3d-jutsu` for new angles of an approved plate | I6, I7 | I1 renders signs and HUD text |
| Key frame of a shot (character in place) | I1 with character refs + location anchor | I4 FLUX 3.1 (box placement) | I6 + LoRA | up to 16 refs keeps cast and place together |
| Fix the one pop-color object, or remove a second color | I4 FLUX 3.1 with mask | I3 Seedream 5.5 edit | I6 Edit | masked edits leave the rest of the frame alone |
| Storyboard set (8 frames of one scene) | I9 Popcorn | I5 Nano Banana Pro shots | I7 Z-Image (fast, cheap) | one coherent set from shared refs |
| Drone HUD and screen graphics | I1 | hand-made in the editor | none | exact text |

## Moving shots

| Shot type (STYLE_BIBLE terms) | Primary | Fallback | Open-weights option | Notes |
|---|---|---|---|---|
| Locked shot, small motion (rain, coat sway, steam) | V3 Kling 3.0 from the approved key frame | V5 MAGI-2 | V8 Wan 2.2 TI2V-5B | cheapest quote (8.75 cr / 5 s); few moving parts is the house rule |
| Slow push-in | V3 with start and end frame | V1 Seedance 2.5 start/end frame | V9 LTX-2.5 first/last frame | give both frames so the move cannot drift |
| One gesture that must land on a cut (hand on flipper, head tilt) | V7 Genjutsu motion transfer from a phone video of a person doing the gesture | V1 with a video reference | V8 + Wan-Animate | acting beats come from a human performance, not a prompt |
| Two characters in one shot, both must stay on model | V1 Seedance 2.5 omni-reference (both character sheets + plate) | V4 Kling O3 image-reference | V14 SkyReels V3 (license check) | most refs per call |
| Drone POV, surveillance wide | V3 | V1 | V8 | gray base; HUD added in the edit, not generated |
| Shot needing native sound (diegetic) | V1 with `generate_audio` | V5 MAGI-2 | V10 Kandinsky 6 | still replace with the 09 mix if it fights the score |
| Extend a good shot by a few seconds | V1 `video_extension` | V9 LTX "retake" | V9 | cheaper than a new generation |
| Retime or fix part of a clip | V1 `video_edit` | V9 retake | V9 | |
| Finishing | V15 upscale, then deflicker | | | once per locked cut, not per take |

## Voice, lips, music, sound

| Task | Primary | Fallback | Open-weights option |
|---|---|---|---|
| Narrator lines (locked canon: ElevenLabs) | A1 ElevenLabs designed voice, saved | none; canon names ElevenLabs | none |
| Character dialogue, English | A1 (one saved voice per character) | Higgsfield `elevenlabs_v4` dialogue mode (up to 10 voices) | A2 Qwen3-TTS |
| Character dialogue, Spanish / bilingual | A1 multilingual | A2 Qwen3-TTS | A3 MOSS-TTS |
| Scratch reads for the animatic | A4 Kokoro | A2 | A4 |
| Lip-sync on a face that talks on screen | L1 Sync on Higgsfield | V1 with the audio as reference | L2 LatentSync (test only until license read) |
| Theme and score | M1 ACE-Step 1.5 with a theme LoRA | M2 ElevenLabs Music | M1 |
| Sound effects, room tone | M3 library | V11 Hunyuan Foley (not for EU/UK/KR release) | V11 |
| Clean a mixed track | M4 stem separation | | |

## Prompt grammar per model (video skills)

Routing picks the model; the skill writes the prompt. Full order and Ink Noir overrides: `VIDEO_SKILLS_WORKFLOW.md`. The skill names below are the grammar each skill was tuned for; when an owner model (O1, O2) runs the shot, keep the skill's structure.

| Catalog IDs | Prompt skill |
|---|---|
| V1, V2 (Seedance), and the default for owner video models | `08_animation/skills/shotcaller-v2/` |
| V5 MAGI-2 | `08_animation/skills/magicut-v1/` |
| V7 Genjutsu motion transfer | `08_animation/skills/motiondojo-v1/` |
| Happy Wan (no catalog row yet, D-VS-4) | `08_animation/skills/happydirector-v1/` |
| I2, I3, I5 character sheets and locks | `04_character_design/skills/castkit-v1/` (Animated fork only) |
| I3, I5 location plates and plate edits | `07_background_layout/skills/scenecraft-v1/` |
| A1 voice + V1 speaking reference clip | `06_voice_casting/skills/voicesheet-v1/` |

## Never route to

- Any model whose row says "non-commercial" for output that ships (A6, self-hosted FLUX.2 klein-9B/dev, InsightFace parts of L3).
- V12 MiniMax H3 open weights in the US, EU, UK or South Korea; use the hosted API only.
- V11 Hunyuan for anything released in the EU, UK or South Korea.
- I10 Soul ID for drawn characters. It is trained on photos of real faces; using it would push our cartoons toward photoreal people.
- Higgsfield "Shorts Studio" or "Faceless Video" presets for finished episodes: their looks are shared by thousands of channels and sit on the "templated" line in Q1.
