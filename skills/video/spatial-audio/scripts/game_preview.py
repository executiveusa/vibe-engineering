"""Create a self-contained, synthetic or cleared scene WebAudio HRTF preview."""
import base64
import json
import subprocess
import sys
from pathlib import Path
from render import read_scene

def make_preview(scene,output):
    # Run the exact same input validation as the renderer.
    for _ in read_scene(scene):
        pass
    data=json.loads(scene.read_text())
    for src in data["sources"]:
        # Embed only the explicitly selected, bounded mono source audio; no network.
        mp3=subprocess.check_output(["ffmpeg","-v","error","-i",str(scene.parent/src["file"]),
            "-t",str(data["duration"]),"-ac","1","-b:a","64k","-f","mp3","pipe:1"],timeout=120)
        src["audio"]=base64.b64encode(mp3).decode()
    payload=json.dumps(data,separators=(",",":")).replace("<","\\u003c")
    page=Path(__file__).with_name("preview.html").read_text()
    with output.open("x") as f:
        f.write(page.replace("/*SCENE_DATA*/{}",payload,1))

if __name__=="__main__":
    make_preview(Path(sys.argv[1]).resolve(),Path(sys.argv[2]))
