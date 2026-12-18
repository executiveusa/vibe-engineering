# Character consistency method (Ink Noir)

Stage: `PROPOSED`. Fits `05_art_direction/STYLE_BIBLE.md` v0.1. Model IDs point to `../_reference/MODEL_CATALOG.md`.

The goal: a character looks like the same drawing in shot 1 and shot 200, across models, without drifting toward photoreal or toward another studio's character. Ink Noir helps: one solid-black signature silhouette, minimal faces, one pop color. Those three things are what we lock. Everything else may wobble like a hand drawing does.

## The five anchors

Every character that appears on screen carries these five, in this order of strength. A shot that breaks anchor 1 or 2 is rejected without discussion.

| # | Anchor | What it is | Where it lives |
|---|---|---|---|
| 1 | Silhouette | one sentence plus a solid-black cutout that reads at 64 px | `characters/<id>/CANON.md` "Look", file `silhouette.png` outside git |
| 2 | Pop color | the one color this character owns, hex value | `CANON.md` "Look"; STYLE_BIBLE section 4 table |
| 3 | Reference pack | 1 front, 1 three-quarter, 1 side, 1 back, 1 expression strip, all approved by the owner | storage outside git; paths and hashes in `CANON.md` |
| 4 | Prompt block | the Layer 2 character line, fixed wording, pasted unchanged into every prompt | `CANON.md` "Prompt block" |
| 5 | Trained adapter (optional) | a LoRA on an Apache-2.0 base (I6 Qwen-Image or I7 Z-Image), trained on the reference pack | weights outside git; version, base model and training set hash in `CANON.md` |

## Steps

1. **Design from sources.** `04_character_design/` drafts the silhouette sentence, props and face rule from the archive (`docs/drive-import/characters/<id>/`). Every trait cites a line or carries `GUESS:`.
2. **Explore.** Generate 4 to 8 concepts with I2 (hosted) or I7 (open). Base prompt = STYLE_BIBLE Layer 1 + the draft character line + Layer 7 negatives. Set aspect ratio in the model setting, not the prompt.
3. **Owner picks one.** Human check. The pick becomes the master frame.
4. **Sheet.** Make the reference pack from the master frame with I3 Seedream 5.5 (`/character-sheet` workflow). Reject any view where the silhouette changes or a second color appears.
5. **Silhouette test.** Fill the master frame's figure solid black, shrink to 64 px. If you cannot tell who it is next to the rest of the cast, redesign the shape, not the details.
6. **Lock.** Owner approves the pack in `CANON.md` ("Lock" section). From here the look is locked (archive rule, `capitan_cubano/context/transcripts.md:293`).
7. **Adapter (when the character appears in 3+ episodes).** Train a LoRA on the locked pack, 20 to 40 images (pack views plus approved shots). Test with 10 fixed prompts and fixed seeds; keep the adapter only if 9 of 10 pass the anchor check below.
8. **Every shot.** Key frame first (still), then motion. The key frame always gets: the reference pack (2 to 4 views that match the camera angle), the location anchor from `07_background_layout/`, and the unchanged prompt block. Motion models (V1, V3, V4) get the approved key frame as the start frame; never generate a character from text alone inside a video model.
9. **Carry forward.** When a shot comes out right, save its frame as an extra reference for the next shot in the same scene (Higgsfield's own advice for Popcorn: references do not persist between generations, S3).

## Anchor check (used by 08 and 11)

Score each shot 0 or 1 on each line. Any 0 on lines 1 to 3 means re-do.

1. Silhouette matches the 64 px cutout.
2. Only the owned pop color appears (or none, if this shot's pop belongs to something else).
3. No photoreal skin, pores or lens look; Ink Noir line and wash only.
4. Props match the pack (count, side, size).
5. Face follows the face rule (dot or almond eyes, few lines).
6. Proportions: small head, long limbs, big hands.

Three failed attempts on the same shot: stop and escalate (08 rule 4).

## Pauli

Pauli has no reference pack, no adapter and no master frame. See `../characters/CONTEXT.md`, "Pauli hard rule". Any model output that contains a figure the prompt calls Pauli is deleted, not stored.
