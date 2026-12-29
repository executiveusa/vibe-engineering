# Provenance and local guardrails

Not vendored. Inspired by IndyDevDan's open-source hook architecture in https://github.com/disler/claude-code-hooks-mastery (MIT license, copyright disler) and paired with local Microsoft Neural Edge-TTS (`edge-tts`) + `ffplay` playback. Added 2026-12-15 at the owner's request.

- Runs locally on the owner's Surface only; audio plays on local speakers via `ffplay -nodisp -autoexit`.
- Offline Windows SAPI default. Network speech requires explicit provider selection and `VIBE_VOICE_ALLOW_NETWORK=1` after owner-approved text. Paid ElevenLabs/OpenAI additionally require `VIBE_VOICE_ALLOW_PAID=1` and an approved budget. No automatic cloud fallback or dependency install; a key alone grants no authority. Hook messages are generic and do not forward notification payloads.
- Never speak, log, or transmit API keys, passwords, tokens, or private transcripts.
- Always back up `~/.claude/settings.json` and `~/.gemini/settings.json` before adding hooks or migrating the old generated timeout; never delete or overwrite unrelated or custom hooks (`orca`, `jcodemunch`, `rtk`, `frenemy`, etc.).
- Hook timeout units: [Claude Code hook reference](https://code.claude.com/docs/en/hooks) (seconds); [Gemini CLI hooks reference](https://geminicli.com/docs/hooks/reference/) (milliseconds). Wait for active hooks to finish before upgrading; no age-based lock deletion.
- Rollback: run `vibe-voice.py --off` to silence immediately, or restore the `.bak` settings files and delete `~/.vibe-voice/`.

- Registry status: project-only, direct-only. Registration is metadata, not proof of a connected, authorized, or running local service. Verify the active workspace and explicit authority before use.
- Existing provider keys or enabled local voice mode do not authorize cloud audio generation or transmission. Verify explicit provider configuration and selected text before enabling any network speech.
