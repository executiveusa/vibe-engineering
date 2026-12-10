---
name: faceless-channel
description: Runs an agent-operated faceless YouTube channel for any brand, business or nonprofit. Takes episode scripts plus owned or licensed music and produces long-form video, vertical Shorts and bilingual (EN/ES or any language pair) subtitle and caption tracks, blocks upload unless every track has a rights record, then uploads PRIVATE with AI-disclosure and made-for-kids flags set. CLI is `fce` (translate, check, render, upload, run).
---

# Faceless channel (fce)

One engine, many brands. The brand is a folder (`brand.yaml`, `licenses.yaml`, `episodes/`, `assets/`). The engine never changes per brand.

## Quick start

```bash
cd skills/video/faceless-channel
pip install -e '.[dev]'                # needs ffmpeg on PATH
fce samples --brand brands/example     # placeholder art + owned test tone
fce run --brand brands/example --episode brands/example/episodes/ep001.yaml --dry-run --offline
python3 -m pytest -q                   # 13 tests
```

Full commands, QA codes and the orchestrator contract: `README.md`, `AGENTS.md`.

## Rules for any agent using this skill

1. **Real brands stay out of this public repo.** Keep rights ledgers, scripts, deal terms and channel ids in a private folder or private repo and pass it with `--brand /path/to/brand`. `brands/example/` is the only brand committed here.
2. **Rights gate first.** `fce check` must pass (every track in `licenses.yaml`, license not expired, attribution present when required) before `upload`. Do not edit the gate to get past it.
3. **Uploads are private.** A human flips a video public. Never change `default_privacy` on someone's behalf.
4. **Credentials come from the environment** (`ANTHROPIC_API_KEY` or `ant auth login`, `ELEVENLABS_API_KEY`, YouTube OAuth token files). Never commit them; `.gitignore` already excludes `.env`, `client_secret*.json`, `token*.json`.
5. **Translation needs a key**; `--offline` uses the languages already in the episode file.
6. **Music**: only `owned_original`, `commissioned`, `direct_license`, `creator_music`, `audio_library`. Unlicensed songs are not a supported source.
