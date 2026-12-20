"""Subtitle writers: one SRT per language, plus a dual-language ASS file for burn-in."""
from __future__ import annotations

from pathlib import Path

from fce.config import Episode


def _srt_ts(t: float) -> str:
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def _ass_ts(t: float) -> str:
    cs = int(round(t * 100))
    h, cs = divmod(cs, 360_000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02}:{s:02}.{cs:02}"


def to_srt(ep: Episode, lang: str) -> str:
    blocks = []
    for i, ln in enumerate(ep.lines, 1):
        if lang not in ln.text:
            raise KeyError(f"line {i} has no '{lang}' text")
        blocks.append(f"{i}\n{_srt_ts(ln.start)} --> {_srt_ts(ln.end)}\n{ln.text[lang]}\n")
    return "\n".join(blocks)


def _ass_escape(s: str) -> str:
    return s.replace("\\", "\\\\").replace("{", "(").replace("}", ")").replace("\n", "\\N")


def to_dual_ass(ep: Episode, top: str, bottom: str, width: int, height: int,
                accent: str = "&H001A1AC4") -> str:
    """Top language in white, bottom (learning) language in the accent color."""
    fs = max(18, min(width, height) // 20)
    # Vertical video: keep text above the Shorts UI (bottom ~20% is covered).
    margin_v = int(height * 0.22) if height > width else int(fs * 1.2)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Top,DejaVu Sans,{fs},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,3,0,2,60,60,{margin_v},1
Style: Bottom,DejaVu Sans,{int(fs * 0.9)},{accent},{accent},&H00000000,&H80000000,0,1,0,0,100,100,0,0,1,3,0,2,60,60,{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []
    for ln in ep.lines:
        a, b = _ass_ts(ln.start), _ass_ts(ln.end)
        # One event per line so the two languages never collide when they wrap.
        text = _ass_escape(ln.text[top])
        if bottom in ln.text and bottom != top:
            text += "\\N{\\rBottom}" + _ass_escape(ln.text[bottom])
        events.append(f"Dialogue: 0,{a},{b},Top,,0,0,0,,{text}")
    return header + "\n".join(events) + "\n"


def write_all(ep: Episode, languages: list[str], out_dir: Path) -> dict[str, Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    paths = {}
    for lang in languages:
        p = out_dir / f"{ep.id}.{lang}.srt"
        p.write_text(to_srt(ep, lang), encoding="utf-8")
        paths[lang] = p
    return paths
