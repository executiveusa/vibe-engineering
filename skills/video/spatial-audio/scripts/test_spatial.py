"""Hardware-independent regression; SOFA direction check uses approved local dataset."""
import os
import tempfile
import unittest
import wave
from unittest.mock import patch
from pathlib import Path
import numpy as np
from render import hrtf, read_scene
from game_preview import make_preview
import json

class Spatial(unittest.TestCase):
    def test_left_right_hrtf(self):
        sofa=os.environ.get("SPATIAL_TEST_SOFA")
        if not sofa:
            self.skipTest("Set SPATIAL_TEST_SOFA to approved dataset")
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)
            (p/"hrtf.sofa").symlink_to(Path(sofa).resolve())
            t=np.arange(48000)/48000
            sig=.15*np.sin(2*np.pi*900*t)
            left=hrtf(sig,90,0,p)
            right=hrtf(sig,270,0,p)
            rms=lambda x: np.sqrt(np.mean(x*x,axis=0))
            l,r=rms(left),rms(right)
            self.assertGreater(l[0],l[1]*1.2)
            self.assertGreater(r[1],r[0]*1.2)
    def test_path_escape(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"scene.json"
            p.write_text(json.dumps({"duration":1,"sources":[{"file":"../escape.wav","gain":1,"keys":[[0,0,0,1],[1,0,0,1]]}]}))
            with self.assertRaisesRegex(ValueError,"basenames"):
                list(read_scene(p))
    def test_nan_duration(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/"scene.json"
            p.write_text('{"duration":NaN,"sources":[]}')
            with self.assertRaises(ValueError):
                list(read_scene(p))
    def test_game_preview_omits_non_playback_data(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            with wave.open(str(root/"private-stem.wav"),"wb") as f:
                f.setparams((1,2,48000,0,"NONE","not compressed"))
                f.writeframes(b"\x00\x00"*4800)
            scene=root/"scene.json"
            scene.write_text(json.dumps({"duration":.1,"private_note":"TOP_LEVEL_OMIT",
                "sources":[{"file":"private-stem.wav","name":"<safe title>","gain":1,
                "keys":[[0,0,0,1],[.1,0,0,1]],"private_note":"SOURCE_OMIT"}]}))
            out=root/"preview.html"
            with patch("game_preview.subprocess.check_output",return_value=b"test MP3") as ffmpeg:
                make_preview(scene,out)
                self.assertIn("file,pipe",ffmpeg.call_args.args[0])
            html=out.read_text()
            self.assertNotIn("TOP_LEVEL_OMIT",html)
            self.assertNotIn("SOURCE_OMIT",html)
            self.assertNotIn("private-stem.wav",html)
            self.assertNotIn("<safe title>",html)
            payload=html.split("const scene=",1)[1].split(";\n",1)[0]
            data=json.loads(payload)
            self.assertEqual(set(data),{"duration","sources"})
            self.assertEqual(set(data["sources"][0]),{"name","gain","keys","audio"})
            self.assertEqual(data["sources"][0]["name"],"<safe title>")
            self.assertIn("master.gain.value=.65/Math.max(1,scene.sources.reduce",html)
if __name__=="__main__": unittest.main()
