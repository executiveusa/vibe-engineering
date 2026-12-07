---
name: cinematic-video-studio
description: Full open-source 2026 master-film editing & finishing suite: multi-track NLE (MLT melt), OpenTimelineIO (.otio/.fcpxml/.edl Resolve/Premiere interchange), FFmpeg 10-bit ProRes/H.264 mastering, 3D LUT/film-curve color grading, broadcast audio cleanup & -16 LUFS mastering (noisereduce, pedalboard, sox, pyloudnorm), faster-whisper + pysubs2 bilingual subtitles, Hyperframes 60fps title cards, and visual QA.
---

# Cinematic Video Studio (Portable Open-Source Master-Film Suite)

A studio-grade, CLI-native documentary & feature-finishing pipeline that any agent can bootstrap on a local machine or cloud VM in one command.

## One-Command Bootstrap (Linux / Cloud VM / macOS)

```bash
bash skills/cinematic-video-studio/scripts/install-studio.sh
```

## Full Open-Source Mastering Stack

| Pillar | Tools | Purpose |
| --- | --- | --- |
| **Multi-Track NLE & Interchange** | `melt` (MLT Framework), `opentimelineio` (ASWF/Pixar), `frei0r-plugins` | Multi-track XML timelines, J/L-cut crossfades, Resolve/Premiere/FCP `.otio`/`.fcpxml`/`.edl` export |
| **Editing, Color & Mastering** | `ffmpeg`, `ffprobe`, `scenedetect`, `cv2` (OpenCV) | Frame-accurate cuts, seamless B-roll cutaway patching, 3D `.cube` LUT (`lut3d`), film curves, 10-bit ProRes 422 HQ & web H.264 High@4.1 (`+faststart`) |
| **Broadcast Audio Finishing** | `noisereduce`, `pedalboard` (Spotify C++ DSP), `sox`, `soundfile`, `pyloudnorm` | Spectral noise reduction for field/gym dialogue, HPF/compressor/limiter, verified `-16 LUFS` / `-2 dBTP` EBU R128 mastering |
| **Bilingual Subtitles & Speech** | `faster-whisper`, `pysubs2` | Word-level millisecond timestamps, EN/ES `.srt`/`.vtt`/`.ass` generation, exact time-shifting & styling |
| **Motion Graphics & QA** | `playwright`/Chromium HTML-to-60fps, `PIL` (Pillow), `convert` (ImageMagick) | Black-screen serif title cards (`?render=1`), discreet bilingual date markers, animated end slates, visual QA contact sheets |

---

## Standard Master-Film Recipes

### 1. Frame-Accurate B-Roll Cutaway Patch (Keep Original Audio)
```bash
ffmpeg -y -i master.mp4 -ss 445 -t 7 -i broll.mp4 \
  -filter_complex "[1:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,setsar=1,setpts=PTS+69.5/TB[br];[0:v][br]overlay=enable='between(t,69.5,76.5)':eof_action=pass[v]" \
  -map "[v]" -map 0:a -c:v libx264 -profile:v high -level 4.1 -crf 18 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart patched.mp4
```

### 2. Multi-Track NLE Assembly (`melt` + `opentimelineio`)
- Use `melt` for multi-track compositing, dissolves, and keyframed motion.
- Use `opentimelineio` to export `.otio`, `.fcpxml`, or `.edl` so any timeline can be opened directly in DaVinci Resolve or Premiere Pro.

### 3. Field Dialogue Cleanup & Broadcast Mastering (`noisereduce` + `pedalboard` + `-16 LUFS`)
- Run spectral noise reduction (`noisereduce`) on outdoor/gym dialogue, then HPF (80 Hz) + gentle compression + `-2 dBTP` true-peak limiter (`pedalboard`), and verify `-16 LUFS` integrated loudness with FFmpeg `loudnorm`.

### 4. Festival Master (10-bit ProRes 422 HQ) & Web Master (H.264 High@4.1)
```bash
# Festival / Archive Master
ffmpeg -i timeline.mp4 -c:v prores_ks -profile:v 3 -pix_fmt yuv422p10le -c:a pcm_s24le MASTER_PRORES422HQ.mov
# Web Streaming Master
ffmpeg -i timeline.mp4 -c:v libx264 -profile:v high -level 4.1 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart FINAL_WEB.mp4
```

### 5. Mandatory Visual QA Contact Sheet (Before Delivery)
Never ship a render without visually inspecting frames at every cut point, title card, and B-roll insert:
```bash
ffmpeg -y -ss 00:01:08 -to 00:01:18 -i FINAL_WEB.mp4 -vf "fps=1,scale=360:-1,tile=5x2" -frames:v 1 qa_contact_sheet.jpg
```
