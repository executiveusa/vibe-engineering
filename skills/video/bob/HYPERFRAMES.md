# Bob with HyperFrames

Bob makes the 3D thing. HyperFrames puts it in the video: titles, timing, sound, final MP4.
Bob renders first, HyperFrames only plays the finished clip.

Needs: pinned Bob ([PROVENANCE](PROVENANCE.md)), FFmpeg, Node 22.19 or newer, and HyperFrames `0.10.86` (Apache-2.0).
The first HyperFrames run downloads the package and a headless browser.

## Steps

From an empty working folder, with copies of the two fixtures:

```sh
bob eval --render f.png turntable.pipe        # writes f_0000.png ... f_0047.png, transparent
ffmpeg -framerate 24 -i f_%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 24 -g 12 prop.webm
cp hyperframes-turntable.html index.html
npx -y hyperframes@0.10.86 render -o out.mp4
```

In the composition the clip is a normal timed video:

```html
<video
  id="prop"
  class="clip"
  src="prop.webm"
  data-start="0"
  data-duration="2"
  data-track-index="0"
  muted
  playsinline
></video>
```

## Which handoff

| You want                                  | Use                                                                                                                                                                                                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Bob's ray-traced look (default)           | PNG frames to WebM with alpha, as above                                                                                                                                                                                                                                  |
| A full-frame shot with its own background | `bob eval --render shot.y4m scene.pipe`, then `ffmpeg -i shot.y4m shot.mp4`                                                                                                                                                                                              |
| To move the camera inside HyperFrames     | `bob eval --out prop.glb scene.pipe` and a three.js scene driven by the `hf-seek` event ([HyperFrames frame adapters](https://hyperframes.heygen.com/concepts/frame-adapters)). The browser renderer replaces Bob's ray tracing, so it looks different. Not tested here. |

The fixture loads GSAP from jsDelivr, so the render needs a network connection. Bob itself does not.

## Tested

2027-01-01, Linux x86-64: Bob 2.0 rendered 48 transparent frames with networking removed;
HyperFrames 0.10.86 rendered `out.mp4`, 1080x1080, 60 frames, 2.0 s. One frame was inspected by eye.
