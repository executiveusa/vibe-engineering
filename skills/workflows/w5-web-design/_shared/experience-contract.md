# Experience contract — premium without software-template defaults

Status: proposed for House review. This is a W5 handoff contract, not another skill, lifecycle, brand kit or judge. Authority and exceptions remain in [quality-bar.md](quality-bar.md). Vibe's own brand remains [Quiet Signal](../../../../DESIGN.md); other brands use their own approved direction.

## Intent and boundary

Mode: brownfield, bounded documentation/routing candidate. Target: a cold agent can move from the approved W5 direction to a motion-aware build and an independently verifiable browser receipt without inventing style. Replaces implicit animation choices, not existing animation skills. No dependency, deployment, spending, client assets or runtime changes. Required proof: repository ICMR validation, native tests, ICM walk, build, exact-head independent review, and a real reference project before declaring fleet-wide enforcement. Rollback: close draft or revert candidate commit.

## Contract at stage 04

Add an Experience section to the existing contract.md, not a new workflow. Record:
- Brand direction and its source; audience, one main action, what the visitor should discover; existing visual system and assets to reuse.
- Each section's message, truthful proof, composition and media; deliberate focal point, negative space and type rhythm.
- Signature motion (or none), purpose, trigger, ordered targets, duration, easing, cancellation/cleanup and static/reduced-motion fallback.
- Existing motion engine and its scope. CSS for simple feedback; GSAP timeline/ScrollTrigger only when sequential or scroll-linked choreography earns its cost; reuse existing engine before adding one. No blanket smooth scrolling or scroll hijacking. Native scroll is the baseline.
- Actual mobile layout, keyboard and touch behavior; no hover-only actions. Application surfaces prioritize fast task completion over editorial spectacle.
- Proof plan: desktop and mobile browser screenshots, motion recording or trace, no-JS and reduced-motion fallback, keyboard and touch checks, and measured performance. Label simulated assets and report missing facts.

## Stage 06 implementation

Follow approved contract and existing cook loop. Consult only the appropriate existing skill under [animation](../../../animation/): animate for timing, choreograph for sequences, animation-performance for frame cost, review-animations for audit, or improve-animations for a brownfield plan. For layered scroll work use the existing Scroll World route. Never create another motion framework or copy third-party creative.

Keep content visible and useful without JS; use progressive enhancement. Prefer transform and opacity; justify expensive properties with a trace. Clean up timelines/listeners on unmount/navigation; scope to component; handle reduced-motion changes. Do not introduce a second motion engine for the same element. Preserve existing design tokens, native navigation and focus. Never animate layout without a measured reason. Record existing reusable implementation paths before extracting anything; shared code is extracted only after two demonstrated consumers. Brand identity is not a universal palette.

## Stage 07 evidence

Use the existing gauntlet.md and check.md, not a parallel score. For the reviewed exact commit, record where each approved motion sequence was observed, desktop and mobile screenshots, reduced-motion and keyboard/touch results, no-JS content availability, and performance evidence/limitations. Check the reference comparison, truthful media, layout and task success; animation polish cannot compensate for a failed existing gate. If a proof item is missing, record HOLD for the relevant existing checklist row. Independent review and owner approvals remain unchanged.

## Origins and decisions

- Existing Vibe W5, Digital Principles DP-001, Quiet Signal and House Law govern.
- Webflow GSAP interactions: https://help.webflow.com/hc/en-us/articles/42832301823635-Intro-to-Interactions-with-GSAP — reusable scoped motion, not Webflow dependency.
- ICM: https://github.com/RinDig/icm-architect — selective context, artifacts and walk test.
- IndyDevDan: https://github.com/disler/super-simple-software-factory and https://github.com/disler/claude-code-hooks-multi-agent-observability — deterministic gates and bounded execution/event evidence; no additional orchestrator.
- Lauren Tan: https://github.com/poteto/verification-skill-example — project-local verification and feature map. No upstream code imported.
