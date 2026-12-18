"""YouTube upload (private by default) + caption tracks. Dry-run writes the exact request instead."""
from __future__ import annotations

import json
import os
from pathlib import Path

from fce.config import Brand, Episode
from fce.ledger import load as load_ledger

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]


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
            "privacyStatus": privacy or brand.default_privacy,
            "selfDeclaredMadeForKids": brand.audience == "made_for_kids",
            "containsSyntheticMedia": ep.contains_synthetic_media,
        },
        "localizations": {
            l: {"title": ep.title[l][:100], "description": ep.description.get(l, "")[:5000]}
            for l in brand.languages if l != lang and l in ep.title
        },
    }


def _youtube():
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    token = Path(os.environ.get("FCE_YT_TOKEN", "token.json"))
    secret = Path(os.environ.get("FCE_YT_CLIENT_SECRET", "client_secret.json"))
    creds = Credentials.from_authorized_user_file(str(token), SCOPES) if token.exists() else None
    if creds and creds.expired and creds.refresh_token:
        creds.refresh(Request())
    if not creds or not creds.valid:
        if not secret.exists():
            raise FileNotFoundError(
                f"{secret} not found. Create an OAuth client (Desktop) in Google Cloud, "
                "enable YouTube Data API v3, and save the JSON there."
            )
        creds = InstalledAppFlow.from_client_secrets_file(str(secret), SCOPES).run_local_server(port=0)
        token.write_text(creds.to_json())
    return build("youtube", "v3", credentials=creds)


def upload(video: Path, captions: dict[str, Path], meta: dict, dry_run: bool, report: Path) -> dict:
    report.parent.mkdir(parents=True, exist_ok=True)
    if dry_run:
        out = {"dry_run": True, "video": str(video), "metadata": meta,
               "captions": {k: str(v) for k, v in captions.items()}}
        report.write_text(json.dumps(out, indent=2, ensure_ascii=False))
        return out

    from googleapiclient.http import MediaFileUpload

    yt = _youtube()
    body = dict(meta)
    req = yt.videos().insert(
        part="snippet,status,localizations", body=body,
        media_body=MediaFileUpload(str(video), chunksize=-1, resumable=True),
    )
    resp = None
    while resp is None:
        _, resp = req.next_chunk()
    vid = resp["id"]
    cap_ids = {}
    for lang, path in captions.items():
        c = yt.captions().insert(
            part="snippet",
            body={"snippet": {"videoId": vid, "language": lang, "name": lang.upper(), "isDraft": False}},
            media_body=MediaFileUpload(str(path), mimetype="application/octet-stream"),
        ).execute()
        cap_ids[lang] = c["id"]
    out = {"dry_run": False, "video_id": vid, "url": f"https://youtu.be/{vid}",
           "privacy": meta["status"]["privacyStatus"], "captions": cap_ids}
    report.write_text(json.dumps(out, indent=2))
    return out
