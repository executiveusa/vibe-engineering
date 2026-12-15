# Agent-to-Agent ("Instinct"), Voice Agents & Hyperframes Demo Spec

> **Core Positioning:** Clients never chase phone calls or wait 5 days for an email. Their AI workspace ("Instinct") talks directly to our team's AI workspace — multiplayer, 24/7 capture, <24-hour human response, verified proof.

---

## 1. How Agent-to-Agent ("Instinct") Works (ELI5)

```mermaid
flowchart LR
  C["Client talks/types to their Instinct Agent (24/7)"] --> V["Voice/Chat Agent captures notes + exact context"]
  V --> S["Agent-to-Agent Sync (Client Instinct <-> Agency Instinct)"]
  S --> T["Assigned Boutique Team reviews brief (<24 hrs)"]
  T --> P["Work shipped + Independent Verifier checks proof"]
  P --> C2["Client sees plain-English result + proof card"]
```

- **No phone tag:** Client speaks or types a problem at 10pm → their agent asks 2 clarifying questions, logs structured notes, and syncs directly to our team's agent.
- **Zero lost context:** Because both agents share the same ICM contract (`CONTEXT.md` + `STATUS.json`), our team wakes up with the exact files, URLs, and approval state ready.
- **Human authority:** Consequential actions (spending money, publishing, sensitive wording) pause for 1-tap founder approval.

---

## 2. Voice Agent Stack Comparison (Verified Current Landscape)

| Rank | Voice API | Latency (TTFA) | Cost Profile | Best For | Verdict |
|---|---|---|---|---|---|
| **#1 Primary** | **OpenAI Realtime API** (`gpt-realtime-2.1` / `-mini`) | ~1.1–1.2s | Token-based (use `-mini` + prompt caching to control cost; uncached ~\$0.15–\$0.23/min) | Complex spoken reasoning, mid-call tool calls (writing notes/ICM/CRM), native WebRTC + SIP phone routing. | **Start here** for high-stakes founder intake & tool-calling agents. |
| **#2 Best Drop-In / Predictable** | **xAI Grok Voice API** (`grok-voice-3.0`) | ~0.8–1.0s | **Flat \$0.08/min** (\$4.80/hr) + \$0.004/text event | Fast, natural voice with **OpenAI-compatible WebSocket schema** (drop-in swap!) + native MCP tools & live web/X search. | **Best #2 / Fast Switch** — build on OpenAI Realtime schema so you can toggle Grok Voice with 1 config flag. |
| **#3 Lowest Cost at Scale** | **Gemini Live API** (`gemini-3.8-live`) | ~1.1–1.2s | **~\$0.023/min** effective (25 audio tokens/sec) | High-volume, long-duration note-taking, multi-language intake, budget-sensitive nonprofits. | **Best for long calls & nonprofit scale** where per-minute cost matters most. |

### Recommended Engineering Pattern
Build one thin **Voice Adapter** on the OpenAI Realtime WebSocket contract:
- Default to **OpenAI Realtime (`gpt-realtime-2.1-mini`)** for structured tool-calling & intake interviews.
- Support **xAI Grok Voice (`grok-voice-3.0`)** via the same schema for predictable \$0.08/min phone/web sessions.
- Route long/high-volume nonprofit voice notes to **Gemini Live (`gemini-3.8-live`)**.

---

## 3. 60-Second Hyperframes Demo Video Storyboard

**Goal:** Visually prove in 60 seconds why an AI-native boutique beats a slow traditional agency — without sounding like sci-fi hype.

| Time | Visual Frame (Hyperframes) | On-Screen Text (ELI5) | Voiceover / Sound |
|---|---|---|---|
| **0:00–0:10** | Split screen: Left = frustrated owner leaving voicemails & waiting 5 days. Right = owner taps mic on their Instinct card at 9:14 PM. | *Old agency: 5 days of phone tag.*<br>*AI-native boutique: 10 seconds.* | "Most agencies make you chase them just to change a headline." |
| **0:10–0:25** | Clean UI zoom: Voice waveform transcribes live into 3 crisp bullet notes + auto-attaches the broken page screenshot. | *Voice Agent captures exact context.* | "With us, you just talk to your Instinct agent. It takes clean notes and grabs the exact page." |
| **0:25–0:38** | Animated node bridge: Client Instinct card pulses → syncs to Agency Instinct card → lights up assigned father-and-son / strategist pod. | *Agent-to-agent sync. Zero lost details.* | "Your agent hands the full brief straight to our team's agent — no lost emails, no starting over." |
| **0:38–0:50** | Clock fast-forwards (<24h badge) → before/after mobile site diff → green `VERIFIED` proof stamp. | *Human team ships in <24 hrs. Double-checked.* | "Our team fixes it inside 24 hours, a second checker verifies it on a real phone..." |
| **0:50–0:60** | Clean 2-card offer lockup: **Start with a \$500–\$1,500 Done-For-You Sprint → 100% rolls into your 3-Month Boutique Team.** | *Start small. 100% rolls over.* | "...and you see the proof. Start with one small Done-For-You fix — 100% rolls into your 3-month team." |
