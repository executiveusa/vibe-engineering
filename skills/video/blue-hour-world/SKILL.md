---
name: blue-hour-world
description: Build an interactive neon night-time city or world scene in the cinematic "blue hour" game look, with Yappyverse characters and signs, as a browser scene and short MP4. Use for Yappyverse worlds, districts, establishing shots, interactive scenes, or when a reference shows a glowing city at dusk.
---

# Blue hour world

The look: a city just after sunset, warm lights against a deep blue sky, seen with a slow camera. People call it "AAA game graphics" or "cinematic night city".

Read [provenance](PROVENANCE.md) first. No account, model key or paid service is needed for the template.

## What makes the look

1. Sky: thin orange horizon, deep blue above. Never pure black.
2. Two light colors: warm windows and lamps against cool sky. One or two neon accents, not ten.
3. Glow (bloom) only on light sources, with filmic tone mapping.
4. Depth in three layers: something near (rail, palm), the street, a far landmark with haze.
5. Life: moving traffic. Camera moves slowly and in one direction.
6. Signs drawn as real text, so names are spelled right.

## Make a scene (default, free)

1. Copy `template/` into the project's private work folder. Put approved art in its `art/` folder.
2. Serve the folder (`python3 -m http.server`) and open `index.html?sign=PAULI%27S%20PLACE&art=art/one.png,art/two.png`. Drag to look, switch shots with the buttons, click a screen to walk up to it.
3. For a clip, from a scratch folder with `npm i puppeteer-core` and ffmpeg installed:

   ```sh
   node /path/to/blue-hour-world/capture.mjs /path/to/scene-copy clip.mp4 "sign=NAME&art=art/one.png"
   ```

4. Change the world in `scene.js`: the seed, signs, landmarks, screens and the two entries in `shots`.

The template is stylized and light enough for a phone or a headless render. It is not photoreal.

## Fight video

For a 40 second vertical fight video set in Las Vegas 2056 (fight card, city, ring, knockout, bilingual captions), follow [fight-video/RECIPE.md](fight-video/RECIPE.md). It uses `?preset=vegas` in the template.

## When it needs to look more real

| Need                               | Route                                                                                                                                                                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Better buildings and props         | Blender, driven by an agent through MCP for Blender on the same computer. It runs Python inside Blender, so use an isolated project and set `DISABLE_TELEMETRY=true`. Export GLB and load it in the template. Textures and skies from Poly Haven (CC0). |
| A bounded 3D prop without Blender  | [Bob local 3D](../bob/SKILL.md)                                                                                                                                                                                                                         |
| A playable game, open source       | Godot, importing the same GLB files                                                                                                                                                                                                                     |
| A Unity build                      | Unity Personal with MCP for Unity. Needs the Unity editor and sign-in on the owner's computer, and the owner's check of Unity's license limit. Use HDRP or URP with emissive materials, bloom, baked light probes and fog.                              |
| Photoreal footage, not interactive | A video model, after [gray-box animatic](../graybox-animatic/SKILL.md). It costs money: quote first and wait for the owner's yes.                                                                                                                       |

Clips labeled as engine renders may be video-model output. Ask for project files or a screen recording of the editor before believing the method.

## Yappyverse rules

- Character and place facts come from the private `executiveusa/YAPPYVERSE-FACTORY` repo (`studio/CLAUDE.md`, then the character's `CANON.md`). Do not invent canon.
- Character art and private story material stay out of this public repository and out of any public link until the owner says yes.
- No real casino, hotel or brand names or logos. The Yappyverse has its own.

## Done when

- You looked at a frame from each shot: names spelled right, hero art visible, nothing important hidden.
- The page was opened in a browser with no console errors, and drag, shot buttons and screen click work.
- The output is private and nothing was spent.
