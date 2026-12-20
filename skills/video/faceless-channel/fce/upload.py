"""Build a private upload proposal on disk; this module has no network client."""
from __future__ import annotations

import json
from pathlib import Path

from fce.config import Brand, Episode
from fce.ledger import load as load_ledger

def build_metadata(ep: Episode, brand: Brand, privacy: str | None = None, short: bool = False) -> dict:
    lang = brand.primary_language
    lic = load_ledger(brand.root / "licenses.yaml").get(ep.track_id)
    desc = ep.description.get(lang, "")
    others = [l for l in brand.languages if l != lang and l in ep.description]
    for l in others:
        desc += f"\n\n[{l.upper()}] {ep.description[l]}"
    if lic and lic.attribution and lic.attribution not in desc:
        desc += f"\n\nMusic: {lic.attribution}"
    if brand.ai_disclosure:
        desc += f"\n\n{brand.ai_disclosure}"
    title = ep.title[lang] + (" #Shorts" if short else "")
    return {
        "snippet": {
            "title": title[:100],
            "description": desc[:5000],
            "tags": brand.tags,
            "categoryId": "1",  # Film & Animation
            "defaultLanguage": lang,
            "defaultAudioLanguage": lang,
        },
        "status": {
            "privacyStatus": "private",
            "selfDeclaredMadeForKids": brand.audience == "made_for_kids",
            "containsSyntheticMedia": ep.contains_synthetic_media,
        },
        "localizations": {
            l: {"title": ep.title[l][:100], "description": ep.description.get(l, "")[:5000]}
            for l in brand.languages if l != lang and l in ep.title
        },
    }


def upload(video: Path, captions: dict[str, Path], meta: dict, dry_run: bool, report: Path) -> dict:
    if dry_run is not True:
        raise PermissionError("Live upload is not supported by this offline preparation tool.")
    report.parent.mkdir(parents=True, exist_ok=True)
    out = {"dry_run": True, "video": str(video), "metadata": meta,
           "captions": {k: str(v) for k, v in captions.items()}}
    report.write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    return out
