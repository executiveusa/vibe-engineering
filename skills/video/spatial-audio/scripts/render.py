"""Bounded, local scene renderer. Never calls a network service."""
import argparse
import hashlib
import json
import subprocess
import tempfile
import wave
from pathlib import Path
import numpy as np

RATE = 48000
def checked_number(x, lo, hi):
    if isinstance(x, bool) or not isinstance(x, (int,float)) or not lo <= x <= hi:
        raise ValueError("Invalid numeric scene field")
    return float(x)

def load_scene(path):
    if path.stat().st_size > 256_000:
        raise ValueError("Scene too large")
    return json.loads(path.read_text())

def read_scene(path, data=None):
    s=load_scene(path) if data is None else data
    dur=checked_number(s["duration"],.1,120)
    sources=s["sources"]
    if not isinstance(sources,list) or not 1<=len(sources)<=16:
        raise ValueError("Require 1–16 sources")
    count=round(dur*RATE)
    t=np.arange(count)/RATE
    for src in sources:
        filename=src["file"]
        if not isinstance(filename,str) or Path(filename).name!=filename or not filename.endswith(".wav"):
            raise ValueError("Use local WAV basenames only")
        fpath=path.parent/filename
        if fpath.is_symlink() or not fpath.is_file():
            raise ValueError("Stem must be a regular local file")
        gain=checked_number(src["gain"],0,1)
        keys=src["keys"]
        if not isinstance(keys,list) or not 2<=len(keys)<=1000:
            raise ValueError("Require 2–1000 keyframes")
        if any(not isinstance(k,list) or len(k)!=4 for k in keys):
            raise ValueError("Each key must be time, azimuth, elevation, distance")
        k=np.array([[checked_number(v,*b) for v,b in zip(row,[(0,dur),(-36000,36000),(-90,90),(1,1000)])] for row in keys])
        if k[0,0]!=0 or k[-1,0]!=dur or not np.all(np.diff(k[:,0])>0):
            raise ValueError("Keyframes must strictly span the scene")
        with wave.open(str(fpath),"rb") as f:
            if (f.getnchannels(),f.getsampwidth(),f.getframerate(),f.getcomptype())!=(1,2,RATE,"NONE"):
                raise ValueError("Require mono 48 kHz PCM16 WAV")
            pcm=np.frombuffer(f.readframes(count),dtype="<i2").astype(np.float64)/32768
        x=np.zeros(count)
        x[:len(pcm)]=pcm
        a,e,r=(np.interp(t,k[:,0],k[:,i]) for i in range(1,4))
        a,e=np.deg2rad(a),np.deg2rad(e)
        xyz=np.stack((np.cos(e)*np.cos(a),np.cos(e)*np.sin(a),np.sin(e)),axis=1)
        yield x*gain/r,a,xyz

def hrtf(bus,az,el,work):
    # Controlled local SOFA basename, numeric positions, no shell interpolation.
    cmd=["ffmpeg","-v","error","-f","f32le","-ar",str(RATE),"-ac","1","-i","pipe:0",
         "-af",f"pan=stereo|FL=c0|FR=0*c0,sofalizer=sofa=hrtf.sofa:speakers=FL {az} {el}|FR 0 0:type=freq",
         "-ar",str(RATE),"-ac","2","-f","f32le","pipe:1"]
    result=subprocess.run(cmd,input=np.asarray(bus,dtype="<f4").tobytes(),cwd=work,
                          stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True,timeout=120)
    y=np.frombuffer(result.stdout,dtype="<f4").reshape(-1,2)
    if len(y)!=len(bus) or not np.isfinite(y).all():
        raise ValueError("HRTF duration or sample failure")
    return y

def write_wav(path,x):
    if not np.isfinite(x).all():
        raise ValueError("Non-finite signal")
    peak=float(np.max(np.abs(x)))
    scale=min(1,.75/max(peak,1e-12))
    with wave.open(str(path),"wb") as f:
        f.setparams((x.shape[1],2,RATE,0,"NONE","not compressed"))
        f.writeframes(np.rint(x*scale*32767).astype("<i2").tobytes())
    return {"channels":x.shape[1],"samples":len(x),"scale":scale,
            "peak":peak*scale,"sha256":hashlib.sha256(path.read_bytes()).hexdigest()}

def render(path,out,sofa):
    if not sofa.is_file() or sofa.stat().st_size>100_000_000:
        raise ValueError("Provide a bounded approved SOFA file")
    out.mkdir(parents=True,exist_ok=False)
    amb=surround=buses=None
    # Speaker axis list: front, left, back, right, up, down.
    for sig,a,xyz in read_scene(path):
        n=len(sig)
        if amb is None:
            amb=np.zeros((n,4)); surround=np.zeros((n,6)); buses=np.zeros((n,6))
        amb+=sig[:,None]*np.column_stack((np.ones(n),xyz[:,1],xyz[:,2],xyz[:,0]))
        w=np.maximum(0,np.column_stack((xyz[:,0],xyz[:,1],-xyz[:,0],-xyz[:,1],xyz[:,2],-xyz[:,2])))
        # 5.1 horizontal triangle panning, nearest speaker pair, no LFE by default.
        angle=np.mod(np.rad2deg(a),360)
        positions=[0,30,110,250,330,360]
        indexes=[2,0,4,5,1,2]
        for i,(lo,hi) in enumerate(zip(positions,positions[1:])):
            mask=(angle>=lo)&(angle<hi)
            f=(angle[mask]-lo)/(hi-lo)*np.pi/2
            surround[mask,indexes[i]]+=sig[mask]*np.cos(f)
            surround[mask,indexes[i+1]]+=sig[mask]*np.sin(f)
        buses+=sig[:,None]*w
    headphone=np.zeros((len(amb),2))
    with tempfile.TemporaryDirectory() as tmp:
        work=Path(tmp)
        (work/"hrtf.sofa").symlink_to(sofa.resolve())
        for i,(az,el) in enumerate([(0,0),(90,0),(180,0),(270,0),(0,90),(0,-90)]):
            if np.any(buses[:,i]):
                headphone+=hrtf(buses[:,i],az,el,work)
    receipt={"sample_rate":RATE,"format":"PCM16","paid_calls":0,
             "scene_sha256":hashlib.sha256(path.read_bytes()).hexdigest(),
             "sofa_sha256":hashlib.sha256(sofa.read_bytes()).hexdigest(),
             "orders":{"ambix.wav":["W","Y","Z","X"],"surround.wav":["FL","FR","FC","LFE","BL","BR"],"headphones.wav":["L","R"]},
             "files":{name:write_wav(out/name,data) for name,data in
             [("ambix.wav",amb),("surround.wav",surround),("headphones.wav",headphone)]}}
    # Give 5.1 a physical channel-layout tag using FFmpeg; do not touch the AmbiX PCM order.
    tmpfile=out/"surround-tagged.wav"
    subprocess.run(["ffmpeg","-v","error","-i",str(out/"surround.wav"),"-channel_layout","5.1","-c:a","pcm_s16le",str(tmpfile)],check=True,timeout=120)
    tmpfile.replace(out/"surround.wav")
    receipt["files"]["surround.wav"]["sha256"]=hashlib.sha256((out/"surround.wav").read_bytes()).hexdigest()
    (out/"receipt.json").write_text(json.dumps(receipt,indent=2)+"\n")

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("scene",type=Path);p.add_argument("output",type=Path)
    p.add_argument("--sofa",type=Path,required=True)
    a=p.parse_args()
    render(a.scene.resolve(),a.output.resolve(),a.sofa.resolve())
