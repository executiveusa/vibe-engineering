# Cascadia operating topology and takeover guide

**Status: reference architecture, not a deployment claim.** This is the portable operating map. Each installation has a private inventory and permission map. Never commit live addresses, client data, credentials or private evidence locators here.

```mermaid
flowchart LR
  O["Owner"] --> I["Direct Hermes chat or front doors: Dot, ChatGPT, Instinct, Duet"]
  I --> H["Hermes / replacement operator"]
  I -. "Verified context/routing adapter only" .-> T
  H --> T["Terabithia: scoped context and privileged-action policy"]
  T --> H
  B["Notion briefs and owner decisions"] --> H
  D["Approved Drive project context"] --> H
  V["Vibe Engineering and project ICM pin"] --> H
  L["Beads: engineering task and dependencies"] --> H
  H --> X{"Select exactly one lane"}
  X --> C["CodeDen: isolated coding worktree"]
  X --> F["StarNet: Heisenberg foreman"]
  F --> M["District or approved OpenMAUS worker"]
  X -. "Only if explicitly configured" .-> P["StarFactory lane: Paperclip mission state"]
  W["Switchyard: shadow recovery only unless verified and enabled"] -. "Advises" .-> H
  M -. "Approved media workflow tools" .-> Z["BARS media producer / Open Montage / Buffer Blaster / GenFeed"]
  Z --> R
  C --> R["Evidence, independent review and receipt"]
  M --> R
  P --> R
  R --> B
  R --> O
  S["Command Center / StarNet status views"] -. "Read approved state" .-> R
  O -. "Approves gated actions" .-> T
  classDef entry fill:#dbeafe,stroke:#2563eb,color:#172554
  classDef context fill:#dcfce7,stroke:#15803d,color:#14532d
  classDef worker fill:#ede9fe,stroke:#7c3aed,color:#3b0764
  classDef evidence fill:#fef3c7,stroke:#b45309,color:#78350f
  classDef optional fill:#f1f5f9,stroke:#64748b,color:#334155,stroke-dasharray:5 5
  class O,I entry
  class H,T,B,D,V,L context
  class C,F,M,Z worker
  class R,S evidence
  class W,P optional
```

Blue: entry points. Green: control and context. Purple: execution. Amber: proof and projection. Dashed gray: optional, unverified capabilities. Colors identify roles, not live readiness.

## Responsibilities

The diagram describes intended boundaries, not installed adapters or health. An entry may go directly to Hermes or via a verified Terabithia front-door adapter. Terabithia scopes context and authorized routing; Hermes coordinates the one owning execution lane. They are not competing mission controllers. A role has no access until its own runtime identity, revision, capability and permission are proven.

| Component | Owns | Does not own |
| --- | --- | --- |
| Dot / ChatGPT / Duet / Instinct | Owner-facing intake, read-only discovery, bounded handoff and receipt presentation | Dispatch authority inherited from a chat or a second top-level scheduler |
| Hermes or replacement | Intake, project resolution, PRDs, lane selection, recovery oversight and closeout | Owner approval, privileged credentials or a duplicate ledger |
| Terabithia | Common context and privileged-action gateway; scoped routing adapter, policy and approval boundary | Replacing owner authority, worker coordination or a second scheduler |
| Vibe / ICM / Beads | Method, discoverable context and a durable engineering task ID | Deployment status inferred from repo state |
| Notion, Drive, GitHub | Briefs and decisions; approved context and assets; source and versioned evidence, respectively | Implicit dispatch or permissions |
| CodeDen | One authorized code task in one isolated workspace | A second top-level scheduler |
| StarNet / Heisenberg | District runtime and projection; bounded district routing and evidence | Broader rights than the originating mission |
| OpenMAUS | Deterministic, tenant-scoped worker execution through an approved adapter | Independent approvals, open-ended access or cross-tenant work |
| Paperclip | Mission and approval state for explicitly enrolled StarFactory jobs | Native StarNet or engineering tasks by default |
| Switchyard | Shadow blocker recovery proposals; bounded retry only when explicitly enabled and proven | Granting permissions, approving its own actions, or silently starting another mission |
| BARS media producer / Open Montage / Buffer Blaster / GenFeed | Optional BARS media-production role and editing, production and distribution capabilities, selected by the owning lane; no claim of active integration | Independent mission ownership or authority to spend/publish |
| Command Center | Review and status views; approval relay only if owner-authenticated and verified | Evidence generation or an approval on its own |

