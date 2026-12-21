# Cascadia operating topology and takeover guide

**Status: reference architecture, not a deployment claim.** This is the portable operating map. Each installation has a private inventory and permission map. Never commit live addresses, client data, credentials or private evidence locators here.

```mermaid
flowchart LR
  O["Owner"] --> I["Direct Hermes chat or front doors: Dot, Instinct, Duet"]
  I --> H["Hermes / replacement operator"]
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
  C --> R["Evidence, independent review and receipt"]
  M --> R
  P --> R
  R --> B
  R --> O
  S["Command Center / StarNet status views"] -. "Read approved state" .-> R
  O -. "Approves gated actions" .-> T
```

## Responsibilities

| Component | Owns | Does not own |
| --- | --- | --- |
| Hermes or replacement | Intake, project resolution, PRDs, lane selection, recovery oversight and closeout | Owner approval, privileged credentials or a duplicate ledger |
| Terabithia | Context packet, scoped capabilities, policy and approval boundary | Replacing owner authority or workers |
| Vibe / ICM / Beads | Method, discoverable context and a durable engineering task ID | Deployment status inferred from repo state |
| Notion, Drive, GitHub | Briefs and decisions; approved context and assets; source and versioned evidence, respectively | Implicit dispatch or permissions |
| CodeDen | One authorized code task in one isolated workspace | A second top-level scheduler |
| StarNet / Heisenberg | District runtime and projection; bounded district routing and evidence | Broader rights than the originating mission |
| OpenMAUS | Deterministic, tenant-scoped worker execution through an approved adapter | Independent approvals, open-ended access or cross-tenant work |
| Paperclip | Mission and approval state for explicitly enrolled StarFactory jobs | Native StarNet or engineering tasks by default |
| Command Center | Review and status views; approval relay only if owner-authenticated and verified | Evidence generation or an approval on its own |

## Cold takeover

1. Read [House architecture](VIBE-HOUSE-ARCHITECTURE.md), project AGENTS.md → ICMR.yaml → CONTEXT.md and its approved upstream pin. Read the versioned stage contract. Confirm permitted sources, forbidden inputs, output path, reviewer and exact proof.
2. Find the existing request and Beads item. Match tenant, project and approved scope. Check the authoritative lane for any existing native job before sending anything. Never guess permissions, replay a mission that may already be active, or enroll it in more than one lane.
3. Verify live identity, adapter capability, revision and authorization, then resume one bounded next action or record HOLD. Prefer the existing route and fail closed. Suggestions or read-only inspection do not grant dispatch authority.
4. Return the stable task/mission ID, worker/run ID, candidate revision, output, verification results, costs if known, blocker and next action. A heartbeat or timer tick proves liveness only. Make stale or divergent evidence visible. Do not broaden retries, budgets or permissions.
5. Before enabling unattended execution, prove one benign isolated job end to end with a duplicate/restart test and an access-denied check. Do not enable a supervisor or new scheduler merely because this document exists. Production, spend, publication and external outreach require their own authority.

## Private overlay

Keep installation-specific endpoints, active revision receipts, project/source links, service accounts, allowed worker capabilities and escalation contacts in the owner-controlled runbook. A replacement agent must verify its own access. The public map intentionally cannot be used as a credential inventory or dispatch instruction.
