# Provenance and runtime boundary

- Source: [Bndrwe/bob, tag v2.0, commit `26cd239`](https://github.com/Bndrwe/bob/tree/26cd2390740abda49969008b268e73452331f9e6). Observed 2027-01-01.
- [MIT license](https://github.com/Bndrwe/bob/blob/26cd2390740abda49969008b268e73452331f9e6/LICENSE), copyright (c) 2026 Andrew.
- Linux pin: [`bob-linux-x86_64`](https://github.com/Bndrwe/bob/releases/download/v2.0/bob-linux-x86_64), SHA-256 `71af3b9499a7317d2fe7a54bc8fb4265aeacd762840e30ea9346f1578d1b3aae`.
- Windows pin: [`bob-windows-x86_64.exe`](https://github.com/Bndrwe/bob/releases/download/v2.0/bob-windows-x86_64.exe), SHA-256 `758e32d360d9de291f5c39ba13a4cf2b9be6e1127efbc1bb3d647905fb4a1121` (upstream calls it experimental).
- A matching checksum verifies the chosen bytes, not upstream trust or safety. The binary was not rebuilt from source here (it needs the Rattle compiler and Bazel).
- Nothing upstream is vendored. Vibe holds routing text, two small fixtures, one composition and a download-and-verify script.
- Do not run upstream `install.sh` / `install.ps1`: they fetch the latest release and `main`, which moves past this pin.
- Budget: no paid services. Bound size, samples, frames and wall time before rendering.
- Rollback: revert this commit. No package dependencies, auto-dispatched tools or shipping changes.

## Safety read, 2027-01-01

Reviewed by reading, not a full audit: both installers, the MCP server's process calls, the live preview's server code, the release workflow.

- `bob version` and the turntable render made no socket or connect calls under `strace`, with networking removed.
- `bob-mcp.py` is standard-library Python and runs the local `bob` command. `bob-live` serves on 127.0.0.1, or on all interfaces with `--lan`.
- Bob opens the files a script names (textures, HDRIs, outputs) with the rights of whoever runs it. Treat scripts from others as untrusted.

## Runtime receipt

2027-01-01, exact Linux pin, networking removed with `unshare`: `fixtures/turntable.pipe` wrote 48 PNG frames and a GLB;
the upstream MCP test suite passed (loopback only). Details for video and Hermes are in the two guides beside this file.
Upstream benchmarks, macOS and Windows runtimes were not verified.

The earlier pin (`607eab3`, smoke fixture) was tested 2026-12-19; see this file's history.
