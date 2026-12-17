---
name: mercury-studio-bot
description: One-click templated chatbot drop-in — Zola-style floating glass UI + real Inception Labs Mercury 3 neural diffusion (`diffusing: true`) + Fish Audio / ElevenLabs hands-free voice with barge-in + Composio v3 1-click Google OAuth + fal.ai / MAGI-2 inline media. Use whenever adding a fast, voice-first, context-aware AI assistant to any repo.
---

# Mercury Studio Bot (`mercury-studio-bot`) — 1-Click Repo Template Skill

Drop a complete, zero-bloat, hands-free voice + real neural diffusion chatbot into **any** repository in one pass.

## Canonical Source Template
All 4 production-verified modules live in `C:\Users\execu\.gemini\antigravity\scratch\pauli-tars-demo-`:
1. **`static/diffusion.js`** — Authentic `chat.inceptionlabs.ai`-style character-by-character parallel token-diff crystallizer + live `PASSES` & `TOK/S` badge. Works in vanilla HTML, React, Next.js, or Vue.
2. **`voice_engine.py`** — Studio neural TTS (`Fish Audio s3-pro-free` primary → `ElevenLabs Turbo v2.5` fallback). Zero robotic OS SAPI. Reads `.env` and Windows User env silently.
3. **`composio_bridge.py`** — Zero-friction Composio v3 1-click OAuth (`gmail`, `googledrive`, `googlecalendar`, `notion`, `github`) — no manual Google Cloud OAuth setup.
4. **`static/studio.html` + `local_preview_server.py`** — Zola-style floating glass chat shell, 5 customizable onboarding chips, Settings drawer (Chat/Diffusion, Video Smart Switcher, Image, Voice, Connected Apps), hands-free mic with barge-in, and SSE streaming (`/api/chat/stream`).

## Environment Variables (Server-Side Only — NEVER Print or Commit)
- `INCEPTION_API_KEY` — Real Mercury 3 neural diffusion (`https://api.inceptionlabs.ai/v1/chat/completions`, `model: "mercury-3"`, `stream: true`, `diffusing: true`)
- `FISH_API_KEY` — Fish Audio neural TTS (`https://api.fish.audio/v1/tts`, header `model: s3-pro-free`)
- `ELEVENLABS_API_KEY` — ElevenLabs Turbo v2.5 fallback (`.env` or User env)
- `COMPOSIO_API_KEY` — Composio v3 1-click OAuth (`https://backend.composio.dev/api/v3`)
- `FAL_KEY` — Optional inline images (`fal-ai/flux/schnell`) & open-source video (`fal-ai/ltx-video`, `fal-ai/wan/v2.1/1.3b/text-to-video`)
- `SANDBASE_API_KEY` — Optional `sandai/magi-2` cinematic reels & free DeepSeek fallback

## 1-Click Installation Procedure (For Any Target Repo)
1. **Detect Target Stack:**
   - **Python / Static HTML repo:** Copy `static/diffusion.js`, `voice_engine.py`, `composio_bridge.py`, and adapt `static/studio.html` + `local_preview_server.py`.
   - **Next.js / React / Express / Vite repo:** Copy `static/diffusion.js` (or port its `buildDiffHTML` + `createSession` into a React hook), wire `/api/chat/stream` (SSE with `diffusing: true`), `/api/tts` (Fish Audio → ElevenLabs), and `/api/composio/*` into the repo's existing API router.
2. **Inject Repo Context (Context-Aware Brain):**
   - Point the system prompt loader at the target repo's `AGENTS.md`, `docs/agent-context.md`, `README.md`, and live workspace/user data so the bot knows the entire project context automatically.
3. **Enable Hands-Free Voice Mode:**
   - Wire Web Speech API (`SpeechRecognition`) with continuous/auto-rearm toggle + instant barge-in (`stopSpeaking()` on speech start) → `POST /api/chat/stream` → `POST /api/tts` (Fish Audio `s3-pro-free` / ElevenLabs).
4. **Customize Branding (3 Edits Only):**
   - Brand wordmark & accent color (`--amber` token)
   - `SYSTEM_PROMPT` (persona + repo context)
   - 5 onboarding `#starters` chips tailored to the repo's real actions
5. **Verify Before Done:**
   - `POST /api/chat/stream` returns real Mercury 3 `diffusing: true` SSE frames + clean EOF.
   - `POST /api/tts` returns `HTTP 200` `audio/mpeg` (>10KB).
   - Browser check: 0 console errors, 0 failed network requests, hands-free mic + neural voice + Settings drawer verified.
