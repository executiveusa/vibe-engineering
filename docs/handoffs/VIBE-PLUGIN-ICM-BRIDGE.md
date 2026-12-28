# Vibe plugin ICM registry bridge

Status: candidate, not release approval.

## INTENT (brownfield)
The existing private ChatGPT plugin, Codex/Claude adapters, CLI and Hermes consume one canonical Vibe House. The public Truth MCP exposed the older executable procedure catalog, not the complete metadata registry. Keep both catalogs distinct; expose the existing workflow router through the existing MCP transport. No new server, agent, task ledger or credential store.

## ICM walk
- Layer 0: project AGENTS.md and approved .vibe/manifest.json (no auto-upgrade).
- Step 0: ICMR.yaml, DETECT / compile / validate.
- Layer 1: CONTEXT.md, current stage and actual Beads claim.
- Layer 2: exactly one workflow selected through existing routeWorkflow.
- Layer 3: resolve only the active step source. External references retain status; blocked references have no executable next read.
- Layer 4: record exact revision, tests, independent Council and Judge, owner release.

## Interfaces
- vibe_registry: bounded pages of metadata; 9 workflow families, 70 local files, 31 referenced external sources at the baseline. Returns observed release SHA, registry digest and pin status. Does not load bodies.
- vibe_skill_source: exact ID/alias at an explicit verified matching House pin; in-repository URL is commit-pinned. Unknown / stale / missing pins fail closed.
- vibe_route_workflow: accepts task, canonical stage, optional explicit workflow, exact House pin. Returns the existing router's lazy-load packet only; no actions, claims, spend, review, or release. Requires locally verified project/authority before work.
- vibe_skills, vibe_skill, vibe_run_skill: retained compatible procedure catalog. Do not present its count as the full registry.

## Acceptance and rollback
Tests verify pagination coverage, blocked references, exact source links, source mismatch and unverified provenance, canonical stage routing, invalid input, core compatibility, and cold ICM walk. Run full build, security audit, code-review and independent Judge for the exact candidate. Use preview/staging and compare live manifest/source commit before upgrading the existing plugin. If unavailable, keep the old private plugin and its original audience; route locally against the approved pin, reporting the hosted adapter unavailable. Roll back by reverting this single change and retaining the previous plugin release. No deployment or plugin publication is authorized by this document.

