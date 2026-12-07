#!/usr/bin/env bash
set -euo pipefail

echo "=== Installing Cinematic Video Studio (Open-Source Master-Film Suite) ==="

if command -v apt-get >/dev/null 2>&1; then
  sudo apt-get update -qq
  sudo apt-get install -y -qq ffmpeg melt frei0r-plugins sox imagemagick
elif command -v brew >/dev/null 2>&1; then
  brew install ffmpeg mlt sox imagemagick
else
  echo "Warning: neither apt-get nor brew found; ensure ffmpeg, melt, sox, and imagemagick are installed."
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
  scipy

echo "=== Verifying Studio Toolchain ==="
ffmpeg -version | head -n 1
melt --version | head -n 1 || true
python3 -c '
for pkg in ["opentimelineio", "faster_whisper", "soundfile", "noisereduce", "pyloudnorm", "pedalboard", "scenedetect", "pysubs2", "cv2", "PIL", "scipy"]:
    __import__(pkg)
    print(f"  [READY] {pkg}")
'
echo "=== Cinematic Video Studio Ready ==="
