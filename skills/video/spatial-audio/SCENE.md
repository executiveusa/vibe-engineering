# Scene contract and walk

Use a JSON manifest alongside mono PCM16 WAV files at 48 kHz. Source files are relative names in the same folder (no path traversal). Keyframes use seconds, azimuth degrees (0 front, +90 left, 180 back, -90 right), elevation degrees (+ up), and distance meters (minimum 1). Gain is linear 0–1; each stem plays from zero and is explicitly trimmed/padded to scene duration. Azimuth is an unwrapped angle: 270 to 360 continues around, rather than reversing. Use max 16 sources and 120 seconds for the reference renderer. All stems remain separate for interactive playback. Coordinates for a Y-up, -Z-forward engine: x=-r cos(e) sin(a), y=r sin(e), z=-r cos(e) cos(a). Convert to the target engine's convention and validate orientation in headset.

```json
{"duration": 20, "sources": [{"name":"orbit", "file":"orbit.wav", "gain":0.7, "keys":[[0,0,0,2],[5,90,0,2],[10,180,0,2],[15,270,0,2],[20,360,0,2]]}]}
```

From the skill folder with Python 3 + NumPy and a locally approved FFmpeg build supporting sofalizer:

```sh
python scripts/demo.py /path/to/new/demo-input
python scripts/render.py /path/to/demo-input/scene.json /path/to/new/exports --sofa /path/to/approved.sofa
python scripts/verify.py /path/to/new/exports
```

The output folder must not exist. A failed run may leave partial outputs; no receipt means incomplete. The renderer uses first-order SN3D coefficients, horizontal nearest-speaker panning for 5.1, and six directional virtual speakers through FFmpeg SOFAlizer for binaural. This is a dry, coarse reference mixer (no room acoustics or occlusion). LFE is intentionally silent. All formats peak-normalized downward only to leave headroom; full loudness mastering and hardware approval are separate. The AmbiX WAV uses explicit W,Y,Z,X sample order; ordinary WAV readers may call it quad or unknown and must not reorder it. Keep the manifest as the channel-order record. Do not run generic surround conversion on AmbiX.

For a 360 video, verify the actual equirectangular video, mux with the target platform-compatible 4-channel codec, preserve ACN/SN3D order, apply platform metadata with its official tool, and test head rotation. Never inject VR metadata into a normal flat video just to label it VR.

For games, copy the scene input folder into the project asset intake. Create one positional player per mono stem, move each along its keyframes in world coordinates, bind the camera/headset as listener, and use the game engine's distance model once, not twice. Keep gain separate. Preview the sound direction including turning the listener. Verify in the target runtime; browser HRTF preview does not prove Unity, Unreal, Godot or a physical headset.

Build a self-contained, offline game-audio preview with adjustable listener heading:

```sh
python scripts/game_preview.py /path/to/demo-input/scene.json /path/to/new-preview.html
SPATIAL_TEST_SOFA=/path/to/approved.sofa python scripts/test_spatial.py
```

The HTML embeds the selected source audio, display labels, gains and trajectories, so keep it private if the sources are confidential. Unrelated input metadata and source paths are not embedded. Preview master gain is conservatively reduced as the combined source gain rises; this is headroom management, not mastered loudness or proof of physical playback safety. Browser playback requires a user click; Web Audio HRTF support varies by browser. The left/right regression tests the actual SOFA renderer, preventing a dual-mono export from passing simply because it has two channels.
