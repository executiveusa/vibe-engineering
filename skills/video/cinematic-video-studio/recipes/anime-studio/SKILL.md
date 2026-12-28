---
name: anime-studio
description: Produce an original anime short through a single W8 cinematic studio recipe, with pinned upstream tool references, shot continuity, private rehearsal and independent quality proof. Never auto-install, spend, generate or publish.
---

# Anime Studio

One portable recipe inside W8 Media Generation and Cinematic Video Studio. It is not an app, new orchestrator, or a second House lifecycle. Hermes, Claude, Codex or another worker can walk the same project files. Follow the project's House pin, ICMR and actual Bead first.

## One workflow

```text
Brief → Board → Character / look → Motion → Ink / composite → Proof
          timing      reference lock       shot-by-shot         30s master
                      ↓                     ↓
                    repair only the failed shot; never rerender everything
```

Outer ICM stages remain authoritative. Use [CONTEXT.md](CONTEXT.md) to load only the next production step. Read [PROVENANCE.md](PROVENANCE.md) once. The twelve tools live in [sources.json](sources.json), not twelve separate agent skills. A pin is a source reference, not an install or a verified runtime.

Keep project-specific story, prompts, model/workflow versions, stills, local renders, costs and receipts in the **project's existing** ICM stage outputs; never write private assets or credentials into this skill. Use existing Montage, local NLE or FFmpeg finishing for handoff, not a duplicate editor.

## Start without compute spend

Copy [examples/short-plan.json](examples/short-plan.json) to the project's own intake output and fill in original shot details. Run the read-only plan validator using the studio recipe path:

```sh
node skills/video/cinematic-video-studio/recipes/anime-studio/scripts/check-plan.mjs path/to/short-plan.json
```

This validates planning structure only. A valid plan is not a render, not clearance, and not proof that any engine is installed. Missing permissions, cost, reference playback or environment evidence must stop the relevant gate.

The owner chose [Alex's anime post](https://x.com/de1lymoon/status/2137302400721379668) as the comparative quality bar. Preserve that exact link. Analyze the actual moving image; do not infer its pipeline, use its art/music, or assert that this stack made it. Direct playback was unavailable at adoption. If the reference cannot be played, ask for an authorized silent upload or screen-share and keep comparative quality HOLD.

Default to local/code-first, no added provider spend, no external uploads and no auto-install. Use current upstream documentation at pins and exact local capabilities. Hosted providers and new weights require separate authority/rights checks. No commercial release until the existing independent Cook/Council/Judge and human release gates pass.
