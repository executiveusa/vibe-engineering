# Provenance

Added 2026-12-27 at the owner's request, after an X post that showed a night-time Las Vegas clip captioned "Opus + Blender + Unity, AAA-game graphics": https://x.com/rewind02/status/2137161660527968666

The post shares no prompt, project files or method, and several hotel signs in the clip are not real words. This repo has not verified how that clip was made. The skill recreates the look, not the post's pipeline, and copies none of its footage.

`template/` and `capture.mjs` are original code under this repository's license. No models, textures or art are vendored.

| Outside piece                                                | License     | Note                                                        |
| ------------------------------------------------------------ | ----------- | ----------------------------------------------------------- |
| [three.js](https://github.com/mrdoob/three.js) 0.180.0       | MIT         | Loaded from jsDelivr by the template                        |
| [puppeteer-core](https://github.com/puppeteer/puppeteer)     | Apache-2.0  | Only for MP4 capture                                        |
| [Blender](https://www.blender.org/about/license/)            | GPL         | Optional                                                    |
| [MCP for Blender](https://github.com/ahujasid/blender-mcp)   | GPL-3.0     | Optional; community project                                 |
| [Godot](https://godotengine.org/license/)                    | MIT         | Optional                                                    |
| [Unity Personal](https://unity.com/products/pricing-updates) | Proprietary | Optional; free only under Unity's revenue and funding limit |
| [MCP for Unity](https://github.com/CoplayDev/unity-mcp)      | MIT         | Optional                                                    |
| [Poly Haven](https://polyhaven.com/license)                  | CC0         | Optional assets                                             |

`fight-video/` (added 2026-12-28) is original code under this repository's license. It uses [Pillow](https://github.com/python-pillow/Pillow) (MIT-CMU), [numpy](https://github.com/numpy/numpy) (BSD-3-Clause) and ffmpeg, installed by the user. No art, photos, fonts or music are vendored.

Nothing installs or runs on discovery.
