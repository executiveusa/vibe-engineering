---
name: tars-media
description: Route music, Trail Mixx voice playlist control, YouTube faceless channels, CapCut/FFmpeg/PeakCut/HyperFrames video editing, Yappyverse soundtrack & character voices, Blender MCP / Colab / RunPod GPU jobs, Google Drive media folders, and optional GenFeed batch pipelines through TARS / BARS. Use when the owner asks TARS/BARS to play music, control playlists by voice, edit video, render 3D/GPU media, or manage media assets.
---

# tars-media (TARS / BARS — Head of Music, Video & Yappyverse)

TARS / BARS owns **all music, radio, video editing, faceless YouTube channels, Yappyverse soundtracks/voices, GPU/Blender rendering, and Google Drive media folders** inside the Cascadia Master Octopus. Web/SaaS code stays in CodeDen / Cedar (`:8443`).

## Local Surface Stack (Live Now)

- **Trail Mixx × BARS Voice Music Player:** `http://127.0.0.1:8080/bars`
  - Repo: `C:\Users\execu\.gemini\antigravity\scratch\trail-mixx-source-code\home-radio\dj-player\server.py`
  - Media folder (gitignored): `home-radio\media\` (loaded with all deduplicated MP3s)
  - Control by CLI / agent / OpenSky:
    ```powershell
    python "$env:USERPROFILE\.vibe-voice\bars-music.py" "play krishnamurti lofi"
    python "$env:USERPROFILE\.vibe-voice\bars-music.py" "next"
    python "$env:USERPROFILE\.vibe-voice\bars-music.py" --tracks
    python "$env:USERPROFILE\.vibe-voice\bars-music.py" --status
    ```
- **Local Video Editing:** `capcut-director` MCP (Windows CapCut), `ffmpeg` / `ffplay`, `hyperframes`, `cinematic-video-studio`
- **Server Short-Form Clipping:** `peakcut` (`:8765` on `.209`)
- **Optional Batch Faceless Channel Engine:** `genfeed` (`genfeedai/genfeed.ai`, AGPL-3.0) via MCP/CLI — host off `.209` (e.g. `.212` or RunPod) to protect `.209` RAM.

## Compute & Voice Plug-Ins

- **Local CPU:** FFmpeg, CapCut MCP, Ollama (`qwen3-vl:2b-instruct`), Kokoro-82M TTS (Apache 2.0)
- **Colab GPU:** Antigravity `colab-mcp` (`open_colab_browser_connection`)
- **RunPod GPU + Blender MCP:** Heavy 3D Yappyverse renders, AI music generation, Chatterbox / Qwen3-TTS / Fish Speech character voice cloning
- **Google Drive:** Official Google Drive plugin (`gdrive`) for raw footage, cuts, renders, and brand folders

## Guardrails

- Strictly `DRAFT_ONLY` — never auto-publish to YouTube, TikTok, Instagram, or X without Bambu's explicit approval.
- Never commit MP3/media files into public git repositories (`home-radio/.gitignore` stays enforced).
- All cross-agent orders from Architect ("Dots"), Instinct, OpenSky, or VisionClaw flow through **Rainier Gateway (`.209:8645`) → Hermes Awareness Bus (`graph.sqlite`)**.
