# Bob with Hermes on a laptop (Windows)

Bob runs on the laptop's own CPU. No account, no key, no fee. Hermes still needs whatever model you already give it.

## Install

1. Hermes must already be installed and answering (`hermes --version`). Python 3 must be installed.
2. Download [`install-windows.ps1`](install-windows.ps1) from this folder and read it (it is short).
3. In PowerShell, in that folder: `powershell -ExecutionPolicy Bypass -File .\install-windows.ps1`
4. Answer `Y` when Hermes asks to enable Bob's 5 tools.
5. Start a new Hermes session and ask: `Use Bob to model a coffee mug, check it, and render a preview PNG.`

Files land in `%LOCALAPPDATA%\bob`, outputs in `%LOCALAPPDATA%\bob\work`, the skill in `%LOCALAPPDATA%\hermes\skills\bob`.

For video, render with Bob and then follow [HYPERFRAMES.md](HYPERFRAMES.md) (also needs Node 22.19+ and FFmpeg).

## Remove

`hermes mcp remove bob`, then delete the `bob` folders named above.

## Limits

- Bob reads and writes files that a script or tool call names, as your Windows user. It is not sandboxed on the laptop.
  Do not run scripts from strangers, and leave Hermes' command approvals on.
- Do not use `live_preview` with `lan` on public Wi-Fi.
- Upstream calls its Windows build experimental; only the Linux build is the proved one.

## Tested

2027-01-01, Linux: a fresh Hermes install connected to the pinned `bob-mcp.py`, listed 5 tools (`hermes mcp test bob`)
and showed the `bob` skill as enabled. Upstream's MCP test suite passed with networking limited to loopback.
**Not tested:** Windows, this PowerShell script on a real laptop, and a model driving Bob from a Hermes chat.
