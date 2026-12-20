# Provenance and runtime boundary

- Source: [Bndrwe/bob at `607eab3f899356c2cc4068b8eb676f82909a0950`](https://github.com/Bndrwe/bob/tree/607eab3f899356c2cc4068b8eb676f82909a0950). Observed 2026-12-19.
- [MIT license](https://github.com/Bndrwe/bob/blob/607eab3f899356c2cc4068b8eb676f82909a0950/LICENSE), copyright (c) 2026 Andrew.
- Pin: `dist/bob-linux-x86_64`, x86-64 Linux CPU binary.
- Expected SHA-256: `4e4ab0d389d9c018c528f98fe07ee6930e842c0907718f41017d386d433990d3` ([upstream checksum](https://github.com/Bndrwe/bob/blob/607eab3f899356c2cc4068b8eb676f82909a0950/dist/SHA256SUMS)). A matching checksum verifies the chosen pinned bytes, not upstream trust or safety.
- [Pinned upstream language guide](https://github.com/Bndrwe/bob/blob/607eab3f899356c2cc4068b8eb676f82909a0950/skills/bob/SKILL.md). Original Vibe routing text and synthetic check fixture only. No upstream executable, installer, wrapper, benchmarks or asset is vendored.
- If the sandbox permits an approved download, obtain only the pinned artifact from `https://raw.githubusercontent.com/Bndrwe/bob/607eab3f899356c2cc4068b8eb676f82909a0950/dist/bob-linux-x86_64`, verify SHA-256 before making it executable, and run with network denied and only the declared temporary workspace accessible. This skill does not opt a host into CLI or MCP installation. macOS/Windows native execution is not assumed.
- Budget: no paid services. Use a short timeout for the synthetic fixture; bound all subsequent size, samples, frame count and wall time before rendering.
- Rollback: revert this integration commit. There are no package dependencies, auto-dispatched tools, host installs or shipping changes to unwind.

## Synthetic runtime receipt

Tested 2026-12-19 with the exact SHA-256-verified Linux x86-64 binary and the checked-in `fixtures/smoke.pipe` (one plain box). Runner: bubblewrap with a minimal environment, only the temporary project mounted for modification, and seccomp denying socket, socketpair, connect and io_uring_setup. No installer, credentials, paid service or brand artwork was used.

- `eval --json`: 8 vertices, 12 triangles, 1 watertight component, 0 boundary and non-manifold edges.
- GLB v2: 2,156 bytes. PNG: 96×64. The upstream benchmark and cross-platform runtime were not verified.
