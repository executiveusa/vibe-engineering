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

BASE = os.environ.get("TRAILMIXX_URL", "http://127.0.0.1:8080").rstrip("/")
TOKEN = os.environ.get("RADIO_TOKEN", "")


def req(path, method="GET", body=None):
    headers = {"Content-Type": "application/json"}
    if TOKEN:
        headers["X-Radio-Token"] = TOKEN
    data = json.dumps(body).encode("utf-8") if body is not None else None
    r = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    with urllib.request.urlopen(r, timeout=5) as resp:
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
        print(f"Trail Mixx player unreachable at {BASE}: {e}", file=sys.stderr)
        sys.exit(1)
