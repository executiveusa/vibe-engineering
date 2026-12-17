# Open PR consolidation — 2026-12-16

**Status: HOLD / draft candidate.** This is an integration and backlog disposition, not a Judge receipt. Do not promote or auto-merge this head before the exact candidate passes the required independent gates.

- MODE: Brownfield, shared platform / MERGE.
- OUTCOME: preserve unique owner-approved capabilities, resolve overlapping routers/registries, retire duplicate branches only after verified replacement.
- TARGET: `executiveusa/vibe-engineering`; baseline main `ea50f6b889fb67a8068a1289ad5af6de1a9b30b4`; existing foundation #123 `2340e9c8cdf751db0f9ed3920c09fe22591d2b75`.
- CONSTRAINTS: no forced main update, gate weakening, credentials, external contact, paid calls, media publication, or production workflow changes. Preserve every original branch until equivalent coverage is proven. Merge into main triggers the existing Vercel deployment after Quality Gate; confirm production authority before promotion.
- PROOF: fresh complete native suite (npm test, truth:source-check, ICM walk, build and dependency audit; Windows portable regressions where applicable); focused source tests and media/consent fixtures, independent exact-head code/security review, Council and separate-family Judge receipt, required independent approval if HIGH. No inherited Judge receipt is accepted for this head.
- COMMERCIAL VALUE: fewer duplicate skill routes and one media pipeline; support paid Audit/Rescue/Launch/Operations without claiming measured revenue or savings.
- OWNER/AUTHORITY: owner requested consolidation and merge; retain House review/production gates.
- ROLLBACK: close the draft; original candidate heads preserved. If eventually merged, revert the exact integrated change via a gated PR; don't reset main or erase branches.

## Inventory (34 original open pull requests)

| PR | Original head | Disposition |
| --- | --- | --- |
| #60 | `8615068c4e57` | DUPLICATE-CANDIDATE — main has exact style-firewall skill and condensed Heart & Soul rule; retain current architecture and check direct House routing before closure. |
| #70 | `3474b454a58d` | HOLD — old conflicting review workflow; preserve current required-check path; no bypass. |
| #73 | `f4a0bed7d452` | DUPLICATE-CANDIDATE — exact .trail files on main, route relocated to House law; preserve optional/no-install semantics. |
| #76 | `8a7fc329366e` | DUPLICATE/PARTIAL — 15/21 exact main blobs; recheck six UI, CI, and adapter differences against current dispatch and do not revert main. |
| #77 | `0b9abe67e554` | HOLD HIGH — new preview deploy credential/workflow; require independent security review and private preview proof. |
| #84 | `1404abe5c319` | DUPLICATE/PARTIAL — 7/17 exact main blobs; #123 carries later router/discovery; independently reconcile the older UI and CI edge cases. |
| #85 | `8329d335f293` | DUPLICATE-CANDIDATE — 17/19 exact main blobs; current callable adapter routes assignment via Instinct and retains patched picomatch. Confirm complete replacement before closing. |
| #87 | `c088b62a0c56` | HOLD SECURITY — older competing picomatch/CI variant; reconcile only with security auditor and current patched vendor. |
| #89 | `a0e8d1cf4cb7` | HOLD — Forge skill not on main; rebase original skill/tests, preserve current CI and verify canonical House route. |
| #93 | `c64ae732eb22` | HOLD SECURITY — would remove vendored patch and security regression while documented pathological inputs remain. |
| #94 | `678b5a92cb01` | DUPLICATE/PARTIAL — COSMOS skill exact on main; unresolved review demands House-first routing and bounded loop. Correct current canonical skill in its own review. |
| #97 | `3363e41090ee` | DUPLICATE/PARTIAL — studio moved into skills/video; no resurrection of old paths. #118 replaces reel scripts after checking current differences. |
| #99 | `b0b829ff5070` | DUPLICATE/PARTIAL — 19/26 exact main blobs, main W5 present; verify remaining path/metadata differences against #123 before closure. |
| #100 | `1c7fee07a808` | DUPLICATE/PARTIAL — 55/58 exact main blobs; reconcile three registry/source/test differences; main Scroll World retained. |
| #103 | `c505a86e655f` | DUPLICATE-CANDIDATE — pointer files exact at relocated skills/video/peakcut; #123 consolidates registry and W8 routes; do not recreate old directory. |
| #109 | `3bfb3964d36c` | CARRIED FORWARD — #113 then #123 includes sales-funnel preset; close after acceptance. |
| #111 | `2e304f993d8f` | CARRIED FORWARD — #113 then #123 includes on-demand skill discovery; close after acceptance. |
| #113 | `04a6ca182ec9` | CARRIED FORWARD — #123 superseding consolidation; close only after acceptance. |
| #114 | `785726c6ef73` | HOLD — unresolved P1 TLS-session certificate expiry failure; disable session reuse or safe metadata retention and real local TLS regression before fresh review. |
| #115 | `a697714fe155` | HOLD — draft with private upload code; require explicit rights-gate and upload authorization proof, review and independent Judge. |
| #116 | `567f00507e4c` | REPLACED — #118 exact-head candidate replaces it; keep until accepted. |
| #117 | `ce71ef352737` | STAGED — Nano Banana image area and W8 route, with environment-only key lookup and zero-spend refusal checks; generation not exercised. |
| #118 | `f99edad90954` | STAGED — exact BAYON runtime blobs, shared studio route reconciled with #119; original low-consequence Judge 98 is source evidence only, not current release authority. |
| #119 | `2cef7a2f070a` | STAGED — exact FFmpeg finishing recipe, studio route reconciled with #118; original low-consequence Judge 90 is source evidence only. |
| #120 | `d08367c093cd` | CARRIED FORWARD — covered by #123 premium experience contract. |
| #121 | `a91d89315188` | CARRIED FORWARD — covered by #123 agent activation. |
| #122 | `8630d70d3bb4` | STAGED REFERENCE ONLY — Social Drops neutral template; confirmed rights/browser comparison still required before actual use or distribution. |
| #123 | `2340e9c8cdf7` | FOUNDATION — exact head 2340e9c, prior code review clean and quality/truth checks green, stale Judge receipt; new combined head requires fresh evidence. |
| #124 | `f02a83b88921` | STAGED — reconcile token-efficiency with mandatory activation spine; focused synthetic tests pass. No provider calls, installs or measured savings claimed. |
| #125 | `031b3b5e0332` | STAGED — VIBE INTENT, reconcile shared skill index/workflow; structural fixtures pass, actual model-to-model evaluation outstanding. |
| #126 | `a598087c09f5` | HOLD — missing installed runtime launcher; fix and test portable no-overwrite handoff. |
| #127 | `4be010ac1a43` | HOLD — speech-lock ownership and raw notifications leaking private content to cloud TTS; fix before adoption. |
| #128 | `90730881cd64` | STAGED PARTIAL — standalone CartaPress skill only; inherited #127 files intentionally excluded. Verify route and offline/MCP behavior before merge. |
| #129 | `ebbaea84652f` | STAGED PARTIAL — Riverside/ghostwriter bundle and workflow routes; pre-retrieval clearance and refusal fixtures added; vendor MIT provenance retained, Vite package/lock uplift excluded for separate security verification. Fresh independent review required. |

