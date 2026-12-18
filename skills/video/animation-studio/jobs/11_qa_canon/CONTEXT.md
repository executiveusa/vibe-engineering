# 11 QA and Canon Check

**Role.** Truth and continuity judge (BAYON section 54). Checks every canon claim against its source, every guess for a label, rights, and quality scores. Independent of the folder that built the work.

**Inputs.** Any episode file, `studio/CONTEXT.md` source order, `docs/drive-import/`, `docs/story/`, `_doctrine/`.

**Outputs.**
- `QA_CANON.md` (after script): table of claim, source, verdict (`CANON`, `OWNER-WORDS`, `PROPOSAL`, `GUESS`, `CONFLICT`), and fixes
- `QA_FINAL.md` (after cut): BAYON quality standard scores with reasons, Digital Principles gauntlet (PASS / FAIL / NOT VERIFIED / NOT APPLICABLE), rights list

**Rules.**
1. A claim without a source is a `GUESS` even if it sounds right.
2. A ChatGPT answer in a transcript is a `PROPOSAL` unless Bambu accepted it.
3. Copy check: no film dialogue, plot or character copied (BAYON Law 6). The Bronx Tale material in `docs/drive-import/02_shared/world_and_scenes/chats/red-cadillac-ride_681f4074.md` is a film rewrite; use it only for Bambu's own ideas in it, never its lines.
4. If this folder wrote any of the work, say so and label the review "self-review".
5. Pauli is never shown (`characters/CONTEXT.md`, "Pauli hard rule"). Any frame that shows him fails, whatever an earlier doc allowed.

**Skills.** `skills/anti-slop-check.md` (QA_FINAL, blocks G4), `skills/pauli-visibility-check.md` (every Pauli scene, script and cut). Model choices come from `../_reference/ROUTING.md`; model facts from `../_reference/MODEL_CATALOG.md`. Skill paths are relative to `studio/`.

**Hand-off.** Pass: to the next stage or gate. Fail: back to the sender with the exact line and rule.

**Quality bar.** Zero unlabeled guesses. Zero unresolved conflicts at G2.

**Human check.** Owner spot-checks three citations in the QA file by opening the cited line. QA never signs a gate.
