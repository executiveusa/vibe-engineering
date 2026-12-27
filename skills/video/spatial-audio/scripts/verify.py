"""Validate actual PCM stream data using ffprobe and FFmpeg."""
import hashlib
import json
import subprocess
import sys
from pathlib import Path
import numpy as np

def verify(out):
    receipt=json.loads((out/"receipt.json").read_text())
    expected={"ambix.wav":4,"surround.wav":6,"headphones.wav":2}
    assert set(receipt["files"])==set(expected)
    samples=set()
    for name,n in expected.items():
        p=out/name
        data=receipt["files"][name]
        assert hashlib.sha256(p.read_bytes()).hexdigest()==data["sha256"]
        stream=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-of","json",str(p)]))["streams"][0]
        assert stream["channels"]==n and stream["sample_rate"]=="48000"
        if name=="surround.wav":
            assert stream["channel_layout"]=="5.1"
        pcm=subprocess.check_output(["ffmpeg","-v","error","-i",str(p),"-f","f32le","pipe:1"])
        a=np.frombuffer(pcm,dtype="<f4").reshape(-1,n)
        assert len(a)==data["samples"] and 0<np.max(np.abs(a))<=.751
        assert np.isfinite(a).all()
        if name=="surround.wav": assert np.max(np.abs(a[:,3]))==0
        samples.add(len(a))
        print(f"{name}: {n}ch, 48kHz, {len(a)/48000:.2f}s, peak {np.max(np.abs(a)):.3f}, hash PASS")
    assert len(samples)==1
if __name__=="__main__":
    verify(Path(sys.argv[1]))
