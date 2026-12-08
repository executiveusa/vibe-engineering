# Run files: where a run lives and how its state is read

Every stage of the vibe design workflow reads this file for paths and for how a verdict is written. It holds no design rules.

## Paths

- `{run}` means `design/runs/<YYYY-MM-DD>-<slug>/` in the target project, where `<slug>` is the project or page name in lowercase words joined by hyphens.
- Paths that start with `skills/`, `factory/` or `docs/` are in this repository; `{run}` paths are in the target project.
- The cook loop works in `{run}/06_build/cook/` (its `BRIEF.md`, `ROUNDS.md` and side-by-side images).

## Verdicts

Each stage writes `{run}/<stage>/check.md` in three lines:

1. `pass` (optionally `pass: <note>`) or `fail: <why>`
2. `date: <YYYY-MM-DD HH:MM>` with the time zone
3. `by: <who>`: the owner's or client's name and their words for an approval, or the reviewing agent and its model for stages 06 and 07

## Status

- The run is at the stage after the last stage in an unbroken line of passes from 01. That stage's `check.md`, if it has one, says why it is held.
- A pass is stale when an earlier stage's `check.md` has a later date, or when a file the stage lists as a Working input changed after its date. Redo the stale stage and every stage after it before going on.
- A `by:` line that names the builder of the work in stage 06 or 07 makes that pass void.

## Handoff to launch

The proof receipt that W4 ship and operate asks for is `{run}/07_gauntlet/gauntlet.md` with a passing, current `{run}/07_gauntlet/check.md`.
