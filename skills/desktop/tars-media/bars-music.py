#!/usr/bin/env python3
"""BARS / TARS CLI controller for Trail Mixx local voice music player (http://127.0.0.1:8080).

Usage:
  python bars-music.py "play krishnamurti lofi"
  python bars-music.py "next"
  python bars-music.py --tracks
  python bars-music.py --status
"""
import argparse
import json
import os
import sys
import urllib.request
from urllib.parse import urlsplit

def local_base(value):
    url = urlsplit(value)
    if (url.scheme != "http" or url.hostname not in ("127.0.0.1", "localhost")
            or url.port != 8080 or url.username or url.password or url.path not in ("", "/")
            or url.query or url.fragment):
        raise ValueError("Only the approved loopback player at port 8080 is supported.")
    return "http://127.0.0.1:8080"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

TOKEN = os.environ.get("RADIO_TOKEN", "")


def req(path, method="GET", body=None):
    base = local_base(os.environ.get("TRAILMIXX_URL", "http://127.0.0.1:8080"))
    headers = {"Content-Type": "application/json"}
    if TOKEN:
        headers["X-Radio-Token"] = TOKEN
    data = json.dumps(body).encode("utf-8") if body is not None else None
    r = urllib.request.Request(base + path, data=data, headers=headers, method=method)
    with urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect()).open(r, timeout=5) as resp:
        raw = resp.read().decode("utf-8", errors="ignore")
        return json.loads(raw) if raw else {}


def main():
    p = argparse.ArgumentParser(description="BARS Trail Mixx Voice Music Controller")
    p.add_argument("command", nargs="*", help='Voice/text command (e.g. "play krishnamurti lofi", "next", "pause")')
    p.add_argument("--tracks", action="store_true", help="List all loaded tracks")
    p.add_argument("--status", action="store_true", help="Show player state")
    args = p.parse_args()

    if args.tracks:
        d = req("/api/tracks")
        for t in d.get("tracks", []):
            print(f"{t['index']+1:02d}. {t['title']}")
        return 0
    if args.status:
        print(json.dumps(req("/api/state"), indent=2))
        return 0
    if args.command:
        cmd = " ".join(args.command).strip()
        res = req("/api/command", method="POST", body={"text": cmd})
        print(json.dumps(res))
        return 0
    p.print_help()
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:
        print("Trail Mixx local player unavailable or configuration rejected.", file=sys.stderr)
        sys.exit(1)
