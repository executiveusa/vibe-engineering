# Provenance

## Method

- Source: Samin Yasar, [Claude Opus 5.6 + Rust](https://www.youtube.com/watch?v=Igml1iFR98M), published 2026-12-22. Read 2026-12-27 through its published English transcript. The picture was not viewed.
- Taken from it: rehearse with gray boxes before spending credits; send timed beats and stills to the video model rather than the rehearsal clip; fix one color in post instead of generating again.
- Not taken: the tutorial's free kit (not downloaded, no license seen), its prompts, and its imitation of a named studio's style. All text, code and examples here are original.

## Engine

- [fframes](https://github.com/dmtrKovalenko/fframes) 1.5.0 from crates.io, pinned, MIT, Copyright (c) 2025-2026 Dmitriy Kovalenko. A dependency, not vendored.
- Font: DM Sans Medium, SIL Open Font License 1.1, text in `engine/DMSans-OFL.txt`.
- The build turns on fframes' `libav-agree-gpl` feature and links x264, so a **compiled binary falls under the GPL**. Videos it makes do not. Ship source, not binaries, or drop the `h264` and `libav-agree-gpl` features first.
- The first build downloads crates and an FFmpeg build. Rendering needs no network, account or key.

## Receipt, 2026-12-27, Ubuntu 24.04 x86-64, 4 cores

- First link failed: the prebuilt FFmpeg wanted x264 163, Ubuntu 24.04 ships 164. Building with `FFMPEG_FORCE_BUILD=1` took 9 min 8 s and worked.
- 4 unit tests passed. A 15 s, 360-frame 1080x1920 plan rendered in 3.4 s. A scratch voice placed at 12 s was heard from 12 to 14 s.
- The three color fixes were run on one synthetic clip: target colors changed as described and the audio stream hash was identical. Not yet tried on real generated footage.
- macOS and Windows were not tested.

Rollback: revert the commit that added this folder. It also removes the W8 pointer, the registry entry and its routing test.
