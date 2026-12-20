#!/usr/bin/env bash
set -euo pipefail
if [ "$#" -lt 2 ] || [ "$#" -gt 6 ]; then
  printf '%s\n' "error: usage: make-reel.sh IMAGE OUT [SECONDS=5] [MODE=push-in] [ASPECT=9:16] [BOX]" >&2
  exit 1
fi
image=$1
out=$2
seconds=${3-5}
mode=${4-push-in}
aspect=${5-9:16}
box=""
box_present=0
if [ "$#" -ge 6 ]; then
  box_present=1
  box=$6
fi
if [ "$box_present" -eq 1 ] && [ -z "$box" ]; then
  printf '%s\n' "error: BOX must not be empty" >&2
  exit 1
fi
silent=1
if [ "${_STUDIO_KEN_BURNS_WRAPPER:-0}" = "1" ]; then
  silent=0
fi
if [ -n "${STUDIO_PYTHON:-}" ]; then
  selected_python=$STUDIO_PYTHON
else
  selected_python="${STUDIO_VENV_DIR:-$HOME/.venvs/cinematic-video-studio}/bin/python"
fi
if [ -x "$selected_python" ]; then
  python_bin=$selected_python
else
  python_bin=python3
fi
exec "$python_bin" - "$image" "$out" "$seconds" "$mode" "$aspect" "$box" "$silent" <<'PYEOF'
import sys, os, math, re, subprocess, tempfile
import cv2
import numpy as np
FPS = 30
MODES = ("push-in", "pull-out", "pan-left", "pan-right", "diagonal")
def fail(msg):
    print(f"error: {msg}", file=sys.stderr)
    raise SystemExit(1)
def parse_box(text, sw, sh):
    if text == "":
        return None
    parts = text.split(",")
    if len(parts) != 4:
        fail("BOX must be four comma-separated integers x1,y1,x2,y2")
    vals = []
    for p in parts:
        if not re.fullmatch(r"-?[0-9]+", p):
            fail("BOX values must be integers")
        vals.append(int(p))
    x1, y1, x2, y2 = vals
    if not (x1 < x2 and y1 < y2):
        fail("BOX must be strictly increasing")
    if not (0 <= x1 and x2 <= sw and 0 <= y1 and y2 <= sh):
        fail("BOX must be within image dimensions")
    return (x1, y1, x2, y2)
def center_interval(d_out, s_ext, s, box_axis):
    lo = d_out / (2.0 * s)
    hi = s_ext - d_out / (2.0 * s)
    if box_axis is not None:
        a, b = box_axis
        blo = b - (d_out / 2.0 - 28.0) / s
        bhi = a + (d_out / 2.0 - 28.0) / s
        lo = max(lo, blo)
        hi = min(hi, bhi)
    return lo, hi
