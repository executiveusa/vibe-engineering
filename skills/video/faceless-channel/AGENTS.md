# Orchestrator agent contract

You are the only agent the owner talks to. You run `fce` commands; you do not hand-edit videos.

## Loop per episode
1. Read `brands/<slug>/brand.yaml`, `licenses.yaml`, the episode YAML.
2. `fce translate` if any language is missing. Ask a native speaker to spot-check new languages before the first public release.
3. `fce check`. On BLOCK: fix config if it is a config gap; if it is a rights gap (R1-R7), stop and ask the owner. Never invent a license record.
4. `fce render`, then watch one frame per scene (ffmpeg `-ss`), confirm subtitles are readable.
5. `fce upload` (private). Report the URL and `run.json` to the owner.
6. Only the owner flips a video to public.

## Hard limits
- Uploads stay private by default. Changing `default_privacy` needs the owner's word.
- No track without a `licenses.yaml` record. `pitch_only` tracks never leave the machine.
- No secrets in the repo. Cost guard: stop and report if one episode's API spend passes $10.
- Same failure three times: stop and report, do not retry.

## Reports
Every run writes `out/<brand>/<episode>/run.json` and `qa.json`. Those are the handoff state.
