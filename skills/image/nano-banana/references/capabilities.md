# Nano Banana 3 capability notes and prompt patterns

Sources: AI Samson full test (Dec 9, 2026, https://youtu.be/XzWHbeyDPZ0), Gemini API model page, DeepMind product page, Google Cloud dev guide. See PROVENANCE.md.

## Prompt patterns that work

- Brand-exact: state hex codes and font style in the prompt ("use #1E4D3B for the wordmark, set in a geometric sans"). Restyle requests hold the rest of the image.
- Targeted edit: name the one element to change and say the rest stays. Edits propagate into reflections and shadows automatically.
- Text on objects: describe the surface ("on the soda can, curving with the metal"); text wraps and occludes correctly (bubbles over text).
- Data graphics: give the values and the feature ("bar chart, 15,200 meets the 15k gridline", "dashboard with a dip in July"). Verify numbers on output; relative scale of separate objects is unreliable.
- Lighting: "move the lamp to the left" relights the scene; shadows recast across 3D surfaces and floor-wall seams.
- Layers/decomposition: ask for the image split into layers with transparent backgrounds; in the API use the svg_layering task for an editable SVG with live groups plus a PNG preview.
- Long detailed scene prompts with explicit spatial layout (x/y percentages, lens, light direction) produce museum-grade physics (Snell's law demo).

## API quick reference

- Model id: `gemini-nano-banana-3` (stable alias). Endpoint: `POST /v1beta/models/gemini-nano-banana-3:generateContent`.
- `generation_config.image_config.image_size`: "1K" (default), "2K" (dense text/fine texture), "4K", "8K". Custom WxH goes in `image_size` too; omit `aspect_ratio` when using custom dimensions.
- `aspect_ratio`: 1:1, 3:2, 2:3, 3:4, 4:3, 1:4, 4:1, 4:5, 5:4, 1:8, 8:1, 9:16, 16:9, 21:9.
- Tasks (`image_config.task`): `UPSCALE` (direct upsampling of an asset to 2K/4K/8K, composition preserved), `SVG_LAYERING` (editable layered SVG + flattened PNG preview).
- Mask edits: send the base image with `image_metadata.reference_type: "BASE_IMAGE"` and a binary PNG mask with `reference_type: "MASK"`. Unmasked pixels preserved; boundary blends. Base images at 2K or under, upsample after.
- Multi-reference: several input images per request; consistency holds across subjects, apparel, props, brand details.
- Multi-turn: keep sending follow-up turns on the same conversation to refine without drift.
- `thinking_level`: high | medium (default) | minimal. `thinking_summaries`: auto returns reasoning steps.
- Grounding with Google Web and Image Search available; priced separately (see SKILL.md cost table).
- Output `mime_type`: image/png or image/jpeg (WebP in the Higgsfield UI; transparency needs PNG/WebP).

## Weak spots (tested)

- Complex or infinite reflections lose detail fast.
- Relative object scale (planet-size comparisons).
- Some multi-object prompts (5 distinct instructed objects).
- Simple mirror writing works; layered reflections degrade.

## Restriction profile (tested on video)

Allowed: brand logos (Coca-Cola rendered exactly), money, police with rifle, mild gore, alcohol ads, swimwear, political protest, surgery without close-up. Blocked: photorealistic nudity/anatomy (sculptural allowed). Every output carries SynthID + C2PA.

## Access paths and cost

See SKILL.md (cost table and paths). Gemini API is cheapest per image; Higgsfield bundles many models at ~1.75 credits per NB3 image and offers the Higgsfield MCP inside Claude.