## Local proof for this draft tree (not full CI)

- 16/16 Node tests passed in reconstructed slice: token-efficiency, prompt-architect, Riverside clearance; missing/refused/internal-only/public and path rejection fixtures. Does not exercise real transcript retrieval or prove model attestation.
- Nano Banana shell syntax checked; missing key refused, paid generation refused without approval (exit 3); no API requests or spend. New paid runtime still needs review.
- Existing #118 and #119 had green Quality Gate, Vibe Code Review and merge-gate-caller; their receipts scope only their individual code candidates. #123 had green Quality Gate, Truth Control Plane and Vibe Code Review but failed merge-gate-caller (receipt inherited from old #68).
- Exact-head independent review of #129 found transcript read before clearance; this candidate moves clearance ahead of retrieval and applies bundle-wide precedence. Unscoped transcript search is disallowed. Fresh review must cover direct invocation and all routes; no real recordings accessed.
- Local full checkout unavailable; GitHub tree blobs fetched at pinned refs and reconciled by three-way merge. Full native combined checks not yet run here. No production verification.

## Release sequence

1. Keep #123's original reviewed head as rollback/reference; one coordinated queue, no independent auto-merge of old siblings.
2. Run combined native and behavior tests, address exact-head findings; retain original PRs pending acceptance.
3. Obtain separate-family Judge receipt bound to final SHA, resolve material findings and required independent human approval. Merge only with protected main unchanged or explicitly rebased and re-reviewed, with authorized production consequences.
4. Close only originals whose unique deltas are actually represented by accepted main; tackle HOLD lanes as measured follow-ups. Never delete unresolved work.

## First combined CI and repair

The first integrated head `503de1612099728d25e5c0b884312025a48fb79a` ran 177 native tests: 175 passed, two failed because the older Riverside branch overwrote the foundation's standalone registry and coverage test. Restore the complete foundation registry and exhaustive path/frontmatter/CLI/API coverage; add all new source records (78 local source files, 31 external references), preserve existing terms and quarantine statuses, route Riverside and Ghostwriter only as bounded metadata, mark 16 Riverside child skills direct-only, and explicitly state the pre-retrieval check in W8. Re-run full CI on the repaired candidate; HOLD remains until independently reviewed. The original `#123` receipt is not a release receipt for this branch.

Independent Codex review of the first combined head additionally flagged workspace-controlled executables in automatic TokenEconomizer probes. Reject workspace-contained lexical and resolved paths (including Windows bootstrap and symlink targets), filter child PATH, and retain bounded non-shell invocation. Targeted tests now pass 18/18, including two added workspace execution refusal/fallback fixtures. This is local synthetic evidence; fresh review on the next head is required.

## Dependency audit finding

The registry-repair head `9d79b4a7c479f4d9d881da33e035b1b601ce8d31` passed all 178 tests, Truth Control Plane and production build but failed `npm audit --audit-level=high` because Vite 8.3.5 is within the critical vulnerable range 8.3.0–8.3.6 (GHSA-p4f5-76q4-ffq7). Include #129's exact pinned Vite 8.3.7 package and lockfile patch rather than force-upgrading unrelated dependencies; the vendored picomatch patch is unchanged. Retest the full suite, audit and exact-head dependency security review. No live dev server exposed. HOLD until audit and independent receipts pass.
