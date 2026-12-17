---
name: token-efficiency
description: Automatically apply the local token-efficiency stack whenever Vibe Engineering is activated; keep full evidence and governance intact.
license: MIT
---

# Token efficiency ? activation default

Apply once at Vibe activation, before broad repository reads or model-heavy work. Repeat for a new worker/session or changed target repository, not on every tool call. This is an efficiency layer, never a release gate.

1. In the actual target repository, run `te status` (Windows: `te.cmd status`); pass `--host <actual-host>` before `status` when known. If the launcher is unavailable, use the existing Microsoft installation or report degraded mode. Do not install, upgrade, trust a project, or change global settings automatically.
2. Use TokenEconomizer's model-free environment facts only if already enabled and the host hook is supported. A successful CLI status is not proof of hook activation. Never claim savings without session measurements. Keep paid side calls, historical imports, automatic tool removal and loop intervention off unless separately approved.
3. Use ICM's current-stage context and JCodeMunch for targeted code retrieval when available. Fall back to scoped search and file reads; inspect exact source and surrounding context before editing.
4. Use RTK for routine terminal output where available and safe. Re-run failures or ambiguous/truncated output uncompressed. Preserve full test logs, security findings, diffs and proof.
5. Use Caveman or concise responses for routine progress; never compress away requirements, material risks, evidence, owner decisions or rollback.
6. At completion, record only measured token/cost data when available and distinguish unavailable metrics from zero savings.

If shell/tools are unavailable, continue with ICM scope discipline and report degraded mode. `VIBE_TOKEN_EFFICIENCY=off` disables the automatic runtime probe and token-saving layer for that run. Do not weaken mandatory gates, reviewer independence, credential boundaries or privacy. No background services or paid calls are started by Vibe.

Upstream: [Microsoft TokenEconomizer](https://github.com/microsoft/TokenEconomizer), MIT, inspected commit `7993da53b42288263e2837c96707a2fc30f90066`. Use existing host integrations, not a second TokenEconomizer implementation.
