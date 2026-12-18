---
name: qa-anti-slop-check
description: Use at QA_FINAL before G4 to judge whether a cut is crafted work or AI slop, and whether it is safe for YouTube monetization.
stage: PROPOSED
checked: 2026-12-09
---

# Anti-slop check

**Use when.** A cut is ready for `QA_FINAL.md`.

**Inputs.** The cut; `01_BEATS.md` four lines; `characters/<id>/CANON.md` for the cast; catalog row Q1.

**Outputs.** "Slop check" table in `episodes/<ep_id>/QA_FINAL.md`, one row per test, pass or fail with a timestamp.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise None. A human or an agent that did not build the cut (studio rule 4).

**Cost and license.** None.

**Steps.** Run every test; any fail blocks G4.

| # | Test | Fail looks like |
|---|---|---|
| S1 | Story: the Question, Choice and Turn from `01_BEATS.md` are on screen | a mood piece with no decision |
| S2 | Twist is planted twice (clue ledger) | twist from nowhere |
| S3 | Characters: every speaking line passes the "could anyone else say this?" test | interchangeable dialogue |
| S4 | Consistency: anchor check passes on every shot | faces or outfits change between shots |
| S5 | Style: one base, one pop per shot, no photoreal frames | glossy AI look, second color |
| S6 | Motion: few moving parts, no morphing | melting hands, wobbling backgrounds |
| S7 | Sound: real room tone; narrator never describes the image | wall-to-wall stock music, narrator reads the picture |
| S8 | Platform: not the same situation and outcome as the last 5 uploads; no shock opener; no AI "expert" giving health, legal, money or political advice (Q1) | template channel |
| S9 | Rights: every model in `STATUS.md` has commercial-OK output terms; no real marks; no copied characters | a non-commercial model in the chain |
| S10 | Pauli: `pauli-visibility-check` passes | any frame shows Pauli |

**Quality bar.** 10 of 10.

**Failure modes.** Reviewer is the builder (forbidden). Passing S1 to S3 on the script but not on screen (check the cut, not the script).

**Human check.** The owner reads the table at G4.
