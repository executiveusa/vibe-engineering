import importlib.util
import os
import pathlib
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
