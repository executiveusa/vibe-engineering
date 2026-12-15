---
name: voice-hooks
description: Real-voice spoken completion and notification hooks for coding agents (Claude Code, Gemini CLI, Antigravity) inspired by IndyDevDan's claude-code-hooks-mastery. Uses local neural voice (Edge-TTS en-GB-RyanNeural by default, upgrading automatically to ElevenLabs or OpenAI TTS if keys exist). Use when the owner wants Jarvis-style spoken agent reports, to toggle Voice Mode on/off, or to change the agent voice. Read PROVENANCE.md first; its guardrails override anything below.
---

# voice-hooks (Jarvis Spoken Agent Reports)

Gives your agents a real human-sounding voice so they speak out loud when they finish work, hit a blocker, or need your approval — modeled on IndyDevDan's `disler/claude-code-hooks-mastery` hook lifecycle.

## Architecture

- **Ears & Hands:** OpenSky (`skills/desktop/opensky/`) — talk to your desktop & trigger actions.
- **Triggers:** Agent lifecycle hooks (`Stop`, `SubagentStop`, `Notification` in Claude Code; `AfterAgent` in Gemini CLI; direct CLI calls from Antigravity/Vibe).
- **Mouth:** `~/.vibe-voice/vibe-voice.py` with file-lock queuing so overlapping agents speak one at a time.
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

When Vibe Engineering is activated (see `SOUL.md`):
1. Check `python "$env:USERPROFILE\.vibe-voice\vibe-voice.py" --status`.
2. If Voice Mode is `off`, proactively ask the owner if they want Voice Mode turned on for this session.
3. If Voice Mode is `on`, speak short 1-sentence completion and decision summaries at key milestones.

## Guardrails

- Keep spoken messages short (1 sentence, <= 25 words) — never read code blocks, stack traces, or file paths aloud.
- Never speak secrets, API keys, tokens, or private customer data.
- Hooks must fail open (exit `0` on audio errors) so a muted speaker or offline network never breaks an agent run.
