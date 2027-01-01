# Vibe Engineering — entry file

V.I.B.E. means **Verify It Before Everything**.

## Where am I?

This repository is the upstream and Client Zero of Vibe Engineering: the House method, the ICM factory, the Truth API/CLI/MCP and the public site. The repository filesystem is the source of truth; every agent, plugin, CLI, API and MCP client is an adapter to it. No agent soup: do not add another orchestrator, persona or swarm when a file, skill or stage contract is enough.

This file only routes. It holds no rules of its own.

## Entry order

`AGENTS.md → ICMR.yaml → CONTEXT.md`, then only the file the current task needs.

## Where does everything live?

| Need | Go to |
|---|---|
| The full repository law (gates, review, release, rights, prohibited changes) | `docs/governance/HOUSE-LAW.md` |
| Step 0 runtime contract | `ICMR.yaml` |
| Task routing table and current context | `CONTEXT.md` |
| Lifecycle stages, order and ICM stage folders (one home) | `_config/stage-system.yaml` |
| The House method and skill router | `skills/vibe-engineering/SKILL.md` |
| Generated-project doctrine | `factory/icm/template/shared/VIBE_HOUSE_STANDARD.md` |
| Stage contracts for generated projects | `factory/icm/template/stages/NN_name/CONTEXT.md` |
| Which workflow to load for a task | `skills/workflows/INDEX.md` |
| Cascadia shared operating roles, cold takeover and receipts | `docs/architecture/CASCADIA-OPERATING-TOPOLOGY.md` |
| Backend walk and map | `icm/README.md`, `icm/WALK.md` |
| Software implementation procedure | `docs/governance/ENGINEERING-WORKFLOW.md` |
| Architecture, design, operations, security boundaries | `ARCHITECTURE.md`, `DESIGN.md`, `RUNBOOK.md`, `SECURITY.md` |
| Project and commercial status | `PROJECT.yaml` |

## Before material work

Load `skills/vibe-engineering/references/activation-spine.md` at the current approved House revision before governed writes. This is the single entry contract for ICM Architect, Beads, Show Me, and skill discovery.

Read `docs/governance/HOUSE-LAW.md` once per task. It governs; this file does not restate it.

For Cascadia work, follow the operating topology and declare role/scope before taking a task; a new agent reads the private overlay only through authorized access.

Load only what the current stage names. Do not load every method document into every task.
