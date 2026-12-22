"""Hardware-independent regression; SOFA direction check uses approved local dataset."""
import os
import tempfile
import unittest
from pathlib import Path
import numpy as np
from render import hrtf, read_scene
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
if __name__=="__main__": unittest.main()
