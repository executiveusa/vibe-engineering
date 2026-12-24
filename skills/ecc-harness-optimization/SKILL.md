---
name: ecc-harness-optimization
description: Diagnose and improve an existing agent's tool harness, context retrieval, recovery and measured task performance without adding a parallel orchestrator. Activate on an explicit ECC or harness optimization request.
license: MIT
---

# ECC harness optimization

Read [provenance](PROVENANCE.md) first. ECC means Everything Claude Code (now ECC), a cross-harness performance optimization library. Vibe owns governance; ICM owns context and durable state; Hermes, CodeDen, MAUS and StarNet keep their existing responsibilities. ECC is a specialist procedure, not a new agent, task queue, runtime or instruction hierarchy.

## Cold walk and choose the smallest lane

Enter through the project's AGENTS.md, ICMR.yaml and CONTEXT.md. Confirm the approved House pin, Beads task, operator permissions, existing tools and current stage. Record the intended outcome, baseline, limits, acceptance and rollback before changing anything.

| Symptom | Use this lane |
| --- | --- |
| Agent reads too much or loses state | Existing [token efficiency](../token-efficiency/SKILL.md), ICM scoped context and phase checkpoint, then ECC context-budget and iterative-retrieval references. |
| Tool calls fail or agents cannot recover | Inspect the existing adapter and receipts; ECC agent-harness-construction for narrow tool schemas and predictable results. |
| Unsure which model or tool performs better | Existing [proof](../proof/SKILL.md) and [project review](../project-review/SKILL.md); ECC agent-eval for a controlled comparison. |
| Same mistake repeats | Save a redacted, project-local lesson backed by evidence; route it through existing ICM/Beads. Do not install session observers or promote it automatically across clients. |
| Need another specialist (language, platform, testing) | Search existing Vibe skills first. Consult pinned ECC catalog only for the missing capability; do not install its full pack. |

## Procedure

1. Freeze a representative, permission-safe task and its exact source revision, inputs, acceptance checks and measured baseline. Use a separate workspace per trial. No production data or credentials.
2. Identify the biggest failure mode: action ambiguity, poor observation, missing context, recovery, cost or time. Change one adapter or instruction at a time. Prefer typed, narrow actions; structured success/error status, evidence IDs and safe next action. An error must not imply permission to retry a sensitive action.
3. Retrieve only the next needed files and record why. If facts are missing, refine the query up to three passes; HOLD if essential evidence is missing. At a phase boundary preserve exact revision, bead, accepted decisions, artifacts, remaining work, rollback and blockers. Use the host's native context meter only where supported; never infer live context size from files.
4. Compare the same task, inputs, budget and checks before/after. Record completed versus attempted tasks, first-pass success, retries, elapsed time, actual measured cost if available, and errors. Unavailable measurements are unknown, not zero. Don't claim savings or performance improvement from a static inspection.
5. Return baseline/candidate receipts and disposition: keep only if acceptance and safety are no worse and a named metric improves, otherwise revert or HOLD. Independent review runs on the exact revision using the existing W3/Council/Judge route. A benchmark pass cannot authorize release.

## Boundaries

No upstream installers, hooks, transcript harvesting, global settings, MCP imports, network access for executable fixtures, background agents or paid calls from discovery. No automatic learning from private client sessions, cross-tenant memory sharing or bypass of House, budget or human approval gates. ECC's "instincts" are learned behavior suggestions, not our Instinct agent. This skill does not install or invoke ECC binaries or alter permissions.

Example: a CodeDen worker repeatedly asks for the same repo paths. Baseline the safe synthetic task, provide the current ICM stage's three necessary files and one exact tool-result schema; rerun on the same revision and compare first-pass completion, retries and measured tokens. Retain only the proven change; record failure or unknown metrics honestly.
