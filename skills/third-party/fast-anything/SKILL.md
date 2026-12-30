---
name: fast-anything
description: Measure a slow command in your own app and try a speed fix in a private copy. Use at the Proof step when real code on your machine or server is slow. Not for waiting on AI models, networks or third-party APIs.
---

# Fast Anything (external tool, pinned)

House wrapper only. No upstream code is copied here.

- Tool: Fast Anything by EL4CTEO, https://github.com/EL4CTEO/fast-anything, MIT OR Apache-2.0.
- Pin: `@el4cteo/fast-anything@4.0.1` (source commit `36630542c4b1325336e7cb7f14457fc0bec46750`). Changing the pin needs a new review.
- Needs Node 24.14 or newer and Git. This repo runs on Node 22, so install 24 side by side.

```sh
npm install -g --ignore-scripts @el4cteo/fast-anything@4.0.1
fast-anything doctor
```

## When to use

A named command or local request is measurably slow and the time is spent in code you control. Skip it when the wait is an AI model, a network, a render engine or a database you have not measured.

## Safety

- The tool runs your commands with your permissions. A private copy of the files can still reach live services.
- Use test data only. No production keys, live databases or anything that sends, charges or deletes.
- Never `apply` a patch before a person has read `fast-anything diff`.
- `--agent` hands project code to an outside coding agent. Use it only with the owner's OK for that provider and its cost.
- Do not commit session folders (`~/.fast-anything`).

## Steps

1. Pick one slow command and time it at least three times.
2. `fast-anything scan --script <name>` (or `scan -- <command>`).
3. `fast-anything plan`, then `optimize` in the copy with a time budget, or edit the copy and `verify`.
4. Keep the change only if project tests pass and repeated runs are faster than the baseline. Otherwise keep nothing.
5. Read the diff, apply, and open a normal PR with before and after timings. The Proof and Judge gates still apply.

If a test passes when run directly but fails inside the tool's copy, report it as a tool limit, not a project bug, and measure a narrower command.

Upstream speed numbers are for their own workloads. Report only what you measured.
