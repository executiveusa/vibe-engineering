"""Create a self-contained, synthetic or cleared scene WebAudio HRTF preview."""
import base64
import json
import subprocess
import sys
from pathlib import Path
from render import load_scene, read_scene

def make_preview(scene,output):
    # Run the exact same input validation as the renderer.
    data=load_scene(scene)
    for _ in read_scene(scene, data):
        pass
    # Allowlist only playback fields. A project may include private notes,
    # paths, or other metadata in its input manifest; never embed those.
    preview={"duration":data["duration"],"sources":[]}
    for i, src in enumerate(data["sources"]):
        mp3=subprocess.check_output(["ffmpeg","-v","error","-protocol_whitelist","file,pipe",
            "-f","wav","-i",str(scene.parent/src["file"]),
            "-t",str(data["duration"]),"-ac","1","-b:a","64k","-f","mp3","pipe:1"],timeout=120)
        label=src.get("name")
        if not isinstance(label,str) or not 1<=len(label)<=120:
            label=f"Source {i+1}"
        preview["sources"].append({"name":label,"gain":src["gain"],"keys":src["keys"],
            "audio":base64.b64encode(mp3).decode()})
    payload=json.dumps(preview,separators=(",",":")).replace("<","\\u003c")
    page=Path(__file__).with_name("preview.html").read_text()
    with output.open("x") as f:
        f.write(page.replace("/*SCENE_DATA*/{}",payload,1))

if __name__=="__main__":
    make_preview(Path(sys.argv[1]).resolve(),Path(sys.argv[2]))
