"""Create an original 20-second procedural sound scene, no external samples."""
import json
import sys
import wave
from pathlib import Path
import numpy as np

RATE = 48000
DURATION = 20
def main():
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=False)
    t = np.arange(RATE * DURATION) / RATE
    rng = np.random.default_rng(12)
    def save(name, signal):
        with wave.open(str(out / (name + ".wav")), "wb") as f:
            f.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
            f.writeframes((np.clip(signal, -.9, .9)*32767).astype("<i2").tobytes())
    fade = np.minimum(1, np.minimum(t, DURATION-t)*4)
    # A textured futuristic pulse circling the listener.
    orbit = (.20*np.sin(2*np.pi*180*t+.6*np.sin(2*np.pi*2*t))
             + .09*np.sin(2*np.pi*720*t) + .05*rng.normal(size=t.size))
    orbit *= (0.35+0.65*np.sin(np.pi*2*t)**2)*fade
    # Separate front ambience and an elevated chime towards the end.
    bed = (.035*np.sin(2*np.pi*55*t)+.018*np.sin(2*np.pi*82.5*t))*fade
    chime = np.zeros_like(t)
    for start in [13.5, 15, 16.5, 18]:
        d=t-start
        env=np.where(d>=0, np.exp(-np.maximum(d,0)*4)*np.minimum(np.maximum(d,0)*70,1),0)
        chime += .13*np.sin(2*np.pi*880*t)*env*fade
    save("orbit",orbit)
    save("bed",bed)
    save("chime",chime)
    scene={"duration":DURATION,"sources":[
        {"name":"orbit","file":"orbit.wav","gain":.85,"keys":[[0,0,0,1.5],[5,90,0,1.5],[10,180,0,1.5],[15,270,0,1.5],[20,360,0,1.5]]},
        {"name":"bed","file":"bed.wav","gain":.5,"keys":[[0,0,0,1],[20,0,0,1]]},
        {"name":"chime","file":"chime.wav","gain":.8,"keys":[[0,0,65,1.4],[20,0,65,1.4]]}]}
    (out/"scene.json").write_text(json.dumps(scene,indent=2)+"\n")
if __name__=="__main__":
    main()
