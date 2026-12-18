---
name: writer-story-engine
description: Use when turning an approved brief into beats for a Short or an episode, so every story has a question, a choice, a twist that was earned, and a reason to watch the next one.
stage: PROPOSED
checked: 2026-12-09
---

# Story engine

**Use when.** G1 passed and `00_BRIEF.md` exists; you are writing `01_BEATS.md`.

**Inputs.** Working: `episodes/<ep_id>/00_BRIEF.md`. Reference: `characters/<id>/CANON.md` for every cast member (Want, Need, Secret, "What the audience knows"), `characters/CONTEXT.md` (Pauli hard rule), `../docs/story/NARRATOR-CANON.md`, `_doctrine/BAYON-v1.0.0.md` sections 27 and 28 only, `skills/clue-ledger.md`.

**Outputs.** `episodes/<ep_id>/01_BEATS.md`: the beat table plus the four lines below.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise None. Writing skill.

**Cost and license.** None.

**Steps.**
1. Write the four lines before any beat:
   - **Question:** the one thing the audience wants answered by the end (for Pauli stories, never "who is Pauli").
   - **Choice:** the moment a character decides, and what it costs them. The moral is shown here (studio rule 2).
   - **Turn:** what the audience believed at minute one that is false by the end.
   - **Hook out:** the new, smaller question the episode leaves open.
2. Build beats in five parts, scaled to length (a 60 s Short gets one line each, a 7 min episode gets 2 to 4 beats each): Cold open (image or sound that raises the Question in under 3 s), Pressure (the want meets an obstacle), Choice, Turn (the twist), Echo (the image from the cold open returns with a new meaning; BAYON section 28 motif rule).
3. Every twist must pass the clue ledger (`skills/clue-ledger.md`): at least two plants earlier in this or an earlier episode, both visible on a rewatch.
4. Give each speaking character a line only they could say. Check it against their voice sheet in `CANON.md`. If two characters could swap a line, rewrite one.
5. Mark every beat's source: archive line, `CANON.md` row, or `GUESS:`.

**Quality bar.** Pass when all are true: the Question is stated in one sentence; the Choice costs something; the Turn is planted twice; no line is swappable between two characters; no beat depends on seeing Pauli; the episode does not repeat the previous episode's situation and outcome (YouTube "templated" line, catalog Q1).

**Failure modes.** Twist from nowhere (fix: add plants or cut the twist). Narrator explains the moral (NARRATOR-CANON forbids describing what the image shows; fix: move the moral into the Choice). Every episode ends on the same drone "NO VISUAL" button (fix: vary the Hook out; the motif must transform, BAYON 28).

**Human check.** The owner reads the four lines and the Turn before `02_SCRIPT.md` is started.
