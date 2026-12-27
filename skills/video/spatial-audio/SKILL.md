---
name: spatial-audio
description: Build one local 3D sound scene from cleared mono stems; export binaural headphone, 5.1, AmbiX first-order and game object assets for BARS, film, VR and games. Run only when explicitly requested.
---

# Spatial Audio Studio

Read [provenance](PROVENANCE.md), then use the existing W8 media route and cinematic studio finishing. One scene, different delivery formats. No provider credits, uploads, installs or publishing are implied.

1. Establish approved picture/scene, source rights, timing, target playback hardware, and budget. Keep dialogue, effects, ambience and music separate. For moving sounds, create mono stems and position keyframes; do not pretend a flattened stereo mix contains recoverable objects.
2. Prepare a scene manifest using the [format and test commands](SCENE.md). Inspect the local Python, NumPy, FFmpeg and operator-approved SOFA HRTF file. Do not auto-install dependencies or fetch sound libraries. Save outputs outside the skill directory.
3. Render using `scripts/render.py`. Each target keeps the same duration and independent source assets:
   - **Regular film/shorts:** binaural stereo, a fixed-listener HRTF approximation; use headphones. Finish and measure loudness per existing cinematic studio rules before distribution.
   - **5.1:** discrete FL, FR, FC, LFE, BL, BR. Elevation is folded into the horizontal plane; this fixture has no dedicated LFE effects. Do not call it Atmos.
   - **360 VR:** four-channel first-order AmbiX (ACN/SN3D W,Y,Z,X), 48 kHz. WAV is a soundfield master, not a tagged VR video. Use the target platform's verified metadata and compatible 360° footage; test on a real headset. A flat picture does not become immersive VR.
   - **Interactive games/VR:** retain mono sources + world-position timeline; bind to the existing game engine's listener and positional emitter. Do not bake a headphone mix into a spatial emitter. Preview with Web Audio PannerNode; Steam Audio is the optional Unity/Unreal/native HRTF/occlusion route. Godot provides positional audio; validate the selected HRTF extension separately.
4. Run the local synthetic rehearsal and measure actual channel count/order, duration, clipping/headroom, movement and non-silent output. Inspect hardware/playback separately. Never claim production or head tracking from a successful file export. Keep the receipt, stems, manifest and hashes with the project evidence and the current Bead.
5. BARS owns sound design, mix, and portable assets. Existing game or VR project owns geometry, listener tracking, runtime integration and release approval. Keep the original creative cut unchanged until explicitly approved.

Use `node scripts/vibe.mjs skill-source spatial-audio` to discover this skill. No automatic render on lookup; no role or runtime changes.
