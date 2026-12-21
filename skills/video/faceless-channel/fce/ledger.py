"""License ledger: every track used in a video needs a record here before upload."""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass
from pathlib import Path

import yaml

# How each source type may be used. The QA gate reads this.
SOURCE_RULES = {
    "owned_original": {"monetize": True, "note": "Written/produced by us or work-for-hire with assignment."},
    "commissioned": {"monetize": True, "note": "Work-for-hire or written assignment of master + publishing."},
    "direct_license": {"monetize": True, "note": "Signed sync + master license from all rights holders."},
    "creator_music": {"monetize": True, "note": "YouTube Creator Music; follow its revenue-share terms."},
    "audio_library": {"monetize": True, "note": "YouTube Audio Library; check attribution requirement."},
    "ai_generated": {"monetize": True, "note": "Paid-plan output only; you may not own copyright. Drafts first."},
    "pitch_only": {"monetize": False, "note": "Private pitch reel to an artist. Never upload."},
}


@dataclass
class License:
    track_id: str
    title: str
    artist: str
    source: str
    holders: list[str]
    territory: str
    expires: str | None
    artist_share_pct: float
    attribution: str
    contract: str

    def expired(self, today: dt.date | None = None) -> bool:
        if not self.expires:
            return False
        return dt.date.fromisoformat(self.expires) < (today or dt.date.today())


def load(path: Path) -> dict[str, License]:
    if not path.exists():
        return {}
    data = yaml.safe_load(path.read_text()) or {}
    out = {}
    for row in data.get("tracks", []):
        lic = License(
            track_id=row["track_id"],
            title=row.get("title", ""),
            artist=row.get("artist", ""),
            source=row["source"],
            holders=list(row.get("holders", [])),
            territory=row.get("territory", "worldwide"),
            expires=row.get("expires"),
            artist_share_pct=float(row.get("artist_share_pct", 0)),
            attribution=row.get("attribution", ""),
            contract=row.get("contract", ""),
        )
        out[lic.track_id] = lic
    return out
