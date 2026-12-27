---
name: graybox-animatic
description: Turn a shot list into a timed gray-box animatic, or fix one color in a finished clip, with code and no generation credits. Use before any paid video generation, when shot timing, staging or camera moves need to be seen, or when a finished clip has one wrong color.
---

# Gray-box animatic

Plain boxes stand in for characters, props and sets. The clip shows timing, staging and camera before anyone pays for a video model. A 15 second plan at 1080x1920 rendered in 3.4 seconds on a 4-core machine.

Read [provenance](PROVENANCE.md) before the first build. Nothing here installs or runs on discovery.

| Need                                                    | Route                                                                                                                                  |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| See timing, staging and camera before paying for motion | This skill, "Make an animatic"                                                                                                         |
| One wrong color in a clip that is otherwise good        | This skill, "Fix one color"                                                                                                            |
| Motion graphics or a whole film drawn in code           | Upstream [fframes skill](https://github.com/dmtrKovalenko/fframes/tree/main/skills/fframes-video). This engine draws boxes on purpose. |
| Shot list does not exist yet                            | [Animation studio planning](../animation-studio/PLANNING.md) first                                                                     |
| 3D sets, finishing, loudness                            | [Cinematic Video Studio](../cinematic-video-studio/SKILL.md)                                                                           |

## Build once

Needs Rust and, on Debian or Ubuntu: `apt-get install -y nasm ninja-build pkg-config clang libclang-dev libx264-dev`.

```sh
cd skills/video/graybox-animatic/engine
export CARGO_TARGET_DIR="$HOME/.cache/graybox"   # keeps build files out of the repo
cargo build --release
G="$CARGO_TARGET_DIR/release/graybox"
```

If linking stops at `undefined symbol: x264_encoder_open_NNN`, the downloaded FFmpeg was built for another x264 version. Compile it instead (about 9 minutes, once):

```sh
export FFMPEG_FORCE_BUILD=1
cargo clean --release -p ffmpeg-sys-fframes && cargo build --release
```

## Make an animatic

1. Copy [examples/courier.json](examples/courier.json) into the project. One entry per shot, in shot-list order, with the shot list's own ids and seconds.
2. Set `rules` from the project's style law: shot length, total runtime, how many boxes may carry the pop color, words that may never be shown. A plan that breaks a rule renders nothing and lists every problem.
3. Look before you render, then render:

   ```sh
   $G --shots shots.json strip -n 12 -o strip.png     # contact sheet: open it and look
   $G --shots shots.json inspect                      # clipped text, missing fonts
   $G --shots shots.json --beats beats.md render -o animatic.mp4
   ```

4. Change the plan, not the video. Retime a shot by editing its numbers and render again.
5. When the timing is right, hand on `beats.md`. It lists what happens in each shot and at which second.

### Plan format

- `format`: `9:16` (1080x1920) or `16:9` (1920x1080), 24 fps.
- `x`, `y`: center of the box, percent of the frame. `w`, `h`: percent of the frame **width**, so equal numbers make a square. Boxes later in the list are drawn in front.
- `tone`: `paper`, `light`, `mid`, `dark`, `ink`, or `pop` (the shot's one accent color). Define your own tones under `bases`; `gray` is built in.
- `label` names a box for the crew. `text` is what the audience would read, such as a sign.
- `moves`: `at: [start, end]` in seconds of the shot, plus the values to reach (`x`, `y`, `w`, `h`, `rot`, `opacity`). `ease`: `linear`, `in`, `out`, `in_out`. `what` goes into the beat list.
- `camera`: `from` and optional `to`, each `{x, y, zoom}`. No `to` means locked.
- `audio_dir` and per-shot `audio: [{file, at, gain_db, voice}]` place scratch voice and temp sound. Voice lowers the other sounds.
- `--clean` hides labels, notes and the slate.

## Hand-off to a video model

Send the beat list and the approved still references. Do not send the gray-box clip by default: in the source tutorial the model kept the blocky 3D look when it was given the rehearsal clip, and a text-plus-photos prompt fixed it. Expect the model to follow the idea of a shot, not its exact timing; cut to the animatic afterwards.

An approved animatic is not permission to spend. Paid generation keeps its own gate.

## Fix one color

For a finished clip that is right except for one color. FFmpeg alone does it, and the sound is copied untouched.

```sh
KEEP="-c:v libx264 -crf 16 -pix_fmt yuv420p -c:a copy"
# orange to blue, brightness roughly kept
ffmpeg -i in.mp4 -vf "format=gbrp,huesaturation=hue=-170:colors=y:strength=2" $KEEP out.mp4
# remove one color, only between seconds 1 and 3
ffmpeg -i in.mp4 -vf "format=gbrp,huesaturation=saturation=-1:colors=y:strength=3:enable='between(t,1,3)'" $KEEP out.mp4
# keep reds, turn every other color gray
ffmpeg -i in.mp4 -vf "format=gbrp,huesaturation=saturation=-1:colors=y+g+c+b+m:strength=3" $KEEP out.mp4
```

`colors` takes `r y g c b m`; orange sits in `y`. The filter acts on a color everywhere in the frame, so it fails when the wanted and unwanted objects share a color family. Then mask the area or make a new take. Compare frames from the start, middle and end before you accept it, and keep the original file.

## Done when

- The contact sheet tells the story with the sound off.
- Runtime matches the script target and `inspect` findings are fixed or explained.
- A person has watched the clip. The builder does not approve it.
