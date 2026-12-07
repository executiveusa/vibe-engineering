#!/usr/bin/env python3
"""
Pluggable GPU Image-to-Video Bridge for Cinematic Video Studio.

Supports:
  - Self-hosted ComfyUI GPU server (COMFYUI_URL, e.g. Wan 2.1/2.2 or LTX-Video)
  - Fal.ai GPU API (FAL_KEY)
  - Replicate GPU API (REPLICATE_API_TOKEN)

Usage:
  python3 gpu-i2v-bridge.py --status
"""
import argparse
import os
import sys


def check_status() -> int:
    providers = {
        "comfyui": bool(os.environ.get("COMFYUI_URL")),
        "fal": bool(os.environ.get("FAL_KEY")),
        "replicate": bool(os.environ.get("REPLICATE_API_TOKEN")),
    }
    print("=== GPU Image-to-Video Bridge Status ===")
    for name, configured in providers.items():
        state = "CONFIGURED" if configured else "not set"
        print(f"  [{state}] {name}")
    if not any(providers.values()):
        print("\nSet COMFYUI_URL, FAL_KEY, or REPLICATE_API_TOKEN to enable GPU image-to-video generation.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="GPU Image-to-Video Bridge")
    parser.add_argument("--status", action="store_true", help="Check configured GPU backends")
    args = parser.parse_args()
    if args.status or len(sys.argv) == 1:
        return check_status()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
