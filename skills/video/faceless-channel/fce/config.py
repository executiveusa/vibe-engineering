"""Load and validate brand and episode configs (YAML)."""
from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

import yaml

AUDIENCES = {"general", "made_for_kids"}


class ConfigError(ValueError):
    pass


@dataclass
class Line:
    start: float
    end: float
    speaker: str
    text: dict[str, str]  # lang -> text


@dataclass
class Scene:
    image: Path
    start: float
    end: float


@dataclass
class Brand:
    root: Path
    name: str
    slug: str
    entity: str
    audience: str
    languages: list[str]
    primary_language: str
    ai_disclosure: str
    default_privacy: str
    channel_id: str
    tags: list[str]
    voices: dict[str, str]
    style: dict = field(default_factory=dict)


@dataclass
class Episode:
    path: Path
    id: str
    series: str
    title: dict[str, str]
    description: dict[str, str]
    track_id: str
    track_file: Path
    duration: float
    lines: list[Line]
    scenes: list[Scene]
    shorts: list[dict]
    contains_synthetic_media: bool


def _req(d: dict, key: str, where: str):
    if key not in d or d[key] in (None, ""):
        raise ConfigError(f"{where}: missing '{key}'")
    return d[key]


def load_brand(brand_dir: str | Path) -> Brand:
    root = Path(brand_dir).resolve()
    data = yaml.safe_load((root / "brand.yaml").read_text())
    where = str(root / "brand.yaml")
    audience = _req(data, "audience", where)
    if audience not in AUDIENCES:
        raise ConfigError(f"{where}: audience must be one of {sorted(AUDIENCES)}")
    langs = list(_req(data, "languages", where))
    primary = data.get("primary_language", langs[0])
    if primary not in langs:
        raise ConfigError(f"{where}: primary_language '{primary}' not in languages")
    privacy = data.get("default_privacy", "private")
    if privacy not in {"private", "unlisted", "public"}:
        raise ConfigError(f"{where}: bad default_privacy '{privacy}'")
    return Brand(
        root=root,
        name=_req(data, "name", where),
        slug=_req(data, "slug", where),
        entity=_req(data, "entity", where),
        audience=audience,
        languages=langs,
        primary_language=primary,
        ai_disclosure=data.get("ai_disclosure", ""),
        default_privacy=privacy,
        channel_id=data.get("channel_id", ""),
        tags=list(data.get("tags", [])),
        voices=dict(data.get("voices", {})),
        style=dict(data.get("style", {})),
    )


def load_episode(path: str | Path, brand: Brand) -> Episode:
    p = Path(path).resolve()
    data = yaml.safe_load(p.read_text())
    where = str(p)
    lines = []
    for i, ln in enumerate(_req(data, "lines", where)):
        start, end = float(ln["start"]), float(ln["end"])
        if end <= start:
            raise ConfigError(f"{where}: line {i} ends before it starts")
        text = ln.get("text") or {}
        if brand.primary_language not in text:
            raise ConfigError(f"{where}: line {i} has no '{brand.primary_language}' text")
        lines.append(Line(start, end, ln.get("speaker", ""), dict(text)))
    scenes = [
        Scene(brand.root / s["image"], float(s["start"]), float(s["end"]))
        for s in _req(data, "scenes", where)
    ]
    duration = float(_req(data, "duration", where))
    return Episode(
        path=p,
        id=_req(data, "id", where),
        series=_req(data, "series", where),
        title=dict(_req(data, "title", where)),
        description=dict(data.get("description", {})),
        track_id=_req(data, "track_id", where),
        track_file=brand.root / _req(data, "track_file", where),
        duration=duration,
        lines=lines,
        scenes=scenes,
        shorts=list(data.get("shorts", [])),
        contains_synthetic_media=bool(data.get("contains_synthetic_media", True)),
    )


def save_episode_text(ep: Episode) -> None:
    """Write translated line text back into the episode YAML (keeps a review trail)."""
    data = yaml.safe_load(ep.path.read_text())
    for raw, ln in zip(data["lines"], ep.lines):
        raw["text"] = ln.text
    data["title"] = ep.title
    data["description"] = ep.description
    ep.path.write_text(yaml.safe_dump(data, allow_unicode=True, sort_keys=False))
