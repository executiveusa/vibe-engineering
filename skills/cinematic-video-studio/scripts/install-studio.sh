#!/usr/bin/env bash
set -euo pipefail

echo "=== Installing Cinematic Video Studio (Pixar-Grade Open-Source Suite) ==="

if command -v apt-get >/dev/null 2>&1; then
  sudo apt-get update -qq
  sudo apt-get install -y -qq ffmpeg melt frei0r-plugins sox imagemagick blender libcairo2-dev libpango1.0-dev pkg-config
elif command -v brew >/dev/null 2>&1; then
  brew install ffmpeg mlt sox imagemagick cairo pango pkg-config
  brew install --cask blender || true
else
  echo "Warning: neither apt-get nor brew found; install ffmpeg, melt, sox, imagemagick, and blender manually."
fi

python3 -m pip install -q --upgrade \
  opentimelineio \
  faster-whisper \
  soundfile \
  noisereduce \
  pyloudnorm \
  pedalboard \
  scenedetect \
  pysubs2 \
  opencv-python-headless \
  Pillow \
  scipy \
  manim

echo "=== Install complete. Running Walk Test... ==="
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
bash "$SCRIPT_DIR/walk-test.sh"
