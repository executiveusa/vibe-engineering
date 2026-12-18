---
name: writer-clue-ledger
description: Use when planting, tracking or paying off a clue, secret or twist across episodes, so reveals are fair and nothing about Pauli leaks early.
stage: PROPOSED
checked: 2026-12-09
---

# Clue ledger

**Use when.** A beat sheet or script plants a clue, pays one off, or reveals a secret.

**Inputs.** Working: `episodes/<ep_id>/01_BEATS.md`, `02_SCRIPT.md`. Reference: `characters/_index/roster.md`, each cast member's `CANON.md` "Secrets" and "What the audience knows" rows, `characters/CONTEXT.md`.

**Outputs.** A "Clues" table appended to `01_BEATS.md`: `clue id | planted in (ep, beat) | looks like | really means | paid off in (ep, beat) or OPEN | reveal allowed after`. When a payoff changes what the audience knows, a proposed edit to that character's `CANON.md` "What the audience knows" row (owner applies it).

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise None.

**Cost and license.** None.

**Steps.**
1. Give every clue an id `C-<ep>-<n>` and keep it forever.
2. A clue has two readings: the one the audience takes first, and the true one. Write both.
3. Before a twist, list its plants. Fewer than two: plant more or drop the twist.
4. Check "reveal allowed after" against the character's `CANON.md` reveal schedule. Pauli clues are always `never (owner)` for identity, face, body, origin and mission.
5. Open clues older than 8 episodes go on the tracker as a decision: pay off, re-plant, or retire.

**Quality bar.** Every twist in the script has a ledger row with two plants; no row reveals something a `CANON.md` marks as not yet allowed.

**Failure modes.** A clue only the writer can see (fix: make it visible in frame or sound). A clue that answers "who is Pauli" (fix: delete it; it breaks the hard rule).

**Human check.** The owner signs off each new Secret that enters the ledger before it is planted on screen.
