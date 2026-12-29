import importlib.util
import contextlib
import io
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time
import unittest
from unittest.mock import patch

SCRIPT = pathlib.Path(__file__).resolve().parents[1] / "skills/desktop/voice-hooks/vibe-voice.py"
spec = importlib.util.spec_from_file_location("desktop_voice", SCRIPT)
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)

class DesktopVoiceTest(unittest.TestCase):
    def test_keys_do_not_authorize_network(self):
        with patch.dict(os.environ, {"OPENAI_API_KEY": "fixture", "ELEVENLABS_API_KEY": "fixture"}, clear=True):
            self.assertEqual(voice.approved_provider(), "windows-sapi")
        with patch.dict(os.environ, {"OPENAI_API_KEY": "fixture", "VIBE_VOICE_PROVIDER": "openai", "VIBE_VOICE_ALLOW_NETWORK": "1"}, clear=True):
            self.assertEqual(voice.approved_provider(), "windows-sapi")

    def test_explicit_provider_only_and_no_paid_fallback(self):
        with patch.dict(os.environ, {"OPENAI_API_KEY": "fixture", "ELEVENLABS_API_KEY": "fixture",
                                    "VIBE_VOICE_PROVIDER": "openai", "VIBE_VOICE_ALLOW_NETWORK": "1",
                                    "VIBE_VOICE_ALLOW_PAID": "1"}, clear=True):
            with patch.object(voice, "acquire_lock", return_value=True), patch.object(voice, "release_lock"), \
                 patch.object(voice, "speak_openai", return_value=False) as openai, \
                 patch.object(voice, "speak_elevenlabs") as eleven, patch.object(voice, "speak_edge_tts") as edge, \
                 patch.object(voice, "speak_sapi", return_value=True):
                self.assertEqual(voice.speak("fixture", "default"), "windows-sapi")
                openai.assert_called_once()
                eleven.assert_not_called()
                edge.assert_not_called()

    def test_private_notification_is_never_copied_to_speech(self):
        self.assertNotIn("fixture-private", voice.message_for_hook("Notification", {"message":"fixture-private"}))

    def test_installer_does_not_enable_voice(self):
        source = SCRIPT.with_name("install-voice-hooks.ps1").read_text()
        self.assertNotIn("') --on", source)

    def test_lock_contenders_preserve_live_owner_and_crash_releases(self):
        with tempfile.TemporaryDirectory() as td:
            lock_path = pathlib.Path(td) / "speak.lock"
            lock_path.touch()
            old = time.time() - 60
            os.utime(lock_path, (old, old))
            worker = """
import importlib.util, pathlib, sys
spec = importlib.util.spec_from_file_location("desktop_voice", sys.argv[1])
voice = importlib.util.module_from_spec(spec)
spec.loader.exec_module(voice)
voice.LOCK_FILE = pathlib.Path(sys.argv[2])
fd = voice.acquire_lock(0.5)
if fd is None:
    sys.exit(1)
print("owned", flush=True)
sys.stdin.read(1)
voice.release_lock(fd)
"""
            child = subprocess.Popen(
                [sys.executable, "-B", "-c", worker, str(SCRIPT), str(lock_path)],
                stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                text=True,
            )
            try:
                self.assertEqual(child.stdout.readline().strip(), "owned")
                # A live owner must survive even when the file looks expired.
                os.utime(lock_path, (old, old))
                with patch.object(voice, "LOCK_FILE", lock_path):
                    self.assertIsNone(voice.acquire_lock(0.5))
                    self.assertTrue(lock_path.exists())
                    # Simulate a holder disappearing without running finally.
                    child.kill()
                    child.wait(timeout=5)
                    after_crash = voice.acquire_lock(0.5)
                    self.assertIsNotNone(after_crash)
                    try:
                        self.assertIsNone(voice.acquire_lock(0.1))
                    finally:
                        voice.release_lock(after_crash)
                    self.assertTrue(lock_path.exists())
                    next_owner = voice.acquire_lock(0.5)
                    self.assertIsNotNone(next_owner)
                    voice.release_lock(next_owner)
            finally:
                if child.poll() is None:
                    child.kill()
                    child.wait(timeout=5)
                child.communicate()

    def test_busy_hook_does_not_speak_or_release_another_owner(self):
        with patch.object(voice, "acquire_lock", return_value=None), \
             patch.object(voice, "release_lock") as release, \
             patch.object(voice, "approved_provider") as provider, \
             patch.object(voice, "speak_sapi") as sapi:
            self.assertEqual(voice.speak("fixture", "default"), "busy")
            release.assert_not_called()
            provider.assert_not_called()
            sapi.assert_not_called()

    def test_speaker_exception_releases_only_its_own_lock(self):
        with tempfile.TemporaryDirectory() as td:
            lock_path = pathlib.Path(td) / "speak.lock"
            with patch.object(voice, "LOCK_FILE", lock_path), \
                 patch.object(voice, "approved_provider", return_value="windows-sapi"), \
                 patch.object(voice, "speak_sapi", side_effect=RuntimeError("fixture")):
                with self.assertRaises(RuntimeError):
                    voice.speak("fixture", "default")
                fd = voice.acquire_lock(0.5)
                self.assertIsNotNone(fd)
                voice.release_lock(fd)

    def test_hook_timeouts_use_client_units_and_upgrade_only_legacy_default(self):
        installer = SCRIPT.with_name("install-voice-hooks.ps1").read_text()
        python = installer.split("$mergeScript = @'\n", 1)[1].split("\n'@", 1)[0]
        with tempfile.TemporaryDirectory() as td:
            home = pathlib.Path(td)
            claude = home / ".claude/settings.json"
            gemini = home / ".gemini/settings.json"
            for settings in (claude, gemini):
                settings.parent.mkdir()
            exact = '"fixture-python" "fixture-vibe-voice.py" --hook AfterAgent'
            unrelated = {"type": "command", "command": "fixture-tool", "timeout": 15}
            customized = {"type": "command", "command": "custom-vibe-voice.py", "timeout": 123456}
            claude.write_text(json.dumps({"hooks": {"Stop": [{"hooks": [unrelated]}]}}))
            gemini.write_text(json.dumps({"hooks": {"AfterAgent": [{"hooks": [
                {"type": "command", "command": exact, "timeout": 15},
                unrelated, customized,
            ]}]}, "keep": True}))
            for _ in range(2):
                with patch.object(pathlib.Path, "home", return_value=home), \
                     patch.object(sys, "argv", ["installer", "fixture-python", "fixture-vibe-voice.py"]), \
                     contextlib.redirect_stdout(io.StringIO()):
                    exec(compile(python, "installer-merge.py", "exec"), {})
                g = json.loads(gemini.read_text())
                self.assertTrue(g["keep"])
                self.assertEqual(g["hooks"]["AfterAgent"][0]["hooks"], [
                    {"type": "command", "command": exact, "timeout": 90000},
                    unrelated, customized,
                ])
                self.assertEqual(len(g["hooks"]["AfterAgent"]), 1)
                c = json.loads(claude.read_text())["hooks"]
                self.assertEqual(c["Stop"][0]["hooks"], [unrelated])
                self.assertEqual(len(c["Stop"]), 2)
                for event in ("Stop", "SubagentStop", "Notification"):
                    self.assertEqual(c[event][-1]["hooks"][0]["timeout"], 90)
            # A brand new Gemini installation uses milliseconds too.
            gemini.write_text("{}")
            with patch.object(pathlib.Path, "home", return_value=home), \
                 patch.object(sys, "argv", ["installer", "fixture-python", "fixture-vibe-voice.py"]), \
                 contextlib.redirect_stdout(io.StringIO()):
                exec(compile(python, "installer-merge.py", "exec"), {})
            self.assertEqual(json.loads(gemini.read_text())["hooks"]["AfterAgent"][0]["hooks"][0]["timeout"], 90000)

    def test_music_token_stays_on_pinned_loopback(self):
        script = SCRIPT.parent.parent / "tars-media/bars-music.py"
        music_spec = importlib.util.spec_from_file_location("desktop_music", script)
        music = importlib.util.module_from_spec(music_spec)
        music_spec.loader.exec_module(music)
        self.assertEqual(music.local_base("http://localhost:8080/"), "http://127.0.0.1:8080")
        for url in ("https://example.com", "http://127.0.0.1:8081", "http://user@localhost:8080", "http://localhost:8080/a"):
            with patch.dict(os.environ, {"TRAILMIXX_URL": url}), patch.object(music.urllib.request, "build_opener") as opener:
                with self.assertRaises(ValueError):
                    music.req("/api/state")
                opener.assert_not_called()
        self.assertIsNone(music.NoRedirect().redirect_request(None, None, 302, "", {}, "https://example.com"))
        self.assertIsNone(voice.NoVoiceRedirect().redirect_request(None, None, 302, "", {}, "https://example.com"))

if __name__ == "__main__":
    unittest.main()
