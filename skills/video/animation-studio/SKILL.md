---
name: animation-studio
description: Use to make an animated episode or short end to end (idea, script, boards, character and voice design, layout, animation, sound, edit, QA, publish) with owner gates G1-G4, model routing per shot, and hook guardrails that block paid renders until cost and G3 are approved. Yappyverse defaults - Ink Noir look, Pauli never shown.
---

# Animation studio

A cartoon production studio as ICM: one folder per job, files carry state, the owner signs four gates. Folded in from `YAPPYVERSE-FACTORY/studio` on 2026-12-18 (see `PROVENANCE.md`).

## Read in this order

1. `WORKSPACE-CONTRACT.md` (source authority, what to load and not load)
2. `PIPELINE.md` (idea to final cut, gates G1-G4)
3. The `jobs/<NN_job>/CONTEXT.md` you were routed to, then that job's `skills/`

## Route by task

| Task                                                     | Job                                                                                                               |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| new episode idea, season plan                            | `jobs/00_showrunner/`                                                                                             |
| beats, outline, script, dialogue, clue schedule          | `jobs/01_head_writer/`                                                                                            |
| clarity, pacing, length, moral                           | `jobs/02_script_editor/`                                                                                          |
| shot list, storyboard, animatic notes                    | `jobs/03_storyboard/`                                                                                             |
| a character's look, turnaround, lock                     | `jobs/04_character_design/` (`CONSISTENCY_METHOD.md`)                                                             |
| "does this look right"                                   | `jobs/05_art_direction/` and `INK-NOIR.md`                                                                        |
| voices, bilingual lines, narrator                        | `jobs/06_voice_casting/`                                                                                          |
| locations, plates, layout                                | `jobs/07_background_layout/`                                                                                      |
| key frames, image-to-video, lip sync, gesture transfer   | `jobs/08_animation/`                                                                                              |
| sound bed, theme, score                                  | `jobs/09_sound_music/`                                                                                            |
| cut, captions, export                                    | `jobs/10_editing/` (finishing tools: `../cinematic-video-studio/`)                                                |
| canon check, anti-slop, Pauli visibility                 | `jobs/11_qa_canon/`                                                                                               |
| status, blockers, costs                                  | `jobs/12_production_tracker/`                                                                                     |
| which model for a shot, voice or score; prices; licenses | `reference/ROUTING.md`, then `reference/MODEL_CATALOG.md`; owner's own models first (`reference/OWNER_MODELS.md`) |
| new episode, canon sheet or skill                        | `templates/`                                                                                                      |

## Gates and guardrails

The owner signs G1 premise, G2 script lock, G3 look + animatic + cost, G4 final cut + publish (`GATES.md`). Agents stop at drafts.

The plugin's PreToolUse hook (`hooks/studio-guard.mjs` at the plugin root) enforces the parts a prompt cannot forget:

- **Paid renders wait for G3.** Any paid generation (Higgsfield, ElevenLabs, HyperFrames render, Montage cloud lane, paid APIs from Bash) is denied until `.vibe/studio-approvals.json` holds an unexpired G3 with an approver and a budget. Estimates always pass. Every approved call is logged to `.vibe/studio-spend.jsonl`.
- **Only the owner writes approvals.** Any write to the approvals file asks the human.
- **Pauli is never shown.** A visual prompt that names him is denied. "Pauly's Place" and the drone HUD "SEARCH: PAULI" are allowed.
- **Ink Noir stays the look** in a studio project (one with `studio/PIPELINE.md` or `.vibe/studio-rules.json`): a visual prompt needs the "ink noir" anchor and no photoreal terms.

Rules live in `hooks/studio-rules.default.json`; a project overrides keys in `.vibe/studio-rules.json`. `VIBE_STUDIO_GUARD=off` in the shell turns the hook off.

## What is not in this public repo

Yappyverse story content and unlicensed third-party prompt skills stay private (House law: possessing a file is not permission to distribute it):

| Private piece                                                                                                                                                           | Where                                                           | How to get it in Claude Code                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------- |
| 8 video prompt skills by Joey (story-bible-builder, castkit, voicesheet, scenecraft, shotcaller, magicut, happydirector, motiondojo), used for direction and story only | `YAPPYVERSE-FACTORY/studio/<job>/skills/`                       | `yappy-studio-private` plugin in this marketplace |
| Their Yappyverse overrides (H1-H10, Ink Noir override packet)                                                                                                           | `YAPPYVERSE-FACTORY/studio/_reference/VIDEO_SKILLS_WORKFLOW.md` | read it before any prompt skill                   |
| Full Ink Noir style bible with motifs and pop owners                                                                                                                    | `YAPPYVERSE-FACTORY/studio/05_art_direction/STYLE_BIBLE.md`     |                                                   |
| Character canon sheets, episodes, tracker, lessons, doctrine                                                                                                            | `YAPPYVERSE-FACTORY/studio/`                                    | work in that repo                                 |

Job contracts in `jobs/` cite paths relative to a studio workspace (`characters/`, `episodes/`, `_reference/`). In the factory repo those resolve; here, `_reference/` is `reference/`.

## Related

- Video tooling: `../cinematic-video-studio/` (open-source finishing), Montage plugin (local $0 lane, cloud lane, Motion Master explainers), `../peakcut/`.
- Media intake router: `../../workflows/w8-media-gen/`.
