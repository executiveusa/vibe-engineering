---
name: live-screen-agent
description: Talk to a voice model that sees your screen and hands work to coding agents. Mac only and paid. Use only when the owner asks for a live voice pairing session during Build.
---

# Live screen agent (external tool, pinned)

House wrapper only. No upstream code is copied here.

- Source: https://github.com/disler/oai-video-agent by IndyDevDan, MIT.
- Pin: commit `4ae0bceefbfd645d99c4cf747b317439c5972e90`. Changing the pin needs a new review.
- Video: https://youtu.be/XZcVa0TcgEE

## What it is

GPT-Live 1.2 hears you and sees your screen. A backend model turns what you say into tool calls that start, steer and stop agents (`pi`, in `herdr` panes).

## Needs

- macOS 14 or newer. It does not run on Windows or Linux as published.
- `uv`, `just`, Xcode command line tools, `herdr` 0.9.0+, `pi`.
- An OpenAI API key with billing. OpenAI lists $0.05 a minute for audio, $0.07 with screen video and $0.02 on standby (checked 30 Dec 2026). Backend model and agent costs are extra.

## Safety

- Ask the owner before any session: it spends money and sends your screen and microphone to OpenAI.
- Close passwords, keys, client records, banking and private messages first. Prefer sharing one window.
- Sessions record events and audio on disk. Do not commit them.
- Agents it starts can run commands. Use a test project with no production keys.

## Use

1. On a Mac, clone the repo and check out the pinned commit.
2. Copy `.env.example` to `.env` and add the key there, never in chat or git.
3. `just install`, then `just check` (offline, no paid calls).
4. Run `herdr integration install pi` once and make sure `herdr` is running.
5. Grant Screen Recording and Microphone, and use headphones.
6. `just agent live display 20` for a 20 minute session.
7. Say what you want. Check what the agents changed before keeping it; Proof and Judge gates still apply.
