# Stage 04 — Verify / Prove

One job: test the claims against the actual artifact and actual environment available at this stage.

## Inputs

- Layer 4: `../03_build/output/`.
- Layer 4: `../02_blueprint/output/reference-bar.md` when present.
- Layer 4: `../02_blueprint/output/design-contract.md` when present.
- Actual code diff, product artifact, and repository state.
- Layer 3: `../../_config/quality-gates.yaml`.
- Layer 3: `../../references/ENGINEERING-WORKFLOW.md`.
- Layer 3: `../../references/SOURCE_PROVENANCE.md`.
- Layer 3: `../../shared/HEART_AND_SOUL_STANDARD.md` for user-facing product or experience work.
- Layer 3: `../../shared/SUBTRACTION_GAUNTLET_STANDARD.md` for user-facing product or experience work.
- Layer 3: `../../shared/INSTINCT_SIMPLICITY_REVIEW_STANDARD.md` for every software product.
- Layer 3: `../../shared/VOICE_CALL_PROOF_STANDARD.md` for every software product; exact-candidate N/A receipt required when no voice/call surface exists.
- Layer 3: `../../shared/NO_SLOP_STANDARD.md`.
- Layer 3: `../../shared/REFERENCE_BAR_STANDARD.md` when comparative quality matters.
- Native test, build, security, accessibility, browser, and deployment commands.

## Process

1. Run the repository's declared checks and the applicable verification/review skills from the mandatory engineering workflow.
2. Freeze the exact candidate revision. Run the pinned Ultimate Bug Scanner deterministic gate in strict machine-readable mode before model review. Any critical/warning finding, partial/error/no-scan status, environment failure, missing module, missing result, or stale candidate is HOLD. Resolve findings and rerun on the final candidate.
3. Automatically run the pinned `executiveusa/open-code-review` engine after the bug scan. Store `open-code-review.json` with engine revision, base SHA, candidate SHA, command, result, and output hash. Any missing, failing, or stale receipt is a HOLD. Re-run on the final exact revision after every repair.
4. Use browser/runtime evidence for browser products, security review for sensitive surfaces, and measurement before performance optimization.
5. Run the no-slop check on every changed user-facing or architectural surface. A detector finding is evidence to inspect, not an automatic rewrite order.
6. For user-facing work, run the Subtraction Gauntlet against the actual artifact. Classify material elements as KEEP, MERGE, INFER, DEFER, MOVE, or REMOVE. Require the critic to name the protected quality that stops further subtraction.
7. For every software product, run the Instinct Simplicity Review on the actual primary journey. Measure before/after user burden, require one obvious front door, move avoidable complexity under the hood, verify real completion visually and functionally, and write an exact-candidate receipt. A chat front door is preferred where natural, not forced where it harms the outcome.
8. When a reference bar exists, use a fresh reviewer to inspect the actual output next to the real reference and name the largest remaining gap. Do not let the builder perform the only comparison.
9. Verify the seven Heart & Soul lenses where applicable: human outcome; hierarchy; journey; visual identity; motion/emotion; responsive/accessibility system; trust/proof/sovereignty.
10. Verify source/provenance and media rights requirements that affect distribution. Missing required rights remain `UNVERIFIED` and block publication of that material.
11. Record every finding as fixed, accepted with owner and reason, false positive with proof, or blocked.
12. For persona-sensitive agents or features, run the paired personality-drift gauntlet in `factory/evaluations/personality-drift`: at least five blind personalized-vs-generic cases, grounded owner evidence, fresh judge, material uplift, and perfect non-fabrication/privacy scores. Store `personality-drift.json`; failure is HOLD.
13. For voice/call software, run the Voice / Call Proof Standard and prove consent, recording/transcript policy, turn-taking, measured latency, interruption, voice QA and escalation. Every non-voice candidate writes an exact-SHA N/A receipt.
14. Separate native checks from live production proof. Passing CI or a production build is evidence for those checks only; it is not live-production proof.

## Outputs

- `verification-report.md` -> `output/`
- `code-review-findings.md` -> `output/`
- `ultimate-bug-scan.json` and full result -> `../../docs/evidence/`
- `open-code-review.json` -> `../../docs/evidence/`
- `no-slop-review.json` -> `../../docs/evidence/` for every software product
- `subtraction-review.json` -> `../../docs/evidence/` for every software product; explicit N/A only for non-user-facing candidates
- `voice-call-proof.json` -> `../../docs/evidence/` for every software product; full proof or explicit non-voice N/A
- `simplicity-review.json` -> `../../docs/evidence/` for every software product
- `reference-comparison.md` -> `output/` when a reference bar exists
- `rights-and-provenance-check.md` -> `output/` when third-party material affects distribution
- `personality-drift.json` -> `../../docs/evidence/` when persona-sensitive behavior changes
- `evidence-index.md` -> `output/`
- `plain-language-summary.md` -> `output/`

## Human gate

Critical findings and unresolved high findings block progression. The builder cannot approve its own implementation or be the sole taste critic. A missing, stale, or non-PASS Simplicity Review blocks every software product. A Subtraction Gauntlet `HOLD` blocks progression; `REVISE` requires bounded correction or authorized disposition. Missing distribution rights block the affected public asset even when the rest of the release may proceed without it.

## Check

Checked by a reviewer other than the builder, against the Human gate above and the evidence files listed under Outputs. Write the verdict to `output/check.md`, first line `pass` or `fail: <why>`. A `fail` stops the run at this stage.

## Plain-language proof

Separate “the code compiled” from “the product works.” State exactly what was tested, what was removed or retained and why, what was compared, what was rights-cleared, what failed, what quality prevents further subtraction, and what still needs a real person or live target environment.