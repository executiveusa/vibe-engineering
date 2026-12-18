# Studio workspace contract

Unit of work: **one episode**, in `episodes/<ep_id>/`. Job folders (`00_` to `12_`) are stable contracts; they do not hold episode output.

ICM form: a pipeline (job folders) that emits into a record library (`episodes/`). Rules come from the `icm-architect` skill (`../.claude/skills/icm-architect/`).

## Loading rule for every contract

- **Working (this run):** any path under `episodes/<ep_id>/`.
- **Reference (every run):** every other path a contract names. Read only the sections it names.
- **Do NOT load:** other job folders' contracts, other episodes, whole `_doctrine/` files, or `docs/drive-import/` beyond the files the contract names. Target 2k to 8k tokens per step.
- **Human check:** each contract ends with exactly one. The next step reads whatever the human left in the file.
- **Status:** never hand-edit. Run `python3 scripts/studio_status.py`; it rewrites `_index/status.md` from what exists.

## Source authority order

When two sources disagree, the higher one wins. Record the conflict in the episode's `DECISIONS.md` and in `12_production_tracker/TRACKER.md`. Do not silently pick.

| Rank | Source | Path | Notes |
|---|---|---|---|
| 1 | Owner (Bambu) decision, written in this repo or in the thread that asked for the work | PR comments, `DECISIONS.md` entries marked `OWNER` | Newest owner decision wins |
| 2 | Constitution | `EMERALD_TABLETS.md`, `EMERALD_TABLETS_AMENDMENT_01.md` | Amendment wins over the original |
| 3 | Locked story rules | `docs/story/NARRATOR-CANON.md`, `docs/story/PAULI-GRAVITY-AND-MISSION-CELL-CANON.md` | Both marked `LOCKED SHARED STORY RULE` |
| 4 | Archive transcripts (Bambu's own words in chats) | `docs/drive-import/**/transcripts.md`, `docs/drive-import/02_shared/**/chats/*.md` | Bambu's "You said" lines outrank the ChatGPT answers in the same file |
| 5 | Character config and registry | `assets/<id>/CHARACTER_CONFIG.json`, `assets/registry.json` | |
| 6 | Wiki pages | `wiki/<id>.md` | All marked pending approval; use as an index, not as proof |
| 7 | Doctrine (how to work, not what is canon) | `_doctrine/BAYON-v1.0.0.md`, `_doctrine/DIGITAL-PRINCIPLES-v1.1.0.md`, `_doctrine/TASTE-RESEARCH-DIRECTOR-v2.0.0.md`, `_doctrine/TASTESKILL-2.5.1-SECTION5-CHECKLIST.md` | Governs craft and conduct |
| 8 | Secondary, labeled | Ink Noir style bible v0 (Claude Doc, https://claude.ai/artifact/7Tz8HjU52KP2vAJUPw8D3a) | Records owner style decisions of 2026-11-22; quote as "secondary" |

ChatGPT's answers inside a transcript are **proposals**, not canon, unless Bambu accepted them in a later turn. When citing, say which: `Bambu said` or `ChatGPT proposed`.

## Citation format

`docs/drive-import/<path>:<line>` for archive claims. Example: `docs/drive-import/02_shared/world_and_scenes/chats/movie-scene-description_693650b5.md:9`.

## Images

The 169 archive images (about 391 MB) are not in the repo. `docs/drive-import/INDEX.md` links each one in Google Drive. The links need a signed-in Google account; an agent in a cloud sandbox cannot open them. Say so when you could not look, and never describe an image you did not see.

## Evidence stages (Amendment 01, section 6)

`PROPOSED -> BUILT -> TESTED -> VERIFIED -> ADOPTED -> VALUABLE`. Every file in `episodes/` carries one stage in its header. Never claim a later stage than the evidence shows. A script draft is `PROPOSED`. A rendered shot that a human watched is `VERIFIED`.

## Beads

`docs/BEADS_POLICY.md` makes Beads (`bd`) mandatory. Each episode stage maps to one Bead. Until `bd` is installed and `.beads/` exists, the tracker lists the `bd create` commands to run and commits use `BEAD-PENDING`. This is a known gap, not a waiver.

## Commit format

`[SYNTHIA][<BEAD-ID>] type: what | LP# | why` (EMERALD_TABLETS Part VI). No co-author trailers (owner rule).
