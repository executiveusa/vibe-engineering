"""Rights + policy gate. Any BLOCK finding stops upload. Writes a JSON report."""
from __future__ import annotations

import hashlib
import json
from dataclasses import asdict, dataclass
from pathlib import Path

from fce.config import Brand, Episode
from fce.ledger import SOURCE_RULES, load as load_ledger


@dataclass
class Finding:
    code: str
    level: str  # BLOCK | WARN
    message: str


def check(ep: Episode, brand: Brand, history_path: Path | None = None) -> list[Finding]:
    f: list[Finding] = []
    ledger = load_ledger(brand.root / "licenses.yaml")

    lic = ledger.get(ep.track_id)
    if lic is None:
        f.append(Finding("R1", "BLOCK", f"track '{ep.track_id}' has no license record"))
    else:
        rule = SOURCE_RULES.get(lic.source)
        if rule is None:
            f.append(Finding("R2", "BLOCK", f"unknown license source '{lic.source}'"))
        elif not rule["monetize"]:
            f.append(Finding("R3", "BLOCK", f"track source '{lic.source}' may not be uploaded"))
        if lic.expired():
            f.append(Finding("R4", "BLOCK", f"license for '{ep.track_id}' expired {lic.expires}"))
        if lic.source in {"direct_license", "commissioned"} and not lic.contract:
            f.append(Finding("R5", "BLOCK", "signed contract path missing for licensed track"))
        if lic.source == "ai_generated":
            f.append(Finding("R6", "WARN", "AI-generated track: copyright ownership is uncertain"))
        if lic.attribution and lic.attribution not in " ".join(ep.description.values()):
            f.append(Finding("R7", "BLOCK", "required attribution not in description"))

    if not ep.track_file.exists():
        f.append(Finding("A1", "BLOCK", f"track file missing: {ep.track_file}"))
    for s in ep.scenes:
        if not s.image.exists():
            f.append(Finding("A2", "BLOCK", f"scene image missing: {s.image}"))

    if brand.audience not in {"general", "made_for_kids"}:
        f.append(Finding("P1", "BLOCK", "audience setting missing"))
    if ep.contains_synthetic_media and not brand.ai_disclosure:
        f.append(Finding("P2", "BLOCK", "synthetic media used but brand has no AI disclosure text"))

    for lang in brand.languages:
        if any(lang not in ln.text for ln in ep.lines):
            f.append(Finding("L1", "BLOCK", f"subtitle language '{lang}' incomplete"))
        if lang not in ep.title:
            f.append(Finding("L2", "WARN", f"no '{lang}' title"))

    for s_ in ep.shorts:
        if float(s_["end"]) - float(s_["start"]) > 180:
            f.append(Finding("S1", "BLOCK", f"Short '{s_.get('id')}' is over 3 minutes"))

    if history_path is not None:
        fp = fingerprint(ep)
        seen = _history(history_path)
        if fp in seen and seen[fp] != ep.id:
            f.append(Finding("D1", "BLOCK", f"near-duplicate of {seen[fp]} (reused content risk)"))
    return f


def fingerprint(ep: Episode) -> str:
    """Same track + same scene list + same primary text = duplicate."""
    h = hashlib.sha256()
    h.update(ep.track_id.encode())
    for s in ep.scenes:
        h.update(s.image.name.encode())
    for ln in ep.lines:
        h.update(next(iter(ln.text.values())).encode())
    return h.hexdigest()[:16]


def _history(path: Path) -> dict[str, str]:
    if not path.exists():
        return {}
    return json.loads(path.read_text())


def record(ep: Episode, history_path: Path) -> None:
    seen = _history(history_path)
    seen[fingerprint(ep)] = ep.id
    history_path.parent.mkdir(parents=True, exist_ok=True)
    history_path.write_text(json.dumps(seen, indent=2))


def blocked(findings: list[Finding]) -> bool:
    return any(x.level == "BLOCK" for x in findings)


def write_report(ep: Episode, findings: list[Finding], out: Path) -> Path:
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({
        "episode": ep.id,
        "passed": not blocked(findings),
        "findings": [asdict(x) for x in findings],
    }, indent=2, ensure_ascii=False))
    return out
