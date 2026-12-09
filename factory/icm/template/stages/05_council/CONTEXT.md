# Stage 05 — Council / Challenge

One job: give fresh, separately accountable perspectives permission to find what the builder missed.

## Inputs

- Layer 4: `../02_blueprint/output/`.
- Layer 4: `../04_verify/output/`.
- Product interface, evidence, affected system map, and reference comparison when present.
- Layer 3: `../../shared/HEART_AND_SOUL_STANDARD.md` for user-facing product or experience work.
- Layer 3: `../../shared/SUBTRACTION_GAUNTLET_STANDARD.md` for user-facing product or experience work.
- Layer 3: `../../shared/INSTINCT_SIMPLICITY_REVIEW_STANDARD.md` for software products.
- Layer 3: `../../shared/NO_SLOP_STANDARD.md`.
- Layer 3: `../../shared/REFERENCE_BAR_STANDARD.md` when comparative quality matters.
- Layer 3: `../../shared/OWNERSHIP_RETENTION_STANDARD.md`.

## Process

Run six independently attributable reviews. Each review names the reviewer or governed review role, evidence examined, findings, and disposition.

1. **User value + commercial reality** — does the work improve the promised outcome for the actual target, is the value measurable, and does it get the user out of their seat rather than create setup, monitoring, translation, or cleanup?
2. **Architecture** — will the decision remain understandable, maintainable, and appropriately simple as the system changes?
3. **Failure modes** — what breaks first, how is failure detected, and how does recovery work?
4. **Security + privacy** — are permissions, data, secrets, external input, and exposure proportional to the risk?
5. **Accessibility + taste** — can people use it, does the experience feel intentional, did the seven design lenses converge into one coherent experience, did model-default slop survive, and did the Subtraction Gauntlet stop at a defensible essential form?
6. **Sovereignty + ownership** — can the owner understand, export, move, replace providers/builders, recover, and continue operating?

Every review also answers: **What claim here has the weakest proof?**

For software, Council also challenges the exact-candidate Simplicity Review: one obvious front door, decision-changing questions only, hidden but recoverable operational complexity, truthful state, real visual/functional confirmation, and before/after journey burden.

The accessibility + taste review additionally names the single largest remaining experience gap and whether another subtraction would improve or damage the approved outcome.

When a named reference bar exists, reviewers inspect the actual comparison rather than approving from adjectives or screenshots selected by the builder.

Reviewers challenge the work; they do not merely summarize it. A fresh reviewer should not inherit the builder's reasoning as a reason to agree.

## Outputs

- `user-value-review.md` -> `output/`
- `architecture-review.md` -> `output/`
- `failure-modes-review.md` -> `output/`
- `security-privacy-review.md` -> `output/`
- `accessibility-taste-review.md` -> `output/`
- `sovereignty-ownership-review.md` -> `output/`
- `plain-language-summary.md` -> `output/`

## Human gate

Any of the six reviews may issue a documented HOLD. Conflicts are escalated to Judge with evidence. A builder may respond to findings but cannot erase an independent HOLD without new evidence or authorized disposition.

## Check

Checked by the six Council reviewers, against the Human gate above. Any documented HOLD is a `fail`. Write the verdict to `output/check.md`, first line `pass` or `fail: <why>`. A `fail` stops the run at this stage.

## Plain-language proof

Show what six separately accountable reviewers would worry about before trusting this product with their time, money, privacy, safety, access, ownership, or reputation. For design-sensitive work, name the largest remaining experience gap and the quality that justified stopping subtraction. Name the weakest claim instead of smoothing it over.