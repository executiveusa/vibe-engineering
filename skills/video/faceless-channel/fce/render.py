"""ffmpeg renders: 16:9 long-form and 9:16 Shorts with burned-in dual-language subtitles."""
from __future__ import annotations

import subprocess
from pathlib import Path

from fce.config import Episode
from fce.subtitles import to_dual_ass

FORMATS = {"long": (1920, 1080), "short": (1080, 1920)}


def _scene_filter(n: int, w: int, h: int) -> str:
    parts = []
    for i in range(n):
        parts.append(
            f"[{i}:v]scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},"
            f"setsar=1,fps=30,format=yuv420p[s{i}]"
        )
    parts.append("".join(f"[s{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[base]")
    return ";".join(parts)


def render(ep: Episode, audio: Path, out: Path, fmt: str, top: str, bottom: str,
           start: float = 0.0, end: float | None = None, accent: str = "&H001A1AC4") -> Path:
    """Render ep (or the [start, end) window of it) to out."""
    w, h = FORMATS[fmt]
    end = ep.duration if end is None else end
    scenes = [s for s in ep.scenes if s.end > start and s.start < end]
    if not scenes:
        raise ValueError(f"{ep.id}: no scenes in window {start}-{end}")
    if not audio.is_file() or any(not s.image.is_file() for s in scenes):
        raise ValueError("Render inputs must be local files")
    out = out.resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    # Subtitles shifted into the window.
    window = _windowed(ep, start, end)
    ass_path = out.with_suffix(".ass")
    ass_path.write_text(to_dual_ass(window, top, bottom, w, h, accent), encoding="utf-8")

    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for s in scenes:
        dur = min(s.end, end) - max(s.start, start)
        cmd += ["-protocol_whitelist", "file,pipe", "-loop", "1", "-t", f"{dur:.3f}", "-i", str(s.image)]
    cmd += ["-protocol_whitelist", "file,pipe", "-ss", f"{start:.3f}", "-t", f"{end - start:.3f}", "-i", str(audio)]
    ass_arg = str(ass_path).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")
    vf = _scene_filter(len(scenes), w, h) + f";[base]ass='{ass_arg}'[v]"
    cmd += [
        "-filter_complex", vf, "-map", "[v]", "-map", f"{len(scenes)}:a",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out),
    ]
    subprocess.run(cmd, check=True)
    return out


def _windowed(ep: Episode, start: float, end: float) -> Episode:
    from copy import deepcopy
    w = deepcopy(ep)
    w.lines = []
    for ln in ep.lines:
        if ln.end <= start or ln.start >= end:
            continue
        c = deepcopy(ln)
        c.start, c.end = max(ln.start, start) - start, min(ln.end, end) - start
        w.lines.append(c)
    return w


def probe_duration(path: Path) -> float:
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(r.stdout.strip())
