# Vegas 2056 fight video

A 40 second vertical video (1080x1920): dream, fight card, Las Vegas 2056, one round, ten count, winner, tagline. Spanish captions over English. Built in code from the blue hour city and your own art. No model, account or paid service.

It is a stylized 2D-over-3D look, not photoreal and not AI video.

## Steps

1. Work in a private folder outside this repository. Copy `../template/` to `scene/`.
2. Add your art. Start from `fight.example.json`, saved as `fight.json`. Sprites are transparent PNG or WebP: the hero faces right, the rival faces left. `ring` is a portrait picture whose ropes sit a little below the middle; everything above them is replaced by the city.
3. Render the city plates (needs `puppeteer-core` and Chrome). Rerun until it prints `plates ready`:

   ```sh
   node /path/to/fight-video/plates.mjs scene plates "THE TIGER"
   ```

4. Make the video (needs Python 3, Pillow, numpy, ffmpeg):

   ```sh
   python3 /path/to/fight-video/make.py fight.json
   ```

To try it with no art: `python3 make.py --demo /tmp/demo`, then run step 3 inside that folder and step 4.

## Sound

With `"music": null` the script writes its own simple beat, bells and punches. `music` and `voice` take local files. Use only audio you have the right to use: a private review copy with someone else's song must not be posted. The voice starts at 36 seconds and lowers the music.

## Changing it

The fight is the `MOVES` table in `make.py` (time, poses, positions, hits). Segment lengths are in `segments()` and must keep adding up to 40 seconds, with the sound cue times to match.

## Rules

- Character art, photos, songs and private story material never go into this public repository.
- Keep the AI-art label if the art is AI made.
- Look at frames from every part before sharing. Nothing is posted by this recipe.