## Cold takeover

1. Read the House architecture and applicable local House standard, then project AGENTS.md → ICMR.yaml → CONTEXT.md and its approved upstream pin. Read the versioned stage contract. Confirm permitted sources, forbidden inputs, output path, reviewer and exact proof.
2. Find the existing request and Beads item. Match tenant, project and approved scope. Check the authoritative lane for any existing native job before sending anything. Never guess permissions, replay a mission that may already be active, or enroll it in more than one lane.
3. Verify live identity, adapter capability, revision and authorization, then resume one bounded next action or record HOLD. Prefer the existing route and fail closed. Suggestions or read-only inspection do not grant dispatch authority.
4. Return the stable task/mission ID, worker/run ID, candidate revision, output, verification results, costs if known, blocker and next action. A heartbeat or timer tick proves liveness only. Make stale or divergent evidence visible. Do not broaden retries, budgets or permissions.
5. Before enabling unattended execution, prove one benign isolated job end to end with a duplicate/restart test and an access-denied check. Do not enable a supervisor or new scheduler merely because this document exists. Production, spend, publication and external outreach require their own authority.

## Activation and role declaration (cold walk)

From the root entry or any Vibe adapter, read this map at the approved House revision after project AGENTS.md → ICMR.yaml → CONTEXT.md. In a project generated or installed by Vibe, the exact source copy is at `.vibe/CASCADIA-OPERATING-TOPOLOGY.md`. This map applies when the workspace participates in Cascadia; a standalone Vibe adopter is not enrolled in this fleet.

Before a material handoff declare:

- **identity / role:** entry point, operator, scoped gateway, ledger, worker, reviewer/Judge, or status projection; no role escalation by self-description.
- **scope / authority:** tenant/project, authorized actor and task intent, approved House pin, allowed capabilities and spend ceiling, approval and publication boundary.
- **context / stage:** authorized source and evidence references, current ICM stage, existing Bead or authoritative mission.
- **runtime / next action:** one chosen lane, observed readiness and current job ID, exact bounded action and stop conditions. Unknown, forbidden, or missing proof → HOLD.

A replacement agent begins here, verifies the current pin and real adapter access, then resumes the existing mission. It does not reboot, re-enroll, copy private context into public repos, or create a second ledger. Chat prompts and plugin install do not grant sign-in, secrets, or execution authority.

## Receipt and durable handoff

Keep receipts under the existing private ICM stage evidence/output or authoritative task record; link, do not duplicate. A receipt must contain:

| Field | Requirement |
| --- | --- |
| task_id / mission_id | Existing stable ID; Bead ID for engineering, authoritative mission otherwise |
| actor_role / tenant / project | Actual authenticated identity and bounded role/context |
| house_revision / candidate_revision | Exact approved method pin and actual candidate revision or artifact hash |
| stage / lane / run_id | Current ICM stage, one owning lane, native execution ID (unknown means no execution claim) |
| authorized_scope / approval_ref | Scope, spend cap and required decision reference; never secret values |
| status / observed_at | HOLD, IN_PROGRESS or VERIFIED; timestamp and current verification state |
| evidence / result / costs | Observable proof, output locator, actual cost or unknown; no fabricated metrics |
| blocker / next_action / rollback | Explicit boundary, owner and next safe action; rollback or non-mutating reason |

Partial or missing fields mean HOLD for gated actions; projection is not the authoritative receipt. Before a retry check native run state and deduplicate by stable task and run IDs. A changed candidate requires fresh review. Every server or adapter change must update its private runbook/README and ICM receipt with before/after revision, affected service, checks, cost, rollback and next operator; never record credentials or private service details in the public map.

## Private overlay

Keep installation-specific endpoints, active revision receipts, project/source links, service accounts, allowed worker capabilities and escalation contacts in the owner-controlled runbook. A replacement agent must verify its own access. The public map intentionally cannot be used as a credential inventory or dispatch instruction.
