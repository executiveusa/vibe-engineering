# BAYON Documentary & Reel Production Workflow (Hardened)

Every agent creating a **16:9 presentation film** or **9:16 vertical social reel** MUST follow this 6-stage hardened workflow. Zero AI slop, zero shaky `zoompan`, zero unverified claims.

## 6-Stage Production Pipeline

1. **Smart Shot & Soundbite Discovery (`faster-whisper` + `scenedetect` + Visual Contact Sheet):**
   - Transcribe raw video with `faster-whisper` (via `soundfile.read()` for reliability) to locate the 2–4 strongest, on-topic human soundbites.
   - Pull a 1–2 fps timestamped contact sheet of candidate clips and **inspect every frame visually** before cutting.
   - **Hard Safeguarding & Truth Filter:** Reject any frame with unconsented minors, smoking/paraphernalia, or off-topic clutter. Never mix locations/dates falsely.
2. **Audio Spine First (Voiceover-Led Rhythm):**
   - Lock the spoken narrative arc first (Opening Hook → Concrete Proof → Community/Human Heart → Next Step).
   - Clean field dialogue (`highpass=f=80`, optional `noisereduce` / `pedalboard`), preserve authentic human voice.
3. **Sub-Pixel Ken Burns & Smart Camera Movement ([`ken-burns.sh`](scripts/ken-burns.sh) / [`make-reel.sh`](scripts/make-reel.sh)):**
   - Never use raw FFmpeg `zoompan` on 1080p stills (causes integer-pixel shake).
   - Alternate sub-pixel `INTER_CUBIC` camera moves (`push-in` → `pan-left` → `pull-out` → `diagonal` → `pan-right`) with smooth cosine ease-in-out so every archival photo breathes like a motorized cinema slider.
   - For portrait diagonal, declare the protected subject rectangle in source pixels (`x1,y1,x2,y2`, top left to bottom right) after inspecting the source. Example: `bash scripts/make-reel.sh still.png clip.mp4 5 diagonal 9:16 497,497,944,944` from the studio folder. The renderer limits the zoom and camera travel to retain the whole rectangle with padding. If it rejects the shot, reframe or use another still; inspect the opening, middle and end even when it succeeds.
4. **BAYON Pacing & Title Cards:**
   - Use pure-black (`#000000`) serif chapter/date cards only when shifting time or place — never stack competing date bars over subtitles.
   - Use smooth `0.35s`–`0.5s` dissolves and J-cuts (voice enters before picture) so transitions never feel jumpy.
5. **Broadcast Audio & Bilingual Subtitles:**
   - Master final audio to **`-16 LUFS` integrated / `≤ -2.0 dBTP` true peak / `≤ 11 LU` LRA**.
   - Burn crisp bilingual EN/ES subtitles (English above Spanish) when delivering public documentary reels.
6. **Mandatory Visual QA Gate (Before Delivery):**
   - Run `ffprobe` (confirm `profile=High`, `pix_fmt=yuv420p`, zero NAL errors) AND inspect a timestamped QA contact sheet of the final export before handing off to the owner.
