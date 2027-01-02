---
name: bob-local-3d
description: Select Bob for bounded local 3D modeling, GLB export and quick still or motion proofs inside Vibe Engineering W8. Not a replacement for Blender or source-faithful vector lettering.
---

# Bob local 3D

Read [provenance](PROVENANCE.md) first. This optional W8 tool does not install or run when discovered. No account, model key, internet access from the binary, or paid provider is needed for the reviewed fixture.

| Need                                                                 | Route                                                                                                                                                                             |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fast procedural prop, simple extrusion or CPU look-development proof | Bob in an isolated Linux x86-64 job                                                                                                                                               |
| Original wordmark or artwork with curves, holes or optical spacing   | Preserve the approved vector; use the Blender lane for faithful geometry. Bob has no `text3d`; do not substitute a font, invent outlines or claim fidelity without overlay proof. |
| Put a Bob render into a titled, timed video                          | [Bob with HyperFrames](HYPERFRAMES.md)                                                                                                                                            |
| Run Bob from Hermes on a Windows laptop                              | [Laptop guide](HERMES-LAPTOP.md), owner-run; pinned download and checksums only                                                                                                   |
| Rigs, editable artwork, high-end animation or mastering              | Use [Cinematic Video Studio](../cinematic-video-studio/SKILL.md).                                                                                                                 |
| No compatible sandbox or verified Bob executable                     | Return a plan or use an already authorized local Blender lane; do not silently install a substitute.                                                                              |

## Smallest proof first

1. Confirm the approved source, intended output, CPU budget, environment and no-publish scope. If tracing original art, compare the front orthographic view to the source and preserve counters, spacing and silhouettes.
2. In an isolated working directory, verify the executable against the pin and checksum in [provenance](PROVENANCE.md). Do not run upstream installers or execute customer-supplied scripts. Add an MCP server only through the laptop guide, when the owner asks. Run only a reviewed, owned fixture. Deny network, secrets and unrelated mounts; use a timeout.
3. Run the checked-in synthetic fixture with an explicit executable path. Save outputs outside the skills folder:

   ```sh
   timeout 60 /absolute/verified/path/bob eval --json --out smoke.glb --render smoke.png /absolute/path/to/smoke.pipe
   ```

4. Read the JSON receipt: for the fixture require one watertight component, zero boundary and non-manifold edges, and positive volume. Validate GLB 2.0/container length and PNG dimensions against the fixture. Inspect a rendered frame before creative delivery. A mesh check is not approval of the design.
5. Preserve the exact pin, script, settings, elapsed time, actual cost, output checks, asset rights and destination in the project evidence. Export GLB for Blender/playback; hand mastering to the existing studio. Report missing tools as blocked and keep every output private unless independently approved for release.

Keep mesh checks and a render proof separate; don't describe upstream benchmark claims as our own measurements.
