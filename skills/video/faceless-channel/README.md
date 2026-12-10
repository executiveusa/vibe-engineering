# faceless-channel-engine

Agent-run pipeline for faceless YouTube channels: story lines + owned/licensed music in, bilingual
long-form video + Shorts + caption tracks out, uploaded **private** after a rights gate passes.
`brands/example/` is the starter brand. Copy it to start any other brand, business or nonprofit.

## Run it

```bash
pip install -e ".[dev]"
fce samples --brand brands/example                       # placeholder art + owned test track
fce run --brand brands/example --episode brands/example/episodes/ep001.yaml --dry-run --offline
pytest -q
```

Output lands in `out/<brand>/<episode>/`: `*.long.mp4` (16:9), `*.<id>.short.mp4` (9:16),
`captions/*.srt`, `qa.json`, `upload.*.json`, `run.json`.

## Stages

| Command | What it does |
|---|---|
| `fce translate` | Fills missing subtitle languages with Claude (`claude-opus-5-5`). Never overwrites human text. |
| `fce check` | Rights + policy gate. Exit 2 on any BLOCK. |
| `fce render` | Optional ElevenLabs voices over the song, then ffmpeg render with dual-language burned-in subtitles. |
| `fce upload` | Re-runs the gate, then uploads via YouTube Data API: private, made-for-kids flag, AI disclosure, localized titles, one caption track per language. `--dry-run` writes the request only. |
| `fce run` | All of the above in order, writes `run.json`. |

## The gate (fce/qa.py)

| Code | Blocks when |
|---|---|
| R1 | Track has no record in `licenses.yaml` |
| R2/R3 | Unknown source, or `pitch_only` (private artist pitch reels never upload) |
| R4 | License expired |
| R5 | Licensed/commissioned track without a contract path |
| R7 | Required attribution missing from description |
| A1/A2 | Track or scene file missing |
| P1/P2 | Audience not set, or synthetic media with no AI disclosure |
| L1 | A subtitle language is incomplete |
| S1 | Short over 3 minutes |
| D1 | Same track + scenes + text as an earlier upload (reused-content risk) |

## Credentials (none live in this repo)

- Claude: `ant auth login` (or set `ANTHROPIC_API_KEY`).
- ElevenLabs (optional): `ELEVENLABS_API_KEY`, plus voice IDs in `brand.yaml`.
- YouTube: Google Cloud project with YouTube Data API v3, OAuth client (Desktop) saved as
  `client_secret.json` (or `FCE_YT_CLIENT_SECRET`). First upload opens a browser sign-in and
  stores `token.json`. Both files are gitignored. Upload quota: about 100 video uploads per day.

## New brand

1. `cp -r brands/example brands/<slug>` and edit `brand.yaml` (audience, languages, disclosure, voices).
2. Put every track in `licenses.yaml` with its source and contract.
3. Write `episodes/*.yaml`: lines with timings, scenes, track, Shorts windows.
4. `fce run ... --dry-run`, review the MP4s, then run without `--dry-run`. Videos land private;
   a human flips them public.

See `AGENTS.md` for how the orchestrator agent drives this.
