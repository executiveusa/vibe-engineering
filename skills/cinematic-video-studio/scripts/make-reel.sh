#!/usr/bin/env bash
set -euo pipefail

# Hardened sub-pixel Ken Burns generator supporting BOTH 16:9 (1920x1080) and 9:16 vertical reels (1080x1920)
# Usage: bash make-reel.sh <input_image> <output.mp4> [duration_sec=5] [mode=push-in|pull-out|pan-right|pan-left|diagonal] [aspect=9:16|16:9]

IN="${1:?Usage: make-reel.sh <input_image> <output.mp4> [duration_sec] [mode] [aspect]}"
OUT="${2:?Usage: make-reel.sh <input_image> <output.mp4> [duration_sec] [mode] [aspect]}"
DUR="${3:-5}"
MODE="${4:-push-in}"
ASPECT="${5:-9:16}"

python3 - "$IN" "$OUT" "$DUR" "$MODE" "$ASPECT" << 'EOF'
import sys, subprocess, cv2, numpy as np

in_path, out_path, dur, mode, aspect = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5]
W, H = (1080, 1920) if aspect == "9:16" else (1920, 1080)
FPS = 30
frames = int(dur * FPS)

img = cv2.imread(in_path)
if img is None:
    raise SystemExit(f"Could not read image: {in_path}")

ih, iw = img.shape[:2]
scale = max(W / iw, H / ih) * 1.14
rw, rh = int(round(iw * scale)), int(round(ih * scale))
base = cv2.resize(img, (rw, rh), interpolation=cv2.INTER_LANCZOS4)

cmd = [
    "ffmpeg", "-y",
    "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "bgr24",
    "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", str(dur),
    "-vf", f"fade=t=in:st=0:d=0.45,fade=t=out:st={max(0.0, dur-0.45)}:d=0.45",
    "-c:v", "libx264", "-profile:v", "high", "-level", "4.1",
    "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out_path, "-loglevel", "error"
]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

cx, cy = rw / 2.0, rh / 2.0
for i in range(frames):
    t = 0.5 - 0.5 * np.cos(np.pi * (i / max(1, frames - 1)))
    if mode == "push-in":
        z, tx, ty = 1.00 + 0.08 * t, 0.0, 0.0
    elif mode == "pull-out":
        z, tx, ty = 1.08 - 0.08 * t, 0.0, 0.0
    elif mode == "pan-right":
        z = 1.04
        ms = (rw - W / z) * 0.42
        tx, ty = -ms + 2.0 * ms * t, 0.0
    elif mode == "pan-left":
        z = 1.04
        ms = (rw - W / z) * 0.42
        tx, ty = ms - 2.0 * ms * t, 0.0
    elif mode == "diagonal":
        z = 1.00 + 0.07 * t
        msx = (rw - W / 1.07) * 0.30
        msy = (rh - H / 1.07) * 0.25
        tx, ty = -msx + 2.0 * msx * t, msy - 2.0 * msy * t
    else:
        raise SystemExit(f"Unknown mode: {mode}")

    M = np.array([
        [z, 0.0, W / 2.0 - z * (cx + tx)],
        [0.0, z, H / 2.0 - z * (cy + ty)],
    ], dtype=np.float32)
    frame = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    proc.stdin.write(frame.tobytes())

proc.stdin.close()
proc.wait()
if proc.returncode != 0:
    raise SystemExit(proc.returncode)
print(f"Reel Ken Burns ({aspect}, {mode}, {dur}s) -> {out_path}")
EOF
