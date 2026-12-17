# OpenCodeReview closeout

Applies to W1–W9. Complete this gate before calling the workflow done or handing a candidate forward. In Ship and Operate, verify the receipt **before** any merge, publication, or deployment. At the end, confirm the released revision still matches it.

1. **Check the actual change scope.** Review code, configuration, dependencies, or executable agent instructions if they changed. Build, Proof and Review, Ship and Operate, and Vibe Design retain their existing requirement for candidate review. For a workflow that only produced a non-executable artifact or made no relevant changes, record `NOT_APPLICABLE_NO_CODE_CHANGE` with the verified scope. An absent or incomplete change inventory is not proof of no change.
2. **Review the whole candidate.** Reuse the existing approved OpenCodeReview installation and provider. For a new or changed candidate, pin the intended base and candidate to full commit SHAs. Run `ocr review --from <base-sha> --to <candidate-sha>` only in the authorized review environment, or reuse a verified receipt for that same base and candidate. Do not install floating tools, send private diffs to a new provider, or start paid calls without approval. Keep the existing GitHub checks and project policy.
3. **Record the evidence.** Save the workflow, base, candidate, tool/version, finding dispositions, and evidence link. A command exiting successfully is not proof that findings are resolved. If the reviewer is unavailable, the receipt is missing, or a blocking finding is open, record `HOLD`. After fixes, review the new exact candidate.
4. **Keep release authority separate.** OCR does not replace independent reviewer evidence, Council or Judge, security audits, rollback proof, or owner approval. The author cannot approve their own work.

[OpenCodeReview upstream and version policy](sources/SOURCES.md). The public workflow router lists this gate but cannot execute it or issue a receipt.
