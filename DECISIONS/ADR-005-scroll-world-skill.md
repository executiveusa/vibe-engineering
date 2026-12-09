# ADR-005 — One scroll skill for layered and 3D scroll sites

**Status:** PROPOSED
**Date:** 2026-12-09
**Consequence level:** MEDIUM
**Human approval required:** Yes (owner review of the draft pull request)

## Context

The owner asked for vibe-engineering to be the home of his skills, starting with a scroll skill for 3D scroll sites. His scroll work lived in executiveusa/pauli-scroll-world (a fork of oso95/scroll-world with Nate Herk's ScrollCraft pinned as a submodule) and in an account skill that is a copy of its `scroll-world`. He then shared Nate Herk's video of 2026-12-08 showing Google's Nano Banana 3 splitting images into registered layers for layered scroll heroes, and asked for that workflow to be added, in ICM form, usable by any of his agents including Gemini CLI and Google Antigravity.

The two upstreams disagree: Scroll World defaults to a clay diorama and one continuous camera chain; ScrollCraft bans both as defaults. Neither generates layers with Nano Banana 3.

## Decision

1. Add `skills/scroll-world/` as one skill: a routing `SKILL.md` in the open Agent Skills format, seven stage contracts (brief, score, plates, layers, motion, build, verify) with Inputs, Process, Outputs and one Check, and a `_shared/` shelf.
2. Vendor ScrollCraft 0.3.1 and Scroll World unchanged under `vendor/` with their MIT licences; rename only their `SKILL.md` files so agents load one router.
3. Nano Banana 3 through `scripts/nano-banana.mjs` (no dependencies, key from `$GEMINI_API_KEY`, `store: false` by default) is the default for stills and layers; `_shared/gemini.md` is the one home for model ids and limits.
4. Layers is the default route; World only on the owner's words; photographic art direction by default. These rulings are proposed in `_shared/routes.md` until the owner confirms them.
5. W5 stage 06 builds scroll-led pages through this skill; W5 stage 07 still reviews them.

## Consequences

- The router counts 34 local skills and 31 external references; W5 gains the terms "scroll site", "parallax", "scrollytelling" and "layered hero".
- About 7,000 lines of MIT upstream code and docs live under `skills/scroll-world/vendor/`. Updating them is a re-copy at a new pin, recorded in `PROVENANCE.md`.
- Paid image calls happen only after stage 02's asset plan is approved by the owner.

## Rollback

Revert the merge commit. W5 stage 06 returns to building every page directly; nothing else depends on `skills/scroll-world/`.
