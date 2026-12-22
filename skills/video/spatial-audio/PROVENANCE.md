# Provenance

Original local implementation for Vibe Engineering; no third-party source code, HRTF datasets, audio samples, executables or provider keys are bundled. Synthetic demo uses original procedural sound only. A caller supplies a locally approved SOFA file; check its own license and deployment rights. The rehearsal used the system-installed MIT KEMAR normal-pinna dataset through libmysofa; it was not copied into release artifacts.

Reference documentation (consulted 2026-12-22):
- FFmpeg SOFAlizer: https://ffmpeg.org/ffmpeg-filters.html#sofalizer
- Google spatial audio format: https://github.com/google/spatial-media/blob/master/docs/spatial-audio-rfc.md
- Google spatial metadata: https://github.com/google/spatial-media
- IEM plugin suite (optional DAW mastering): https://plugins.iem.at/
- Steam Audio: https://valvesoftware.github.io/steam-audio/
- Godot positional source: https://docs.godotengine.org/en/stable/classes/class_audiostreamplayer3d.html
- Web Audio PannerNode: https://www.w3.org/TR/webaudio/#PannerNode

No official certification or platform playback is claimed. Six virtual HRTF speaker axes are a coarse spatial approximation, not a full personalized HRTF or a certified decoder. No proprietary codec or Dolby branding.
