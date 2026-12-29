---
name: character-studio
description: Build an editable feline mascot and an upright boxing variant from one private identity file. Verify rigging and animation after GLB export.
---

# Character Studio

Use for local character blocking with Blender 4.3.2. Keep actor data and outputs outside the shared studio. No network, add-ons or hosted inference needed.

Copy example.json to a private folder. Use a short ASCII identifier starting with a letter and six-digit sRGB hex colors without #. Match eye placement against a front view. Set nick to -1 or 1 for the corresponding X side, or 0 for intact ears. Confirm the silhouette and markings with the owner.

Run from this directory in a new background process. Both scripts reset the scene. Choose an empty output directory each time.

```sh
set -eu
root="${PRIVATE_ACTOR_DIR:?set an absolute private path}"
blender -b --factory-startup --python-exit-code 1 -P build.py -- "$root/character.json" "$root/actors"
for role in cat boxer; do
  blender -b --factory-startup --python-exit-code 1 -P proof.py -- "$root/actors/$role.glb" "$root/$role.png" 14 9 540
done
```

The optional proof arguments are camera angle in degrees, frame and square size in pixels. Require two ROUNDTRIP PASS lines and inspect both images. Review the blink, head, paw and tail motion at 24 fps. Frames 1–120 loop, with a closing key on 121. Check for gaps at joints and accessory collisions in the shot camera.

Keep the approved .blend files as masters. Link them into shots and reuse their actions. Save changes in a new version, since rebuilding discards hand edits in the new output. These rigid segments support pose tests. Close-ups need continuous skin, custom facial deformation and artist review. Keep previews private until approved.
