---
name: layout-location-anchor
description: Use when a location (Las Vegas 2056, Foxies Casino, Seattle 2056, Pauly's Place) needs a plate that stays the same across shots and episodes.
stage: PROPOSED
checked: 2026-12-09
---

# Location anchor

**Use when.** A scene's location has no approved anchor plate, or a shot needs a new angle of an approved one.

**Inputs.** Reference: archive location chats (`docs/drive-import/02_shared/world_and_scenes/`), `05_art_direction/STYLE_BIBLE.md` rules 1, 7, 8, 9, `_reference/ROUTING.md` "Stills".

**Outputs.** One file per location `07_background_layout/locations/<loc_id>.md`: sources, anchor plate path, base tone (gray or amber-sepia), light source, pop owner in this place, landmarks list, angles made. Create the `locations/` folder on first use.

**Tool or model.** Owner models first: check `studio/_reference/OWNER_MODELS.md` (OWNER, 2026-12-10). Otherwise Anchor plate I1 GPT Image 2.6 (renders signs). New angles of an approved plate: Higgsfield `/3d-jutsu` (Scene Builder 3D). Open option I6 Qwen-Image.

**Cost and license.** Real places are drawn simplified (STYLE_BIBLE 8). No real brand logos or team marks in public cuts (STYLE_BIBLE section 6).

**Steps.**
1. Establishing anchor: wide, clean, the landmark, the light source, no characters.
2. Owner approves the anchor; it becomes a reference for every key frame in that place.
3. New angles come from the anchor (3D Jutsu or reference-guided), never from text alone.

**Quality bar.** Same landmarks, light direction and base tone in every angle; haze after the middle ground.

**Failure modes.** Neon everywhere (breaks one-pop rule; keep neon in base tone except the owned pop). Photo textures (Layer 7 negatives).

**Human check.** The owner approves each anchor plate before it is used in a key frame.
