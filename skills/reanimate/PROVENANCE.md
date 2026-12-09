# Provenance and local guardrails

Vendored from https://github.com/NiazMorshed2007/reanimate (path `skills/reanimate/`) at commit `3f7a55a2986a84ca2173e86ee9127eefe31d046d`, MIT license (copyright 2026 Niaz Morshed, see LICENSE in this folder). Added 2026-12-09 at the owner's request. Files are verbatim upstream except this note and one local patch to `scripts/compare.ts` (below). Update by re-vendoring a newer upstream commit, not by hand edits.

## Local patch (apply again when re-vendoring)

`scripts/compare.ts` and `scripts/capture.ts`, from the independent Codex review of the adding PR (all P2):

- Auto-align prefers the offset closest to zero when scores tie (a static start made the first offset, -5, win).
- New `--min-coverage` (default 0.9): both pixel and timing checks fail when fewer reference frames than that could be compared (a short clone recording used to pass).

- Timing window now applies the signed offset (negative offsets were ignored).
- `scripts/capture.ts`: real-clock video crop uses viewport pixels, not multiplied by `--scale` (the recording stays viewport-sized).

Syntax-checked with `node --experimental-strip-types --check`. Worth sending upstream.

## Local guardrails (vibe-engineering house rules)

These apply wherever they conflict with the skill's own defaults.

- Clone the movement, not the creative. Never ship another maker's animation, copy, assets or brand 1:1. Restyle fully in the owner's own brand (colors, type, text, timing, message) before anything leaves a private preview.
- Use the default "motion-faithful" level. "Pixel-faithful" only when the owner asks for it for his own reference or licensed material.
- Respect brand separation and content rules. No footage or assets mixed across brands.
- No paid model calls, top-ups or new subscriptions just to run it. Free or already-approved lanes only.
- Publishing or posting anything from a run needs the owner's explicit yes. Output stays a private preview until then.
- The skill runs capture scripts (bun, a headless browser). Nothing installs or runs on add.
