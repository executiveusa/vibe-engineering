# ICM recipe router

This is a nested reference in the existing W8 workflow, not its own project or task ledger. Enter by the project's AGENTS.md → ICMR.yaml → CONTEXT.md → active stage. Persist the recipe path and selected shot ID in the active Bead; keep all mutable data under the project's existing stage output folder. One worker reads only the row that is next. Reuse House review and rollback.

| Current House stage | Next production step       | Required durable output                                                           |
| ------------------- | -------------------------- | --------------------------------------------------------------------------------- |
| INTENT/SPEC         | [Board](stages/board.md)   | creative brief, rights/authority, timed shot list, named reference                |
| SPEC/PLAN           | [Look](stages/look.md)     | character bible, environment/style lock, keyframe plan, private animatic approval |
| BUILD               | [Motion](stages/motion.md) | per-shot takes, provenance, motion QA, selected revisions                         |
| BUILD/PROOF         | [Finish](stages/finish.md) | layered edit, clean master, contact sheet and source project                      |
| PROOF/COUNCIL/JUDGE | [Proof](stages/proof.md)   | technical receipt, direct reference comparison, independent verdict               |

## Project-local artifacts

Use House stage names from the project's existing manifest. One home per fact: brief and approval in SPEC; exact shot IDs and integer frame ranges in PLAN; take ledger and source inputs in BUILD; contact sheet, master checks and comparative review in PROOF. Reference earlier artifacts rather than duplicating. All revisions append evidence; never overwrite source art or accepted takes. For a blocked stage, record why, exact revision, remaining budget and next action.

Maintain a small JSON plan with the supplied example format. Treat start/end frames as half-open intervals at the same fps. Use the same shot ID in storyboard, keyframes, takes, layers, timeline and QA. A 24 fps, 30-second short has 720 frames. Proof must include the actual 30-second original master, not merely the animatic.
