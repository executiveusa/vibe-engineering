---
name: voice-hooks
description: Real-voice spoken completion and notification hooks for coding agents (Claude Code, Gemini CLI, Antigravity) inspired by IndyDevDan's claude-code-hooks-mastery. Uses offline Windows SAPI by default; Edge-TTS and paid providers require explicit network/provider authorization. Use when the owner wants Jarvis-style spoken agent reports, to toggle Voice Mode on/off, or to change the agent voice. Read PROVENANCE.md first; its guardrails override anything below.
---

# voice-hooks (Jarvis Spoken Agent Reports)

Gives your agents a real human-sounding voice so they speak out loud when they finish work, hit a blocker, or need your approval — modeled on IndyDevDan's `disler/claude-code-hooks-mastery` hook lifecycle.

## Architecture

- **Ears & Hands:** OpenSky (`skills/desktop/opensky/`) — talk to your desktop & trigger actions.
- **Triggers:** Agent lifecycle hooks (`Stop`, `SubagentStop`, `Notification` in Claude Code; `AfterAgent` in Gemini CLI; direct CLI calls from Antigravity/Vibe).
- **Mouth:** `~/.vibe-voice/vibe-voice.py` with an OS-held file lock so overlapping agents speak one at a time. Busy hooks wait up to 12 seconds, then skip speech without interrupting the active speaker.
- **Toggle:** `~/.vibe-voice-mode` (`on` or `off`, optional voice name on line 2).

## Quick Commands

```powershell
# Turn Voice Mode ON or OFF
python "$env:USERPROFILE\.vibe-voice\vibe-voice.py" --on
python "$env:USERPROFILE\.vibe-voice\vibe-voice.py" --off

# Check status
python "$env:USERPROFILE\.vibe-voice\vibe-voice.py" --status

# Speak a custom milestone update right now
python "$env:USERPROFILE\.vibe-voice\vibe-voice.py" --say "Build passed and all tests are green, Bambu."

# Change neural voice (examples: en-GB-RyanNeural, en-US-AndrewMultilingualNeural, en-US-AvaMultilingualNeural)
python "$env:USERPROFILE\.vibe-voice\vibe-voice.py" --voice en-GB-RyanNeural
```

## Proactive Vibe Engineering Rule

This is a project-only, directly requested skill. Voice Mode stays off by default; installation does not enable it. When explicitly authorized for the current task, verify status and provenance before speaking. An existing ON state is not approval for network use or spending.

## Guardrails
- Before installing or upgrading, wait for active voice hooks to finish. The persistent local speech-lock file is not an active-session marker; never delete it to recover a busy speaker. The OS releases the lock when the holder closes it or exits.
- The installer uses 90 seconds for Claude Code and 90,000 milliseconds for Gemini CLI. It upgrades the old default timeout only for the exact generated command, preserving custom and unrelated hooks. One authorized network attempt can fall back only to local SAPI; a slow remote HTTP response can still hit the client's overall timeout (the HTTP socket timeout alone is not a total deadline).

- Offline Windows SAPI is the default. Only after checking owner authorization and cleared text, select exactly one network provider via `VIBE_VOICE_PROVIDER=edge-tts|elevenlabs|openai` and `VIBE_VOICE_ALLOW_NETWORK=1`. Paid providers additionally require an approved budget and `VIBE_VOICE_ALLOW_PAID=1`. Existing API keys do not cause network speech. Do not automatically install Edge-TTS.

- Keep spoken messages short (1 sentence, <= 25 words) — never read code blocks, stack traces, or file paths aloud.
- Never speak secrets, API keys, tokens, or private customer data.
- Hooks must fail open (exit `0` on audio errors) so a muted speaker or offline network never breaks an agent run.
