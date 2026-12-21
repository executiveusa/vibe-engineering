---
name: voicestudio
description: Local-first open-source AI voice cloning, voice design, text-to-speech, dubbing, and transcription via VoiceStudio (debpalash/VoiceStudio) over local MCP (/mcp) or OpenAI-compatible HTTP (/v1/audio/speech). Use when generating zero-credit voiceovers, promo drops, bilingual dubs, or agent speech for BARS, Hermes, Antigravity, or New World Kids.
---

# VoiceStudio (Local Zero-Credit Voice & MCP Skill)

VoiceStudio (`https://github.com/debpalash/VoiceStudio`) is a free, open-source, fully local ElevenLabs alternative supporting voice cloning (5–15s reference audio), voice design, video dubbing, transcription, and multi-voice audiobooks in 600+ languages.

## Mandatory Guardrails (Non-Negotiable)

1. **Commercial License Gate:**
   - VoiceStudio's default engine (`k2-fsa/OmniVoice`) uses **CC-BY-NC (Non-Commercial)** weights.
   - **STOP before any commercial, monetized, or licensed client output** (including licensed BARS character deployments, monetized YouTube channels, or Affromations SPC client deliverables): open VoiceStudio's **Model Manager** and switch to a **commercially cleared engine (Apache-2.0 / MIT weights)**.
2. **Voice Consent Gate:**
   - Only clone the owner's voice, a voice actor with a signed commercial release, or a newly designed synthetic voice (`design_voice`).
   - **NEVER** clone celebrities, youth/minors, or any person without explicit written consent.
3. **Hardware Fit:**
   - Run VoiceStudio on an Apple Silicon Mac, Windows/Linux GPU box (6 GB+ VRAM recommended), or dedicated GPU server — not on small CPU-only cloud VMs.
   - On modest laptops without a 6 GB+ GPU, switch to lighter models (**CSM 1B + Whisper Tiny**).
4. **Security & Network Boundary:**
   - Keep `/mcp` on `127.0.0.1:3900` (localhost) by default.
   - If calling remotely over Tailscale Serve, require both `OMNIVOICE_MCP_OVER_TAILSCALE=1` and `OMNIVOICE_MCP_REQUIRE_API_KEY=1` (never expose `/mcp` to the open internet).

## Connection Endpoints

| Mode | Endpoint | Use When |
| --- | --- | --- |
| **MCP Server** | `http://127.0.0.1:3900/mcp` | Antigravity, Claude Code, Cursor, or BARS calling `generate_speech`, `clone_voice`, `design_voice`, `list_voices`, `transcribe`. |
| **OpenAI-Compatible TTS HTTP** | `POST http://127.0.0.1:3900/v1/audio/speech` | BARS (`VOICESTUDIO_URL=http://127.0.0.1:3900`) or Hermes speaking replies directly. |
| **Official Upstream Skill** | `npx skills add debpalash/VoiceStudio` | Installing full upstream audio workflow prompts. |

## Quick Workflow (BARS / DJ Promo / Bilingual Dubs)

1. Confirm VoiceStudio is running locally and check the active engine license (`commercial` vs `non-commercial`).
2. Select a saved consented `voice_id` (or `design_voice` for a licensed character persona).
3. Generate speech via MCP or `/v1/audio/speech` with `OMNIVOICE_MCP_OUTPUT_MODE=files` so audio bytes stay out of LLM context.
4. For video promos or documentaries, finish audio to `-16 LUFS` / `<= -2 dBTP` using `skills/cinematic-video-studio/`.
