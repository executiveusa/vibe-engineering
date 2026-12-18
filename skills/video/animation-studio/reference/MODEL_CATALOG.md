# Model and tool catalog

Checked: 2026-12-09. Stage: `PROPOSED` (research, nothing generated).

**Tags.** `VERIFIED` = read in the linked source or the live Higgsfield catalog on the check date. `ASSUMED` = from memory or a secondary summary; re-check the primary source before any paid call or public release. "Hosted" means used through a paid service; "open" means weights you can run yourself.

**Higgsfield account (VERIFIED via `balance`, 2026-12-09):** free plan, **0 credits**; 3 free "cameo" generations only. Every Higgsfield model below needs credits before use. Prices in credits come from `estimate_video_cost` / `estimate_image_cost` quotes (no spend). The credit-to-dollar rate was not checked; read it from `show_plans_and_credits` before budgeting.

**Commercial use note.** "Outputs yes" is not the same as "weights yes". Several open models let you sell the pictures but not run the weights inside a paid product. The studio sells episodes, so the column that matters most is **outputs**. When a cell says "check", treat the model as test-only until the owner reads the license.

## Video (V)

| ID | Model | Where | License / commercial terms | Strengths for us | Higgsfield quote | Tag |
|---|---|---|---|---|---|---|
| V1 | Seedance 2.5 (ByteDance) | Higgsfield `seedance_2_5` | hosted, Higgsfield terms | default model; 4 to 30 s; start and end frames; up to 9 image refs plus video and audio refs; video edit and extension; draft 480p mode to preview cheap | 35 cr for 5 s, 720p, 9:16 | VERIFIED |
| V2 | Seedance 2.0 | Higgsfield `seedance_2_0` | hosted | reference-driven, "consistent identity", 4 to 15 s | not quoted | VERIFIED |
| V3 | Kling 3.0 | Higgsfield `kling3_0` | hosted | start and end frame, multi-shot, audio sync; cheapest quoted | 8.75 cr for 5 s, 9:16 | VERIFIED |
| V4 | Kling 4.0 / O3 image-reference | Higgsfield `kling4_0`, `kling_o3_image_reference` | hosted | ordered keyframes, up to 7 refs, video edit | not quoted | VERIFIED |
| V5 | MAGI-2 (Sand AI) | Higgsfield `magi_2`; open weights (MAGI-2 Preview, Apache-2.0) | hosted; open weights Apache-2.0, outputs and weights commercial OK | native audio; first/last frame; lower cost; open version needs eight data-center GPUs | 12.5 cr for 5 s, 9:16 | VERIFIED (S1, catalog) |
| V6 | Cinema Studio 4.0 (Higgsfield) | Higgsfield `cinematic_studio_video_4_0` | hosted | auto camera, lighting and pacing direction | not quoted | VERIFIED |
| V7 | Genjutsu motion transfer | Higgsfield `hf_mult_motion_control` | hosted | a reference video drives a drawn character; for acting a gesture yourself on phone and transferring it | not quoted | VERIFIED |
| V8 | Wan 2.2 (Alibaba) | open (TI2V-5B on 24 GB; A14B on 80 GB); Wan 2.6 on Higgsfield `wan2_6` is the closed API version | Apache-2.0, no caps | largest community: LoRAs, Wan-Animate, talking video add-ons; no sound | n/a | VERIFIED (S1) |
| V9 | LTX-2.5 (Lightricks) | open, 32 GB | LTX-2.x Community License: free under $10M yearly revenue | image-to-video, first/last frame, "retake" edits of one part of a clip, multi-shot, sound, up to 4K | n/a | VERIFIED (S1) |
| V10 | Kandinsky 6.0 Video | open, 16 GB | MIT | sound with lip-sync, fast Lite model, 5 s at 480x864 | n/a | VERIFIED (S1) |
| V11 | HunyuanVideo 1.5 + Hunyuan Foley | open, 14 GB | Tencent Community License: **not licensed in EU, UK, South Korea**; outputs may not train other models | efficient image-to-video; separate Foley model for sound effects | n/a | VERIFIED (S1) |
| V12 | MiniMax H3 | open weights; also Higgsfield `minimax_h3` | open-weights license: **not licensed for commercial use in the US, EU, UK, South Korea**. Use only through the hosted API | top open-weights leaderboard; refs; stereo sound | not quoted | VERIFIED (S1) |
| V13 | LongCat-Video (Meituan) | open | MIT | long clips by chaining segments; Avatar 1.6 (2026-11-15) for audio-driven talking | n/a | VERIFIED (S1) |
| V14 | SkyReels V3 | open, under 24 GB | Skywork Community License, check before commercial | reference-to-video character consistency; audio-driven avatars | n/a | VERIFIED (S1), terms ASSUMED |
| V15 | Video upscale / deflicker | Higgsfield `video_upscale`, `video_deflicker`, `topaz_video` | hosted | finishing pass only | not quoted | VERIFIED |