def main():
    argv = sys.argv[1:]
    if len(argv) != 7:
        fail("expected exactly 7 arguments: IMAGE OUT SECONDS MODE ASPECT BOX SILENT")
    image_path, out_path, sec_text, mode, aspect, box_text, silent_text = argv
    if silent_text not in ("0", "1"):
        fail("SILENT must be 0 or 1")
    silent = silent_text == "1"
    if mode not in MODES:
        fail("MODE must be one of push-in pull-out pan-left pan-right diagonal")
    if aspect == "9:16":
        out_w, out_h = 1080, 1920
    elif aspect == "16:9":
        out_w, out_h = 1920, 1080
    else:
        fail("ASPECT must be exactly 9:16 or 16:9")
    if aspect == "9:16" and mode == "diagonal" and box_text == "":
        fail("9:16 diagonal requires BOX")
    try:
        seconds = float(sec_text)
    except Exception:
        fail("SECONDS must be a finite positive float")
    if not math.isfinite(seconds) or seconds <= 0:
        fail("SECONDS must be a finite positive float")
    try:
        prod = seconds * FPS
    except Exception:
        fail("SECONDS overflow")
    if not math.isfinite(prod):
        fail("SECONDS overflow")
    try:
        n_frames = int(math.floor(prod + 0.5))
    except Exception:
        fail("SECONDS overflow")
    if n_frames < 1:
        fail("SECONDS rounds to fewer than 1 frame")
    if n_frames > 2147483647:
        fail("SECONDS overflow")
    if os.path.realpath(image_path) == os.path.realpath(out_path):
        fail("input and output paths must differ")
    if os.path.abspath(image_path) == os.path.abspath(out_path):
        fail("input and output paths must differ")
    out_dir = os.path.dirname(os.path.abspath(out_path))
    if not os.path.isdir(out_dir):
        fail("output directory does not exist")
    img = cv2.imread(image_path, cv2.IMREAD_COLOR | cv2.IMREAD_IGNORE_ORIENTATION)
    if img is None:
        fail(f"cannot read image: {image_path}")
    if img.ndim != 3 or img.shape[2] != 3:
        fail("image must have 3 channels")
    src_h, src_w = img.shape[:2]
    if src_w < 1 or src_h < 1:
        fail("image has invalid dimensions")
    box = parse_box(box_text, src_w, src_h)
    cover = max(out_w / src_w, out_h / src_h)
    lower = cover
    upper = math.inf
    if box is not None:
        x1, y1, x2, y2 = box
        for a, b, s_ext in ((x1, x2, src_w), (y1, y2, src_h)):
            if a <= 0 or s_ext - b <= 0:
                fail("BOX has zero edge clearance")
            lower = max(lower, 28.0 / a, 28.0 / (s_ext - b))
        upper = min((out_w - 56.0) / (x2 - x1), (out_h - 56.0) / (y2 - y1))
        if not math.isfinite(lower) or not math.isfinite(upper) or upper <= 0:
            fail("no feasible scale interval for BOX")
        if lower > upper + 1e-12:
            fail("no feasible scale interval for BOX")
    end_scale = lower * 1.12
    if math.isfinite(upper):
        end_scale = min(end_scale, upper)
    if end_scale < lower:
        end_scale = lower
    duration = n_frames / FPS
    last_ts = (n_frames - 1) / FPS if n_frames > 1 else 0.0
    fade_d = 0.0
    if silent and n_frames > 2:
        fade_d = min(0.45, last_ts / 2.0)
        if fade_d <= 0:
            fade_d = 0.0
    tmp_fd, tmp_path = tempfile.mkstemp(prefix=".tmp-", suffix=".mp4", dir=out_dir)
    os.close(tmp_fd)
    proc = None
    success = False
    try:
        cmd = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{out_w}x{out_h}", "-r", "30", "-i", "pipe:0"]
        if silent:
            cmd += ["-f", "lavfi", "-t", f"{duration:.6f}", "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v:0", "-map", "1:a:0"]
        else:
            cmd += ["-map", "0:v:0"]
        cmd += ["-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "30"]
        if silent:
            cmd += ["-c:a", "aac", "-b:a", "128k"]
            if fade_d > 0:
                vf = f"fade=t=in:st=0:d={fade_d:.6f},fade=t=out:st={last_ts - fade_d:.6f}:d={fade_d:.6f}"
                cmd += ["-vf", vf]
        cmd += [tmp_path]
        try:
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL)
        except Exception as e:
            fail(f"cannot start ffmpeg: {e}")
        written = 0
        broken = False
        for i in range(n_frames):
            t = 0.0 if n_frames == 1 else i / (n_frames - 1)
            eased = 0.5 - 0.5 * math.cos(math.pi * t)
            if mode == "push-in":
                s = lower + (end_scale - lower) * eased
                fx = fy = 0.5
            elif mode == "pull-out":
                s = end_scale + (lower - end_scale) * eased
                fx = fy = 0.5
            elif mode == "pan-left":
                s = end_scale
                fx, fy = 1.0 - eased, 0.5
            elif mode == "pan-right":
                s = end_scale
                fx, fy = eased, 0.5
            else:
                s = end_scale
                fx, fy = 1.0 - eased, 1.0 - eased
            if s < lower - 1e-9 or (math.isfinite(upper) and s > upper + 1e-9):
                fail("scale outside feasible interval")
            s = min(max(s, lower), upper) if math.isfinite(upper) else max(s, lower)
            xlo, xhi = center_interval(out_w, src_w, s, (box[0], box[2]) if box else None)
            ylo, yhi = center_interval(out_h, src_h, s, (box[1], box[3]) if box else None)
            if xlo > xhi + 1e-9 or ylo > yhi + 1e-9:
                fail("no valid center at frame scale")
            xlo_c, xhi_c = min(xlo, xhi), max(xlo, xhi)
            ylo_c, yhi_c = min(ylo, yhi), max(ylo, yhi)
            cx = xlo_c + (xhi_c - xlo_c) * fx
            cy = ylo_c + (yhi_c - ylo_c) * fy
            if not (xlo_c - 1e-7 <= cx <= xhi_c + 1e-7 and ylo_c - 1e-7 <= cy <= yhi_c + 1e-7):
                fail("center outside valid bounds")
            cx = min(max(cx, xlo_c), xhi_c)
            cy = min(max(cy, ylo_c), yhi_c)
            tx = (out_w - 1) / 2.0 - (cx - 0.5) * s
            ty = (out_h - 1) / 2.0 - (cy - 0.5) * s
            mat = np.array([[s, 0.0, tx], [0.0, s, ty]], dtype=np.float64)
            frame = cv2.warpAffine(img, mat, (out_w, out_h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
            if frame is None or frame.shape != (out_h, out_w, 3):
                fail("failed to render frame")
            data = np.ascontiguousarray(frame, dtype=np.uint8).tobytes()
            if len(data) != out_w * out_h * 3:
                fail("rendered frame has wrong size")
            try:
                proc.stdin.write(data)
                proc.stdin.flush()
            except (BrokenPipeError, OSError):
                broken = True
                break
            written += 1
        try:
            if proc.stdin:
                proc.stdin.close()
        except (BrokenPipeError, OSError):
            broken = True
        rc = proc.wait()
        if broken or written != n_frames:
            fail(f"ffmpeg stopped consuming input before last frame ({written}/{n_frames})")
        if rc != 0:
            fail(f"ffmpeg failed with exit code {rc}")
        if not os.path.isfile(tmp_path) or os.path.getsize(tmp_path) == 0:
            fail("ffmpeg produced no output")
        os.replace(tmp_path, out_path)
        success = True
    finally:
        if proc is not None and proc.poll() is None:
            try:
                proc.kill()
                proc.wait()
            except Exception:
                pass
        if not success:
            try:
                if os.path.exists(tmp_path):
                    os.remove(tmp_path)
            except OSError:
                pass
if __name__ == "__main__":
    main()
PYEOF
