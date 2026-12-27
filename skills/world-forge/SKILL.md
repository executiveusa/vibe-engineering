---
name: world-forge
description: 'One model-independent ICM workflow for creating interactive 3D worlds, playable browser scenes, immersive galleries, simulations and cinematic experiences; use World Forge or vibe-world. Reuse existing project engines, Blender/Bob, Scroll World and media workflows. No automatic dependency installation, remote execution, spending or publishing.'
license: MIT
metadata:
  version: '0.1.0'
---

# World Forge

One visible Vibe skill. Twelve upstream references remain behind the workflow, not twelve skills or an additional runtime. Any agent starts at the project's AGENTS.md → ICMR.yaml → CONTEXT.md, verifies the House pin, real Bead and authority, then reads [CONTEXT.md](CONTEXT.md). Open only the stage currently needed; continue from its last verified receipt.

Use `node scripts/vibe.mjs skill-source world-forge` (alias `vibe-world`). No new classifier, global command, agent, runtime, scheduler or provider credential is installed. The skill is reference-only; execute within a separately authorized target workspace, not Vibe itself.

For scroll-driven websites use the existing Scroll World skill instead of replacing it; for an offline local asset use Bob or an existing Blender pipeline; for an animatic use gray-box animatic. Use the target game's Director and canon if it already has one. Expose one World Forge entry and select actual dependencies only if the scene needs them.

## Stages

1. [Brief and scene contract](stages/01-brief/CONTEXT.md)
2. [World and assets](stages/02-assets/CONTEXT.md)
3. [Camera and motion](stages/03-camera/CONTEXT.md)
4. [Interaction, physics and effects](stages/04-experience/CONTEXT.md)
5. [Immersive audio](stages/05-audio/CONTEXT.md)
6. [Proof and delivery](stages/06-proof/CONTEXT.md)

The original upstreams and observed source revisions are recorded in [sources.json](sources.json). [PROVENANCE.md](PROVENANCE.md) explains review and update rules. Respect the existing engine instead of forcing Three.js onto a project that already works. Do not silently swap engines, add a library, or adopt an upstream head. Finish with the House independent review, Judge and rollback; a demo screenshot or test fixture alone is not production proof.
