"""Placeholder assets so a dry run works before real art and music exist."""
from __future__ import annotations

import subprocess
from pathlib import Path

# Ink Noir placeholders: near-black, gray wash, sepia base, each with one accent bar.
SCENES = [
    ("scene01.png", "0x111111", "0xC41A1A"),
    ("scene02.png", "0x3a3a3a", "0xC8AA32"),
    ("scene03.png", "0x2b2118", "0x6A4BC4"),
]


def make(brand_dir: Path) -> int:
    assets = brand_dir / "assets"
    assets.mkdir(parents=True, exist_ok=True)
    for name, base, accent in SCENES:
        dest = assets / name
        if dest.exists():
            continue
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi",
            "-i", f"color=c={base}:s=1920x1080",
            "-vf", f"drawbox=x=880:y=200:w=160:h=520:color={accent}@1:t=fill",
            "-frames:v", "1", str(dest),
        ], check=True)
    track = assets / "test-tone-owned.m4a"
    if not track.exists():
        # A soft two-tone pad we generated ourselves: owned, safe for tests.
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "lavfi", "-i", "sine=frequency=220:duration=40",
            "-f", "lavfi", "-i", "sine=frequency=330:duration=40",
            "-filter_complex", "[0:a][1:a]amix=inputs=2,volume=0.3,afade=t=in:d=2,afade=t=out:st=37:d=3",
            "-c:a", "aac", str(track),
        ], check=True)
    print("samples ready in", assets)
    return 0
