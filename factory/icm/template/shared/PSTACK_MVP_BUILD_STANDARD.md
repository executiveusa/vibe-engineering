---
name: pstack-mvp-build-standard
version: 1.0.0
layer: ICM Layer 3 — Problem Validation, Surgical Build & Cross-Judge Standard
sources:
  - 'Minimalist Entrepreneur MVP (Sahil Lavingia)'
  - 'P-Stack / poteto-mode (Lauren Tan @poteto, SpaceX / Cursor / React Core)'
  - 'BuilderOS (Plan → Build Loop → Launch Checklist)'
  - 'Ponytail (Smallest Complete Change)'
---

# MVP + P-Stack + BuilderOS Integration Standard

This Layer 3 standard connects **problem validation**, **surgical engineering**, and **independent cross-model proof** inside the canonical Vibe Engineering lifecycle (`INTENT → SPEC → PLAN → BUILD → PROOF → COUNCIL → JUDGE → SHIP → OPERATE`).

## 1. Stage 00–01 (`INTENT` / `SPEC`): The MVP Analog Gate

Before writing software for a greenfield idea, prove the problem exists in the real world:

1. **Manual:** Solve the problem by hand for real people first. Write down every step.
2. **Processized:** Turn those steps into a plain-English checklist anyone can follow.
3. **Productized:** Only now point AI at automating what already works manually.

**Four Weekend Build Questions:**

- Can we ship the first useful version in a weekend?
- Does it make a real person's life measurably better?
- Is someone willing to pay or commit real time for it (zero-price illusion check)?
- Can we get real feedback quickly?

## 2. Stage 02 (`PLAN`): BuilderOS Discipline

Translate validated intent into durable files inside the ICM workspace (`product-vision`, `spec`, `roadmap`, `acceptance checks`) — never hidden in chat history.

## 3. Stage 03 (`BUILD`): P-Stack + Ponytail Execution

Adopt **P-Stack (`poteto-mode`)** discipline paired with **Ponytail** minimalism:

- **Outcome → Playbook → Slices:** Select the smallest playbook that solves the real problem; decompose into verifiable slices.
- **TDD & Real Execution:** Write/run tests first where behavior changes; verify actual exit codes and runtime state, never assumptions.
- **Smallest Complete Diff (Ponytail):** Reuse existing helpers, components, and dependencies before inventing abstractions. Never cut validation, security, accessibility, or rollback.
- **Verification Skills (`verify-*`):** Drive the real app the way a human uses it (browser, API, CLI) to prove behavior.

## 4. Stage 04–06 (`PROOF` / `COUNCIL` / `JUDGE`): Cross-Model Verification

- **Never grade your own homework.** Use P-Stack's cross-judge discipline (`arena` / `interrogate` — a separate model family or fresh zero-context critic) alongside Vibe Council and Blind Gauntlet Judge.
- **Top-1% Brutal Design Gate (for UI):** Steve Krug 10-second clarity, Zero-Hard-Edge sculptural craft, custom scroll transitions with `prefers-reduced-motion`, Art of Reduction (zero `01/02/03` slop), and real-browser Playwright proof across Desktop (`1440×900`) and Mobile (`390×844`).
- **Verdict:** Judge returns `SHIP` or `HOLD` only.
