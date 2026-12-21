# Context: nano-banana

One job: produce owner-approved images with Google's Nano Banana 3 (`gemini-nano-banana-3`).

## Reads (inputs)

- Working (this run): a filled image brief copied from `_templates/image-brief.md`.
- Reference (every run): `SKILL.md` (usage, cost table, access paths), `references/capabilities.md` (prompt patterns, API reference), `PROVENANCE.md` (sources and guardrails).

## Does (process)

1. Ask the owner what he wants made; capture it in a copied brief.
2. Run `scripts/nb3-check.sh` (free auth + reachability).
3. Quote the exact cost from the SKILL.md table.
4. On his explicit yes, run `scripts/nb3-generate.sh` with `NB3_OWNER_APPROVED=yes`.

## Writes (outputs)

- The asset plus its `.receipt.json`, written to the caller's own `outputs/` area, never inside this skill folder (w8-media-gen gate: outputs stay out of skills).
- Nothing else. This folder holds no generated assets.

## Human check

The owner approves every spend before generation and reviews every asset before any use. Status is scannable: this folder containing only SKILL.md, PROVENANCE.md, CONTEXT.md, references/, scripts/ and _templates/ means no run is in flight here.
