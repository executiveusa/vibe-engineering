# Video skills — one area

Every video skill lives under `skills/video/`. Owner order, Dec 10, 2026: "make sure all video skills are together in one area of the skills list."

## In this area

| Path                                                                                                           | What it is                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cinematic-video-studio/`                                                                                      | The studio: open-source film/animation/finishing suite (Blender, Manim, MLT, FFmpeg, -16 LUFS audio, bilingual subs, GPU i2v bridge). Install: `cinematic-video-studio/scripts/install-studio.sh`, prove: `scripts/walk-test.sh`.                                                                          |
| [`bob/`](bob/SKILL.md)                                                                                         | Optional local CPU modeling, GLB export and render proofs for titles, props and 3D assets, with HyperFrames and Hermes-laptop guides. No binary or paid provider is bundled.                                                                                                                               |
| `peakcut/`                                                                                                     | Rapid-content cutter under the flywheel: long video (talk, podcast, stream, launch) into captioned 9:16 clips. Pointer note to the owner's private PeakCut instance (MIT upstream, see its PROVENANCE.md); nothing posts without his yes.                                                                  |
| `faceless-channel/`                                                                                            | Agent-run faceless YouTube channel engine (`fce`): scripts + licensed music in, bilingual long-form + Shorts + captions out, rights gate before a private upload. Brands are folders; only `brands/example/` lives here, real brands stay private. Prove: `python3 -m pytest -q` (13 tests, needs ffmpeg). |
| `cinematic-video-studio/recipes/vox-explainer/`                                                                | One-prompt Vox-style explainer pipeline (folded MIT upstream, see its PROVENANCE.md; running it spends hosted API credits — owner's word first).                                                                                                                                                           |
| [`blue-hour-world/`](blue-hour-world/SKILL.md)                                                                 | Interactive neon night-time city scenes for Yappyverse worlds: free three.js template, MP4 capture, and routes to Blender, Godot or Unity.                                                                                                                                                                 |
| [`graybox-animatic/`](graybox-animatic/SKILL.md)                                                               | Shot list in, timed gray-box animatic out, drawn by a small Rust engine on fframes (MIT). No credits. Also fixes one wrong color in a finished clip. Use it before any paid video generation.                                                                                                              |
| [`cinematic-bible/`](cinematic-bible/SKILL.md)                                                                 | Pointer to the Cinematic Bible by @DavoCreates (424 shot, angle, lens, light and camera techniques) in the owner's private Drive. For planning shot lists; its entries are not copied here.                                                                                                                |
| [`cinematic-video-studio/recipes/blender-anything/`](cinematic-video-studio/recipes/blender-anything/SKILL.md) | Pointer to Blender Anything (MIT): a phone video of a real place rebuilt in Blender at real scale. Fetched only when needed.                                                                                                                                                                               |

For an original anime short, enter the [Anime Studio recipe](cinematic-video-studio/recipes/anime-studio/SKILL.md) inside Cinematic Video Studio through W8. It is one workflow, not a new studio installation.

For approved briefs that need a shot list before production, use [Animation studio planning](animation-studio/PLANNING.md). It prepares a private handoff without running a renderer.

## Named external recipes (adopted Dec 9, screened live on GitHub)

| Recipe                  | Source                  | Status                                                                        |
| ----------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| subtitles + dubbing     | VideoLingo (Apache-2.0) | adopted                                                                       |
| sound effects           | earshot (MIT)           | adopted                                                                       |
| motion graphics in code | Remotion                | adopted, flag: paid company license at scale                                  |
| animation styles        | lemo-opuscar            | reference only (MIT code; CC BY-NC docs, adapt allowed; never republish docs) |
| OpenMontage             | AGPL-3.0                | excluded (competing studio, would force this repo open)                       |

## Related, not in this area

- Workflow router: `skills/workflows/w8-media-gen/` (images, video, audio intake).
- NOMADIC vertical-shorts pipeline and locked style: `executiveusa/animo-bambu-caelo` under `video/nomadic/` (personal home repo).
- `skills/reanimate/` clones web animations from references; it is a site skill, not film production.

Rule: a new video skill goes here or it does not ship.