## Image (I)

| ID | Model | Where | License / commercial terms | Strengths for us | Higgsfield quote | Tag |
|---|---|---|---|---|---|---|
| I1 | GPT Image 2.6 (Sunburst) | Higgsfield `gpt_image_2_6` (default); ElevenLabs `gpt-image-2.6-sunburst` | hosted | the model used for the Ink Noir test frames (~$0.07 each on ElevenLabs, project memory); up to 16 refs; text rendering for HUD and signs | not quoted | VERIFIED |
| I2 | Nano Banana 2.1 (Google) | Higgsfield `nano_banana_2_1` | hosted | Higgsfield's own routing says: use for **new cartoon or illustrated characters**; 14 refs; seed control | 1.5 cr, 9:16 | VERIFIED |
| I3 | Seedream 5.5 (ByteDance) | Higgsfield `seedream_5_5` | hosted | Higgsfield routing: use for **character sheets** and edits that must keep everything else unchanged; transparent PNG | 1.5 cr, 16:9 | VERIFIED |
| I4 | FLUX 3.1 Image (BFL) | Higgsfield `flux_3_1_image` | hosted | masks and bounding boxes to place or move one object (the one pop-color object) | not quoted | VERIFIED |
| I5 | Nano Banana Pro shots | Higgsfield `nano_banana_2_shots` | hosted | expands one source image into several shots of the same scene | not quoted | VERIFIED |
| I6 | Qwen-Image / Qwen-Image-Edit-2511 | open | Apache-2.0; weights and outputs commercial OK | strong text and edits; LoRA training target for locked characters | n/a | VERIFIED (S2) |
| I7 | Z-Image (Turbo, base) | open; also Higgsfield `z_image` | Apache-2.0 | fast stylized images; cheap LoRA target | not quoted | VERIFIED (S2) |
| I8 | FLUX.2 klein-4B | open | Apache-2.0 (klein-9B and dev 32B are **non-commercial** for self-hosting; outputs allowed) | small, fast, runs on a gaming GPU | n/a | VERIFIED (S2) |
| I9 | Higgsfield Popcorn | Higgsfield web app (no MCP model id seen) | hosted | storyboard: up to 4 refs in, up to 8 frames out as one set | n/a | VERIFIED (S3) |
| I10 | Soul ID / Soul Cast | Higgsfield `soul_cast`; Soul ID training | hosted | trained identity for **photoreal** faces (20+ photos). Not built for drawn characters | not quoted | VERIFIED (S3, catalog) |

## Lip-sync and faces (L)

| ID | Model | Where | License / commercial terms | Notes | Tag |
|---|---|---|---|---|---|
| L1 | Sync (sync.so) | Higgsfield `sync_so` | hosted | lip-sync an existing shot to a voice track | VERIFIED (catalog) |
| L2 | LatentSync 1.6 (ByteDance) | open | license not stated on the README page read; repo shows Apache-2.0 (ASSUMED) | 512x512 training; not tuned for drawn faces | VERIFIED (S4), license ASSUMED |
| L3 | LivePortrait (Kuaishou) | open | code MIT; bundles InsightFace `buffalo_l` face models, which InsightFace licenses for non-commercial research (ASSUMED) | good on illustrated and animal faces | VERIFIED (S5), InsightFace terms ASSUMED |
| L4 | MuseTalk, Wav2Lip, Hallo3, DreamTalk | open | not stated in the survey read; check each repo | DreamTalk reported good on stylized inputs | ASSUMED (S6) |

Ink Noir faces are minimal (dot or almond eyes, few lines, STYLE_BIBLE rule 5). Most lines in our shows are narrator or off-screen. Lip-sync is the exception, not the default.

## Voice (A)

