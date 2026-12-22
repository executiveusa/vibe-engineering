#!/usr/bin/env python3
"""
Vibe Engineering Real-Voice Hook & TTS Runner (Windows/Cross-Platform)
Inspired by IndyDevDan (disler/claude-code-hooks-mastery).

Windows SAPI is the offline default. Network speech requires an explicitly selected
provider and VIBE_VOICE_ALLOW_NETWORK=1; paid providers additionally require
VIBE_VOICE_ALLOW_PAID=1. Never infer approval from installed keys.

Always exits 0 in hook mode so audio issues never break agent runs.
"""
import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

HOME = pathlib.Path.home()
STATE_FILE = HOME / ".vibe-voice-mode"
LOCK_FILE = HOME / ".vibe-voice" / "speak.lock"
DEFAULT_VOICE = "en-GB-RyanNeural"  # Crisp Jarvis-style British neural voice


def read_state():
    if not STATE_FILE.exists():
        return {"enabled": False, "voice": DEFAULT_VOICE}
    lines = [ln.strip() for ln in STATE_FILE.read_text(encoding="utf-8", errors="ignore").splitlines() if ln.strip()]
    enabled = bool(lines) and lines[0].lower() in ("on", "true", "1", "yes")
    voice = lines[1] if len(lines) > 1 else DEFAULT_VOICE
    return {"enabled": enabled, "voice": voice}


def write_state(enabled: bool, voice: str):
    STATE_FILE.write_text(f"{'on' if enabled else 'off'}\n{voice}\n", encoding="utf-8")


def find_edge_tts_cmd():
    for c in [shutil.which("edge-tts"), str(HOME / "AppData/Local/hermes/hermes-agent/venv/Scripts/edge-tts.exe")]:
        if c and pathlib.Path(c).exists():
            return [c]
    return None


def find_ffplay():
    candidates = [
        shutil.which("ffplay"),
        str(HOME / "AppData/Local/Microsoft/WinGet/Links/ffplay.exe"),
    ]
    for c in candidates:
        if c and pathlib.Path(c).exists():
            return c
    return None


def play_audio(path: pathlib.Path):
    ffplay = find_ffplay()
    if ffplay:
        subprocess.run(
            [ffplay, "-nodisp", "-autoexit", "-loglevel", "quiet", str(path)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=30,
            check=False,
        )
        return True
    # Windows PowerShell MediaPlayer fallback
    if os.name == "nt":
        ps = (
            "Add-Type -AssemblyName presentationCore; "
            "$p = New-Object System.Windows.Media.MediaPlayer; "
            f"$p.Open([Uri]'{str(path)}'); $p.Play(); Start-Sleep -Seconds 5; $p.Stop()"
        )
        subprocess.run(["powershell", "-NoProfile", "-Command", ps], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=20, check=False)
        return True
    return False


class NoVoiceRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def voice_open(request):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoVoiceRedirect())
    return opener.open(request, timeout=12)


