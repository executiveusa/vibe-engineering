#!/usr/bin/env bash
set -euo pipefail

# Smooth, cinema-grade Ken Burns motion generator (push-in, pull-out, or pan)
# Usage: bash ken-burns.sh <input_image> <output.mp4> [duration_sec=6] [mode=push-in|pull-out|pan-right]

IN="${1:?Usage: ken-burns.sh <input_image> <output.mp4> [duration_sec] [mode]}"
OUT="${2:?Usage: ken-burns.sh <input_image> <output.mp4> [duration_sec] [mode]}"
DUR="${3:-6}"
MODE="${4:-push-in}"
FPS=30
FRAMES=$(( DUR * FPS ))

# Scale to 1920x1080 first, then apply gentle sub-pixel Ken Burns via zoompan
case "$MODE" in
  push-in)
    ZP="zoompan=z='1+0.08*on/${FRAMES}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${FRAMES}:s=1920x1080:fps=${FPS}"
    ;;
  pull-out)
    ZP="zoompan=z='1.08-0.08*on/${FRAMES}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${FRAMES}:s=1920x1080:fps=${FPS}"
    ;;
  pan-right)
    ZP="zoompan=z='1.08':x='(iw-iw/zoom)*on/${FRAMES}':y='ih/2-(ih/zoom/2)':d=${FRAMES}:s=1920x1080:fps=${FPS}"
    ;;
  *)
    echo "Unknown mode: $MODE (use push-in, pull-out, or pan-right)" >&2
    exit 1
    ;;
esac

FADE_OUT_START=$(python3 -c "print(max(0.0, ${DUR} - 0.5))")

ffmpeg -y -loop 1 -t "$DUR" -i "$IN" -f lavfi -i anullsrc=r=48000:cl=stereo -t "$DUR" \
  -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,${ZP},format=yuv420p,fade=t=in:st=0:d=0.5,fade=t=out:st=${FADE_OUT_START}:d=0.5" \
  -c:v libx264 -profile:v high -level 4.1 -crf 19 -preset fast -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart "$OUT" -loglevel error

echo "Ken Burns ($MODE, ${DUR}s) rendered -> $OUT"
