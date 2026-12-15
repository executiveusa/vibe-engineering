# Provenance and local guardrails

Not vendored. Inspired by IndyDevDan's open-source hook architecture in https://github.com/disler/claude-code-hooks-mastery (MIT license, copyright disler) and paired with local Microsoft Neural Edge-TTS (`edge-tts`) + `ffplay` playback. Added 2026-12-15 at the owner's request.

- Runs locally on the owner's Surface only; audio plays on local speakers via `ffplay -nodisp -autoexit`.
- Voice engine priority (automatic, zero paid keys required):
  1. ElevenLabs (only if `ELEVENLABS_API_KEY` is already set)
  2. OpenAI TTS (only if `OPENAI_API_KEY` is already set)
  3. Microsoft Neural Edge-TTS (`en-GB-RyanNeural` default — free, realistic neural voice)
  4. Windows built-in SAPI (`System.Speech`) offline fallback
- Never speak, log, or transmit API keys, passwords, tokens, or private transcripts.
- Always back up `~/.claude/settings.json` and `~/.gemini/settings.json` before appending hooks; never delete or overwrite existing hooks (`orca`, `jcodemunch`, `rtk`, `frenemy`, etc.).
- Rollback: run `vibe-voice.py --off` to silence immediately, or restore the `.bak` settings files and delete `~/.vibe-voice/`.