def speak_elevenlabs(text: str, out_mp3: pathlib.Path) -> bool:
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        return False
    voice_id = os.environ.get("VIBE_ELEVENLABS_VOICE_ID", "JBFqnCBsd6RMkjVDRZzb")  # George (British)
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", voice_id):
        return False
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = json.dumps({"text": text, "model_id": "eleven_turbo_v2_5"}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        with voice_open(req) as resp:
            out_mp3.write_bytes(resp.read())
        return play_audio(out_mp3)
    except Exception:
        return False


def speak_openai(text: str, out_mp3: pathlib.Path) -> bool:
    key = os.environ.get("OPENAI_API_KEY")
    if not key:
        return False
    url = "https://api.openai.com/v1/audio/speech"
    payload = json.dumps({"model": "gpt-4o-mini-tts", "voice": os.environ.get("VIBE_OPENAI_VOICE", "onyx"), "input": text}).encode("utf-8")
    req = urllib.request.Request(url, data=payload, headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"})
    try:
        with voice_open(req) as resp:
            out_mp3.write_bytes(resp.read())
        return play_audio(out_mp3)
    except Exception:
        return False


def speak_edge_tts(text: str, voice: str, out_mp3: pathlib.Path) -> bool:
    cmd = find_edge_tts_cmd()
    if not cmd:
        return False
    try:
        res = subprocess.run(
            [*cmd, "--voice", voice, "--text", text, "--write-media", str(out_mp3)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=25,
            check=False,
        )
        if res.returncode == 0 and out_mp3.exists() and out_mp3.stat().st_size > 100:
            return play_audio(out_mp3)
    except Exception:
        pass
    return False


def speak_sapi(text: str) -> bool:
    if os.name != "nt":
        return False
    safe = text.replace("'", " ")
    ps = f"Add-Type -AssemblyName System.Speech; (New-Object System.Speech.Synthesis.SpeechSynthesizer).Speak('{safe}')"
    try:
        subprocess.run(["powershell", "-NoProfile", "-Command", ps], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=15, check=False)
        return True
    except Exception:
        return False


def _try_lock(fd: int) -> None:
    if os.name == "nt":
        import msvcrt
        os.lseek(fd, 0, os.SEEK_SET)
        msvcrt.locking(fd, msvcrt.LK_NBLCK, 1)
    else:
        import fcntl
        fcntl.flock(fd, fcntl.LOCK_EX | fcntl.LOCK_NB)


def acquire_lock(timeout_s: float = 12.0):
    # Hold the kernel lock on this specific descriptor until speech finishes.
    # A stale file is harmless: a dead process releases its lock automatically.
    # Never delete the file, since unlinking it can create two lock identities.
    try:
        LOCK_FILE.parent.mkdir(parents=True, exist_ok=True)
        fd = os.open(str(LOCK_FILE), os.O_CREAT | os.O_RDWR, 0o600)
    except OSError:
        return None
    deadline = time.monotonic() + timeout_s
    while True:
        try:
            _try_lock(fd)
            return fd
        except OSError:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                os.close(fd)
                return None
            time.sleep(min(0.2, remaining))


def release_lock(fd: int):
    # Closing only the acquired descriptor releases its lock, never a new owner's.
    os.close(fd)


def approved_provider():
    provider = os.environ.get("VIBE_VOICE_PROVIDER", "windows-sapi")
    if os.environ.get("VIBE_VOICE_ALLOW_NETWORK") != "1":
        return "windows-sapi"
    if provider == "edge-tts":
        return provider if find_edge_tts_cmd() else "windows-sapi"
    if os.environ.get("VIBE_VOICE_ALLOW_PAID") == "1":
        if provider == "elevenlabs" and os.environ.get("ELEVENLABS_API_KEY"):
            return provider
        if provider == "openai" and os.environ.get("OPENAI_API_KEY"):
            return provider
    return "windows-sapi"


def speak(text: str, voice: str) -> str:
    clean = " ".join(text.strip().split())[:240]
    if not clean:
        return "empty"
    lock_fd = acquire_lock()
    if lock_fd is None:
        return "busy"
    try:
        with tempfile.TemporaryDirectory(prefix="vibe-voice-") as td:
            mp3 = pathlib.Path(td) / "speech.mp3"
            provider = approved_provider()
            # After one network attempt, fall back to offline speech only.
            if provider == "elevenlabs" and speak_elevenlabs(clean, mp3):
                return provider
            if provider == "openai" and speak_openai(clean, mp3):
                return provider
            if provider == "edge-tts" and speak_edge_tts(clean, voice, mp3):
                return provider
            if speak_sapi(clean):
                return "windows-sapi"
            return "none"
    finally:
        release_lock(lock_fd)


def message_for_hook(event: str, payload: dict) -> str:
    ev = (event or payload.get("hook_event_name") or "").lower()
    if ev in ("stop", "afteragent"):
        return "Task complete, Bambu. Ready for your review."
    if ev == "subagentstop":
        return "Subagent finished its run."
    if ev in ("notification", "permissionrequest"):
        return "Heads up, Bambu. Your agent needs your input."
    return "Agent update ready."


def main():
    p = argparse.ArgumentParser(description="Vibe Engineering Voice Hook Runner")
    p.add_argument("--on", action="store_true", help="Enable Voice Mode")
    p.add_argument("--off", action="store_true", help="Disable Voice Mode")
    p.add_argument("--status", action="store_true", help="Print Voice Mode status")
    p.add_argument("--voice", type=str, help="Set neural voice name")
    p.add_argument("--say", type=str, help="Speak text immediately (ignores off state if --force)")
    p.add_argument("--force", action="store_true", help="Speak even if Voice Mode is off")
    p.add_argument("--hook", type=str, help="Run as an agent lifecycle hook (Stop, SubagentStop, Notification, AfterAgent)")
    args = p.parse_args()

    state = read_state()

    if args.voice:
        state["voice"] = args.voice
        write_state(state["enabled"], state["voice"])
        print(f"Voice set to: {state['voice']}")
        return 0

    if args.on:
        write_state(True, state["voice"])
        print(f"Voice Mode: ON (voice={state['voice']})")
        return 0

    if args.off:
        write_state(False, state["voice"])
        print("Voice Mode: OFF")
        return 0

    if args.status:
        engine = approved_provider()
        print(json.dumps({
            "voice_mode": "on" if state["enabled"] else "off",
            "voice": state["voice"],
            "active_engine": engine,
            "edge_tts_ready": bool(find_edge_tts_cmd()),
            "ffplay_ready": bool(find_ffplay()),
        }, indent=2))
        return 0

    if args.say:
        if state["enabled"] or args.force:
            used = speak(args.say, state["voice"])
            print(f"Spoke via {used}")
        else:
            print("Voice Mode is OFF (use --on or --force)")
        return 0

    if args.hook:
        # Always drain stdin safely in hook mode
        payload = {}
        try:
            if not sys.stdin.isatty():
                raw = sys.stdin.read().strip()
                if raw:
                    payload = json.loads(raw)
        except Exception:
            payload = {}
        if state["enabled"]:
            msg = message_for_hook(args.hook, payload)
            speak(msg, state["voice"])
        return 0

    p.print_help()
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:
        sys.exit(0)
