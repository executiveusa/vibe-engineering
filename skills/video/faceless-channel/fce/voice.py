"""Optional character voice lines via ElevenLabs. Skipped cleanly when no key is set."""
from __future__ import annotations

import os
import subprocess
from pathlib import Path

import requests

from fce.config import Brand, Episode

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"


def enabled() -> bool:
    return bool(os.environ.get("ELEVENLABS_API_KEY"))


def synth_lines(ep: Episode, brand: Brand, lang: str, out_dir: Path) -> list[tuple[float, Path]]:
    """Return (start_time, mp3_path) per voiced line. Lines whose speaker has no voice are skipped."""
    if not enabled():
        return []
    out_dir.mkdir(parents=True, exist_ok=True)
    key = os.environ["ELEVENLABS_API_KEY"]
    clips = []
    for i, ln in enumerate(ep.lines):
        voice_id = brand.voices.get(ln.speaker)
        if not voice_id or lang not in ln.text:
            continue
        dest = out_dir / f"{ep.id}.{lang}.{i:03}.mp3"
        if not dest.exists():
            r = requests.post(
                API.format(voice_id=voice_id),
                headers={"xi-api-key": key, "accept": "audio/mpeg"},
                json={"text": ln.text[lang], "model_id": "eleven_multilingual_v2"},
                timeout=120,
            )
            r.raise_for_status()
            dest.write_bytes(r.content)
        clips.append((ln.start, dest))
    return clips


def mix_voice(track: Path, clips: list[tuple[float, Path]], out: Path, duck: float = 0.35) -> Path:
    """Lay voice clips over the song; the song drops to `duck` volume for the whole mix."""
    if not clips:
        return track
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(track)]
    for _, c in clips:
        cmd += ["-i", str(c)]
    parts = [f"[0:a]volume={duck}[bed]"]
    labels = ["[bed]"]
    for n, (start, _) in enumerate(clips, 1):
        ms = int(start * 1000)
        parts.append(f"[{n}:a]adelay={ms}|{ms}[v{n}]")
        labels.append(f"[v{n}]")
    parts.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0[out]")
    cmd += ["-filter_complex", ";".join(parts), "-map", "[out]", str(out)]
    subprocess.run(cmd, check=True)
    return out
