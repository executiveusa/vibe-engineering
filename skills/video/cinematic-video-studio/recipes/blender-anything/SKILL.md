---
name: blender-anything
description: Rebuild a real room, desk, storefront or courtyard in Blender from a phone video, at real scale, with the camera path and light matched and every size labelled measured, estimated or guessed. Use when a shot needs the same place to stay identical across camera moves, or a CG element must line up with real footage. Loads on demand from Cinematic Video Studio; installs nothing on discovery.
---

# Blender Anything (phone video to Blender)

A pointer to [TiElixir/blender-anything](https://github.com/TiElixir/blender-anything) (MIT). Nothing is vendored here. Load this only when a job needs a real place rebuilt.

## When to use it

- You want several shots of one real place and it must not change between them.
- You want a CG character, prop or product to sit correctly in real footage.
- You want room or object measurements from a video.

Not for trees, terrain, water, crowds, mirrors or glass walls.

## Fetch only when needed (pinned)

```bash
git clone https://github.com/TiElixir/blender-anything.git .tools/blender-anything
git -C .tools/blender-anything checkout 04adc9f1490c1af231711d3dea0bd6f707900f00
```

Then read `.tools/blender-anything/skills/blender-anything/SKILL.md` and follow it. That file is the method; do not work from this summary.

Needs Blender 5 (the studio installer may give an older distro Blender, so check `blender --version`), ffmpeg, and Python 3.10+ with `numpy`, `scipy`, `pillow` in a project `.venv`.

## Shot workflow in the studio

1. Film the place on a phone: walk, do not just turn, and include one thing of known size.
2. Run the upstream steps: frames, marks, solve, build, light, compare.
3. Render your new camera moves from the `.blend`.
4. Use those renders as the shot, or as reference frames for a video model. The video model step is separate, is not part of this tool, and can still drift, so compare its output with the render.

## Cost and rules

- The tool is free and runs locally. The agent's own model usage is the cost; upstream says a detailed room can take an hour or more.
- Paid video generation still follows the W8 cost gate and the owner's yes.
- A video of a home is private. Keep footage, frames and renders out of this repository; the agent's model provider sees the frames it looks at.
