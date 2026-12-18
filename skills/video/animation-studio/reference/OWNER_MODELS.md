# Owner models (Bambu's own image and video generators)

Stage: `OWNER`. Set 2026-12-10: Bambu generates images and video with his own models. This file is where they are registered. Routing reads it **first**.

## How routing uses this file

1. For any still or moving shot, look here first. If a row has `status: active` and covers the task, use it.
2. Only if no active row covers the task, fall back to `ROUTING.md` and `MODEL_CATALOG.md`.
3. No keys, tokens or endpoints with secrets go in this file. Put the name of the env var that holds the secret; the value lives in the vault (`executiveusa/pauli-sercets-vault-`, Infisical), never in the repo.

## Registry

| id | Name | Kind | Tasks it covers | Where it runs | Secret env var (name only) | Status | Notes |
|---|---|---|---|---|---|---|---|
| O1 | (Bambu to fill) | image | character concept, key frame, location plate | (local / server / hosted) | e.g. `OWNER_IMG_API_KEY` | pending | |
| O2 | (Bambu to fill) | video | locked shot, push-in, gesture | | e.g. `OWNER_VID_API_KEY` | pending | |

## Rules that still apply to owner models

- Pauli is never shown (no face, body, back, side or silhouette): see `studio/characters/CONTEXT.md`.
- Every generation gets a cost line on `12_production_tracker/TRACKER.md` (put `0` if it is free to run).
- Character consistency still follows `04_character_design/CONSISTENCY_METHOD.md` and the locked `CANON.md` sheet.
