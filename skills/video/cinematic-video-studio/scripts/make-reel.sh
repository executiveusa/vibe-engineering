#!/usr/bin/env bash
set -euo pipefail

# Hardened sub-pixel Ken Burns generator supporting BOTH 16:9 (1920x1080) and 9:16 vertical reels (1080x1920)
# Usage: bash make-reel.sh <input_image> <output.mp4> [duration_sec=5] [mode=push-in|pull-out|pan-right|pan-left|diagonal] [aspect=9:16|16:9] [subject_box=x1,y1,x2,y2]

IN="${1:?Usage: make-reel.sh <input_image> <output.mp4> [duration_sec] [mode] [aspect] [subject_box]}"
OUT="${2:?Usage: make-reel.sh <input_image> <output.mp4> [duration_sec] [mode] [aspect] [subject_box]}"
DUR="${3:-5}"
MODE="${4:-push-in}"
ASPECT="${5:-9:16}"
SUBJECT_BOX="${6:-}"

PY="${STUDIO_PYTHON:-${STUDIO_VENV_DIR:-$HOME/.venvs/cinematic-video-studio}/bin/python}"
[ -x "$PY" ] || PY="python3"

"$PY" - "$IN" "$OUT" "$DUR" "$MODE" "$ASPECT" "$SUBJECT_BOX" << 'EOF'
import sys, subprocess, cv2, numpy as np

in_path, out_path, dur_arg, mode, aspect, box_arg = sys.argv[1:]
if aspect not in {"9:16", "16:9"}:
    raise SystemExit("Aspect must be 9:16 or 16:9.")
if mode not in {"push-in", "pull-out", "pan-right", "pan-left", "diagonal"}:
    raise SystemExit(f"Unknown mode: {mode}")
if aspect == "9:16" and mode == "diagonal" and not box_arg:
    raise SystemExit("Portrait diagonal requires a source subject box: x1,y1,x2,y2.")
dur = float(dur_arg)
W, H = (1080, 1920) if aspect == "9:16" else (1920, 1080)
FPS = 30
frames = int(dur * FPS)

img = cv2.imread(in_path)
if img is None:
    raise SystemExit(f"Could not read image: {in_path}")

ih, iw = img.shape[:2]
scale = max(W / iw, H / ih) * 1.14
rw, rh = int(round(iw * scale)), int(round(ih * scale))
pad = 28  # output pixels, including interpolation headroom
box = None
if box_arg:
    try:
        x1, y1, x2, y2 = map(int, box_arg.split(","))
    except ValueError:
        raise SystemExit("Subject box must be four integers: x1,y1,x2,y2.")
    if not (0 <= x1 < x2 <= iw and 0 <= y1 < y2 <= ih):
        raise SystemExit("Subject box must have positive area and be inside the source image.")
    box = (x1 * rw / iw, y1 * rh / ih, x2 * rw / iw, y2 * rh / ih)
    left, top, right, bottom = box
    # Limit the zoom to what fits with padding while sampling only real pixels.
    zoom_limit = min((W - 2*pad) / (right - left), (H - 2*pad) / (bottom - top))
    if zoom_limit < 1 or min(left, top, rw - right, rh - bottom) < pad:
        raise SystemExit("Subject box cannot fit the starting crop with padding. Reframe the source or choose another shot.")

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
transforms = []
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

    fx, fy = cx + tx, cy + ty
    if box is not None:
        z = min(z, zoom_limit)
        half_w, half_h = W / (2*z), H / (2*z)
        safe_w, safe_h = half_w - pad / z, half_h - pad / z
        fx = min(max(fx, half_w, right - safe_w), rw - half_w, left + safe_w)
        fy = min(max(fy, half_h, bottom - safe_h), rh - half_h, top + safe_h)
    transforms.append(np.array([
        [z, 0.0, W / 2.0 - z * fx],
        [0.0, z, H / 2.0 - z * fy],
    ], dtype=np.float32))

proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for M in transforms:
    frame = cv2.warpAffine(base, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
    proc.stdin.write(frame.tobytes())

proc.stdin.close()
proc.wait()
if proc.returncode != 0:
    raise SystemExit(proc.returncode)
print(f"Reel Ken Burns ({aspect}, {mode}, {dur}s) -> {out_path}")
EOF
