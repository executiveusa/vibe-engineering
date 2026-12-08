# Brand kit and launch pack

What stage 05 must deliver for every product, so it can launch without a designer redoing files. This file is the contract. The generator and its checker live in the owner's brand kit repository (PARÉ), https://github.com/executiveusa/brand-kit-builder-, folder `kits/launch-kit/`; its `README.md` gives the commands. The governing-idea and distinctiveness layers are `studio/_system/contracts/CREATIVE_DIRECTION.md` in the same repository. Use its default branch at the commit you record in `kit-check.md`. If that repository is unreachable, stop the stage and tell the owner; do not hand-draw a substitute kit.

## Master logo rule

The master logo is vector: filled paths only, no embedded raster image, no live text, no strokes. A generated raster image is never the master (PARÉ quality law). When the client has original artwork, use it; when only a small raster exists, redraw it as vector and mark it a redraw that needs the client's approval.

## Required outputs

| Group           | Files                                                                                                                                                                                                                                                             |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logo            | Primary, wordmark and icon lockups (horizontal when proposed), each in full colour on light, full colour on dark, black and white; SVG, PDF and transparent PNG at 512, 1024, 2048 and 4096 px wide                                                               |
| Web icons       | `favicon.ico` (16, 32, 48), `favicon.svg`, Apple touch icon 180, Android 192 and 512, maskable 512, `site.webmanifest`, head snippet                                                                                                                              |
| Colour          | CSS variables, JSON tokens with roles, ASE swatches, text and background pairs checked against the accessibility row of `quality-bar.md`                                                                                                                          |
| Type            | The faces locked in stage 03, with licence files; where a face cannot be redistributed, its source URL and licence note instead                                                                                                                                   |
| Social          | Profile pictures 400 and 800; link-share image 1200x630 ([Meta link-share guidance](https://developers.facebook.com/documentation/sharing/webmasters/images))                                                                                                     |
| Meta ad cards   | 1:1 1080x1080; 4:5 1440x1800; 9:16 1080x1920 ([Meta minimum sizes](https://www.facebook.com/business/help/469767027114079), [aspect ratios](https://www.facebook.com/business/help/103816146375741))                                                              |
| Google ad cards | Landscape 1.91:1 1200x628; square 1200x1200; portrait 9:16 900x1600; logo 1:1 1200x1200 and 4:1 1200x300 ([responsive display ads](https://support.google.com/google-ads/answer/7005917), [best practices](https://support.google.com/google-ads/answer/9823397)) |
| Guide           | A short brand guide (PDF) and a contact sheet                                                                                                                                                                                                                     |

Sizes were read from those pages on 2026-12-08; check them again before a paid campaign.

Ad cards are templates: brand colour, logo and a headline from stage 04's headings, finished in stage 06 from the final copy. Uploading and spending follow the Authority section of `quality-bar.md`.

## Check

The kit's own checker (vector master, every required file present, contrast pairs) writes `kit-check.md`. The owner's approval of the logo is stage 05's `check.md`.
