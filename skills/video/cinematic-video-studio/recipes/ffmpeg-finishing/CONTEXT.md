# Local FFmpeg Finishing

This process handles the transition from a local edit to a measured social delivery. It dovetails with existing NLE workflows and does not replace highlight selection or subject safe motion editing.

## Inputs
* `input/edit.mov`: The approved master edit.
* `input/captions.srt`: Optional local caption file.
* Root studio rules and destination specifications.

## Process
1. Analyze the source using `ffprobe` and generate a separate SHA-256 digest of the entire file.
2. Select platform targets based on current official guidance. Inspect platform UI safe-zones to ensure captions and subjects are not obscured.
3. Create a dry-run plan before executing the local job.
4. Process the media. Use stream-copy only when appropriate; do not assume precise copy cuts.
5. Preserve approved audio unless an explicit normalization need exists.
6. Measure integrated LUFS and true peak as separate, non-interchangeable metrics.
7. For untrusted media, use patched binaries and a bounded worker.
8. Follow the studio rule: do not change the broadcast master just to meet a social export target.
9. Treat optional speech transcription as a separate task from caption delivery.

## Outputs
Files are written to a directory separate from originals.
* `output/delivery.mp4`
* `output/contact-sheet.png`
* `output/verification.json` (or an explicit failed/blocked receipt).

Example receipt fields:
* Input fingerprint (SHA-256)
* Target date and source date
* Output checks (codec, dimensions, fps, duration, tracks)
* Visual review and failures
* Status: pass/fail/blocked

## Human check
1. Use `ffprobe` to verify output codec, dimensions, frame rate, duration, and tracks.
2. Measure integrated LUFS and true peak separately.
3. Test for black frames, freezes, or drops.
4. Inspect contact sheets for subject and caption placement.
5. Play audio and video to verify sync and intelligibility.
6. Read captions against the approved source.
7. Note: Machine tests do not prove semantic or language QA.
8. Pass only when all required checks pass. Fix or fail closed; never overwrite original files.

## Provenance
Conceptual inspiration from MIT licensed `https://github.com/kajisho5/ffmpeg-skill` and published v4.40.16 `https://github.com/kajisho5/ffmpeg-skill/releases/tag/v4.40.16`. No code or prose copied; no upstream execution claimed.
