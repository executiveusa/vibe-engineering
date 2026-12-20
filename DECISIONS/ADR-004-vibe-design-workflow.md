# ADR-004 — One vibe design workflow, upgraded in place in W5

**Status:** PROPOSED
**Date:** 2026-12-08
**Consequence level:** MEDIUM
**Human approval required:** Yes (owner review of the draft pull request)

## Context

The owner asked for one process that takes every website, app or brand through the same steps, instead of a pile of one-off skills: grill the brief, validate new concepts (Proven-Better-New, then MVP), choose real references and type with the owner (godly.design first, Awwwards, Refero), wireframe before styling, ship every product with a vector brand kit and launch pack, build with the cook loop against the chosen references, and pass an independent gauntlet before launch. His anti-slop sources (his design gauntlet, Digital Principles, BAYON, the Taste Gauntlet, refero, Uncodixfy, the Extractor, PARÉ, Leonxlnx's taste skill) disagreed on corners, cards, the calm editorial look, fonts, motion, layout tension, dark mode, scores and sample data.

## Decision

1. W5 (`skills/workflows/w5-web-design/`) becomes the Vibe design workflow. Its id stays `w5-web-design` so the router, API and tests keep working. It is an ICM pipeline: a routing `WORKFLOW.md`, seven stage contracts with Inputs, Process, Outputs and one Check, and a `_shared/` shelf.
2. A run lives in the target project at `design/runs/<date>-<slug>/`; status is read from each stage's `check.md`.
3. `_shared/quality-bar.md` is the one home for design authority, bans, the rulings between sources, and the ship checklist. Rulings the owner has not made are marked proposed.
4. Leonxlnx's taste skill is adapted for generating options only, never for judging (owner ruling, 2026-12-08).
5. The brand kit and launch pack are generated and checked by `kits/launch-kit/` in executiveusa/brand-kit-builder-; a raster master logo fails that check.
6. Digital Principles v1.1.0 is kept as the canonical copy at `docs/governance/DIGITAL-PRINCIPLES.md`. The owner's Landing Page Director, `proven-better-new` and `mvp` files are summarized with credit, not vendored, until he confirms they may be published here.

## Consequences

- Design work enters through `skills/workflows/INDEX.md` and `CONTEXT.md` to one workflow.
- The router returns seven W5 steps; the bound in `tests/skill-workflow-router.test.mjs` moves from six to seven.
- godly.design and the Awwwards fonts page were not reachable from the agent sandbox on 2026-12-08; stage 03 says how to work around that.

## Rollback

Revert the merge commit. W5's previous `WORKFLOW.md`, `design-references.md` and registry entry return; no other workflow depends on the new files.
