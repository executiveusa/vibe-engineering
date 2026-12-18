# Owner gates and the approvals file

| Gate               | When                    | Owner sees                                        | Unlocks                            |
| ------------------ | ----------------------- | ------------------------------------------------- | ---------------------------------- |
| G1 Premise         | after the brief         | logline, moral, cast, canon used                  | all writing                        |
| G2 Script lock     | after canon QA          | full script, voice lines, every `GUESS:` resolved | boards, design, casting            |
| G3 Look and budget | after boards and design | Ink Noir test frames, animatic, cost estimate     | any paid generation, any recording |
| G4 Final cut       | after final QA          | the cut, captions, rights check, publish target   | publishing                         |

Full wording: `PIPELINE.md`.

## `.vibe/studio-approvals.json`

The hook reads this file in the project root before any paid call. Only the owner edits it; every agent write to it asks for a human yes.

```json
{
  "approvals": [
    {
      "gate": "G3",
      "scope": "ep001",
      "approved_by": "Bambu",
      "approved_at": "2026-12-18",
      "budget_usd": 5,
      "expires": "2026-12-25",
      "note": "test shot 3.2, Kling 3.0, 5 s 9:16"
    }
  ]
}
```

A G3 counts when it has `approved_by`, `budget_usd` or `budget_credits` above 0, and an `expires` date that has not passed (or none). G1, G2 and G4 are recorded the same way for the tracker; the hook only enforces G3.

The hook does not total spend against the budget. It logs every approved call to `.vibe/studio-spend.jsonl`; the tracker reconciles actual cost.