| ID | Model | Where | License / commercial terms | Notes | Tag |
|---|---|---|---|---|---|
| A1 | ElevenLabs (v3/v4, Voice Design) | ElevenLabs connector; Higgsfield `elevenlabs_v4` (up to 10 voices per dialogue) | hosted, paid plan needed for commercial | the narrator voice is set to ElevenLabs by locked canon (NARRATOR-CANON "Voice") | VERIFIED |
| A2 | Qwen3-TTS (0.6B, 1.7B) | open | Apache-2.0 | 3-second clone; 10 languages incl. Spanish; best open pick for bilingual lines | VERIFIED (S7) |
| A3 | MOSS-TTS | open | Apache-2.0 | 31 languages, cloning | VERIFIED (S7) |
| A4 | Kokoro-82M | open | Apache-2.0 | tiny, fast, no cloning; scratch reads for animatics | VERIFIED (S7) |
| A5 | Chatterbox | open | MIT, **retired, no updates** | avoid for new voices | VERIFIED (S7) |
| A6 | F5-TTS, XTTS-v2 | open | weights **non-commercial** | test only | VERIFIED (S7) |
| A7 | Higgs Audio v3 TTS 4B (Boson AI) | open (Hugging Face) | license not read | candidate; read the model card | ASSUMED (S8) |

## Music and sound (M)

| ID | Model | Where | License / commercial terms | Notes | Tag |
|---|---|---|---|---|---|
| M1 | ACE-Step 1.5 | open, under 4 GB VRAM | MIT (commercial use not spelled out in the article read) | 10 s to 10 min songs; repaint bars; vocal-to-backing; LoRA from a few songs (theme training) | VERIFIED (S9) |
| M2 | ElevenLabs Music v2.5 | Higgsfield `elevenlabs_music_v2_5`; ElevenLabs connector | hosted | prompt or lyrics, 3 to 600 s | VERIFIED (catalog) |
| M3 | Higgsfield sound effects library | Higgsfield `search_sound_effects`, `download_sound_effect` | hosted | library effects, not generated | VERIFIED (catalog) |
| M4 | Stem separation | Higgsfield `separate_stems`; Seed Audio 1.5 `stem_separation` | hosted | split dialog, music, effects for the mix | VERIFIED (catalog) |
| M5 | YuE 2 | open | license not read | reported Suno-v5 level with editable score | ASSUMED (S10) |

## Higgsfield workflows worth knowing (not models)

Read-only notes from the tool catalog, 2026-12-09. Opening a preset gallery is free; running one spends credits.

| Workflow | How it is reached | Use for us |
|---|---|---|
| Faceless Video styles | `get_presets source=faceless_channel` | compare against Ink Noir; do not adopt a preset look as ours |
| Short Drama | `get_preset_instructions /short-drama` | multi-episode vertical drama planner; borrow structure only |
| Shorts Studio | `get_presets source=shorts_studio` | topic-to-Short; test only, risks the "templated" policy line (Q1 below) |
| Character sheet | `get_preset_instructions /character-sheet` | turnarounds for a locked design |
| 3D Jutsu / Scene Builder 3D | `get_preset_instructions /3d-jutsu` | new camera angles of the same location (Foxies, Pauly's Place) |
| Elements | `elements_create`, `elements_search` | saved reference elements; voice elements for cloned voices |
| Video analysis | `video_analysis_create` | jobs stay queued at 0 credits (project memory) |

## Platform rule (Q)

| ID | Fact | Source | Tag |
|---|---|---|---|
| Q1 | YouTube does not monetize content that "looks like it's made with a template", repeats the same situation and outcome across videos, or is "designed to shock". AI is allowed; mass-produced AI without the creator's own perspective is not. AI personas posing as experts on health, legal, money or politics are not monetized | S11 (2026-07-13) | VERIFIED |

## Sources

- S1 https://videodubber.ai/blogs/best-opensource-ai-video-generator-2026/ (updated 2026-12-02)
- S2 https://invideo.io/blog/open-source-image-models-licenses/ (August 2026)
- S3 https://higgsfield.ai/blog/consistent-characters-locations
- S4 https://github.com/bytedance/LatentSync
- S5 https://huggingface.co/KwaiVGI/LivePortrait
- S6 https://www.pixazo.ai/blog/best-open-source-lip-sync-models
- S7 https://www.assemblyai.com/blog/free-open-source-text-to-speech (checked 2026-11-12 by the author)
- S8 https://huggingface.co/bosonai/higgs-audio-v3-tts-4b
- S9 https://rits.shanghai.nyu.edu/ai/ace-step-1-5-open-source-music-generation-that-rivals-commercial-ai/
- S10 https://rits.shanghai.nyu.edu/ai/yue2-matches-suno-v5-editable-score/
- S11 https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/
- Higgsfield catalog: `models_explore action=list` for video, image, audio, and `balance`, run 2026-12-09.
