---
id: <archive folder name>
display_name: <name>
stage: PROPOSED            # PROPOSED -> BUILT -> TESTED -> VERIFIED -> ADOPTED (Amendment 01, section 6)
look_lock: none            # none | locked YYYY-MM-DD by owner
voice_lock: none           # none | locked YYYY-MM-DD by owner
sources:
  - docs/drive-import/characters/<id>/CHARACTER.md
  - docs/drive-import/characters/<id>/context/transcripts.md
---

# <Display name>: canon sheet

Every row cites a source path with a line number, or starts with `GUESS:`. Bambu's words outrank ChatGPT's proposals in the same transcript (`studio/CONTEXT.md`).

## Identity

| Field | Value | Source |
|---|---|---|
| One-line pitch | | |
| Species / form | | |
| Age range | | |
| Home (place, year) | | |
| Group or crew | | |
| Role in the Yappyverse (lead, recurring, guest, narrator) | | |

## Look (locked by owner)

| Field | Value | Source |
|---|---|---|
| Silhouette sentence (reads at 64 px) | | |
| Proportions | | |
| Face rule | | |
| Props (count, side) | | |
| Pop color (one hex) | | |
| Base tone they usually appear in | gray / amber-sepia | |
| Never draw (marks, lookalikes to avoid) | | |

## Prompt block

Paste unchanged into every prompt (STYLE_BIBLE Layer 2).

```text
<fixed character line>
```

## Reference pack

| View | File (outside git) | sha256 | Approved |
|---|---|---|---|
| front | | | |
| three-quarter | | | |
| side | | | |
| back | | | |
| expressions | | | |
| silhouette 64 px | | | |
| adapter (LoRA, base model, version) | | | |

## Voice (locked by owner)

| Field | Value | Source |
|---|---|---|
| Sounds like (a type, never a named actor) | | |
| Pace and texture | | |
| Languages (and Spanish variety) | | |
| Words they use | | |
| Words they never use | | |
| Sample line | | |
| Provider and voice id (id only, never a key) | | |

## Inside

| Field | Value | Source |
|---|---|---|
| Want (what they chase) | | |
| Need (what they actually lack) | | |
| Fear | | |
| Moral they carry (what their choices teach) | | |
| Contradiction (what makes them surprising) | | |
| Relationships (id: how) | | |
| Motif (music) | | |

## Secrets and reveal schedule

| Secret | Who knows in-world | Audience may learn after | Planted (clue ids) | Source |
|---|---|---|---|---|
| | | | | |

Connection to Pauli is a secret by default (NARRATOR-CANON "Character reveal rule").

## Arc

| Season / episodes | Starts as | Ends as | Turning choice |
|---|---|---|---|
| | | | |

## What the audience knows

Updated only after an episode is published. One row per episode.

| After episode | They know | They think they know (but it is wrong) | They want to know |
|---|---|---|---|
| (none yet) | | | |

## Open items

- 

## Lock

Owner writes one line per lock: `LOOK locked YYYY-MM-DD by Bambu` / `VOICE locked YYYY-MM-DD by Bambu`.
